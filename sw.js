// Made by scripts/make-sw.mjs. Keeps WordWaves working offline.
const CACHE = 'wordwaves-5674a058e0';
const CORE = [
 "./",
 "css/app.css",
 "data/clips.js",
 "data/curriculum.js",
 "data/lang/de.js",
 "data/lang/es.js",
 "data/lang/fr.js",
 "data/lang/hi.js",
 "data/lang/it.js",
 "data/lang/ja.js",
 "data/lang/kn.js",
 "data/lang/ko.js",
 "data/lang/ml.js",
 "data/lang/mr.js",
 "data/lang/pt.js",
 "data/lang/ta.js",
 "data/lang/te.js",
 "data/lang/zh.js",
 "data/languages.js",
 "data/letters.js",
 "icons/icon-180.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon.svg",
 "index.html",
 "js/audio.js",
 "js/engine.js",
 "js/main.js",
 "js/mascot.js",
 "js/store.js",
 "manifest.webmanifest"
];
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
  const m = /bytes=(\d+)-(\d*)/.exec(range);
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
