// The rules of a quiz evening, without any drawing or storage.
//
// `inhoud` is one quiz: rounds with questions. The evening is one flat list of
// steps (the loop), and the director's position is an index in it. The TV and
// the director derive everything from inhoud + the stored game data.
import { maakFinale } from './finale'
import { typStand } from './lijst'
import { afstand, kaal } from './tekst'
import { stemming } from './stemmen'
import { instVan, lijstTypt, metMin, regelsVan, teltVan } from './afspraken'
import { SPELERS, spelersVan } from '../spelers'
import { isBrief, leesBrief } from './slot'
import { goedeLetters, letter, LETTERS, soortVan } from './soorten'

export { goedeLetters, letter, LETTERS, soortVan }

export const PAPIER = [
  ['rood', 'Rood'],
  ['groen', 'Groen'],
  ['ivoor', 'Wit'],
  ['blauw', 'Blauw'],
]
// Videos and photos stay on the director's computer; a quiz has only names.
export const FILM = /\.(mov|mp4|m4v|webm)$/i
// A video can also be a link to YouTube. Then it needs the internet.
export const youtubeId = (naam) => /^https:\/\/(?:www\.youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([\w-]{11})(?![\w-])/.exec(naam || '')?.[1] || null
export const heeftFilm = (vraag) => Boolean(vraag?.media?.some((naam) => FILM.test(naam) || youtubeId(naam)))
// Nobody reads while they watch: the video comes first, on its own, and then
// the question. With several videos to choose from the question has to be there.
export const filmEerst = (vraag) => heeftFilm(vraag) && vraag.media.length === 1 && !vraag.hints && !vraag.opdracht
// The whole video, with how it ends. It plays before anybody's answer is shown.
export const heelFilm = (vraag) => filmEerst(vraag) && (!vraag.antwoordfoto || heeftFilm({ media: [vraag.antwoordfoto] }))

// Extra points for an exercise that nobody guessed. With everyone there, less
// the director and the player, that makes 10.
const ONGERADEN = 3

// A song this high in someone's list is worth double, for finding that person.
const DUBBEL = 3
export const isDubbel = (vraag, id) => vraag.plek?.[id] <= DUBBEL

const METBEELD = ['meer', 'keuze', 'wijs', 'tekst', 'rang', 'lijst']

// Almost right.
export const half = (n) => (n > 1 ? Math.floor(n / 2) : n)
const pt = (p) => `${p} ${p === 1 ? 'punt' : 'punten'}`
const alles = (n) => (n ? `. Alles goed: ${n} extra` : '')

const regels = {
  wie: (p, o) => `${pt(p)} per goede persoon${alles(o.alles)}`,
  meer: (p, o) => `${pt(p)} per ${o.kaal ? 'goede naam' : 'goed icoon'}. In iemands top ${DUBBEL}? Dan ${2 * p}${alles(o.alles)}`,
  keuze: (p) => `${pt(p)} voor het goede antwoord`,
  wijs: (p) => `${pt(p)} als je met de meesten meestemt`,
  tekst: (p) => `${pt(p)} voor het goede antwoord`,
  hints: (p) => `${pt(p)} als je weet waar de drie plaatjes naartoe wijzen`,
  teken: (p) => `${p} ${p === 1 ? 'punt' : 'punten'} per stem op jouw tekening`,
  rang: (p, o) => `Goede plek: ${pt(p)}${o.naast ? `. Eén plek ernaast: ${o.naast}` : ''}${alles(o.alles)}`,
  opdracht: (p, { raders }) => `Goed geraden: ${pt(p)}. Raadt niemand jou: ${raders + ONGERADEN}`,
  schets: (p) => `${p} punten als je het raadt. Je tekening zelf: ${p}, ${half(p)} of 0`,
  video: (p) => `${pt(p)} voor het goede antwoord`,
  foto: (p) => `${pt(p)} voor het goede antwoord`,
  lijst: (p, { bonus }) => `Noem er één. Goed: ${p} ${p === 1 ? 'punt' : 'punten'} en je blijft. Fout: je ligt eruit. Laatste over: ${bonus} extra`,
  orde: () => 'De beste krijgt de meeste punten, elke plek lager 2 minder',
}
// The same small scale in every round: 2 is right, 1 almost, 0 wrong.
const STANDAARD = { teken: 1, lijst: 1 }
const PUNTEN = 2
export const WINNAAR = 2
// Extra in a "lijst" round, for whoever is the last one in.
const LAATSTE = 2

const lijst = (woorden) =>
  woorden.length < 2 ? woorden.join('') : `${woorden.slice(0, -1).join(', ')} en ${woorden.at(-1)}`

// Fills in everything a question can leave out.
function maakVraag(ronde, vraag, r, v, naam, isSpeler) {
  const q = { ...vraag, soort: soortVan(ronde, vraag), key: `r${r}v${v}`, nummer: v + 1 }
  // A picture fits next to the question only for these kinds.
  q.beeld = METBEELD.includes(q.soort) ? vraag.beeld || ronde.beeld : undefined
  // How people answer a question with a video or photo follows from the answer.
  if (q.soort === 'video' || q.soort === 'foto') {
    q.media = vraag.bestanden || [vraag.bestand]
    if (vraag.bestanden) q.opties ||= vraag.bestanden.map((_, i) => `Foto ${letter(i)}`)
    const wie = [vraag.goed].flat()
    q.soort = q.opties ? 'keuze' : wie.every(isSpeler) ? 'meer' : 'tekst'
    if (q.soort === 'meer') q.goed = wie
    return q
  }
  // Pictures that point at one word. They open one by one, then people type.
  if (q.soort === 'hints') Object.assign(q, { soort: 'tekst', vraag: vraag.vraag || 'Wat hebben deze plaatjes met elkaar te maken?' })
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
  if (q.soort === 'rang') {
    q.goed = vraag.volgorde
    // Words instead of people: shown in a mixed order, each with a letter,
    // because an answer cannot hold a comma.
    if (!q.goed.every(isSpeler)) {
      q.woorden = hussel(vraag.volgorde, q.key)
      q.goed = vraag.volgorde.map((x) => letter(q.woorden.indexOf(x)))
    }
    // The amounts as bars, to put the names or words on. Only how long they are
    // goes to the phones, and a short one stays long enough to see.
    if (vraag.balken || q.woorden) q.balken = vraag.volgorde.map((_, i) => (vraag.balken ? Math.max(6, Math.round((vraag.waarden[i] / vraag.waarden[0]) * 100)) : 100))
  }
  if (q.soort === 'lijst') q.regels = vraag.lijst.map((x) => (typeof x === 'string' ? { naam: x } : x))
  // Questions about one player (van). That player does not guess.
  if (q.soort === 'opdracht') Object.assign(q, { soort: 'tekst', opdracht: true, van: q.speler, vraag: `Wat was de opdracht van ${naam(q.speler)}?` })
  if (q.soort === 'schets') {
    if (q.geheim) Object.assign(q, { soort: 'teken', vraag: 'Teken wat er op je telefoon staat' })
    else Object.assign(q, { soort: 'tekst', tekening: `r${r}v0`, van: q.speler, vraag: `Wat tekende ${naam(q.speler)}?` })
  }
  return q
}

// Everyone draws at once; then each drawing is a question of its own.
const schetsVragen = ({ geheim }) => [{ geheim }, ...Object.entries(geheim).map(([speler, goed]) => ({ speler, goed }))]

// The question of a step: one of the round, or one of its examples (st.x).
export const vraagVan = (quiz, st) => {
  const ronde = quiz.rondes[st?.r]
  return (st?.x != null ? ronde.voorbeelden[st.x] : st?.q != null ? ronde.vragen[st.q] : null) || null
}
export const alleVragen = (quiz) => quiz.rondes.flatMap((r) => [...r.voorbeelden, ...r.vragen])

export function maakQuiz(inhoud, naam = (id) => id) {
  let nummer = 0
  const spelers = spelersVan(inhoud)
  const isSpeler = (id) => spelers.some((s) => s.id === id)
  // Everyone but the director, if that is one of them, and the player it is about.
  const raders = spelers.filter((s) => s.id !== inhoud.spelleider).length - 1
  // The separate missions round of the first version is now "opdracht".
  const rondes = inhoud.rondes.filter((ronde) => ronde.soort !== 'missies').map((ronde, r) => {
    const punten = ronde.punten ?? STANDAARD[ronde.soort] ?? PUNTEN
    const bonus = ronde.bonus ?? LAATSTE
    const naast = ronde.naast ?? (ronde.soort === 'rang' ? half(punten) : 0)
    const beurt = ronde.beurt ?? punten
    const vragen = ronde.soort === 'schets' ? schetsVragen(ronde) : ronde.vragen || []
    return {
      ...ronde,
      punten,
      bonus,
      naast,
      beurt,
      alles: ronde.alles ?? 0,
      nummer: ++nummer,
      regelMet: (w) => (ronde.inzet ? 'Goed: je inzet erbij. Fout: je inzet eraf' : regels[ronde.soort](ronde.soort === 'lijst' ? w.beurt : w.punten, { ...w, raders, kaal: inhoud.iconen === false })),
      vragen: vragen.map((v, i) => maakVraag(ronde, v, r, i, naam, isSpeler)),
      // Examples can be of another kind than the round, and never give points.
      voorbeelden: (ronde.voorbeeld || []).map((v, i) => ({ ...maakVraag({ ...ronde, soort: v.soort || ronde.soort }, v.iedereen ? { ...v, goed: {} } : v, r, i, naam, isSpeler), key: `r${r}x${i}`, plek: null })),
    }
  })
  const loop = [{ s: 'omslag' }, { s: 'join' }, { s: 'spelers' }]
  rondes.forEach((ronde, r) => {
    loop.push({ s: 'ronde', r })
    // Played in another app; the score stays on the TV, so it needs no "stand".
    if (ronde.soort === 'orde') {
      loop.push({ s: 'orde', r })
      if (r === rondes.length - 1) loop.push({ s: 'eind' })
      return
    }
    const fasenVan = (vraag) => (vraag.soort === 'lijst' ? [...(vraag.beeld ? ['lees'] : []), 'lijst'] : vraag.geheim ? ['lees', 'open'] : ['lees', 'open', 'dicht', 'antw', ...(vraag.soort === 'teken' ? ['stem'] : []), 'goed'])
    ronde.voorbeelden.forEach((vraag, x) => fasenVan(vraag).forEach((f) => loop.push({ s: 'vraag', r, x, f })))
    ronde.vragen.forEach((vraag, q) => {
      if (ronde.inzet) loop.push({ s: 'inzet', r, q })
      for (const f of fasenVan(vraag)) {
        loop.push({ s: 'vraag', r, q, f })
      }
    })
    loop.push({ s: r === rondes.length - 1 ? 'eind' : 'stand', r })
  })
  if (loop.at(-1).s !== 'eind') loop.push({ s: 'eind' })
  return { ...inhoud, titel: titelVan(inhoud), rondes, loop }
}

// What stands on the first slide. The Boys Quiz has no list of players.
export const titelVan = (inhoud) => inhoud.titel || (inhoud.spelers ? inhoud.naam : 'The Boys Quiz - 2026')
// How many pictures of a "hints" question are on the TV on this step.
export const hintsOpen = (b) => (!b.vraag?.hints ? 0 : b.fase === 'lees' ? Math.min(b.vraag.hints.length, Math.max(1, b.regie.onth)) : b.vraag.hints.length)

/* ---------- answers ---------- */
// An answer is stored as one string, because the database drops empty places
// in a list. "niek,,elise" is: red Niek, green not chosen yet, white Elise.
export function lees(soort, v) {
  if (v == null || v === '') return null
  if (soort === 'wie') return v.split(',').map((x) => x || null)
  if (soort === 'meer' || soort === 'rang') return v.split(',')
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
  if (soort === 'meer' || soort === 'rang') return v.join(',')
  if (soort === 'teken') return JSON.stringify(v)
  return String(v)
}
export function compleet(vraag, v) {
  const a = lees(vraag.soort, v)
  if (!a) return false
  if (vraag.soort === 'wie') return a.filter(Boolean).length === (vraag.slots?.length || vraag.aantal)
  if (vraag.soort === 'meer' || vraag.soort === 'rang') return a.filter(Boolean).length === (vraag.goed?.length || vraag.aantal)
  if (vraag.soort === 'keuze') return a.split(',').length === (vraag.goed ? goedeLetters(vraag).length : vraag.aantal || 1)
  if (vraag.soort === 'teken') return a.length > 0
  return true
}

// A first guess for typed answers. The director has the last word.
export function lijktGoed(vraag, tekst) {
  const a = kaal(tekst)
  return [vraag.goed, ...(vraag.ook || [])].filter(Boolean).some((g) => {
    const b = kaal(g)
    return a === b || (b.length > 3 && (a.includes(b) || afstand(a, b) <= Math.floor(b.length / 5)))
  })
}

// Words that say nothing about what an answer means.
const VUL = new Set('aan als bij dan dat deze die dit door een elk elke en er ermee geen haar heb heeft hem het hij iemand iets ik in is je jij jouw kan maar met minstens moet moest naar niet nog nu of om ook op over te tegen tot uit van veel voor waar was wat we wel wie worden wordt ze zeg zei zeggen zelf zich zijn zo zonder'.split(' '))
const woorden = (t) =>
  String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/)
    .filter((w) => (w.length > 2 || /\d/.test(w)) && !VUL.has(w))
