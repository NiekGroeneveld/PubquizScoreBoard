// The rules of a quiz evening, without any drawing or storage.
//
// `inhoud` is one quiz: rounds with questions. The evening is one flat list of
// steps (the loop), and the director's position is an index in it. The TV and
// the director derive everything from inhoud + the stored game data.

export const PAPIER = [
  ['rood', 'Rood'],
  ['groen', 'Groen'],
  ['ivoor', 'Wit'],
]
const LETTERS = 'ABCDEFGHIJKLMNOP'
export const letter = (i) => LETTERS[i]

export const SOORTEN = ['wie', 'meer', 'keuze', 'wijs', 'tekst', 'teken']

const regels = {
  wie: (p) => `${p} punten per goede persoon`,
  meer: (p) => `${p} punten per goed icoon`,
  keuze: (p) => `${p} punten voor het goede antwoord`,
  wijs: (p) => `${p} punten als je met de meesten meestemt`,
  tekst: (p) => `${p} punten voor het goede antwoord`,
  teken: (p) => `${p} punten per stem op jouw tekening`,
}
const STANDAARD = { wie: 50, meer: 50, keuze: 100, wijs: 50, tekst: 100, teken: 50 }
export const WINNAAR = 100
export const MISSIE = 200

const lijst = (woorden) =>
  woorden.length < 2 ? woorden.join('') : `${woorden.slice(0, -1).join(', ')} en ${woorden.at(-1)}`

// Fills in everything a question can leave out.
function maakVraag(ronde, vraag, r, v) {
  const q = { ...vraag, soort: ronde.soort, key: `r${r}v${v}`, nummer: v + 1 }
  if (q.soort === 'wie') {
    q.goed = [...new Set(vraag.berichten.map(([wie]) => wie))]
    q.slots = PAPIER.slice(0, q.goed.length)
    q.vraag ||= q.goed.length > 1 ? `Wie zijn ${lijst(q.slots.map((s) => s[1].toLowerCase()))}?` : 'Wie is dit?'
  }
  if (q.soort === 'meer') {
    q.plek = vraag.goed
    q.goed = Object.keys(vraag.goed).sort((a, b) => vraag.goed[a] - vraag.goed[b])
    q.vraag ||= 'Wie hadden dit nummer?'
  }
  return q
}

export function maakQuiz(inhoud) {
  let nummer = 0
  const rondes = inhoud.rondes.map((ronde, r) => {
    if (ronde.soort === 'missies') return { ...ronde, vragen: [] }
    const punten = ronde.punten ?? STANDAARD[ronde.soort]
    return {
      ...ronde,
      punten,
      nummer: ++nummer,
      regel: ronde.inzet ? 'Goed: je inzet erbij. Fout: je inzet eraf' : regels[ronde.soort](punten),
      vragen: ronde.vragen.map((v, i) => maakVraag(ronde, v, r, i)),
    }
  })
  const loop = [{ s: 'omslag' }, { s: 'join' }, { s: 'spelers' }]
  rondes.forEach((ronde, r) => {
    if (ronde.soort === 'missies') {
      loop.push({ s: 'missies', r })
      return
    }
    loop.push({ s: 'ronde', r })
    ronde.vragen.forEach((_, q) => {
      if (ronde.inzet) loop.push({ s: 'inzet', r, q })
      for (const f of ['lees', 'open', 'dicht', 'antw', ...(ronde.soort === 'teken' ? ['stem'] : []), 'goed']) {
        loop.push({ s: 'vraag', r, q, f })
      }
    })
    loop.push({ s: r === rondes.length - 1 ? 'eind' : 'stand', r })
  })
  if (loop.at(-1).s !== 'eind') loop.push({ s: 'eind' })
  return { ...inhoud, rondes, loop }
}

/* ---------- answers ---------- */
// An answer is stored as one string, because the database drops empty places
// in a list. "niek,,elise" is: red Niek, green not chosen yet, white Elise.
export function lees(soort, v) {
  if (v == null || v === '') return null
  if (soort === 'wie') return v.split(',').map((x) => x || null)
  if (soort === 'meer') return v.split(',')
  if (soort === 'teken') {
    try {
      return JSON.parse(v)
    } catch {
      return null
    }
  }
  return v
}
export function schrijf(soort, v) {
  if (v == null) return ''
  if (soort === 'wie') return v.map((x) => x || '').join(',')
  if (soort === 'meer') return v.join(',')
  if (soort === 'teken') return JSON.stringify(v)
  return String(v)
}
export function compleet(vraag, v) {
  const a = lees(vraag.soort, v)
  if (!a) return false
  if (vraag.soort === 'wie') return a.filter(Boolean).length === (vraag.slots?.length || vraag.aantal)
  if (vraag.soort === 'meer') return a.length === (vraag.goed?.length || vraag.aantal)
  if (vraag.soort === 'teken') return a.length > 0
  return true
}

const kaal = (t) =>
  String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')
