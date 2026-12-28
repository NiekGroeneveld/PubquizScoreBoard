// What the director can change during the evening. It lives with the state of
// the director, so it holds at once on every screen and stays with the game.
// Without a choice everything works as it always did.
// Half points exist too: 1,5.
export const getal = (n) => String(n).replace('.', ',')
export const teken = (n) => (n > 0 ? `+${getal(n)}` : n < 0 ? `−${getal(-n)}` : '0')

export const INST = {
  toon: 'samen', // 'een': "next" shows the answers one by one
  anoniem: false, // answers come on the TV without names
  poort: true, // "next" gives the points before it moves on
  geven: 'vanzelf', // points come with the right answer, where the quiz can check it; 'zelf': the director gives them
  snel: 0, // extra points for the first one who is right
  zeker: 0.5, // trivia: points for the first one who confirms an answer, 0: no confirming
  zekerStraf: 0.5, // points off for each time someone takes a confirmed answer back
  zekerTerug: true, // whether that is allowed
  zekerGoed: true, // the bonus is only for a right answer
  min: 0, // points off for a wrong answer
  ronde: null, // { r2: { auto: 30 } }: other than the whole quiz, for one round
  per: null, // { r2: { punten: 1, alles: 2 } }: other points than the quiz says, for one round
  reeks: false, // the TV shows how many questions in a row someone got points for
  dubbel: null, // { r2: true }: rounds that count double
  meteen: true, // phones can answer as soon as the question is on the TV, not only once the director opens it
  auto: 0, // seconds per question, 0: the director closes it
  tel: 10, // seconds of the last countdown
  vast: false, // an answer that is sent cannot be changed
  standDicht: false, // no scores between the rounds
  voorbeeld: true, // a round starts with its examples, which give no points
  emoji: true, // players send emoji to the TV while they wait
  filmStil: false, // videos without sound
  lijst: 'beurt', // 'typ': everyone types a list on their phone, at once
  lijstPer: null, // { r1v0: 'typ' }: other than the rest, for one list
  lijstTijd: 0, // seconds for a list that is typed, 0: the director closes it
  lijstLevens: 3, // wrong guesses in a typed list before someone is out, 0: no limit
  lijstEen: true, // the first line of a list counts double
  lijstClaim: false, // only the first one who has a line gets the points
  lijstLive: 'vink', // while they type the TV shows only that a line was found, 'naam': also what it is
  lijstWie: true, // whether the TV shows who had an answer; 'eind': once the list is shown
}

// What holds in one round: the settings of the whole quiz, and what that round
// does differently.
export const instVan = (inst, r) => ({ ...INST, ...inst, ...inst?.ronde?.[`r${r}`] })

// An example can have its own way to play (vraag.vorm).
export const lijstTypt = (inst, vraag) => (vraag?.vorm || inst.lijstPer?.[vraag?.key] || inst.lijst) === 'typ'

export const isRondeDubbel = (inst, r) => Boolean(inst.dubbel?.[`r${r}`])

// Confirming is for trivia: questions of the quiz itself, not about someone.
export const metZeker = (ronde, vraag) => ['keuze', 'tekst'].includes(ronde?.soort) && !ronde.inzet && !vraag?.van

const NIETS = { maal: 1, snel: 0, min: 0, een: 1 }

// What a round can give points for, and how the director's screen calls it.
const PER_SOORT = {
  wie: [['punten', 'Per goede persoon'], ['alles', 'Alles goed, erbij']],
  meer: [['punten', 'Per goede persoon'], ['alles', 'Alles goed, erbij']],
  rang: [['punten', 'Per goede plek'], ['naast', 'Eén plek ernaast'], ['alles', 'Alles goed, erbij']],
  lijst: [['punten', 'Typen, per goed antwoord'], ['beurt', 'Om de beurt, per goed antwoord'], ['bonus', 'Laatste over, erbij']],
  teken: [['punten', 'Per stem']],
  opdracht: [['punten', 'Goed geraden']],
  orde: [],
}
export const puntVelden = (ronde) => PER_SOORT[ronde.soort] || [['punten', 'Per goed antwoord']]
const VELDEN = ['punten', 'alles', 'naast', 'beurt', 'bonus']
// The points of a round: from the quiz, or what the director made of it.
export const puntenVan = (inst, ronde, r) => Object.fromEntries(VELDEN.map((k) => [k, inst.per?.[`r${r}`]?.[k] ?? ronde[k] ?? 0]))

