/* ===== Outils communs : hasard reproductible, formats français, tableaux ===== */
// Générateur pseudo-aléatoire reproductible (même numéro = même exercice)
function rng(seedStr){
  let h=1779033703^seedStr.length;
  for(let i=0;i<seedStr.length;i++){h=Math.imul(h^seedStr.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  let a=h>>>0;
  const r=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const R={
    r,
    i:(a,b)=>a+Math.floor(r()*(b-a+1)),                 // entier entre a et b
    s:(a,b,st)=>{const n=Math.round((b-a)/st);return +(a+st*Math.floor(r()*(n+1))).toFixed(6)}, // pas régulier
    p:arr=>arr[Math.floor(r()*arr.length)],             // un élément au hasard
    sh:arr=>{const c=arr.slice();for(let i=c.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[c[i],c[j]]=[c[j],c[i]]}return c},
    co:()=>R.p(SOC),                                    // nom de société
    m:()=>R.i(1,12)
  };
  return R;
}
const SOC=["SAS Atelier Morel","SARL Brasserie du Port","SA Verdier Industrie","SAS Lumen Optique","SARL Cévennes Bois","SA Nordis Logistique","SAS Kerlann Nautique","SARL Pâtisserie Delorme","SA Altis Médical","SAS Vignobles Arnaud","SARL Imprimerie Castel","SAS Solenne Cosmétiques","SA Ferrand Mécanique","SAS Bleu Littoral","SARL Garage Pereira","SAS Orion Numérique","SA Tissages du Nord","SAS Granit Construction","SARL Herboristerie Lune","SAS Valmont Énergie"];
const MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const r2=x=>Math.round((x+Number.EPSILON)*100)/100;
const r0=x=>Math.round(x);
const NF={};
function nf(d){return NF[d]||(NF[d]=new Intl.NumberFormat('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d}))}
const f=(x,d=2)=>nf(Math.abs(x)<1e-9?0:d).format(Math.abs(x)<1e-9?0:x).replace(/\u202f/g,'\u00a0'); // nombre
const fe=(x,d=2)=>f(x,Number.isInteger(r2(x))&&d===2?0:d)+'\u00a0€';  // montant
const fp=(x,d=2)=>f(x*100,d)+'\u00a0%';                              // taux (x = 0,05 -> 5 %)
const dt=(j,m)=>(j===1?'1er':j)+' '+MOIS[m-1];                      // date en lettres
// Tableau simple : en-têtes, lignes ; num = index des colonnes chiffrées ; tot = index des lignes de total
function T(h,rows,o={}){
  const num=o.num||[],tot=o.tot||[];
  return `<div class="scroll"><table${o.cls?` class="${o.cls}"`:''}><thead><tr>${h.map((x,i)=>`<th${num.includes(i)?' class="n"':''}>${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r,k)=>`<tr${tot.includes(k)||tot.includes(k-rows.length)?' class="tot"':''}>${r.map((c,i)=>`<td${num.includes(i)?' class="n"':''}>${typeof c==='number'?f(c,o.d??2):c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
// Écriture au journal : lignes [compte, intitulé, débit, crédit]
function J(cap,lines){
  return `<div class="scroll"><table class="jr"><caption>${cap}</caption><thead><tr><th>Compte</th><th>Intitulé</th><th class="n">Débit</th><th class="n">Crédit</th></tr></thead><tbody>${lines.map(l=>`<tr><td>${l[0]}</td><td${l[3]?' class="c"':''}>${l[1]}</td><td class="n">${l[2]?f(l[2]):''}</td><td class="n">${l[3]?f(l[3]):''}</td></tr>`).join('')}</tbody></table></div>`;
}
const F=s=>`<div class="f">${s}</div>`;      // bloc de calcul
const P=s=>`<p>${s}</p>`;
// Question à réponse chiffrée : libellé, valeur attendue, unité, décimales
const Q=(l,v,u='€',d=2)=>({l,v,u,d});
// Somme
const sum=a=>a.reduce((s,x)=>s+x,0);
// Valeur actuelle d'une suite de n annuités constantes de 1 au taux t
const an=(t,n)=>t===0?n:(1-(1+t)**-n)/t;
// TRI par dichotomie sur une liste de flux (flux[0] = date 0)
function irr(fl){let lo=-0.9,hi=1;const v=t=>fl.reduce((s,x,i)=>s+x/(1+t)**i,0),sg=Math.sign(v(lo));for(let k=0;k<200;k++){const m=(lo+hi)/2;(Math.sign(v(m))===sg)?lo=m:hi=m}return (lo+hi)/2}
// Loi normale centrée réduite (approximation d'Abramowitz-Stegun 26.2.17)
function N(x){const t=1/(1+0.2316419*Math.abs(x)),d=0.3989422804014327*Math.exp(-x*x/2);const p=d*t*(0.31938153+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>=0?1-p:p}
