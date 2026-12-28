/* Serveur du site : identification, paiement, compte, et envoi des exercices
   aux seules personnes dont l'accès est actif. */
import { timingSafeEqual, randomInt } from 'node:crypto';
import contenu from '../lib/contenu.mjs';
import { lire, lister, modifier, supprimer } from '../lib/stockage.mjs';
import { configure, tarif } from '../lib/stripe.mjs';
import { Refus, accesOuvert, clePseudo, codeJuste, compteDeSession, controlerCode, creerCompte, effacerCompte, empreinte, limiter, lireCompte,
  majCompte, ouvrirPaiement, ouvrirSession, peutSeRetracter, resilier, retracter, sha, verifierAcces, DUREE_SESSION } from '../lib/comptes.mjs';
import { fusionner, nettoyer } from '../lib/progression.mjs';
import { quota, repondre, resteTuteur, tuteurActif } from '../lib/tuteur.mjs';

export const config = { path: ['/api/*', '/exercices'] };

const COOKIE = '__Host-acces';
const VERSION_CGV = '2026-12-28';
const cookie = (v, duree) => `${COOKIE}=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.floor(duree / 1000)}`;
const json = (d, statut = 200, entetes = {}) => new Response(JSON.stringify(d), { status: statut, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...entetes } });
const versPage = (url, entetes = {}) => new Response(null, { status: 303, headers: { Location: url, 'Cache-Control': 'no-store', ...entetes } });
const jetonDe = req => (req.headers.get('cookie') || '').split(/;\s*/).find(x => x.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);

async function corps(req) {
  const t = await req.text();
  if (t.length > 400e3) throw new Refus(413, 'Envoi trop volumineux.');
  try { const d = JSON.parse(t || '{}'); if (d && typeof d === 'object') return d; } catch { /* traité ci-dessous */ }
  throw new Refus(400, 'Demande illisible.');
}
async function connecte(req) {
  const c = await compteDeSession(jetonDe(req));
  if (!c) throw new Refus(401, 'Votre connexion a expiré. Identifiez-vous de nouveau.');
  return c;
}
// Redemande le code avant une action sensible, avec la même limite d'essais que la connexion
async function confirmerCode(c, code, ip) {
  await limiter(`code/${c.cle}/${ip}`, 6, 15 * 60e3);
  if (!await codeJuste(c, code)) throw new Refus(403, 'Le code saisi est incorrect.', { champ: 'code' });
}
const exigerCGV = d => { if (d.cgv !== true) throw new Refus(400, 'Acceptez les conditions générales de vente pour continuer.', { champ: 'cgv' }); };

const vueCompte = c => ({
  pseudo: c.pseudo, cree: c.cree, acces: accesOuvert(c), offert: c.offert, suspendu: c.suspendu,
  type: c.stripe.abonnement ? 'abonnement' : c.stripe.paiement ? 'unique' : null, payeLe: c.stripe.payeLe || null, echeance: c.stripe.echeance || null,
  finPrevue: !!c.stripe.finPrevue, paiementOuvert: !!c.stripe.checkout, retractable: peutSeRetracter(c)
});

