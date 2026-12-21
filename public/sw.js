/* Qadirin · قادرين Service Worker (offline-first shell + audio clips) */
const CACHE_NAME = 'qadirin-offline-v1';
const APP_SHELL = ['/', '/index.html', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  // Videos are read in parts, which the cache cannot store: the browser loads them itself.
  if (request.headers.has('range')) return;

  const url = new URL(request.url);
  // Let external map tiles fail fast gracefully when offline (don't bloat cache)
  if (url.origin !== self.location.origin) {
    event.respondWith(
      fetch(request).catch(() => caches.match(request).then((r) => r || new Response('', { status: 503 })))
    );
    return;
  }

  // Pages: network first, so a new version reaches people who already visited. Offline falls back to the last one.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html').then((r) => r || new Response('Offline', { status: 503 })))
    );
    return;
  }

  // Same-origin shell, JS/CSS bundles, and /audio/*.mp3: cache-first for rural low-connectivity
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html').then((fallback) => fallback || new Response('Offline', { status: 503 })));
    })
  );
});
