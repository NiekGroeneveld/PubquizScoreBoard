// Starts an evening with a quiz.
import { maakQuiz } from '../opslag'
import { STIJLEN } from '../stijlen'
import { bewaarInhoud } from './inhoud'
import { titelVan } from './loop'

export function begin(inhoud) {
  const style = STIJLEN[inhoud.thema]?.quiz ? inhoud.thema : 'kerstnacht'
  const id = maakQuiz({ style, name: titelVan(inhoud), spelers: inhoud.spelers, iconen: inhoud.iconen })
  bewaarInhoud(id, inhoud)
  window.location.assign(`?game=${id}&mode=regie`)
}
