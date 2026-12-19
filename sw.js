const cacheName = 'devrecall-v1'
const files = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './deck.mjs',
  './icon.svg',
  './deck.svg',
  './icon192.png',
  './icon512.png',
  './app.webmanifest',
]
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(files)))
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('devrecall-') && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      ),
  )
})
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches
      .open(cacheName)
      .then(
        async (cache) =>
          (await cache.match(event.request)) || fetch(event.request),
      ),
  )
})
