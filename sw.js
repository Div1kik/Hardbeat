const CACHE_VERSION = 'gym-v2.0.0';
const ASSETS = [
  './', './index.html', './styles.css',
  './icon.svg', './manifest.json',
  './js/main.js', './js/app.js', './js/ui-state.js', './js/render-hook.js',
  './js/utils.js', './js/library.js', './js/state.js', './js/audio.js',
  './js/progress.js', './js/handlers.js',
  './js/ui/program.js', './js/ui/workout.js', './js/ui/timer.js',
  './js/ui/history.js', './js/ui/settings.js', './js/ui/modal.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_VERSION)
      .then((c) => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request)
        .then((resp) => {
          const copy = resp.clone();
          caches.open(CACHE_VERSION)
            .then((c) => c.put(e.request, copy))
            .catch(() => {});
          return resp;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});