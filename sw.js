const VERSION="ca80a7181bc75da0", FILES=["index.html","favicon.svg","manifest.webmanifest","pk-sources.txt","assets/index.pages-CaLkx1pr.js","assets/pk-index-BzwaZCAt.js","assets/styles-D29gRt2O.css","icons/180.png","icons/192.png","icons/512.png","icons/maskable.png"];
// Build inserts VERSION and FILES. Only public app files enter the cache.
const prefix = "compodar-pages-";
const cacheName = prefix + VERSION;
const urls = FILES.map(file => new URL(file, self.registration.scope).href);
self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(urls.map(url => new Request(url, {cache:"reload"})))));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  const url = new URL(request.url);
  const route = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  const shell = request.mode === "navigate" && /^(index\.html|intake|pharmacy|desk|drug-info|assistant|reference|desks|privacy|case)?\/?$/.test(route);
  const key = shell ? urls[0] : request.url;
  if (!urls.includes(key)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(key)) || fetch(request)));
});
