/* Ménage quotidien : efface les compteurs d'essais périmés et les comptes jamais payés
   au bout de 30 jours (les données inutiles ne sont pas conservées). */
import { lire, lister, supprimer } from '../lib/stockage.mjs';
import { accesOuvert, effacerCompte, verifierAcces } from '../lib/comptes.mjs';

export const config = { schedule: '@daily' };
export default async function () {
  for (const k of await lister('essais')) { const e = await lire('essais', k); if (e && e.fin < Date.now()) await supprimer('essais', k); }
  for (const k of await lister('comptes')) {
    let c = await lire('comptes', k);
    if (!c || c.offert || c.suspendu || c.stripe.payeLe || c.stripe.retracte || Date.now() - c.cree < 30 * 86400e3) continue;
    try { c = await verifierAcces(c, true); if (!accesOuvert(c) && !c.stripe.payeLe && !c.stripe.checkout) await effacerCompte(c); }
    catch (e) { console.error('Ménage :', e.message); }
  }
}
