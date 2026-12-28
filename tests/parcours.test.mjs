import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { demarrer } from './stockage-local.mjs';
import { etat, installer, payer } from './faux-stripe.mjs';

let site, menage, arreter, modifier, lire;
const O = 'https://exemple.fr', CODE = 'bilan-2027';
before(async () => { arreter = await demarrer(); installer(); process.env.ADMIN_CODE = 'gestion-tres-secrete'; site = (await import('../netlify/functions/site.mjs')).default; menage = (await import('../netlify/functions/menage.mjs')).default; ({ modifier, lire } = await import('../netlify/lib/stockage.mjs')); });
after(() => arreter());

// Navigateur simplifié : garde le cookie d'une demande à l'autre
function nav(ip = '1.1.1.1') {
  let ck = '';
  return async (methode, chemin, corps, plus = {}) => {
    const r = await site(new Request(O + chemin, { method: methode, headers: { ...(ck ? { cookie: ck } : {}), ...(methode === 'GET' ? {} : { origin: O }), ...plus }, body: corps && JSON.stringify(corps) }), { ip });
    const s = r.headers.get('set-cookie'); if (s) { assert.match(s, /HttpOnly; Secure; SameSite=Lax/); ck = s.split(';')[0]; }
    const t = await r.text(); let d = null; try { d = JSON.parse(t); } catch { /* page HTML */ }
    return { statut: r.status, vers: r.headers.get('location'), t, d };
  };
}
const derniere = () => Object.keys(etat.sessions).at(-1);
async function abonne(pseudo, ip) { const n = nav(ip); await n('POST', '/api/inscription', { pseudo, code: CODE, cgv: true }); payer(derniere()); assert.equal((await n('GET', '/exercices')).statut, 200); return n; }

