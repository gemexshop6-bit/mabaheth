const V = 'mb-v3', SHELL = ['/', '/game.js', '/icon-192.png', '/manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).catch(() => { }).then(() => self.skipWaiting())) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())) });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname === '/rooms' || u.pathname === '/t' || u.pathname.startsWith('/s/') || u.pathname === '/health') return;
  const slow = r.mode === 'navigate' || u.pathname === '/game.js';
  const net = fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)) } return res });
  const fb = () => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('/') : null));
  /* Render free wakes up slowly: if the network takes over 1.5s and we have a saved copy, show it right away (network keeps updating the cache) */
  e.respondWith(slow ? Promise.race([net.catch(() => null), new Promise(ok => setTimeout(() => fb().then(m => ok(m || null)), 1500))]).then(x => x || net.catch(() => fb()).then(m => m || Response.error())) : net.catch(() => fb().then(m => m || Response.error())));
});
