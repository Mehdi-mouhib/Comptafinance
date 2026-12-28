/* Site complet sur votre ordinateur, avec un faux Stripe : npm run local, puis http://localhost:8888 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { demarrer } from './stockage-local.mjs';
import { etat, installer, payer } from './faux-stripe.mjs';
import { installerClaude } from './faux-claude.mjs';
const port = Number(process.env.PORT || 8888), racine = new URL('../public/', import.meta.url).pathname;
await demarrer(); installer(id => `http://localhost:${port}/faux-paiement/${id}`); installerClaude(); process.env.ADMIN_CODE ||= 'gestion-locale';
const site = (await import('../netlify/functions/site.mjs')).default;
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const CSP = (await readFile(new URL('../netlify.toml', import.meta.url), 'utf8')).match(/Content-Security-Policy = "(.*)"/)[1];
createServer(async (q, s) => {
  const u = new URL(q.url, `http://localhost:${port}`);
  if (u.pathname.startsWith('/api/') || u.pathname === '/exercices') {
    const morceaux = []; for await (const m of q) morceaux.push(m);
    const r = await site(new Request(u, { method: q.method, headers: q.headers, body: morceaux.length ? Buffer.concat(morceaux) : undefined }), { ip: q.socket.remoteAddress });
    s.writeHead(r.status, Object.fromEntries(r.headers)); if (r.body) for await (const m of r.body) s.write(m); return s.end();
  }
  if (u.pathname.startsWith('/faux-paiement/')) { const id = u.pathname.split('/')[2]; payer(id); s.writeHead(303, { Location: etat.sessions[id].success_url }); return s.end(); }
  try { const f = join(racine, normalize(u.pathname === '/' ? '/index.html' : u.pathname)); const d = await readFile(f); s.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream', 'Content-Security-Policy': CSP }); s.end(d); }
  catch { s.writeHead(404); s.end('Introuvable'); }
}).listen(port, () => console.log(`Site local : http://localhost:${port}`));
