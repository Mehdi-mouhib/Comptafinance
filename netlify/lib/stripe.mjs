/* Paiement : appels à l'API Stripe. Le numéro de carte ne passe jamais par ce site.
   Deux réglages, à saisir dans Netlify (jamais dans le code) :
   - STRIPE_SECRET_KEY : la clé secrète du compte Stripe ;
   - STRIPE_PRICE_ID   : l'identifiant du tarif (price_…). Le site s'adapte seul
     selon que ce tarif est un abonnement ou un paiement unique. */
export const configure = () => !!(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID);

// Transforme {a:{b:1}} en a[b]=1, le format attendu par Stripe
function aplatir(o, prefixe = '', out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(o)) {
    const cle = prefixe ? `${prefixe}[${k}]` : k;
    if (v === undefined || v === null) continue;
    if (typeof v === 'object') aplatir(v, cle, out); else out.append(cle, String(v));
  }
  return out;
}
export async function stripe(methode, chemin, params, idempotence) {
  const q = params ? aplatir(params) : null;
  const r = await fetch('https://api.stripe.com/v1/' + chemin + (q && methode === 'GET' ? '?' + q : ''), {
    method: methode,
    headers: {
      Authorization: 'Bearer ' + process.env.STRIPE_SECRET_KEY,
      'Stripe-Version': '2024-06-20',
      ...(idempotence ? { 'Idempotency-Key': idempotence } : {}),
      ...(q && methode !== 'GET' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {})
    },
    body: q && methode !== 'GET' ? q.toString() : undefined,
    signal: AbortSignal.timeout(8000)
  });
  const d = await r.json();
  if (!r.ok) { const e = new Error('Stripe : ' + (d.error?.message || r.status)); e.code = d.error?.code; throw e; }
  return d;
}

// Le tarif est gardé en mémoire 5 minutes pour ne pas interroger Stripe à chaque visite
let cache = null;
export async function tarif() {
  if (!configure()) return null;
  if (cache && cache.id === process.env.STRIPE_PRICE_ID && Date.now() - cache.t < 300e3) return cache.p;
  const p = await stripe('GET', 'prices/' + encodeURIComponent(process.env.STRIPE_PRICE_ID));
  if (!p.active || p.unit_amount == null) throw new Error('Tarif Stripe inactif ou sans montant fixe');
  cache = { id: process.env.STRIPE_PRICE_ID, t: Date.now(), p };
  return p;
}