// "vraag" and "vragen" both become "vrag".
const stam = (w) => w.replace(/(aa|ee|oo|uu)/g, (x) => x[0]).replace(/(en|je|e|s|t)$/, '')
// "boek" and "boeken", or a typo.
function zelfdeWoord(a, b) {
  const kort = Math.min(a.length, b.length)
  if (a === b) return true
  if (kort < 4) return false
  if (stam(a) === stam(b)) return true
  let n = 0
  while (n < kort && a[n] === b[n]) n++
  return n >= Math.min(5, kort) || afstand(a, b) <= Math.floor(kort / 5)
}
// How good typed words look: 1 is right, a half almost, 0 wrong. People write
// the same thing in their own words, so what counts is the words that say
// something. It is a suggestion: the director gives the points.
export function schatting(vraag, tekst) {
  if (!tekst) return 0
  if (lijktGoed(vraag, tekst)) return 1
  const alles = woorden(tekst)
  const bekend = woorden(vraag.vraag || '')
  const nieuw = (rij) => [...new Set(rij)].filter((w) => !bekend.includes(w))
  const gok = nieuw(alles)
  return Math.max(0, ...[vraag.goed, ...(vraag.ook || [])].filter(Boolean).map((goed) => {
    const doel = nieuw(woorden(goed))
    const raak = doel.filter((w) => gok.some((x) => zelfdeWoord(w, x))).length
    if (!raak) return 0
    const eigen = gok.filter((x) => doel.some((w) => zelfdeWoord(w, x))).length / gok.length
    const deel = raak / doel.length
    if (deel >= (doel.length > 4 ? 0.6 : 0.75) || (doel.length > 4 && raak > 1 && deel >= 0.2 && eigen >= 0.5)) return 1
    return 0.5
  }))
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
  const basis = Math.max(score || 0, 10)
  return [0.1, 0.25, 0.5, 1].map((f) => Math.max(1, Math.round(basis * f)))
}

