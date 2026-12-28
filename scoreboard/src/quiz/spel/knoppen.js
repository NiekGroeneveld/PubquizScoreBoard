// Everything the director can do right now besides "next" and "back": one list
// for the buttons on the director's screen and for the keys on both screens.
// `menu`: not needed at every question, so it is in the Extra's window instead
// of next to the big button. Its key always works.
import { naamVan } from './Beeld'
import { FILM, filmEerst, heeftFilm, heelFilm, moetPunten } from './loop'

export function knoppen(b, acties) {
  if (b.regie.kijk != null) return []
  const { fase, vraag, lijst, regie } = b
  const rij = []
  const knop = (toets, tekst, doe, menu = false) => rij.push({ toets, tekst, doe, menu })
  // How to play this round: the players vote, the director can always decide.
  if (b.poll?.vormen) {
    b.poll.vormen.forEach((vorm, i) => knop(`${i + 1}`, `Speel: ${b.poll.opties[i]}`, () => acties.kiesVorm(vorm)))
    return rij
  }
  if (!b.poll && b.vb) knop('D', 'Sla dit voorbeeld over', acties.voorbeeldOver, true)
  if (fase === 'ronde' && b.inst.voorbeeld && b.ronde.voorbeelden.length) knop('D', 'Begin zonder voorbeeld', acties.voorbeeldenOver, true)
  if (b.invoer) {
    if (b.telt) {
      knop('+', '10 tellen erbij', acties.langer)
      knop('S', 'Stop met tellen', () => acties.aftellen(null))
    } else if (b.allesBinnen) knop('+', 'Nog 10 tellen', acties.langer)
    else knop('S', 'Sluit meteen, zonder tellen', acties.sluit)
  }
  // The part of the question again until the answers are in, after that all of it.
  const heel = heelFilm(vraag)
  const opnieuw = filmEerst(vraag) ? (b.kijkt ? regie.film > 0 : fase === 'lees' || fase === 'open' || b.heel || (fase === 'goed' && heel))
    : heeftFilm(vraag) && ((fase === 'lees' && regie.film > 0) || (fase === 'goed' && (!vraag.antwoordfoto || FILM.test(vraag.antwoordfoto))))
  if (opnieuw) {
    if (regie.film > 0 || !filmEerst(vraag)) knop('B', regie.pauze ? 'Speel verder' : 'Pauzeer het filmpje', acties.pauzeer)
    knop('V', fase === 'goed' && heel ? 'Speel het hele filmpje' : 'Speel het filmpje nog een keer', acties.film)
  }
  if ((fase === 'lees' || fase === 'goed') && (vraag.media?.length === 1 || vraag.beeld)) {
    knop('M', regie.vol ? 'Toon de hele dia weer' : 'Vul de tv met het beeld', acties.vol, !regie.vol)
  }
  if (regie.zoom) knop('O', 'Zoom uit', () => acties.zoom(null))
  if (fase === 'dicht' || fase === 'antw') {
    const nog = b.spelers.some((id) => b.antwoord(id) && !b.tv[id])
    // "Next" already does one of the two.
    const eens = b.inst.toon === 'een'
    // Halfway through the answers, or without names, the next click belongs here.
    if (nog && !eens) knop('1', fase === 'dicht' ? 'Toon ze één voor één' : 'Toon het volgende antwoord', acties.volgende, fase === 'dicht')
    const eerstFilm = fase === 'dicht' && heel && !b.heel
    if (nog && (fase === 'antw' || eens || eerstFilm)) knop('A', eerstFilm ? 'Toon de antwoorden, zonder filmpje' : 'Toon alle antwoorden', acties.alles, eens)
    if (fase === 'antw' && !nog) knop('H', 'Haal de antwoorden van tv', acties.niets, true)
    knop('N', b.regie.namen ? 'Verberg de namen' : 'Toon de namen', acties.namen, b.regie.namen)
  }
  if (fase === 'dicht' && vraag.soort !== 'teken') knop('G', 'Sla over, toon het goede antwoord', acties.slaOver, true)
  if (fase === 'goed' && b.onthuld) {
    if (!b.nagekeken && !b.vb) knop('P', 'Geef iedereen de voorgestelde punten', () => acties.kijkNa(), moetPunten(b))
    if (b.spelers.some((id) => b.oordeel(id) != null)) knop('W', 'Haal deze punten weer weg', acties.trekIn, true)
  }
  if (fase === 'lijst') {
    if (lijst.beurt) knop('X', `Fout, ${naamVan(lijst.beurt)} ligt eruit`, () => acties.lijstBeurt('x'))
    if (lijst.typ && lijst.dicht) knop('Z', lijst.klaar ? 'Haal de punten weer weg' : lijst.toon ? 'Verberg de lijst weer' : 'Laat ze verder typen', acties.lijstTerug)
    else if (lijst.gedaan.length || lijst.toon) knop('Z', lijst.klaar ? 'Haal de extra punten weer weg' : 'Maak de laatste beurt ongedaan', acties.lijstTerug)
  }
  if (acties.kanOngedaan()) knop('U', 'Maak ongedaan', acties.ongedaan)
  return rij
}
