/* ===== Onglet Méthode : apprendre la comptabilité ===== */
// Comptes proposés dans l'entraîneur « débit ou crédit »
const CPT={'101':'Capital','164':'Emprunts auprès des établissements de crédit','2154':'Matériel industriel','2815':'Amortissements des installations techniques','401':'Fournisseurs','404':'Fournisseurs d\'immobilisations','4081':'Fournisseurs – factures non parvenues','411':'Clients','416':'Clients douteux ou litigieux','4181':'Clients – factures à établir','421':'Personnel – rémunérations dues','431':'Sécurité sociale','455':'Associés – comptes courants','486':'Charges constatées d\'avance','487':'Produits constatés d\'avance','491':'Dépréciations des comptes de clients','512':'Banque','530':'Caisse','607':'Achats de marchandises','6135':'Locations mobilières','616':'Primes d\'assurance','641':'Rémunérations du personnel','661':'Charges d\'intérêts','6811':'Dotations aux amortissements','6817':'Dotations aux dépréciations des actifs circulants','706':'Prestations de services','707':'Ventes de marchandises','7817':'Reprises sur dépréciations des actifs circulants'};
// Opérations : [texte, compte débité, compte crédité, explication]
const OPS=[
 [m=>`Achat de marchandises à crédit pour ${fe(m)} HT (TVA ignorée).`,'607','401','La charge d\'achat augmente (débit) ; la dette envers le fournisseur naît (crédit).'],
 [m=>`Vente de marchandises à crédit pour ${fe(m)} HT (TVA ignorée).`,'411','707','La créance client augmente (débit) ; le produit de vente est constaté (crédit).'],
 [m=>`Un client règle ${fe(m)} par virement.`,'512','411','La banque augmente (débit) ; la créance client disparaît (crédit).'],
 [m=>`Règlement d'un fournisseur de marchandises par virement : ${fe(m)}.`,'401','512','La dette fournisseur s\'éteint (débit) ; la banque diminue (crédit).'],
 [m=>`Obtention d'un emprunt bancaire de ${fe(m*10)} versé sur le compte.`,'512','164','La banque augmente (débit) ; une dette financière naît (crédit).'],
 [m=>`Remboursement de ${fe(m)} de capital d'emprunt.`,'164','512','La dette financière diminue (débit) ; la banque diminue (crédit).'],
 [m=>`Paiement de ${fe(m/10)} d'intérêts d'emprunt.`,'661','512','Les intérêts sont une charge financière (débit) ; la banque diminue (crédit).'],
 [m=>`Les associés apportent ${fe(m*10)} en numéraire, déposés en banque.`,'512','101','La banque augmente (débit) ; les capitaux propres augmentent (crédit).'],
 [m=>`Achat à crédit d'une machine de production pour ${fe(m*5)} HT (TVA ignorée).`,'2154','404','L\'immobilisation entre à l\'actif (débit) ; la dette envers le fournisseur d\'immobilisation naît (crédit, compte 404 et non 401).'],
 [m=>`Dotation annuelle aux amortissements de la machine : ${fe(m)}.`,'6811','2815','La dotation est une charge (débit) ; le cumul des amortissements, qui corrige l\'actif, augmente (crédit).'],
 [m=>`Dépréciation d'une créance douteuse : ${fe(m/5)}.`,'6817','491','La dotation est une charge (débit) ; la dépréciation, qui corrige l\'actif, augmente (crédit).'],
 [m=>`Une dépréciation de créance de ${fe(m/5)} devient sans objet.`,'491','7817','La dépréciation diminue (débit) ; la reprise est un produit (crédit).'],
 [m=>`Paiement par virement du loyer mensuel d'un matériel : ${fe(m/4)}.`,'6135','512','La location est une charge (débit) ; la banque diminue (crédit).'],
 [m=>`Inventaire : sur une prime d'assurance payée en N, ${fe(m/4)} concernent N+1.`,'486','616','On retire de N la part de charge concernant N+1 : la charge diminue (crédit) et une créance de régularisation apparaît (débit).'],
 [m=>`Inventaire : une prestation facturée et encaissée en N sera réalisée en N+1 pour ${fe(m/3)}.`,'706','487','Le produit de N diminue (débit) ; une dette de régularisation apparaît au passif (crédit).'],
 [m=>`Retrait de ${fe(m/10)} à la banque pour alimenter la caisse.`,'530','512','La caisse augmente (débit) ; la banque diminue (crédit).'],
 [m=>`Paiement des salaires nets par virement : ${fe(m)}.`,'421','512','La dette envers le personnel s\'éteint (débit) ; la banque diminue (crédit).'],
 [m=>`Constatation des salaires bruts du mois : ${fe(m)} (on ignore ici les retenues).`,'641','421','La rémunération est une charge (débit) ; la dette envers les salariés naît (crédit).'],
 [m=>`Paiement des cotisations à l'URSSAF : ${fe(m/2)}.`,'431','512','La dette sociale s\'éteint (débit) ; la banque diminue (crédit).'],
 [m=>`Inventaire : marchandises reçues pour ${fe(m)} HT, facture non encore reçue (TVA ignorée).`,'607','4081','La charge appartient à N (débit) ; la dette est certaine mais la facture manque (crédit, compte 4081).'],
 [m=>`Inventaire : marchandises livrées pour ${fe(m)} HT, facture non encore établie (TVA ignorée).`,'4181','707','Le produit appartient à N (crédit) ; la créance existe déjà (débit, compte 4181).'],
 [m=>`Un associé prête ${fe(m*2)} à la société, versés sur le compte bancaire.`,'512','455','La banque augmente (débit) ; la société a une dette envers l\'associé (crédit).'],
 [m=>`Un client de ${fe(m)} TTC fait l'objet d'une procédure collective.`,'416','411','Simple reclassement : la créance passe en clients douteux (débit 416, crédit 411), sans effet sur le résultat.']
];
const SENS=[['Actif (emplois)','Débit','Crédit','Banque, clients, stocks, immobilisations'],['Passif (ressources)','Crédit','Débit','Capital, emprunts, fournisseurs, dettes sociales'],['Charges','Débit','Crédit (rare : annulation)','Achats, salaires, dotations, intérêts'],['Produits','Crédit','Débit (rare : annulation)','Ventes, reprises, produits financiers']];
const CLASSES=[['1','Comptes de capitaux','Capital, réserves, résultat, provisions, emprunts'],['2','Immobilisations','Incorporelles, corporelles, financières, amortissements'],['3','Stocks et en-cours','Marchandises, matières, produits finis'],['4','Tiers','Fournisseurs, clients, personnel, État, régularisations'],['5','Financiers','Banque, caisse, valeurs mobilières de placement'],['6','Charges','Achats, services extérieurs, personnel, dotations'],['7','Produits','Ventes, production, reprises, produits financiers']];
const METHO=[
 ['La méthode en quatre questions',['Quels comptes sont concernés ? Repérez les éléments qui changent (la banque, un client, une charge…).','Quelle est la nature de chaque compte : actif, passif, charge ou produit ?','Chaque compte augmente-t-il ou diminue-t-il ?','Appliquez le sens : actif et charge augmentent au débit, passif et produit augmentent au crédit. Vérifiez que total débit = total crédit.']],
 ['Du journal aux états financiers',['Le journal enregistre chaque opération dans l\'ordre chronologique, à partir d\'une pièce justificative.','Le grand livre regroupe les mouvements par compte.','La balance liste les soldes : total des débits = total des crédits.','Les comptes de bilan (classes 1 à 5) forment le bilan ; les comptes de gestion (6 et 7) forment le compte de résultat. Le résultat fait le lien entre les deux.']],
 ['Les travaux d\'inventaire, dans l\'ordre',['Stocks : constatation de la variation de stock (SI − SF).','Amortissements : dotation de l\'exercice, prorata temporis la première année.','Dépréciations : créances (sur le HT), stocks, titres, immobilisations.','Provisions pour risques et charges : obligation, probabilité, estimation fiable.','Régularisations : charges et produits constatés d\'avance, charges à payer, produits à recevoir.','Opérations en devises : écarts de conversion et provision pour perte de change.','Impôt sur les sociétés, puis détermination du résultat.']],
 ['Les pièges que relèvent les jurys',['Confondre dette (certaine), charge à payer (montant connu, facture absente) et provision (montant ou échéance incertain).','Calculer une dépréciation de créance sur le TTC : la base est le HT.','Comptabiliser les remises et rabais figurant sur la facture : on enregistre le net commercial ; l\'escompte, lui, est comptabilisé.','Utiliser le 411 ou le 401 pour des cessions ou achats d\'immobilisations : ce sont les comptes 462 et 404.','Oublier l\'extourne des régularisations au début de l\'exercice suivant.','Oublier le prorata temporis (mois ou jours) sur les amortissements et les intérêts courus.','Confondre rentabilité (résultat / capitaux investis) et profitabilité (résultat / chiffre d\'affaires), liquidité et solvabilité.']],
 ['Apprendre efficacement',['Refaire plutôt que relire : chaque thème du site produit un exercice nouveau à chaque clic.','Répétition espacée : revoir un thème à J+1, J+3, J+7 puis J+21.','Rédiger l\'écriture avant de regarder le corrigé, puis expliquer à voix haute chaque sens débit / crédit.','Tenir une fiche par thème : définition, schéma d\'écritures, calcul type, piège principal.','Alterner les UE dans une même séance : c\'est plus difficile, mais on retient mieux (entraînement entrelacé).','Une semaine type : 4 séances d\'exercices ciblés, 1 cas de synthèse, 1 révision des questions de cours, 1 épreuve blanche par mois.']],
 ['Méthode pour l\'épreuve de 5 heures',['Lire tout le sujet et les annexes (20 à 25 minutes) : repérer les questions indépendantes et les données de chaque dossier.','Répartir le temps : environ 1 h 30 par dossier, et 15 minutes de relecture.','Présenter chaque calcul : formule, application numérique, résultat avec son unité.','Répondre aux questions de cours en définissant, puis en appliquant au cas.','Pour une note de synthèse : courte introduction, deux ou trois idées argumentées à partir des chiffres, recommandation.','Ne jamais rester bloqué : supposer un résultat, l\'indiquer et poursuivre.']]
];
let MQ=null,MS={ok:0,n:0};
function newDrill(){const R=rng('m'+Math.random()),k=Math.floor(R.r()*OPS.length),m=R.s(400,9000,10);MQ={k,m}}
function renderMeth(){
  if(!MQ)newDrill();const o=OPS[MQ.k],opts=Object.keys(CPT).map(c=>`<option value="${c}">${c} · ${CPT[c]}</option>`).join('');
  $('app').innerHTML=`<article class="ex">
   <h2>Méthode : apprendre la comptabilité</h2>
   <p>Toute écriture repose sur la partie double : chaque opération a une origine (une ressource, inscrite au crédit) et une destination (un emploi, inscrit au débit), pour le même montant.</p>
   <div class="drill"><h3>Entraînement : débit ou crédit ?</h3>
    <p class="op" id="m-op" tabindex="-1" aria-live="polite">${o[0](MQ.m)}</p>
    <div class="ans"><label>Compte débité<span class="f"><select id="m-d"><option value="">Choisir…</option>${opts}</select></span></label><label>Compte crédité<span class="f"><select id="m-c"><option value="">Choisir…</option>${opts}</select></span></label></div>
    <div class="acts"><button class="btn pri" id="m-chk">Vérifier</button><button class="btn" id="m-next">Autre opération</button><span class="score" id="m-sc" aria-live="polite">${MS.n?`${MS.ok} / ${MS.n} justes dans cette séance`:''}</span></div>
    <p id="m-fb" aria-live="polite"></p></div>
   <h3>Le sens des comptes</h3>${T(['Nature du compte','Augmente au','Diminue au','Exemples'],SENS)}
   <h3>Le plan comptable général</h3>${T(['Classe','Contenu','Exemples'],CLASSES)}
   ${METHO.map(([t,l])=>`<h3>${t}</h3><ol class="todo">${l.map(x=>`<li>${x}</li>`).join('')}</ol>`).join('')}
   <p class="note">Ensuite, entraînez-vous sur l'onglet DCG 9, niveau fondamental, puis montez progressivement.</p>
  </article>`;
}
function checkDrill(){const o=OPS[MQ.k],d=$('m-d').value,c=$('m-c').value;if(!d||!c){$('m-fb').textContent='Choisissez les deux comptes.';return}
  const ok=d===o[1]&&c===o[2];MS.n++;if(ok)MS.ok++;
  $('m-fb').innerHTML=(ok?'<b class="okt">Juste.</b> ':`<b class="kot">À revoir.</b> Réponse : débit ${o[1]} ${CPT[o[1]]}, crédit ${o[2]} ${CPT[o[2]]}. `)+o[3];
  $('m-sc').textContent=`${MS.ok} / ${MS.n} justes dans cette séance`}