export const ordePunten = (aantal, i) => (aantal - i) * 2

// In a list: a line nobody gets the points for.
export const NIEMAND = '-'

// Everyone names one answer in turn. Right shows it and keeps you in, wrong puts
// you out, until one is left or the whole list is shown. All that is stored is
// the list of turns, "ivan=3,thijs=x": who named which line, x is wrong. So
// undo is taking the last turn off. The director can also give a line to
// someone else, or show one that nobody named.
export function lijstStand(vraag, ronde, spelers, { beurten = '', beurt, toon = false, klaar = false } = {}, een = 1) {
  const gedaan = beurten ? beurten.split(',').map((x) => x.split('=')) : []
  const open = {}
  const uit = []
  for (const [id, wat] of gedaan) {
    if (wat === 'x') uit.push(id)
    else open[wat] = id
  }
  // The next question starts with the next player.
  const van = (vraag.nummer - 1) % Math.max(1, spelers.length)
  const rij = [...spelers.slice(van), ...spelers.slice(0, van)]
  const nog = rij.filter((id) => !uit.includes(id))
  const alles = vraag.regels.every((_, n) => open[n])
  const af = nog.length < 2 || alles
  const na = rij.indexOf(gedaan.findLast(([id]) => id !== NIEMAND)?.[0]) + 1
  const volgende = [...rij.slice(na), ...rij.slice(0, na)].find((id) => nog.includes(id))
  const goed = (id) => gedaan.filter(([wie, wat]) => wie === id && wat !== 'x').length
  const eerste = (id) => open[0] === id
  const genoemd = (id) => (goed(id) + (eerste(id) ? een - 1 : 0)) * ronde.punten
  return {
    gedaan, open, uit, nog, alles, af, toon, klaar, goed, eerste, genoemd,
    beurt: af || toon ? null : nog.includes(beurt) ? beurt : volgende,
    punten: (id) => genoemd(id) + (nog.includes(id) ? ronde.bonus : 0),
  }
}

