/* =========================================================
   Tuteur IA : panneau d'aide qui s'appuie sur Claude (capacité « sample »).
   - Visible uniquement quand Claude est disponible (sur claude.ai) ;
     ailleurs (Netlify, GitHub) le bouton reste caché.
   - Connaît l'exercice affiché, les réponses saisies, le corrigé et la fiche du thème.
   - Trois raccourcis : expliquer le corrigé, analyser mes erreurs, corriger une rédaction.
   ========================================================= */
let TUT={sample:null,open:false,msgs:[],busy:false,ctl:null};

// Texte brut à partir du HTML des exercices (pour l'envoyer à Claude)
const brut=h=>String(h||'').replace(/<sub>(.*?)<\/sub>/g,'_$1').replace(/<sup>(.*?)<\/sup>/g,'^$1').replace(/<\/(p|li|tr|h3|div|caption)>/g,'\n').replace(/<(td|th)[^>]*>/g,' | ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim();

// Un texte trop long est coupé, et le tuteur en est averti
const couper=(t,n)=>t.length>n?t.slice(0,n)+'\n[suite coupée : dis à l\'étudiant que tu ne vois pas la fin de ce texte si elle est utile]':t;

// Contexte envoyé à chaque question : exercice affiché, réponses de l'étudiant, corrigé, fiche
function tutContexte(){
  if(!EX||!CUR||['agregation','methode','progression'].includes(S.ue))return 'Aucun exercice n\'est affiché pour le moment.';
  const th=CUR.th&&typeof FICHE!=='undefined'?FICHE[CUR.th]:null;
  const rep=EX.q.map((q,i)=>`- ${brut(q.l)} : réponse de l'étudiant = ${S.vals['a'+i]?S.vals['a'+i]:'(vide)'} ; valeur attendue = ${f(q.v,q.d)} ${q.u}`).join('\n');
  return `EXERCICE AFFICHÉ : ${brut(EX.t)} (niveau ${NIV[(CUR.lv||1)-1]})
ÉNONCÉ :
${couper(brut(EX.ctx),COMPTE?6000:3500)}
TRAVAIL À FAIRE : ${(EX.todo||[]).map(brut).join(' / ')}
RÉPONSES CHIFFRÉES :
${rep}
CORRIGÉ OFFICIEL DU SITE (fiable, calculé par programme) :
${couper(brut(EX.cor),COMPTE?8000:6000)}
${th?`FICHE DE COURS DU THÈME : ${th.e}`:''}`;
}
const TUT_REGLES=`Tu es le tuteur d'un site d'entraînement en comptabilité et finance (DCG, DSCG, agrégation d'économie et gestion option B, session 2027). Tu t'adresses à un étudiant francophone.
Règles :
- Réponds en français clair, en phrases complètes, sans jargon inutile ; définis chaque sigle ou symbole la première fois.
- Référentiel : PCG en vigueur depuis 2025 (règlement ANC 2022-06 : cessions en 757/657), TVA 20 %, IS 25 %, normes IFRS pour le DSCG 4.
- Quand un exercice est affiché, appuie-toi sur son corrigé officiel : ne contredis jamais ses chiffres. Si l'étudiant s'est trompé, montre précisément à quelle étape et pourquoi.
- Pas de chiffre inventé : n'utilise que les données de l'énoncé et du corrigé, ou des calculs que tu détailles.
- Sois pédagogue : méthode, raisonnement, puis résultat. Réponse de 250 mots au plus, sauf si on te demande un développement.
- Mise en forme autorisée : paragraphes, listes à tirets, **gras**. Pas de tableau ni de titre.`;

const TUT_RACC={
 cor:'Explique-moi le corrigé de cet exercice étape par étape, en insistant sur la logique de chaque calcul et de chaque écriture.',
 err:'Compare mes réponses aux valeurs attendues. Pour chaque réponse fausse ou vide, explique l\'erreur probable et la bonne méthode. Si tout est juste, propose-moi une question pour aller plus loin.',
 red:null
};

// Affichage sûr : on échappe tout, puis on rétablit seulement le gras, les listes et les paragraphes
function tutFormat(t){
  const lignes=esc(t).split('\n');let h='',ul=false;
  for(const l of lignes){const m=l.match(/^\s*[-•*]\s+(.*)/);
    if(m){if(!ul){h+='<ul>';ul=true}h+=`<li>${m[1]}</li>`}else{if(ul){h+='</ul>';ul=false}if(l.trim())h+=`<p>${l}</p>`}}
  if(ul)h+='</ul>';
  return h.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
}
function tutRender(){
  const box=$('tut-msgs');if(!box)return;
  box.innerHTML=TUT.msgs.length?TUT.msgs.map(m=>`<div class="tm ${m.role==='user'?'tu':'ta'}">${m.role==='user'?`<p>${esc(m.show||m.content)}</p>`:tutFormat(m.content||'…')}</div>`).join(''):
   `<p class="note">Posez une question de cours, ou utilisez un raccourci : le tuteur connaît l'exercice affiché, vos réponses et le corrigé.</p>`;
  box.scrollTop=box.scrollHeight;
}
/* Version payante : la question passe par le serveur du site (/api/tuteur), qui vérifie
   l'abonnement, compte les questions et interroge Claude. La réponse arrive ligne par ligne. */
async function tutServeur(historique,question,{signal,onText}){
  const err=(texte,recu)=>Object.assign(new Error(texte),{message:texte,serveur:true,text:recu||''});
  let r;
  try{r=await fetch('/api/tuteur',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,contexte:couper(tutContexte(),17000),historique}),signal})}
  catch(e){if(signal.aborted)throw{code:'cancelled'};throw err('Connexion impossible. Vérifiez votre accès à internet.')}
  if(r.status===401){location.href='/?motif=session';throw{code:'cancelled'}}
  if(!r.ok){const d=await r.json().catch(()=>({}));if(d.reste!==undefined)tutReste(d.reste);throw err(d.erreur||'La réponse a échoué. Réessayez dans un instant.')}
  const lec=r.body.getReader(),dec=new TextDecoder();let tampon='',texte='';
  try{
    for(;;){
      const{done,value}=await lec.read();if(done)break;
      tampon+=dec.decode(value,{stream:true});const lignes=tampon.split('\n');tampon=lignes.pop();
      for(const l of lignes){const d=JSON.parse(l);
        if(d.t){texte+=d.t;onText({text:texte})}
        else{if(d.reste!==undefined)tutReste(d.reste);if(d.erreur)throw err(d.erreur,texte);if(d.fin)return{text:texte,truncated:d.tronque}}}
    }
  }catch(e){if(e.serveur)throw e;if(signal.aborted)throw{code:'cancelled',text:texte};throw err('La connexion a été coupée pendant la réponse.',texte)}
  throw err('La connexion a été coupée pendant la réponse.',texte);
}
function tutReste(n){COMPTE.tuteur.reste=n;$('tut-n').textContent=`Il vous reste ${n} question${n>1?'s':''} sur ${COMPTE.tuteur.quota} ce mois-ci. Réponses rédigées par une IA (Claude), à vérifier avec le corrigé. Votre question et l'exercice affiché sont transmis à Anthropic : n'indiquez pas de données personnelles.`}

