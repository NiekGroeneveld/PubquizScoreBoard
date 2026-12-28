// The settings of the evening: a page of its own on the director's screen, next
// to the slide and the big buttons, so the quiz can go on while you change
// something. Every choice holds at once.
import { useContext, useEffect, useRef } from 'react'
import { getal, isRondeDubbel, puntenVan, puntVelden, regelsVan } from './afspraken'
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
function Keuze({ titel, uitleg, v, opties, zet }) {
  return (
    <div className="i-keuze" role="group" aria-label={titel}>
      <p>
        <b>{titel}</b>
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

export default function Instellingen({ b, acties, geluid, onKlaar }) {
  const { stijl } = useContext(Thema)
  const { inst } = b
  const kop = useRef(null)
  useEffect(() => kop.current.focus(), [])
  const zet = (k) => (v) => acties.stel({ [k]: v })
  const lijsten = b.quiz.rondes.some((r) => r.soort === 'lijst')
  const eigen = Object.keys(inst.lijstPer || {}).length > 0
  // The rules as the TV shows them, also between the questions.
  const nu = b.ronde ? b.regels : regelsVan({ ronde: { soort: 'tekst' }, inst, telt: { maal: 1, snel: inst.zeker || inst.snel, zeker: inst.zeker > 0, straf: inst.zekerTerug ? inst.zekerStraf : 0, eis: inst.zekerGoed, min: inst.min }, st: { s: 'ronde' } })
  // Points that were given keep the rules they were given with.
  const vast = b.vraag && b.data.quiz.telt?.[b.vraag.key]
  return (
    <div className="r-inst">
      <header>
        <h2 ref={kop} tabIndex={-1}>Instellingen</h2>
        <button type="button" className="hoofd" onClick={onKlaar}>Klaar</button>
      </header>
      <p className="i-nu">
        <b>Zien de spelers nu:</b>
        {nu.length ? nu.map((r) => <span key={r.k}>{r.kort}</span>) : ' niets bijzonders, alles staat op gewoon.'}
      </p>
      <p className="i-uit">Alles geldt meteen, ook midden in een ronde. Punten die je al gaf, veranderen niet.{vast ? ' De punten van deze vraag zijn al gegeven, dus nieuwe puntenregels gelden vanaf de volgende.' : ''}</p>

      <h3>Antwoorden</h3>
      <div className="i-vak">
        {b.quiz.rondes.some((r) => r.voorbeelden.length > 0) && <Aan titel="Voorbeeldvraag bij elke ronde" uitleg="Een oefenvraag zonder punten. Overslaan kan ook per keer, met D." v={inst.voorbeeld} zet={zet('voorbeeld')} />}
        <Keuze titel="Antwoorden vrijgeven" uitleg="Wat de grote knop doet als iedereen klaar is. Voor één vraag kan het anders, met 1 of A." v={inst.toon} zet={zet('toon')} opties={[['samen', 'Allemaal tegelijk'], ['een', 'Eén voor één']]} />
        <Keuze titel="Namen bij de antwoorden" uitleg="Verborgen: de groep raadt van wie het is, en jij toont de namen met N." v={inst.anoniem} zet={zet('anoniem')} opties={[[false, 'Zichtbaar'], [true, 'Verborgen']]} />
        <Keuze titel="Antwoord veranderen" uitleg="Of spelers nog mogen wisselen tot jij sluit." v={inst.vast} zet={zet('vast')} opties={[[false, 'Mag'], [true, 'Mag niet']]} />
      </div>

      <h3>Punten per ronde</h3>
      <div className="i-vak">
        {b.quiz.rondes.map((ronde, r) => {
          const waard = puntenVan(inst, ronde, r)
          return (
            <div className="i-ronde" key={r} aria-current={b.st.r === r ? 'step' : undefined}>
              <p>
                <b>{ronde.nummer}. {ronde.naam}</b>
                {b.st.r === r && <small>nu bezig</small>}
                {inst.per?.[`r${r}`] && <button type="button" onClick={() => acties.waarde(r)}>Zoals het was</button>}
              </p>
              {ronde.inzet ? <span>Iedereen zet zelf punten in.</span> : puntVelden(ronde).map(([k, tekst]) => (
                <div key={k} role="group" aria-label={`${ronde.naam}, ${tekst}`}>
                  <span>{tekst}</span>
                  <button type="button" aria-label="Minder" disabled={waard[k] < 1} onClick={() => acties.waarde(r, k, waard[k] - 1)}>−</button>
                  <b>{waard[k]}</b>
                  <button type="button" aria-label="Meer" onClick={() => acties.waarde(r, k, waard[k] + 1)}>+</button>
                </div>
              ))}
            </div>
          )
        })}
      </div>

      <h3>Punten geven</h3>
      <div className="i-vak">
        <Keuze titel="Punten geven" uitleg="Vanzelf kan bij meerkeuze, cadeaus, liedjes, volgordes en lijsten. Getypte antwoorden, missies en tekeningen geef jij." v={inst.geven} zet={zet('geven')} opties={[['vanzelf', 'Vanzelf bij het goede antwoord'], ['zelf', 'Ik geef ze']]} />
        <Aan titel="Eerst punten geven, dan door" uitleg="Heeft nog niet iedereen punten? Dan geeft Volgende ze eerst. Iedereen ziet ze even en de quiz gaat vanzelf verder. Zonder punten kom je niet verder: had niemand het goed, dan zeg je dat met een aparte knop." v={inst.poort} zet={zet('poort')} />
        <Keuze titel="Als eerste bevestigd" uitleg="Alleen bij trivia. Wie bevestigt, zet het antwoord vast. De eerste krijgt de bonus." v={inst.zeker} zet={zet('zeker')} opties={[[0, 'Uit'], [0.5, '+0,5'], [1, '+1'], [2, '+2']]} />
        {inst.zeker > 0 && <Keuze titel="Bonus alleen als het goed is" uitleg="Anders loont het om meteen iets te gokken." v={inst.zekerGoed} zet={zet('zekerGoed')} opties={[[true, 'Ja'], [false, 'Nee, altijd']]} />}
        {inst.zeker > 0 && <Keuze titel="Bevestigd antwoord terugnemen" uitleg="De bonus gaat dan naar de volgende." v={inst.zekerTerug ? inst.zekerStraf : null} zet={(v) => acties.stel(v == null ? { zekerTerug: false } : { zekerTerug: true, zekerStraf: v })} opties={[[0, 'Gratis'], [0.5, 'Kost 0,5'], [1, 'Kost 1'], [null, 'Mag niet']]} />}
        <Keuze titel="Bonus voor de snelste" uitleg="Voor wie als eerste het helemaal goede antwoord gaf, in de andere rondes." v={inst.snel} zet={zet('snel')} opties={[[0, 'Uit'], [1, '+1'], [2, '+2'], [3, '+3']]} />
        <Keuze titel="Minpunten" uitleg="Voor een fout antwoord. Niets invullen kost niets." v={inst.min} zet={zet('min')} opties={[[0, 'Uit'], [1, '−1'], [2, '−2']]} />
        <div className="i-keuze i-rondes" role="group" aria-label="Dubbele punten">
          <p>
            <b>Dubbele punten</b>
            <span>Tik de rondes aan die twee keer tellen.</span>
          </p>
          <div>
            {b.quiz.rondes.map((ronde, r) => (
              <button key={r} type="button" aria-pressed={isRondeDubbel(inst, r)} aria-current={b.st.r === r ? 'step' : undefined} onClick={() => acties.dubbel(r)}>
                {ronde.nummer}. {ronde.naam}
                {b.st.r === r && <small>nu bezig</small>}
              </button>
            ))}
          </div>
        </div>
      </div>

      {lijsten && (
        <>
          <h3>Lijstrondes, zoals de top 10</h3>
          <div className="i-vak">
            <Keuze titel="Zo speel je een lijst" uitleg="Per lijst kun je bij Antwoorden iets anders kiezen, voordat die begint." v={eigen ? null : inst.lijst} zet={(v) => acties.stel({ lijst: v, lijstPer: null })} opties={[['beurt', 'Om de beurt, hardop'], ['typ', 'Samen raden op de telefoon']]} />
            <Keuze titel="Levens bij samen raden" uitleg="Een fout antwoord kost een leven. Een dubbel antwoord niet." v={inst.lijstLevens} zet={zet('lijstLevens')} opties={[[1, '1'], [2, '2'], [3, '3'], [5, '5'], [10, '10'], [0, 'Onbeperkt']]} />
            <Keuze titel="Nummer 1 van de lijst" v={inst.lijstEen} zet={zet('lijstEen')} opties={[[true, 'Telt dubbel'], [false, 'Telt gewoon']]} />
            <Keuze titel="Punten bij samen raden" uitleg="Bij claimen krijgt alleen wie het eerst is het punt. Het antwoord staat dan meteen op tv." v={inst.lijstClaim} zet={zet('lijstClaim')} opties={[[false, 'Elk goed antwoord telt'], [true, 'Wie eerst is, claimt']]} />
            {!inst.lijstClaim && <Keuze titel="Op tv terwijl ze typen" uitleg="Met het antwoord erbij kunnen anderen het overnemen." v={inst.lijstLive} zet={zet('lijstLive')} opties={[['vink', 'Alleen dat het geraden is'], ['naam', 'Ook het antwoord']]} />}
            <Keuze titel="Op tv wie het goed had" uitleg="Jij ziet het altijd." v={inst.lijstWie} zet={zet('lijstWie')} opties={[[true, 'Meteen, zonder het antwoord'], ['eind', 'Zodra de lijst open is'], [false, 'Nooit']]} />
            <Keuze titel="Tijd om te typen" uitleg="Daarna sluit de lijst vanzelf." v={inst.lijstTijd} zet={zet('lijstTijd')} opties={[[0, 'Ik sluit zelf'], [60, '1 minuut'], [90, '1,5 minuut'], [120, '2 minuten'], [180, '3 minuten']]} />
          </div>
        </>
      )}

      <h3>Tijd</h3>
      <div className="i-vak">
        <Keuze titel="Tijd per vraag" uitleg="De vraag sluit daarna vanzelf. Niet bij tekenen en stemmen." v={inst.auto} zet={zet('auto')} opties={[[0, 'Ik sluit zelf'], [20, '20'], [30, '30'], [45, '45'], [60, '60'], [90, '90 tellen']]} />
        <Keuze titel="Aftellen als jij sluit" uitleg="Hoe lang iedereen nog heeft na je klik." v={inst.tel} zet={zet('tel')} opties={[[5, '5'], [10, '10'], [15, '15'], [20, '20'], [30, '30 tellen']]} />
      </div>

      <h3>Tv en telefoons</h3>
      <div className="i-vak">
        <Keuze titel="Weergave" uitleg="Op de tv en op alle telefoons." v={!stijl.kaal} zet={acties.iconen} opties={[[true, 'Figuren'], [false, 'Alleen namen']]} />
        <Aan titel="Emoji van de telefoons" uitleg="Wie wacht, kan een emoji over de tv laten vliegen. Niet tijdens een vraag of een filmpje." v={inst.emoji} zet={zet('emoji')} />
        <Aan titel="Vlammetje bij wie op dreef is" uitleg="Onderin de tv: hoeveel vragen achter elkaar iemand punten kreeg, vanaf twee. De langste reeks krijgt de grootste vlam." v={inst.reeks} zet={zet('reeks')} />
        <Keuze titel="Tussenstand" uitleg="Geheim: niemand ziet de stand, tot de einduitslag." v={inst.standDicht} zet={zet('standDicht')} opties={[[false, 'Na elke ronde'], [true, 'Geheim tot het einde']]} />
        <Keuze titel="Bewegende achtergrond" uitleg="Zet dit uit als de tv hapert." v={!b.regie.kalm} zet={acties.kalm} opties={[[true, 'Aan'], [false, 'Uit']]} />
      </div>

      <h3>Geluid</h3>
      <div className="i-vak">
        <Aan titel="Geluidseffecten" uitleg="Zoals het tikken en het juichen." v={geluid.keuze.effecten} zet={(v) => geluid.zet({ effecten: v })} />
        <Keuze titel="Geluid van de filmpjes" uitleg="Uit laat alleen het beeld zien." v={inst.filmStil} zet={zet('filmStil')} opties={[[true, 'Uit'], [false, 'Aan']]} />
        {(b.data.stijl !== 'vuurwerknacht' || b.quiz.muziek) && <Aan titel="Muziek op de achtergrond" uitleg="Stopt vanzelf bij een filmpje of een nummer." v={geluid.keuze.kerst} zet={(v) => geluid.zet({ kerst: v })} />}
      </div>
    </div>
  )
}
