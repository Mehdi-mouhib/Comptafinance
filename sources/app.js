/* ===== Application : onglets, génération, correction, entraînement ciblé, cas de synthèse ===== */
const UES=[
 {id:'dcg-6',code:'DCG 6',nom:'Finance d\'entreprise',g:DCG6,d:'Diagnostic financier, choix d\'investissement et de financement, valeur et temps.'},
 {id:'dcg-9',code:'DCG 9',nom:'Introduction à la comptabilité',g:DCG9,d:'Opérations courantes et travaux d\'inventaire selon le PCG.'},
 {id:'dcg-10',code:'DCG 10',nom:'Comptabilité approfondie',g:DCG10,d:'Évaluation des actifs et passifs, capitaux propres, opérations spécifiques.'},
 {id:'dscg-2',code:'DSCG 2',nom:'Finance',g:DSCG2,d:'Valeur et risque, évaluation, marchés, gestion des risques, ingénierie financière.'},
 {id:'dscg-4',code:'DSCG 4',nom:'Comptabilité et audit',g:DSCG4,d:'Consolidation, normes IFRS, impôts différés.'},
 {id:'agr',code:'Option B',nom:'Contrôle de gestion, IFRS, audit',g:AGR,d:'Thèmes propres à l\'épreuve d\'agrégation option B : contrôle budgétaire, coûts, contrôle de gestion social, IFRS, audit légal, coût des financements.'}
];
// Cas de synthèse : combinaisons de thèmes autour d'une même entreprise
const CAS=[
 {id:'diag',t:'Diagnostic et décision d\'investissement',p:[['dcg-6','sig'],['dcg-6','bilfct'],['dcg-6','invest'],['dcg-6','levier'],['dcg-6','seuil']],
  ref:['Quelles limites présente le bilan fonctionnel pour juger de la solvabilité de l\'entreprise ?','Le projet d\'investissement est-il cohérent avec la structure financière observée ?','Quels indicateurs extra-financiers compléteraient ce diagnostic ?']},
 {id:'cloture',t:'Travaux de clôture des comptes',p:[['dcg-9','regul'],['dcg-9','douteux'],['dcg-9','amort'],['dcg-9','cession'],['dcg-10','devises']],
  ref:['En quoi ces écritures traduisent-elles le principe d\'indépendance des exercices ?','Quelle est l\'incidence de ces travaux sur le résultat et sur la trésorerie ?','Comment le commissaire aux comptes contrôlerait-il ces estimations ?']},
 {id:'fonds',t:'Financement et capitaux propres',p:[['dcg-10','capital'],['dcg-10','affect'],['dcg-10','oblig'],['dscg-2','medaf'],['dcg-6','levier']],
  ref:['Fonds propres ou dette : quels arguments pour cette entreprise ?','Comment la politique de dividende influence-t-elle la valeur pour l\'actionnaire ?','Que nous apprend la théorie du financement hiérarchique (pecking order) ici ?']},
 {id:'eval',t:'Évaluation et rapprochement d\'entreprises',p:[['dscg-2','gw'],['dscg-2','dcf'],['dscg-2','fusion'],['dscg-2','medaf']],
  ref:['Pourquoi les différentes méthodes d\'évaluation aboutissent-elles à des valeurs différentes ?','Quelles hypothèses fragilisent le plus la valeur obtenue ?','Comment passe-t-on d\'une valeur à un prix dans une négociation ?']},
 {id:'conso',t:'Consolidation d\'un groupe',p:[['dscg-4','perim'],['dscg-4','goodwill'],['dscg-4','marges'],['dscg-4','idiff'],['dscg-4','partage']],
  ref:['Pourquoi les comptes consolidés donnent-ils une image plus fidèle que les comptes individuels ?','Quels jugements du préparateur influencent le plus les comptes consolidés ?','Quelles différences entre les règles françaises (ANC 2020-01) et les IFRS illustre ce cas ?']},
 {id:'risques',t:'Normes internationales et risques',p:[['dscg-4','ifrs16'],['dcg-10','devises'],['dscg-2','change'],['dscg-2','obli'],['dscg-2','options']],
  ref:['Comment l\'entreprise doit-elle arbitrer entre couverture et exposition au risque ?','Quelle incidence IFRS 16 a-t-elle sur les ratios d\'endettement et l\'EBITDA ?','Comment communiquer sur ces risques auprès des investisseurs ?']}
];
const NEUTRE=['SA Arvalis','SA Kerdis','SA Novalia','SA Orméa','SA Valtera','SA Celtis','SA Ligéris','SA Montclair'];
const SECT=['de l\'agroalimentaire','de la distribution spécialisée','de l\'industrie mécanique','des services numériques','du bâtiment','de la cosmétique','de la logistique','de l\'énergie renouvelable'];
const NIV=['Fondamental','Intermédiaire','Avancé'];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const newSeed=()=>String(Math.floor(10000+Math.random()*90000));
const findUE=id=>UES.find(u=>u.id===id);
const findTh=(ue,th)=>findUE(ue).g.find(g=>g.id===th);
// État de la page (sérialisable)
let S={ue:'agregation',th:{},lv:2,seed:'24817',vals:{},checked:false,cor:false,
  ad:null,adScope:'all',sy:{cas:'diag',lv:2,seed:'31570'},ai:null,ep:{lv:3,seed:'52027',t0:null}};
