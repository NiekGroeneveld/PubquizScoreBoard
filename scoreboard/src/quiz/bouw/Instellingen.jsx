// The settings a quiz starts with. Only what is not the usual way is kept.
import { getal, INST } from '../spel/afspraken'
import { perRonde } from '../spel/vooraf'
import { Kies, Meer } from './velden'

const AAN = [[true, 'Ja'], [false, 'Nee']]
const plus = (...rij) => rij.map((n) => [n, n ? `${getal(n)} extra` : 'Geen'])
const tellen = (nul, ...rij) => [[0, nul], ...rij.map((n) => [n, `${n} tellen`])]
const VELD = {
  meteen: ['Wanneer mogen ze antwoorden?', [[true, 'Zodra de vraag op tv staat'], [false, 'Pas als de spelleider het start']]],
  toon: ['Hoe komen de antwoorden op tv?', [['samen', 'Allemaal tegelijk'], ['een', 'Eén voor één']]],
  anoniem: ['Namen bij de antwoorden', [[false, 'Zichtbaar'], [true, 'Eerst verborgen']]],
  vast: ['Antwoord veranderen', [[false, 'Mag tot de vraag sluit'], [true, 'Mag niet']]],
  voorbeeld: ['Voorbeeldvragen spelen', AAN],
  geven: ['Punten geven', [['vanzelf', 'Vanzelf waar dat kan'], ['zelf', 'De spelleider geeft alles']]],
  poort: ['Pas door als de punten zijn gegeven', AAN],
  zeker: ['Als eerste bevestigd, bij meerkeuze en typen', plus(0, 0.5, 1, 2)],
  zekerGoed: ['Die bonus alleen bij een goed antwoord', AAN],
  zekerTerug: ['Een bevestigd antwoord terugnemen', [[true, 'Mag'], [false, 'Mag niet']]],
  zekerStraf: ['Terugnemen kost', [[0, 'Niets'], [0.5, '0,5 punt'], [1, '1 punt']]],
  snel: ['Bonus voor de snelste, bij de andere rondes', plus(0, 1, 2, 3)],
  min: ['Punten eraf bij een fout antwoord', [[0, 'Geen'], [1, '1 eraf'], [2, '2 eraf']]],
  standDicht: ['Tussenstand', [[false, 'Na elke ronde'], [true, 'Geheim tot het einde']]],
  auto: ['Tijd per vraag', tellen('De spelleider sluit de vraag', 20, 30, 45, 60, 90)],
  tel: ['Aftellen bij het sluiten', [5, 10, 15, 20, 30].map((n) => [n, `${n} tellen`])],
  emoji: ['Emoji sturen naar de tv', AAN],
  reeks: ['Vlammetje bij wie op dreef is', AAN],
  filmStil: ['Geluid van filmpjes', [[false, 'Aan'], [true, 'Uit']]],
  lijst: ['Hoe speel je een lijst?', [['beurt', 'Om de beurt, hardop'], ['typ', 'Samen raden op de telefoon']]],
  lijstEen: ['Nummer 1 van de lijst', [[true, 'Telt dubbel'], [false, 'Telt gewoon']]],
  lijstLevens: ['Levens bij samen raden', [...[1, 2, 3, 5, 10].map((n) => [n, `${n}`]), [0, 'Onbeperkt']]],
  lijstClaim: ['Wie krijgt de punten bij samen raden?', [[false, 'Iedereen die het goed heeft'], [true, 'Alleen wie het eerst is']]],
  lijstLive: ['Op tv tijdens samen raden', [['vink', 'Alleen dat het geraden is'], ['naam', 'Ook het antwoord']]],
  lijstTijd: ['Tijd om samen te raden', [[0, 'De spelleider sluit'], [60, '1 minuut'], [90, '1,5 minuut'], [120, '2 minuten'], [180, '3 minuten']]],
  lijstWie: ['Op tv wie iets goed had', [[true, 'Meteen'], ['eind', 'Als de lijst open is'], [false, 'Nooit']]],
  dubbel: ['Dubbele punten in deze ronde', [[true, 'Ja']]],
}
const GROEPEN = [
  ['Antwoorden', ['meteen', 'toon', 'anoniem', 'vast', 'voorbeeld']],
  ['Punten', ['geven', 'poort', 'zeker', 'zekerGoed', 'zekerTerug', 'zekerStraf', 'snel', 'min', 'standDicht']],
  ['Tijd', ['auto', 'tel']],
  ['Lijsten', ['lijst', 'lijstEen', 'lijstLevens', 'lijstClaim', 'lijstLive', 'lijstTijd', 'lijstWie']],
  ['Tv en telefoons', ['emoji', 'reeks', 'filmStil']],
]

// `gewoon`: what holds without a choice, in words.
function Keuze({ k, w = {}, zet, gewoon }) {
  const [label, opties] = VELD[k]
  const v = w[k]
  // The options have an order, not a text: true and 0 are values too.
  const rij = v === undefined || opties.some(([x]) => x === v) ? opties : [...opties, [v, String(v)]]
  const kies = (i) => {
    const { [k]: _, ...rest } = w
    const nieuw = i === undefined ? rest : { ...rest, [k]: rij[i][0] }
    zet(Object.keys(nieuw).length ? nieuw : undefined)
  }
  return <Kies label={label} v={v === undefined ? '' : String(rij.findIndex(([x]) => x === v))} zet={(i) => kies(i && Number(i))} opties={[['', gewoon], ...rij.map(([, tekst], i) => [String(i), tekst])]} />
}

export function HeleQuiz({ q, zet }) {
  const w = q.instellingen
  return (
    <Meer titel="Spelregels" n={Object.keys(w || {}).length}>
      <p className="bw-hulp">Je hoeft hier niets te kiezen. Tijdens de avond kan de spelleider alles nog veranderen.</p>
      {GROEPEN.map(([titel, velden]) => (
        <div key={titel} className="bw-regels" role="group" aria-label={titel}>
          <h3>{titel}</h3>
          {velden.map((k) => <Keuze key={k} k={k} w={w} zet={(instellingen) => zet({ instellingen })} gewoon={`Gewoon: ${VELD[k][1].find(([x]) => x === INST[k])[1].toLowerCase()}`} />)}
        </div>
      ))}
    </Meer>
  )
}

export function PerRonde({ r, zet }) {
  return <div className="bw-regels">{perRonde(r).map((k) => <Keuze key={k} k={k} w={r.instellingen} zet={(instellingen) => zet({ instellingen })} gewoon={k === 'dubbel' ? 'Nee' : 'Zoals de hele quiz'} />)}</div>
}
