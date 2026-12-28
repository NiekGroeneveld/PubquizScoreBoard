// Short sound effects, made in the browser: no files and no rights. They play
// from the director's window, because a browser only allows sound in a window
// somebody clicked in.
import { GRAPPEN } from './grappen'

let ctx = null
let gezien = null

export function maakWakker() {
  try {
    // Safari can leave a sound clock standing still, for example after another
    // speaker or TV was connected. Then only a new one helps.
    const nu = performance.now()
    if (ctx?.state === 'running') {
      if (gezien?.ctx === ctx && nu - gezien.nu > 1000 && ctx.currentTime === gezien.tijd) {
        ctx.close()
        ctx = null
      } else if (gezien?.ctx !== ctx || ctx.currentTime !== gezien.tijd) gezien = { ctx, nu, tijd: ctx.currentTime }
    }
    ctx ??= new (window.AudioContext || window.webkitAudioContext)()
    ctx.resume().catch(() => {})
  } catch {
    // No sound on this device; the quiz works without.
  }
}

// A bell: a few partials that ring out.
function bel(toon, na = 0, volume = 0.12, duur = 0.9, uit = ctx.destination) {
  const t = ctx.currentTime + na
  for (const [maal, sterkte] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) {
    const bron = ctx.createOscillator()
    const klank = ctx.createGain()
    const eind = t + duur / Math.sqrt(maal)
    bron.frequency.value = toon * maal
    klank.gain.setValueAtTime(0, t)
    klank.gain.linearRampToValueAtTime(volume * sterkte, t + 0.006)
    klank.gain.exponentialRampToValueAtTime(0.0001, eind)
    bron.connect(klank).connect(uit)
    bron.start(t)
    bron.stop(eind)
  }
}

// Sleigh bells: a short burst of high noise.
function rinkel(na = 0, volume = 0.07, uit = ctx.destination) {
  const ruis = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate)
  const x = ruis.getChannelData(0)
  for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.exp(-i / (x.length / 5))
  const bron = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const klank = ctx.createGain()
  bron.buffer = ruis
  filter.type = 'bandpass'
  filter.frequency.value = 8200
  filter.Q.value = 2
  klank.gain.value = volume * 4
  bron.connect(filter).connect(klank).connect(uit)
  bron.start(ctx.currentTime + na)
}

// A drum or a clap: noise through one filter.
function tik(na, { hz = 180, duur = 0.09, volume = 0.3, q = 0.8, uit = ctx.destination } = {}) {
  const ruis = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duur), ctx.sampleRate)
  const x = ruis.getChannelData(0)
  for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.exp(-i / (x.length / 4))
  const bron = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const klank = ctx.createGain()
  bron.buffer = ruis
  filter.type = 'bandpass'
  filter.frequency.value = hz
  filter.Q.value = q
  klank.gain.value = volume
  bron.connect(filter).connect(klank).connect(uit)
  bron.start(ctx.currentTime + na)
}

