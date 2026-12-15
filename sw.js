// Keeps the app working with no internet. Bump VERSION whenever the app files change.
const VERSION = 'dukes-v61';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'logo.js', 'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // records go straight to Google
  // The app opens straight from the copy saved on the tablet – instant, even where the wifi is weak or missing.
  // A fresh copy is fetched in the background; a new VERSION is switched to at the next quiet moment (see applyUpdate in app.js).
  const key = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.match(key, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok && r.type === 'basic') { const copy = r.clone(); caches.open(VERSION).then(c => c.put(key, copy)); } return r; });
    if (hit) { e.waitUntil(net.catch(() => { })); return hit; }
    return net.catch(() => caches.match('index.html'));
  }));
});
