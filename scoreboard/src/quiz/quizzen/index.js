import { STIJLEN } from '../stijlen'
import kerst from './kerst'
import kerst2026 from './kerst2026'
import oudennieuw from './oudennieuw'
import pubquiz from './pubquiz'

// An example in another style: its rounds take the backgrounds of that style in
// turn. The first one is that of the cover, so the first round starts at the next.
function inStijl(quiz, thema) {
  const decors = Object.keys(STIJLEN[thema].decors)
  return { ...quiz, thema, rondes: quiz.rondes.map((r, i) => (decors.includes(r.decor) ? r : { ...r, decor: decors[(i + 1) % decors.length] })) }
}

// For each style an example with made-up players: for the start page and as the
// start of a quiz of your own.
export const VOORBEELDEN = {
  kerstnacht: inStijl(kerst, 'kerstnacht'),
  vuurwerknacht: oudennieuw,
  kersttrui: inStijl(kerst, 'kersttrui'),
  middernacht: inStijl(oudennieuw, 'middernacht'),
  quizavond: inStijl(pubquiz, 'quizavond'),
  zeshoek: inStijl(pubquiz, 'zeshoek'),
}

// The quiz a new game starts with, by style. The director can load another
// one from a file. Kerstnacht is from the scoreboard, for The Boys themselves.
export const QUIZZEN = { ...VOORBEELDEN, kerstnacht: kerst2026 }
