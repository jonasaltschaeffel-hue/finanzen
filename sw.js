// Offline-Betrieb: erst Netz (für Updates), bei fehlender Verbindung aus dem Cache.
// Es werden nur App-Dateien gecacht – deine Finanzdaten liegen verschlüsselt im localStorage, nicht hier.
const CACHE = 'finanzen-app';
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-512.png', './pdfjs/pdf.min.mjs', './pdfjs/pdf.worker.min.mjs'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // cache: 'no-cache' = immer beim Server nachfragen, damit Updates sofort ankommen (nicht erst nach 10 Min. HTTP-Cache)
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
