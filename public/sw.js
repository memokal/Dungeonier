// Dungeonier Çevrimdışı PWA Service Worker
// İlk yüklemede tüm oyunu önbelleğe alır; internet kapalıyken de tam ekran oynanır.
const ONBELLEK = 'dungeonier-pwa-v6';
const DOSYALAR = [
  './',
  './index.html',
  './assets/oyun.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(ONBELLEK).then((cache) => cache.addAll(DOSYALAR)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== ONBELLEK).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const klon = res.clone();
          caches.open(ONBELLEK).then((c) => c.put(event.request, klon));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((m) => m || caches.match('./index.html')))
  );
});
