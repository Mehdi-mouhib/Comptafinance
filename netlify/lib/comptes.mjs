/* Comptes : pseudo + code, appareils connectés, état de l'accès payant. */
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { creer, lire, modifier, supprimer } from './stockage.mjs';
import { configure, stripe, tarif } from './stripe.mjs';

const scrypt = promisify(scryptCb);
const JOUR = 86400e3;
export const DUREE_SESSION = 30 * JOUR;  // connexion conservée 30 jours
export const MAX_APPAREILS = 2;          // limite le partage d'un même accès
const VALIDITE = 6 * 3600e3;             // l'accès est revérifié chez Stripe toutes les 6 heures

export const sha = s => createHash('sha256').update(s).digest('hex');
export class Refus extends Error { constructor(statut, message, plus = {}) { super(message); this.statut = statut; this.plus = plus; } }

/* ---------- Pseudo et code ---------- */
// « Élodie.B » et « elodie.b » désignent le même compte
export const clePseudo = p => String(p ?? '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function controlerPseudo(p) {
  if (!/^[a-z0-9][a-z0-9._-]{2,19}$/.test(clePseudo(p))) throw new Refus(400, 'Le pseudo doit compter 3 à 20 caractères : lettres, chiffres, point, tiret ou tiret bas.', { champ: 'pseudo' });
}
export function controlerCode(code, pseudo) {
  const c = String(code ?? '');
  if (c.length < 6 || c.length > 100) throw new Refus(400, 'Le code doit compter au moins 6 caractères.', { champ: 'code' });
  if (/^(.)\1+$/.test(c) || '01234567890'.includes(c) || '09876543210'.includes(c) || ['azerty', 'qwerty', 'motdepasse', 'password'].includes(c.toLowerCase()) || clePseudo(c) === clePseudo(pseudo))
    throw new Refus(400, 'Ce code est trop facile à deviner. Choisissez-en un autre.', { champ: 'code' });
}
// Le code n'est jamais enregistré : seule son empreinte (scrypt + sel aléatoire) l'est
export async function empreinte(code) {
  const sel = randomBytes(16).toString('hex');
  return { sel, hash: (await scrypt(String(code), sel, 64)).toString('hex') };
}
export async function codeJuste(compte, code) {
  // Même durée de calcul si le pseudo n'existe pas, pour ne rien révéler
  const h = await scrypt(String(code ?? '').slice(0, 100), compte?.sel || 'sel-factice', 64);
  return !!compte && timingSafeEqual(h, Buffer.from(compte.hash, 'hex'));
}

/* ---------- Limitation des essais ---------- */
// Compte l'essai AVANT de vérifier le code, pour résister aux envois simultanés
export async function limiter(cle, max, duree) {
  let trop = false;
  await modifier('essais', cle, e => {
    const v = e && e.fin > Date.now() ? e : { n: 0, fin: Date.now() + duree };
    trop = v.n >= max;
    return trop ? undefined : { n: v.n + 1, fin: v.fin };
  });
  if (trop) throw new Refus(429, 'Trop d\'essais. Patientez quelques minutes avant de recommencer.');
}

/* ---------- Compte ---------- */
export async function creerCompte(pseudo, code, plus = {}) {
  controlerPseudo(pseudo); controlerCode(code, pseudo);
  const cle = clePseudo(pseudo);
  const c = { cle, pseudo: String(pseudo).trim(), uid: randomBytes(12).toString('hex'), ...(await empreinte(code)), cree: Date.now(),
    offert: false, suspendu: false, actif: false, verifie: 0, stripe: {}, sessions: [], ...plus };
  if (!await creer('comptes', cle, c)) throw new Refus(409, 'Ce pseudo est déjà pris. Si c\'est le vôtre, connectez-vous ; sinon, choisissez-en un autre.', { champ: 'pseudo' });
  return c;
}
export const lireCompte = pseudo => /^[a-z0-9._-]{3,20}$/.test(clePseudo(pseudo)) ? lire('comptes', clePseudo(pseudo)) : null;
export const majCompte = (cle, fn) => modifier('comptes', cle, c => {
  if (!c) throw new Refus(404, 'Ce compte n\'existe plus.');
  return fn(c) === false ? undefined : c;
});

