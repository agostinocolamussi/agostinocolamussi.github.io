/* Service worker: "prima la rete", con la cache come riserva offline.
   Cambia VERSIONE_CACHE quando aggiungi o rinomini file da tenere offline. */
var VERSIONE_CACHE = 'colamussi-v6';
var FILE_OFFLINE = [
  '/',
  '/index.html',
  '/assets/css/style.css',
  '/assets/js/main.js',
  '/assets/img/logo-nav.png',
  '/assets/img/hero-left.jpg',
  '/assets/img/hero-right.jpg',
  '/assets/img/approach-bg.jpg',
  '/favicon.ico'
];

self.addEventListener('install', function (evento) {
  self.skipWaiting();
  evento.waitUntil(
    caches.open(VERSIONE_CACHE).then(function (cache) {
      return cache.addAll(FILE_OFFLINE);
    })
  );
});

self.addEventListener('activate', function (evento) {
  evento.waitUntil(
    caches.keys().then(function (nomi) {
      return Promise.all(
        nomi.filter(function (nome) { return nome !== VERSIONE_CACHE; })
          .map(function (nome) { return caches.delete(nome); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (evento) {
  var richiesta = evento.request;
  if (richiesta.method !== 'GET' || new URL(richiesta.url).origin !== self.location.origin) return;
  evento.respondWith(
    fetch(richiesta).then(function (risposta) {
      var copia = risposta.clone();
      caches.open(VERSIONE_CACHE).then(function (cache) { cache.put(richiesta, copia); });
      return risposta;
    }).catch(function () {
      return caches.match(richiesta);
    })
  );
});
