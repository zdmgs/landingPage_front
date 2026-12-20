// v0.12
const VERSION = "v26";
const CACHE = "norbertinho-" + VERSION;

const FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./db.js",
  "./config.js",
  "./sync.js",
  "./opfs.js",
  "./manifest.webmanifest",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// downloads each file ignoring the browser cache, so an old copy is never stored
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(FILES.map(function (file) {
        return fetch(new Request(file, { cache: "reload" })).then(function (response) {
          if (!response.ok) throw new Error("failed: " + file);
          return cache.put(file, response);
        });
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE) return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/sw.js")) {
    event.respondWith(fetch(request));
    return;
  }
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (stored) {
      const network = fetch(request).then(function (response) {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      }).catch(function () {
        return stored;
      });
      return stored || network;
    })
  );
});

self.addEventListener("message", function (event) {
  if (event.data === "version" && event.source) {
    event.source.postMessage({ version: VERSION });
  }
});