test('sans compte, les exercices restent fermés', async () => {
  const r = await nav()('GET', '/exercices'); assert.equal(r.statut, 303); assert.equal(r.vers, '/?motif=connexion'); assert.equal(r.t, '');
  assert.equal((await nav()('PUT', '/api/progression', { progression: {} })).statut, 401);
});
test('offre : prix lu chez Stripe', async () => { const { d } = await nav()('GET', '/api/offre'); assert.deepEqual([d.montant, d.type, d.intervalle], [799, 'abonnement', 'month']); });
test('inscription, paiement, ouverture, reconnexion', async () => {
  const n = nav('2.1.1.1');
  assert.equal((await n('POST', '/api/inscription', { pseudo: 'Élodie', code: CODE })).statut, 400); // CGV non acceptées
  assert.match((await n('POST', '/api/inscription', { pseudo: 'Élodie', code: CODE, cgv: true })).d.url, /checkout\.stripe/);
  assert.equal((await n('GET', '/exercices')).vers, '/compte.html'); // pas encore payé
  assert.equal((await n('PUT', '/api/progression', { progression: {} })).statut, 402);
  payer(derniere());
  const p = await n('GET', '/exercices'); assert.equal(p.statut, 200); assert.match(p.t, /window\.COMPTE=\{"pseudo":"Élodie"/);
  const m = nav('2.1.1.2'); assert.equal((await m('POST', '/api/connexion', { pseudo: 'ELODIE', code: CODE })).d.url, '/exercices');
  assert.equal((await nav('2.2')('POST', '/api/inscription', { pseudo: 'elodie', code: CODE, cgv: true })).statut, 409);
  const brut = JSON.stringify(await lire('comptes', 'elodie')); assert.ok(!brut.includes(CODE)); // code jamais stocké
});
test('payer sans revenir sur le site ouvre quand même l\'accès à la connexion', async () => {
  await nav('3.1')('POST', '/api/inscription', { pseudo: 'marc', code: CODE, cgv: true }); payer(derniere());
  assert.equal((await nav('3.2')('POST', '/api/connexion', { pseudo: 'marc', code: CODE })).d.url, '/exercices');
});
test('un paiement ouvert est repris, pas dupliqué', async () => {
  const n = nav('3.3'), a = (await n('POST', '/api/inscription', { pseudo: 'reprise', code: CODE, cgv: true })).d.url, avant = Object.keys(etat.sessions).length;
  assert.equal((await n('POST', '/api/paiement', { cgv: true })).d.url, a); assert.equal(Object.keys(etat.sessions).length, avant);
});
test('codes trop simples refusés', async () => { for (const code of ['12345', '111111', '123456', 'azerty', 'toto-toto']) assert.equal((await nav('4.' + code)('POST', '/api/inscription', { pseudo: 'toto-toto', code, cgv: true })).statut, 400, code); });
test('essais limités, même simultanés', async () => {
  await abonne('cible', '5.1'); const n = nav('5.2');
  const r = await Promise.all(Array.from({ length: 12 }, (_, i) => n('POST', '/api/connexion', { pseudo: 'cible', code: 'faux-' + i })));
  assert.ok(r.filter(x => x.statut === 401).length <= 6); assert.ok(r.every(x => x.statut !== 200));
  assert.equal((await n('POST', '/api/connexion', { pseudo: 'cible', code: CODE })).statut === 200, false);
});
test('demande venue d\'un autre site refusée', async () => { assert.equal((await nav()('POST', '/api/connexion', { pseudo: 'marc', code: CODE }, { origin: 'https://pirate.fr' })).statut, 403); });
test('deux appareils au plus', async () => {
  const a = await abonne('partage', '6.1'), b = nav('6.2'), c = nav('6.3');
  await b('POST', '/api/connexion', { pseudo: 'partage', code: CODE }); await c('POST', '/api/connexion', { pseudo: 'partage', code: CODE });
  assert.equal((await a('GET', '/exercices')).statut, 303); assert.equal((await b('GET', '/exercices')).statut, 200); assert.equal((await c('GET', '/exercices')).statut, 200);
});
test('progression : fusion entre appareils, remise à zéro, contenu piégé neutralisé', async () => {
  const n = await abonne('prog', '7.1');
  await n('PUT', '/api/progression', { progression: { done: { 'a|b|1|2': 1 }, lv: { 'a|b|1': { n: 3, ok: 5, tot: 6 } }, ue: { a: { b: { n: 3, ok: 5, tot: 6 } } } } });
  await n('PUT', '/api/progression', { progression: { done: { 'c|d|1|2': 1, '</script><script>x': 1 }, lv: { 'a|b|1': { n: 1, ok: '<b>', tot: 2 } }, ue: { a: { b: { n: 1, ok: 1, tot: 2 } } } } });
  let p = await lire('progressions', 'prog'); assert.deepEqual(Object.keys(p.done), ['a|b|1|2', 'c|d|1|2']); assert.equal(p.lv['a|b|1'].n, 3);
  await n('PUT', '/api/progression', { progression: { done: {}, ue: {}, lv: {} }, remise: true });
  p = await lire('progressions', 'prog'); assert.deepEqual(p, { done: {}, ue: {}, lv: {} });
});
test('résiliation : accès jusqu\'à l\'échéance, puis fermeture', async () => {
  const n = await abonne('resil', '8.1'); const r = (await n('POST', '/api/resilier')).d; assert.equal(r.finPrevue, true); assert.equal(r.acces, true);
  etat.abos[(await lire('comptes', 'resil')).stripe.abonnement].status = 'canceled';
  assert.equal((await n('GET', '/exercices')).statut, 200); // vérifié il y a moins de 6 h
  await modifier('comptes', 'resil', c => ({ ...c, verifie: 0 })); assert.equal((await n('GET', '/exercices')).vers, '/compte.html');
  assert.match((await n('POST', '/api/paiement', { cgv: true })).d.url, /stripe/); payer(derniere()); assert.equal((await n('GET', '/exercices')).statut, 200); // réabonnement
});
test('rétractation : remboursement et fermeture, une seule fois, pas après 14 jours', async () => {
  const n = await abonne('retract', '9.1'), avant = etat.remboursements.length;
  assert.ok((await n('POST', '/api/retracter')).d.contrat); assert.equal(etat.remboursements.length, avant + 1);
  assert.equal((await n('GET', '/exercices')).vers, '/compte.html'); assert.equal((await n('POST', '/api/retracter')).statut, 400);
  const m = await abonne('tardif', '9.2'); await modifier('comptes', 'tardif', c => { c.stripe.payeLe -= 16 * 86400e3; return c; });
  assert.equal((await m('POST', '/api/retracter')).statut, 400);
});
test('panne de Stripe : les abonnés gardent leur accès', async () => {
  const n = await abonne('panne', '10.1'); await modifier('comptes', 'panne', c => ({ ...c, verifie: 0 })); etat.panne = true;
  try { assert.equal((await n('GET', '/exercices')).statut, 200); } finally { etat.panne = false; }
});
test('changement de code et suppression du compte', async () => {
  const n = await abonne('change', '11.1');
  assert.equal((await n('POST', '/api/code', { code: 'faux-code', nouveau: 'nouveau-1' })).statut, 403);
  assert.equal((await n('POST', '/api/code', { code: CODE, nouveau: 'nouveau-1' })).statut, 200); assert.equal((await n('GET', '/exercices')).statut, 200);
  const e = (await n('GET', '/api/export')).t; assert.ok(!e.includes('"hash"') && !e.includes('"sel"'));
  const abo = (await lire('comptes', 'change')).stripe.abonnement;
  assert.equal((await n('POST', '/api/supprimer', { code: 'nouveau-1' })).statut, 200); assert.equal(await lire('comptes', 'change'), null); assert.equal(etat.abos[abo].status, 'canceled');
});
test('gestion : accès offert, nouveau code, suspension', async () => {
  const n = nav('12.1'), cle = 'gestion-tres-secrete';
  assert.equal((await n('POST', '/api/gestion', { cle: 'non', action: 'lister' })).statut, 401);
  const code = (await n('POST', '/api/gestion', { cle, action: 'offrir', pseudo: 'invite' })).d.message.split(': ').at(-1);
  const i = nav('12.2'); assert.equal((await i('POST', '/api/connexion', { pseudo: 'invite', code })).d.url, '/exercices');
  await n('POST', '/api/gestion', { cle, action: 'suspendre', pseudo: 'invite' }); assert.equal((await i('GET', '/exercices')).statut, 303);
  assert.ok((await n('POST', '/api/gestion', { cle, action: 'lister' })).d.comptes.length > 3);
});
test('ménage : seuls les comptes jamais payés et anciens sont effacés', async () => {
  await modifier('comptes', 'reprise', c => ({ ...c, cree: 0 })); await modifier('comptes', 'marc', c => ({ ...c, cree: 0 }));
  etat.sessions[(await lire('comptes', 'reprise')).stripe.checkout].status = 'expired'; await menage();
  assert.equal(await lire('comptes', 'reprise'), null); assert.ok(await lire('comptes', 'marc'));
});
