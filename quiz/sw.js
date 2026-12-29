// Offline copy of the quiz page. vite.config.js fills in the two constants.
const VERSION = "54faaa1554"
const FILES = ["./","../assets/quiz-DT1bWtO9.js","../assets/opslag-BQ0KJ2bC.js","../assets/quiz-DQWZ7Qwp.css","../assets/titan-one-Cm8t3323.woff2","../assets/press-start-2p-Bysbw2JZ.woff2","../assets/alfa-slab-one-xZI0l6MJ.woff2","../assets/holtwood-one-sc-DEZXiPni.woff2","../assets/anton-BN8C3kLj.woff2","../assets/cinzel-decorative-qV0VkFzj.woff2","../assets/tilt-neon-BG3SBqnV.woff2","../assets/kanit-B5COOEx-.woff2","../assets/chango-3WsSfY8m.woff2","../assets/playwrite-nl-BqvV0ES_.woff2","../assets/jersey-10-DsSZal0O.woff2","../assets/familjen-grotesk-500-BeGxCfyd.woff2","../assets/bodoni-moda-B-zQbziw.woff2","../assets/limelight-TyVNdGFU.woff2","../assets/orbitron-1683n_Cz.woff2","../assets/familjen-grotesk-De9bGeDv.woff2","../assets/bart-DmuWmoDA.webp","../assets/elise-C2FcaiRm.webp","../assets/folker-BF0RXhIv.webp","../assets/gordijn-CmUM64rP.webp","../assets/ivan-OxWSqvU_.webp","../assets/jente-nHe1oaFF.webp","../assets/levi-BxsO24DO.webp","../assets/mattias-ByN0cXkq.webp","../assets/niek-BInCIywW.webp","../assets/thijs-Dicm23pB.webp","../assets/bart-YBtOqLY9.webp","../assets/elise-DoXHTx-J.webp","../assets/folker-Do10L1ky.webp","../assets/ivan-DvUpQs3N.webp","../assets/jente-ZsS93sjX.webp","../assets/levi-_CydMDsK.webp","../assets/mattias-BO-iQPRl.webp","../assets/niek-DbsrdFQH.webp","../assets/skyline-DJQ37sAs.webp","../assets/thijs-CsehIw3B.webp","../assets/vuurpijl-B2arZv_4.webp","../assets/bergtop-soqG9Llw.webp","../assets/boom-B5hwebGr.webp","../assets/cadeau-blauw-deksel-DySPNuCy.webp","../assets/cadeau-blauw-dicht-Dsnw44Ho.webp","../assets/cadeau-blauw-open-C_jJsquw.webp","../assets/cadeau-groen-deksel-Ce9RZQ-f.webp","../assets/cadeau-groen-dicht-C4osuNiL.webp","../assets/cadeau-groen-open-3obaGi5Z.webp","../assets/cadeau-ivoor-deksel-Fmjq_r5f.webp","../assets/cadeau-ivoor-dicht-DN6tSALN.webp","../assets/cadeau-ivoor-open-B-GT5yHd.webp","../assets/cadeau-rood-deksel-DB7vJkgP.webp","../assets/cadeau-rood-dicht-DGZJgkwk.webp","../assets/cadeau-rood-open-CgqK9UxW.webp","../assets/comedy-BWiGfyxw.webp","../assets/diner-liVYZepq.webp","../assets/dorp-nSXro5RV.webp","../assets/haard-DeSSoXnz.webp","../assets/ijs-CstP3Lqw.webp","../assets/kanaal-D5rPV8GU.webp","../assets/ronde-1-CZZoPiG1.webp","../assets/ronde-2-BfsvFXts.webp","../assets/ronde-3-jCmrVqNx.webp","../assets/ronde-4-Dg0ZKNzo.webp","../assets/ronde-5-BD7v63bB.webp","../assets/takken-D6udwyk7.webp","../assets/kersttrui-dennen-4mT_fNRr.webp","../assets/kersttrui-dorpje-CmjKIfmK.webp","../assets/kersttrui-noors-DQRTMax4.webp","../assets/kersttrui-ruiten-DHlShhIs.webp","../assets/middernacht-bubbels-B8xofpEN.webp","../assets/middernacht-stad-BAFy5Zwq.webp","../assets/middernacht-twaalf-DNSIOnrK.webp","../assets/middernacht-waaiers-tTI-lVtU.webp","../assets/quizavond-blokken-3edeeoou.webp","../assets/quizavond-cirkels-BpyYIiPm.webp","../assets/quizavond-lampen-D1cvE1AK.webp","../assets/quizavond-vragen-fk3koePq.webp","../assets/zeshoek-podium-jcpLNd-A.webp","../assets/zeshoek-raat-2Zi7zylP.webp","../assets/zeshoek-tunnel-EUdjdqAR.webp","../assets/ballonnen-CLMulXVS.webp","../assets/beker-CWrLs8p3.webp","../assets/club-Io672RQ-.webp","../assets/dak-Qhf6PfyB.webp","../assets/film-GU8rzN6y.webp","../assets/fles-C_lXAkaO.webp","../assets/gracht-ixLFTpUM.webp","../assets/kamer-DF1cRXwC.webp","../assets/klapbord-Bfasye_6.webp","../assets/klok-CNrasLdZ.webp","../assets/knaller-Br1br3CV.webp","../assets/loep-DZO7J9Hj.webp","../assets/microfoon-DW3fnkZT.webp","../assets/plaat-CqL2gJEG.webp","../assets/tekenen-tR6r1th1.webp","../assets/vraag-CF8mTpYC.webp","../assets/amira-DCCxJvgc.webp","../assets/beer-jbPKwnE3.webp","../assets/bram-DChED-R-.webp","../assets/finn-CHqYQL5P.webp","../assets/flamingo-pghn_1Qi.webp","../assets/gijs-CQqGFs7w.webp","../assets/greta-AOVgKQJi.webp","../assets/kikker-CypZzzOs.webp","../assets/koala-4xpcg9Jb.webp","../assets/konijn-CMNwe52b.webp","../assets/krokodil-CM3qasUW.webp","../assets/leeuw-DQwa95k1.webp","../assets/milan-DvvlaqOY.webp","../assets/noah-Cp3lv3Pz.webp","../assets/omar-BW1zOgkg.webp","../assets/panda-CWRvWGF2.webp","../assets/pinguin-DkNu-I6x.webp","../assets/ruby-UIKUofUu.webp","../assets/saar-CX8BPYIk.webp","../assets/tijger-58nZZG2x.webp","../assets/uil-DyADWpkN.webp","../assets/vos-W7aMsGQ2.webp","../assets/yuki-fCz-P6wX.webp","../assets/zoe-OZ8pknGh.webp","../assets/champagne-Rjg3-DV_.webp","../assets/dop-B4NMWCXh.webp","../assets/hangslot-CzIyAsJp.webp","../assets/kies-DKknp9Zf.webp","../assets/kroonluchter-DiO5664S.webp","../assets/moersleutel-xlJFqYcU.webp","../assets/oliebollen-zncMBop2.webp","../assets/solsleutel-CvBNFAxP.webp","../assets/sterretje-Ca8bteTO.webp","../assets/telefoon-P_Z_s8yb.webp","../assets/toetsenbord-DBDQcwaq.webp","../assets/vleugel-D6znBimA.webp","../assets/groeneveld-software-kSLugFQt.webp"]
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
