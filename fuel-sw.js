// Fuel Log service worker — keeps the page itself available offline
// (e.g. under a gas-station canopy, where Starlink is blocked).
// Data resilience is handled in the page (local-first + queued sync);
// this worker only guarantees the page loads with no signal.
var CACHE = 'fuel-log-page-v1';
var PAGE = new URL('./fuel-log.html', self.registration.scope).href;

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.add(PAGE); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.mode === 'navigate' || url.pathname.endsWith('/fuel-log.html')) {
    e.respondWith(
      caches.open(CACHE).then(function (c) {
        return c.match(PAGE).then(function (cached) {
          var network = fetch(e.request).then(function (r) {
            if (r && r.ok) c.put(PAGE, r.clone());
            return r;
          }).catch(function () { return cached; });
          return cached || network;
        });
      })
    );
  }
});
