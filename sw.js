const CACHE_NAME = 'wyrm-duel-v1.5';
const APP_ASSETS = [
  './i.html',
  './render.js?v=19',
  './intro.mp4',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './sound/menu.mp3',
  './sound/game.mp3',
  './sound/select.mp3',
  './sound/ready.mp3',
  './sound/hit.mp3',
  './sound/damage.mp3',
  './sound/head.mp3',
  './sound/eat.mp3'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key.startsWith('wyrm-duel-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        return caches.open(CACHE_NAME).then(cache =>
          cache.put(request, response.clone()).then(() => response)
        );
      }).catch(() => caches.match(request).then(cached => cached || caches.match('./i.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response.ok) {
          return caches.open(CACHE_NAME).then(cache =>
            cache.put(request, response.clone()).then(() => response)
          );
        }
        return response;
      });
    })
  );
});