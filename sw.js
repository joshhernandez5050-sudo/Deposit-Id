const C = 'deposit-id-v6';
const CORE = ['./', 'index.html', 'app.js', 'style.css', 'manifest.json', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
const PHOTOS = ["photos/hexane-before.jpg", "photos/hexane-after.jpg", "photos/xylene-before.jpg", "photos/xylene-after.jpg", "photos/water-before.jpg", "photos/water-after.jpg", "photos/hcl-before.jpg", "photos/hcl-after.jpg", "photos/converter-before.jpg", "photos/converter-after.jpg"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(CORE).then(() => Promise.all(PHOTOS.map(p => c.add(p).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(r => { if (r && r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
