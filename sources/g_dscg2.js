/* ===== DSCG 2 – Finance ===== */
const DSCG2=[
/* --- Risque et rentabilité : MEDAF, portefeuille, CMPC --- */
{id:'medaf',t:'Risque, MEDAF et CMPC',s:'Portefeuille, bêta, coût du capital',g(lv,R){
  const co=R.co(),rf=R.p([0.02,0.025,0.03,0.035]),prm=R.p([0.05,0.055,0.06,0.065]),b=R.s(0.6,1.6,0.05),ke=rf+b*prm;
  const q=[],todo=[];let ctx='',cor='';
  const ea=R.s(0.04,0.1,0.005),eb=R.s(0.08,0.16,0.005),sa=R.s(0.1,0.2,0.01),sb=R.s(0.2,0.35,0.01),rho=R.s(-0.3,0.6,0.1),w=R.s(0.3,0.7,0.1);
  const ep=w*ea+(1-w)*eb,vp=w*w*sa*sa+(1-w)**2*sb*sb+2*w*(1-w)*rho*sa*sb,sp=Math.sqrt(vp);
  ctx+=P(`1. Un investisseur répartit son portefeuille entre le titre A (${fp(w,0)}) et le titre B (${fp(1-w,0)}). Rentabilités espérées : A ${fp(ea,1)}, B ${fp(eb,1)}. Écarts-types : A ${fp(sa,0)}, B ${fp(sb,0)}. Coefficient de corrélation : ${f(rho,1)}.`);
  todo.push('Calculer la rentabilité espérée et le risque du portefeuille.');q.push(Q('Rentabilité espérée du portefeuille',ep*100,'%'),Q('Écart-type du portefeuille',sp*100,'%'));
  cor+=`<h3>1. Portefeuille</h3>`+F(`E(R<sub>p</sub>) = ${f(w,1)} × ${fp(ea,1)} + ${f(1-w,1)} × ${fp(eb,1)} = <span class="key">${fp(ep)}</span><br>σ²<sub>p</sub> = w²σ²<sub>A</sub> + (1 − w)²σ²<sub>B</sub> + 2w(1 − w)ρσ<sub>A</sub>σ<sub>B</sub> = ${f(vp,5)}<br>σ<sub>p</sub> = <span class="key">${fp(sp)}</span> (contre ${fp(w*sa+(1-w)*sb)} en moyenne pondérée : gain de diversification)`);
  ctx+=P(`2. L'action ${co} a un bêta de ${f(b,2)}. Taux sans risque : ${fp(rf,1)} ; prime de risque du marché : ${fp(prm,1)}.`);
  todo.push('Calculer le coût des capitaux propres selon le MEDAF.');q.push(Q('Coût des capitaux propres (MEDAF)',ke*100,'%'));
  cor+=`<h3>2. MEDAF</h3>`+F(`k<sub>e</sub> = r<sub>f</sub> + β × [E(R<sub>m</sub>) − r<sub>f</sub>] = ${fp(rf,1)} + ${f(b,2)} × ${fp(prm,1)} = <span class="key">${fp(ke)}</span>`)+P('Seul le risque systématique, mesuré par le bêta, est rémunéré : le risque spécifique peut être éliminé par diversification.');
  if(lv>=2){const VCP=R.s(20,200,5)*1e6,VD=R.s(10,120,5)*1e6,kd=R.p([0.035,0.04,0.045,0.05,0.055]),V=VCP+VD,cmpc=ke*VCP/V+kd*0.75*VD/V;
    ctx+=P(`3. Valeur de marché des capitaux propres : ${fe(VCP)} ; dettes financières : ${fe(VD)} au coût de ${fp(kd,1)} avant impôt (IS 25 %).`);
    todo.push('Calculer le coût moyen pondéré du capital.');q.push(Q('CMPC',cmpc*100,'%'));
    cor+=`<h3>3. CMPC</h3>`+F(`CMPC = k<sub>e</sub> × CP/(CP + D) + k<sub>d</sub>(1 − t) × D/(CP + D) = ${fp(ke)} × ${f(VCP/V,3)} + ${fp(kd*0.75)} × ${f(VD/V,3)} = <span class="key">${fp(cmpc)}</span>`);
    if(lv===3){const bu=b/(1+0.75*VD/VCP),tg=R.s(0.2,1,0.1),br=bu*(1+0.75*tg),ke2=rf+br*prm;
      ctx+=P(`4. ${co} envisage de porter son ratio dettes / capitaux propres à ${f(tg,1)}. On utilise la relation de Hamada (dette sans risque).`);
      todo.push('Calculer le bêta désendetté puis le nouveau coût des capitaux propres.');q.push(Q('Bêta désendetté',bu,'',3),Q('Nouveau coût des capitaux propres',ke2*100,'%'));
      cor+=`<h3>4. Bêta et structure</h3>`+F(`β<sub>u</sub> = β<sub>L</sub> / [1 + (1 − t)D/CP] = ${f(b,2)} / (1 + 0,75 × ${f(VD/VCP,3)}) = <span class="key">${f(bu,3)}</span><br>Nouveau β<sub>L</sub> = ${f(bu,3)} × (1 + 0,75 × ${f(tg,1)}) = ${f(br,3)} ; k<sub>e</sub> = ${fp(ke2)}`)+P('Le bêta des actions augmente avec l\'endettement : c\'est la traduction, dans le MEDAF, de la proposition II de Modigliani et Miller.')}}
  return{t:'Rentabilité, risque et coût du capital',ctx,todo,q,cor,dur:12+8*lv};
}},
/* --- Obligations --- */
{id:'obli',t:'Évaluation des obligations',s:'Prix, duration, sensibilité',g(lv,R){
  const vn=R.p([100,1000]),c=R.p([0.02,0.025,0.03,0.035,0.04,0.05]),n=R.i(3,8),y=r2(R.s(c-0.015,c+0.02,0.0025)*10000)/10000;
  const cf=[];for(let t=1;t<=n;t++)cf.push(vn*c+(t===n?vn:0));
  const pv=cf.map((x,t)=>x/(1+y)**(t+1)),P0=sum(pv),D=sum(pv.map((x,t)=>x*(t+1)))/P0,S=D/(1+y);
  const ctx=P(`Une obligation de nominal ${fe(vn)}, coupon annuel ${fp(c,1)}, remboursable au pair dans ${n} ans (prochain coupon dans un an). Le taux de rendement exigé par le marché est de ${fp(y,2)}.`);
  const q=[Q('Prix de l\'obligation',P0)];if(lv>=2)q.push(Q('Duration (années)',D,'ans',3),Q('Sensibilité',S,'',3));
  let cor=T(['Année','Flux','Flux actualisé','t × flux actualisé'],cf.map((x,t)=>[t+1,x,r2(pv[t]),r2(pv[t]*(t+1))]),{num:[1,2,3]})+F(`Prix = Σ flux actualisés = <span class="key">${fe(P0)}</span> (${fp(P0/vn)} du nominal)`)+
   P(y>c?'Le taux de marché dépasse le taux du coupon : l\'obligation cote en dessous du pair.':y<c?'Le taux de marché est inférieur au coupon : l\'obligation cote au-dessus du pair.':'Taux de marché et coupon sont égaux : l\'obligation cote au pair.');
  if(lv>=2)cor+=F(`Duration = Σ t × flux actualisé / prix = ${f(D,3)} ans<br>Sensibilité = D / (1 + y) = <span class="key">${f(S,3)}</span> : le prix varie d'environ −${f(S,2)} % pour une hausse de 1 point du taux.`);
  if(lv===3){const dy=R.p([-0.01,-0.005,0.005,0.01,0.015]),P1=sum(cf.map((x,t)=>x/(1+y+dy)**(t+1))),appr=P0*(1-S*dy);q.push(Q(`Prix exact si le taux passe à ${fp(y+dy,2)}`,P1),Q('Prix estimé par la sensibilité',appr));
    cor+=`<h3>Choc de taux</h3>`+F(`Prix exact = ${fe(P1)} ; approximation linéaire = ${fe(P0)} × (1 − ${f(S,3)} × ${f(dy*100,2)} %) = ${fe(appr)}`)+P('L\'approximation par la sensibilité sous-estime le prix réel, en hausse comme en baisse des taux : c\'est l\'effet de convexité, favorable au porteur.')}
  return{t:'Obligation à taux fixe',ctx,todo:['Calculer le prix de l\'obligation.',...(lv>=2?['Calculer la duration et la sensibilité.']:[]),...(lv===3?['Mesurer l\'effet d\'un choc de taux et commenter l\'écart.']:[])],q,cor,dur:10+7*lv};
}},
/* --- Évaluation DCF --- */
{id:'dcf',t:'Évaluation par les flux (DCF)',s:'FCF, valeur terminale, CMPC',g(lv,R){
  const co=R.co(),n=lv===1?4:5,cmpc=R.p([0.07,0.075,0.08,0.085,0.09,0.1]),g=R.p([0.01,0.015,0.02,0.025]),dn=R.s(5,60,1)*1e6,na=R.s(1,10,0.5)*1e6;
  const ca0=R.s(50,400,5)*1e6,gr=R.s(0.02,0.08,0.01),mr=R.s(0.08,0.16,0.01),da=R.s(0.03,0.05,0.005),cx=R.s(0.035,0.06,0.005),bf=R.s(0.08,0.15,0.01);
  const rows=[];let caP=ca0;for(let t=1;t<=n;t++){const ca=caP*(1+gr),rex=ca*mr,dep=ca*da,capex=ca*cx,dbfr=(ca-caP)*bf,fcf=rex*0.75+dep-capex-dbfr;rows.push({t,ca,rex,dep,capex,dbfr,fcf});caP=ca}
  const disc=rows.map(r=>r.fcf/(1+cmpc)**r.t),sd=sum(disc),VT=rows[n-1].fcf*(1+g)/(cmpc-g),VTa=VT/(1+cmpc)**n,VE=sd+VTa,VCP=VE-dn,pa=VCP/na;
  let ctx=P(`On évalue ${co} par actualisation des flux de trésorerie disponibles (free cash flows). CMPC : ${fp(cmpc,1)} ; croissance à l'infini au-delà de l'horizon explicite : ${fp(g,1)}. Dette financière nette : ${fe(dn,0)}. Nombre d'actions : ${f(na,0)}.`);
  if(lv===1)ctx+=T(['Année',...rows.map(r=>'N+'+r.t)],[['FCF (k€)',...rows.map(r=>f(r.fcf/1000,0))]],{num:rows.map((_,i)=>i+1)});
  else ctx+=P(`Chiffre d'affaires N : ${fe(ca0,0)}, croissance annuelle ${fp(gr,0)}. Marge d'exploitation : ${fp(mr,0)} du CA ; dotations aux amortissements ${fp(da,1)} du CA ; investissements ${fp(cx,1)} du CA ; BFR égal à ${fp(bf,0)} du CA (seule la variation pèse sur les flux). IS : 25 %.`);
  const q=[];if(lv>=2)q.push(Q('FCF de N+1',r0(rows[0].fcf),'€',0));
  q.push(Q('Valeur terminale actualisée',r0(VTa),'€',0),Q('Valeur de l\'entreprise',r0(VE),'€',0),Q('Valeur des capitaux propres',r0(VCP),'€',0),Q('Valeur par action',pa));
  let cor='';
  if(lv>=2)cor+=T(['k€',...rows.map(r=>'N+'+r.t)],[['CA',...rows.map(r=>f(r.ca/1000,0))],['Résultat d\'exploitation',...rows.map(r=>f(r.rex/1000,0))],['− IS normatif 25 %',...rows.map(r=>f(-r.rex*0.25/1000,0))],['+ Dotations',...rows.map(r=>f(r.dep/1000,0))],['− Investissements',...rows.map(r=>f(-r.capex/1000,0))],['− Variation du BFR',...rows.map(r=>f(-r.dbfr/1000,0))],['FCF',...rows.map(r=>f(r.fcf/1000,0))]],{num:rows.map((_,i)=>i+1),tot:[-1]})+
    P('Le FCF se calcule avec un impôt normatif sur le résultat d\'exploitation : l\'économie d\'impôt sur les intérêts est déjà prise en compte dans le CMPC.');
  cor+=F(`Σ FCF actualisés = ${fe(sd,0)}<br>VT = FCF<sub>${n}</sub> × (1 + g) / (CMPC − g) = ${fe(VT,0)} ; actualisée : ${fe(VT,0)} / ${f(1+cmpc,3)}<sup>${n}</sup> = ${fe(VTa,0)}<br>Valeur d'entreprise = ${fe(VE,0)}<br>Capitaux propres = ${fe(VE,0)} − ${fe(dn,0)} = <span class="key">${fe(VCP,0)}</span> ; par action : ${fe(pa)}`)+
   P(`La valeur terminale représente ${fp(VTa/VE,0)} de la valeur d'entreprise : le résultat est très sensible aux hypothèses de croissance à l'infini et de CMPC.`);
  if(lv===3){const g2=g+0.005,VT2=rows[n-1].fcf*(1+g2)/(cmpc-g2)/(1+cmpc)**n,pa2=(sd+VT2-dn)/na;q.push(Q(`Valeur par action si g = ${fp(g2,1)}`,pa2));cor+=F(`Avec g = ${fp(g2,1)} : valeur par action = ${fe(pa2)} (${fp(pa2/pa-1,1)})`)+P('Un demi-point de croissance perpétuelle supplémentaire modifie sensiblement la valeur : d\'où l\'intérêt de croiser le DCF avec une approche par les multiples et une approche patrimoniale.')}
  return{t:'Évaluation par actualisation des FCF',ctx,todo:[...(lv>=2?['Calculer les flux de trésorerie disponibles prévisionnels.']:[]),'Calculer la valeur terminale et la valeur de l\'entreprise.','En déduire la valeur des capitaux propres et de l\'action.',...(lv===3?['Tester la sensibilité au taux de croissance.']:[])],q,cor,dur:15+8*lv};
}},
/* --- Goodwill et méthodes mixtes --- */
{id:'gw',t:'Goodwill et méthodes mixtes',s:'ANCC, rente abrégée',g(lv,R){
  const co=R.co(),anc=R.s(2,30,0.5)*1e6,pv=r2(anc*R.s(0.05,0.3,0.01)),ancc=r2(anc+pv*(lv>=2?0.75:1)),B=r2(ancc*R.s(0.08,0.2,0.005)),r=R.p([0.04,0.05,0.06]),i=R.p([0.08,0.09,0.1,0.12]),n=R.p([4,5,6,8]),na=R.i(5,100)*1000;
  const rente=r2(B-r*ancc),GW=r2(rente*an(i,n)),V=r2(ancc+GW);
  const ctx=P(`${co} présente un actif net comptable de ${fe(anc)}. Les plus-values latentes sur actifs (terrains et constructions) s'élèvent à ${fe(pv)}${lv>=2?' ; on tient compte d\'un impôt latent de 25 %':''}. Bénéfice annuel normatif attendu : ${fe(B)}. Rémunération normale de l'actif : ${fp(r,0)}. Taux d'actualisation de la rente : ${fp(i,0)} sur ${n} ans. ${f(na,0)} actions.`);
  const q=[Q('ANCC',ancc),Q('Rente de goodwill annuelle',rente),Q('Goodwill',GW),Q('Valeur de l\'action',V/na)];
  let cor=F(`ANCC = ${fe(anc)} + ${fe(pv)}${lv>=2?' × (1 − 25 %)':''} = ${fe(ancc)}<br>Rente = B − r × ANCC = ${fe(B)} − ${fp(r,0)} × ${fe(ancc)} = ${fe(rente)}<br>GW = rente × [1 − (1 + i)<sup>−n</sup>] / i = ${fe(rente)} × ${f(an(i,n),4)} = <span class="key">${fe(GW)}</span><br>Valeur = ANCC + GW = ${fe(V)} ; par action : ${fe(V/na)}`)+
   P(rente>=0?'Le bénéfice dépasse la rémunération normale des actifs : la différence capitalisée sur une durée limitée constitue le goodwill (méthode de la rente abrégée, ou UEC).':'La rente est négative : on parle de badwill, l\'entreprise rapporte moins qu\'un placement normal de ses actifs.');
  if(lv===3){const PER=R.s(8,16,0.5),vm=B*PER/na,vf=(V/na+vm)/2;q.push(Q(`Valeur par la méthode des multiples (PER de ${f(PER,1)})`,vm),Q('Valeur retenue (moyenne des deux)',vf));cor+=F(`Valeur par le PER = ${fe(B)} × ${f(PER,1)} / ${f(na,0)} = ${fe(vm)}<br>Moyenne = ${fe(vf)}`)+P('Croiser les méthodes permet d\'encadrer une fourchette de négociation ; la valeur n\'est pas un prix, qui résulte du rapport de forces entre acquéreur et cédant.')}
  return{t:'Évaluation patrimoniale et goodwill',ctx,todo:['Calculer l\'ANCC.','Calculer la rente de goodwill et le goodwill.','En déduire la valeur de l\'action.',...(lv===3?['Comparer avec une approche par les multiples.']:[])],q,cor,dur:12+6*lv};
}},
/* --- Options --- */
{id:'options',t:'Options et évaluation',s:'Parité call-put, binomial, Black-Scholes',g(lv,R){
  const co=R.co(),S=R.s(40,120,1),K=r2(S*R.s(0.85,1.15,0.05)),rr=R.p([0.02,0.025,0.03,0.035]),T_=R.p([0.25,0.5,1]),sg=R.s(0.15,0.4,0.05);
  const d1=(Math.log(S/K)+(rr+sg*sg/2)*T_)/(sg*Math.sqrt(T_)),d2=d1-sg*Math.sqrt(T_),call=S*N(d1)-K*Math.exp(-rr*T_)*N(d2),put=call-S+K*Math.exp(-rr*T_);
  const q=[],todo=[];let ctx=P(`L'action ${co} cote ${fe(S)}. On étudie des options européennes de prix d'exercice ${fe(K)}, d'échéance ${T_===1?'1 an':T_*12+' mois'}. Taux sans risque continu : ${fp(rr,1)}.`),cor='';
  if(lv===1){const cp=r2(call);ctx+=P(`Le call cote ${fe(cp)}.`);q.push(Q('Prix du put par la parité call-put',put),Q('Valeur intrinsèque du call',Math.max(0,S-K)));todo.push('Calculer le prix du put par la relation de parité.','Décomposer la prime du call.');
    cor=F(`Parité : C − P = S − K × e<sup>−rT</sup><br>P = ${fe(cp)} − ${fe(S)} + ${fe(K)} × e<sup>−${f(rr*T_,4)}</sup> = <span class="key">${fe(put)}</span><br>Valeur intrinsèque du call = max(S − K ; 0) = ${fe(Math.max(0,S-K))} ; valeur temps = ${fe(cp-Math.max(0,S-K))}`)+P('Si la parité n\'est pas respectée, un arbitrage sans risque est possible (achat du portefeuille sous-évalué, vente de l\'autre).');
    return{t:'Parité call-put',ctx,todo,q,cor,dur:10}}
  if(lv===2){const u=r2(R.s(1.1,1.3,0.05)*100)/100,d=r2(1/u*100)/100,rd=rr*T_,p=((1+rd)-d)/(u-d),Cu=Math.max(0,S*u-K),Cd=Math.max(0,S*d-K),C0=(p*Cu+(1-p)*Cd)/(1+rd),delta=(Cu-Cd)/(S*u-S*d);
    ctx+=P(`Modèle binomial à une période : l'action peut monter (u = ${f(u,2)}) ou baisser (d = ${f(d,2)}) d'ici l'échéance. Taux sans risque de la période (discret) : ${fp(rd,2)}.`);
    q.push(Q('Probabilité risque-neutre de hausse',p*100,'%'),Q('Valeur du call',C0),Q('Ratio de couverture (delta)',delta,'',3));todo.push('Calculer la probabilité risque-neutre.','Évaluer le call et le ratio de couverture.');
    cor=F(`S<sub>u</sub> = ${fe(S*u)} → C<sub>u</sub> = ${fe(Cu)} ; S<sub>d</sub> = ${fe(S*d)} → C<sub>d</sub> = ${fe(Cd)}<br>p = (1 + r − d) / (u − d) = ${f(p,4)}<br>C = [p C<sub>u</sub> + (1 − p) C<sub>d</sub>] / (1 + r) = <span class="key">${fe(C0)}</span><br>Delta = (C<sub>u</sub> − C<sub>d</sub>) / (S<sub>u</sub> − S<sub>d</sub>) = ${f(delta,3)}`)+P('Le portefeuille « delta actions − 1 call vendu » est sans risque : il doit rapporter le taux sans risque, ce qui fonde l\'évaluation par arbitrage.');
    return{t:'Évaluation binomiale d\'un call',ctx,todo,q,cor,dur:18}}
  ctx+=P(`Volatilité annuelle de l'action : ${fp(sg,0)}. Utiliser le modèle de Black-Scholes-Merton.`);
  q.push(Q('d1',d1,'',4),Q('d2',d2,'',4),Q('Prix du call',call),Q('Prix du put',put));todo.push('Calculer d1 et d2.','Évaluer le call puis le put.','Interpréter N(d1).');
  cor=F(`d<sub>1</sub> = [ln(S/K) + (r + σ²/2)T] / (σ√T) = ${f(d1,4)} ; d<sub>2</sub> = d<sub>1</sub> − σ√T = ${f(d2,4)}<br>N(d<sub>1</sub>) = ${f(N(d1),4)} ; N(d<sub>2</sub>) = ${f(N(d2),4)}<br>C = S N(d<sub>1</sub>) − K e<sup>−rT</sup> N(d<sub>2</sub>) = <span class="key">${fe(call)}</span><br>P = C − S + K e<sup>−rT</sup> = <span class="key">${fe(put)}</span>`)+P(`N(d1) = ${f(N(d1),3)} est le delta du call : sa prime varie d'environ ${f(N(d1),2)} € quand l'action varie de 1 €. En finance d'entreprise, ce modèle sert aussi à valoriser les options réelles et les capitaux propres d'une société endettée (Merton).`);
  return{t:'Modèle de Black-Scholes',ctx,todo,q,cor,dur:25};
}},
/* --- Risque de change --- */
{id:'change',t:'Gestion du risque de change',s:'Terme, option, marché monétaire',g(lv,R){
  const co=R.co(),M=R.s(100,900,10)*1000,S=r2(R.s(0.88,0.96,0.002)*10000)/10000,ie=R.p([0.025,0.03,0.035]),iu=R.p([0.04,0.045,0.05]),j=R.p([90,180]);
  const Fw=S*(1+ie*j/360)/(1+iu*j/360),Ff=r2(Fw*10000)/10000,gar=r2(M*Ff);
  const ctx=P(`${co}, exportateur, encaissera ${f(M,0)} USD dans ${j} jours. Cours au comptant : 1 USD = ${f(S,4)} €. Taux d'intérêt annuels (année de 360 jours) : euro ${fp(ie,1)}, dollar ${fp(iu,1)}.`);
  const q=[Q('Cours à terme théorique (€ pour 1 USD)',Ff,'€',4),Q('Montant garanti par la vente à terme',gar)];
  let cor=F(`Parité des taux d'intérêt : F = S × (1 + i<sub>€</sub> × j/360) / (1 + i<sub>$</sub> × j/360) = ${f(S,4)} × ${f(1+ie*j/360,5)} / ${f(1+iu*j/360,5)} = <span class="key">${f(Ff,4)}</span><br>Montant garanti = ${f(M,0)} × ${f(Ff,4)} = ${fe(gar)}`)+P('Le dollar, dont le taux d\'intérêt est plus élevé, cote en déport à terme. La vente à terme fige le cours : elle supprime la perte comme le gain potentiel.');
  const todo=['Calculer le cours à terme et le montant garanti par une vente à terme.'];
  if(lv>=2){const K=r2(R.s(S-0.02,S+0.01,0.005)*1000)/1000,pr=r2(R.s(0.008,0.02,0.001)*1000)/1000,prT=r2(M*pr),sc=[r2(S-0.06),r2(S),r2(S+0.06)];
    const res=sc.map(x=>[f(x,4),r2(M*x),gar,r2(M*Math.max(x,K)-prT)]);
    todo.push('Comparer, selon trois scénarios de cours à l\'échéance, la vente à terme et l\'achat d\'une option de vente.');
    q.push(Q('Montant net minimal garanti par l\'option',r2(M*K-prT)),Q('Cours d\'indifférence terme / option',r2((gar+prT)/M*10000)/10000,'€',4));
    cor+=`<h3>Option de vente de dollars</h3>`+P(`Put USD de prix d'exercice ${f(K,3)} €, prime ${f(pr,3)} € par dollar (${fe(prT)}), payée d'avance (on néglige le coût de portage de la prime).`)+
     T(['Cours à l\'échéance','Sans couverture','Vente à terme','Option (prime déduite)'],res,{num:[1,2,3]})+
     F(`Plancher garanti = ${f(M,0)} × ${f(K,3)} − ${fe(prT)} = <span class="key">${fe(M*K-prT)}</span><br>L'option devient préférable au terme si le cours final dépasse (${fe(gar)} + ${fe(prT)}) / ${f(M,0)} = ${f((gar+prT)/M,4)} €`)+P('L\'option protège contre la baisse du dollar tout en conservant le gain en cas de hausse, moyennant une prime.');
    if(lv===3){const avance=r2(M/(1+iu*j/360)),eur=r2(avance*S),place=r2(eur*(1+ie*j/360));q.push(Q('Montant en euros obtenu par la couverture sur le marché monétaire (à l\'échéance)',place));todo.push('Construire une couverture par le marché monétaire et la comparer au terme.');
      cor+=`<h3>Couverture par le marché monétaire</h3>`+F(`1. Emprunter aujourd'hui ${f(M,0)} / ${f(1+iu*j/360,5)} = ${f(avance,2)} USD (remboursés par l'encaissement client)<br>2. Les convertir au comptant : ${fe(eur)}<br>3. Les placer en euros : ${fe(eur)} × ${f(1+ie*j/360,5)} = <span class="key">${fe(place)}</span>`)+P('On retrouve le montant de la vente à terme : c\'est précisément la relation de parité des taux d\'intérêt, qui empêche tout arbitrage. En pratique, l\'écart entre taux prêteurs et emprunteurs fait apparaître une petite différence.')}
    return{t:'Couvrir une créance en dollars',ctx:ctx+P(`Une banque propose aussi une option de vente de dollars (put USD) au prix d'exercice de ${f(K,3)} € pour une prime de ${f(pr,3)} € par dollar. Scénarios de cours à l'échéance : ${sc.map(x=>f(x,4)).join(' ; ')}.`),todo,q,cor,dur:15+6*lv}}
  return{t:'Couvrir une créance en dollars',ctx,todo,q,cor,dur:10};
}},
/* --- Fusion --- */
{id:'fusion',t:'Fusions et parité d\'échange',s:'Rapport d\'échange, prime de fusion',g(lv,R){
  const A=R.co().replace(/^(SARL|SAS)/,'SA'),B=R.p(SOC.filter(x=>x!==A)).replace(/^(SARL|SAS)/,'SA');
  const par=R.p([[1,2],[2,3],[3,4],[1,3],[3,2],[2,5]]),nA=R.i(10,80)*1000,nB=R.i(4,30)*par[1]*100,vA=R.s(40,200,1),vB=r2(vA*par[0]/par[1]),nomA=R.p([10,15,20]),nomB=R.p([5,10,20]);
  const anB=r2(nB*vB);let part=0;if(lv===3)part=R.p([0.1,0.15,0.2,0.25]);
  const held=Math.round(nB*part/par[1])*par[1],coutT=lv===3?r2(held*vB*R.s(0.6,0.95,0.05)):0;
  const ext=nB-held,cree=ext*par[0]/par[1],aug=r2(cree*nomA),apportExt=r2(ext*vB),prime=r2(apportExt-aug);
  const boni=lv===3?r2(held*vB-coutT):0;
  const ctx=P(`${A} absorbe ${B}. Valeurs réelles retenues : ${A}, ${f(nA,0)} actions de nominal ${fe(nomA)}, valeur ${fe(vA)} par action ; ${B}, ${f(nB,0)} actions de nominal ${fe(nomB)}, actif net réel apporté ${fe(anB)}.`)+
   (lv===3?P(`${A} détient déjà ${f(held,0)} actions ${B}, acquises pour ${fe(coutT)}. La fusion est réalisée à la valeur réelle (sociétés sous contrôle distinct) ; ${A} renonce à émettre des actions pour sa propre participation.`):'');
  const q=[Q('Valeur d\'une action '+B.split(' ').slice(1).join(' '),vB),Q('Nombre d\'actions '+A.split(' ').slice(1).join(' ')+' à créer',cree,'actions',0),Q('Augmentation de capital',aug),Q('Prime de fusion',prime)];
  if(lv===3)q.push(Q('Boni (ou mali) de fusion',boni));
  let cor=F(`Valeur de l'action ${B} = ${fe(anB)} / ${f(nB,0)} = ${fe(vB)}<br>Parité = ${fe(vB)} / ${fe(vA)} = ${f(vB/vA,4)}, soit <span class="key">${par[0]} action${par[0]>1?'s':''} ${A} pour ${par[1]} actions ${B}</span>`)+
   F(`${lv===3?`Actions ${B} détenues par des tiers = ${f(nB,0)} − ${f(held,0)} = ${f(ext,0)}<br>`:''}Actions à créer = ${f(ext,0)} × ${par[0]}/${par[1]} = ${f(cree,0)}<br>Augmentation de capital = ${f(cree,0)} × ${fe(nomA)} = ${fe(aug)}<br>Prime de fusion = ${fe(apportExt)} − ${fe(aug)} = <span class="key">${fe(prime)}</span>`)+
   (lv===3?F(`Boni de fusion = quote-part d'actif net correspondant aux titres détenus − coût des titres = ${fe(held*vB)} − ${fe(coutT)} = <span class="key">${fe(boni)}</span>`)+P('Le boni correspondant aux résultats accumulés par l\'absorbée depuis l\'acquisition est inscrit en résultat financier ; le solde est porté en capitaux propres (prime de fusion). Un mali serait d\'abord affecté aux actifs apportés, le solde éventuel en fonds commercial.'):'')+
   J('Chez l\'absorbante',[['','Actifs apportés (valeurs réelles, détaillés)',r2(anB),0],...(lv===3?[['261','Titres de participation',0,coutT]]:[]),['101','Capital',0,aug],['1042','Primes de fusion',0,prime],...(lv===3&&boni?[['','Boni de fusion (capitaux propres ou résultat)',0,boni]]:[])])+
   P('Par simplification, l\'actif net apporté est présenté globalement. Quand les sociétés sont sous contrôle commun, les apports se font à la valeur comptable (règlement ANC 2017-01).');
  return{t:'Fusion-absorption',ctx,todo:['Déterminer la parité d\'échange.','Calculer le nombre d\'actions à créer, l\'augmentation de capital et la prime de fusion.',...(lv===3?['Traiter la participation préalable et calculer le boni de fusion.']:[])],q,cor,dur:15+7*lv};
}}
];