/* ---------- what is going on right now ---------- */
export const REGIE = { v: 0, i: 0, onth: 0, namen: true }

// Phones give several kinds of input; each has its own key in the data.
export const invoerKey = (st, vraag) =>
  !vraag ? null : st.s === 'inzet' ? `${vraag.key}-inzet` : st.f === 'stem' ? `${vraag.key}-stem` : st.f === 'lees' && vraag.opdracht ? `${vraag.key}-bet` : vraag.key

// Questions the phones can answer while they are still being read. A drawing is
// not one: its subject is a secret, and the slide before it says so.
export const kanMeteen = (st, vraag) => st?.f === 'lees' && Boolean(vraag) && vraag.soort !== 'lijst' && !vraag.geheim

// A ranking can leave people out.
export const kandidaten = (vraag) => (vraag.woorden ? vraag.woorden.map((_, i) => letter(i)) : vraag.namen || SPELERS.map((s) => s.id).filter((id) => vraag.goed.includes(id)))

// How many times "next" it takes to show the whole right answer.
export const stappen = (vraag) => (vraag.soort === 'wie' || vraag.soort === 'rang' ? vraag.goed.length : 1)

// The senders of an example are 1, 2, ...: each becomes the player most people
// chose. Before the answers are in, anyone will do.
function metMeeste(vraag, spelers, vast) {
  const goed = []
  vraag.goed.forEach((_, n) => {
    const stemmen = (id) => Object.values(vast || {}).filter((a) => lees('wie', a.v)?.[n] === id).length
    const rij = hussel(spelers, vraag.key).filter((id) => !goed.includes(id))
    goed.push(rij.sort((a, b) => stemmen(b) - stemmen(a))[0])
  })
  return { ...vraag, gekozen: Boolean(vast), goed, berichten: vraag.berichten.map(([wie, ...rest]) => [goed[vraag.goed.indexOf(wie)], ...rest]) }
}

