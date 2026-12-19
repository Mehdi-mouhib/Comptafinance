/* ===== DCG 10 – Comptabilité approfondie ===== */
const DCG10=[
/* --- Coût d'entrée et composants --- */
{id:'cout',t:'Coût d\'entrée et composants',s:'Frais incorporables, démantèlement',g(lv,R){
  const co=R.co(),px=R.s(80000,400000,5000),rem=R.p([0.03,0.05,0.08]),tr=R.s(1500,9000,100),ins=R.s(3000,20000,500),form=R.s(1000,6000,100),essai=R.s(800,5000,100),pub=R.s(1000,5000,100);
  const m1=r2(px*rem),cout0=r2(px-m1+tr+ins+essai);
  let demV=0,demA=0,kd=0,nd=0;
  if(lv===3){demV=R.s(20000,80000,1000);kd=R.p([0.03,0.04,0.05]);nd=R.p([8,10,12]);demA=r2(demV/(1+kd)**nd)}
  const cout=r2(cout0+demA);
  const pcComp=R.p([0.2,0.25,0.3,0.35]),nS=R.p([10,12,15]),nC=R.p([4,5,6]);
  const comp=r2(cout*pcComp),struct=r2(cout-comp);
  const ctx=P(`Le ${dt(1,1)} N, ${co} met en service une installation industrielle. Éléments relatifs à l'acquisition (montants HT) :`)+
   `<ul><li>Prix catalogue : ${fe(px)}, remise obtenue ${fp(rem,0)}.</li><li>Transport jusqu'au site : ${fe(tr)}.</li><li>Installation et montage : ${fe(ins)}.</li><li>Essais de démarrage indispensables : ${fe(essai)}.</li><li>Formation du personnel à l'utilisation : ${fe(form)}.</li><li>Campagne de communication sur la nouvelle capacité : ${fe(pub)}.</li>${lv===3?`<li>Une obligation légale impose le démantèlement du site au terme de ${nd} ans ; coût estimé à cette date : ${fe(demV)}. Taux d'actualisation retenu : ${fp(kd,0)}.</li>`:''}</ul>`+
   (lv>=2?P(`L'installation comporte un composant (four et brûleurs) représentant ${fp(pcComp,0)} du coût d'entrée, à remplacer tous les ${nC} ans ; la structure est amortie sur ${nS} ans en linéaire.`):'');
  const q=[Q('Coût d\'entrée de l\'installation',cout)];
  if(lv===3)q.splice(0,0,Q('Provision pour démantèlement initiale',demA));
  if(lv>=2)q.push(Q('Dotation N de la structure',r2(struct/nS)),Q('Dotation N du composant',r2(comp/nC)));
  let cor=F(`Prix net de remise = ${fe(px)} − ${fe(m1)} = ${fe(px-m1)}<br>+ transport ${fe(tr)} + installation ${fe(ins)} + essais ${fe(essai)}${lv===3?`<br>+ coût de démantèlement actualisé = ${fe(demV)} / ${f(1+kd)}<sup>${nd}</sup> = ${fe(demA)}`:''}<br>Coût d'entrée = <span class="key">${fe(cout)}</span>`)+
   P('Le coût d\'acquisition comprend le prix d\'achat net de remises et tous les coûts directement attribuables à la mise en état d\'utilisation du bien (transport, installation, essais). La formation du personnel et la communication sont des charges de l\'exercice.');
  if(lv===3)cor+=J(`${dt(1,1)} N – démantèlement`,[['215','Installations techniques (composante démantèlement)',demA,0],['1581','Provisions pour remise en état',0,demA]])+P(`La provision est désactualisée chaque année (charge financière : ${fe(demA)} × ${fp(kd,0)} = ${fe(demA*kd)} en N).`);
  if(lv>=2)cor+=`<h3>Approche par composants</h3>`+T(['Élément','Valeur','Durée','Dotation N'],[['Structure',struct,nS+' ans',r2(struct/nS)],['Composant four',comp,nC+' ans',r2(comp/nC)],['Total',cout,'',r2(struct/nS+comp/nC)]],{num:[1,3],tot:[-1]})+
   P('Chaque composant ayant une durée d\'utilisation différente de celle de la structure est amorti séparément ; son remplacement sera traité comme une acquisition.');
  return{t:'Évaluer une immobilisation à l\'entrée',ctx,todo:['Déterminer le coût d\'entrée de l\'installation.',...(lv>=2?['Calculer les dotations de N selon l\'approche par composants.']:[]),...(lv===3?['Comptabiliser la provision pour démantèlement.']:[])],q,cor,dur:10+6*lv};
}},
/* --- Opérations en devises --- */
{id:'devises',t:'Opérations en devises',s:'Écarts de conversion, perte de change',g(lv,R){
  const co=R.co(),dev=R.p([['USD','dollars US'],['GBP','livres sterling'],['CHF','francs suisses']]);
  const base={USD:0.92,GBP:1.17,CHF:1.05}[dev[0]];
  const c0=r2(base*R.s(0.95,1.05,0.01)*10000)/10000;
  const mt=R.s(20000,150000,1000);
  const ops=[{typ:'créance',lib:`Vente à un client étranger le 15 novembre N de ${f(mt,0)} ${dev[1]}`,m:mt,c0}];
  if(lv>=2){const mt2=lv===3?r2(mt*R.s(0.6,0.95,0.05)):R.s(10000,80000,1000);ops.push({typ:'dette',lib:`Achat à un fournisseur étranger le 2 décembre N de ${f(mt2,0)} ${dev[1]}`,m:mt2,c0:r2(base*R.s(0.95,1.05,0.01)*10000)/10000})}
  const c1=r2(base*R.s(0.9,1.1,0.01)*10000)/10000,c2=r2(base*R.s(0.9,1.1,0.01)*10000)/10000;
  const res=ops.map(o=>{const v0=r2(o.m*o.c0),v1=r2(o.m*o.c1||o.m*c1),d=r2(o.m*c1-v0);const latent=o.typ==='créance'?d:-d;return{...o,v0,v1:r2(o.m*c1),latent}});
  const ctx=P(`${co} réalise les opérations suivantes, réglables en N+1 (cours exprimés en euros pour 1 ${dev[0]}) :`)+
   T(['Opération','Cours du jour de l\'opération'],res.map(o=>[o.lib,f(o.c0,4)]))+P(`Cours au 31/12/N : 1 ${dev[0]} = ${f(c1,4)} €.`)+(lv===1?P(`La créance est encaissée le 20 janvier N+1 au cours de ${f(c2,4)} €.`):'')+
   (lv===3?P('Les deux opérations ont des échéances voisines (janvier N+1) : l\'entreprise considère qu\'elles forment une position globale de change.'):'');
  const q=[];let cor='';
  res.forEach((o,i)=>{
    const ec=o.latent<0?'actif (perte latente)':'passif (gain latent)';
    q.push(Q(`Écart de conversion sur la ${o.typ} (valeur absolue)`,Math.abs(r2(o.v1-o.v0))));
    cor+=`<h3>${o.typ==='créance'?'Créance client':'Dette fournisseur'}</h3>`+F(`Valeur d'origine : ${f(o.m,0)} × ${f(o.c0,4)} = ${fe(o.v0)}<br>Valeur au 31/12 : ${f(o.m,0)} × ${f(c1,4)} = ${fe(o.v1)}<br>Écart : ${fe(o.v1-o.v0)} → écart de conversion ${ec}`)+
     J('31/12/N',o.typ==='créance'?(o.v1<o.v0?[['476','Différences de conversion – actif',r2(o.v0-o.v1),0],['411','Clients',0,r2(o.v0-o.v1)]]:[['411','Clients',r2(o.v1-o.v0),0],['477','Différences de conversion – passif',0,r2(o.v1-o.v0)]]):(o.v1>o.v0?[['476','Différences de conversion – actif',r2(o.v1-o.v0),0],['401','Fournisseurs',0,r2(o.v1-o.v0)]]:[['401','Fournisseurs',r2(o.v0-o.v1),0],['477','Différences de conversion – passif',0,r2(o.v0-o.v1)]]));
  });
  const pertes=res.filter(o=>o.latent<0).reduce((s,o)=>s-o.latent,0),gains=res.filter(o=>o.latent>0).reduce((s,o)=>s+o.latent,0);
  const prov=lv===3?Math.max(0,r2(pertes-gains)):r2(pertes);
  q.push(Q('Provision pour perte de change',prov));
  cor+=`<h3>Provision pour perte de change</h3>`+(lv===3?F(`Position globale : pertes latentes ${fe(pertes)} − gains latents ${fe(gains)} = ${fe(pertes-gains)} → provision = ${fe(prov)}`)+P('La compensation n\'est admise que pour des opérations de même devise et d\'échéances voisines ; le gain latent net, lui, n\'est jamais comptabilisé (prudence).'):F(`Provision = total des pertes latentes = ${fe(prov)}`)+P('Les gains latents (écarts passifs) ne sont pas enregistrés en résultat.'));
  if(prov>0)cor+=J('31/12/N',[['6865','Dotations aux provisions financières',prov,0],['1515','Provisions pour pertes de change',0,prov]]);
  if(lv===1){const o=res[0],vf=r2(o.m*c2),rc=r2(vf-o.v0);q.push(Q(rc>=0?'Gain de change au règlement':'Perte de change au règlement',Math.abs(rc)));
    cor+=`<h3>Règlement en N+1</h3>`+P('Les écritures d\'écart de conversion sont extournées le 1er janvier N+1 ; la créance retrouve sa valeur d\'origine.')+F(`Encaissement : ${f(o.m,0)} × ${f(c2,4)} = ${fe(vf)} ; résultat de change = ${fe(vf)} − ${fe(o.v0)} = ${fe(rc)}`)+
    J('20/01/N+1',[['512','Banque',vf,0],...(rc<0?[['666','Pertes de change financières',-rc,0]]:[]),['411','Clients',0,o.v0],...(rc>0?[['766','Gains de change financiers',0,rc]]:[])])+(prov>0?P(`La provision de ${fe(prov)} est reprise en N+1 (compte 7865).`):'');}
  return{t:'Créances et dettes en monnaie étrangère',ctx,todo:['Évaluer les opérations au cours de clôture.','Comptabiliser les écarts de conversion.','Déterminer la provision pour perte de change.',...(lv===1?['Enregistrer le règlement en N+1.']:[])],q,cor,dur:12+5*lv};
}},
/* --- Augmentation de capital --- */
{id:'capital',t:'Augmentation de capital',s:'Prime, DPS, libération',g(lv,R){
  const co=R.co().replace(/^(SARL|SAS)/,'SA'),N0=R.i(2,12)*6000,nom=R.p([10,16,20,25]),vr=r2(nom*R.s(1.6,3.2,0.1));
  const ratio=R.p([[1,4],[1,5],[2,5],[1,3]]),n=N0*ratio[0]/ratio[1],pe=r2(nom*R.s(1.2,vr/nom-0.2,0.05));
  const prime=r2(n*(pe-nom)),lib=lv===1?R.p([0.25,0.5]):R.p([0.25,0.5,1]);
  const vap=r2((N0*vr+n*pe)/(N0+n)),dps=r2(vr-vap);
  const appel=r2(n*nom*lib+prime),nonap=r2(n*nom*(1-lib));
  const ctx=P(`${co} a un capital de ${f(N0,0)} actions de nominal ${fe(nom)}, entièrement libérées. La valeur réelle de l'action est estimée à ${fe(vr)}.`)+
   P(`L'assemblée générale extraordinaire décide une augmentation de capital par apport en numéraire : émission de ${f(n,0)} actions nouvelles (${ratio[0]} nouvelle${ratio[0]>1?'s':''} pour ${ratio[1]} anciennes) au prix de ${fe(pe)}. Les souscripteurs libèrent ${lib===1?'la totalité':'le minimum légal du nominal, soit '+fp(lib,0)+','} et la totalité de la prime.`);
  const q=[Q('Prime d\'émission totale',prime),Q('Montant appelé et versé à la souscription',appel)];
  if(lv>=2)q.push(Q('Valeur théorique de l\'action après augmentation',vap),Q('Valeur théorique du droit préférentiel de souscription',dps));
  let cor=F(`Prime d'émission = ${f(n,0)} × (${fe(pe)} − ${fe(nom)}) = <span class="key">${fe(prime)}</span><br>Appel = ${f(n,0)} × ${fe(nom)} × ${fp(lib,0)} + prime = ${fe(appel)}${nonap?`<br>Capital souscrit non appelé = ${fe(nonap)}`:''}`)+
   J('Souscription',[['4563','Actionnaires – versements reçus sur augmentation de capital',appel,0],...(nonap?[['109','Actionnaires : capital souscrit non appelé',nonap,0]]:[]),...(nonap?[['1011','Capital souscrit – non appelé',0,nonap]]:[]),['1013','Capital souscrit – appelé, versé',0,r2(n*nom*lib)],['1041','Primes d\'émission',0,prime]])+
   J('Versement des fonds',[['512','Banque',appel,0],['4563','Actionnaires – versements reçus',0,appel]])+
   P('Par simplification, l\'appel et le versement sont simultanés. La prime d\'émission doit être intégralement libérée dès la souscription ; le nominal au minimum pour un quart.');
  if(lv>=2)cor+=`<h3>Valeur théorique et DPS</h3>`+F(`Valeur après = (${f(N0,0)} × ${fe(vr)} + ${f(n,0)} × ${fe(pe)}) / ${f(N0+n,0)} = ${fe(vap)}<br>DPS = ${fe(vr)} − ${fe(vap)} = <span class="key">${fe(dps)}</span><br>Vérification : ${ratio[1]} DPS × ${fe(dps)} = ${fe(ratio[1]*dps)} ≈ ${ratio[0]} × (${fe(vap)} − ${fe(pe)}) = ${fe(ratio[0]*(vap-pe))}`)+
   P('Le droit préférentiel de souscription compense la dilution subie par l\'ancien actionnaire qui ne souscrit pas : il cède ses droits et conserve la même richesse.');
  if(lv===3){const part=R.p([100,200,300,500]),pdps=r2(part*dps),acq=Math.floor(part*ratio[0]/ratio[1]);q.push(Q(`Actionnaire de ${part} actions : valeur de ses DPS`,pdps));
    cor+=`<h3>Position d'un actionnaire</h3>`+F(`Avec ${part} actions anciennes, il reçoit ${part} DPS valant ${fe(pdps)} et peut souscrire ${acq} actions nouvelles.<br>Richesse avant : ${part} × ${fe(vr)} = ${fe(part*vr)}<br>Richesse s'il vend ses DPS : ${part} × ${fe(vap)} + ${fe(pdps)} = ${fe(part*vap+pdps)}`)}
  return{t:'Augmentation de capital en numéraire',ctx,todo:['Calculer la prime d\'émission et le montant appelé.','Passer les écritures de souscription et de versement.',...(lv>=2?['Calculer la valeur théorique après augmentation et le DPS.']:[]),...(lv===3?['Analyser la position d\'un actionnaire ancien.']:[])],q,cor,dur:12+5*lv};
}},
/* --- Affectation du résultat --- */
{id:'affect',t:'Affectation du résultat',s:'Réserve légale, dividendes',g(lv,R){
  const co=R.co().replace(/^(SARL|SAS)/,'SA'),na=R.i(4,40)*1000,nom=R.p([10,15,20,50]),cap=na*nom;
  const libP=lv===3?R.p([0.5,0.75]):1,nlib=lv===3?Math.round(na*R.p([0.4,0.5,0.6])):0;
  const rlEx=r2(cap*R.s(0.04,lv===1?0.097:0.095,0.005)),res=R.s(cap*0.12,cap*0.35,100);
  const ran=lv===3?-R.s(1000,cap*0.02,100):R.p([0,R.s(100,3000,10)]);
  const ranD=ran<0?-ran:0,ranC=ran>0?ran:0;
  const rl=r2(Math.min(0.05*(res-ranD),0.1*cap-rlEx)),bd=r2(res-ranD-rl+ranC);
  const tis=R.p([0.04,0.05,0.06]),rf=R.s(100,res*0.1,100);
  const capLib=r2(nlib?nlib*nom*libP+(na-nlib)*nom:cap),is=r2(capLib*tis);
  const reste=r2(bd-is-rf),sd=Math.floor(reste/na*100)/100*1,sup=Math.max(0,Math.floor(reste/na*10)/10);
  const supT=r2(sup*na),ranN=r2(reste-supT);
  const ctx=P(`${co} : capital de ${fe(cap)} divisé en ${f(na,0)} actions de ${fe(nom)}.${nlib?` ${f(nlib,0)} actions émises récemment ne sont libérées qu'à ${fp(libP,0)}.`:' Toutes les actions sont libérées.'} Réserve légale existante : ${fe(rlEx)}.${ran?` Report à nouveau ${ran<0?'débiteur':'créditeur'} : ${fe(Math.abs(ran))}.`:''}`)+
   P(`Bénéfice de l'exercice N : ${fe(res)}. Les statuts prévoient un intérêt statutaire (premier dividende) de ${fp(tis,0)} du capital libéré et non amorti. L'assemblée décide de doter ${fe(rf)} à la réserve facultative, de distribuer un superdividende arrondi aux 10 centimes inférieurs par action et de porter le reliquat en report à nouveau.`);
  const q=[Q('Dotation à la réserve légale',rl),Q('Bénéfice distribuable',bd),Q('Intérêt statutaire total',is),Q('Superdividende par action',sup),Q('Nouveau report à nouveau',ranN)];
  const cor=F(`Réserve légale = 5 % × (${fe(res)}${ranD?' − '+fe(ranD):''}) = ${fe(0.05*(res-ranD))}, plafonnée à 10 % du capital − réserve existante = ${fe(0.1*cap-rlEx)} → <span class="key">${fe(rl)}</span>`)+
   F(`Bénéfice distribuable = résultat ${ranD?'− RAN débiteur ':''}− réserve légale ${ranC?'+ RAN créditeur ':''}= ${fe(bd)}`)+
   F(`Capital libéré = ${nlib?`${f(na-nlib,0)} × ${fe(nom)} + ${f(nlib,0)} × ${fe(nom)} × ${fp(libP,0)} = `:''}${fe(capLib)}<br>Intérêt statutaire = ${fe(capLib)} × ${fp(tis,0)} = ${fe(is)}`)+
   F(`Reste = ${fe(bd)} − ${fe(is)} − ${fe(rf)} = ${fe(reste)}<br>Superdividende = ${fe(reste)} / ${f(na,0)} = ${f(reste/na,4)} € → arrondi : ${fe(sup)} par action, soit ${fe(supT)}<br>Report à nouveau = ${fe(ranN)}`)+
   T(['Affectation','Montant'],[...(ranD?[['Apurement du report à nouveau débiteur',ranD]]:[]),['Réserve légale',rl],['Réserve facultative',rf],['Dividendes (statutaire + superdividende)',r2(is+supT)],['Report à nouveau',ranN],['Total = résultat '+(ranC?'+ RAN créditeur':''),r2(res+ranC)]],{num:[1],tot:[-1]})+
   J('Décision de l\'AG',[['120','Résultat de l\'exercice (bénéfice)',res,0],...(ranC?[['110','Report à nouveau (solde créditeur)',ranC,0]]:[]),...(ranD?[['119','Report à nouveau (solde débiteur)',0,ranD]]:[]),['1061','Réserve légale',0,rl],['1068','Autres réserves',0,rf],['457','Associés – dividendes à payer',0,r2(is+supT)],['110','Report à nouveau (solde créditeur)',0,ranN]])+
   (nlib?P('L\'intérêt statutaire est calculé sur le capital libéré : les actions partiellement libérées reçoivent un premier dividende réduit, mais le superdividende est identique pour toutes les actions.'):'');
  return{t:'Répartition du bénéfice',ctx,todo:['Calculer la dotation à la réserve légale et le bénéfice distribuable.','Établir le tableau de répartition.','Passer l\'écriture d\'affectation.'],q,cor,dur:12+5*lv};
}},
/* --- Contrats à long terme --- */
{id:'clt',t:'Contrats à long terme',s:'Méthode à l\'avancement',g(lv,R){
  const co=R.co(),px=R.s(500000,3000000,50000);
  const perte=lv===3;
  const ct=r2(perte?px*R.s(1.04,1.15,0.01):px*R.s(0.7,0.9,0.01));
  const c1=r2(ct*R.s(0.2,0.45,0.05)),c2=r2(ct*R.s(0.3,0.4,0.05));
  const a1=c1/ct,ca1=r2(px*a1),res1=r2(ca1-c1);
  const a2=(c1+c2)/ct,ca2=r2(px*a2-ca1),res2=r2(px*a2-(c1+c2)-res1);
  const pat=perte?r2((ct-px)*(1-a1)):0;
  const ctx=P(`${co} signe en N un contrat de construction d'un ouvrage pour un prix ferme de ${fe(px)} HT. Le coût total prévisionnel est de ${fe(ct)}. Les coûts engagés sont de ${fe(c1)} en N et ${fe(c2)} en N+1. L'avancement est mesuré par les coûts engagés. L'entreprise applique la méthode préférentielle (à l'avancement).`);
  const q=[Q('Pourcentage d\'avancement fin N',a1*100,'%'),Q('Chiffre d\'affaires N',ca1),Q('Marge (ou perte) à l\'avancement N',res1)];
  if(lv>=2)q.push(Q('Chiffre d\'affaires N+1',ca2));
  if(perte)q.push(Q('Provision pour perte à terminaison fin N',pat));
  let cor=F(`Avancement N = ${fe(c1)} / ${fe(ct)} = ${fp(a1)}<br>CA N = ${fe(px)} × ${fp(a1)} = ${fe(ca1)}<br>Marge N = ${fe(ca1)} − ${fe(c1)} = <span class="key">${fe(res1)}</span>`);
  if(lv>=2)cor+=F(`Avancement cumulé fin N+1 = ${fe(c1+c2)} / ${fe(ct)} = ${fp(a2)}<br>CA cumulé = ${fe(px*a2)} ; CA N+1 = ${fe(px*a2)} − ${fe(ca1)} = ${fe(ca2)}`);
  if(perte)cor+=`<h3>Perte à terminaison</h3>`+F(`Perte totale = ${fe(ct)} − ${fe(px)} = ${fe(ct-px)}<br>Perte déjà constatée à l'avancement : ${fe(-res1)}<br>Provision = ${fe(ct-px)} × (1 − ${fp(a1)}) = <span class="key">${fe(pat)}</span>`)+
    J('31/12/N',[['6815','Dotations aux provisions d\'exploitation',pat,0],['1518','Provisions pour pertes à terminaison',0,pat]])+P('Dès qu\'une perte est probable, elle est constatée en totalité (prudence) : une partie via l\'avancement, le solde via une provision.');
  cor+=J('31/12/N – produit à l\'avancement',[['4181','Clients – factures à établir',ca1,0],['704','Travaux',0,ca1]])+P('Les coûts engagés sont déjà enregistrés dans les charges par nature. En pratique, une partie du CA peut avoir été facturée (situations de travaux) : seul l\'écart entre CA à l\'avancement et facturation est régularisé (4181 ou 487).');
  return{t:'Contrat de construction pluriannuel',ctx,todo:['Calculer le pourcentage d\'avancement et le résultat de N.',...(lv>=2?['Déterminer le chiffre d\'affaires de N+1.']:[]),...(perte?['Constater la perte à terminaison.']:[])],q,cor,dur:12+5*lv};
}},
/* --- Emprunt obligataire --- */
{id:'oblig',t:'Emprunts obligataires',s:'Prime de remboursement, intérêts courus',g(lv,R){
  const co=R.co().replace(/^(SARL|SAS)/,'SA'),nb=R.i(2,20)*1000,vn=R.p([100,500,1000]),pe=r2(vn*R.s(0.95,0.995,0.005)),pr=r2(vn*R.s(1,1.05,0.01)),t=R.p([0.03,0.035,0.04,0.045,0.05]),n=R.p([5,6,8,10]),m=lv>=2?R.i(3,10):1;
  const prime=r2(nb*(pr-pe)),dotA=r2(prime/n),coup=r2(nb*vn*t);
  const ctx=P(`Le ${dt(1,m)} N, ${co} émet ${f(nb,0)} obligations de valeur nominale ${fe(vn)}, au prix d'émission de ${fe(pe)}, remboursables in fine dans ${n} ans au prix de ${fe(pr)}. Taux nominal : ${fp(t,1)}, coupon payable chaque ${dt(1,m)}. La prime de remboursement est amortie linéairement sur la durée de l'emprunt.`);
  const q=[Q('Prime de remboursement totale',prime),Q('Coupon annuel',coup)];
  let cor=F(`Prime = ${f(nb,0)} × (${fe(pr)} − ${fe(pe)}) = ${fe(prime)}<br>L'emprunt est inscrit au passif pour sa valeur de remboursement : ${fe(nb*pr)}<br>Coupon = ${f(nb,0)} × ${fe(vn)} × ${fp(t,1)} = ${fe(coup)}`)+
   J(`${dt(1,m)} N – émission`,[['512','Banque',r2(nb*pe),0],['169','Primes de remboursement des obligations',prime,0],['163','Autres emprunts obligataires',0,r2(nb*pr)]]);
  const prorA=r2(prime/n*(13-m)/12);
  q.push(Q('Dotation aux amortissements des primes en N',m===1?dotA:prorA));
  cor+=F(`Dotation N = ${fe(prime)} / ${n}${m>1?` × ${13-m}/12`:''} = ${fe(m===1?dotA:prorA)}`)+J('31/12/N',[['6861','Dotations aux amortissements des primes de remboursement',m===1?dotA:prorA,0],['169','Primes de remboursement des obligations',0,m===1?dotA:prorA]]);
  if(lv>=2){const ic=r2(coup*(13-m)/12);q.push(Q('Intérêts courus au 31/12/N',ic));cor+=F(`Intérêts courus = ${fe(coup)} × ${13-m}/12 = ${fe(ic)}`)+J('31/12/N',[['6611','Intérêts des emprunts et dettes',ic,0],['1688','Intérêts courus',0,ic]])}
  if(lv===3){const fl=[-nb*pe];for(let k=1;k<=n;k++)fl.push(coup+(k===n?nb*pr:0));const ta=irr(fl);q.push(Q('Taux actuariel (coût pour l\'émetteur, hors frais)',ta*100,'%'));
    cor+=`<h3>Coût actuariel</h3>`+F(`On cherche t tel que ${fe(nb*pe)} = ${fe(coup)} × [1 − (1 + t)<sup>−${n}</sup>] / t + ${fe(nb*pr)} × (1 + t)<sup>−${n}</sup><br>t ≈ <span class="key">${fp(ta)}</span>`)+P('Le taux actuariel dépasse le taux nominal car l\'émission en dessous du pair et le remboursement au-dessus du pair augmentent le coût réel de l\'emprunt.')}
  return{t:'Emprunt obligataire',ctx,todo:['Calculer la prime de remboursement et comptabiliser l\'émission.','Calculer et enregistrer l\'amortissement de la prime en N.',...(lv>=2?['Enregistrer les intérêts courus au 31/12/N.']:[]),...(lv===3?['Déterminer le taux actuariel de l\'emprunt.']:[])],q,cor,dur:12+5*lv};
}}
];
