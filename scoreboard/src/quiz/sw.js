// Offline copy of the quiz page. vite.config.js fills in the two constants.
const VERSION = __VERSION__
const FILES = __FILES__
const CACHE = `boysquiz-${VERSION}`

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith('boysquiz-') && k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET') return
  if (url.origin !== self.location.origin) {
    // Album covers, kept by media.js.
    if (e.request.destination === 'image')
      e.respondWith(caches.match(e.request.url, { cacheName: 'hoezen' }).then((copy) => copy || fetch(e.request)))
    return
  }

  // The page itself: newest version, or the copy when the network fails or hangs.
  if (e.request.mode === 'navigate') {
    const wait = new Promise((_, stop) => setTimeout(() => stop(new Error('slow network')), 4000))
    e.respondWith(
      Promise.race([fetch(e.request), wait]).catch(async () => (await caches.match('./')) || Response.error())
    )
    return
  }
  // Other files have a hash in their name, so a copy is never out of date.
  e.respondWith(caches.match(e.request).then((copy) => copy || fetch(e.request)))
})
