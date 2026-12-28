/* Stockage Netlify Blobs simulé sur le disque, dans un dossier temporaire. */
import { BlobsServer } from '@netlify/blobs/server';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
export async function demarrer() {
  const directory = await mkdtemp(join(tmpdir(), 'compta-')), token = 'essai';
  const s = new BlobsServer({ directory, token });
  // Le simulateur ne protège pas les écritures simultanées, contrairement au vrai service
  // (écritures conditionnelles atomiques) : on les fait donc passer une par une.
  const ecrire = s.put.bind(s); let file = Promise.resolve();
  s.put = (...a) => (file = file.then(() => ecrire(...a), () => ecrire(...a)));
  const { port } = await s.start(), url = 'http://localhost:' + port;
  process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: url, uncachedEdgeURL: url, token, siteID: 'essai' })).toString('base64');
  return async () => { await s.stop(); await rm(directory, { recursive: true, force: true }); };
}
