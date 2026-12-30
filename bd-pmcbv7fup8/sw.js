// Keeps the whole app on the phone so it opens with no connection.
const C='bd-check-v13';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))));self.clients.claim()});
// Network first (so a new list arrives when online), cache when offline.
// Sync calls to GitHub are never cached or answered from the cache.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const h=new URL(e.request.url).hostname;if(h==='api.github.com'||h.endsWith('githubusercontent.com'))return;
 e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
