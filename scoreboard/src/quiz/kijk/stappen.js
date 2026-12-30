// A quiz as a slideshow for one person: which slides, and what the evening looks
// like at each of them. No game, no phones and no database, so nobody answers
// and there are no points. Each step stands on its own, so any step can be next.
import { filmEerst, heeftFilm, letter, maakBeeld, REGIE, stappen, vraagVan } from '../spel/loop'
import { SPELERS } from '../spelers'
import { vooraf } from '../spel/vooraf'

// [{ i, r, regie, toon, tot, tempo }]: `i` is the place in the loop of the quiz.
// An answer in parts goes on by itself until `tot`, one part every `tempo` ms.
export function maakStappen(quiz) {
  const uit = []
  quiz.loop.forEach((st, i) => {
    const zet = (regie = {}, extra) => uit.push({ i, r: st.r, regie, ...extra })
    if (['omslag', 'spelers', 'ronde'].includes(st.s)) return zet()
    if (st.s !== 'vraag') return
    const v = vraagVan(quiz, st)
    // A question about a drawing that nobody made.
    if (v.tekening) return
    if (st.f === 'lijst') {
      zet()
      zet({}, { toon: true })
    } else if (st.f === 'lees') {
      if (v.hints) v.hints.forEach((_, n) => zet({ onth: n + 1 }))
      else if (filmEerst(v)) {
        zet({ film: 1 })
        zet({ film: 1, onth: 1 })
      } else zet({ film: heeftFilm(v) ? 1 : 0 })
    } else if (st.f === 'goed') {
      // The answer is what the players say, so without players there is none.
      if (['wijs', 'teken'].includes(v.soort) || v.meeste || v.iedereen) return
      // Gifts and places open one after another, by themselves.
      zet({ onth: 1, film: 1 }, { tot: stappen(v), tempo: v.soort === 'wie' ? 1900 : 900 })
    }
  })
  return [...uit, { eind: true }]
}

export function beeldVan(quiz, stap, onth = stap.regie.onth || 0) {
  const key = vraagVan(quiz, quiz.loop[stap.i])?.key
  const regie = { ...REGIE, ...stap.regie, onth, i: stap.i, inst: vooraf(quiz) }
  const data = {
    naam: quiz.titel, scores: {}, regels: [], nietMee: {}, bekend: true, wacht: 0, verbonden: true, verschil: 0,
    quiz: { regie, ...(stap.toon && { lijst: { [key]: { toon: true } }, gesloten: { [key]: true } }) },
  }
  const b = maakBeeld(quiz, data, SPELERS.map((s) => s.id), regie)
  // Nobody chose one of the exercises, so all of them are the answer.
  if (b.vraag?.opdracht) return { ...b, bet: null, betKlaar: true, vraag: { ...b.vraag, goed: b.vraag.opdrachten.map((o, n) => `${letter(n)}. ${o}`).join('\n') } }
  return b
}