/* ---------- Connexion ---------- */
// Le navigateur reçoit un jeton aléatoire ; le serveur n'en garde que l'empreinte
export async function ouvrirSession(cle) {
  const jeton = randomBytes(32).toString('hex');
  await majCompte(cle, c => {
    c.sessions = c.sessions.filter(s => s.fin > Date.now()).slice(-(MAX_APPAREILS - 1));
    c.sessions.push({ h: sha(jeton), fin: Date.now() + DUREE_SESSION });
  });
  return `${cle}~${jeton}`;
}
export async function compteDeSession(valeur) {
  const [cle, jeton] = String(valeur || '').split('~');
  if (!cle || !jeton) return null;
  const c = await lireCompte(cle);
  return c?.sessions.some(s => s.h === sha(jeton) && s.fin > Date.now()) ? c : null;
}

/* ---------- Accès payant ---------- */
export const accesOuvert = c => !c.suspendu && (c.offert || c.actif);

/* Interroge Stripe et met le compte à jour. Aucun « webhook » à configurer :
   la vérification se fait quand la personne ouvre le site. */
export async function verifierAcces(c, force = false) {
  if (c.suspendu || c.offert || !configure()) return c;
  const s = c.stripe;
  if (!s.checkout && !s.abonnement && !s.paiement) return c;
  if (!force && !s.checkout && c.actif && Date.now() - c.verifie < VALIDITE) return c;
  try {
    const n = { ...s }; let actif = false;
    if (n.checkout) {
      const k = await stripe('GET', 'checkout/sessions/' + n.checkout);
      if (k.status === 'expired') delete n.checkout;
      else if (k.status === 'complete' && k.payment_status !== 'unpaid' && k.client_reference_id === c.uid) {
        delete n.checkout; delete n.abonnement; delete n.paiement; delete n.retracte;
        if (k.subscription) n.abonnement = k.subscription; else n.paiement = k.payment_intent;
        n.client = k.customer; n.email = k.customer_details?.email || ''; n.payeLe = k.created * 1000;
      }
    }
    if (n.abonnement) {
      const a = await stripe('GET', 'subscriptions/' + n.abonnement);
      // past_due : la carte a été refusée, Stripe réessaie ; l'accès reste ouvert pendant ce délai
      actif = ['active', 'trialing', 'past_due'].includes(a.status);
      n.finPrevue = a.cancel_at_period_end; n.echeance = a.current_period_end * 1000;
    } else if (n.paiement) {
      const p = await stripe('GET', 'payment_intents/' + n.paiement, { expand: { 0: 'latest_charge' } });
      actif = p.status === 'succeeded' && !p.latest_charge?.refunded && !p.latest_charge?.disputed;
    }
    return await majCompte(c.cle, x => {
      // Une autre requête a changé le dossier de paiement entre-temps : on garde le sien
      if (JSON.stringify(x.stripe) !== JSON.stringify(s)) return false;
      x.stripe = n; x.actif = actif; x.verifie = Date.now();
    });
  } catch (e) {
    if (e instanceof Refus) throw e;
    console.error('Vérification Stripe impossible :', e.message);
    return c; // panne de Stripe : on garde le dernier état connu
  }
}

