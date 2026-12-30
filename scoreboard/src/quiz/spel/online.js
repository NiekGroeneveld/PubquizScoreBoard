// A quiz that stands ready on the site, for the director only.
//
// The site and the repository are public, so it stands there locked: AES-GCM
// with a key that is only in the director's own link (#quiz=...). The browser
// keeps the key after the first time. Even the name of the folder says nothing;
// it comes from the key. scripts/zet-online.mjs makes the folder.
//
//   klaar/<folder>/kop            what it is: { naam, versie, gemaakt, maat, delen }
//   klaar/<folder>/<versie>-<n>   the package (see pakket.js) in pieces
import { bewaarLokaal, leesLokaal } from '../opslag'
import { naar64, van64 } from './inhoud'
import { haal, mediaVan } from './media'
import { maakQuiz } from './loop'
import { openPakket, pakketLezer, sjablonen } from './pakket'

const PLEK = 'boysquiz:online'
const tekst = new TextEncoder()

// [{ sleutel, naam, versie }]: `versie` is the one that is on this computer.
const lijst = () => leesLokaal(PLEK) || []
const bewaar = (sleutel, erbij) => {
  const oud = lijst()
  const rest = oud.filter((o) => o.sleutel !== sleutel)
  bewaarLokaal(PLEK, [...rest, { ...oud.find((o) => o.sleutel === sleutel), sleutel, ...erbij }])
}

// Takes the key out of the address, so it is not in a screenshot of the page.
// Gives the key if this page was opened with the link.
export function sleutelUitLink() {
  const sleutel = new URLSearchParams(window.location.hash.slice(1)).get('quiz')
  if (!sleutel) return null
  window.history.replaceState(null, '', window.location.pathname + window.location.search)
  if (!/^[\w-]{43}$/.test(sleutel)) return null
  bewaar(sleutel, {})
  return sleutel
}

const map = async (sleutel) => naar64(new Uint8Array(await crypto.subtle.digest('SHA-256', tekst.encode(`map ${sleutel}`)))).slice(0, 22)

// A piece opens only under its own name, so pieces cannot be swapped.
async function lees(sleutel, naam) {
  const antwoord = await fetch(`klaar/${await map(sleutel)}/${naam}`, { cache: 'no-store' })
  if (!antwoord.ok) throw new Error(antwoord.status === 404 ? 'Deze quiz staat niet meer online.' : `De site gaf fout ${antwoord.status}.`)
  const bytes = new Uint8Array(await antwoord.arrayBuffer())
  const key = await crypto.subtle.importKey('raw', van64(sleutel), 'AES-GCM', false, ['decrypt'])
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12), additionalData: tekst.encode(naam) }, key, bytes.slice(12))
}

// Is everything of it in this browser?
async function compleet(naam) {
  const inhoud = sjablonen().find((s) => s.naam === naam)
  if (!inhoud) return false
  for (const bestand of mediaVan(maakQuiz(inhoud))) if (!(await haal(bestand).catch(() => null))) return false
  return true
}

// The quizzes this browser has a key of: { sleutel, naam, maat, stand } where
// stand is 'klaar', 'nieuw' (another version), 'mist' or 'weg' (cannot be read).
export async function onlineQuizzen() {
  return Promise.all(
    lijst().map(async ({ sleutel, naam, versie }) => {
      const heeft = naam && (await compleet(naam))
      try {
        const kop = JSON.parse(new TextDecoder().decode(await lees(sleutel, 'kop')))
        // The same quiz can also have come from a file, so the dates decide.
        const hier = Date.parse(sjablonen().find((s) => s.naam === kop.naam)?.versie) || 0
        const zelfde = kop.gemaakt ? Date.parse(kop.gemaakt) <= hier : versie === kop.versie
        return { ...kop, sleutel, stand: !heeft ? 'mist' : zelfde ? 'klaar' : 'nieuw' }
      } catch (err) {
        // Without internet the quiz that is here still works.
        return { sleutel, naam, stand: heeft ? 'klaar' : 'weg', fout: err.message }
      }
    })
  )
}

// What stands online of this quiz, for a browser that has its key. Null without internet.
export async function nieuwsteOnline(naam) {
  const koppen = await Promise.all(lijst().map(({ sleutel }) => lees(sleutel, 'kop').then((k) => ({ ...JSON.parse(new TextDecoder().decode(k)), sleutel }), () => null)))
  return koppen.filter((k) => k?.naam === naam && k.gemaakt).sort((a, b) => Date.parse(b.gemaakt) - Date.parse(a.gemaakt))[0] || null
}

export async function haalOnline({ sleutel, naam, versie, delen }, onStap = () => {}) {
  const stukken = []
  for (let n = 0; n < delen; n++) {
    onStap(`Ophalen: ${Math.round((100 * n) / delen)}%`)
    const deel = `${versie}-${n}`
    // The wifi of a living room: one hiccup is no reason to start again.
    stukken.push(await lees(sleutel, deel).catch(() => new Promise((r) => setTimeout(r, 1500)).then(() => lees(sleutel, deel))))
  }
  await openPakket(new Blob(stukken), (n, van) => onStap(`Filmpjes en foto's klaarzetten: ${n} van ${van}`))
  bewaar(sleutel, { naam, versie })
}

// For looking through a quiz (kijk/), mostly by somebody else. It opens as soon
// as the questions are here; the videos and photos follow while they look. It
// does not become one of the quizzes of this browser.
export async function bekijkOnline(sleutel, onInhoud, onStap) {
  if (!/^[\w-]{43}$/.test(sleutel)) throw new Error('De link is niet compleet. Kopieer hem helemaal.')
  const plek = `boysquiz:kijkt:${(await map(sleutel)).slice(0, 12)}`
  const eerder = leesLokaal(plek)
  const heeftAlles = async (inhoud) => {
    for (const naam of mediaVan(maakQuiz(inhoud))) if (!(await haal(naam).catch(() => null))) return false
    return true
  }
  const { versie, delen } = JSON.parse(new TextDecoder().decode(await lees(sleutel, 'kop')))
  if (eerder?.versie === versie && (await heeftAlles(eerder.inhoud))) return onInhoud(eerder.inhoud)
  const lezer = pakketLezer((inhoud) => {
    bewaarLokaal(plek, { versie, inhoud })
    onInhoud(inhoud)
  })
  for (let n = 0; n < delen; n++) {
    onStap(`Ophalen: deel ${n + 1} van ${delen}`)
    const deel = `${versie}-${n}`
    await lezer(await lees(sleutel, deel).catch(() => new Promise((r) => setTimeout(r, 1500)).then(() => lees(sleutel, deel))))
  }
}
