/* nodo — service worker: carga instantánea en visitas repetidas y funciona sin conexión */
var V = 'nodo-v1';
var CORE = ['/', '/index.html', '/web.html', '/nodo.css', '/app.js', '/support.js', '/vendor/react.js', '/vendor/react-dom.js', '/assets/icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url); if (u.origin !== location.origin) return;
  if (r.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname === '/') {
    e.respondWith(fetch(r).then(function (res) { var c = res.clone(); caches.open(V).then(function (ca) { ca.put(r, c); }); return res; }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match('/index.html'); }); }));
    return;
  }
  e.respondWith(caches.open(V).then(function (ca) { return ca.match(r).then(function (m) { var net = fetch(r).then(function (res) { if (res.ok) ca.put(r, res.clone()); return res; }).catch(function () { return m; }); return m || net; }); }));
});
