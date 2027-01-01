const CACHE_NAME = 'gawaitrans-pwa-v5';
const CORE_ASSETS = [
  './',
  './index.html',
  './admin.html',
  './armada.html',
  './config.js',
  './offline.html',
  './manifest.json',
  './manifest-admin.json',
  './assets/logo.jpg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/admin-icon-192.png',
  './assets/admin-icon-512.png',
  './assets/admin-icon-maskable-512.png',
  './assets/apple-touch-icon.png',
  './assets/admin-apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // API sinkron data (GET/POST/DELETE) tidak boleh di-cache service worker
  if (url.pathname.includes('/api/')) return;

  // Never serve stale site-config.json when online: network-first with cache fallback
  if (url.pathname.endsWith('/site-config.json')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put('./data/site-config.json', copy));
          }
          return res;
        })
        .catch(() => caches.match('./data/site-config.json'))
    );
    return;
  }

  // config.js berisi logika sinkron data: network-first agar versi terbaru langsung terpakai
  if (url.pathname.endsWith('/config.js')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put('./config.js', copy));
          }
          return res;
        })
        .catch(() => caches.match('./config.js'))
    );
    return;
  }

  // HTML navigations: network-first so updates land quickly, offline fallback if disconnected
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          if (cached) return cached;
          if (url.pathname.includes('admin')) {
            return (await caches.match('./admin.html')) || caches.match('./offline.html');
          }
          return (await caches.match('./index.html')) || caches.match('./offline.html');
        })
    );
    return;
  }

  // Same-origin static assets: cache-first with background refresh
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const networkFetch = fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        }).catch(() => cached);
        return cached || networkFetch;
      })
    );
  }
});