// Progression par thème (ue) et par thème + niveau (lv). Version payante : le serveur fournit
// COMPTE {pseudo, progression} et la garde avec le compte. Sinon : stockage dans ce navigateur.
const KEY='cf-prog-v1',COMPTE=window.COMPTE||null;
let PG={done:{},ue:{},lv:{}};
try{PG=Object.assign(PG,COMPTE?COMPTE.progression:JSON.parse(localStorage.getItem(KEY)||'{}'));PG.lv=PG.lv||{}}catch(e){}
const saveP=remise=>{if(COMPTE)return envoyerP(remise);try{localStorage.setItem(KEY,JSON.stringify(PG))}catch(e){}};
// Envoi au serveur, un à la fois ; en cas de coupure, nouvel essai toutes les 20 secondes
let envoi={cours:false,attente:false,remise:false,minuteur:null};
async function envoyerP(remise){
  if(remise)envoi.remise=true;
  if(envoi.cours){envoi.attente=true;return}
  clearTimeout(envoi.minuteur);envoi.cours=true;envoi.attente=false;const rz=envoi.remise;envoi.remise=false;let ok=false;
  try{
    const corps=JSON.stringify({progression:PG,remise:rz});
    const r=await fetch('/api/progression',{method:'PUT',headers:{'Content-Type':'application/json'},body:corps,keepalive:corps.length<50000});
    if(r.status===401||r.status===402){location.href=r.status===401?'/?motif=session':'/compte.html';return}
    ok=r.ok;
  }catch(e){}
  envoi.cours=false;$('sauve').textContent=ok?'':'Progression non enregistrée : vérifiez votre connexion internet.';
  if(!ok){envoi.remise=envoi.remise||rz;envoi.minuteur=setTimeout(envoyerP,20000)}else if(envoi.attente)envoyerP();
}
let EX=null,CUR=null; // exercice affiché et ses coordonnées
const VIEWS=['agregation','methode','epreuve','cible','synthese','progression'];

/* ---------- Niveau conseillé et priorité (entraînement ciblé) ---------- */
const stLv=(ue,th,lv)=>PG.lv[`${ue}|${th}|${lv}`]||{n:0,ok:0,tot:0};
const rate=s=>s.tot?s.ok/s.tot:null;
// Niveau conseillé : on monte quand le niveau est maîtrisé (2 exercices au moins, 80 % de réponses justes)
function recLv(ue,th){let L=1;while(L<3){const s=stLv(ue,th,L);if(s.n>=2&&rate(s)>=0.8)L++;else break}return L}
function prio(ue,th){const L=recLv(ue,th),s=stLv(ue,th,L),r=rate(s);
  // jamais travaillé : priorité moyenne-haute ; sinon priorité = taux d'erreur lissé
  const w=r===null?0.75:1-(s.ok+1)/(s.tot+2);return{L,w,r,n:s.n}}
function pool(){const us=S.adScope==='all'?UES:[findUE(S.adScope)];const out=[];us.forEach(u=>u.g.forEach(g=>out.push({ue:u.id,th:g.id,...prio(u.id,g.id)})));return out}
function pickAdaptive(){const all=pool(),P=all.length>1?all.filter(p=>!(S.ad&&p.ue===S.ad.ue&&p.th===S.ad.th)):all;
  const W=P.map(p=>p.w**2+0.02),tot=sum(W);let x=Math.random()*tot,k=0;while(k<P.length-1&&(x-=W[k])>0)k++;const p=P[k];
  const why=p.r===null?'Thème jamais travaillé à ce niveau : on commence en '+NIV[p.L-1].toLowerCase()+'.':`${Math.round(p.r*100)} % de réponses justes à ce niveau sur ${p.n} exercice${p.n>1?'s':''}.`;
  S.ad={ue:p.ue,th:p.th,lv:p.L,seed:newSeed(),why}}