/* ---------- Actions ---------- */
const actions = {
  // Prix affiché : lu chez Stripe, donc toujours identique au montant débité
  'GET offre': async () => {
    if (!configure()) return json({ ouvert: false });
    const p = await tarif();
    return json({ ouvert: true, tuteur: tuteurActif() ? quota() : 0, montant: p.unit_amount, devise: p.currency, type: p.type === 'recurring' ? 'abonnement' : 'unique', intervalle: p.recurring?.interval || null, nb: p.recurring?.interval_count || 1 });
  },
  'POST inscription': async (req, ip, origine) => {
    const d = await corps(req); exigerCGV(d);
    if (!configure()) throw new Refus(503, 'Les inscriptions ne sont pas encore ouvertes.');
    await limiter('inscription/' + ip, 8, 3600e3);
    const c = await creerCompte(d.pseudo, d.code, { cgv: { version: VERSION_CGV, date: Date.now() } });
    const jeton = await ouvrirSession(c.cle);
    let url = '/compte.html';
    try { url = await ouvrirPaiement(await lireCompte(c.cle), origine); }
    catch (e) { console.error('Paiement non ouvert :', e.message); } // le compte existe : la personne reprend depuis « Mon compte »
    return json({ url }, 200, { 'Set-Cookie': cookie(jeton, DUREE_SESSION) });
  },
  'POST connexion': async (req, ip) => {
    const d = await corps(req), cle = clePseudo(d.pseudo).slice(0, 40).replace(/[^a-z0-9._-]/g, '_') || '_';
    await limiter(`connexion/${cle}/${ip}`, 6, 15 * 60e3);
    await limiter(`connexion-tous/${cle}`, 60, 3600e3);
    let c = await lireCompte(d.pseudo);
    if (!await codeJuste(c, d.code)) throw new Refus(401, 'Pseudo ou code incorrect.');
    await supprimer('essais', `connexion/${cle}/${ip}`);
    const jeton = await ouvrirSession(c.cle);
    c = await verifierAcces(await lireCompte(c.cle));
    return json({ url: accesOuvert(c) ? '/exercices' : '/compte.html' }, 200, { 'Set-Cookie': cookie(jeton, DUREE_SESSION) });
  },
  'POST deconnexion': async req => {
    const v = jetonDe(req), c = await compteDeSession(v);
    if (c) await majCompte(c.cle, x => { x.sessions = x.sessions.filter(s => s.h !== sha(v.split('~')[1])); });
    return json({ url: '/' }, 200, { 'Set-Cookie': cookie('', 0) });
  },
  'GET compte': async req => json(vueCompte(await verifierAcces(await connecte(req), true))),
  'POST paiement': async (req, ip, origine) => {
    const c = await connecte(req); exigerCGV(await corps(req));
    await majCompte(c.cle, x => { x.cgv = { version: VERSION_CGV, date: Date.now() }; });
    return json({ url: await ouvrirPaiement(await lireCompte(c.cle), origine) });
  },
  'PUT progression': async req => {
    const c = await connecte(req);
    if (!accesOuvert(c)) throw new Refus(402, 'Votre accès n\'est pas actif.');
    const d = await corps(req);
    await modifier('progressions', c.cle, p => d.remise === true ? nettoyer(d.progression) : fusionner(p, d.progression));
    return json({ ok: true });
  },
  'POST tuteur': async req => {
    const c = await verifierAcces(await connecte(req));
    if (!accesOuvert(c)) throw new Refus(402, 'Votre accès n\'est pas actif.');
    const d = await corps(req);
    await limiter('tuteur/' + c.cle, 6, 60e3);
    return repondre(c, d);
  },
  'POST code': async (req, ip) => {
    const c = await connecte(req), d = await corps(req);
    await confirmerCode(c, d.code, ip); controlerCode(d.nouveau, c.pseudo);
    const e = await empreinte(d.nouveau);
    await majCompte(c.cle, x => { Object.assign(x, e); x.sessions = []; }); // déconnecte les autres appareils
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(await ouvrirSession(c.cle), DUREE_SESSION) });
  },
  'POST resilier': async req => json(vueCompte(await resilier(await connecte(req)))),
  'POST retracter': async req => { const c = await connecte(req); return json({ pseudo: c.pseudo, ...(await retracter(c)) }); },
  'POST supprimer': async (req, ip) => {
    const c = await connecte(req), d = await corps(req);
    await confirmerCode(c, d.code, ip); await effacerCompte(c);
    return json({ url: '/' }, 200, { 'Set-Cookie': cookie('', 0) });
  },
  // Copie de toutes les données de la personne (RGPD), sans les éléments secrets
  'GET export': async req => {
    const { sel, hash, sessions, ...c } = await connecte(req);
    return json({ compte: c, appareilsConnectes: sessions.length, progression: await lire('progressions', c.cle), questionsAuTuteur: await lire('tuteur', c.cle) }, 200, { 'Content-Disposition': 'attachment; filename="mes-donnees.json"' });
  },
  /* Espace de gestion de l'éditeur, protégé par le réglage ADMIN_CODE (12 caractères au moins) */
  'POST gestion': async (req, ip) => {
    const secret = process.env.ADMIN_CODE || '';
    if (secret.length < 12) throw new Refus(404, 'L\'espace de gestion n\'est pas activé.');
    const d = await corps(req);
    await limiter('gestion/' + ip, 100, 3600e3);
    if (!timingSafeEqual(Buffer.from(sha(String(d.cle))), Buffer.from(sha(secret)))) { await limiter('gestion-faux', 20, 3600e3); throw new Refus(401, 'Code de gestion incorrect.'); }
    const provisoire = () => Array.from({ length: 10 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[randomInt(31)]).join('');
    if (d.action === 'offrir') { // crée un compte gratuit, ou offre l'accès à un compte existant
      const c = await lireCompte(d.pseudo);
      if (c) { await majCompte(c.cle, x => { x.offert = true; x.suspendu = false; }); return json({ message: `Accès offert à ${c.pseudo}.` }); }
      const code = provisoire(); const n = await creerCompte(d.pseudo, code, { offert: true });
      return json({ message: `Compte ${n.pseudo} créé, accès offert. Code à lui transmettre : ${code}` });
    }
    if (d.action === 'lister') {
      const cs = (await Promise.all((await lister('comptes')).slice(0, 2000).map(k => lire('comptes', k)))).filter(Boolean);
      return json({ comptes: cs.sort((a, b) => b.cree - a.cree).map(c => ({ pseudo: c.pseudo, cree: c.cree, email: c.stripe.email || '', etat: c.suspendu ? 'Suspendu' : c.offert ? 'Offert' : c.actif ? (c.stripe.finPrevue ? 'Résilié, actif jusqu\'à l\'échéance' : 'Payé') : c.stripe.retracte ? 'Rétracté, remboursé' : c.stripe.payeLe ? 'Terminé' : 'Non payé' })) });
    }
    const c = await lireCompte(d.pseudo);
    if (!c) throw new Refus(404, 'Aucun compte à ce pseudo.');
    if (d.action === 'code') { const code = provisoire(), e = await empreinte(code); await majCompte(c.cle, x => { Object.assign(x, e); x.sessions = []; }); return json({ message: `Nouveau code de ${c.pseudo} : ${code}` }); }
    if (d.action === 'suspendre') { await majCompte(c.cle, x => { x.suspendu = true; x.offert = false; x.sessions = []; }); return json({ message: `${c.pseudo} est suspendu. Un abonnement éventuel reste à arrêter dans Stripe.` }); }
    if (d.action === 'retablir') { await majCompte(c.cle, x => { x.suspendu = false; }); return json({ message: `${c.pseudo} est rétabli.` }); }
    throw new Refus(400, 'Action inconnue.');
  }
};

