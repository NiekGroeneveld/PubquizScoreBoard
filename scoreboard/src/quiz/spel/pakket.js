// A quiz as one file: the questions with all their videos and photos. It is
// opened once on a computer. After that the quiz is on the start page there,
// with everything in this browser, so it also starts without internet. Nothing
// in it goes to the site.
//
// The file: the mark, the size of the head in twelve digits, the head as JSON
// ({ inhoud, bestanden: [{ naam, type, maat }] }), then the files in that order.
// The maker (bouw/) and scripts/maak-pakket.mjs make one.
import { bewaarLokaal, leesLokaal } from '../opslag'
import { leesBestand } from './inhoud'
import { alleVragen, maakQuiz } from './loop'
import { bewaarBestanden, haal, haalHoezen, mediaVan } from './media'

const MERK = 'BOYSQUIZ1\n'
const KOP = MERK.length + 12
const PLEK = 'boysquiz:sjablonen'

export const sjablonen = () => leesLokaal(PLEK) || []
export const bewaarSjabloon = (inhoud) => bewaarLokaal(PLEK, [inhoud, ...sjablonen().filter((s) => s.naam !== inhoud.naam)])

const hoezenVan = (inhoud) => alleVragen(maakQuiz(inhoud)).map((v) => v.hoes).filter(Boolean)

// Reads a package, or a file with only questions. Gives the questions.
export async function openPakket(bestand, onStap = () => {}) {
  const kop = await bestand.slice(0, KOP).text()
  if (!kop.startsWith(MERK)) {
    const inhoud = leesBestand(await bestand.text())
    bewaarSjabloon(inhoud)
    return inhoud
  }
  let plek = KOP + Number(kop.slice(MERK.length))
  const { inhoud, bestanden } = JSON.parse(await bestand.slice(KOP, plek).text())
  leesBestand(JSON.stringify(inhoud))
  // Half a download must not look like a whole quiz.
  if (plek + bestanden.reduce((som, b) => som + b.maat, 0) !== bestand.size) throw new Error('Het bestand is niet compleet')
  for (const [i, { naam, type, maat }] of bestanden.entries()) {
    onStap(i + 1, bestanden.length)
    // Its own bytes, not a piece of the file on disk: Safari can lose those.
    await bewaarBestanden([new File([await bestand.slice(plek, plek + maat).arrayBuffer()], naam, { type })])
    plek += maat
  }
  haalHoezen(hoezenVan(inhoud))
  bewaarSjabloon(inhoud)
  return inhoud
}

// The other way around: this quiz with its files from this browser, as one file.
export async function maakPakket(inhoud) {
  const bestanden = []
  for (const naam of mediaVan(maakQuiz(inhoud))) {
    const r = await haal(naam)
    if (!r) throw new Error(`${naam} staat niet op deze computer. Kies dat bestand opnieuw.`)
    bestanden.push({ naam, blob: r.blob })
  }
  const kop = new TextEncoder().encode(JSON.stringify({ inhoud, bestanden: bestanden.map(({ naam, blob }) => ({ naam, type: blob.type, maat: blob.size })) }))
  return new Blob([MERK, String(kop.length).padStart(12, '0'), kop, ...bestanden.map((b) => b.blob)])
}

// Reads a package that comes in pieces. The questions are known after the first
// piece; every file is kept as soon as it is complete.
export function pakketLezer(onInhoud) {
  let rest = new Blob([])
  let bestanden = null
  return async (stuk) => {
    rest = new Blob([rest, stuk])
    if (!bestanden) {
      const kop = await rest.slice(0, KOP).text()
      if (!kop.startsWith(MERK)) throw new Error('Dit is geen quizbestand')
      const eind = KOP + Number(kop.slice(MERK.length))
      if (rest.size < eind) return
      const { inhoud, bestanden: lijst } = JSON.parse(await rest.slice(KOP, eind).text())
      onInhoud(leesBestand(JSON.stringify(inhoud)))
      bestanden = lijst
      rest = rest.slice(eind)
    }
    while (bestanden.length && rest.size >= bestanden[0].maat) {
      const { naam, type, maat } = bestanden.shift()
      // One that is here already stays as it is, also how the director set it.
      if ((await haal(naam).catch(() => null))?.blob.size !== maat) await bewaarBestanden([new File([await rest.slice(0, maat).arrayBuffer()], naam, { type })])
      rest = rest.slice(maat)
    }
  }
}
