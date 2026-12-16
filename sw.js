/* avanger 离线缓存（极简壳层预缓存 + 导航/静态资源 SWR 瞬开，消除网络 TTFB 白屏） */
const CACHE = 'avanger-261216152113';
const SHELL = [
  './',
  'index.html',
  'manifest.json?v=26120414',
  'style.css?v=261216152113',
  'files.js?v=261216152113',
  'focus.js?v=261216152113',
  'app.js?v=261216152113',
  'vendor/katex/katex.min.css',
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
    return c.match(r, { ignoreSearch: r.mode === 'navigate' }).then(function (hit) {
      // 带版本戳的本地资源在发版时统一失效，复访无需重拉题库。
      if (hit && r.mode !== 'navigate' && u.searchParams.has('v')) return hit;
      const net = fetch(r.mode === 'navigate' ? new Request(u.href, { cache: 'no-cache', credentials: 'same-origin' }) : r).then(function (res) {
        if (res.ok && res.type === 'basic') e.waitUntil(c.put(r, res.clone()).catch(() => {}));
        return res;
      }).catch(function () { return hit || Response.error(); });
      if (hit) { e.waitUntil(net); return hit; }
      return net;
    });
  }));
});