export function maakBeeld(quiz, data, alleSpelers, regie) {
  const q = data.quiz
  const i = Math.min(regie.i, quiz.loop.length - 1)
  const st = quiz.loop[i]
  const ruweRonde = st.r == null ? null : quiz.rondes[st.r]
  const spelers = alleSpelers.filter((id) => id !== quiz.spelleider && !data.nietMee[id])
  const tv = regie.tv || {}

  // After closing, only the frozen answers count.
  const record = (key, id) => (q.gesloten?.[key] ? q.vast : q.antw)?.[key]?.[id]
  // The exercise a player did: one of the card, or the letter after those, for
  // one they made up.
  const betVan = (v) => (v?.opdracht ? record(`${v.key}-bet`, v.van)?.v : null)
  const vb = st.x != null
  let basis = vraagVan(quiz, st)
  // An example names nobody: everyone is right, or whoever most people chose.
  if (basis?.namen) basis = { ...basis, gasten: (quiz.gasten || []).filter((g) => basis.namen.includes(g.id)) }
  if (basis?.iedereen) basis = { ...basis, goed: spelers }
  if (basis?.meeste) basis = metMeeste(basis, spelers, q.gesloten?.[basis.key] ? q.vast?.[basis.key] : null)
  // What the director set for tonight, and what that means for this question.
  const inst = instVan(regie.inst, st.r)
  const telt = teltVan(q, inst, st, basis, ruweRonde)
  const typt = ruweRonde?.soort === 'lijst' && lijstTypt(inst, basis)
  let ronde = ruweRonde
  if (ronde) {
    const waard = Object.fromEntries(['punten', 'alles', 'naast', 'beurt', 'bonus'].map((k) => [k, telt[k] * telt.maal]))
    // A double round says so by itself: the rule on the slide keeps the single amounts.
    ronde = { ...ronde, ...waard, regel: ronde.regelMet(telt) }
    if (ronde.soort === 'lijst' && !typt) ronde.punten = waard.beurt
  }
  if (typt) ronde = { ...ronde, uitleg: 'Samen raden: iedereen typt op de eigen telefoon', regel: `Elk goed antwoord: ${pt(telt.punten)}${inst.lijstLevens ? `. ${inst.lijstLevens} keer fout en je ligt eruit` : ''}` }
  const ruweBet = betVan(basis)
  const zelf = isBrief(ruweBet) ? leesBrief(ruweBet) : ''
  // "typt": their own one is chosen, but there is no text yet.
  const eigen = basis?.opdracht ? letter(basis.opdrachten.length) : null
  const bet = isBrief(ruweBet) || (eigen && ruweBet === eigen) ? (zelf ? eigen : 'typt') : ruweBet
  const vraag = basis?.opdracht ? { ...basis, goed: (bet === eigen ? zelf : basis.opdrachten[LETTERS.indexOf(bet)]) || '' } : basis
  const raders = vraag?.van ? spelers.filter((id) => id !== vraag.van) : spelers

  const antwoord = (id) => vraag && record(vraag.key, id)?.v
  const inzet = (id) => vraag && Number(record(`${vraag.key}-inzet`, id)?.v ?? NaN)
  const stem = (id) => vraag && record(`${vraag.key}-stem`, id)?.v
  const stemmen = (id) => spelers.filter((x) => stem(x) === id).length
  const winnaar = vraag && q.winnaar?.[vraag.key]
  // The points the director gave for this question, 0 included. "A" is only
  // for the owner of an exercise: one point per player who did not guess it,
  // and three extra if nobody did. It moves along with the other judgements.
  const ruw = (id) => q.oordeel?.[vraag.key]?.[id]
  // With "straks" the proposals count too, for a preview before they are given.
  const eigenPunten = (straks) => {
    const geraden = raders.filter((id) => (straks ? ruw(id) ?? voorstel(id) : ruw(id)) >= ronde.punten).length
    return (geraden ? raders.length - geraden : raders.length + ONGERADEN) * telt.maal
  }
  const oordeel = (id) => vraag && (ruw(id) === 'A' ? eigenPunten() : ruw(id))

  const heeft = (id) => {
    if (!vraag) return false
    if (st.s === 'inzet') return !Number.isNaN(inzet(id))
    if (st.f === 'stem') return Boolean(stem(id))
    if (id === vraag.van) return false
    return compleet(vraag, antwoord(id))
  }
  const meeste = () => {
    const telling = {}
    for (const id of spelers) if (antwoord(id)) telling[antwoord(id)] = (telling[antwoord(id)] || 0) + 1
    const m = Math.max(0, ...Object.values(telling))
    return { m, wie: Object.keys(telling).filter((k) => telling[k] === m) }
  }
  const inzetVan = (id) => (inzet(id) || 0) * telt.maal
  // What a wrong answer gives: nothing, or points off.
  const fout = (id) => (ronde.inzet ? -inzetVan(id) : telt.min && id !== vraag.van && metMin(ronde, vraag.soort) ? -telt.min : 0)
  const perIcoon = (x) => (vraag.goed.includes(x) ? ronde.punten * (isDubbel(vraag, x) ? 2 : 1) : 0)
  const samen = (rij) => rij.reduce((som, x) => som + perIcoon(x), 0)
  const maxPunten = (id) =>
    vraag.soort === 'meer' ? samen(vraag.goed) + ronde.alles : vraag.soort === 'wie' || vraag.soort === 'rang' ? vraag.goed.length * ronde.punten + ronde.alles : ronde.inzet ? inzetVan(id) : ronde.punten
  // What the rules would give. It only counts once the director gives it.
  const voorstel = (id) => {
    const n = volgensRegels(id)
    return n === 0 && !ronde.inzet && lees(vraag.soort, antwoord(id)) ? fout(id) : n
  }
  // Several parts, and every one of them right.
  const foutloos = (a) => a.length === vraag.goed.length && (vraag.soort === 'meer' ? vraag.goed.every((x) => a.includes(x)) : vraag.goed.every((x, n) => a[n] === x))
  // Where the points come from, in words: [[3, '3 goed'], [2, 'alles goed']].
  const opbouw = (id) => {
    if (!vraag || st.s !== 'vraag') return []
    const rij = []
    const deel = (n, tekst) => n && rij.push([n, tekst])
    if (lijst) {
      if (!lijst.typ || lijst.klaar || lijst.toon) {
        deel(lijst.goed(id) * ronde.punten, `${lijst.goed(id)} goed`)
        if (lijst.eerste(id)) deel((telt.een - 1) * ronde.punten, 'nummer 1 telt dubbel')
      }
      if (lijst.klaar && !lijst.typ && lijst.nog.includes(id)) deel(ronde.bonus, 'laatste over')
      return rij
    }
    const o = ruw(id) ?? (st.f === 'goed' && regie.onth >= stappen(vraag) ? voorstel(id) : null)
    const n = o === 'A' ? eigenPunten(true) : o
    if (n == null) return rij
    const a = lees(vraag.soort, antwoord(id))
    if (o === 'A') deel(n, n > raders.length * telt.maal ? 'niemand raadde de missie' : 'missie gelukt')
    else if (n !== voorstel(id)) deel(n, 'door jou gegeven')
    else if (['wie', 'meer', 'rang'].includes(vraag.soort) && a && n > 0) {
      const extra = foutloos(a) ? ronde.alles : 0
      if (vraag.soort === 'meer') {
        const top = a.filter((x) => vraag.goed.includes(x) && isDubbel(vraag, x)).length
        const gewoon = a.filter((x) => vraag.goed.includes(x)).length - top
        deel(gewoon * ronde.punten, `${gewoon} goed`)
        deel(top * 2 * ronde.punten, `${top} in de top ${DUBBEL}`)
      } else {
        const raak = a.filter((x, k) => x === vraag.goed[k]).length
        deel(raak * ronde.punten, `${raak} goed`)
        deel(n - extra - raak * ronde.punten, 'één plek ernaast')
      }
      deel(extra, 'alles goed')
    } else deel(n, n < 0 ? 'fout' : n >= maxPunten(id) ? 'goed' : 'bijna goed')
    deel(q.punten?.[`s_${vraag.key}_${id}`]?.punten, telt.zeker ? 'als eerste bevestigd' : 'snelste')
    deel(q.punten?.[`z_${vraag.key}_${id}`]?.punten, 'antwoord teruggenomen')
    return rij
  }
  function volgensRegels(id) {
    if (vraag.soort === 'teken') return stemmen(id) * ronde.punten + (winnaar === id ? WINNAAR * telt.maal : 0)
    if (id === vraag.van) return vraag.opdracht ? 'A' : ronde.punten
    const a = lees(vraag.soort, antwoord(id))
    if (!a) return ronde.inzet ? -inzetVan(id) : 0
    if (vraag.soort === 'wie') return a.filter((x, n) => x === vraag.goed[n]).length * ronde.punten + (foutloos(a) ? ronde.alles : 0)
    if (vraag.soort === 'meer') return samen(a) + (foutloos(a) ? ronde.alles : 0)
    if (vraag.soort === 'rang') {
      return a.reduce((som, x, n) => {
        if (!x) return som
        const naast = Math.abs(n - vraag.goed.indexOf(x))
        return som + (naast > 1 ? 0 : naast ? ronde.naast : ronde.punten)
      }, foutloos(a) ? ronde.alles : 0)
    }
    if (vraag.soort === 'keuze') {
      const goed = goedeLetters(vraag)
      const mist = goed.length - a.split(',').filter((x) => goed.includes(x)).length
      // All right, or one short when there are several to find.
      return mist === 0 ? ronde.punten : mist === 1 && goed.length > 1 ? half(ronde.punten) : 0
    }
    if (vraag.soort === 'wijs') return meeste().wie.includes(a) ? ronde.punten : 0
    if (ronde.inzet) return lijktGoed(vraag, a) ? inzetVan(id) : -inzetVan(id)
    const s = schatting(vraag, a)
    return s === 1 ? ronde.punten : s ? half(ronde.punten) : 0
  }

  // Who confirmed the answer: { t: when, or nothing after taking it back, n: how often that was }.
  const zeker = (id) => q.zeker?.[vraag?.key]?.[id]
  // The first one who has it completely right. What the director already gave
  // goes before what the rules would give.
  const snelste = () => {
    if (!vraag || !telt.snel || vraag.soort === 'teken') return null
    if (telt.zeker) {
      // Whoever took it back once is out of it for this question.
      const wie = raders.filter((id) => zeker(id)?.t && !zeker(id).n && record(vraag.key, id)?.v && (!telt.eis || (maxPunten(id) > 0 && (ruw(id) ?? voorstel(id)) >= maxPunten(id))))
      return wie.sort((x, y) => zeker(x).t - zeker(y).t)[0] || null
    }
    const goed = raders.filter((id) => {
      const a = record(vraag.key, id)
      const max = maxPunten(id)
      return a?.v && a.door !== 'regie' && max > 0 && (ruw(id) ?? voorstel(id)) >= max
    })
    return goed.sort((x, y) => record(vraag.key, x).t - record(vraag.key, y).t)[0] || null
  }

  // Steps the evening passes by: no drawing, an exercise that was not done, a
  // question about someone who is not there, or one the director skips.
  const bezoekbaar = (j) => {
    const stap = quiz.loop[j]
    const v = vraagVan(quiz, stap)
    if (stap?.x != null && !inst.voorbeeld) return false
    if (v && q.over?.[v.key]) return false
    if (!v?.van) return true
    if (!spelers.includes(v.van)) return false
    if (v.tekening) return Boolean(record(v.tekening, v.van))
    return stap.f === 'lees' || betVan(v) !== 'geen'
  }

  // "Tekening 2 van 6": only counts what the evening really shows.
  const teller = () => {
    if (!vraag || vraag.geheim || vb) return null
    const rij = ronde.vragen.filter((v) => !v.geheim && !q.over?.[v.key] && (!v.van || (spelers.includes(v.van) && (!v.tekening || record(v.tekening, v.van)))))
    const n = rij.findIndex((v) => v.key === vraag.key) + 1
    return n && rij.length > 1 ? { soort: vraag.tekening ? 'Tekening' : 'Vraag', n, van: rij.length } : null
  }

  const betKlaar = Boolean(bet) && bet !== 'typt'
  const lijst = st.f !== 'lijst' ? null
    : typt ? typStand(vraag, ronde, spelers, q.lijst?.[vraag.key], (id) => record(vraag.key, id), Boolean(q.gesloten?.[vraag.key]), { claim: inst.lijstClaim, max: inst.lijstLevens, een: telt.een })
    : lijstStand(vraag, ronde, spelers, q.lijst?.[vraag.key], telt.een)
  // Whether the TV tells who gave an answer.
  if (lijst) lijst.toonWie = inst.lijstWie === 'eind' ? !typt || lijst.toon : inst.lijstWie
  const orde = q.orde?.[st.r] || {}
  // How many questions in a row each player got points for. A question about
  // yourself, or one where you were not judged, does not count either way.
  const reeksen = Object.fromEntries(spelers.map((id) => [id, 0]))
  if (inst.reeks) {
    for (const v of quiz.rondes.flatMap((r) => r.vragen)) {
      const klaar = q.lijst?.[v.key]?.klaar
      for (const id of spelers) {
        const o = q.oordeel?.[v.key]?.[id]
        if (v.van === id || (o == null && !klaar)) continue
        const punten = klaar ? q.punten?.[`l_${v.key}_${id}`]?.punten || 0 : o
        reeksen[id] = punten > 0 ? reeksen[id] + 1 : 0
      }
    }
  }
  const langste = Math.max(2, ...Object.values(reeksen))
  // The next step has to wait: for a turn, a bet or the order of the players.
  const wacht = Boolean(lijst?.beurt)
    || (st.f === 'lees' && Boolean(vraag.opdracht) && !betKlaar)
    || (st.s === 'orde' && !orde.klaar && (orde.v || '').split(',').filter(Boolean).length < spelers.length)

  // "Next" first lets people finish: it starts a countdown, unless everyone is in.
  const invoer = st.f === 'open' || st.f === 'stem' || Boolean(lijst?.typ && !lijst.dicht)
  // The question is still on the TV, but answers are welcome already.
  // Only the video is on the TV: before its question, or in full at the end.
  const kijkt = st.f === 'lees' && filmEerst(vraag) && !regie.onth
  const heel = st.f === 'dicht' && heelFilm(vraag) && regie.film > 0
  const vroeg = inst.meteen && !kijkt && kanMeteen(st, vraag) && !q.gesloten?.[vraag.key]
  // In a list there is always one more to think of, until everyone is out.
  const allesBinnen = (invoer || vroeg) && (lijst ? lijst.vol : st.f === 'stem' ? spelers.every(heeft) : raders.every(heeft))

  return {
    vb,
    invoer, vroeg, kijkt, heel, telt: (invoer || vroeg) && Boolean(regie.aftelTot), allesBinnen,
    quiz, data, regie, i, st, teller: teller(), bet, ruweBet, betKlaar, raders, bezoekbaar,
    tekening: vraag?.tekening ? record(vraag.tekening, vraag.van)?.v : null,
    isA: (id) => Boolean(vraag) && ruw(id) === 'A',
    orde,
    lijst,
    poll: stemming(q, spelers),
    reeks: (id) => (reeksen[id] > 1 ? { n: reeksen[id], top: reeksen[id] === langste } : null),
    wacht,
    ronde, vraag, spelers, tv, winnaar,
    // The overview of the rounds belongs to the step with the players.
    fase: st.s === 'spelers' && regie.onth > 0 ? 'overzicht' : st.f || st.s,
    finale: st.s === 'eind' ? maakFinale(spelers, (id) => data.scores[id] || 0, regie.onth) : null,
    antwoord, inzet, stem, stemmen, oordeel, eigenPunten, heeft, meeste, maxPunten, voorstel, fout, snelste, opbouw,
    inst, rekent: telt, regels: regelsVan({ ronde, inst, telt, st, vraag }),
    zeker: (id) => Boolean(telt.zeker && zeker(id)?.t),
    terug: (id) => (telt.zeker && zeker(id)?.n) || 0,
    straf: (id) => (vraag && q.punten?.[`z_${vraag.key}_${id}`]?.punten) || 0,
    bonus: (id) => (vraag && q.punten?.[`s_${vraag.key}_${id}`]?.punten) || 0,
    nagekeken: spelers.length > 0 && spelers.every((id) => oordeel(id) != null),
    // Typed answers are judged one by one, unless the round says otherwise.
    kanNakijken: Boolean(vraag) && (ronde.nakijken || (vraag.soort === 'tekst' ? 'hand' : 'knop')) === 'knop',
    door: (id) => vraag && record(vraag.key, id)?.door,
    // The gifts of a chat question and a ranking open one by one.
    onthuld: st.f === 'goed' && regie.onth >= stappen(vraag),
    volgorde: vraag ? hussel(spelers, vraag.key) : spelers,
    score: (id) => data.scores[id] || 0,
    binnen: (id) => Boolean(q.wie?.[id] || q.geenTel?.[id]),
    geenTel: (id) => Boolean(q.geenTel?.[id]),
    online: (id) => data.verbonden && Boolean(q.online?.[id]),
  }
}

