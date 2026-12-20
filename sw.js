// Debe coincidir con js/version.js (tests/version.test.js lo verifica).
const APP_VERSION = '2.2.0';
const CACHE = 'thehub-' + APP_VERSION;
const ASSETS = [
  './', './index.html', './styles.css', './manifest.webmanifest', './icons/icon.svg',
  './js/app.js', './js/calc.js', './js/progression.js', './js/catalog.js', './js/methodology.js', './js/store.js', './js/version.js',
];

self.addEventListener('install', (e) => {
  // Pide cada archivo a la red (sin caché HTTP) y se activa sin esperar a cerrar la app.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Red primero: cada apertura trae la versión publicada. Sin red, usa la copia guardada.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((hit) => hit || caches.match('./index.html')))
  );
});
