/* ===== DCG 6 – Finance d'entreprise ===== */
const DCG6=[
/* --- Mathématiques financières --- */
{id:'mathfi',t:'Mathématiques financières',s:'Capitalisation, actualisation, annuités',g(lv,R){
  const co=R.co(),q=[];let ctx='',cor='';const todo=[];
  const C=R.s(5000,80000,500),t=R.p([0.02,0.025,0.03,0.035,0.04,0.05]),n=R.i(3,10);
  const va=r2(C*(1+t)**n);
  ctx+=P(`1. ${co} place ${fe(C)} au taux annuel de ${fp(t,1)} à intérêts composés pendant ${n} ans.`);
  todo.push('Calculer la valeur acquise du placement (question 1).');q.push(Q('Valeur acquise (1)',va));
  cor+=`<h3>1. Valeur acquise</h3>`+F(`C<sub>n</sub> = C<sub>0</sub> × (1 + t)<sup>n</sup> = ${fe(C)} × ${f(1+t,3)}<sup>${n}</sup> = <span class="key">${fe(va)}</span>`);
  const VF=R.s(20000,150000,1000),n2=R.i(2,8),t2=R.p([0.03,0.04,0.05,0.06]),vact=r2(VF/(1+t2)**n2);
  ctx+=P(`2. Une dette de ${fe(VF)} est payable dans ${n2} ans. Le créancier accepte un paiement immédiat calculé au taux de ${fp(t2,0)}.`);
  todo.push('Calculer la valeur actuelle de la dette (question 2).');q.push(Q('Valeur actuelle (2)',vact));
  cor+=`<h3>2. Valeur actuelle</h3>`+F(`C<sub>0</sub> = ${fe(VF)} × ${f(1+t2,2)}<sup>−${n2}</sup> = <span class="key">${fe(vact)}</span>`);
  if(lv>=2){const a=R.s(2000,15000,100),n3=R.i(5,12),t3=R.p([0.03,0.04,0.05,0.06]),v0=r2(a*an(t3,n3)),vn=r2(a*((1+t3)**n3-1)/t3);
    ctx+=P(`3. Une suite de ${n3} annuités de fin de période de ${fe(a)} est évaluée au taux de ${fp(t3,0)}.`);
    todo.push('Calculer la valeur actuelle et la valeur acquise de la suite d\'annuités (question 3).');q.push(Q('Valeur actuelle des annuités (3)',v0),Q('Valeur acquise des annuités (3)',vn));
    cor+=`<h3>3. Annuités constantes</h3>`+F(`V<sub>0</sub> = a × [1 − (1 + t)<sup>−n</sup>] / t = ${fe(a)} × [1 − ${f(1+t3,2)}<sup>−${n3}</sup>] / ${f(t3,2)} = <span class="key">${fe(v0)}</span><br>V<sub>n</sub> = a × [(1 + t)<sup>n</sup> − 1] / t = <span class="key">${fe(vn)}</span>`)}
  if(lv===3){const ta=R.p([0.04,0.05,0.06,0.07]),tm=(1+ta)**(1/12)-1,K=R.s(15000,60000,1000),nm=R.p([24,36,48,60]),mens=r2(K*tm/(1-(1+tm)**-nm));
    ctx+=P(`4. ${co} finance un véhicule de ${fe(K)} par un crédit remboursable en ${nm} mensualités constantes de fin de mois. Le taux annuel actuariel est de ${fp(ta,0)}.`);
    todo.push('Calculer le taux mensuel équivalent puis la mensualité (question 4).');q.push(Q('Taux mensuel équivalent (4)',tm*100,'%',4),Q('Mensualité (4)',mens));
    cor+=`<h3>4. Taux équivalent et mensualité</h3>`+F(`Taux mensuel équivalent : (1 + ${f(ta,2)})<sup>1/12</sup> − 1 = ${f(tm*100,4)} %<br>Mensualité = ${fe(K)} × t<sub>m</sub> / (1 − (1 + t<sub>m</sub>)<sup>−${nm}</sup>) = <span class="key">${fe(mens)}</span>`)+P('Deux taux sont équivalents s\'ils produisent la même valeur acquise sur la même durée. Le taux proportionnel (taux annuel / 12) serait légèrement supérieur au taux équivalent.')}
  return{t:'Valeur et temps',ctx,todo,q,cor,dur:8+6*lv};
}},
/* --- SIG et CAF --- */
{id:'sig',t:'SIG et capacité d\'autofinancement',s:'Soldes intermédiaires, CAF',g(lv,R){
  const co=R.co(),k=R.s(1,8,0.5)*100000;
  const v={vm:r2(k*R.s(0.8,1.6,0.05)),am:0,vs:0,prodV:r2(k*R.s(1,2.5,0.05)),ps:r2(k*R.s(-0.05,0.08,0.01)),pimmo:r2(k*R.s(0,0.05,0.01)),subE:r2(k*R.s(0,0.04,0.01))};
  v.am=r2(v.vm*R.s(0.55,0.75,0.01));v.vs=r2(k*R.s(-0.04,0.04,0.01));
  const mp=r2(k*R.s(0.35,0.7,0.01)),vmp=r2(k*R.s(-0.03,0.03,0.01)),ac=r2(k*R.s(0.3,0.6,0.01)),imp=r2(k*R.s(0.03,0.06,0.005)),sal=r2(k*R.s(0.45,0.8,0.01)),cs=r2(sal*0.42);
  const dap=r2(k*R.s(0.06,0.15,0.005)),rep=r2(k*R.s(0,0.03,0.005)),aPE=r2(k*R.s(0,0.02,0.005)),aCE=r2(k*R.s(0,0.02,0.005));
  const pf=r2(k*R.s(0,0.03,0.005)),cf=r2(k*R.s(0.01,0.06,0.005)),dpf=lv>=2?r2(k*R.s(0,0.02,0.005)):0;
  const pce=lv>=2?r2(k*R.s(0.02,0.08,0.005)):0,vnc=lv>=2?r2(pce*R.s(0.3,1.4,0.05)):0,qps=lv===3?r2(k*R.s(0.005,0.02,0.005)):0,pexo=lv===3?r2(k*R.s(0,0.02,0.005)):0,cexo=lv===3?r2(k*R.s(0,0.02,0.005)):0;
  const mc=r2(v.vm-v.am-v.vs),prod=r2(v.prodV+v.ps+v.pimmo),cip=r2(mp+vmp+ac),VA=r2(mc+prod-cip),EBE=r2(VA+v.subE-imp-sal-cs),REx=r2(EBE+rep+aPE-dap-aCE),RF=r2(pf-cf-dpf),RCAI=r2(REx+RF),RExc=r2(pce+qps+pexo-vnc-cexo);
  const ISb=Math.max(0,r2((RCAI+RExc)*0.25)),RN=r2(RCAI+RExc-ISb);
  const CAF=r2(EBE+aPE-aCE+pf-cf+pexo-cexo-ISb),CAF2=r2(RN+dap+dpf-rep+vnc-pce-qps);
  const rows=[['Ventes de marchandises',v.vm],['Achats de marchandises',v.am],['Variation de stock de marchandises (SI − SF)',v.vs],['Production vendue',v.prodV],['Production stockée',v.ps],['Production immobilisée',v.pimmo],['Subventions d\'exploitation',v.subE],['Achats de matières premières',mp],['Variation de stock de matières (SI − SF)',vmp],['Autres achats et charges externes',ac],['Impôts et taxes',imp],['Salaires et traitements',sal],['Charges sociales',cs],['Dotations aux amortissements et provisions d\'exploitation',dap],['Reprises sur provisions d\'exploitation',rep],['Autres produits de gestion courante',aPE],['Autres charges de gestion courante',aCE],['Produits financiers (hors reprises)',pf],['Charges financières (hors dotations)',cf]];
  if(dpf)rows.push(['Dotations financières aux provisions',dpf]);
  if(pce)rows.push(['Produits des cessions d\'éléments d\'actif',pce],['Valeur comptable des éléments cédés',vnc]);
  if(qps)rows.push(['Quote-part des subventions d\'investissement virée au résultat',qps],['Autres produits exceptionnels',pexo],['Autres charges exceptionnelles',cexo]);
  rows.push(['Impôt sur les bénéfices',ISb]);
  const ctx=P(`Extrait des comptes de ${co} pour l'exercice N (en euros) :`)+T(['Poste','Montant'],rows,{num:[1]});
  const q=[Q('Marge commerciale',mc),Q('Production de l\'exercice',prod),Q('Valeur ajoutée',VA),Q('Excédent brut d\'exploitation',EBE)];
  if(lv>=2)q.push(Q('Résultat d\'exploitation',REx),Q('Résultat courant avant impôt',RCAI),Q('Capacité d\'autofinancement',CAF));
  if(lv===3){const dv=r2(Math.max(0,RN)*R.s(0.2,0.6,0.1));q.push(Q('Autofinancement (dividendes versés : '+fe(dv)+')',r2(CAF-dv)),Q('Taux de valeur ajoutée (VA / CA)',VA/(v.vm+v.prodV)*100,'%'))}
  let cor=T(['Solde','Calcul','Montant'],[
   ['Marge commerciale','Ventes march. − achats − variation de stock',mc],['Production de l\'exercice','Vendue + stockée + immobilisée',prod],['Consommations en provenance des tiers','Matières + variation + charges externes',cip],['Valeur ajoutée','MC + production − consommations',VA],['EBE','VA + subventions − impôts et taxes − charges de personnel',EBE],
   ...(lv>=2?[['Résultat d\'exploitation','EBE + reprises + autres produits − dotations − autres charges',REx],['Résultat financier','Produits − charges financières',RF],['RCAI','RE + résultat financier',RCAI],['Résultat exceptionnel','Produits − charges exceptionnels',RExc],['Résultat net','RCAI + RExc − IS',RN]]:[])],{num:[2]})+
   P('La variation de stock s\'entend « stock initial − stock final » : un chiffre négatif traduit un stockage, qui diminue les consommations.');
  if(lv>=2)cor+=`<h3>CAF</h3>`+F(`Méthode soustractive (à partir de l'EBE) : ${fe(EBE)} + autres produits ${fe(aPE)} − autres charges ${fe(aCE)} + produits fin. ${fe(pf)} − charges fin. ${fe(cf)}${qps?` + produits exc. ${fe(pexo)} − charges exc. ${fe(cexo)}`:''} − IS ${fe(ISb)} = <span class="key">${fe(CAF)}</span><br>Méthode additive : résultat net ${fe(RN)} + dotations ${fe(dap+dpf)} − reprises ${fe(rep)}${pce?` + VNC cédés ${fe(vnc)} − prix de cession ${fe(pce)}`:''}${qps?` − QP subventions ${fe(qps)}`:''} = ${fe(CAF2)}`)+P('Les deux méthodes donnent le même résultat : la CAF est le surplus monétaire potentiel dégagé par l\'activité. Les cessions d\'immobilisations en sont exclues car elles relèvent des opérations d\'investissement.');
  if(lv===3)cor+=P('Autofinancement = CAF − dividendes payés dans l\'exercice. Le taux de valeur ajoutée mesure le degré d\'intégration de l\'entreprise.');
  return{t:'Soldes intermédiaires de gestion et CAF',ctx,todo:['Calculer les soldes intermédiaires de gestion.',...(lv>=2?['Calculer la CAF par les deux méthodes.']:[]),...(lv===3?['Calculer l\'autofinancement et le taux de valeur ajoutée.']:[])],q,cor,dur:15+7*lv};
}},
/* --- Bilan fonctionnel --- */
{id:'bilfct',t:'Bilan fonctionnel',s:'FRNG, BFR, trésorerie nette',g(lv,R){
  const co=R.co(),k=R.s(1,6,0.5)*100000;
  const ib=r2(k*R.s(1.2,2.2,0.05)),am=r2(ib*R.s(0.3,0.55,0.01)),st=r2(k*R.s(0.2,0.5,0.01)),cl=r2(k*R.s(0.3,0.7,0.01)),cd=r2(k*R.s(0.01,0.06,0.005)),vmp=r2(k*R.s(0,0.15,0.01)),dispo=r2(k*R.s(0.02,0.2,0.01)),cca=r2(k*R.s(0,0.02,0.005));
  const prov=r2(k*R.s(0.02,0.08,0.005)),cbc=r2(k*R.s(0,0.15,0.01)),fo=r2(k*R.s(0.15,0.35,0.01)),dfs=r2(k*R.s(0.06,0.15,0.01)),dimmo=r2(k*R.s(0,0.06,0.005)),pca=r2(k*R.s(0,0.02,0.005));
  const depS=r2(st*R.s(0,0.05,0.01)),depC=r2(cl*R.s(0,0.05,0.01));
  const actNet=r2(ib-am+st-depS+cl-depC+cd+vmp+dispo+cca),autres=r2(prov+cbc+fo+dfs+dimmo+pca);
  // les capitaux propres représentent 25 à 50 % du total ; l'emprunt équilibre le bilan
  let cp=r2(actNet*R.s(0.25,0.5,0.01)),emp=r2(actNet-cp-autres);
  if(emp<0.05*k){emp=r2(0.05*k);cp=r2(actNet-autres-emp)}
  let cb=0,cbA=0,cbV=0;if(lv===3){cbV=r2(k*R.s(0.1,0.3,0.01));cbA=r2(cbV*R.s(0.2,0.6,0.05))}
  const ctx=P(`Bilan comptable de ${co} au 31/12/N (en euros) :`)+
   T(['Actif','Brut','Amort./dépr.','Net'],[['Immobilisations',ib,am,r2(ib-am)],['Stocks',st,depS,r2(st-depS)],['Clients',cl,depC,r2(cl-depC)],['Autres créances (hors exploitation)',cd,0,cd],['Valeurs mobilières de placement',vmp,0,vmp],['Disponibilités',dispo,0,dispo],['Charges constatées d\'avance (exploitation)',cca,0,cca],['Total',r2(ib+st+cl+cd+vmp+dispo+cca),r2(am+depS+depC),actNet]],{num:[1,2,3],tot:[-1]})+
   T(['Passif','Montant'],[['Capitaux propres',cp],['Provisions pour risques',prov],[`Emprunts et dettes financières${lv>=2?' (1)':''}`,r2(emp+(lv>=2?cbc:0))],...(lv===1?[['Concours bancaires courants',cbc]]:[]),['Fournisseurs',fo],['Dettes fiscales et sociales',dfs],['Dettes sur immobilisations',dimmo],['Produits constatés d\'avance (exploitation)',pca],['Total',actNet]],{num:[1],tot:[-1]})+
   (lv>=2?P(`(1) dont concours bancaires courants et soldes créditeurs de banque : ${fe(cbc)}.`):'')+
   (lv===3?P(`Un matériel est financé par crédit-bail depuis plusieurs exercices : valeur d'origine ${fe(cbV)}, amortissements théoriques cumulés ${fe(cbA)}.`):'');
  const ER=r2(ib+cbV),RS=r2(cp+am+depS+depC+prov+emp+cbV),FR=r2(RS-ER);
  const ACE=r2(st+cl+cca),PCE=r2(fo+dfs+pca),BFRE=r2(ACE-PCE),BFRHE=r2(cd-dimmo),BFR=r2(BFRE+BFRHE),TN=r2(vmp+dispo-cbc);
  const q=[Q('Ressources stables',RS),Q('Emplois stables',ER),Q('Fonds de roulement net global',FR),Q('BFR d\'exploitation',BFRE),Q('BFR hors exploitation',BFRHE),Q('Trésorerie nette',TN)];
  let cor=T(['Emplois','Montant','Ressources','Montant'],[
    ['Emplois stables (valeurs brutes)'+(cbV?' dont crédit-bail '+fe(cbV):''),ER,'Ressources stables',RS],['Actif circulant d\'exploitation (brut)',ACE,'Passif circulant d\'exploitation',PCE],['Actif circulant hors exploitation',cd,'Passif circulant hors exploitation',dimmo],['Trésorerie active',r2(vmp+dispo),'Trésorerie passive',cbc],['Total',r2(ER+ACE+cd+vmp+dispo),'Total',r2(RS+PCE+dimmo+cbc)]],{num:[1,3],tot:[-1]})+
   F(`Ressources stables = capitaux propres ${fe(cp)} + amortissements et dépréciations ${fe(am+depS+depC)} + provisions ${fe(prov)} + dettes financières hors CBC ${fe(emp)}${cbV?` + crédit-bail ${fe(cbV)}`:''} = ${fe(RS)}<br>FRNG = ${fe(RS)} − ${fe(ER)} = <span class="key">${fe(FR)}</span><br>BFRE = ${fe(ACE)} − ${fe(PCE)} = ${fe(BFRE)} ; BFRHE = ${fe(cd)} − ${fe(dimmo)} = ${fe(BFRHE)}<br>Trésorerie nette = ${fe(vmp+dispo)} − ${fe(cbc)} = ${fe(TN)}<br>Vérification : FRNG − BFR = ${fe(FR)} − ${fe(BFR)} = ${fe(FR-BFR)}`)+
   P('Le bilan fonctionnel retient les valeurs brutes : amortissements et dépréciations sont des ressources propres accumulées. Les concours bancaires courants sont sortis des dettes financières pour être classés en trésorerie passive.')+
   (cbV?P(`Retraitement du crédit-bail : la valeur d'origine (${fe(cbV)}) s'ajoute aux emplois stables ; en contrepartie, les amortissements théoriques (${fe(cbA)}) rejoignent les ressources propres et la part non amortie (${fe(cbV-cbA)}) est assimilée à une dette financière. Le FRNG n'est pas modifié, mais la structure de financement apparaît plus endettée.`):'')+
   P(TN>=0?'La trésorerie est positive : le fonds de roulement couvre le besoin de financement du cycle.':'La trésorerie est négative : le fonds de roulement ne suffit pas à financer le BFR, l\'entreprise dépend de ses concours bancaires à court terme.');
  return{t:'Analyse fonctionnelle du bilan',ctx,todo:['Établir le bilan fonctionnel condensé.','Calculer le FRNG, le BFR et la trésorerie nette.','Commenter l\'équilibre financier.'],q,cor,dur:20+5*lv};
}},
/* --- Choix d'investissement --- */
{id:'invest',t:'Choix d\'investissement',s:'VAN, TRI, indice, délai',g(lv,R){
  const co=R.co(),I=R.s(100000,800000,10000),n=R.p([4,5,6]),ca=r2(I*R.s(0.6,1.3,0.05)),chg=r2(ca*R.s(0.45,0.7,0.01)),k=R.p([0.07,0.08,0.09,0.1,0.11,0.12]);
  const bfr=lv>=2?r2(ca*R.p([0.08,0.1,0.12,0.15])):0,vr=lv===3?r2(I*R.p([0.05,0.1,0.15])):0;
  const dot=r2(I/n),rai=r2(ca-chg-dot),is=r2(rai*0.25),fn=r2(rai-is+dot);
  const fl=[-(I+bfr)];for(let t=1;t<=n;t++)fl.push(r2(fn+(t===n?bfr+vr*0.75:0)));
  const disc=fl.map((x,t)=>r2(x/(1+k)**t)),van=r2(sum(disc)),tri=irr(fl),ip=r2(1+van/(I+bfr));
  let cum=0,dr=null;for(let t=0;t<=n;t++){const prev=cum;cum+=disc[t];if(dr===null&&t>0&&cum>=0)dr=t-1+(-prev)/disc[t]}
  const ctx=P(`${co} étudie un projet d'investissement : dépense de ${fe(I)} HT au début de l'année 1, amortie en linéaire sur ${n} ans. Chiffre d'affaires annuel attendu : ${fe(ca)} ; charges décaissables : ${fe(chg)} par an. Taux d'IS : 25 %. Taux d'actualisation : ${fp(k,0)}.`)+
   (bfr?P(`Le projet nécessite un BFR de ${fe(bfr)} dès le départ, récupéré en fin de projet.`):'')+(vr?P(`Valeur résiduelle nette d'impôt du matériel à la fin du projet : cession pour ${fe(vr)} (VNC nulle, plus-value imposée à 25 %).`):'');
  const q=[Q('Flux net de trésorerie annuel courant (années 1 à n)',fn),Q('VAN',van)];
  if(lv>=2)q.push(Q('TRI',tri*100,'%'));
  q.push(Q('Indice de profitabilité',ip,'',3));
  if(lv>=2&&dr!==null)q.push(Q('Délai de récupération actualisé (années)',dr,'ans',2));
  let cor=F(`Dotation = ${fe(I)} / ${n} = ${fe(dot)}<br>Résultat avant IS = ${fe(ca)} − ${fe(chg)} − ${fe(dot)} = ${fe(rai)} ; IS = ${fe(is)}<br>Flux annuel = résultat net + dotation = ${fe(rai-is)} + ${fe(dot)} = <span class="key">${fe(fn)}</span>`)+
   T(['Année','Flux','Flux actualisé','Cumul actualisé'],fl.map((x,t)=>[t,x,disc[t],r2(sum(disc.slice(0,t+1)))]),{num:[1,2,3],d:2})+
   F(`VAN = <span class="key">${fe(van)}</span>${lv>=2?`<br>TRI (taux annulant la VAN) ≈ ${fp(tri)}`:''}<br>IP = 1 + VAN / capital investi = ${f(ip,3)}${dr!==null&&lv>=2?`<br>Délai de récupération actualisé ≈ ${f(dr,2)} ans`:''}`)+
   (bfr?P('Le BFR est un décaissement initial, récupéré à la fin : il pèse sur la VAN par l\'effet de l\'actualisation.'):'')+
   P(van>=0?`La VAN est positive : le projet crée de la valeur au taux de ${fp(k,0)}${lv>=2?' et le TRI dépasse le coût du capital':''}.`:`La VAN est négative : le projet détruit de la valeur au taux exigé de ${fp(k,0)}.`);
  return{t:'Rentabilité d\'un projet d\'investissement',ctx,todo:['Calculer les flux nets de trésorerie.','Calculer la VAN et l\'indice de profitabilité.',...(lv>=2?['Calculer le TRI et le délai de récupération actualisé.']:[]),'Conclure.'],q,cor,dur:15+7*lv};
}},
/* --- Rentabilités et effet de levier --- */
{id:'levier',t:'Rentabilité et effet de levier',s:'Re, Rf, levier financier',g(lv,R){
  const co=R.co(),AE=R.s(500000,5000000,50000),dPart=R.s(0.2,0.7,0.05),D=r2(AE*dPart),CP=r2(AE-D),re=R.s(0.06,0.18,0.005),RE=r2(AE*re),i=R.p([0.03,0.035,0.04,0.045,0.05,0.06]),t=0.25;
  const Re=RE*(1-t)/AE,Rf=(RE-i*D)*(1-t)/CP,lev=(Re-i*(1-t))*D/CP;
  const ctx=P(`${co} dispose d'un actif économique de ${fe(AE)}, financé par ${fe(CP)} de capitaux propres et ${fe(D)} de dettes financières au taux de ${fp(i,1)}. Résultat d'exploitation : ${fe(RE)}. Taux d'IS : 25 %.`);
  const q=[Q('Rentabilité économique après impôt',Re*100,'%'),Q('Rentabilité financière',Rf*100,'%'),Q('Effet de levier',lev*100,'%')];
  let cor=F(`Re = RE × (1 − t) / AE = ${fe(RE)} × 0,75 / ${fe(AE)} = <span class="key">${fp(Re)}</span><br>Rf = (RE − i × D) × (1 − t) / CP = (${fe(RE)} − ${fe(i*D)}) × 0,75 / ${fe(CP)} = <span class="key">${fp(Rf)}</span><br>Coût de la dette après impôt = ${fp(i)} × 0,75 = ${fp(i*0.75)}<br>Effet de levier = (Re − i(1 − t)) × D / CP = (${fp(Re)} − ${fp(i*0.75)}) × ${f(D/CP,3)} = ${fp(lev)}<br>Vérification : Rf = Re + levier = ${fp(Re+lev)}`)+
   P(lev>=0?'L\'endettement est favorable : la rentabilité économique dépasse le coût de la dette après impôt, chaque euro emprunté accroît la rentabilité des capitaux propres.':'L\'effet de levier est négatif (effet de massue) : la dette coûte plus qu\'elle ne rapporte.');
  if(lv>=2){const RE2=r2(RE*R.s(0.3,0.7,0.05)),Re2=RE2*0.75/AE,Rf2=(RE2-i*D)*0.75/CP;q.push(Q(`Rf si le RE chute à ${fe(RE2)}`,Rf2*100,'%'));
    cor+=`<h3>Sensibilité</h3>`+F(`Re = ${fp(Re2)} ; Rf = (${fe(RE2)} − ${fe(i*D)}) × 0,75 / ${fe(CP)} = <span class="key">${fp(Rf2)}</span>`)+P(`La rentabilité financière varie plus fortement que la rentabilité économique : c'est le risque financier lié à l'endettement.`)}
  if(lv===3){const dfl=RE/(RE-i*D);q.push(Q('Levier financier (DFL = RE / (RE − intérêts))',dfl,'',3));
    cor+=F(`DFL = ${fe(RE)} / (${fe(RE)} − ${fe(i*D)}) = ${f(dfl,3)} : une baisse de 1 % du RE entraîne une baisse de ${f(dfl,2)} % du résultat net.`)+P('Selon Modigliani et Miller (1958, sans impôt), la valeur de l\'entreprise est indépendante de sa structure financière : la hausse de Rf rémunère exactement la hausse du risque supporté par les actionnaires. Avec l\'IS (1963), l\'économie d\'impôt sur les intérêts crée de la valeur, limitée par les coûts de faillite.')}
  return{t:'Effet de levier financier',ctx,todo:['Calculer la rentabilité économique et la rentabilité financière.','Mesurer et interpréter l\'effet de levier.',...(lv>=2?['Analyser la sensibilité à une baisse d\'activité.']:[])],q,cor,dur:10+6*lv};
}},
/* --- Seuil de rentabilité et risque d'exploitation --- */
{id:'seuil',t:'Seuil de rentabilité',s:'Levier opérationnel, marge de sécurité',g(lv,R){
  const co=R.co(),ca=R.s(400000,4000000,10000),tmcv=R.s(0.25,0.6,0.01),mcv=r2(ca*tmcv),CF=r2(mcv*R.s(0.5,0.85,0.01)),res=r2(mcv-CF);
  const SR=r2(CF/tmcv),MS=r2(ca-SR),IS_=MS/ca,LO=mcv/res,pm=SR/ca*12;
  const ctx=P(`${co} réalise un chiffre d'affaires annuel de ${fe(ca)}. Les charges variables représentent ${fp(1-tmcv,0)} du CA et les charges fixes s'élèvent à ${fe(CF)}. L'activité est régulière sur l'année.`);
  const q=[Q('Marge sur coût variable',mcv),Q('Seuil de rentabilité',SR),Q('Marge de sécurité',MS),Q('Levier opérationnel',LO,'',2)];
  if(lv>=2)q.push(Q('Point mort (en mois)',pm,'mois',2),Q('Indice de sécurité',IS_*100,'%'));
  let cor=F(`MCV = ${fe(ca)} × ${fp(tmcv,0)} = ${fe(mcv)} ; résultat = ${fe(mcv)} − ${fe(CF)} = ${fe(res)}<br>SR = CF / taux de MCV = ${fe(CF)} / ${fp(tmcv,0)} = <span class="key">${fe(SR)}</span><br>Marge de sécurité = ${fe(ca)} − ${fe(SR)} = ${fe(MS)}<br>Levier opérationnel = MCV / résultat = ${f(LO,2)}${lv>=2?`<br>Point mort = ${fe(SR)} / ${fe(ca)} × 12 = ${f(pm,2)} mois ; indice de sécurité = ${fp(IS_)}`:''}`)+
   P(`Un levier de ${f(LO,2)} signifie qu'une hausse de 1 % du chiffre d'affaires entraîne une hausse de ${f(LO,2)} % du résultat. Plus l'entreprise est proche de son seuil, plus son risque d'exploitation est élevé.`);
  if(lv===3){const nCF=r2(CF*R.s(1.1,1.3,0.05)),nt=r2(tmcv+R.s(0.03,0.08,0.01)),nSR=r2(nCF/nt);q.push(Q('Nouveau seuil après automatisation',nSR));
    cor+=`<h3>Projet d'automatisation</h3>`+F(`Nouveau SR = ${fe(nCF)} / ${fp(nt,0)} = <span class="key">${fe(nSR)}</span> ; nouveau levier = ${f(ca*nt/(ca*nt-nCF),2)}`)+P('Substituer des charges fixes à des charges variables augmente le levier opérationnel : le résultat devient plus sensible aux variations d\'activité, ce qui accroît le risque économique supporté ensuite par les prêteurs et les actionnaires.');
    return{t:'Risque d\'exploitation',ctx:ctx+P(`Projet : automatiser une ligne, ce qui porterait les charges fixes à ${fe(nCF)} et le taux de MCV à ${fp(nt,0)}.`),todo:['Calculer le seuil de rentabilité, la marge et l\'indice de sécurité.','Calculer le levier opérationnel.','Évaluer l\'impact du projet d\'automatisation sur le risque.'],q,cor,dur:20}}
  return{t:'Seuil de rentabilité et levier opérationnel',ctx,todo:['Calculer le seuil de rentabilité et la marge de sécurité.','Calculer le levier opérationnel et l\'interpréter.'],q,cor,dur:10+5*lv};
}}
];
