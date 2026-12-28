/* Page d'identification : connexion, ou création d'un accès suivie du paiement */
import { $, api, boutonsAfficher, dire, surEnvoi, texteOffre } from './commun.js';

function vue() {
  const ins = location.hash === '#inscription';
  $('f-ins').hidden = !ins; $('f-con').hidden = ins;
  $('l-ins').toggleAttribute('aria-current', ins); $('l-con').toggleAttribute('aria-current', !ins);
  document.title = (ins ? 'Créer un accès' : 'Connexion') + ' – Exercices compta-finance';
}
addEventListener('hashchange', vue); vue(); boutonsAfficher();

const motif = new URLSearchParams(location.search).get('motif');
if (motif === 'session') dire($('m-con'), 'Vous avez été déconnecté : votre connexion a expiré ou votre compte est utilisé sur deux autres appareils.');

surEnvoi($('f-con'), $('m-con'), async () => {
  location.href = (await api('POST', 'connexion', { pseudo: $('c-pseudo').value, code: $('c-code').value })).url;
});
surEnvoi($('f-ins'), $('m-ins'), async () => {
  location.href = (await api('POST', 'inscription', { pseudo: $('i-pseudo').value, code: $('i-code').value, cgv: $('i-cgv').checked })).url;
});

api('GET', 'offre').then(o => {
  if (!o.ouvert) return fermer('Les inscriptions ne sont pas encore ouvertes.');
  const t = texteOffre(o); $('p-prix').textContent = t.prix; $('p-detail').textContent = t.detail;
  if (o.tuteur) { $('li-tut').textContent = `Tuteur IA : ${o.tuteur} questions par mois sur vos exercices et vos erreurs`; $('li-tut').hidden = false; }
}).catch(() => fermer('Le tarif ne peut pas être affiché pour le moment. Réessayez dans quelques minutes.'));
function fermer(texte) { $('p-prix').textContent = ''; $('p-detail').textContent = texte; $('i-champs').hidden = true; }
