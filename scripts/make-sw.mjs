// Writes sw.js with the list of app files and a version made from their contents.
// Run after changing any file: node scripts/make-sw.mjs
import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { createHash } from 'crypto';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = d => readdirSync(join(root, d)).flatMap(f => { const p = d ? `${d}/${f}` : f; return statSync(join(root, p)).isDirectory() ? walk(p) : [p]; });
const core = ['index.html', 'manifest.webmanifest', ...['css', 'js', 'data', 'icons'].flatMap(walk)].sort();
const h = createHash('sha1');
for (const f of [...core, ...walk('audio')]) h.update(f).update(readFileSync(join(root, f)));
const version = h.digest('hex').slice(0, 10);
writeFileSync(join(root, 'sw.js'), `// Made by scripts/make-sw.mjs. Keeps WordWaves working offline.
const CACHE = 'wordwaves-${version}';
const CORE = ${JSON.stringify(['./', ...core], null, 1)};
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('wordwaves-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(e.request);
      if (res.ok && url.pathname.includes('/audio/')) c.put(e.request, res.clone());
      return res;
    } catch (err) {
      if (e.request.mode === 'navigate') return c.match('./');
      throw err;
    }
  }));
});
`);
console.log('sw.js', version, core.length, 'files');