async function tutAsk(question,show){
  if(TUT.busy||!TUT.sample||!question.trim())return;
  TUT.msgs.push({role:'user',content:question,show});TUT.msgs.push({role:'assistant',content:''});
  TUT.busy=true;tutRender();$('tut-st').textContent='Le tuteur réfléchit…';$('tut-send').disabled=true;
  // Claude ne garde pas de mémoire : on renvoie les règles, le contexte du moment et l'historique
  const hist=TUT.msgs.slice(0,-1).slice(-9).map((m,k,a)=>({role:m.role,content:k===a.length-1?`${TUT_REGLES}\n\n${tutContexte()}\n\nQUESTION DE L'ÉTUDIANT :\n${m.content}`:m.content}));
  while(hist.length&&hist[0].role!=='user')hist.shift();
  const out=TUT.msgs[TUT.msgs.length-1];TUT.ctl=new AbortController();
  try{
    const opt={cache:false,signal:TUT.ctl.signal,onText:({text})=>{out.content=text;tutRender()}};
    // Les règles du tuteur payant sont sur le serveur : on n'envoie que l'historique et la question
    const r=COMPTE?await tutServeur(TUT.msgs.slice(0,-2).slice(-8).map(m=>({role:m.role,content:m.content})),question,opt):await TUT.sample(hist,opt);
    out.content=r.text+(r.truncated?'\n(réponse tronquée)':'');$('tut-st').textContent='';
  }catch(e){
    const c=e?.code;out.content=e?.text||'';
    if(c==='not_granted'||c==='sampling_disabled'){$('tut-st').textContent='Accès à Claude refusé : le tuteur est désactivé.';$('tut-btn').hidden=true}
    else if(e?.serveur)$('tut-st').textContent=e.message;
    else $('tut-st').textContent=c==='rate_limited'?'Trop de demandes pour le moment : réessayez dans quelques minutes.':c==='cancelled'?'Réponse interrompue.':'La réponse a échoué ; vous pouvez reformuler.';
    if(!out.content)TUT.msgs.splice(-2,2);
  }
  TUT.busy=false;$('tut-send').disabled=false;tutRender();
}
function tutToggle(force){
  TUT.open=force??!TUT.open;$('tut').hidden=!TUT.open;$('tut-btn').setAttribute('aria-expanded',TUT.open);
  if(TUT.open){tutRender();$('tut-q').focus()}else $('tut-btn').focus();
}
// Construction du panneau et des événements
async function tutInit(){
  document.body.insertAdjacentHTML('beforeend',`<button class="tut-btn" id="tut-btn" hidden aria-expanded="false" aria-controls="tut">Tuteur IA</button>
  <aside class="tut" id="tut" hidden aria-label="Tuteur IA">
   <div class="tut-h"><h2>Tuteur IA</h2><button class="btn" id="tut-clear">Effacer</button><button class="btn" id="tut-x" aria-label="Fermer le tuteur">✕</button></div>
   <div class="tut-r"><button class="btn" data-tut="cor">Expliquer le corrigé</button><button class="btn" data-tut="err">Analyser mes erreurs</button><button class="btn" data-tut="red">Corriger une rédaction</button></div>
   <div class="tut-m" id="tut-msgs" aria-live="polite"></div>
   <p class="note" id="tut-st" aria-live="polite"></p>
   <form class="tut-f" id="tut-f"><label class="sr" for="tut-q">Votre question</label><textarea id="tut-q" rows="3" placeholder="Votre question, ou votre rédaction à corriger…"></textarea><button class="btn pri" id="tut-send">Envoyer</button></form>
   <p class="tut-n" id="tut-n">Réponses rédigées par Claude, à vérifier avec le corrigé et vos cours.</p>
  </aside>`);
  $('tut-btn').onclick=()=>tutToggle();$('tut-x').onclick=()=>tutToggle(false);
  $('tut-clear').onclick=()=>{TUT.ctl?.abort();TUT.msgs=[];$('tut-st').textContent='';tutRender()};
  $('tut-f').onsubmit=e=>{e.preventDefault();const q=$('tut-q');const v=q.value;
    if(q.dataset.mode==='red'){q.dataset.mode='';tutAsk(`Corrige ma rédaction comme un correcteur de concours : exactitude des notions et des chiffres, structure, vocabulaire. Donne une note indicative sur 20, les points forts, les erreurs, puis une version améliorée courte.\n\nMA RÉDACTION :\n${v}`,`Correction de ma rédaction :\n${v}`)}
    else tutAsk(v);q.value='';q.placeholder='Votre question, ou votre rédaction à corriger…'};
  $('tut-q').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))$('tut-f').requestSubmit()};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&TUT.open)tutToggle(false)});
  document.querySelector('.tut-r').onclick=e=>{const k=e.target.dataset?.tut;if(!k)return;
    if(k==='red'){const q=$('tut-q');q.dataset.mode='red';q.placeholder='Collez ici votre rédaction (réponse à une question de réflexion, commentaire…), puis Envoyer.';q.focus();return}
    tutAsk(TUT_RACC[k],k==='cor'?'Explique-moi le corrigé.':'Analyse mes erreurs.')};
  // Le bouton n'apparaît que si Claude est disponible dans cette page
  if(COMPTE){TUT.sample=COMPTE.tuteur;if(TUT.sample)tutReste(TUT.sample.reste)}
  else TUT.sample=await window.claude?.use?.('sample');
  if(TUT.sample)$('tut-btn').hidden=false;
}
tutInit();
