// My Sommelier service worker: works offline after the first visit.
// App files: served from the cache, refreshed in the background (next launch gets the update).
const CACHE = 'mysommelier-01770bd323';
const CORE = ['./', 'index.html', 'data.js', 'engine.js', 'samples.js', 'manifest.webmanifest', 'lib/jsQR.js',
  'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/favicon-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mysommelier-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const mine = u.origin === location.origin && u.pathname.startsWith(new URL('./', location).pathname);
  const zx = u.hostname === 'cdn.jsdelivr.net' && u.pathname.includes('@zxing/library');
  if (!mine && !zx) return;   // Open Food Facts and the rest: straight to the network
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r, { ignoreSearch: mine });
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || (r.mode === 'navigate' ? c.match('index.html') : Response.error());
  }));
});
