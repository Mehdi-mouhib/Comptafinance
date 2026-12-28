/* Page « Mon compte » : état de l'accès, paiement, résiliation, rétractation, code, données */
import { $, api, boutonsAfficher, dire, jour, surEnvoi, texteOffre } from './commun.js';

boutonsAfficher();
const echec = e => { if (e.statut === 401) location.href = '/?motif=connexion'; else dire($('m-etat'), e.message); };

async function afficher(c) {
  $('pseudo').textContent = c.pseudo;
  let gros, detail = '';
  if (c.suspendu) { gros = 'Accès suspendu'; detail = 'Contactez l\'éditeur du site (voir les mentions légales).'; }
  else if (c.offert) { gros = 'Accès actif'; detail = 'Cet accès vous est offert.'; }
  else if (c.acces && c.type === 'abonnement') {
    gros = 'Abonnement actif';
    detail = c.finPrevue ? `Résiliation enregistrée. Vous gardez l'accès jusqu'au ${jour(c.echeance)}.` : `Prochain renouvellement le ${jour(c.echeance)}.`;
  } else if (c.acces) { gros = 'Accès actif'; detail = `Payé le ${jour(c.payeLe)}, sans renouvellement.`; }
  else { gros = 'Accès non actif'; detail = c.paiementOuvert ? 'Votre paiement n\'est pas terminé. Si vous venez de payer, actualisez cette page dans un instant.' : 'Réglez votre accès pour ouvrir les exercices.'; }
  $('e-gros').textContent = gros; $('e-detail').textContent = detail;
  $('b-exos').hidden = !c.acces;
  $('f-payer').hidden = c.acces || c.suspendu;
  $('s-resilier').hidden = !(c.acces && c.type === 'abonnement' && !c.finPrevue);
  $('s-retracter').hidden = !c.retractable;
  $('corps').hidden = false; $('attente').hidden = true;
  if (!$('f-payer').hidden) {
    const o = await api('GET', 'offre').catch(() => ({ ouvert: false }));
    if (o.ouvert) { const t = texteOffre(o); $('p-prix').textContent = t.prix; $('p-detail').textContent = t.detail; }
    else { $('p-detail').textContent = 'Le paiement n\'est pas disponible pour le moment.'; $('p-champs').hidden = true; }
  }
}
api('GET', 'compte').then(afficher).catch(e => { $('attente').textContent = e.message; echec(e); });

surEnvoi($('f-payer'), $('m-payer'), async () => { location.href = (await api('POST', 'paiement', { cgv: $('p-cgv').checked })).url; });
$('b-sortir').onclick = () => api('POST', 'deconnexion').catch(() => {}).then(() => { location.href = '/'; });

/* Confirmation dans une fenêtre, avant toute action définitive */
function confirmer(titre, texte, bouton) {
  $('d-titre').textContent = titre; $('d-texte').textContent = texte; $('d-ok').textContent = bouton;
  const d = $('dlg'); d.returnValue = ''; d.showModal();
  return new Promise(ok => d.addEventListener('close', () => ok(d.returnValue === 'ok'), { once: true }));
}
$('b-resilier').onclick = async () => {
  if (!await confirmer('Résilier votre abonnement', 'Il ne sera plus renouvelé. Vous gardez l\'accès jusqu\'à la fin de la période déjà payée.', 'Confirmer la résiliation')) return;
  try { await afficher(await api('POST', 'resilier')); dire($('m-etat'), 'Votre résiliation est enregistrée.', true); $('m-etat').scrollIntoView({ block: 'center' }); } catch (e) { echec(e); }
};
$('b-retracter').onclick = async () => {
  if (!await confirmer('Renoncer au contrat', 'Vous serez remboursé de la totalité de votre achat sur la carte utilisée, et votre accès aux exercices sera fermé immédiatement.', 'Confirmer la rétractation')) return;
  try {
    const r = await api('POST', 'retracter');
    const quand = new Date(r.date).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'medium' });
    // Accusé de réception conservable (support durable)
    const texte = `ACCUSÉ DE RÉCEPTION DE RÉTRACTATION\n\nSite : Exercices compta-finance (${location.host})\nPseudo : ${r.pseudo}\nAdresse e-mail de l'achat : ${r.email || 'non communiquée'}\nContrat concerné : accès au site, référence ${r.contrat}\nDéclaration : « Je renonce au contrat désigné ci-dessus. »\nReçue le : ${quand}\n\nLe remboursement intégral a été demandé sur le moyen de paiement utilisé pour l'achat.\n`;
    const a = $('l-accuse'); a.href = URL.createObjectURL(new Blob([texte], { type: 'text/plain;charset=utf-8' })); a.hidden = false;
    dire($('m-etat'), `Rétractation reçue le ${quand}. Le remboursement est demandé.`, true);
    await afficher(await api('GET', 'compte')); $('m-etat').scrollIntoView({ block: 'center' });
  } catch (e) { echec(e); }
};
surEnvoi($('f-code'), $('m-code'), async () => {
  await api('POST', 'code', { code: $('k-code').value, nouveau: $('k-nouveau').value });
  $('f-code').reset(); dire($('m-code'), 'Votre code est changé. Vos autres appareils sont déconnectés.', true);
});
surEnvoi($('f-sup'), $('m-sup'), async () => {
  if (!await confirmer('Supprimer votre compte', 'Votre compte et votre progression seront effacés définitivement. Un abonnement en cours est arrêté tout de suite, sans remboursement.', 'Supprimer définitivement')) return;
  await api('POST', 'supprimer', { code: $('s-code').value }); location.href = '/';
});
