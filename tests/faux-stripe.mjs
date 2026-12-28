/* Imitation de Stripe pour les essais : aucun appel réel, aucun argent. */
export const etat = { sessions: {}, abos: {}, paiements: {}, remboursements: [], prix: { id: 'price_test', active: true, unit_amount: 799, currency: 'eur', type: 'recurring', recurring: { interval: 'month', interval_count: 1 } }, panne: false };
let n = 0;
const vrai = globalThis.fetch;
export function payer(id) { // la personne valide sa carte sur la page de paiement
  const s = etat.sessions[id]; s.status = 'complete'; s.payment_status = 'paid'; s.customer = 'cus_' + id; s.customer_details = { email: 'essai@example.org' };
  const pi = 'pi_' + id; etat.paiements[pi] = { id: pi, status: 'succeeded', latest_charge: { refunded: false, disputed: false } };
  if (s.mode === 'subscription') { s.subscription = 'sub_' + id; etat.abos[s.subscription] = { id: s.subscription, status: 'active', cancel_at_period_end: false, current_period_end: Math.floor(Date.now() / 1000) + 30 * 86400, latest_invoice: { payment_intent: pi } }; }
  else s.payment_intent = pi;
}
export function installer(pagePaiement = id => 'https://checkout.stripe.com/c/' + id) {
  process.env.STRIPE_SECRET_KEY = 'cle_factice'; process.env.STRIPE_PRICE_ID = 'price_test';
  globalThis.fetch = async (u, o = {}) => {
    if (!String(u).startsWith('https://api.stripe.com/v1/')) return vrai(u, o);
    if (etat.panne) throw new Error('panne simulée');
    const url = new URL(u), [type, a, b] = url.pathname.slice(4).split('/').map(x => x), p = new URLSearchParams(o.body || '');
    const rep = (d, s = 200) => new Response(JSON.stringify(d ?? { error: { message: 'introuvable' } }), { status: d ? s : 404 });
    if (type === 'prices') return rep(etat.prix);
    if (type === 'checkout') {
      const id = url.pathname.split('/')[4], fin = url.pathname.split('/')[5];
      if (!id) { const s = { id: 'cs_' + ++n, status: 'open', payment_status: 'unpaid', mode: p.get('mode'), client_reference_id: p.get('client_reference_id'), created: Math.floor(Date.now() / 1000), success_url: p.get('success_url') }; s.url = pagePaiement(s.id); etat.sessions[s.id] = s; return rep(s); }
      if (fin === 'expire') { etat.sessions[id].status = 'expired'; }
      return rep(etat.sessions[id]);
    }
    if (type === 'subscriptions') { const s = etat.abos[a]; if (o.method === 'POST') s.cancel_at_period_end = p.get('cancel_at_period_end') === 'true'; if (o.method === 'DELETE') s.status = 'canceled'; return rep(s); }
    if (type === 'payment_intents') return rep(etat.paiements[a]);
    if (type === 'refunds') { const pi = p.get('payment_intent'); etat.paiements[pi].latest_charge.refunded = true; etat.remboursements.push(pi); return rep({ id: 're_1' }); }
    return rep(null);
  };
}
