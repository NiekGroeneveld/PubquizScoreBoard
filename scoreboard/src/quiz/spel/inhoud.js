// The content of one quiz: where it comes from, and how it travels.
//
// The repository, the site and the database are public. Real questions and
// messages from the group chat therefore live in a file on the director's
// computer. Other screens of the director (the TV, a phone as spare) read an
// encrypted copy from the game; the key is only in the director's own links.
import { SPELERS } from '../spelers'
import { bewaarLokaal, leesLokaal } from '../opslag'
import { goedeLetters, letter, SOORTEN, soortVan } from './loop'

const MAX_AFZENDERS = 4
const isTekst = (t) => typeof t === 'string' && t.trim() !== ''

// Checks everything up front, so a typo shows now and not halfway the evening.
export function controleer(inhoud) {
  const eis = (goed, waar, wat) => {
    if (!goed) throw new Error(`${waar}: ${wat}`)
  }
  const speler = (id, waar) => eis(SPELERS.some((s) => s.id === id), waar, `"${id}" is geen speler`)
  if (!Array.isArray(inhoud?.rondes) || !inhoud.rondes.length) throw new Error('Er staan geen rondes in')
  const spotify = (link) => link == null || /^https:\/\/open\.spotify\.com\/[\w/-]+/.test(link)
  eis(spotify(inhoud.muziek), 'Muziek', 'geef een link van open.spotify.com')
  if (inhoud.spelleider) speler(inhoud.spelleider, 'Spelleider')
  inhoud.rondes.forEach((ronde, r) => {
    const waar = `Ronde ${r + 1}`
    eis(SOORTEN.includes(ronde?.soort), waar, `onbekende soort "${ronde?.soort}"`)
    eis(isTekst(ronde.naam), waar, 'geen naam')
    eis(ronde.punten == null || Number.isFinite(ronde.punten), waar, 'punten is geen getal')
    eis(ronde.beeld == null || isTekst(ronde.beeld), waar, 'beeld is geen bestandsnaam')
    eis(ronde.kleur == null || ['accent', 'op', 'titel'].every((k) => /^#[0-9a-f]{6}$/i.test(ronde.kleur[k])), waar, 'geef bij kleur accent, op en titel als #rrggbb')
    eis(ronde.bonus == null || Number.isFinite(ronde.bonus), waar, 'bonus is geen getal')
    eis(!ronde.inzet || ronde.soort === 'tekst' || ronde.soort === 'keuze', waar, 'inzetten kan alleen bij typen en meerkeuze')
    if (ronde.soort === 'orde') return
    if (ronde.soort === 'schets') {
      eis(ronde.geheim && Object.keys(ronde.geheim).length, waar, 'niemand heeft iets om te tekenen')
      for (const [id, tekst] of Object.entries(ronde.geheim)) {
        speler(id, waar)
        eis(isTekst(tekst), waar, `geen onderwerp voor ${id}`)
      }
      return
    }
    eis(Array.isArray(ronde.vragen) && ronde.vragen.length, waar, 'geen vragen')
    ronde.vragen.forEach((v, i) => {
      const plek = `${waar}, vraag ${i + 1}`
      eis([v.beeld, v.beeldantwoord].every((x) => x == null || isTekst(x)), plek, 'beeld is geen bestandsnaam')
      eis(spotify(v.spotify), plek, 'geef bij spotify een link van open.spotify.com')
      if (ronde.soort === 'wie') {
        eis(Array.isArray(v.berichten) && v.berichten.length, plek, 'geen berichten')
        eis(v.chat == null || isTekst(v.chat), plek, 'chat is geen naam van een groep')
        eis(v.noot == null || isTekst(v.noot), plek, 'noot is geen tekst')
        for (const b of v.berichten) {
          eis(Array.isArray(b) && (isTekst(b[1]) || isTekst(b[3])), plek, 'een bericht zonder tekst')
          eis(b[3] == null || isTekst(b[3]), plek, 'de foto bij een bericht is geen bestandsnaam')
          eis(b[2] == null || isTekst(b[2]), plek, 'de tijd van een bericht is geen tekst')
          speler(b[0], plek)
        }
        eis(new Set(v.berichten.map((b) => b[0])).size <= MAX_AFZENDERS, plek, `meer dan ${MAX_AFZENDERS} afzenders`)
        return
      }
      if (ronde.soort === 'meer') {
        eis(isTekst(v.lied), plek, 'geen nummer')
        eis(v.hoes == null || /^https:\/\/[\w.-]+\.(spotifycdn\.com|scdn\.co)\//.test(v.hoes), plek, 'hoes is geen link naar een albumhoes van Spotify')
        eis(v.goed && Object.keys(v.goed).length, plek, 'niemand had dit nummer')
        for (const [id, n] of Object.entries(v.goed)) {
          speler(id, plek)
          eis(Number.isFinite(n), plek, `geen plek voor ${id}`)
        }
        return
      }
      if (ronde.soort === 'opdracht') {
        speler(v.speler, plek)
        eis(Array.isArray(v.opdrachten) && [2, 3].includes(v.opdrachten.length) && v.opdrachten.every(isTekst), plek, 'geef twee of drie opdrachten')
        return
      }
      eis(isTekst(v.vraag), plek, 'geen vraag')
      eis(v.uitleg == null || isTekst(v.uitleg), plek, 'uitleg is geen tekst')
      if (ronde.soort === 'video' || ronde.soort === 'foto') {
        const bestanden = v.bestanden || [v.bestand]
        eis(Array.isArray(bestanden) && bestanden.every(isTekst), plek, 'geen bestand')
        eis(v.stop == null || v.stop > 0, plek, 'stop is geen aantal seconden')
        eis(v.begin == null || (v.begin >= 0 && (v.stop == null || v.begin < v.stop)), plek, 'begin moet een aantal seconden voor stop zijn')
        const deel = (n) => Number.isFinite(n) && n >= 0 && n <= 1
        eis(v.bal == null || typeof v.bal === 'boolean' || (deel(v.bal.x) && deel(v.bal.y) && deel(v.bal.r)), plek, 'geef bij bal x, y en r tussen 0 en 1')
        eis(v.zoom == null || (typeof v.zoom === 'object' && (v.zoom.maal == null || (deel(v.zoom.x) && deel(v.zoom.y) && v.zoom.maal > 1))), plek, 'geef bij zoom x en y tussen 0 en 1, en maal')
        eis(v.stil == null || typeof v.stil === 'boolean' || isTekst(v.stil), plek, 'stil is true, "kerst" of een muziekbestand')
        eis(v.antwoord == null || v.antwoord === 'opnieuw', plek, 'antwoord kan alleen "opnieuw" zijn')
        eis(v.antwoordfoto == null || isTekst(v.antwoordfoto), plek, 'antwoordfoto is geen bestandsnaam')
        const opties = v.opties || (v.bestanden && bestanden)
        eis(opties ? opties.some((_, n) => letter(n) === v.goed) : [v.goed].flat().every(isTekst), plek, 'geen goed antwoord')
        return
      }
      if (ronde.soort === 'lijst') {
        eis(Array.isArray(v.lijst) && v.lijst.length > 1 && v.lijst.length <= 20, plek, 'geef een lijst van 2 tot 20 antwoorden')
        for (const x of v.lijst) {
          eis(isTekst(x) || isTekst(x?.naam), plek, 'een antwoord zonder naam')
          eis(['hint', 'getal'].every((k) => x[k] == null || isTekst(x[k])), plek, 'hint en getal zijn tekst')
        }
      }
      if (ronde.soort === 'rang') {
        eis(Array.isArray(v.volgorde) && v.volgorde.length > 2 && new Set(v.volgorde).size === v.volgorde.length, plek, 'geef een volgorde zonder dubbele namen')
        // People, or words. One wrong name between people is a mistake.
        const mensen = v.volgorde.filter((id) => SPELERS.some((s) => s.id === id)).length
        if (mensen) for (const id of v.volgorde) speler(id, plek)
        else eis(v.volgorde.every(isTekst) && v.volgorde.length < 7, plek, 'geef 3 tot 6 woorden')
        eis(v.waarden == null || (Array.isArray(v.waarden) && v.waarden.length === v.volgorde.length), plek, 'geef bij elke plek een getal')
        eis(!v.balken || v.waarden?.every((n, i) => n > 0 && (!i || n <= v.waarden[i - 1])), plek, 'voor balken zijn getallen van hoog naar laag nodig')
      }
      if (soortVan(ronde, v) === 'tekst') eis(isTekst(v.goed), plek, 'geen goed antwoord')
      if (soortVan(ronde, v) === 'keuze') {
        eis(Array.isArray(v.opties) && v.opties.length > 1 && v.opties.length < 7 && v.opties.every(isTekst), plek, 'geef 2 tot 6 opties')
        const goed = goedeLetters(v)
        eis(goed.length && new Set(goed).size === goed.length, plek, 'geen goed antwoord')
        for (const x of goed) eis(v.opties.some((_, n) => letter(n) === x), plek, `"${x}" is geen optie`)
        if (v.wie) speler(v.wie, plek)
      }
    })
  })
  return inhoud
}

const naam = (gameId) => `boysquiz:${gameId}:inhoud`
const sleutelNaam = (gameId) => `boysquiz:${gameId}:geheim`

export const leesInhoud = (gameId) => leesLokaal(naam(gameId))
export const bewaarInhoud = (gameId, inhoud) => bewaarLokaal(naam(gameId), inhoud)

export function leesBestand(tekst) {
  let inhoud
  try {
    inhoud = JSON.parse(tekst)
  } catch {
    throw new Error('Dit is geen quizbestand')
  }
  return controleer(inhoud)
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