/* ---------- Page des exercices ---------- */
async function exercices(req) {
  let c = await compteDeSession(jetonDe(req));
  if (!c) return versPage('/?motif=connexion');
  c = await verifierAcces(c);
  if (!accesOuvert(c)) return versPage('/compte.html');
  // « < » est neutralisé pour que les données ne puissent jamais fermer la balise script
  const tuteur = tuteurActif() ? { reste: await resteTuteur(c.cle), quota: quota() } : null;
  const donnees = JSON.stringify({ pseudo: c.pseudo, tuteur, progression: nettoyer(await lire('progressions', c.cle)) }).replace(/</g, '\\u003c');
  return new Response(contenu.replace('<!--COMPTE-->', () => `<script>window.COMPTE=${donnees}</script>`), { headers: {
    'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'same-origin',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'" } });
}

export default async function (req, context) {
  const u = new URL(req.url);
  try {
    if (u.pathname === '/exercices') return await exercices(req);
    const f = actions[`${req.method} ${u.pathname.slice(5)}`];
    if (!f) throw new Refus(404, 'Adresse inconnue.');
    // Refuse les demandes envoyées depuis un autre site
    const o = req.headers.get('origin');
    if (req.method !== 'GET' && (!o || new URL(o).host !== u.host)) throw new Refus(403, 'Demande refusée.');
    return await f(req, sha('ip|' + (context?.ip || '')).slice(0, 16), u.origin);
  } catch (e) {
    if (e instanceof Refus) return json({ erreur: e.message, ...e.plus }, e.statut);
    console.error(e);
    return u.pathname === '/exercices' ? new Response('Le site est momentanément indisponible. Réessayez dans quelques minutes.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
      : json({ erreur: 'Le service est momentanément indisponible. Réessayez dans quelques minutes.' }, 503);
  }
}
