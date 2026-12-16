/* Offline gebruik. Elke push naar de branch vaart zet Vercel automatisch online.
   De pagina komt van het netwerk als dat snel lukt, anders uit de cache.
   Lettertypes en iconen komen altijd uit de cache. Verhoog VERSION als die bestanden wijzigen. */
const VERSION = 'fittracker-2';
const FILES = ['./', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'fonts/barlow-condensed-900-italic.woff2', 'fonts/barlow-400.woff2', 'fonts/barlow-500.woff2', 'fonts/barlow-600.woff2', 'fonts/barlow-700.woff2'];

self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('fittracker-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    const fresh = fetch(e.request).then(res => {
      if (res.ok && !res.redirected) { const copy = res.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put('./', copy))); }
      return res;
    });
    const slow = new Promise(resolve => setTimeout(resolve, 2500)).then(() => caches.match('./'));
    e.respondWith(Promise.race([fresh, slow]).then(res => res || fresh).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
