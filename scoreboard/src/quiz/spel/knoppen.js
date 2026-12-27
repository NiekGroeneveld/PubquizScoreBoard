// Everything the director can do right now besides "next" and "back": one list
// for the buttons on the director's screen and for the keys on both screens.
import { naamVan } from './Beeld'
import { FILM, heeftFilm } from './loop'

export function knoppen(b, acties) {
  if (b.regie.kijk != null) return []
  const { fase, vraag, lijst } = b
  const rij = []
  const knop = (toets, tekst, doe) => rij.push({ toets, tekst, doe })
  if (fase === 'open' || fase === 'stem') {
    if (b.telt) {
      knop('+', '10 tellen erbij', acties.langer)
      knop('S', 'Stop met tellen', () => acties.aftellen(null))
    } else if (b.allesBinnen) knop('+', 'Nog 10 tellen', acties.langer)
    else knop('S', 'Sluit meteen, zonder tellen', acties.sluit)
  }
  if (heeftFilm(vraag) && ((fase === 'lees' && b.regie.film > 0) || (fase === 'goed' && (!vraag.antwoordfoto || FILM.test(vraag.antwoordfoto))))) {
    knop('V', fase === 'goed' && !vraag.antwoordfoto ? 'Speel het hele filmpje' : 'Speel het nog een keer', acties.film)
  }
  if (fase === 'dicht' || fase === 'antw') {
    const nog = b.spelers.some((id) => b.antwoord(id) && !b.tv[id])
    if (nog) knop('1', fase === 'dicht' ? 'Toon ze één voor één' : 'Toon het volgende antwoord', acties.volgende)
    if (fase === 'antw' && nog) knop('A', 'Toon alle antwoorden', acties.alles)
    if (fase === 'antw' && !nog) knop('H', 'Haal de antwoorden van tv', acties.niets)
    knop('N', b.regie.namen ? 'Verberg de namen' : 'Toon de namen', acties.namen)
  }
  if (fase === 'dicht' && vraag.soort !== 'teken') knop('G', 'Sla over, toon het goede antwoord', acties.slaOver)
  if (fase === 'goed' && b.onthuld) {
    if (b.kanNakijken && !b.nagekeken) knop('P', 'Reken de punten uit voor iedereen', acties.kijkNa)
    if (b.spelers.some((id) => b.oordeel(id) != null)) knop('W', 'Haal de punten van deze vraag weer weg', acties.trekIn)
  }
  if (fase === 'lijst') {
    if (lijst.beurt) knop('X', `Fout, ${naamVan(lijst.beurt)} ligt eruit`, () => acties.lijstBeurt('x'))
    if (lijst.gedaan.length || lijst.toon) knop('Z', lijst.klaar ? 'Haal de punten weer weg' : 'Maak de laatste stap ongedaan', acties.lijstTerug)
  }
  return rij
}
