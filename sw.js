// 網路優先；沒網路時用上次存的版本。ignoreSearch 讓帶參數的網址也能離線開啟。
var C = 'sitelog-v1'
self.addEventListener('install', function (e) { self.skipWaiting() })
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C }).map(function (k) { return caches.delete(k) })) }).then(function () { return self.clients.claim() }))
})
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(function (res) {
    var copy = res.clone(); caches.open(C).then(function (c) { c.put(e.request, copy) }); return res
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (r) {
      return r || (e.request.mode === 'navigate' ? caches.match('./', { ignoreSearch: true }) : Response.error())
    })
  }))
})