const KLANK = {
  // Two drums and a cymbal, after a joke.
  grappig() {
    tik(0, { hz: 170, duur: 0.16, volume: 1.4 })
    tik(0.2, { hz: 120, duur: 0.2, volume: 1.6 })
    tik(0.48, { hz: 7000, duur: 0.9, volume: 0.5, q: 0.4 })
  },
  cadeau() {
    ;[523, 659, 784, 1047, 1319].forEach((f, i) => bel(f, i * 0.11, 0.1, 1.1))
    for (let i = 0; i < 6; i++) rinkel(0.2 + i * 0.14, 0.05)
  },
  kolen() {
    ;[392, 370, 349, 262].forEach((f, i) => bel(f, i * 0.24, 0.13, i === 3 ? 1.4 : 0.5))
    tik(0.95, { hz: 90, duur: 0.4, volume: 2 })
  },
  applaus() {
    for (let i = 0; i < 260; i++) {
      const t = Math.random() * 3.2
      tik(t, { hz: 1100 + Math.random() * 1600, duur: 0.035, volume: 0.22 * Math.min(1, t * 3, (3.4 - t) * 1.2) })
    }
  },
  // A roll that waits for what comes next.
  roffel() {
    for (let t = 0; t < 5; t += 0.045) tik(t, { hz: 200, duur: 0.08, volume: 0.2 + t * 0.2 })
  },
  trom() {
    for (let t = 0; t < 2.6; t += 0.045) tik(t, { hz: 210, duur: 0.08, volume: 0.25 + t * 0.35 })
    tik(2.7, { hz: 5000, duur: 1.2, volume: 0.7, q: 0.3 })
    tik(2.7, { hz: 100, duur: 0.3, volume: 2 })
  },
  open() {
    rinkel()
    rinkel(0.1)
    bel(1047, 0.12, 0.08)
    bel(1568, 0.2, 0.07)
  },
  toon() {
    rinkel(0, 0.05)
    bel(784, 0.03, 0.06, 0.5)
  },
  tik: () => bel(1319, 0, 0.05, 0.14),
  dicht() {
    bel(523, 0, 0.12, 1.1)
    bel(392, 0.16, 0.12, 1.3)
  },
  goed: () => [523, 659, 784, 1047].forEach((f, i) => bel(f, i * 0.09, 0.1)),
  punten() {
    bel(1319, 0, 0.07, 0.4)
    bel(1760, 0.08, 0.07, 0.6)
  },
  winnaar() {
    tik(0, { hz: 5000, duur: 1.6, volume: 0.7, q: 0.3 })
    tik(0, { hz: 100, duur: 0.4, volume: 2 })
    for (const [f, t] of [[523, 0], [523, 0.16], [523, 0.32], [659, 0.48], [784, 0.8], [659, 1.05], [784, 1.2], [1047, 1.45]]) bel(f, t, 0.12, 1.2)
    for (let i = 0; i < 14; i++) rinkel(i * 0.16, 0.05)
  },
}

// Gives false when this window may not make sound (yet).
export function speel(naam) {
  if (ctx?.state !== 'running') return false
  KLANK[naam]?.()
  return true
}
export const magGeluid = () => ctx?.state === 'running'

// Safari wants a real click or key before it lets a page play a video with
// sound, and it counts only when something plays right then: a moment of silence.
const STILTE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='
let stilte = null
export function wekMetKlik() {
  const wek = () => {
    maakWakker()
    if (stilte) return
    stilte = new Audio(STILTE)
    stilte.play().catch(() => {})
  }
  const soorten = ['pointerdown', 'click', 'keydown']
  soorten.forEach((s) => window.addEventListener(s, wek, true))
  return () => soorten.forEach((s) => window.removeEventListener(s, wek, true))
}

