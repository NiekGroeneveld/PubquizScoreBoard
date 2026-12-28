// Settings that come with a quiz: `instellingen` on the quiz and on a round.
// They are what a new game starts with; from then on the director's page has
// the last word (Instellingen.jsx). A game that already runs never gets them.
import { INST, rondeKeuzes } from './afspraken'

const KEUZES = { toon: ['samen', 'een'], geven: ['vanzelf', 'zelf'], lijst: ['beurt', 'typ'], lijstLive: ['vink', 'naam'], lijstWie: [true, 'eind', false] }
// These are about one round or one list, so they are not for the whole quiz.
const NIET = ['ronde', 'per', 'dubbel', 'lijstPer']
export const HEEL = Object.keys(INST).filter((k) => !NIET.includes(k))
export const perRonde = (ronde) => [...(ronde.soort !== 'orde' && !ronde.inzet ? ['dubbel'] : []), ...rondeKeuzes(ronde)]

const past = (k, v) => (KEUZES[k] ? KEUZES[k].includes(v) : typeof INST[k] === 'number' ? Number.isFinite(v) && v >= 0 : typeof v === 'boolean')
const zuiver = (wens, mag) => Object.fromEntries(Object.entries(wens && typeof wens === 'object' ? wens : {}).filter(([k, v]) => mag.includes(k) && past(k, v)))

// The `inst` of a new game, or null when the quiz has no wishes. What it does
// not know is left out, so an odd file still starts.
export function vooraf(inhoud) {
  const inst = zuiver(inhoud.instellingen, HEEL)
  // The rounds as maakQuiz counts them.
  inhoud.rondes.filter((ronde) => ronde.soort !== 'missies').forEach((ronde, r) => {
    const { dubbel, ...eigen } = zuiver(ronde.instellingen, perRonde(ronde))
    if (dubbel) inst.dubbel = { ...inst.dubbel, [`r${r}`]: true }
    if (Object.keys(eigen).length) inst.ronde = { ...inst.ronde, [`r${r}`]: eigen }
  })
  return Object.keys(inst).length ? inst : null
}

// For whoever writes a quiz: says what would be left out.
export function keurInstellingen(inhoud) {
  const keur = (wens, mag, waar) => {
    if (wens == null) return
    if (typeof wens !== 'object' || Array.isArray(wens)) throw new Error(`${waar}: instellingen is geen lijst met namen en waarden`)
    for (const [k, v] of Object.entries(wens)) {
      if (!mag.includes(k)) throw new Error(`${waar}: de instelling "${k}" bestaat hier niet. Kies uit: ${mag.join(', ')}`)
      if (!past(k, v)) throw new Error(`${waar}: ${JSON.stringify(v)} kan niet bij de instelling "${k}"`)
    }
  }
  keur(inhoud.instellingen, HEEL, 'De quiz')
  inhoud.rondes.forEach((ronde, r) => keur(ronde.instellingen, perRonde(ronde), `Ronde ${r + 1}`))
  return inhoud
}
