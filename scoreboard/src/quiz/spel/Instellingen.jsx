// The settings of the evening: a page of its own on the director's screen, next
// to the slide and the big buttons, so the quiz can go on while you change
// something. Every choice holds at once. One part for the whole quiz, and one for
// each round with only what does something there.
import { useContext, useEffect, useRef, useState } from 'react'
import { getal, INST, instVan, isRondeDubbel, lijstTypt, metZeker, puntenVan, puntVelden, regelsVan, rondeKeuzes } from './afspraken'
import { eigenMuziek } from '../stijlen'
import { Thema } from './Beeld'

// What is on now, in a few words for the button that opens this page.
export function samenvatting(b) {
  const { inst } = b
  const per = Object.values(inst.per || {}).filter(Boolean).length
  const n = Object.values(inst.dubbel || {}).filter(Boolean).length
  return [
    per && 'punten per ronde aangepast',
    n && (n === 1 ? '1 ronde dubbel' : `${n} rondes dubbel`),
    inst.zeker > 0 && `eerste bevestigd +${getal(inst.zeker)}`,
    inst.snel && `snelste +${inst.snel}`,
    inst.min && `fout −${inst.min}`,
    !inst.meteen && 'antwoorden start jij',
    inst.auto && `${inst.auto} tellen per vraag`,
    inst.toon === 'een' && 'antwoorden één voor één',
    inst.anoniem && 'zonder namen',
    inst.reeks && 'vlammetjes',
    inst.vast && 'antwoord definitief',
    inst.standDicht && 'stand geheim',
    inst.lijst === 'typ' && (inst.lijstClaim ? 'lijst typen en claimen' : 'lijst typen'),
    inst.geven === 'zelf' && 'punten geef je zelf',
    !inst.poort && 'doorgaan zonder punten mag',
  ].filter(Boolean).join(', ')
}

// One setting: what it is, what it does, and the choices next to each other.
function Keuze({ titel, uitleg, v, opties, zet, anders }) {
  return (
    <div className={`i-keuze ${opties.length > 3 ? 'i-ruim' : ''} ${anders ? 'anders' : ''}`} role="group" aria-label={titel}>
      <p>
        <b>{titel}{anders && <small>anders</small>}</b>
        <span>{uitleg}</span>
      </p>
      <div>
        {opties.map(([k, tekst]) => (
          <button key={String(k)} type="button" aria-pressed={v === k} onClick={() => v !== k && zet(k)}>{tekst}</button>
        ))}
      </div>
    </div>
  )
}
const Aan = (p) => <Keuze {...p} opties={p.opties || [[false, 'Uit'], [true, 'Aan']]} />

// These can also be different in one round (rondeKeuzes).
const PER_RONDE = {
  meteen: { titel: 'Wanneer mogen ze antwoorden?', uitleg: 'Zodra de vraag op tv staat, ook tijdens een filmpje. Of pas als jij het start.', opties: [[true, 'Meteen'], [false, 'Als ik start']] },
  toon: { titel: 'Antwoorden vrijgeven', uitleg: 'Wat de grote knop doet als iedereen klaar is. Voor één vraag kan het anders, met 1 of A.', opties: [['samen', 'Allemaal tegelijk'], ['een', 'Eén voor één']] },
  anoniem: { titel: 'Namen bij de antwoorden', uitleg: 'Verborgen: de groep raadt van wie het is, en jij toont de namen met N.', opties: [[false, 'Zichtbaar'], [true, 'Verborgen']] },
  vast: { titel: 'Antwoord veranderen', uitleg: 'Of spelers nog mogen wisselen tot jij sluit.', opties: [[false, 'Mag'], [true, 'Mag niet']] },
  auto: { titel: 'Tijd per vraag', uitleg: 'De vraag sluit daarna vanzelf. Niet bij tekenen, stemmen en lijsten.', opties: [[0, 'Ik sluit zelf'], [20, '20'], [30, '30'], [45, '45'], [60, '60'], [90, '90 tellen']] },
  snel: { titel: 'Bonus voor de snelste', uitleg: 'Voor wie als eerste het helemaal goede antwoord gaf. Niet als spelers bij een ronde hun antwoord bevestigen.', opties: [[0, 'Uit'], [1, '+1'], [2, '+2'], [3, '+3']] },
  min: { titel: 'Minpunten', uitleg: 'Voor een fout antwoord. Niets invullen kost niets.', opties: [[0, 'Uit'], [1, '−1'], [2, '−2']] },
}
const kort = (k, v) => PER_RONDE[k].opties.find(([x]) => x === v)?.[1] ?? v

