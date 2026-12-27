// Short sound effects, made in the browser: no files and no rights. They play
// from the director's window, because a browser only allows sound in a window
// somebody clicked in.
let ctx = null

export function maakWakker() {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)()
    ctx.resume()
  } catch {
    // No sound on this device; the quiz works without.
  }
}

// A bell: a few partials that ring out.
function bel(toon, na = 0, volume = 0.12, duur = 0.9) {
  const t = ctx.currentTime + na
  for (const [maal, sterkte] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) {
    const bron = ctx.createOscillator()
    const klank = ctx.createGain()
    const eind = t + duur / Math.sqrt(maal)
    bron.frequency.value = toon * maal
    klank.gain.setValueAtTime(0, t)
    klank.gain.linearRampToValueAtTime(volume * sterkte, t + 0.006)
    klank.gain.exponentialRampToValueAtTime(0.0001, eind)
    bron.connect(klank).connect(ctx.destination)
    bron.start(t)
    bron.stop(eind)
  }
}

// Sleigh bells: a short burst of high noise.
function rinkel(na = 0, volume = 0.07) {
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
  bron.connect(filter).connect(klank).connect(ctx.destination)
  bron.start(ctx.currentTime + na)
}

const KLANK = {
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
    for (const [f, t] of [[523, 0], [523, 0.16], [523, 0.32], [659, 0.48], [784, 0.8], [659, 1.05], [784, 1.2], [1047, 1.45]]) bel(f, t, 0.12, 1.2)
    for (let i = 0; i < 14; i++) rinkel(i * 0.16, 0.05)
  },
}

export function speel(naam) {
  if (ctx?.state === 'running') KLANK[naam]()
}

// What there is to hear about a moment, and which sound fits the change from
// one moment to the next. Every way of moving on sounds the same like this.
export const moment = (b) => ({
  i: b.i,
  fase: b.fase,
  onth: b.regie.onth,
  klaar: b.onthuld,
  optv: Object.values(b.tv).filter(Boolean).length,
  punten: b.data.regels.length,
})
export function klankVoor(van, naar) {
  if (naar.i < van.i) return null
  if (naar.i > van.i) {
    if (naar.fase === 'goed') return naar.klaar ? 'goed' : 'open'
    return { eind: 'winnaar', dicht: 'dicht', antw: 'toon', ronde: 'toon' }[naar.fase] || null
  }
  if (naar.fase === 'goed' && naar.onth > van.onth) return naar.klaar ? 'goed' : 'open'
  if (naar.optv > van.optv) return 'toon'
  return naar.punten > van.punten ? 'punten' : null
}
