// Tea Time Chinese: offline cache.
// Everything the app needs (page, icons, stroke-order script and data) is stored on the device on the first visit.
// The app opens from the cache (fast, works with no internet) and quietly updates itself when online.
// AI requests (💬 Talk) always go to the internet.
const VERSION = 'ttc-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './hanzi-writer.min.js', './strokes.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(async c => {
    await c.addAll(SHELL);
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(VERSION).then(cache => cache.match(req, {ignoreSearch: true}).then(hit => {
    const net = fetch(req).then(res => { if(res && res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    if(hit){ e.waitUntil(net); return hit; }
    return net.then(res => res || (req.mode === 'navigate' ? cache.match('./index.html') : Response.error()));
  })));
});