// What is different in this round than the quiz or the rest of the evening.
const eigenVan = (inst, ronde, r) => rondeKeuzes(ronde).filter((k) => inst.ronde?.[`r${r}`]?.[k] != null)
const isAnders = (inst, ronde, r) => Boolean(inst.per?.[`r${r}`]) || isRondeDubbel(inst, r) || eigenVan(inst, ronde, r).length > 0

function HeleQuiz({ b, inst, acties, geluid }) {
  const { stijl } = useContext(Thema)
  const zet = (k) => (v) => acties.stel({ [k]: v })
  // Which rounds do not follow this one.
  const vrij = (k) => {
    const anders = b.quiz.rondes.filter((ronde, r) => eigenVan(inst, ronde, r).includes(k)).map((ronde) => ronde.naam)
    return <Keuze {...PER_RONDE[k]} uitleg={anders.length ? <>{PER_RONDE[k].uitleg} <em>Anders bij {anders.join(', ')}.</em></> : PER_RONDE[k].uitleg} v={inst[k]} zet={zet(k)} />
  }
  return (
    <>
      <h3>Antwoorden</h3>
      <div className="i-vak">
        {b.quiz.rondes.some((r) => r.voorbeelden.length > 0) && <Aan titel="Voorbeeldvraag bij elke ronde" uitleg="Een oefenvraag zonder punten. Overslaan kan ook per keer, met D." v={inst.voorbeeld} zet={zet('voorbeeld')} />}
        {vrij('meteen')}
        {vrij('toon')}
        {vrij('anoniem')}
        {vrij('vast')}
      </div>

      <h3>Punten</h3>
      <div className="i-vak">
        <Keuze titel="Punten geven" uitleg="Vanzelf kan bij meerkeuze, cadeaus, liedjes, volgordes en lijsten. Getypte antwoorden, missies en tekeningen geef jij." v={inst.geven} zet={zet('geven')} opties={[['vanzelf', 'Vanzelf bij het goede antwoord'], ['zelf', 'Ik geef ze']]} />
        <Aan titel="Eerst punten geven, dan door" uitleg="De grote knop geeft eerst de punten en gaat dan pas verder. Had niemand het goed, dan zeg je dat met een aparte knop." v={inst.poort} zet={zet('poort')} />
        {vrij('snel')}
        {vrij('min')}
        <Keuze titel="Tussenstand" uitleg="Geheim: niemand ziet de stand, tot de einduitslag." v={inst.standDicht} zet={zet('standDicht')} opties={[[false, 'Na elke ronde'], [true, 'Geheim tot het einde']]} />
      </div>

      <h3>Tijd</h3>
      <div className="i-vak">
        {vrij('auto')}
        <Keuze titel="Aftellen als jij sluit" uitleg="Hoe lang iedereen nog heeft na je klik." v={inst.tel} zet={zet('tel')} opties={[[5, '5'], [10, '10'], [15, '15'], [20, '20'], [30, '30 tellen']]} />
      </div>

      <h3>Tv en telefoons</h3>
      <div className="i-vak">
        <Keuze titel="Weergave" uitleg="Op de tv en op alle telefoons." v={!stijl.kaal} zet={acties.iconen} opties={[[true, 'Figuren'], [false, 'Alleen namen']]} />
        <Aan titel="Emoji van de telefoons" uitleg="Wie wacht, kan een emoji over de tv laten vliegen. Niet tijdens een vraag of een filmpje." v={inst.emoji} zet={zet('emoji')} />
        <Aan titel="Vlammetje bij wie op dreef is" uitleg="Onderin de tv: hoeveel vragen achter elkaar iemand punten kreeg, vanaf twee. De langste reeks krijgt de grootste vlam." v={inst.reeks} zet={zet('reeks')} />
        <Keuze titel="Bewegende achtergrond" uitleg="Zet dit uit als de tv hapert." v={!b.regie.kalm} zet={acties.kalm} opties={[[true, 'Aan'], [false, 'Uit']]} />
      </div>

      <h3>Geluid</h3>
      <div className="i-vak">
        <Aan titel="Geluidseffecten" uitleg="Zoals het tikken en het juichen." v={geluid.keuze.effecten} zet={(v) => geluid.zet({ effecten: v })} />
        <Keuze titel="Geluid van de filmpjes" uitleg="Uit laat alleen het beeld zien." v={inst.filmStil} zet={zet('filmStil')} opties={[[true, 'Uit'], [false, 'Aan']]} />
        {(eigenMuziek(b.data.stijl) || b.quiz.muziek) && <Aan titel="Muziek op de achtergrond" uitleg="Stopt vanzelf bij een filmpje of een nummer." v={geluid.keuze.kerst} zet={(v) => geluid.zet({ kerst: v })} />}
      </div>
    </>
  )
}

