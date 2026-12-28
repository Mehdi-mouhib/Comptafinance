/* Progression : nettoyage de ce qu'envoie le navigateur et fusion entre appareils. */
const CLE = /^[a-z0-9|._-]{1,60}$/i;
const entier = v => Math.min(1e6, Math.max(0, Math.floor(Number(v) || 0)));
const score = s => { const tot = entier(s?.tot); return { n: entier(s?.n), ok: Math.min(entier(s?.ok), tot), tot }; };
const objet = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.entries(o).filter(([k]) => CLE.test(k) && k !== '__proto__') : [];

export function nettoyer(p) {
  const r = { done: {}, ue: {}, lv: {} };
  objet(p?.done).slice(-5000).forEach(([k]) => { r.done[k] = 1; });
  objet(p?.lv).slice(0, 500).forEach(([k, s]) => { r.lv[k] = score(s); });
  objet(p?.ue).slice(0, 30).forEach(([u, th]) => { r.ue[u] = {}; objet(th).slice(0, 100).forEach(([t, s]) => { r.ue[u][t] = score(s); }); });
  return r;
}
// Deux appareils : pour chaque thème, on garde le compteur le plus avancé
const mieux = (a, b) => !a ? b : !b ? a : b.n >= a.n ? b : a;
export function fusionner(x, y) {
  const a = nettoyer(x), b = nettoyer(y), r = { done: { ...a.done, ...b.done }, ue: {}, lv: {} };
  for (const k of new Set([...Object.keys(a.lv), ...Object.keys(b.lv)])) r.lv[k] = mieux(a.lv[k], b.lv[k]);
  for (const u of new Set([...Object.keys(a.ue), ...Object.keys(b.ue)])) {
    r.ue[u] = {};
    for (const t of new Set([...Object.keys(a.ue[u] || {}), ...Object.keys(b.ue[u] || {})])) r.ue[u][t] = mieux(a.ue[u]?.[t], b.ue[u]?.[t]);
  }
  return r;
}
