// A quiz as one file: the questions with all their videos and photos. It is
// opened once on a computer. After that the quiz is on the start page there,
// with everything in this browser, so it also starts without internet. Nothing
// in it goes to the site.
//
// The file: the mark, the size of the head in twelve digits, the head as JSON
// ({ inhoud, bestanden: [{ naam, type, maat }] }), then the files in that order.
// scripts/maak-pakket.mjs makes one.
import { bewaarLokaal, leesLokaal } from '../opslag'
import { leesBestand } from './inhoud'
import { maakQuiz } from './loop'
import { bewaarBestanden, haalHoezen } from './media'

const MERK = 'BOYSQUIZ1\n'
const KOP = MERK.length + 12
const PLEK = 'boysquiz:sjablonen'

export const sjablonen = () => leesLokaal(PLEK) || []
const bewaarSjabloon = (inhoud) => bewaarLokaal(PLEK, [inhoud, ...sjablonen().filter((s) => s.naam !== inhoud.naam)])

const hoezenVan = (inhoud) => maakQuiz(inhoud).rondes.flatMap((r) => r.vragen.map((v) => v.hoes)).filter(Boolean)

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
