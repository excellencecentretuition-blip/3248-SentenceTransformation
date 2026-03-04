var CACHE_NAME = "urdu-st-v1";

self.addEventListener("install", function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        return cache.addAll(["index.html", "manifest.json"]);
      })
      .then(function() { return self.skipWaiting(); })
      .catch(function() { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function(event) {
  event.waitUntil(
    caches.keys().then(function(names) {
      return Promise.all(
        names.filter(function(n) { return n !== CACHE_NAME; })
          .map(function(n) { return caches.delete(n); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function(event) {
  var u = new URL(event.request.url);
  if (u.origin === self.location.origin && (u.pathname.endsWith(".html") || u.pathname.endsWith(".json") || u.pathname === "/" || u.pathname.endsWith("/"))) {
    event.respondWith(
      caches.match(event.request).then(function(response) {
        return response || fetch(event.request).then(function(res) {
          if (res.ok && res.type === "basic") {
            var clone = res.clone();
            caches.open(CACHE_NAME).then(function(cache) { cache.put(event.request, clone); });
          }
          return res;
        });
      })
    );
  }
});