function Bevestigen({ inst, acties }) {
  const zet = (k) => (v) => acties.stel({ [k]: v })
  return (
    <>
      <h3>Als eerste bevestigd</h3>
      <div className="i-vak">
        <Keuze titel="Als eerste bevestigd" uitleg="Wie bevestigt, zet het antwoord vast. De eerste krijgt de bonus." v={inst.zeker} zet={zet('zeker')} opties={[[0, 'Uit'], [0.5, '+0,5'], [1, '+1'], [2, '+2']]} />
        {inst.zeker > 0 && <Keuze titel="Bonus alleen als het goed is" uitleg="Anders loont het om meteen iets te gokken." v={inst.zekerGoed} zet={zet('zekerGoed')} opties={[[true, 'Ja'], [false, 'Nee, altijd']]} />}
        {inst.zeker > 0 && <Keuze titel="Bevestigd antwoord terugnemen" uitleg="Wie terugneemt, doet bij die vraag niet meer mee voor de bonus." v={inst.zekerTerug ? inst.zekerStraf : null} zet={(v) => acties.stel(v == null ? { zekerTerug: false } : { zekerTerug: true, zekerStraf: v })} opties={[[0, 'Gratis'], [0.5, 'Kost 0,5'], [1, 'Kost 1'], [null, 'Mag niet']]} />}
      </div>
    </>
  )
}

function Lijst({ inst, ronde, acties }) {
  const zet = (k) => (v) => acties.stel({ [k]: v })
  const eigen = Object.values(inst.lijstPer || {}).some(Boolean)
  // Only what goes with the way this round is played.
  const [typt, beurt] = [true, false].map((t) => ronde.vragen.some((v) => lijstTypt(inst, v) === t))
  return (
    <>
      <h3>Zo speel je de lijst</h3>
      <div className="i-vak">
        <Keuze titel="Zo speel je een lijst" uitleg="Per lijst kun je bij Antwoorden iets anders kiezen, voordat die begint." v={eigen ? null : inst.lijst} zet={(v) => acties.stel({ lijst: v, lijstPer: null })} opties={[['beurt', 'Om de beurt, hardop'], ['typ', 'Samen raden op de telefoon']]} />
        <Keuze titel="Nummer 1 van de lijst" v={inst.lijstEen} zet={zet('lijstEen')} opties={[[true, 'Telt dubbel'], [false, 'Telt gewoon']]} />
        {typt && (
          <>
            <Keuze titel="Levens bij samen raden" uitleg="Een fout antwoord kost een leven. Een dubbel antwoord niet." v={inst.lijstLevens} zet={zet('lijstLevens')} opties={[[1, '1'], [2, '2'], [3, '3'], [5, '5'], [10, '10'], [0, 'Onbeperkt']]} />
            <Keuze titel="Punten bij samen raden" uitleg="Bij claimen krijgt alleen wie het eerst is het punt. Het antwoord staat dan meteen op tv." v={inst.lijstClaim} zet={zet('lijstClaim')} opties={[[false, 'Elk goed antwoord telt'], [true, 'Wie eerst is, claimt']]} />
            {!inst.lijstClaim && <Keuze titel="Op tv terwijl ze typen" uitleg="Met het antwoord erbij kunnen anderen het overnemen." v={inst.lijstLive} zet={zet('lijstLive')} opties={[['vink', 'Alleen dat het geraden is'], ['naam', 'Ook het antwoord']]} />}
            <Keuze titel="Tijd om te typen" uitleg="Daarna sluit de lijst vanzelf." v={inst.lijstTijd} zet={zet('lijstTijd')} opties={[[0, 'Ik sluit zelf'], [60, '1 minuut'], [90, '1,5 minuut'], [120, '2 minuten'], [180, '3 minuten']]} />
          </>
        )}
        <Keuze titel="Op tv wie het goed had" uitleg="Jij ziet het altijd." v={inst.lijstWie} zet={zet('lijstWie')} opties={beurt && !typt ? [[true, 'Ja'], [false, 'Nee']] : [[true, 'Meteen, zonder het antwoord'], ['eind', 'Zodra de lijst open is'], [false, 'Nooit']]} />
      </div>
    </>
  )
}