// The right answer is there, but not everyone has their points.
export const moetPunten = (b) => b.inst.poort && !b.vb && b.fase === 'goed' && b.onthuld && !b.nagekeken

// What the director judges, and nobody has a point or is about to get one: the
// quiz stays here until the director says that nobody was right.
export const niemandPunten = (b) =>
  b.inst.poort && !b.vb && b.fase === 'goed' && b.onthuld && !b.kanNakijken && !b.data.quiz.niemand?.[b.vraag.key] &&
  !b.spelers.some((id) => {
    const n = b.oordeel(id) ?? b.voorstel(id)
    return (n === 'A' ? b.eigenPunten(true) : n) > 0
  })

// How long the slide takes to show the whole right answer, in milliseconds. The
// points come after that, so nobody knows it before the slide does.
export const SPANNING = (vraag) => ({ keuze: 2700, meer: 900 + 900 * (vraag.goed?.length || 0), wie: 1800, rang: 1000, wijs: 1300, lijst: 1800 }[vraag.soort] || 1000)
// Can the points come by themselves, without the director?
export const vanzelf = (b) => b.inst.geven === 'vanzelf' && !b.vb && Boolean(b.vraag) && (b.lijst ? b.lijst.toon && !b.lijst.klaar : b.onthuld && !b.nagekeken && b.kanNakijken && b.vraag.soort !== 'teken')

export const zoveelStemmen = (n) => (n === 1 ? '1 stem' : `${n} stemmen`)

export function goedTekst(b, naam) {
  const { vraag } = b
  if (vraag.meeste && !vraag.gekozen) return 'wie de meesten kiezen'
  switch (vraag.soort) {
    case 'wie':
      return vraag.goed.length > 1 ? vraag.goed.map((g, i) => `${vraag.slots[i][1]} is ${naam(g)}`).join(', ') : naam(vraag.goed[0])
    case 'rang':
      return vraag.goed.map((id, i) => `${i + 1} ${vraag.woorden ? vraag.volgorde[i] : naam(id)}`).join(', ')
    case 'meer':
      return vraag.goed.map((id) => naam(id) + (isDubbel(vraag, id) ? ' (dubbel)' : '')).join(', ')
    case 'keuze':
      return goedeLetters(vraag).map((x) => `${x}, ${vraag.opties[LETTERS.indexOf(x)]}`).join('; ')
    case 'wijs':
      return b.meeste().wie.map(naam).join(' en ') || 'nog geen stemmen'
    case 'teken':
      return b.winnaar ? naam(b.winnaar) : 'de zaal stemt, of jij kiest'
    default:
      return vraag.goed
  }
}
