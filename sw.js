// KoSEMKA service worker: the app opens instantly and works offline; data always comes fresh from the API.
const V = 'kosemka-2.8.17';
const SHELL = ['./', 'index.html', 'app.css?v=2.8.17', 'i18n.js?v=2.8.17', 'takwim.js?v=2.8.17', 'app.js?v=2.8.17', 'wakil-opr.js?v=2.8.17', 'wakil-opr.css?v=2.8.17', 'manifest.webmanifest', 'icons/school-crest.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(path => new Request(path, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !font) return;
  // Settings and the art list change without a new app version: network first.
  if (same && /(config|art\/manifest)\.json$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req)));
    return;
  }
  // Everything else: answer from cache at once, refresh it in the background (fonts never change, so no refresh).
  e.respondWith(caches.match(req).then(hit => {
    if (hit && font) return hit;
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); } return r; });
    if (hit) { net.catch(() => {}); return hit; }
    return net;
  }));
});