// "Jingle Bells", over and over until the returned function is called. The
// melody is from 1857, so it is free to use. Each note: [midi, beats].
const DEUN = [
  [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
  [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5], [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
  [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
  [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5], [79, 1], [79, 1], [77, 1], [74, 1], [72, 4],
]
// The lowest note of every bar.
const BAS = [48, 48, 48, 48, 53, 48, 50, 43, 48, 48, 48, 48, 53, 48, 43, 48]
const TEL = 0.29
const hertz = (midi) => 440 * 2 ** ((midi - 69) / 12)

// Gives null when this window may not make sound yet.
export async function kerstdeun() {
  maakWakker()
  // Waits only shortly: without a click in this window it never starts.
  await Promise.race([ctx?.resume(), new Promise((r) => setTimeout(r, 300))])
  if (ctx?.state !== 'running') return null
  const uit = ctx.createGain()
  uit.connect(ctx.destination)
  const lengte = BAS.length * 4 * TEL
  const ronde = (na) => {
    let tel = 0
    for (const [midi, duur] of DEUN) {
      bel(hertz(midi), na + tel * TEL, 0.13, 0.5 + duur * TEL, uit)
      tel += duur
    }
    BAS.forEach((midi, maat) => {
      for (let i = 0; i < 4; i++) {
        const t = na + (maat * 4 + i) * TEL
        rinkel(t, i % 2 ? 0.05 : 0.03, uit)
        // Low note, then the chord above it.
        if (i % 2 === 0) bel(hertz(midi), t, 0.12, 0.5, uit)
        else for (const op of midi === 50 ? [12, 15, 19] : [12, 16, 19]) bel(hertz(midi + op), t, 0.03, 0.35, uit)
      }
    })
  }
  const begin = ctx.currentTime
  let n = 0
  const plan = () => ronde(begin + 0.05 + n++ * lengte - ctx.currentTime)
  plan()
  const klok = setInterval(plan, lengte * 1000 - 500)
  return () => {
    clearInterval(klok)
    uit.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
    setTimeout(() => uit.disconnect(), 800)
  }
}

// What there is to hear about a moment, and which sound fits the change from
// one moment to the next. Every way of moving on sounds the same like this.
export const moment = (b) => ({
  i: b.i,
  fase: b.fase,
  onth: b.regie.onth,
  klaar: b.onthuld,
  finale: b.finale?.nu.s,
  optv: Object.values(b.tv).filter(Boolean).length,
  punten: b.data.regels.length,
  genoemd: b.lijst?.gevonden?.size || Object.keys(b.lijst?.open || {}).length,
  uit: b.lijst?.uit.length || 0,
  grap: b.data.quiz.grap || null,
})
export function klankVoor(van, naar) {
  if (naar.grap?.t > (van.grap?.t || 0)) return GRAPPEN[naar.grap.soort]?.klank || null
  if (naar.i < van.i) return null
  if (naar.i > van.i) {
    if (naar.fase === 'goed') return naar.klaar ? 'goed' : 'open'
    return { eind: 'toon', dicht: 'dicht', antw: 'toon', ronde: 'toon' }[naar.fase] || null
  }
  if (naar.fase === 'goed' && naar.onth > van.onth) return naar.klaar ? 'goed' : 'open'
  if (naar.fase === 'overzicht' && naar.onth > van.onth) return naar.onth > 1 ? 'open' : 'toon'
  if (naar.finale && naar.onth > van.onth) return { plek: 'open', trom: 'roffel', duel: 'roffel', winnaar: 'winnaar' }[naar.finale] || 'toon'
  if (naar.optv > van.optv) return 'toon'
  if (naar.genoemd > van.genoemd) return 'goed'
  if (naar.uit > van.uit) return 'dicht'
  return naar.punten > van.punten ? 'punten' : null
}

// The sound of a video file, read once. Gives a function that plays it from a
// moment on: { begin(): where it is now, stop() }. The last three stay, for a
// video that is played again and its answer.
const sporen = new Map()
export function geluidspoor(naam, blob) {
  const oud = sporen.get(naam)
  if (oud?.maat === blob.size) return oud.klaar
  maakWakker()
  const lees = async () => {
    const klank = await ctx.decodeAudioData(await blob.arrayBuffer())
    return (plek) => {
      if (ctx.state !== 'running' || plek >= klank.duration) return {}
      const bron = ctx.createBufferSource()
      bron.buffer = klank
      bron.connect(ctx.destination)
      const van = ctx.currentTime
      bron.start(0, Math.max(0, plek))
      return {
        begin: () => plek + ctx.currentTime - van,
        stop: () => {
          bron.stop()
          bron.disconnect()
        },
      }
    }
  }
  const klaar = lees()
  klaar.catch(() => sporen.delete(naam))
  sporen.set(naam, { maat: blob.size, klaar })
  while (sporen.size > 3) sporen.delete(sporen.keys().next().value)
  return klaar
}