/* ---------- En-tête ---------- */
function tabs(){
  const v=S.ue;
  $('tabs').innerHTML=[`<a href="#agregation"${v==='agregation'||v==='epreuve'?' aria-current="page"':''}>Agrégation 2027<small>Parcours et épreuves</small></a>`,`<a href="#methode"${v==='methode'?' aria-current="page"':''}>Méthode<small>Apprendre la comptabilité</small></a>`,...UES.map(u=>`<a href="#${u.id}"${v===u.id?' aria-current="page"':''}>${u.code}<small>${u.nom}</small></a>`),
   `<a href="#cible"${v==='cible'?' aria-current="page"':''}>Entraînement ciblé<small>Selon vos résultats</small></a>`,
   `<a href="#synthese"${v==='synthese'?' aria-current="page"':''}>Cas de synthèse<small>Plusieurs thèmes</small></a>`,
   `<a href="#progression"${v==='progression'?' aria-current="page"':''}>Progression<small>Vos résultats</small></a>`].join('');
}
function stats(){
  let n=0,ok=0,tot=0;for(const u in PG.ue)for(const t in PG.ue[u]){n+=PG.ue[u][t].n;ok+=PG.ue[u][t].ok;tot+=PG.ue[u][t].tot}
  $('st-n').textContent=n;$('st-r').textContent=tot?Math.round(ok/tot*100)+' %':'–';
}
/* ---------- Carte d'exercice commune ---------- */
function card(tags){
  return`<article class="ex">
   <div class="tags">${tags.map((t,i)=>`<span class="tag${i?'':' lv'}">${t}</span>`).join('')}</div>
   <h2>${EX.t}</h2>
   <div class="ctx">${EX.ctx}</div>
   <h3>Travail à faire</h3><ol class="todo${CUR&&CUR.ue==='epreuve'?' plain':''}">${EX.todo.map(t=>`<li>${t}</li>`).join('')}</ol>
   <h3>Vos réponses chiffrées</h3>
   <div class="ans">${EX.q.map((q,i)=>`<label id="l${i}">${q.l}<span class="f"><input id="a${i}" inputmode="decimal" autocomplete="off" value="${esc(S.vals['a'+i]||'')}"><span class="u">${q.u}</span></span><span class="fb" id="fb${i}"></span></label>`).join('')}</div>
   <div class="acts"><button class="btn pri" id="b-chk">Vérifier mes réponses</button><button class="btn" id="b-cor" aria-expanded="${S.cor}">${S.cor?'Masquer':'Afficher'} le corrigé</button><span class="score" id="score" aria-live="polite"></span></div>
   <p class="note">Saisissez les montants sans séparateur ou avec des espaces ; la virgule ou le point sont acceptés. Une petite tolérance d'arrondi est appliquée.</p>
   <div class="cor" id="cor"${S.cor?'':' hidden'}><h3>Corrigé détaillé</h3>${EX.cor}</div>
  </article>`;
}
// Génère un exercice ; co impose le nom de l'entreprise principale (cas de synthèse)
function gen(ue,th,lv,seed,co){const R=rng(`${ue}|${th}|${lv}|${seed}`);if(co){let first=true;const o=R.co;R.co=()=>first?(first=false,co):o()}
  // Le corrigé se termine par la légende des symboles utilisés dans ses formules
  try{const ex=findTh(ue,th).g(lv,R);if(SYM[th]?.x)ex.cor+=legende(SYM[th].x,'Symboles utilisés dans ce corrigé');return ex}catch(e){console.error(e);return{t:'Erreur de génération',ctx:P('Cet exercice n\'a pas pu être généré. Demandez-en un autre.'),todo:[],q:[],cor:'',dur:0}}}
const levelBar=(cur,attr)=>`<div class="seg" role="group" aria-label="Niveau">${NIV.map((n,i)=>`<button data-${attr}="${i+1}" aria-pressed="${cur===i+1}">${n}</button>`).join('')}</div>`;

