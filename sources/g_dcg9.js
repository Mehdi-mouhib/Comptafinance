/* ===== DCG 9 – Introduction à la comptabilité ===== */
const DCG9=[
/* --- Facturation et TVA --- */
{id:'facture',t:'Facturation et TVA',s:'Réductions, port, escompte',g(lv,R){
  const v=R.co(),c=R.p(SOC.filter(x=>x!==v));
  const prod=R.p([['caisses de vin',R.s(6,18,0.5)],['luminaires',R.s(45,160,5)],['palettes de bois',R.s(12,40,1)],['cartouches d\'encre',R.s(8,30,0.5)],['pièces mécaniques',R.s(20,90,1)]]);
  const qte=R.i(4,40)*10,pu=prod[1],brut=r2(qte*pu);
  const rem=R.p([0.05,0.08,0.1,0.12,0.15]);
  const rab=lv>=2?R.p([0.02,0.03,0.04,0.05]):0;
  const esc=lv>=3?R.p([0.01,0.015,0.02]):0;
  const port=lv>=2?R.s(40,250,5):0;
  const m1=r2(brut*rem),nc1=r2(brut-m1),m2=r2(nc1*rab),nc=r2(nc1-m2),me=r2(nc*esc),nf_=r2(nc-me);
  const base=r2(nf_+port),tva=r2(base*0.2),ttc=r2(base+tva);
  const ctx=P(`Le ${dt(R.i(2,28),R.m())} N, ${v} vend à ${c} ${f(qte,0)} ${prod[0]} au prix unitaire de ${fe(pu)} HT.`)+
   `<ul><li>Remise de ${fp(rem,0)} accordée pour fidélité.</li>${rab?`<li>Rabais de ${fp(rab,0)} pour un léger défaut de conditionnement.</li>`:''}${esc?`<li>Escompte de ${fp(esc,1)} pour paiement comptant (le client règle immédiatement).</li>`:''}${port?`<li>Frais de port facturés : ${fe(port)} HT.</li>`:''}<li>TVA au taux normal de 20 %.</li></ul>`;
  const todo=['Établir la facture (calcul des montants successifs).',`Enregistrer la facture chez ${v} (vendeur).`,`Enregistrer la facture chez ${c} (acheteur).`];
  const q=[Q('Net commercial HT',nc)];
  if(esc)q.push(Q('Net financier HT',nf_));
  q.push(Q('Montant de la TVA',tva),Q('Net à payer TTC',ttc));
  const rows=[['Montant brut',brut],[`Remise ${fp(rem,0)}`,-m1]];
  if(rab)rows.push(['Net commercial 1',nc1],[`Rabais ${fp(rab,0)}`,-m2]);
  rows.push(['Net commercial',nc]);
  if(esc)rows.push([`Escompte ${fp(esc,1)}`,-me],['Net financier',nf_]);
  if(port)rows.push(['Port HT',port]);
  rows.push(['Base de TVA',base],['TVA 20 %',tva],['Net à payer TTC',ttc]);
  let cor=`<h3>1. La facture</h3>`+T(['Élément','Montant'],rows,{num:[1],tot:[-1]})+
   P(`Les réductions commerciales se calculent en cascade : chaque taux s'applique au net précédent.${esc?' L\'escompte, réduction financière, s\'applique au net commercial.':''}${port?' Les frais de port facturés entrent dans la base de TVA.':''}`);
  const vl=[['411','Clients',ttc,0]];if(esc)vl.push(['665','Escomptes accordés',me,0]);
  vl.push(['707','Ventes de marchandises',0,nc]);if(port)vl.push(['7085','Ports et frais accessoires facturés',0,port]);vl.push(['44571','TVA collectée',0,tva]);
  const al=[['607','Achats de marchandises',nc,0]];if(port)al.push(['6241','Transports sur achats',port,0]);al.push(['44566','TVA déductible sur ABS',tva,0]);if(esc)al.push(['765','Escomptes obtenus',0,me]);al.push(['401','Fournisseurs',0,ttc]);
  cor+=`<h3>2. Chez le vendeur</h3>`+J('Facture de vente',vl)+`<h3>3. Chez l'acheteur</h3>`+J('Facture d\'achat',al)+
   P(`Les réductions commerciales figurant sur la facture ne sont pas comptabilisées : on enregistre directement le net commercial.${esc?' L\'escompte est en revanche enregistré, en charge financière chez le vendeur (665) et en produit financier chez l\'acheteur (765).':''}`);
  return{t:'Facture de doit et TVA',ctx,todo,q,cor,dur:10+5*lv};
}},
/* --- Amortissements --- */
{id:'amort',t:'Amortissements',s:'Linéaire, dégressif, dérogatoire',g(lv,R){
  const co=R.co(),bien=R.p(['une machine-outil','un véhicule utilitaire','un serveur informatique','une ligne d\'emballage','un four industriel']);
  const vo=R.s(12000,90000,500),m=R.i(2,11),j=1;
  const n=lv===1?R.p([4,5,8,10]):R.p([4,5,6,8]);
  const mois1=13-m;
  let ctx=P(`${co} acquiert ${bien} pour ${fe(vo)} HT, mis en service le ${dt(j,m)} N. Durée d'utilisation : ${n} ans. L'exercice coïncide avec l'année civile.`);
  const todo=[],q=[];let cor='';
  const lin=[];{let c=0;for(let k=0;k<=n;k++){let a=k===0?vo/n*mois1/12:vo/n;if(c+a>vo-0.005)a=vo-c;a=r2(a);if(a<=0)break;c=r2(c+a);lin.push([`N${k?'+'+k:''}`,a,c,r2(vo-c)])}}
  if(lv===1){
    todo.push('Établir le plan d\'amortissement linéaire (prorata en mois).','Passer l\'écriture de dotation au 31 décembre N.');
    q.push(Q('Dotation N',lin[0][1]),Q('Dotation N+1',lin[1][1]),Q('VNC au 31/12/N+1',lin[1][3]));
    cor=`<h3>Plan d'amortissement linéaire</h3>`+F(`Taux linéaire = 1 / ${n} = ${fp(1/n)} ; annuité pleine = ${fe(vo)} × ${fp(1/n)} = ${fe(vo/n)}<br>Première annuité : ${fe(vo/n)} × ${mois1}/12 = ${fe(lin[0][1])}`)+
      T(['Exercice','Dotation','Cumul','VNC'],lin,{num:[1,2,3]})+P(`La dernière annuité (N+${n}) complète le prorata non pris en N.`)+
      J('31/12/N',[['68112','Dotations aux amortissements des immobilisations corporelles',lin[0][1],0],['2815','Amortissements des installations techniques',0,lin[0][1]]]);
    return{t:'Plan d\'amortissement linéaire',ctx,todo,q,cor,dur:10};
  }
  const coef=n<=4?1.25:n<=6?1.75:2.25,td=r2(coef/n*10000)/10000;
  const deg=[];{let vnc=vo,c=0;for(let k=0;k<n;k++){const rest=n-k,tl=1/rest;let a,mode;if(k===0){a=vo*td*mois1/12;mode='D'}else if(tl>td){a=vnc/rest;mode='L'}else{a=vnc*td;mode='D'}if(k>0&&deg[k-1][4]==='L'){a=deg[k-1][1];mode='L'}if(k===n-1)a=vnc;a=r2(a);c=r2(c+a);vnc=r2(vo-c);deg.push([`N${k?'+'+k:''}`,a,c,vnc,mode])}}
  ctx+=P(`Le bien est amorti selon le mode dégressif fiscal (coefficient ${f(coef)}).${lv===3?' Sur le plan comptable, la durée d\'usage justifie un amortissement linéaire sur '+n+' ans ; l\'écart est constaté en amortissement dérogatoire.':''}`);
  todo.push('Calculer le taux dégressif et établir le plan d\'amortissement dégressif.');
  q.push(Q('Taux dégressif',td*100,'%'),Q('Dotation dégressive N',deg[0][1]),Q('Dotation dégressive N+1',deg[1][1]),Q('VNC fiscale au 31/12/N+1',deg[1][3]));
  cor=`<h3>Plan dégressif</h3>`+F(`Taux dégressif = (1/${n}) × ${f(coef)} = ${fp(td)}<br>Le prorata part du 1er jour du mois d'acquisition : ${mois1} mois en N.<br>N : ${fe(vo)} × ${fp(td)} × ${mois1}/12 = ${fe(deg[0][1])}`)+
    T(['Exercice','Dotation','Cumul','VNC','Mode'],deg.map(r=>[r[0],r[1],r[2],r[3],r[4]==='L'?'linéaire':'dégressif']),{num:[1,2,3]})+
    P('On passe au linéaire dès que le taux linéaire calculé sur la durée restante (1 / années restantes) dépasse le taux dégressif. Le plan dégressif fiscal compte exactement '+n+' annuités.');
  if(lv===3){
    const lin2=[];{let c=0;for(let k=0;k<n;k++){let a=k===0?vo/n*mois1/12:vo/n;a=r2(a);c+=a;lin2.push(a)}}
    const d0=r2(deg[0][1]-lin2[0]),d1=r2(deg[1][1]-lin2[1]);
    todo.push('Calculer l\'amortissement dérogatoire de N et N+1 et passer les écritures.');
    q.push(Q('Dotation dérogatoire N',d0),Q(d1>=0?'Dotation dérogatoire N+1':'Reprise dérogatoire N+1',Math.abs(d1)));
    cor+=`<h3>Amortissement dérogatoire</h3>`+F(`Linéaire N = ${fe(vo)} / ${n} × ${mois1}/12 = ${fe(lin2[0])} ; linéaire N+1 = ${fe(lin2[1])}<br>Dérogatoire N = ${fe(deg[0][1])} − ${fe(lin2[0])} = ${fe(d0)}<br>Dérogatoire N+1 = ${fe(deg[1][1])} − ${fe(lin2[1])} = ${fe(d1)}`)+
     J('31/12/N',[['68112','Dotations aux amortissements des immobilisations corporelles',lin2[0],0],['2815','Amortissements des installations techniques',0,lin2[0]],['68725','Dotations aux provisions réglementées – amortissements dérogatoires',d0,0],['145','Amortissements dérogatoires',0,d0]])+
     (d1>=0?J('31/12/N+1 (dotation dérogatoire)',[['68725','Dotations aux amortissements dérogatoires',d1,0],['145','Amortissements dérogatoires',0,d1]]):J('31/12/N+1 (reprise)',[['145','Amortissements dérogatoires',-d1,0],['78725','Reprises sur amortissements dérogatoires',0,-d1]]))+
     P('L\'amortissement dérogatoire est une provision réglementée : il permet de bénéficier de l\'avantage fiscal du dégressif sans fausser le résultat comptable d\'exploitation, qui reste calculé sur la durée d\'usage.');
  }else cor+=J('31/12/N',[['68112','Dotations aux amortissements des immobilisations corporelles',deg[0][1],0],['2815','Amortissements des installations techniques',0,deg[0][1]]]);
  return{t:lv===3?'Dégressif et amortissement dérogatoire':'Plan d\'amortissement dégressif',ctx,todo,q,cor,dur:15+5*lv};
}},
/* --- Cession d'immobilisation --- */
{id:'cession',t:'Cession d\'immobilisations',s:'VNC, résultat de cession',g(lv,R){
  const co=R.co(),vo=R.s(15000,80000,500),n=R.p([4,5,8,10]),ma=R.i(1,12),ya=R.i(2,n-1);
  const mc=R.i(1,12),pc=R.s(vo*0.15,vo*0.7,100);
  // mois d'amortissement entre la mise en service (1er ma, N-ya) et la cession (fin du mois mc de N)
  const moisTot=Math.min(ya*12-(ma-1)+mc,n*12),cumAvant=r2(Math.min(vo,vo/n*(ya*12-(ma-1))/12)),compl=r2(Math.min(vo-cumAvant,vo/n*mc/12));
  const cum=r2(cumAvant+compl),vnc=r2(vo-cum),res=r2(pc-vnc);
  const tva=r2(pc*0.2);
  const ctx=P(`${co} a acquis le ${dt(1,ma)} N-${ya} un matériel industriel pour ${fe(vo)} HT, amorti en linéaire sur ${n} ans. Ce matériel est cédé le ${['31','28','31','30','31','30','31','31','30','31','30','31'][mc-1]} ${MOIS[mc-1]} N pour ${fe(pc)} HT (TVA 20 %), payable à 30 jours.`)+(lv===1?P(`Au 31/12/N-1, le cumul des amortissements s'élève à ${fe(cumAvant)}.`):'');
  const todo=['Calculer la dotation complémentaire de l\'exercice N.','Déterminer la VNC et le résultat de cession.','Passer les écritures de cession et de sortie du bien.'];
  const q=[Q('Dotation complémentaire N',compl),Q('VNC à la date de cession',vnc),Q(res>=0?'Plus-value de cession':'Moins-value de cession',Math.abs(res))];
  let cor=`<h3>1. Dotation complémentaire</h3>`+(lv>1?F(`Amortissements antérieurs : ${fe(vo)} / ${n} × ${ya*12-(ma-1)}/12 = ${fe(cumAvant)} (du ${dt(1,ma)} N-${ya} au 31/12/N-1)`):'')+
   F(`${fe(vo)} / ${n} × ${mc}/12 = ${fe(compl)} (du 1er janvier au ${MOIS[mc-1]} N)`)+
   `<h3>2. VNC et résultat</h3>`+F(`Cumul = ${fe(cumAvant)} + ${fe(compl)} = ${fe(cum)}<br>VNC = ${fe(vo)} − ${fe(cum)} = ${fe(vnc)}<br>Résultat = prix de cession − VNC = ${fe(pc)} − ${fe(vnc)} = <span class="key">${fe(res)}</span>`)+
   `<h3>3. Écritures</h3>`+J(`${MOIS[mc-1]} N – dotation complémentaire`,[['68112','Dotations aux amortissements des immobilisations corporelles',compl,0],['2815','Amortissements des installations techniques',0,compl]])+
   J('Cession (facture)',[['462','Créances sur cessions d\'immobilisations',r2(pc+tva),0],['757','Produits des cessions d\'immobilisations incorporelles et corporelles',0,pc],['44571','TVA collectée',0,tva]])+
   J('Sortie du bien',[['2815','Amortissements des installations techniques',cum,0],['657','Valeurs comptables des immobilisations incorporelles et corporelles cédées',vnc,0],['215','Installations techniques, matériel',0,vo]])+
   P('Le résultat de cession n\'apparaît pas dans un compte unique : il se lit par différence entre le 757 (prix) et le 657 (VNC), comptes en vigueur depuis le PCG 2025 (anciens 775 et 675). La créance sur cession relève du compte 462, et non du 411, car l\'opération est hors exploitation courante.');
  return{t:'Cession d\'un matériel',ctx,todo,q,cor,dur:12+4*lv};
}},
/* --- Créances douteuses --- */
{id:'douteux',t:'Dépréciation des créances',s:'Clients douteux, pertes',g(lv,R){
  const co=R.co();
  const noms=R.sh(['Durand','Lemaire','Benali','Rousseau','Moreau','Garnier','Faure','Chevalier']);
  if(lv===1){
    const ttc=r2(R.s(1200,9600,120)),ht=r2(ttc/1.2),pct=R.p([0.3,0.4,0.5,0.6,0.7]),dep=r2(ht*pct);
    const ctx=P(`Au 31 décembre N, le client ${noms[0]} de ${co} doit ${fe(ttc)} TTC. Il fait l'objet d'une procédure de redressement judiciaire. La perte probable est estimée à ${fp(pct,0)} de la créance.`);
    return{t:'Un client devient douteux',ctx,todo:['Reclasser la créance.','Calculer et comptabiliser la dépréciation.'],q:[Q('Créance hors taxe',ht),Q('Dépréciation à constater',dep)],
      cor:J('31/12/N – reclassement',[['416','Clients douteux ou litigieux',ttc,0],['411','Clients',0,ttc]])+F(`Base de dépréciation = créance HT = ${fe(ttc)} / 1,2 = ${fe(ht)}<br>Dépréciation = ${fe(ht)} × ${fp(pct,0)} = ${fe(dep)}`)+
      J('31/12/N – dépréciation',[['6817','Dotations aux dépréciations des actifs circulants',dep,0],['491','Dépréciations des comptes de clients',0,dep]])+P('La dépréciation se calcule sur le montant hors taxe : en cas de perte définitive, la TVA collectée sera récupérée auprès de l\'État.'),dur:8};
  }
  const nb=lv===2?3:4,rows=[],calc=[];let dot=0,rep=0,perte=0,tvaP=0;
  for(let k=0;k<nb;k++){
    const ttc=r2(R.s(1800,12000,60)),old=r2(ttc/1.2*R.p([0.2,0.3,0.4,0.5]));
    const kind=k===nb-1&&lv===3?'irr':R.p(['pct','pct','pct','solde']);
    const regl=kind==='solde'?ttc:r2(R.p([0,0,0.1,0.2,0.25])*ttc);
    const pct=R.p([0.3,0.4,0.5,0.6,0.8]);
    const rest=r2(ttc-regl),ht=r2(rest/1.2);
    let need=0,txt='';
    if(kind==='solde'){txt='Créance soldée';need=0}
    else if(kind==='irr'){txt='Créance définitivement irrécouvrable';need=0;perte=r2(perte+ht);tvaP=r2(tvaP+r2(rest-ht))}
    else{txt=`Perte probable ${fp(pct,0)}`;need=r2(ht*pct)}
    const adj=r2(need-old);if(adj>0)dot=r2(dot+adj);else rep=r2(rep-adj);
    rows.push([noms[k],ttc,old,regl,txt]);
    calc.push([noms[k],rest,ht,old,need,adj>0?adj:0,adj<0?-adj:0]);
  }
  const ctx=P(`Au 31/12/N-1, ${co} présentait les créances douteuses suivantes. Les règlements reçus en N et la situation au 31/12/N sont indiqués.`)+
   T(['Client','Créance TTC au 31/12/N-1','Dépréciation au 31/12/N-1','Règlements N (TTC)','Situation au 31/12/N'],rows,{num:[1,2,3]});
  const q=[Q('Total des dotations N',dot),Q('Total des reprises N',rep)];if(perte)q.push(Q('Perte sur créance irrécouvrable (HT)',perte));
  let cor=`<h3>Tableau de calcul</h3>`+T(['Client','Solde TTC','Solde HT','Dépréciation ancienne','Dépréciation nécessaire','Dotation','Reprise'],[...calc,['Total','','','','',dot,rep]],{num:[1,2,3,4,5,6],tot:[-1]})+
    P('La dépréciation nécessaire est calculée sur le solde HT restant dû au 31/12/N ; on n\'enregistre que l\'ajustement par rapport à la dépréciation existante.');
  if(perte){const nm=calc[nb-1][0];cor+=J(`Perte définitive – client ${nm}`,[['654','Pertes sur créances irrécouvrables',perte,0],['44571','TVA collectée',tvaP,0],['416','Clients douteux',0,r2(perte+tvaP)]])}
  cor+=J('31/12/N – ajustement des dépréciations',[...(dot?[['6817','Dotations aux dépréciations des actifs circulants',dot,0]]:[]),...(rep?[['491','Dépréciations des comptes de clients',rep,0]]:[]),...(dot?[['491','Dépréciations des comptes de clients',0,dot]]:[]),...(rep?[['7817','Reprises sur dépréciations des actifs circulants',0,rep]]:[])]);
  return{t:'Suivi des créances douteuses',ctx,todo:['Calculer pour chaque client la dépréciation nécessaire au 31/12/N.','Déterminer les dotations et reprises.',...(perte?['Comptabiliser la perte définitive.']:[]),'Passer les écritures d\'inventaire.'],q,cor,dur:15+5*lv};
}},
/* --- Régularisations --- */
{id:'regul',t:'Régularisation des charges et produits',s:'CCA, PCA, charges à payer…',g(lv,R){
  const co=R.co();
  const pool=[
   ()=>{const p=R.s(1200,6000,60),m=R.i(2,11),moisN=13-m,cca=r2(p*(12-moisN)/12);return{txt:`Prime d'assurance annuelle de ${fe(p)} payée le ${dt(1,m)} N pour la période du ${dt(1,m)} N au ${dt(1,m)} N+1.`,lab:'Charge constatée d\'avance (assurance)',v:cca,eff:-cca,calc:`${fe(p)} × ${12-moisN}/12 = ${fe(cca)}`,jr:[['486','Charges constatées d\'avance',cca,0],['616','Primes d\'assurance',0,cca]]}},
   ()=>{const l=R.s(900,3000,50),m=R.p([11,12]),nbm=3,pca=r2(l*nbm*(m===12?2:1)/3);const txt=`Loyer trimestriel de ${fe(l*3)} encaissé d'avance le ${dt(1,m)} N pour la période du ${dt(1,m)} N au ${dt(1,m===11?2:3)} N+1 (un local est donné en location).`;return{txt,lab:'Produit constaté d\'avance (loyer)',v:pca,eff:-pca,calc:`${fe(l*3)} × ${m===12?2:1}/3 = ${fe(pca)}`,jr:[['752','Revenus des immeubles non affectés aux activités professionnelles',pca,0],['487','Produits constatés d\'avance',0,pca]]}},
   ()=>{const ht=R.s(800,7000,50),tv=r2(ht*0.2);return{txt:`Marchandises reçues le 28 décembre N pour ${fe(ht)} HT ; la facture du fournisseur n'est pas encore parvenue.`,lab:'Facture non parvenue (HT)',v:ht,eff:-ht,calc:`Charge HT = ${fe(ht)} ; TVA à régulariser = ${fe(tv)}`,jr:[['607','Achats de marchandises',ht,0],['44586','TVA sur factures non parvenues',tv,0],['4081','Fournisseurs – factures non parvenues',0,r2(ht+tv)]]}},
   ()=>{const ht=R.s(1500,9000,50),tv=r2(ht*0.2);return{txt:`Livraison effectuée le 30 décembre N à un client pour ${fe(ht)} HT ; la facture sera établie en janvier N+1.`,lab:'Facture à établir (HT)',v:ht,eff:ht,calc:`Produit HT = ${fe(ht)} ; TVA = ${fe(tv)}`,jr:[['4181','Clients – factures à établir',r2(ht+tv),0],['707','Ventes de marchandises',0,ht],['44587','TVA sur factures à établir',0,tv]]}},
   ()=>{const C=R.s(20000,120000,5000),t=R.p([0.03,0.035,0.04,0.045,0.05]),m=R.i(3,10),mo=12-m+1,ic=r2(C*t*mo/12);return{txt:`Emprunt de ${fe(C)} au taux de ${fp(t,1)} contracté le ${dt(1,m)} N ; les intérêts sont payables annuellement à la date anniversaire.`,lab:'Intérêts courus non échus',v:ic,eff:-ic,calc:`${fe(C)} × ${fp(t,1)} × ${mo}/12 = ${fe(ic)}`,jr:[['661','Charges d\'intérêts',ic,0],['1688','Intérêts courus sur emprunts',0,ic]]}},
   ()=>{const C=R.s(10000,60000,1000),t=R.p([0.02,0.025,0.03]),m=R.i(7,11),mo=12-m+1,ic=r2(C*t*mo/12);return{txt:`Placement de ${fe(C)} sur un compte à terme au taux de ${fp(t,1)} depuis le ${dt(1,m)} N ; les intérêts seront versés à l'échéance en N+1.`,lab:'Intérêts courus à recevoir',v:ic,eff:ic,calc:`${fe(C)} × ${fp(t,1)} × ${mo}/12 = ${fe(ic)}`,jr:[['5088','Intérêts courus sur VMP et comptes à terme',ic,0],['768','Autres produits financiers',0,ic]]}},
   ()=>{const ht=R.s(300,2500,25);return{txt:`Une ristourne de fin d'année de ${fe(ht)} HT, acquise sur les achats de N, sera notifiée par le fournisseur en février N+1.`,lab:'Avoir à recevoir (HT)',v:ht,eff:ht,calc:`Réduction acquise = ${fe(ht)} HT ; TVA = ${fe(r2(ht*0.2))}`,jr:[['4098','Rabais, remises et ristournes à obtenir',r2(ht*1.2),0],['6097','RRR obtenus sur achats de marchandises',0,ht],['44586','TVA sur factures non parvenues',0,r2(ht*0.2)]]}}
  ];
  const nb=lv===1?3:lv===2?4:6,ops=R.sh(pool).slice(0,nb).map(g=>g());
  const eff=r2(sum(ops.map(o=>o.eff)));
  const ctx=P(`${co} (exercice clos le 31 décembre N) vous communique les informations suivantes pour les travaux d'inventaire :`)+`<ol>${ops.map(o=>`<li>${o.txt}</li>`).join('')}</ol>`;
  const q=ops.map(o=>Q(o.lab,o.v));if(lv===3)q.push(Q('Incidence nette sur le résultat N (signe −  si diminution)',eff));
  let cor=ops.map((o,i)=>`<h3>${i+1}. ${o.lab}</h3>`+F(o.calc)+J('31/12/N',o.jr)).join('');
  cor+=P(`Incidence totale sur le résultat de N : <span class="key">${fe(eff)}</span>. Ces écritures sont extournées le 1er janvier N+1 afin que la charge ou le produit soit rattaché au bon exercice.`);
  return{t:'Travaux d\'inventaire : régularisations',ctx,todo:['Calculer le montant de chaque régularisation.','Passer les écritures au 31/12/N.',...(lv===3?['Mesurer l\'incidence globale sur le résultat.']:[])],q,cor,dur:10+6*lv};
}},
/* --- Paie --- */
{id:'paie',t:'Paie et charges sociales',s:'Brut, net, cotisations',g(lv,R){
  const co=R.co(),nm=R.p(['Mme Laurent','M. Petit','Mme N\'Diaye','M. Lopez','Mme Girard']);
  const base=R.s(1900,3600,10),th=r2(base/151.67);
  const hs=lv>=2?R.i(4,14):0,hs25=Math.min(hs,8),hs50=Math.max(hs-8,0);
  const mhs=r2(hs25*th*1.25+hs50*th*1.5),prime=lv>=2?R.s(100,400,10):0;
  const brut=r2(base+mhs+prime),ts=R.p([0.21,0.22,0.23]),tp=R.p([0.4,0.42,0.45]);
  const cs=r2(brut*ts),cp=r2(brut*tp),net=r2(brut-cs);
  const ac=lv===3?R.s(300,800,50):0,ap=r2(net-ac);
  const ctx=P(`${nm}, salarié(e) de ${co}, perçoit un salaire de base mensuel de ${fe(base)} pour 151,67 heures.`)+
   (hs?P(`En novembre N, ${hs} heures supplémentaires ont été effectuées (majoration de 25 % pour les 8 premières heures de la semaine concernée, 50 % au-delà).`):'')+(prime?P(`Une prime d'objectif de ${fe(prime)} est versée ce mois-ci.`):'')+
   P(`Taux simplifiés : cotisations salariales ${fp(ts,0)} du brut, cotisations patronales ${fp(tp,0)} du brut.`)+(ac?P(`Un acompte de ${fe(ac)} a été versé le 15 novembre.`):'');
  const q=[Q('Salaire brut',brut),Q('Cotisations salariales',cs),Q(ac?'Net à payer après acompte':'Net à payer',ap),Q('Cotisations patronales',cp)];
  let cor=F(`Taux horaire = ${fe(base)} / 151,67 = ${f(th,2)} €`+(hs?`<br>Heures sup. : ${hs25} × ${f(th)} × 1,25${hs50?` + ${hs50} × ${f(th)} × 1,5`:''} = ${fe(mhs)}`:'')+`<br>Brut = ${fe(base)}${hs?' + '+fe(mhs):''}${prime?' + '+fe(prime):''} = <span class="key">${fe(brut)}</span><br>Cotisations salariales = ${fe(brut)} × ${fp(ts,0)} = ${fe(cs)}<br>Net = ${fe(brut)} − ${fe(cs)} = ${fe(net)}${ac?`<br>Net à payer = ${fe(net)} − ${fe(ac)} = ${fe(ap)}`:''}<br>Cotisations patronales = ${fe(brut)} × ${fp(tp,0)} = ${fe(cp)}`);
  cor+=(ac?J('15/11 – acompte',[['425','Personnel – avances et acomptes',ac,0],['512','Banque',0,ac]]):'')+
   J('30/11 – salaire',[['6411','Salaires, appointements',r2(base+mhs),0],...(prime?[['6413','Primes et gratifications',prime,0]]:[]),['431','Sécurité sociale (et organismes sociaux)',0,cs],...(ac?[['425','Personnel – avances et acomptes',0,ac]]:[]),['421','Personnel – rémunérations dues',0,ap]])+
   J('30/11 – charges patronales',[['645','Charges de sécurité sociale et de prévoyance',cp,0],['431','Sécurité sociale (et organismes sociaux)',0,cp]])+
   P(`Coût total pour l'employeur : ${fe(brut)} + ${fe(cp)} = ${fe(brut+cp)}. Par simplification, toutes les cotisations sont regroupées au compte 431 ; en pratique on ventile entre URSSAF, retraite complémentaire (437) et prélèvement à la source de l'impôt (442).`);
  return{t:'Bulletin de paie et écritures',ctx,todo:['Calculer le salaire brut, les cotisations et le net à payer.','Passer les écritures de paie.'],q,cor,dur:10+5*lv};
}},
/* --- Emprunt indivis --- */
{id:'emprunt',t:'Emprunts indivis',s:'Tableau d\'amortissement, ICNE',g(lv,R){
  const co=R.co(),C=R.s(30000,200000,5000),t=R.p([0.03,0.035,0.04,0.045,0.05,0.055]),n=R.p([4,5,6]);
  const mode=lv===1?'const':'annu',m=lv===3?R.i(3,10):1;
  const rows=[];let crd=C;const a=r2(C*t/(1-(1+t)**-n));
  for(let k=1;k<=n;k++){const it=r2(crd*t);let am=mode==='const'?r2(C/n):r2(a-it);if(k===n)am=crd;const an_=r2(it+am);rows.push([k,crd,it,am,an_,r2(crd-am)]);crd=r2(crd-am)}
  const ctx=P(`Le ${dt(1,m)} N, ${co} obtient un emprunt bancaire de ${fe(C)} au taux annuel de ${fp(t,1)}, remboursable en ${n} ${mode==='const'?'amortissements constants':'annuités constantes'}, la première échéance intervenant un an après l'obtention.`)+(lv===3?P('L\'exercice est clos le 31 décembre.'):'');
  const q=[];if(mode==='annu')q.push(Q('Annuité constante',a));
  q.push(Q('Intérêts de la 1re échéance',rows[0][2]),Q('Capital restant dû après la 2e échéance',rows[1][5]));
  if(mode==='const')q.push(Q('Montant de la 2e échéance',rows[1][4]));
  let icne=0;if(lv===3){icne=r2(C*t*(13-m)/12);q.push(Q('Intérêts courus au 31/12/N',icne))}
  let cor=(mode==='annu'?F(`Annuité = C × t / (1 − (1 + t)<sup>−n</sup>) = ${fe(C)} × ${f(t,3)} / (1 − ${f(1+t,3)}<sup>−${n}</sup>) = <span class="key">${fe(a)}</span>`):F(`Amortissement constant = ${fe(C)} / ${n} = ${fe(C/n)}`))+
   T(['Échéance','Capital début','Intérêts','Amortissement','Échéance totale','Capital fin'],rows,{num:[1,2,3,4,5]})+
   J(`${dt(1,m)} N – obtention`,[['512','Banque',C,0],['164','Emprunts auprès des établissements de crédit',0,C]])+
   J('1re échéance',[['164','Emprunts auprès des établissements de crédit',rows[0][3],0],['661','Charges d\'intérêts',rows[0][2],0],['512','Banque',0,rows[0][4]]]);
  if(lv===3)cor+=F(`Intérêts courus du ${dt(1,m)} au 31 décembre N : ${fe(C)} × ${fp(t,1)} × ${13-m}/12 = ${fe(icne)}`)+J('31/12/N',[['661','Charges d\'intérêts',icne,0],['1688','Intérêts courus sur emprunts',0,icne]])+P('Cette écriture est extournée au 1er janvier N+1, ce qui laisse en N+1 la seule quote-part d\'intérêts lui revenant.');
  return{t:'Emprunt et tableau de remboursement',ctx,todo:[...(mode==='annu'?['Calculer l\'annuité constante.']:[]),'Établir le tableau d\'amortissement de l\'emprunt.','Comptabiliser l\'obtention et la première échéance.',...(lv===3?['Calculer et enregistrer les intérêts courus au 31/12/N.']:[])],q,cor,dur:12+5*lv};
}}
];