// How a question counts. It is kept with the first points that are given, so a
// later change never rewrites what somebody already has.
export function teltVan(q, inst, st, vraag, ronde) {
  const waard = ronde ? puntenVan(inst, ronde, st.r) : {}
  if (vraag && q.telt?.[vraag.key]) return { ...NIETS, ...waard, ...q.telt[vraag.key] }
  if (vraag && (q.oordeel?.[vraag.key] || (q.lijst?.[vraag.key]?.beurten || q.lijst?.[vraag.key]?.klaar))) return { ...NIETS, ...waard }
  if (st.s === 'orde' && q.orde?.[st.r]?.klaar) return { ...NIETS, maal: q.orde[st.r].maal || 1 }
  const zeker = inst.zeker > 0 && metZeker(ronde, vraag)
  return { maal: (isRondeDubbel(inst, st.r) ? 2 : 1) * (vraag?.maal || 1), snel: zeker ? inst.zeker : inst.snel, ...(zeker && { zeker, straf: inst.zekerTerug ? inst.zekerStraf : 0, eis: inst.zekerGoed }), min: inst.min, een: ronde?.soort === 'lijst' && inst.lijstEen ? 2 : 1, ...waard }
}

const punt = (n) => (n === 1 ? '1 punt' : `${getal(n)} punten`)

// Which kinds of rounds a rule is about.
const metSnel = (ronde) => !['teken', 'schets', 'lijst', 'orde'].includes(ronde.soort)
export const metMin = (ronde, soort = ronde.soort) => !ronde.inzet && !['teken', 'wijs', 'lijst', 'orde'].includes(soort)

// The settings a round can do differently, as far as they do something there.
export function rondeKeuzes(ronde) {
  if (['lijst', 'orde'].includes(ronde.soort)) return []
  const teken = ronde.soort === 'teken'
  return [!teken && 'meteen', !teken && 'auto', metSnel(ronde) && 'snel', metMin(ronde) && 'min', 'toon', !teken && 'anoniem', !teken && 'vast'].filter(Boolean)
}

// The rules that differ from usual, for the TV and the phones. `kort` is for
// next to a question, `lang` for the title of a round.
export function regelsVan({ ronde, inst, telt, st, vraag }) {
  const rij = []
  const regel = (k, kort, lang) => rij.push({ k, kort, lang })
  if (ronde) {
    const speelt = !['stand', 'eind'].includes(st.s)
    if (speelt && telt.maal > 1) regel('dubbel', telt.maal === 2 ? 'Dubbele punten' : `Punten ×${telt.maal}`, `${telt.maal === 2 ? 'Dubbele punten' : `Punten ×${telt.maal}`}: alles telt ${telt.maal} keer`)
    if (speelt && telt.zeker) regel('snel', `Bevestig als eerste: +${getal(telt.snel)}`, `Als eerste bevestigd${telt.eis ? ' en goed' : ''}: ${punt(telt.snel)} extra${telt.straf ? `. Terugnemen kost ${punt(telt.straf)} en de bonus` : ''}`)
    else if (speelt && telt.snel && metSnel(ronde)) regel('snel', `Snelste +${getal(telt.snel)}`, `Als eerste goed: ${punt(telt.snel)} extra`)
    if (speelt && telt.min && metMin(ronde)) regel('min', `Fout −${telt.min}`, `Fout antwoord: ${punt(telt.min)} eraf`)
    if (speelt && inst.auto && !['teken', 'lijst', 'orde'].includes(ronde.soort)) regel('auto', `${inst.auto} tellen`, `${inst.auto} tellen per vraag`)
    if (speelt && inst.vast && !['teken', 'lijst', 'orde'].includes(ronde.soort)) regel('vast', 'Antwoord is definitief', 'Je antwoord is meteen definitief')
    if (speelt && inst.lijstClaim && ronde.soort === 'lijst' && lijstTypt(inst, vraag)) regel('claim', 'Wie eerst is, claimt', 'Wie een antwoord als eerste typt, krijgt het punt')
    if (st.s === 'vraag' && vraag?.soort === 'tekst' && !vraag.van) regel('spelling', 'Spelling maakt niet uit', 'Spelling maakt niet uit')
    if (inst.standDicht && st.s !== 'vraag' && st.s !== 'eind') regel('stand', 'Stand geheim', 'De stand blijft geheim tot het einde')
  }
  return rij
}
