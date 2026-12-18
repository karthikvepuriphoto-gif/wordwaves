// Writes sw.js with the list of app files and a version made from their contents.
// Run after changing any file: node scripts/make-sw.mjs
import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { createHash } from 'crypto';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = d => readdirSync(join(root, d)).flatMap(f => { const p = d ? `${d}/${f}` : f; return statSync(join(root, p)).isDirectory() ? walk(p) : [p]; });
// Which languages have voice clips in audio/<code>/, so the app knows it can play them.
const clips = {};
for (const code of readdirSync(join(root, 'audio')).filter(d => statSync(join(root, 'audio', d)).isDirectory()).sort()) {
  const n = readdirSync(join(root, 'audio', code)).filter(f => f.endsWith('.mp3')).length;
  if (n) clips[code] = n;
}
writeFileSync(join(root, 'data/clips.js'), `// Made by scripts/make-sw.mjs: how many voice clips each language has in audio/<code>/.\nexport const CLIPS = ${JSON.stringify(clips)};\n`);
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
  // iPad Safari asks audio files for byte ranges. Answer those from the full clip,
  // or the word never starts.
  if (url.pathname.includes('/audio/')) { e.respondWith(serveAudio(e.request)); return; }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(e.request);
      return res;
    } catch (err) {
      if (e.request.mode === 'navigate') return c.match('./');
      throw err;
    }
  }));
});
async function serveAudio(request) {
  const cache = await caches.open(CACHE);
  const full = new Request(request.url, { method: 'GET' });
  let res = await cache.match(full);
  if (!res) {
    const net = await fetch(full);
    if (net.ok && net.status === 200) { await cache.put(full, net.clone()); res = net; }
    else return net;
  }
  const range = request.headers.get('range');
  if (!range) return res;
  const bytes = await res.clone().arrayBuffer();
  const m = /bytes=(\\d+)-(\\d*)/.exec(range);
  if (!m) return res;
  const start = Number(m[1]);
  let end = m[2] ? Number(m[2]) : bytes.byteLength - 1;
  if (!Number.isFinite(start) || start >= bytes.byteLength) {
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + bytes.byteLength } });
  }
  end = Math.min(end, bytes.byteLength - 1);
  const slice = bytes.slice(start, end + 1);
  const type = res.headers.get('Content-Type') || 'audio/mpeg';
  return new Response(slice, {
    status: 206,
    headers: {
      'Content-Type': type,
      'Content-Range': 'bytes ' + start + '-' + end + '/' + bytes.byteLength,
      'Content-Length': String(slice.byteLength),
      'Accept-Ranges': 'bytes',
    },
  });
}
`);
console.log('sw.js', version, core.length, 'files');