function Ronde({ inst, ronde, r, acties }) {
  const hier = instVan(inst, r)
  const waard = puntenVan(inst, ronde, r)
  const velden = ronde.inzet ? [] : puntVelden(ronde)
  const zeker = metZeker(ronde)
  // Confirming takes the place of the bonus for the fastest.
  const keuzes = rondeKeuzes(ronde).filter((k) => !(k === 'snel' && zeker && inst.zeker > 0))
  return (
    <>
      <h3>Punten</h3>
      <div className="i-vak">
        {ronde.inzet && <div className="i-keuze"><p><b>Inzet</b><span>Iedereen zet zelf punten in.</span></p></div>}
        {velden.map(([k, tekst]) => (
          <div className="i-keuze i-punt" key={k} role="group" aria-label={`${ronde.naam}, ${tekst}`}>
            <p><b>{tekst}</b></p>
            <div>
              <button type="button" aria-label="Minder" disabled={waard[k] < 1} onClick={() => acties.waarde(r, k, waard[k] - 1)}>−</button>
              <b>{getal(waard[k])}</b>
              <button type="button" aria-label="Meer" onClick={() => acties.waarde(r, k, waard[k] + 1)}>+</button>
            </div>
          </div>
        ))}
        {inst.per?.[`r${r}`] && (
          <div className="i-keuze i-terug">
            <p><b>Deze punten zijn aangepast</b></p>
            <div><button type="button" onClick={() => acties.waarde(r)}>Zoals het was</button></div>
          </div>
        )}
        <Aan titel="Dubbele punten" uitleg="Alles in deze ronde telt twee keer." v={isRondeDubbel(inst, r)} zet={() => acties.dubbel(r)} />
      </div>

      {zeker && <Bevestigen inst={inst} acties={acties} />}
      {ronde.soort === 'lijst' && <Lijst inst={inst} ronde={ronde} acties={acties} />}

      {keuzes.length > 0 && (
        <>
          <h3>Alleen in deze ronde anders</h3>
          <div className="i-vak">
            {keuzes.map((k) => {
              const eigen = inst.ronde?.[`r${r}`]?.[k] != null
              return <Keuze key={k} {...PER_RONDE[k]} anders={eigen} v={eigen ? hier[k] : null} zet={(v) => acties.stelRonde(r, k, v)} opties={[[null, `Hele quiz: ${kort(k, inst[k])}`], ...PER_RONDE[k].opties]} />
            })}
          </div>
        </>
      )}
    </>
  )
}

export default function Instellingen({ b, acties, geluid, onKlaar }) {
  const inst = { ...INST, ...b.regie.inst }
  const { rondes } = b.quiz
  const nuRonde = b.ronde ? b.st.r : null
  const [deel, setDeel] = useState(nuRonde)
  const kop = useRef(null)
  const vak = useRef(null)
  useEffect(() => kop.current.focus(), [])
  const kies = (r) => {
    setDeel(r)
    vak.current.scrollTop = 0
  }
  // The rules as the TV shows them, also between the questions.
  const nu = b.ronde ? b.regels : regelsVan({ ronde: { soort: 'tekst' }, inst, telt: { maal: 1, snel: inst.zeker || inst.snel, zeker: inst.zeker > 0, straf: inst.zekerTerug ? inst.zekerStraf : 0, eis: inst.zekerGoed, min: inst.min }, st: { s: 'ronde' } })
  // Points that were given keep the rules they were given with.
  const vast = b.vraag && b.data.quiz.telt?.[b.vraag.key]
  const ronde = rondes[deel]
  return (
    <div className="r-inst">
      <header>
        <h2 ref={kop} tabIndex={-1}>Instellingen</h2>
        <p className="i-nu">
          <b>Zien de spelers nu:</b>
          {nu.length ? nu.map((r) => <span key={r.k}>{r.kort}</span>) : ' niets bijzonders'}
        </p>
        <button type="button" className="hoofd" onClick={onKlaar}>Klaar</button>
      </header>
      <nav className="i-delen" aria-label="Waarvoor">
        <button type="button" aria-current={deel == null || undefined} onClick={() => kies(null)}><b>Hele quiz</b></button>
        <p>Per ronde</p>
        {rondes.map((x, r) => (
          <button key={r} type="button" aria-current={deel === r || undefined} onClick={() => kies(r)}>
            <i>{x.nummer}</i>
            <b>{x.naam}</b>
            {nuRonde === r ? <small className="nu">nu bezig</small> : isAnders(inst, x, r) && <small>aangepast</small>}
          </button>
        ))}
      </nav>
      <section className="i-deel" ref={vak} aria-label={ronde ? ronde.naam : 'Hele quiz'}>
        <p className="i-kop">
          <b>{ronde ? `Ronde ${ronde.nummer}. ${ronde.naam}` : 'Hele quiz'}</b>
          <span>{ronde ? 'Geldt alleen in deze ronde.' : 'Geldt in alle rondes.'} Je keuze werkt meteen. Punten die je al gaf, veranderen niet.{vast ? ' De punten van deze vraag zijn al gegeven, dus nieuwe puntenregels gelden vanaf de volgende.' : ''}</span>
        </p>
        {ronde ? <Ronde key={deel} inst={inst} ronde={ronde} r={deel} acties={acties} /> : <HeleQuiz b={b} inst={inst} acties={acties} geluid={geluid} />}
      </section>
    </div>
  )
}