// Ouvre (ou reprend) la page de paiement Stripe et renvoie son adresse
export async function ouvrirPaiement(c, origine) {
  if (!configure()) throw new Refus(503, 'Les inscriptions ne sont pas encore ouvertes.');
  c = await verifierAcces(c, true);
  if (accesOuvert(c)) return '/exercices';
  if (c.suspendu) throw new Refus(403, 'Ce compte est suspendu. Contactez l\'éditeur du site.');
  if (c.stripe.checkout) {
    const k = await stripe('GET', 'checkout/sessions/' + c.stripe.checkout);
    if (k.status === 'open') return k.url;
    if (k.status === 'complete') throw new Refus(409, 'Votre paiement est en cours de validation par la banque. Revenez un peu plus tard.');
  }
  const p = await tarif(), abo = p.type === 'recurring';
  const k = await stripe('POST', 'checkout/sessions', {
    mode: abo ? 'subscription' : 'payment', locale: 'fr',
    line_items: { 0: { price: p.id, quantity: 1 } },
    client_reference_id: c.uid, metadata: { pseudo: c.pseudo },
    customer: c.stripe.client, customer_creation: abo || c.stripe.client ? undefined : 'always',
    custom_text: { submit: { message: 'Vous disposez de 14 jours pour vous rétracter, depuis la page « Mon compte ».' } },
    success_url: origine + '/exercices', cancel_url: origine + '/compte.html',
    expires_at: Math.floor(Date.now() / 1000) + 2 * 3600
  });
  const vu = c.stripe.checkout;
  const x = await majCompte(c.cle, y => { if (y.stripe.checkout && y.stripe.checkout !== vu) return false; y.stripe.checkout = k.id; });
  if (x.stripe.checkout !== k.id) { // deux clics simultanés : on ne garde qu'une page de paiement
    await stripe('POST', `checkout/sessions/${k.id}/expire`);
    return (await stripe('GET', 'checkout/sessions/' + x.stripe.checkout)).url || '/compte.html';
  }
  return k.url;
}

// Délai légal : 14 jours, le jour de l'achat ne comptant pas
export const peutSeRetracter = c => !c.offert && !!(c.stripe.abonnement || c.stripe.paiement) && c.actif && Date.now() < c.stripe.payeLe + 15 * JOUR;

export async function resilier(c) {
  if (!c.stripe.abonnement) throw new Refus(400, 'Aucun abonnement en cours.');
  await stripe('POST', 'subscriptions/' + c.stripe.abonnement, { cancel_at_period_end: true });
  return verifierAcces(await lireCompte(c.cle), true);
}
// Rétractation : remboursement intégral, puis fermeture de l'accès
export async function retracter(c) {
  c = await verifierAcces(c, true);
  if (!peutSeRetracter(c)) throw new Refus(400, 'Le délai de rétractation de 14 jours est dépassé ou aucun achat n\'est en cours.');
  let pi = c.stripe.paiement;
  if (c.stripe.abonnement) {
    const a = await stripe('GET', 'subscriptions/' + c.stripe.abonnement, { expand: { 0: 'latest_invoice' } });
    pi = a.latest_invoice?.payment_intent;
  }
  if (pi) try { await stripe('POST', 'refunds', { payment_intent: pi }, 'retractation-' + pi); }
  catch (e) { if (e.code !== 'charge_already_refunded') throw e; }
  if (c.stripe.abonnement) await stripe('DELETE', 'subscriptions/' + c.stripe.abonnement);
  const date = Date.now(), contrat = c.stripe.abonnement || c.stripe.paiement;
  await majCompte(c.cle, x => { x.actif = false; x.stripe = { client: x.stripe.client, email: x.stripe.email, retracte: { date, contrat } }; });
  return { date, contrat, email: c.stripe.email };
}
// Effacement complet (RGPD). Un abonnement en cours est d'abord arrêté chez Stripe.
export async function effacerCompte(c) {
  c = await verifierAcces(c, true);
  if (c.stripe.checkout) {
    const k = await stripe('GET', 'checkout/sessions/' + c.stripe.checkout);
    if (k.status === 'complete') throw new Refus(409, 'Un paiement est en cours de validation : réessayez plus tard.');
    if (k.status === 'open') await stripe('POST', `checkout/sessions/${c.stripe.checkout}/expire`);
  }
  if (c.stripe.abonnement && c.actif) await stripe('DELETE', 'subscriptions/' + c.stripe.abonnement);
  await supprimer('progressions', c.cle);
  await supprimer('tuteur', c.cle);
  await supprimer('comptes', c.cle);
}