function afstand(a, b) {
  let rij = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const vorige = rij
    rij = [i]
    for (let j = 1; j <= b.length; j++) {
      rij[j] = Math.min(vorige[j] + 1, rij[j - 1] + 1, vorige[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
  }
  return rij[b.length]
}
// A first guess for typed answers. The director has the last word.
export function lijktGoed(vraag, tekst) {
  const a = kaal(tekst)
  return [vraag.goed, ...(vraag.ook || [])].some((g) => {
    const b = kaal(g)
    return a === b || (b.length > 3 && (a.includes(b) || afstand(a, b) <= Math.floor(b.length / 5)))
  })
}

// The same mixed order on every screen, so an order never gives a name away.
export function hussel(spelers, key) {
  const getal = (s) => {
    let h = 2166136261
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
    return h >>> 0
  }
  return [...spelers].sort((a, b) => getal(key + a) - getal(key + b))
}

export const kiesInzet = (score) => {
  const basis = Math.max(score || 0, 100)
  return [0.1, 0.25, 0.5, 1].map((f) => Math.round((basis * f) / 10) * 10)
}

/* ---------- what is going on right now ---------- */
export const REGIE = { v: 0, i: 0, onth: 0, namen: true }

// Phones give three kinds of input; each has its own key in the data.
export const invoerKey = (st, vraag) =>
  !vraag ? null : st.s === 'inzet' ? `${vraag.key}-inzet` : st.f === 'stem' ? `${vraag.key}-stem` : vraag.key

export function maakBeeld(quiz, data, alleSpelers, regie) {
  const q = data.quiz
  const i = Math.min(regie.i, quiz.loop.length - 1)
  const st = quiz.loop[i]
  const ronde = st.r == null ? null : quiz.rondes[st.r]
  const vraag = st.q == null ? null : ronde.vragen[st.q]
  const spelers = alleSpelers.filter((id) => id !== quiz.spelleider && !data.nietMee[id])
  const tv = regie.tv || {}

  // After closing, only the frozen answers count.
  const record = (key, id) => (q.gesloten?.[key] ? q.vast : q.antw)?.[key]?.[id]
  const antwoord = (id) => vraag && record(vraag.key, id)?.v
  const inzet = (id) => vraag && Number(record(`${vraag.key}-inzet`, id)?.v ?? NaN)
  const stem = (id) => vraag && record(`${vraag.key}-stem`, id)?.v
  const stemmen = (id) => spelers.filter((x) => stem(x) === id).length
  const winnaar = vraag && q.winnaar?.[vraag.key]
  // The points the director gave for this question, 0 included.
  const oordeel = (id) => vraag && q.oordeel?.[vraag.key]?.[id]

  const heeft = (id) => {
    if (!vraag) return false
    if (st.s === 'inzet') return !Number.isNaN(inzet(id))
    if (st.f === 'stem') return Boolean(stem(id))
    return compleet(vraag, antwoord(id))
  }
  const meeste = () => {
    const telling = {}
    for (const id of spelers) if (antwoord(id)) telling[antwoord(id)] = (telling[antwoord(id)] || 0) + 1
    const m = Math.max(0, ...Object.values(telling))
    return { m, wie: Object.keys(telling).filter((k) => telling[k] === m) }
  }
  const inzetVan = (id) => inzet(id) || 0
  const maxPunten = (id) =>
    vraag.soort === 'wie' || vraag.soort === 'meer' ? vraag.goed.length * ronde.punten : ronde.inzet ? inzetVan(id) : ronde.punten
  // What the rules would give. It only counts once the director gives it.
  const voorstel = (id) => {
    if (vraag.soort === 'teken') return stemmen(id) * ronde.punten + (winnaar === id ? WINNAAR : 0)
    const a = lees(vraag.soort, antwoord(id))
    if (!a) return ronde.inzet ? -inzetVan(id) : 0
    if (vraag.soort === 'wie') return a.filter((x, n) => x === vraag.goed[n]).length * ronde.punten
    if (vraag.soort === 'meer') return a.filter((x) => vraag.goed.includes(x)).length * ronde.punten
    if (vraag.soort === 'keuze') return a === vraag.goed ? ronde.punten : 0
    if (vraag.soort === 'wijs') return meeste().wie.includes(a) ? ronde.punten : 0
    if (lijktGoed(vraag, a)) return maxPunten(id)
    return ronde.inzet ? -inzetVan(id) : 0
  }

  return {
    quiz, data, regie, i, st, ronde, vraag, spelers, tv, winnaar,
    fase: st.f || st.s,
    antwoord, inzet, stem, stemmen, oordeel, heeft, meeste, maxPunten, voorstel,
    nagekeken: spelers.length > 0 && spelers.every((id) => oordeel(id) != null),
    // Typed answers are judged one by one, unless the round says otherwise.
    kanNakijken: Boolean(vraag) && (ronde.nakijken || (vraag.soort === 'tekst' ? 'hand' : 'knop')) === 'knop',
    door: (id) => vraag && record(vraag.key, id)?.door,
    // The gifts of a chat question open one by one; the rest shows at once.
    onthuld: st.f === 'goed' && (vraag.soort !== 'wie' || regie.onth >= vraag.goed.length),
    volgorde: vraag ? hussel(spelers, vraag.key) : spelers,
    score: (id) => data.scores[id] || 0,
    binnen: (id) => Boolean(q.wie?.[id] || q.geenTel?.[id]),
    geenTel: (id) => Boolean(q.geenTel?.[id]),
    online: (id) => data.verbonden && Boolean(q.online?.[id]),
    missie: (id) => q.missie?.[id],
  }
}

export const zoveelStemmen = (n) => (n === 1 ? '1 stem' : `${n} stemmen`)

export function goedTekst(b, naam) {
  const { vraag } = b
  switch (vraag.soort) {
    case 'wie':
      return vraag.goed.length > 1 ? vraag.goed.map((g, i) => `${vraag.slots[i][1]} is ${naam(g)}`).join(', ') : naam(vraag.goed[0])
    case 'meer':
      return vraag.goed.map(naam).join(', ')
    case 'keuze':
      return `${vraag.goed}, ${vraag.opties[LETTERS.indexOf(vraag.goed)]}`
    case 'wijs':
      return b.meeste().wie.map(naam).join(' en ') || 'nog geen stemmen'
    case 'teken':
      return b.winnaar ? naam(b.winnaar) : 'de zaal stemt, of jij kiest'
    default:
      return vraag.goed
  }
}
