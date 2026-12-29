// Sahabat Bumil PWA Service Worker
const CACHE_NAME = 'bumilceria-cache-v21';
const BASE = '/bumil_ceria';
const STATIC_ASSETS = [
  `${BASE}/`,
  `${BASE}/index.html`,
  `${BASE}/manifest.json`,
  `${BASE}/sahabat-bumil-favicon.ico`,
  `${BASE}/sahabat-bumil-favicon-16.png`,
  `${BASE}/sahabat-bumil-favicon-32.png`,
  `${BASE}/favicon.ico`,
  `${BASE}/favicon-16x16.png`,
  `${BASE}/favicon-32x32.png`,
  `${BASE}/logo.jpg`,
  `${BASE}/logo-full.png`,
  `${BASE}/icon-192.png`,
  `${BASE}/icon-512.png`,
  `${BASE}/icon-maskable-512.png`,
  `${BASE}/apple-touch-icon.png`,
  `${BASE}/illustrations/splash-family.jpg`,
  `${BASE}/illustrations/role-mama.jpg`,
  `${BASE}/illustrations/role-papa.jpg`,
  `${BASE}/illustrations/role-baby.jpg`,
  `${BASE}/illustrations/hero-mama.jpg`,
  `${BASE}/illustrations/hero-papa.jpg`,
  `${BASE}/illustrations/hero-baby.jpg`,
  `${BASE}/illustrations/tip-cat-cow.jpg`,
  `${BASE}/illustrations/tip-side-sleep.jpg`,
  `${BASE}/illustrations/tip-deep-breath.jpg`,
  `${BASE}/illustrations/tip-leg-elevate.jpeg`,
  `${BASE}/illustrations/tip-small-meal.jpeg`,
  `${BASE}/illustrations/act-morning-walk.jpeg`,
  `${BASE}/illustrations/act-morning-sun.jpeg`,
  `${BASE}/illustrations/act-swimming.jpeg`,
  `${BASE}/illustrations/act-kegel.jpeg`,
  `${BASE}/illustrations/act-bonding.jpeg`,
  `${BASE}/illustrations/yoga-butterfly.jpeg`,
  `${BASE}/illustrations/yoga-wide-child.jpeg`,
  `${BASE}/illustrations/yoga-bird-dog.jpeg`,
  `${BASE}/illustrations/yoga-side-savasana.jpeg`,
  `${BASE}/illustrations/yoga-ball-circles.jpeg`,
  `${BASE}/illustrations/yoga-ball-eight.jpeg`,
  `${BASE}/illustrations/yoga-ball-squat.jpeg`,
  `${BASE}/illustrations/yoga-ball-lean.jpeg`,
  `${BASE}/illustrations/yoga-props-reclined.jpeg`,
  `${BASE}/illustrations/yoga-props-chair.jpeg`,
  `${BASE}/illustrations/yoga-props-malasana.jpeg`,
  `${BASE}/illustrations/yoga-props-figure4.jpeg`,
  `${BASE}/illustrations/yoga-props-neck-shoulder.jpeg`,
  `${BASE}/illustrations/yoga-kettleball-squat.jpeg`,
  `${BASE}/illustrations/yoga-band-row.jpeg`,
  `${BASE}/illustrations/yoga-wall-pushup.jpeg`,
  `${BASE}/illustrations/yoga-calf-raises.jpeg`,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || `${BASE}/`;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin + BASE) && 'focus' in client) {
          if ('navigate' in client) client.navigate(targetUrl);
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  if (!url.pathname.startsWith(BASE)) return;

  // Network-first for HTML navigations, bundled assets, manifests, and app icons/logos so updates show immediately
  const isFreshIconOrManifest =
    url.pathname.endsWith('.json') ||
    /(favicon|icon-|apple-touch-icon|logo)/i.test(url.pathname);
  if (
    event.request.mode === 'navigate' ||
    url.pathname.startsWith(`${BASE}/assets/`) ||
    isFreshIconOrManifest
  ) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
          }
          return networkResponse;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match(`${BASE}/index.html`) || caches.match(`${BASE}/`);
          }
          return caches.match(event.request);
        })
    );
    return;
  }

  // Stale-while-revalidate for icons/manifests/images
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);
      return cachedResponse || fetchPromise;
    })
  );
});
