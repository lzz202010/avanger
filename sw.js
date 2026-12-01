/* avanger 离线缓存 */
const CACHE = 'avanger-26120105';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return (k.indexOf('avanger-') === 0 || k.indexOf('next-') === 0 || k.indexOf('ult-') === 0) && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(r).then(function (hit) {
      const net = fetch(r.mode === 'navigate' ? new Request(u.href, { cache: 'no-cache', credentials: 'same-origin' }) : r).then(function (res) {
        if (res.ok && res.type === 'basic') c.put(r, res.clone());
        return res;
      }).catch(function () { return hit || Response.error(); });
      return r.mode === 'navigate' ? net.then(function (res) { return res.ok ? res : (hit || res); }) : (hit || net);
    });
  }));
});
