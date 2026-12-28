/* Espace de gestion : liste des comptes, accès offerts, nouveaux codes, suspensions */
import { $, api, dire, jour, surEnvoi } from './commun.js';
const cle = () => $('g-cle').value;
async function agir(action, pseudo) {
  const r = await api('POST', 'gestion', { cle: cle(), action, pseudo });
  if (r.message) dire($('m-act'), r.message, true);
  await charger();
}
async function charger() {
  const { comptes } = await api('POST', 'gestion', { cle: cle(), action: 'lister' });
  $('zone').hidden = false; $('nb').textContent = comptes.length + (comptes.length > 1 ? ' comptes' : ' compte');
  // textContent partout : un pseudo ne peut pas injecter de code dans la page
  $('liste').replaceChildren(...comptes.map(c => {
    const tr = document.createElement('tr');
    [c.pseudo, c.etat, c.email || '–', jour(c.cree)].forEach(x => { const td = document.createElement('td'); td.textContent = x; tr.append(td); });
    const td = document.createElement('td');
    [['code', 'Nouveau code'], ['offrir', 'Offrir l\'accès'], c.etat === 'Suspendu' ? ['retablir', 'Rétablir'] : ['suspendre', 'Suspendre']].forEach(([a, t]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = t; b.setAttribute('aria-label', `${t} : ${c.pseudo}`);
      b.onclick = () => agir(a, c.pseudo).catch(e => dire($('m-act'), e.message)); td.append(b);
    });
    tr.append(td); return tr;
  }));
}
surEnvoi($('f-ges'), $('m-ges'), charger);
surEnvoi($('f-off'), $('m-act'), async () => { await agir('offrir', $('o-pseudo').value); $('f-off').reset(); });
