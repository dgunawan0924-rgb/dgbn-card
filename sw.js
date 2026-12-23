const CACHE = "dgbn-card-v4";

const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./Danni_Gunawan.vcf"
];
const scope = self.registration.scope;
const page = new URL("./index.html", scope).href;
const assetUrls = new Set(ASSETS.map(asset => new URL(asset, scope).href));

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS.map(asset => new Request(asset, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    Promise.all(["dgbn-card-v1", "dgbn-card-v2", "dgbn-card-v3"].map(name => caches.delete(name)))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  url.search = "";
  if (!assetUrls.has(url.href)) return;

  if (event.request.mode === "navigate" && (url.href === scope || url.href === page)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      let response;
      try {
        response = await fetch(event.request, { cache: "no-cache" });
      } catch {
        return cache.match(page);
      }
      if (response.ok) await cache.put(page, response.clone()).catch(() => {});
      return response;
    })());
    return;
  }

  event.respondWith(caches.open(CACHE)
    .then(cache => cache.match(event.request))
    .then(cached => cached || fetch(event.request)));
});
