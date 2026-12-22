var CACHE = "lucro-shopee-v1";
var ARQUIVOS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS); })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (nomes) {
      return Promise.all(
        nomes.filter(function (n) { return n !== CACHE; })
             .map(function (n) { return caches.delete(n); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") { return; }
  e.respondWith(
    caches.match(e.request).then(function (guardado) {
      var atualizado = fetch(e.request).then(function (resposta) {
        if (resposta && resposta.status === 200) {
          var copia = resposta.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
        }
        return resposta;
      }).catch(function () { return guardado; });
      return guardado || atualizado;
    })
  );
});
