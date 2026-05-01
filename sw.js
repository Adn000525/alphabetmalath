/* sw.js — Service Worker (offline cache) */
const CACHE_NAME = "malath-learning-v2.1.0";
const ASSETS = [
  "./",
  "./index.html",           // recommandé
  // si tu gardes ce nom avec espace
  "./manifest.json",
  "./sw.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png"
];

// Install: pré-cache
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

// Activate: nettoyage des anciens caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : Promise.resolve())))
    ).then(() => self.clients.claim())
  );
});

// Fetch: cache-first, puis network (et fallback cache)
self.addEventListener("fetch", (event) => {
  const req = event.request;

  // Ne pas intercepter les requêtes non-GET
  if (req.method !== "GET") return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;

      return fetch(req)
        .then((res) => {
          // Mettre en cache seulement les réponses valides du même origin
          const url = new URL(req.url);
          if (res && res.status === 200 && url.origin === self.location.origin) {
            const resClone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          }
          return res;
        })
        .catch(() => caches.match("./"));// fallback sur la racine
    })
  );
});