/* ---------- Vues ---------- */
function render(){
  tabs();stats();
  if(S.ue==='progression')return renderProg();
  if(S.ue==='cible')return renderAd();
  if(S.ue==='synthese')return renderSy();
  if(S.ue==='methode')return renderMeth();
  if(S.ue==='agregation')return renderAgr();
  if(S.ue==='epreuve')return renderEp();
  const u=findUE(S.ue),th=u.g.find(g=>g.id===S.th[u.id])||u.g[0];
  EX=gen(u.id,th.id,S.lv,S.seed);CUR={ue:u.id,th:th.id,lv:S.lv,seed:S.seed};
  $('app').innerHTML=`<div class="grid">
   <aside><h2>${u.code} · thèmes</h2><div class="ths">${u.g.map(g=>{const p=PG.ue[u.id]?.[g.id];return`<button class="th" data-th="${g.id}" aria-pressed="${g.id===th.id}">${g.t}<small>${g.s}${p?` · ${p.n} fait${p.n>1?'s':''}`:''}</small></button>`}).join('')}</div>
   <p class="ue-desc">${u.d}</p></aside>
   <section>
    <div class="bar">${levelBar(S.lv,'lv')}
     <button class="btn pri" id="b-new">Nouvel exercice</button>
     <button class="btn" id="b-mix">Thème au hasard</button>
     <label class="seed">N°<input id="seed" inputmode="numeric" value="${esc(S.seed)}" aria-label="Numéro d'exercice"></label>
    </div>
    ${fiche(th.id,th.t)}
    ${card([NIV[S.lv-1],`${u.code} · ${th.t}`,`environ ${EX.dur} min`,`exercice n° ${S.seed}`])}
   </section></div>`;
  if(S.checked)check(false);
}
function renderAd(){
  if(!S.ad)pickAdaptive();
  const a=S.ad,u=findUE(a.ue),th=findTh(a.ue,a.th);
  EX=gen(a.ue,a.th,a.lv,a.seed);CUR={ue:a.ue,th:a.th,lv:a.lv,seed:a.seed};
  const weak=pool().filter(p=>p.r!==null).sort((x,y)=>y.w-x.w).slice(0,6);
  $('app').innerHTML=`<div class="grid">
   <aside><h2><label for="scope">Champ d'entraînement</label></h2>
    <select id="scope" class="btn" style="width:100%"><option value="all">Toutes les UE</option>${UES.map(x=>`<option value="${x.id}"${S.adScope===x.id?' selected':''}>${x.code} · ${x.nom}</option>`).join('')}</select>
    <h2 style="margin-top:18px">Vos points à retravailler</h2>
    ${weak.length?`<div class="ths">${weak.map(p=>`<div class="th" style="cursor:default">${findTh(p.ue,p.th).t}<small>${findUE(p.ue).code} · niveau conseillé : ${NIV[p.L-1].toLowerCase()} · ${Math.round(p.r*100)} % juste</small></div>`).join('')}</div>`:'<p class="note">Faites quelques exercices : vos thèmes les plus fragiles apparaîtront ici.</p>'}
    <p class="ue-desc">Le site choisit en priorité les thèmes où vous faites le plus d'erreurs. Un niveau est validé après deux exercices réussis à 80 % ou plus : le niveau suivant est alors proposé.</p>
   </aside>
   <section>
    <div class="bar"><button class="btn pri" id="b-adnext">Exercice suivant</button><span class="note">${esc(a.why)}</span></div>
    ${fiche(th.id,th.t)}
    ${card([NIV[a.lv-1]+' (conseillé)',`${u.code} · ${th.t}`,`environ ${EX.dur} min`,`exercice n° ${a.seed}`])}
   </section></div>`;
  if(S.checked)check(false);
}
/* Cas de synthèse : parties générées par le calcul, mise en récit rédigée par Claude puis contrôlée */
const syKey=()=>`${S.sy.cas}|${S.sy.lv}|${S.sy.seed}`;
function buildSy(){
  const c=CAS.find(x=>x.id===S.sy.cas)||CAS[0],R=rng('cas|'+c.id+'|'+S.sy.lv+'|'+S.sy.seed);
  const co=R.p(NEUTRE),sect=R.p(SECT),parts=R.sh(c.p).slice(0,3);
  return{c,co,sect,parts:parts.map(([ue,th],k)=>({ue,th,ex:gen(ue,th,S.sy.lv,S.sy.seed+'-'+k,co)}))};
}
function syEX(B){
  const ai=S.ai&&S.ai.key===syKey()?S.ai:null;
  let ctx=ai?.intro?P(esc(ai.intro)):P(`${esc(B.co)} est une entreprise ${B.sect}. Vous intervenez comme conseiller auprès de la direction financière, qui vous confie le dossier suivant en ${B.parts.length} parties.`);
  const todo=[],q=[];let cor='';
  B.parts.forEach((p,k)=>{const th=findTh(p.ue,p.th),tr=ai?.trans?.[k];
    ctx+=`<h3>Partie ${k+1} · ${th.t}</h3>`+(tr?P(`<em>${esc(tr)}</em>`):'')+p.ex.ctx;
    p.ex.todo.forEach(t=>todo.push(`Partie ${k+1} : ${t}`));
    p.ex.q.forEach(x=>q.push({...x,l:`P${k+1} · ${x.l}`,src:{ue:p.ue,th:p.th,lv:S.sy.lv}}));
    cor+=`<h3>Partie ${k+1} · ${th.t}</h3>`+p.ex.cor});
  const refl=ai?.refl?.length?ai.refl:B.c.ref.map(x=>({q:x,e:[]}));
  todo.push(...refl.map(r=>'Réflexion : '+esc(r.q)));
  cor+=`<h3>Éléments de réponse aux questions de réflexion</h3>`+refl.map(r=>`<p><b>${esc(r.q)}</b></p>`+(r.e?.length?`<ul>${r.e.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:'<p class="note">Question ouverte : appuyez-vous sur les chiffres des parties précédentes et sur les références théoriques du programme. Cliquez sur « Rédiger avec Claude » pour obtenir des éléments de réponse.</p>')).join('');
  return{t:ai?.titre?esc(ai.titre):`${B.c.t} : le cas ${esc(B.co)}`,ctx,todo,q,cor,dur:sum(B.parts.map(p=>p.ex.dur))+15};
}
function renderSy(){
  const B=buildSy();EX=syEX(B);CUR={ue:'synthese',th:B.c.id,lv:S.sy.lv,seed:S.sy.seed,multi:true};
  const ai=S.ai&&S.ai.key===syKey()?S.ai:null;
  $('app').innerHTML=`<div class="grid">
   <aside><h2>Cas de synthèse</h2><div class="ths">${CAS.map(c=>`<button class="th" data-cas="${c.id}" aria-pressed="${c.id===B.c.id}">${c.t}<small>${[...new Set(c.p.map(x=>findUE(x[0]).code))].join(', ')}</small></button>`).join('')}</div>
    <p class="ue-desc">Chaque cas réunit trois exercices autour d'une même entreprise, comme à l'oral de l'option B. Les chiffres et les corrigés sont produits par le calcul. Claude rédige la mise en situation et les questions de réflexion ; tout passage qui contiendrait un chiffre absent des données calculées est écarté.</p></aside>
   <section>
    <div class="bar">${levelBar(S.sy.lv,'sylv')}<button class="btn pri" id="b-synew">Nouveau cas</button><button class="btn" id="b-ai">${ai?'Réécrire avec Claude':'Rédiger avec Claude'}</button><span class="note" id="ai-st" aria-live="polite">${ai?esc(ai.note||''):'Version standard affichée.'}</span></div>
    ${card([NIV[S.sy.lv-1],'Cas de synthèse',`environ ${EX.dur} min`,`cas n° ${S.sy.seed}`])}
   </section></div>`;
  if(S.checked)check(false);
}
/* Contrôle : aucun chiffre rédigé par Claude ne doit sortir des données calculées */
function numbersIn(s){return(String(s).match(/\d[\d\s\u00a0\u202f.,]*\d|\d/g)||[]).map(x=>Number(x.replace(/[\s\u00a0\u202f]/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'))).filter(x=>!isNaN(x))}
function allowedSet(B){const txt=B.parts.map(p=>(p.ex.ctx+p.ex.cor).replace(/<[^>]+>/g,' ')).join(' ');const set=new Set(numbersIn(txt).map(x=>+x.toFixed(2)));
  B.parts.forEach(p=>p.ex.q.forEach(q=>{set.add(+q.v.toFixed(2));set.add(Math.round(q.v));set.add(+q.v.toFixed(1))}));return set}
// petits nombres (numéros de parties, années de programme, normes citées comme IFRS 16 ou IAS 36) tolérés
const STD=new Set([1958,1963,2017,2020,2022,2025,2027,36,37,38,39,9,15,16,12,3,10,13]);
function okText(s,set){return numbersIn(s).every(x=>x<=5||STD.has(x)||set.has(+x.toFixed(2))||set.has(Math.round(x)))}
let ctl=null;
async function askAI(){
  const st=$('ai-st'),btn=$('b-ai');if(!st||!btn)return;
  st.textContent='Connexion à Claude…';
  const sample=await window.claude?.use?.('sample');
  if(!sample){st.textContent='La rédaction par Claude n\'est pas disponible ici : la version standard reste utilisable.';btn.hidden=true;return}
  const B=buildSy(),key=syKey();
  const resume=B.parts.map((p,k)=>`Partie ${k+1} (${findTh(p.ue,p.th).t}) : ${p.ex.t}. Données : ${p.ex.ctx.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,900)} Résultats calculés : ${p.ex.q.map(q=>q.l+' = '+f(q.v,q.d)+' '+q.u).join(' ; ')}`).join('\n');
  const prompt=`Tu prépares un cas de synthèse pour un candidat à l'agrégation d'économie et gestion (option B, comptabilité-finance). Entreprise fictive : ${B.co}, secteur ${B.sect}. Niveau : ${NIV[S.sy.lv-1]}. Thème du cas : ${B.c.t}.
Voici les ${B.parts.length} parties déjà calculées (ne recalcule rien) :
${resume}

Règles strictes : écris en français soutenu ; n'invente AUCUN nombre, montant, taux ou date ; si tu cites un chiffre, il doit figurer tel quel ci-dessus ; ne donne pas les réponses chiffrées dans l'introduction ni dans les transitions.
Réponds uniquement par un objet JSON de la forme :
{"titre":"titre court du cas","intro":"mise en situation de 3 à 5 phrases","transitions":["une phrase qui introduit la partie 1","... partie 2","... partie 3"],"reflexion":[{"question":"question d'analyse reliant plusieurs parties","elements":["élément de réponse","..."]}]}
Donne 3 questions de réflexion, chacune avec 3 à 5 éléments de réponse qui s'appuient sur les résultats calculés et sur les notions du programme (auteurs, normes, principes comptables).`;
  btn.disabled=true;st.textContent='Claude rédige le cas (cela peut prendre une minute)…';ctl=new AbortController();
  try{
    const r=await sample.json(prompt,{signal:ctl.signal,cache:false});
    const set=allowedSet(B);let rej=0;const keep=s=>{if(typeof s!=='string'||!s.trim())return null;if(okText(s,set))return s.trim();rej++;return null};
    const out={key,titre:keep(r?.titre),intro:keep(r?.intro),trans:(Array.isArray(r?.transitions)?r.transitions:[]).slice(0,B.parts.length).map(keep),
      refl:(Array.isArray(r?.reflexion)?r.reflexion:[]).slice(0,4).map(x=>({q:keep(x?.question),e:(Array.isArray(x?.elements)?x.elements:[]).map(keep).filter(Boolean)})).filter(x=>x.q)};
    out.note=rej?`Rédigé par Claude. ${rej} passage${rej>1?'s':''} écarté${rej>1?'s':''} car il contenait un chiffre absent des calculs.`:'Rédigé par Claude ; aucun chiffre non vérifié détecté.';
    if(syKey()!==key||S.ue!=='synthese')return;
    S.ai=out;render();snap();
  }catch(e){if(syKey()!==key||!$('ai-st'))return;btn.disabled=false;
    const c=e?.code;
    st.textContent=c==='cancelled'?'Rédaction annulée.':c==='not_granted'||c==='sampling_disabled'?'Accès à Claude refusé : la version standard reste utilisable.':c==='rate_limited'?'Trop de demandes pour le moment, réessayez plus tard.':'La rédaction a échoué ; la version standard reste affichée. Vous pouvez réessayer.';
    if(c==='not_granted'||c==='sampling_disabled')btn.hidden=true}
}

/* ---------- Agrégation 2027 : parcours et épreuve blanche ---------- */
const coursHTML=i=>{const c=COURS[i];return`<details class="qc"><summary>${c.q}</summary><ul>${c.e.map(e=>`<li>${e}</li>`).join('')}</ul></details>`};
const thMast=(ue,th)=>(recLv(ue,th)-1)/2+(PG.ue[ue]?.[th]?0.1:0);
function renderAgr(){
  const steps=PARCOURS.map((st,k)=>{const m=st.th.length?Math.min(1,sum(st.th.map(([u,t])=>Math.min(1,thMast(u,t))))/st.th.length):0;
    return`<li class="step"><div class="sh"><span class="sn">${k+1}</span><div><h3>${st.t}</h3><p class="note">${st.p}</p></div>${st.final?'':`<span class="pc">${Math.round(m*100)} %</span>`}</div>
     ${st.final?`<p>Un sujet complet en trois dossiers (finance, comptabilité et audit, contrôle de gestion), avec chronomètre de 5 heures, questions de calcul corrigées automatiquement et questions de cours.</p><a class="btn pri" href="#epreuve">Commencer une épreuve blanche</a>`:
     `<div class="ptrack"><i style="width:${Math.round(m*100)}%"></i></div>
     <div class="gos">${st.th.map(([u,t])=>{const L=recLv(u,t);return`<button class="btn go" data-go="${u}|${t}">${findTh(u,t).t}<small>${findUE(u).code} · ${NIV[L-1].toLowerCase()}</small></button>`}).join('')}</div>
     ${st.c.length?`<p class="note" style="margin:10px 0 4px">Questions de cours à préparer :</p>${st.c.map(coursHTML).join('')}`:''}`}</li>`}).join('');
  $('app').innerHTML=`<article class="ex agr">
   <h2>Préparer l'épreuve d'option B</h2>
   <p>La troisième épreuve d'admissibilité, option B « finance et contrôle », est une étude de cas de 5 heures. Les sujets de 2022 à 2025 suivent tous la même architecture : une entreprise, trois dossiers (finance, comptabilité financière et audit, contrôle de gestion), des annexes chiffrées, et des questions qui mêlent calculs, écritures, définitions et courtes notes de synthèse. Le même programme sert à l'épreuve orale de cas pratique.</p>
   <div class="scroll"><table><thead><tr><th>Session</th><th>Secteur</th><th>Finance</th><th>Comptabilité et audit</th><th>Contrôle de gestion</th></tr></thead><tbody>${SESSIONS.map(r=>`<tr>${r.map((c,i)=>`<td>${i?c:'<b>'+c+'</b>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
   <h2 style="margin-top:28px">Parcours en ${PARCOURS.length} étapes</h2>
   <p class="note">Chaque étape renvoie aux exercices du site au niveau conseillé selon vos résultats. Une étape est complète quand ses thèmes sont maîtrisés aux niveaux fondamental et intermédiaire (deux exercices à 80 % ou plus à chaque niveau).</p>
   <ol class="steps">${steps}</ol>
  </article>`;
}
const EP_POOL={F:[['dcg-6','sig'],['dcg-6','bilfct'],['dcg-6','invest'],['dcg-6','levier'],['dscg-2','dcf'],['dscg-2','gw'],['dscg-2','medaf'],['dscg-2','change'],['agr','coutfin']],
 C:[['dcg-10','capital'],['dcg-10','oblig'],['dscg-4','perim'],['dscg-4','goodwill'],['dscg-4','marges'],['dscg-4','idiff'],['dscg-4','ifrs16'],['dscg-4','partage'],['agr','ias36'],['agr','ias37'],['agr','dpsren'],['agr','audit'],['dscg-2','fusion']],
 G:[['agr','ecartca'],['agr','ecartcout'],['agr','masse'],['agr','abc'],['agr','extern'],['dcg-6','seuil']]};
const EP_NOM={F:'Finance',C:'Comptabilité financière et audit',G:'Contrôle de gestion'};
function buildEp(){const R=rng('ep|'+S.ep.lv+'|'+S.ep.seed),co=R.p(NEUTRE),sect=R.p(SECT);
  const ord=R.sh(['F','C','G']);
  return{co,sect,dos:ord.map((d,k)=>({d,parts:R.sh(EP_POOL[d]).slice(0,2).map(([ue,th],j)=>({ue,th,ex:gen(ue,th,S.ep.lv,S.ep.seed+'-'+k+j,co)})),cours:R.sh(COURS.map((c,i)=>i).filter(i=>COURS[i].d===d)).slice(0,2)}))}}
let tick=null;
function renderEp(){
  const B=buildEp();let ctx=P(`${esc(B.co)} est une entreprise ${B.sect}. Vous intervenez pour sa direction financière. Le sujet comporte trois dossiers indépendants ; les données de chaque partie lui sont propres.`),todo=[],q=[],cor='';
  B.dos.forEach((D,k)=>{ctx+=`<h3 class="dos">Dossier ${k+1} – ${EP_NOM[D.d]}</h3>`;cor+=`<h3 class="dos">Dossier ${k+1} – ${EP_NOM[D.d]}</h3>`;
    D.parts.forEach((p,j)=>{const th=findTh(p.ue,p.th);ctx+=`<h3>Partie ${j+1} · ${th.t}</h3>`+p.ex.ctx;
      p.ex.todo.forEach((t,i)=>todo.push(`${k+1}.${j+1}.${i+1} ${t}`));
      p.ex.q.forEach(x=>q.push({...x,l:`D${k+1}.P${j+1} · ${x.l}`,src:{ue:p.ue,th:p.th,lv:S.ep.lv}}));
      cor+=`<h3>Partie ${j+1} · ${th.t}</h3>`+p.ex.cor});
    D.cours.forEach((i,m)=>todo.push(`${k+1}.${D.parts.length+1}.${m+1} ${COURS[i].q}`));
    cor+=`<h3>Questions de cours</h3>`+D.cours.map(coursHTML).join('')});
  EX={t:`Épreuve blanche : le cas ${esc(B.co)}`,ctx,todo,q,cor,dur:300};CUR={ue:'epreuve',th:'ep',lv:S.ep.lv,seed:S.ep.seed,multi:true};
  $('app').innerHTML=`<div class="bar">${levelBar(S.ep.lv,'eplv')}<button class="btn pri" id="b-epnew">Nouveau sujet</button><button class="btn" id="b-chrono">${S.ep.t0?'Arrêter le chronomètre':'Lancer le chronomètre (5 h)'}</button><span class="chrono" id="chrono" aria-live="off"></span><a class="btn" href="#agregation">Retour au parcours</a></div>
   ${card(['Épreuve blanche',NIV[S.ep.lv-1],'5 heures','sujet n° '+S.ep.seed])}`;
  clock();if(S.checked)check(false);
}
function clock(){clearInterval(tick);const el=$('chrono');if(!el)return;const up=()=>{if(!S.ep.t0){el.textContent='';return}const r=Math.max(0,5*3600e3-(Date.now()-S.ep.t0)),h=Math.floor(r/3600e3),m=Math.floor(r%3600e3/60e3),s=Math.floor(r%60e3/1e3);el.textContent=r?`Temps restant ${h} h ${String(m).padStart(2,'0')} min ${String(s).padStart(2,'0')} s`:'Temps écoulé'};up();if(S.ep.t0)tick=setInterval(up,1000)}
/* ---------- Vérification et enregistrement ---------- */
const num=s=>{s=String(s).replace(/[\s\u00a0\u202f€%]/g,'').replace(',','.');return s===''?NaN:Number(s)};
const tol=q=>q.u==='€'?Math.max(1,Math.abs(q.v)*0.002):q.u==='%'?Math.max(0.05,Math.abs(q.v)*0.002):Math.max(10**-q.d*0.6,Math.abs(q.v)*0.003);
function addStat(ue,th,lv,ok,tot){
  const u=PG.ue[ue]||(PG.ue[ue]={}),t=u[th]||(u[th]={n:0,ok:0,tot:0});t.n++;t.ok+=ok;t.tot+=tot;
  const k=`${ue}|${th}|${lv}`,l=PG.lv[k]||(PG.lv[k]={n:0,ok:0,tot:0});l.n++;l.ok+=ok;l.tot+=tot}
function check(record){
  let ok=0;const by={};
  EX.q.forEach((q,i)=>{const x=num($('a'+i).value),l=$('l'+i),good=!isNaN(x)&&Math.abs(x-q.v)<=tol(q);
    l.className=isNaN(x)?'':good?'ok':'ko';
    $('fb'+i).textContent=isNaN(x)?(S.cor?'Réponse : '+f(q.v,q.d)+' '+q.u:''):good?'Juste':(S.cor?'Réponse : '+f(q.v,q.d)+' '+q.u:'À revoir');
    if(good)ok++;const s=q.src||CUR,k=s.ue+'|'+s.th;(by[k]||(by[k]={ue:s.ue,th:s.th,lv:s.lv,ok:0,tot:0})).tot++;if(good)by[k].ok++});
  $('score').textContent=`${ok} / ${EX.q.length} réponses justes`;
  if(record){const key=`${CUR.ue}|${CUR.th}|${CUR.lv}|${CUR.seed}`;
    if(!PG.done[key]){PG.done[key]=1;Object.values(by).forEach(b=>addStat(b.ue,b.th,b.lv,b.ok,b.tot));saveP();stats();
      if(!CUR.multi&&UES.some(u=>u.id===S.ue)){const t=PG.ue[CUR.ue][CUR.th],b=document.querySelector(`.th[data-th="${CUR.th}"] small`);if(b)b.textContent=`${findTh(CUR.ue,CUR.th).s} · ${t.n} fait${t.n>1?'s':''}`}}}
}
function renderProg(){
  const rows=UES.map(u=>{let n=0,ok=0,tot=0;const th=PG.ue[u.id]||{};for(const t in th){n+=th[t].n;ok+=th[t].ok;tot+=th[t].tot}const pc=tot?ok/tot:0;
    return`<div class="prow"><div><b>${u.code}</b><br><span class="note">${n} exercice${n>1?'s':''}</span></div><div class="ptrack" title="Réponses justes"><i style="width:${Math.round(pc*100)}%"></i></div><div class="n"><b>${tot?Math.round(pc*100)+' %':'–'}</b></div></div>`+
     u.g.map(g=>{const p=th[g.id];if(!p)return'';const q=p.tot?p.ok/p.tot:0;return`<div class="prow"><div class="note">${g.t} · niveau conseillé : ${NIV[recLv(u.id,g.id)-1].toLowerCase()}</div><div class="ptrack"><i style="width:${Math.round(q*100)}%"></i></div><div class="note">${p.n} · ${Math.round(q*100)} %</div></div>`}).join('')}).join('');
  $('app').innerHTML=`<article class="ex"><h2>Votre progression</h2><p class="note">Part des réponses chiffrées justes lors de la première vérification de chaque exercice (les cas de synthèse comptent pour chacun de leurs thèmes). ${COMPTE?'Elles sont enregistrées avec votre compte et vous suivent d\'un appareil à l\'autre.':'Les données restent dans ce navigateur.'}</p><div class="prog">${rows}</div><p style="margin-top:22px"><button class="btn" id="b-reset">Remettre la progression à zéro</button></p></article>`;
}
/* ---------- Navigation et événements ---------- */
function snap(){window.claude?.hot?.snapshot?.(()=>S)}
const clearAns=()=>{S.vals={};S.checked=false;S.cor=false};
function go(){const h=location.hash.slice(1);if(VIEWS.includes(h)||UES.some(u=>u.id===h)){if(S.ue!==h){S.ue=h;clearAns()}}render();snap()}
function fresh(){S.seed=newSeed();clearAns();render();snap();document.querySelector('.ex')?.scrollIntoView({block:'nearest'})}
function bind(){
  // Mémorise si la fiche de cours est ouverte, pour la garder ouverte d'un exercice à l'autre
  document.addEventListener('toggle',e=>{if(e.target.id==='fiche'){S.fo=e.target.open;snap()}},true);
  document.addEventListener('click',e=>{
    const t=e.target.closest('button');if(!t)return;
    if(t.dataset.th){S.th[S.ue]=t.dataset.th;fresh()}
    else if(t.dataset.lv){S.lv=+t.dataset.lv;clearAns();render();snap()}
    else if(t.dataset.cas){ctl?.abort();S.sy.cas=t.dataset.cas;S.sy.seed=newSeed();clearAns();render();snap()}
    else if(t.dataset.sylv){ctl?.abort();S.sy.lv=+t.dataset.sylv;clearAns();render();snap()}
    else if(t.dataset.go){const[u,th]=t.dataset.go.split('|');S.th[u]=th;S.lv=recLv(u,th);S.seed=newSeed();clearAns();S.ue=u;location.hash=u;render();snap();scrollTo(0,0)}
    else if(t.dataset.eplv){S.ep.lv=+t.dataset.eplv;clearAns();render();snap()}
    else if(t.id==='b-epnew'){S.ep.seed=newSeed();S.ep.t0=null;clearAns();render();snap()}
    else if(t.id==='b-chrono'){S.ep.t0=S.ep.t0?null:Date.now();t.textContent=S.ep.t0?'Arrêter le chronomètre':'Lancer le chronomètre (5 h)';clock();snap()}
    else if(t.id==='m-chk')checkDrill();
    else if(t.id==='m-next'){newDrill();renderMeth();$('m-op')?.focus()}
    else if(t.id==='b-new')fresh();
    else if(t.id==='b-synew'){ctl?.abort();S.sy.seed=newSeed();clearAns();render();snap();askAI()}
    else if(t.id==='b-ai')askAI();
    else if(t.id==='b-adnext'){pickAdaptive();clearAns();render();snap();document.querySelector('.ex')?.scrollIntoView({block:'nearest'})}
    else if(t.id==='b-mix'){const u=findUE(S.ue);S.th[u.id]=u.g[Math.floor(Math.random()*u.g.length)].id;S.lv=1+Math.floor(Math.random()*3);fresh()}
    else if(t.id==='b-chk'){S.checked=true;check(true);snap()}
    else if(t.id==='b-cor'){S.cor=!S.cor;$('cor').hidden=!S.cor;t.textContent=(S.cor?'Masquer':'Afficher')+' le corrigé';t.setAttribute('aria-expanded',S.cor);if(S.checked)check(false);if(S.cor)$('cor').scrollIntoView({block:'start'});snap()}
    else if(t.id==='b-reset'){PG={done:{},ue:{},lv:{}};saveP(true);render()}
  });
  document.addEventListener('input',e=>{if(/^a\d+$/.test(e.target.id)){S.vals[e.target.id]=e.target.value;snap()}});
  document.addEventListener('change',e=>{
    if(e.target.id==='seed'){const v=e.target.value.replace(/\D/g,'');if(v){S.seed=v;clearAns();render();snap()}}
    if(e.target.id==='scope'){S.adScope=e.target.value;pickAdaptive();clearAns();render();snap()}});
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&/^a\d+$/.test(e.target.id)){S.checked=true;check(true);snap()}});
  addEventListener('hashchange',go);
}
function start(d){
  if(d&&d.ue)S=Object.assign(S,d);
  try{if(!location.hash)history.replaceState(null,'','#'+S.ue)}catch(e){}
  bind();go();
}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
