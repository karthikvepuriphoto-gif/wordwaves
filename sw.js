// Made by scripts/make-sw.mjs. Keeps WordWaves working offline.
const CACHE = 'wordwaves-0e3df1472c';
const CORE = [
 "./",
 "css/app.css",
 "data/curriculum.js",
 "data/lang/de.js",
 "data/lang/es.js",
 "data/lang/fr.js",
 "data/lang/hi.js",
 "data/lang/it.js",
 "data/lang/ja.js",
 "data/lang/ko.js",
 "data/lang/pt.js",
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
