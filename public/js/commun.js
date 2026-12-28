/* Outils communs aux pages d'accès */
export const $ = id => document.getElementById(id);
export async function api(methode, action, donnees) {
  let r, d;
  try {
    r = await fetch('/api/' + action, { method: methode, headers: donnees ? { 'Content-Type': 'application/json' } : {}, body: donnees ? JSON.stringify(donnees) : undefined });
    d = await r.json();
  } catch { throw Object.assign(new Error('Connexion impossible. Vérifiez votre accès à internet, puis réessayez.'), { statut: 0 }); }
  if (!r.ok) throw Object.assign(new Error(d.erreur || 'Une erreur est survenue.'), { statut: r.status, champ: d.champ });
  return d;
}
// Affiche un message ; les lecteurs d'écran l'annoncent (role="status" ou "alert" dans la page)
export function dire(el, texte, ok = false) { el.textContent = texte; el.className = 'msg ' + (ok ? 'ok' : 'ko'); }
// Bouton « Afficher / Masquer » le code
export function boutonsAfficher() {
  document.querySelectorAll('[data-voir]').forEach(b => b.addEventListener('click', () => {
    const i = $(b.dataset.voir), voir = i.type === 'password';
    i.type = voir ? 'text' : 'password'; b.textContent = voir ? 'Masquer' : 'Afficher'; b.setAttribute('aria-pressed', voir);
  }));
}
// Envoi d'un formulaire : bouton bloqué pendant l'envoi, erreur affichée près du champ concerné
export function surEnvoi(form, msg, fn) {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const b = form.querySelector('[type=submit]'); msg.textContent = ''; b.disabled = true;
    form.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
    try { await fn(); }
    catch (err) {
      dire(msg, err.message);
      const c = err.champ && form.querySelector(`[name=${err.champ}]`);
      if (c) { c.setAttribute('aria-invalid', 'true'); c.focus(); }
    }
    b.disabled = false;
  });
}
export const euros = (n, devise) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: devise.toUpperCase(), minimumFractionDigits: n % 100 ? 2 : 0 }).format(n / 100);
const UNITE = { day: ['jour', 'jours'], week: ['semaine', 'semaines'], month: ['mois', 'mois'], year: ['an', 'ans'] };
export function texteOffre(o) {
  if (o.type === 'unique') return { prix: euros(o.montant, o.devise), detail: 'Paiement unique, sans renouvellement.' };
  const [s, p] = UNITE[o.intervalle];
  return { prix: `${euros(o.montant, o.devise)} ${o.nb > 1 ? `tous les ${o.nb} ${p}` : 'par ' + s}`, detail: 'Renouvelé automatiquement, résiliable à tout moment depuis « Mon compte ».' };
}
export const jour = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
