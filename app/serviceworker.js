// Retired: the old homepage registered this worker with a cache-first "/" entry.
// Browsers re-fetch this file on navigation, so this version clears the cache
// and unregisters itself, ensuring returning visitors see the current homepage.
self.addEventListener("install", function () {
    self.skipWaiting();
});

self.addEventListener("activate", function (event) {
    event.waitUntil(
        caches.keys()
            .then(function (keys) {
                return Promise.all(keys.filter(function (k) { return k === "pixelbyaj"; })
                    .map(function (k) { return caches.delete(k); }));
            })
            .then(function () { return self.registration.unregister(); })
            .then(function () { return self.clients.matchAll({ type: "window" }); })
            .then(function (clients) {
                clients.forEach(function (c) { c.navigate(c.url); });
            })
    );
});
