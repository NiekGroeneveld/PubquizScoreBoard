// Who plays. Every quiz can bring its own list (`spelers` in the quiz file):
//   { naam: 'Noor', kleur: '#FF4D6D', figuur: 'vos' }
// A quiz without a list is for the nine players of The Boys Quiz 2026.
//
// `figuur` is the name of a ready-made figure (beeld/figuren), a picture as a
// data URL, or nothing: then the player is a balloon with a letter.
// `letter` is the typeface of a name plate, in a quiz without figures
// (`"iconen": false`). Who has none gets the first one that is free.
// `licht` is the colour, readable on a dark screen.
//
// The list of the game that is open is in SPELERS. main.jsx sets it before
// anything is drawn, so read it while drawing and never keep a copy.
import { LETTERNAMEN } from './lettertypes'

export const VRIENDEN = [
  { id: 'niek', naam: 'Niek', kleur: '#FF2D3A' },
  { id: 'ivan', naam: 'Ivan', kleur: '#1F3F8F', licht: '#7FA2FF' },
  { id: 'thijs', naam: 'Thijs', kleur: '#2FD15B' },
  { id: 'jente', naam: 'Jente', kleur: '#FF7FC0' },
  { id: 'levi', naam: 'Levi', kleur: '#2F7BFF' },
  { id: 'bart', naam: 'Bart', kleur: '#FFD21F' },
  { id: 'mattias', naam: 'Mattias', kleur: '#FF8A1F' },
  { id: 'folker', naam: 'Folker', kleur: '#D9BE8C' },
  { id: 'elise', naam: 'Elise', kleur: '#A45CFF', licht: '#BE8CFF' },
].map((s, i) => ({ ...s, letter: LETTERNAMEN[i], licht: s.licht || s.kleur }))

export const MIN_SPELERS = 2
export const MAX_SPELERS = 12
export const MAX_NAAM = 14

// Colours that differ enough on the TV, in the order they are handed out.
export const KLEUREN = ['#FF4D5E', '#3D8BFF', '#2FD15B', '#FFD21F', '#B06CFF', '#FF8A1F', '#19D3C5', '#FF7FC0', '#B8E04A', '#E0B07A', '#7FD0FF', '#FF9E8A']

export const isKleur = (k) => /^#[0-9a-f]{6}$/i.test(k || '')
export const isPlaatje = (f) => /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(f || '')

// The key of a player in the database: only small letters and digits, and it
// starts with a letter, because the database reads numbers as a list.
export function maakId(naam, bezet = []) {
  const basis = String(naam).normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^(?=\d|$)/, 's').slice(0, 16)
  // "geen" means nothing done in a round with exercises.
  let id = basis === 'geen' ? 'geen1' : basis
  for (let n = 2; bezet.includes(id); n++) id = `${basis}${n}`
  return id
}

// Dark colours get lighter until a name in them can be read on black.
function lichter(kleur) {
  let deel = [1, 3, 5].map((i) => parseInt(kleur.slice(i, i + 2), 16))
  const helder = () => (0.2126 * deel[0] + 0.7152 * deel[1] + 0.0722 * deel[2]) / 255
  while (helder() < 0.42) deel = deel.map((x) => Math.round(x + (255 - x) * 0.15))
  return `#${deel.map((x) => x.toString(16).padStart(2, '0')).join('')}`
}

// Fills in what a list may leave out. The game data is public, so nothing in it
// is trusted: a colour is a colour and a picture is a picture.
export function vulAan(lijst) {
  const ids = []
  const bezet = lijst.map((s) => s?.letter)
  const vrij = LETTERNAMEN.filter((l) => !bezet.includes(l))
  return lijst.map((s, i) => {
    const naam = String(s?.naam ?? '').trim()
    const id = /^[a-z][a-z0-9]{0,17}$/.test(s?.id || '') && !ids.includes(s.id) ? s.id : maakId(naam, ids)
    ids.push(id)
    const kleur = isKleur(s?.kleur) ? s.kleur : KLEUREN[i % KLEUREN.length]
    const figuur = isPlaatje(s?.figuur) || /^[a-z]+$/.test(s?.figuur || '') ? s.figuur : null
    const letter = LETTERNAMEN.includes(s?.letter) ? s.letter : vrij.shift() || LETTERNAMEN[i % LETTERNAMEN.length]
    return { id, naam, kleur, letter, licht: isKleur(s?.licht) ? s.licht : lichter(kleur), ...(figuur && { figuur }) }
  })
}

export const spelersVan = (inhoud) => (inhoud?.spelers?.length ? vulAan(inhoud.spelers) : VRIENDEN)

export let SPELERS = VRIENDEN
export function zetSpelers(lijst) {
  SPELERS = lijst?.length ? vulAan(lijst) : VRIENDEN
}
// People who do not play, but can be the answer (`gasten` in the quiz file).
let GASTEN = []
export function zetGasten(lijst) {
  GASTEN = lijst?.length ? vulAan(lijst) : []
  return GASTEN
}
export const wieIs = (id) => SPELERS.find((s) => s.id === id) || GASTEN.find((s) => s.id === id)

export const eigenLijst = () => SPELERS !== VRIENDEN
