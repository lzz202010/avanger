/* avanger 离线缓存（核心壳层预缓存 + 导航网络优先 + 静态资源 SWR 瞬开） */
const CACHE = 'avanger-26120629';
const SHELL = [
  './',
  'index.html',
  'manifest.json?v=26120414',
  'style.css?v=26120629',
  'files.js?v=26120629',
  'app.js?v=26120629',
  'vendor/katex/katex.min.css',
  'vendor/katex/katex.min.js',
  'vendor/katex/auto-render.min.js',
  'icon-192.png?v=26120414'
];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
    })
  );
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) {
      return (k.indexOf('avanger-') === 0 || k.indexOf('next-') === 0 || k.indexOf('ult-') === 0) && k !== CACHE;
    }).map(function (k) { return caches.delete(k); }));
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
