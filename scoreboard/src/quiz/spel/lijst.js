// A list that everyone types at once: which line does each answer belong to?
import { afstand, kaal } from './tekst'

// Typed answers of one player are kept as one string, a line for each.
export const leesRij = (v) => (v ? String(v).split('\n').filter(Boolean) : [])
export const schrijfRij = (rij) => rij.join('\n')
// Each answer keeps the moment it came in, for who was first.
export function metTijden(oud, v, t) {
  const was = leesRij(oud?.v)
  const toen = tijdenVan(oud)
  return { v, t, tt: leesRij(v).map((x) => toen[was.indexOf(x)] ?? t).join(',') }
}
const tijdenVan = (r) => leesRij(r?.v).map((_, i) => Number(r.tt?.split(',')[i]) || r.t)

// Other names for the same thing, for lists that do not give their own (`ook`).
const ANDERS = {
  verenigdestaten: ['vs', 'usa', 'us', 'amerika', 'america', 'united states'],
  grootbrittannie: ['engeland', 'uk', 'vk', 'verenigd koninkrijk', 'gb'],
  verenigdkoninkrijk: ['engeland', 'uk', 'vk', 'groot-brittannië', 'gb'],
  zuidkorea: ['korea'],
  nederland: ['holland'],
  tsjechie: ['tsjechische republiek'],
  kanyewest: ['ye'],
}

const stukken = (naam) => naam.split(/[^\p{L}\p{N}'’]+/u).filter(Boolean)
// The whole name, and each part on its own: "Curaçao / Antillen", "Spider-Man: Brand New Day".
const namenVan = (regel) => {
  const heel = [regel.naam, ...(regel.ook || []), ...(ANDERS[kaal(regel.naam)] || [])]
  const zonder = heel.map((x) => x.replace(/\(.*?\)/g, ' ').trim())
  return [...new Set([...heel, ...zonder, ...zonder.flatMap((x) => x.split(/[:/]/))].map(kaal).filter(Boolean))]
}
const DEEL = 5
const fouten = (a, b) => (afstand(a, b) <= Math.floor(Math.min(a.length, b.length) / 5) ? afstand(a, b) : Infinity)

// 0 is exact, higher is less sure, Infinity is something else.
function verschil(regel, tekst) {
  const a = kaal(tekst)
  if (!a) return Infinity
  const namen = namenVan(regel)
  if (namen.includes(a)) return 0
  const zonderLidwoord = a.replace(/^(the|de|het)(?=.{4})/, '')
  if (namen.some((n) => n.replace(/^(the|de|het)(?=.{4})/, '') === zonderLidwoord)) return 0.5
  let beste = Math.min(...namen.map((n) => 1 + fouten(a, n)))
  // Part of the name, like only the last name.
  const woord = stukken(regel.naam)
  for (let i = 0; i < woord.length; i++) {
    for (let j = i + 1; j <= woord.length; j++) {
      const deel = kaal(woord.slice(i, j).join(''))
      if (deel.length < DEEL || a.length < DEEL) continue
      beste = Math.min(beste, 3 + fouten(a, deel))
    }
  }
  // More than the name: "taylor swift, de zangeres".
  if (namen.some((n) => n.length > 5 && a.includes(n))) beste = Math.min(beste, 4)
  return beste
}

// The number of the line, or -1. Two lines that fit as well are no match: then
// the director decides.
export function regelVan(regels, tekst) {
  const rij = regels.map((r) => verschil(r, tekst))
  const beste = Math.min(...rij)
  return beste === Infinity || rij.filter((x) => x === beste).length > 1 ? -1 : rij.indexOf(beste)
}

// The state of such a list. `keur` is what the director decided by hand, as
// "player_number": true or false. `claim`: a line is only for who was first.
export function typStand(vraag, ronde, spelers, { toon = false, klaar = false, keur = {} } = {}, record, dicht, claim) {
  const van = {}
  for (const id of spelers) {
    const gehad = new Set()
    const tijden = tijdenVan(record(id))
    van[id] = leesRij(record(id)?.v).map((tekst, i) => {
      const n = regelVan(vraag.regels, tekst)
      const dubbel = n >= 0 && gehad.has(n)
      gehad.add(n)
      return { tekst, n, dubbel, t: tijden[i], hand: keur?.[`${id}_${i}`], telt: keur?.[`${id}_${i}`] ?? (n >= 0 && !dubbel) }
    })
  }
  if (claim) {
    const alle = Object.values(van).flat().filter((x) => x.telt && x.n >= 0).sort((x, y) => x.t - y.t)
    for (const x of alle) {
      if (alle.find((y) => y.n === x.n) === x || x.hand) continue
      x.telt = false
      x.laat = true
    }
  }
  const goed = (id) => (van[id] || []).filter((x) => x.telt).length
  return {
    typ: true, claim, dicht, toon, klaar, goed, van,
    gedaan: [], open: {}, uit: [], nog: spelers, alles: false, af: dicht, beurt: null,
    gevonden: new Set(Object.values(van).flat().filter((x) => x.telt && x.n >= 0).map((x) => x.n)),
    wie: (n) => spelers.filter((id) => van[id].some((x) => x.n === n && x.telt)),
    punten: (id) => goed(id) * ronde.punten,
  }
}
