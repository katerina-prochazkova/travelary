// Trip planner offline support. Bump VERSION with every release so phones pick up the update.
const VERSION = 'travelary-v27';
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png',
  './figtree-latin-400-normal.woff2', './figtree-latin-600-normal.woff2', './figtree-latin-700-normal.woff2', './figtree-latin-800-normal.woff2',
  './figtree-latin-ext-400-normal.woff2', './figtree-latin-ext-600-normal.woff2', './figtree-latin-ext-700-normal.woff2', './figtree-latin-ext-800-normal.woff2'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Pages: try the network for updates, fall back to the saved copy when offline.
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
