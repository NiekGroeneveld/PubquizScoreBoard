// The content of one quiz: where it comes from, and how it travels.
//
// The repository, the site and the database are public. Real questions and
// messages from the group chat therefore live in a file on the director's
// computer. Other screens of the director (the TV, a phone as spare) read an
// encrypted copy from the game; the key is only in the director's own links.
import { FIGUREN } from '../figuren'
import { bewaarLokaal, leesLokaal } from '../opslag'
import { PLATEN } from '../plaatjes'
import { controleer, klaar } from './controle'

const BEKEND = { platen: Object.keys(PLATEN), figuren: Object.keys(FIGUREN) }
export const check = (inhoud) => controleer(klaar(inhoud), BEKEND)

const naam = (gameId) => `boysquiz:${gameId}:inhoud`
const sleutelNaam = (gameId) => `boysquiz:${gameId}:geheim`

export const leesInhoud = (gameId) => leesLokaal(naam(gameId))
export const bewaarInhoud = (gameId, inhoud) => bewaarLokaal(naam(gameId), inhoud)

export function leesBestand(tekst) {
  let inhoud
  try {
    // An AI often puts the quiz between lines with ```.
    inhoud = JSON.parse(tekst.slice(tekst.indexOf('{'), tekst.lastIndexOf('}') + 1))
  } catch {
    throw new Error('Dit is geen quizbestand')
  }
  return check(inhoud)
}

/* ---------- the encrypted copy ---------- */
export const naar64 = (bytes) => {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}
export const van64 = (t) => Uint8Array.from(atob(t.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
const importeer = (geheim) => crypto.subtle.importKey('raw', van64(geheim), 'AES-GCM', false, ['encrypt', 'decrypt'])

// A link with #k=... makes this device one of the director's.
export function leesGeheim(gameId) {
  const uitLink = new URLSearchParams(window.location.hash.slice(1)).get('k')
  if (uitLink) bewaarLokaal(sleutelNaam(gameId), uitLink)
  return uitLink || leesLokaal(sleutelNaam(gameId))
}
export function maakGeheim(gameId) {
  const geheim = naar64(crypto.getRandomValues(new Uint8Array(16)))
  bewaarLokaal(sleutelNaam(gameId), geheim)
  return geheim
}
export async function versleutel(inhoud, geheim) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const tekst = new TextEncoder().encode(JSON.stringify(inhoud))
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await importeer(geheim), tekst)
  return `${naar64(iv)}.${naar64(new Uint8Array(data))}`
}
export async function ontsleutel(pakket, geheim) {
  const [iv, data] = pakket.split('.').map(van64)
  const tekst = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await importeer(geheim), data)
  return JSON.parse(new TextDecoder().decode(tekst))
}
