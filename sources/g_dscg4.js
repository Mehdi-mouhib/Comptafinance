/* ===== DSCG 4 – Comptabilité et audit ===== */
const DSCG4=[
/* --- Périmètre et pourcentages --- */
{id:'perim',t:'Périmètre de consolidation',s:'% de contrôle, % d\'intérêt, méthodes',g(lv,R){
  const M='M',nm=['A','B','C','D','E'];
  const pct=(a,b,st)=>R.s(a,b,st||0.05);
  let L,soc,ord,ctl,int,det,essai=0;
  do{ // on retire les cas limites (exactement 50 % ou 20 %) pour éviter les ambiguïtés
  L=[];  // liens [détenteur, détenue, %]
  L.push([M,'A',lv===3?pct(0.3,0.45):pct(0.55,0.9)]);
  L.push(['A','B',pct(0.25,0.6)]);L.push([M,'B',pct(0.1,0.35)]);
  L.push([M,'C',pct(0.15,0.45)]);
  if(lv>=2)L.push(['B','D',pct(0.3,0.8)]);
  if(lv===3){L.push([M,'E',pct(0.6,0.8)]);L.push(['E','A',pct(0.1,0.25)])}
  soc=['A','B','C',...(lv>=2?['D']:[]),...(lv===3?['E']:[])];
  // ordre de calcul : E avant A au niveau 3
  ord=lv===3?['E','A','B','C','D']:soc;
  ctl={M:1};int={M:1};det={};
  for(const x of ord){const hold=L.filter(l=>l[1]===x);int[x]=sum(hold.map(l=>(int[l[0]]??0)*l[2]));ctl[x]=r2(sum(hold.filter(l=>l[0]===M||ctl[l[0]]>0.5).map(l=>l[2]))*1e4)/1e4;det[x]=hold}
  }while(++essai<30&&ord.some(x=>Math.abs(ctl[x]-0.5)<1e-6||Math.abs(ctl[x]-0.2)<1e-6));
  const meth=x=>ctl[x]>0.5?'Intégration globale':ctl[x]>=0.2?'Mise en équivalence':'Non consolidée';
  const ctx=P('La société M détient directement ou indirectement les participations suivantes (pourcentages de droits de vote égaux aux pourcentages de capital) :')+
   T(['Détentrice','Société détenue','% détenu'],L.map(l=>[l[0],l[1],fp(l[2],0)]),{num:[2]})+P('Aucun contrôle conjoint n\'est exercé ; l\'influence notable est présumée à partir de 20 % des droits de vote.');
  const q=[];soc.forEach(x=>{q.push(Q(`% de contrôle de M dans ${x}`,ctl[x]*100,'%',2),Q(`% d'intérêt de M dans ${x}`,int[x]*100,'%',2))});
  const cor=T(['Société','% de contrôle','% d\'intérêt','Méthode'],ord.map(x=>[x,
    det[x].map(l=>(l[0]===M||ctl[l[0]]>0.5)?fp(l[2],0)+(l[0]!==M?` (via ${l[0]})`:''):`<s>${fp(l[2],0)} via ${l[0]}</s>`).join(' + ')+' = '+fp(ctl[x]),
    det[x].map(l=>l[0]===M?fp(l[2],0):`${fp(int[l[0]],2)} × ${fp(l[2],0)}`).join(' + ')+' = '+fp(int[x]),meth(x)]))+
   P('Le pourcentage de contrôle additionne les droits de vote détenus directement par M et par les sociétés qu\'elle contrôle exclusivement ; un pourcentage détenu par une société simplement mise en équivalence (ou non contrôlée) ne s\'ajoute pas, il est barré dans le tableau. Le pourcentage d\'intérêt, lui, multiplie les pourcentages le long de chaque chaîne de détention et sert au partage des capitaux propres et des résultats.')+
   (lv===3?P('Le contrôle de A s\'apprécie en ajoutant à la participation directe de M celle détenue par E, que M contrôle : M peut ainsi contrôler A sans en détenir la majorité du capital en intérêts.'):'');
  return{t:'Pourcentages et méthodes de consolidation',ctx,todo:['Calculer le pourcentage de contrôle de M dans chaque société.','Calculer le pourcentage d\'intérêt.','En déduire la méthode de consolidation.'],q,cor,dur:10+6*lv};
}},
/* --- Écart d'acquisition --- */
{id:'goodwill',t:'Écart d\'acquisition',s:'Juste valeur, goodwill partiel et complet',g(lv,R){
  const F_=R.co(),x=R.p([0.6,0.7,0.75,0.8,0.9]),cap=R.s(1,8,0.5)*1e6,res=r2(cap*R.s(0.2,1.2,0.05)),cp=r2(cap+res);
  const et=r2(cap*R.s(0.1,0.5,0.05)),eb=lv>=2?r2(cap*R.s(0.05,0.3,0.05)):0,ep=lv===3?r2(cap*R.s(0.02,0.1,0.01)):0;
  const ec=et+eb-ep,ID=lv>=2?r2(ec*0.25):0,jv=r2(cp+ec-ID),P_=r2(x*jv*R.s(1.05,1.4,0.05)),gwP=r2(P_-x*jv);
  const ctx=P(`Le 31 décembre N, la société M acquiert ${fp(x,0)} du capital de ${F_} pour ${fe(P_)}. À cette date, les capitaux propres comptables de ${F_} s'élèvent à ${fe(cp)}.`)+
   `<ul><li>Un terrain a une juste valeur supérieure de ${fe(et)} à sa valeur comptable.</li>${eb?`<li>Un brevet développé en interne, non comptabilisé, est évalué à ${fe(eb)}.</li>`:''}${ep?`<li>Un litige identifié lors de l'audit d'acquisition justifie un passif éventuel évalué à ${fe(ep)}.</li>`:''}${lv>=2?'<li>Taux d\'impôt applicable : 25 %.</li>':''}</ul>`;
  const q=[Q('Juste valeur de l\'actif net identifiable',jv),Q('Écart d\'acquisition (méthode du goodwill partiel)',gwP)];
  let cor=F(`Écarts d'évaluation = ${fe(et)}${eb?' + '+fe(eb):''}${ep?' − '+fe(ep):''} = ${fe(ec)}${ID?`<br>Impôt différé passif = ${fe(ec)} × 25 % = ${fe(ID)}`:''}<br>Actif net en juste valeur = ${fe(cp)} + ${fe(ec)}${ID?' − '+fe(ID):''} = <span class="key">${fe(jv)}</span>`)+
   F(`Goodwill partiel = prix − quote-part acquise = ${fe(P_)} − ${fp(x,0)} × ${fe(jv)} = <span class="key">${fe(gwP)}</span>`)+
   P(`Les actifs et passifs identifiables sont réévalués à leur juste valeur${eb?' (y compris les incorporels non reconnus dans les comptes individuels, comme le brevet)':''}${ep?' ; le passif éventuel est comptabilisé dès lors que sa juste valeur peut être mesurée de façon fiable (IFRS 3)':''}. ${ID?'Les écarts d\'évaluation créent des différences temporaires et donc des impôts différés. ':''}Le goodwill est le résidu non affectable.`);
  if(lv===3){const nb=R.i(10,100)*1000,cours=r2(jv/nb*R.s(1.02,1.1,0.01)),jvm=r2((1-x)*nb*cours),gwC=r2(P_+jvm-jv),gwM=r2(gwC-gwP);
    q.push(Q('Juste valeur des intérêts minoritaires',jvm),Q('Goodwill complet',gwC),Q('Part du goodwill revenant aux minoritaires',gwM));
    cor+=`<h3>Goodwill complet (IFRS 3 révisée)</h3>`+F(`Intérêts ne donnant pas le contrôle à la juste valeur = ${f((1-x)*nb,0)} actions × ${fe(cours)} = ${fe(jvm)}<br>Goodwill complet = ${fe(P_)} + ${fe(jvm)} − ${fe(jv)} = <span class="key">${fe(gwC)}</span><br>dont part des minoritaires : ${fe(gwM)}`)+P('L\'option du goodwill complet, ouverte transaction par transaction en IFRS, augmente l\'actif et les intérêts minoritaires ; le règlement ANC 2020-01 l\'admet aussi en normes françaises. Le goodwill n\'est pas amorti en IFRS mais fait l\'objet d\'un test de dépréciation annuel (IAS 36).');
    return{t:'Écart d\'acquisition et goodwill complet',ctx:ctx+P(`${F_} compte ${f(nb,0)} actions ; le cours de bourse des actions détenues par les minoritaires est de ${fe(cours)}.`),todo:['Déterminer la juste valeur de l\'actif net identifiable.','Calculer le goodwill partiel.','Calculer le goodwill complet et la part des minoritaires.'],q,cor,dur:25}}
  return{t:'Calcul de l\'écart d\'acquisition',ctx,todo:['Déterminer la juste valeur de l\'actif net identifiable.','Calculer l\'écart d\'acquisition.'],q,cor,dur:10+6*lv};
}},
/* --- Marges internes --- */
{id:'marges',t:'Opérations internes et marges',s:'Élimination des marges sur stocks',g(lv,R){
  const F_=R.co(),x=R.p([0.6,0.7,0.75,0.8,0.85]),V=R.s(200,2000,10)*1000,tm=R.p([0.2,0.25,0.3,0.35,0.4]),sf=R.p([0.1,0.2,0.25,0.3,0.4]);
  const up=lv>=2,Mf=r2(V*sf*tm),Mi=lv===3?r2(R.s(20,200,1)*1000*tm):0,t=lv>=2?0.25:0;
  const net=r2(Mi-Mf),aft=r2(net*(1-t)),grp=up?r2(aft*x):aft,min=up?r2(aft-grp):0,ida=r2(Mf*t);
  const ctx=P(`M détient ${fp(x,0)} de ${F_}, consolidée par intégration globale. En N, ${up?`${F_} a vendu à M`:`M a vendu à ${F_}`} des marchandises pour ${fe(V)} HT, avec un taux de marge de ${fp(tm,0)} du prix de vente. Au 31/12/N, ${fp(sf,0)} de ces marchandises figurent encore dans le stock de ${up?'M':F_}.`)+
   (lv===3?P(`Le stock initial de M contenait déjà des marchandises achetées à ${F_} en N-1, incluant une marge interne de ${fe(Mi)}.`):'')+(t?P('Taux d\'impôt : 25 %.'):'');
  const q=[Q('Marge interne dans le stock final',Mf)];if(t)q.push(Q('Impôt différé actif sur le stock final',ida));
  q.push(Q('Incidence sur le résultat consolidé part du groupe',grp));if(up)q.push(Q('Incidence sur la part des minoritaires',min));
  let cor=F(`Marge dans le stock final = ${fe(V)} × ${fp(sf,0)} × ${fp(tm,0)} = <span class="key">${fe(Mf)}</span>${lv===3?`<br>Marge dans le stock initial (réalisée en N par la revente) = ${fe(Mi)}`:''}${t?`<br>IDA = ${fe(Mf)} × 25 % = ${fe(ida)}`:''}`)+
   F(`Incidence nette sur le résultat = ${lv===3?`${fe(Mi)} − ${fe(Mf)} = ${fe(net)}`:fe(-Mf)}${t?` ; après impôt : ${fe(aft)}`:''}${up?`<br>Part du groupe = ${fe(aft)} × ${fp(x,0)} = ${fe(grp)} ; minoritaires = ${fe(min)}`:''}`)+
   J('Retraitement au bilan (stock final)',[['','Résultat (vendeur)',Mf,0],...(t?[['','Impôt différé actif',ida,0],['','Résultat (impôt)',0,ida]]:[]),['','Stocks',0,Mf]])+
   (lv===3?J('Annulation de la marge du stock initial',[['','Réserves (vendeur, N-1)',r2(Mi*(1-t)),0],['','Charge d\'impôt différé (l\'IDA de N-1 se dénoue)',r2(Mi*t),0],['','Résultat',0,Mi]]):'')+
   P(up?'Vente ascendante (de la filiale vers la mère) : la marge éliminée était logée dans le résultat de la filiale, elle se partage donc entre le groupe et les minoritaires selon le pourcentage d\'intérêt.':'Vente descendante (de la mère vers la filiale) : la marge interne figure dans le résultat de la mère, son élimination affecte en totalité la part du groupe.')+
   P('Du point de vue du groupe, une vente interne n\'est pas une vente : le profit ne sera réalisé que lors de la revente à un tiers.');
  return{t:'Élimination des marges internes',ctx,todo:['Calculer la marge interne à éliminer.',...(t?['Calculer l\'impôt différé correspondant.']:[]),'Mesurer l\'incidence sur le résultat consolidé et son partage.'],q,cor,dur:10+6*lv};
}},
/* --- Impôts différés --- */
{id:'idiff',t:'Impôts différés',s:'Différences temporaires, IDA, IDP',g(lv,R){
  const co=R.co(),t=0.25;
  const pool=[
   ()=>{const a=R.s(20,200,1)*1000;return{l:`Participation des salariés de N : ${fe(a)}, déductible fiscalement l'année de son versement (N+1).`,b:a,s:'A',c:'Charge comptabilisée en N, déduite en N+1 : différence temporaire déductible.'}},
   ()=>{const a=R.s(10,150,1)*1000;return{l:`Provision pour litige de ${fe(a)} non déductible en N ; elle le deviendra lors de son utilisation.`,b:a,s:'A',c:'La déduction fiscale interviendra plus tard : impôt payé d\'avance.'}},
   ()=>{const a=R.s(50,500,5)*1000;return{l:`Écart d'évaluation positif de ${fe(a)} sur un terrain d'une filiale lors de son entrée dans le périmètre.`,b:a,s:'P',c:'Valeur comptable consolidée supérieure à la base fiscale : impôt futur à payer en cas de cession.'}},
   ()=>{const a=R.s(20,300,5)*1000;return{l:`Amortissements dérogatoires cumulés de ${fe(a)} dans les comptes individuels, éliminés en consolidation.`,b:a,s:'P',c:'L\'avantage fiscal déjà obtenu se retournera : impôt différé passif.'}},
   ()=>{const a=R.s(30,250,5)*1000;return{l:`Plus-value latente de ${fe(a)} sur des titres évalués à la juste valeur (imposée seulement à la cession).`,b:a,s:'P',c:'Produit comptabilisé avant son imposition : impôt différé passif.'}},
   ()=>{const a=R.s(50,400,5)*1000;return{l:`Déficit fiscal reportable de ${fe(a)} ; les prévisions de bénéfices rendent son imputation probable.`,b:a,s:'A',c:'Économie d\'impôt future probable : impôt différé actif.'}}
  ];
  const nb=lv===1?3:lv===2?4:5;let items=R.sh(pool).slice(0,nb).map(g=>g());
  let trap=null;if(lv===3){const a=R.s(50,300,5)*1000;trap={l:`Déficit fiscal reportable de ${fe(a)} dans une filiale en difficulté, sans perspective de bénéfices imposables.`,b:a,s:'0',c:'Récupération non probable : aucun IDA n\'est constaté (prudence).'};items.push(trap);items=R.sh(items)}
  const ida=r2(sum(items.filter(i=>i.s==='A').map(i=>i.b*t))),idp=r2(sum(items.filter(i=>i.s==='P').map(i=>i.b*t)));
  const ctx=P(`Pour l'établissement des comptes consolidés du groupe ${co} au 31/12/N, vous relevez les éléments suivants (taux d'impôt : 25 %) :`)+`<ol>${items.map(i=>`<li>${i.l}</li>`).join('')}</ol>`;
  const q=[Q('Total des impôts différés actifs',ida),Q('Total des impôts différés passifs',idp),Q('Position nette (IDA − IDP)',r2(ida-idp))];
  const cor=T(['Élément','Base','Nature','Impôt différé'],items.map((i,k)=>[`${k+1}. ${i.c}`,i.b,i.s==='A'?'Actif':i.s==='P'?'Passif':'Aucun',i.s==='0'?0:r2(i.b*t)]),{num:[1,3]})+
   F(`IDA = ${fe(ida)} ; IDP = ${fe(idp)} ; position nette = <span class="key">${fe(ida-idp)}</span>`)+
   P('La méthode retenue est celle du report variable : on applique le taux d\'impôt attendu au moment du dénouement. Les IDA et IDP d\'une même entité fiscale peuvent être compensés au bilan s\'ils concernent la même administration fiscale. Un IDA n\'est reconnu que si sa récupération est probable.');
  return{t:'Calcul des impôts différés',ctx,todo:['Qualifier chaque différence (temporaire déductible ou imposable).','Calculer les impôts différés actifs et passifs.','Déterminer la position nette.'],q,cor,dur:10+6*lv};
}},
/* --- IFRS 16 --- */
{id:'ifrs16',t:'Contrats de location (IFRS 16)',s:'Droit d\'utilisation, dette locative',g(lv,R){
  const co=R.co(),Lr=R.s(20,200,1)*1000,n=R.p([3,4,5,6]),i=R.p([0.03,0.035,0.04,0.045,0.05]),deb=lv===3,cdi=lv>=2?R.s(2,15,0.5)*1000:0;
  const dette=deb?r2(Lr*an(i,n-1)):r2(Lr*an(i,n)),du=r2((deb?dette+Lr:dette)+cdi),int1=r2(dette*i),dot=r2(du/n),dfin=deb?r2(dette*(1+i)-Lr*0):r2(dette*(1+i)-Lr);
  const ctx=P(`Le 1er janvier N, ${co} prend en location un ensemble immobilier pour ${n} ans. Loyer annuel : ${fe(Lr)}, payable ${deb?'d\'avance le 1er janvier':'à terme échu le 31 décembre'}. Le taux d'emprunt marginal du preneur est de ${fp(i,1)}.${cdi?` Coûts directs initiaux (honoraires de négociation) : ${fe(cdi)}.`:''} Le groupe applique IFRS 16.`);
  const q=[Q('Dette locative initiale',dette),Q('Droit d\'utilisation à l\'origine',du),Q('Charge d\'intérêts N',int1),Q('Dotation aux amortissements N',dot),Q('Dette locative au 31/12/N',deb?r2(dette*(1+i)):dfin)];
  const rows=[];{let d=dette;for(let k=1;k<=n-(deb?1:0);k++){const it=r2(d*i),rem=r2(Lr-it);rows.push([deb?`N+${k-1} → 1/1/N+${k}`:`N${k>1?'+'+(k-1):''}`,d,it,rem,r2(d-rem)]);d=r2(d-rem)}}
  let cor=F(`Dette = valeur actuelle des loyers ${deb?'restant à payer après le premier (versé à la signature)':'futurs'} = ${fe(Lr)} × [1 − ${f(1+i,3)}<sup>−${deb?n-1:n}</sup>] / ${f(i,3)} = <span class="key">${fe(dette)}</span><br>Droit d'utilisation = dette${deb?' + loyer payé d\'avance':''}${cdi?' + coûts directs initiaux':''} = ${fe(du)}<br>Intérêts N = ${fe(dette)} × ${fp(i,1)} = ${fe(int1)} ; dotation N = ${fe(du)} / ${n} = ${fe(dot)}`)+
   T(['Période','Dette début','Intérêts','Amortissement de la dette','Dette fin'],rows,{num:[1,2,3,4]})+
   J('1/1/N',[['','Droit d\'utilisation',du,0],['','Dette locative',0,dette],...(deb?[['512','Banque (premier loyer)',0,Lr]]:[]),...(cdi?[['512','Banque (coûts directs)',0,cdi]]:[])]);
  if(deb)cor+=P(`Au 31/12/N, la dette locative s'élève à ${fe(dette)} + intérêts courus ${fe(int1)} = ${fe(dette*(1+i))} ; le loyer du 1/1/N+1 la réduira.`);
  const chg=r2(int1+dot);
  if(lv>=2){q.push(Q('Charge totale N au compte de résultat',chg));cor+=F(`Charge totale N = intérêts + dotation = ${fe(chg)}, contre un loyer de ${fe(Lr)} dans les comptes individuels (PCG)`)+P('IFRS 16 supprime la distinction location simple / location-financement chez le preneur : la dette locative alourdit l\'endettement, l\'EBITDA augmente (le loyer disparaît des charges d\'exploitation) et la charge totale est plus élevée en début de contrat qu\'en fin.')}
  return{t:'Comptabiliser un contrat de location',ctx,todo:['Évaluer la dette locative et le droit d\'utilisation.','Établir le tableau d\'amortissement de la dette.','Calculer les charges de l\'exercice N.'],q,cor,dur:12+6*lv};
}},
/* --- Partage des capitaux propres --- */
{id:'partage',t:'Partage des capitaux propres',s:'Intégration globale, minoritaires',g(lv,R){
  const F_=R.co(),x=R.p([0.6,0.65,0.7,0.75,0.8,0.9]),C=R.s(0.5,5,0.1)*1e6,Rv=r2(C*R.s(0.3,1.5,0.05)),Rs=r2(C*R.s(0.05,0.3,0.01));
  const R0=lv===1?0:r2(Rv*R.s(0.3,0.7,0.05)),et=lv===3?r2(C*R.s(0.1,0.4,0.05)):0,etN=r2(et*0.75);
  const prix=lv===1?r2(x*C):r2(x*(C+R0+etN)*R.s(1.05,1.3,0.05)),gw=r2(prix-x*(C+R0+etN));
  const cpTot=r2(C+Rv+etN),resG=r2(x*Rs),resM=r2(Rs-resG),reservG=r2(x*(Rv-R0)),minCP=r2((1-x)*cpTot);
  const ctx=P(`M détient ${fp(x,0)} de ${F_} (intégration globale), titres acquis ${lv===1?'lors de la constitution de la filiale, pour leur valeur nominale':`lorsque les réserves de ${F_} s'élevaient à ${fe(R0)}, pour un prix de ${fe(prix)}`}.`)+
   P(`Capitaux propres de ${F_} au 31/12/N : capital ${fe(C)}, réserves ${fe(Rv)}, résultat ${fe(Rs)}.`)+(et?P(`À la date d'acquisition, un terrain de ${F_} présentait un écart d'évaluation de ${fe(et)} (impôt différé 25 %) ; il figure toujours à l'actif.`):'');
  const q=[Q('Titres de participation éliminés',prix),...(lv>=2?[Q('Écart d\'acquisition',gw)]:[]),Q('Réserves revenant au groupe',reservG),Q('Résultat revenant au groupe',resG),Q('Intérêts minoritaires (hors résultat)',minCP),Q('Résultat des minoritaires',resM)];
  const cor=T(['Capitaux propres de '+F_,'Total','Part du groupe ('+fp(x,0)+')','Minoritaires ('+fp(1-x,0)+')'],[
    ['Capital',C,r2(x*C),r2((1-x)*C)],['Réserves',Rv,r2(x*Rv),r2((1-x)*Rv)],...(et?[['Écart d\'évaluation net d\'impôt',etN,r2(x*etN),r2((1-x)*etN)]]:[]),['Élimination des titres','',-prix,''],...(lv>=2?[['Écart d\'acquisition','',gw,'']]:[]),
    ['Réserves consolidées / intérêts minoritaires','',reservG,minCP],['Résultat',Rs,resG,resM]],{num:[1,2,3]})+
   F(`Part du groupe dans les capitaux propres = ${fp(x,0)} × ${fe(cpTot)} = ${fe(x*cpTot)} ; titres éliminés ${fe(prix)}${lv>=2?` ; écart d'acquisition = ${fe(prix)} − ${fp(x,0)} × ${fe(C+R0+etN)} = ${fe(gw)}`:''}<br>Réserves groupe = ${fe(x*cpTot)} − ${fe(prix)}${lv>=2?' + '+fe(gw):''} = ${fp(x,0)} × (${fe(Rv)} − ${fe(R0)}) = <span class="key">${fe(reservG)}</span>`)+
   P('Seules les réserves accumulées depuis l\'entrée dans le groupe reviennent au groupe : les réserves existant à l\'acquisition ont été « payées » dans le prix des titres. Les minoritaires reçoivent leur quote-part de la totalité des capitaux propres, réévalués le cas échéant.');
  return{t:'Partage des capitaux propres d\'une filiale',ctx,todo:['Éliminer les titres de participation.',...(lv>=2?['Calculer l\'écart d\'acquisition.']:[]),'Répartir capitaux propres et résultat entre le groupe et les minoritaires.'],q,cor,dur:12+6*lv};
}}
];
