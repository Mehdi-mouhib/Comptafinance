/* Stockage des comptes : Netlify Blobs (inclus avec Netlify, aucune base à créer).
   Trois espaces : « comptes », « progressions » et « essais » (anti-force brute). */
import { getStore } from '@netlify/blobs';

const magasin = nom => getStore({ name: nom, consistency: 'strong' });

export const lire = (nom, cle) => magasin(nom).get(cle, { type: 'json' });
export const supprimer = (nom, cle) => magasin(nom).delete(cle);
export const lister = async nom => (await magasin(nom).list()).blobs.map(b => b.key);

// Crée l'entrée seulement si elle n'existe pas ; renvoie false si la clé est déjà prise
export const creer = async (nom, cle, valeur) =>
  (await magasin(nom).setJSON(cle, valeur, { onlyIfNew: true })).modified;

/* Modification sûre : si deux requêtes modifient la même entrée en même temps,
   la seconde relit la valeur et recommence, au lieu d'écraser la première.
   fn reçoit la valeur (ou null) et renvoie la nouvelle ; undefined = ne rien changer. */
export async function modifier(nom, cle, fn) {
  const m = magasin(nom);
  for (let i = 0; i < 6; i++) {
    const e = await m.getWithMetadata(cle, { type: 'json' });
    const neuf = await fn(e ? e.data : null);
    if (neuf === undefined) return e ? e.data : null;
    const r = await m.setJSON(cle, neuf, e ? { onlyIfMatch: e.etag } : { onlyIfNew: true });
    if (r.modified) return neuf;
    await new Promise(ok => setTimeout(ok, 30 + Math.random() * 120));
  }
  throw new Error('Écritures simultanées trop nombreuses sur ' + nom);
}
