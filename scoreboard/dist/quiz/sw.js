// Offline copy of the quiz page. vite.config.js fills in the two constants.
const VERSION = "9429f79998"
const FILES = ["./","../assets/quiz-xDpgvS0Z.js","../assets/opslag-CzXWKUA7.js","../assets/quiz-oDLghmrZ.css","../assets/press-start-2p-Bysbw2JZ.woff2","../assets/holtwood-one-sc-DEZXiPni.woff2","../assets/alfa-slab-one-xZI0l6MJ.woff2","../assets/titan-one-Cm8t3323.woff2","../assets/kanit-B5COOEx-.woff2","../assets/anton-BN8C3kLj.woff2","../assets/cinzel-decorative-qV0VkFzj.woff2","../assets/chango-3WsSfY8m.woff2","../assets/playwrite-nl-BqvV0ES_.woff2","../assets/tilt-neon-BG3SBqnV.woff2","../assets/familjen-grotesk-500-BeGxCfyd.woff2","../assets/familjen-grotesk-De9bGeDv.woff2","../assets/bodoni-moda-B-zQbziw.woff2","../assets/bart-DmuWmoDA.webp","../assets/elise-C2FcaiRm.webp","../assets/folker-BF0RXhIv.webp","../assets/gordijn-CmUM64rP.webp","../assets/ivan-OxWSqvU_.webp","../assets/jente-nHe1oaFF.webp","../assets/levi-BxsO24DO.webp","../assets/mattias-ByN0cXkq.webp","../assets/niek-BInCIywW.webp","../assets/thijs-Dicm23pB.webp","../assets/bart-YBtOqLY9.webp","../assets/elise-DoXHTx-J.webp","../assets/folker-Do10L1ky.webp","../assets/ivan-DvUpQs3N.webp","../assets/jente-ZsS93sjX.webp","../assets/levi-_CydMDsK.webp","../assets/mattias-BO-iQPRl.webp","../assets/niek-DbsrdFQH.webp","../assets/skyline-DJQ37sAs.webp","../assets/thijs-CsehIw3B.webp","../assets/vuurpijl-B2arZv_4.webp","../assets/bergtop-soqG9Llw.webp","../assets/boom-B5hwebGr.webp","../assets/cadeau-blauw-deksel-DySPNuCy.webp","../assets/cadeau-blauw-dicht-Dsnw44Ho.webp","../assets/cadeau-blauw-open-C_jJsquw.webp","../assets/cadeau-groen-deksel-Ce9RZQ-f.webp","../assets/cadeau-groen-dicht-C4osuNiL.webp","../assets/cadeau-groen-open-3obaGi5Z.webp","../assets/cadeau-ivoor-deksel-Fmjq_r5f.webp","../assets/cadeau-ivoor-dicht-DN6tSALN.webp","../assets/cadeau-ivoor-open-B-GT5yHd.webp","../assets/cadeau-rood-deksel-DB7vJkgP.webp","../assets/cadeau-rood-dicht-DGZJgkwk.webp","../assets/cadeau-rood-open-CgqK9UxW.webp","../assets/comedy-BWiGfyxw.webp","../assets/diner-liVYZepq.webp","../assets/dorp-nSXro5RV.webp","../assets/haard-DeSSoXnz.webp","../assets/ijs-CstP3Lqw.webp","../assets/kanaal-D5rPV8GU.webp","../assets/ronde-1-CZZoPiG1.webp","../assets/ronde-2-BfsvFXts.webp","../assets/ronde-3-jCmrVqNx.webp","../assets/ronde-4-Dg0ZKNzo.webp","../assets/ronde-5-BD7v63bB.webp","../assets/takken-D6udwyk7.webp","../assets/groeneveld-software-kSLugFQt.webp"]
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
