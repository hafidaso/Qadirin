/* Qadirin · the Vite build inserts the hashed entry points and static imports. */
const CACHE_NAME = 'qadirin-offline-v2';
const APP_SHELL = ['/index.html', '/manifest.webmanifest', ...['__BUILD_ASSETS__']];
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.delete('qadirin-offline-v1').then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (
    request.method !== 'GET' ||
    request.headers.has('range') ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api/')
  )
    return;

  const navigation = request.mode === 'navigate';
  if (!navigation && !/^\/(assets|fonts|media|audio)\//.test(url.pathname)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const key = navigation ? '/index.html' : request;
      const cached = await cache.match(key, { ignoreVary: url.pathname.startsWith('/assets/') });
      if (!navigation && cached && !cached.headers.get('content-type')?.includes('text/html')) return cached;
      try {
        const response = await fetch(request);
        const html = response.headers.get('content-type')?.includes('text/html');
        if (!navigation && html) return new Response('', { status: 503 });
        if (
          response.ok &&
          response.status === 200 &&
          (!navigation || (html && url.pathname === '/' && !url.search))
        ) {
          await cache.put(key, response.clone()).catch(() => {});
        }
        return response;
      } catch {
        return (navigation && cached) || new Response('Offline', { status: 503 });
      }
    })(),
  );
});
