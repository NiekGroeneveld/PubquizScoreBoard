// The start page: what this is, the styles to choose from, and the quizzes of
// this computer. The TV and the phone are the real screens, with made-up players.
import { useEffect, useState } from 'react'
import woord from './beeld/groeneveld-software.webp'
import { roep, Scherm, zetHuidig } from './bouw/Proef'
import { maakProef, proefInhoud } from './bouw/proef'
import { VOORBEELDEN } from './quizzen'
import Sjablonen from './Sjablonen'
import Spellen from './Spellen'
import { begin } from './spel/begin'
import { STIJLEN } from './stijlen'
import './begin.css'

const MOMENTEN = { titel: 'Titel', vraag: 'Vraag', goed: 'Antwoord', stand: 'Tussenstand' }
const PUNTEN = [14, 9, 21, 5, 17, 11]
const GROEPEN = Object.entries(STIJLEN).reduce((uit, [id, s]) => {
  ;(uit[s.groep] ??= []).push([id, s])
  return uit
}, {})

// One moment of the example. Everything stays in this page. The phone in view
// stays joined when the moment changes.
let vorige = null
function speel(thema, moment) {
  const quiz = VOORBEELDEN[thema]
  const doel = moment === 'titel' ? null : { r: 0, q: moment === 'stand' ? quiz.rondes[0].vragen.length - 1 : 0 }
  let proef = null
  const lees = () => {
    const data = proef.lees()
    // One question gives hardly any points: these show what an evening looks like.
    return { ...data, scores: Object.fromEntries(quiz.spelers.map((s, i) => [s.id, PUNTEN[i]])) }
  }
  const meld = () => proef && roep({ data: lees() })
  const wat = proefInhoud(quiz, doel)
  proef = maakProef(wat, doel, vorige, meld)
  if (moment === 'vraag') proef.naarFase('vraag')
  if (moment === 'goed' || moment === 'stand') {
    proef.naarFase('goed')
    proef.punten()
  }
  for (let n = 0; moment === 'stand' && n < 20 && proef.beeld().st.s !== 'stand'; n++) proef.verder()
  vorige = proef.lees()
  zetHuidig({ proef: { ...proef, wijzig: (w) => { proef.wijzig(w); vorige = proef.lees() } } })
  roep({ inhoud: wat.inhoud, data: lees(), thema })
}

function Podium({ thema, naam }) {
  const [moment, setMoment] = useState('titel')
  const [klaar, setKlaar] = useState(false)
  useEffect(() => {
    speel(thema, moment)
    setKlaar(true)
  }, [thema, moment])
  return (
    <div className="bg-podium">
      <div className="bg-schermen">
        <div className="bg-tv" style={{ backgroundImage: `url(${STIJLEN[thema].decor})` }}>{klaar && <Scherm mode="tv" titel={`De tv in ${naam}`} breed={1280} />}</div>
        <div className="bg-gsm">{klaar && <Scherm key={VOORBEELDEN[thema].spelers[0].id} mode={`speel&speler=${VOORBEELDEN[thema].spelers[0].id}`} titel={`De telefoon in ${naam}`} breed={390} />}</div>
      </div>
      <div className="bg-momenten" role="group" aria-label="Welk moment wil je zien?">
        {Object.entries(MOMENTEN).map(([id, tekst]) => (
          <button key={id} type="button" aria-pressed={moment === id} onClick={() => setMoment(id)}>{tekst}</button>
        ))}
      </div>
    </div>
  )
}

export default function Begin() {
  const [thema, setThema] = useState('kersttrui')
  const stijl = STIJLEN[thema]
  return (
    <main className={`bg t-${thema}`}>
      <header>
        <div className="bg-logo" role="img" aria-label="Groeneveld Software">
          <img src={woord} alt="" />
          <span><i /><i /><i /><i /></span>
        </div>
        <a href="../">Scorebord</a>
      </header>

      <section className="bg-kop">
        <h1>Maak je eigen pubquiz</h1>
        <p>De vragen staan op tv, iedereen antwoordt op een telefoon en jij leidt de avond. Met je eigen namen, je eigen vragen en een van deze zes stijlen.</p>
        <a className="bg-knop" href="?maak">Maak een quiz</a>
      </section>

      <section className="bg-jouw" aria-labelledby="jouw">
        <h2 id="jouw">Je eigen quizzen</h2>
        <p>Wat je bewaart of start, vind je hier terug. Kreeg je een quiz als bestand? Laad hem hier.</p>
        <Spellen />
        <Sjablonen />
      </section>

      <section className="bg-stijl" aria-labelledby="stijlen">
        <h2 id="stijlen">Kies een stijl</h2>
        <div className="bg-lijst">
          {Object.entries(GROEPEN).map(([groep, rij]) => (
            <fieldset key={groep}>
              <legend>{groep}</legend>
              {rij.map(([id, s]) => (
                <button key={id} type="button" aria-pressed={thema === id} className={`bg-kaart k-${id}`} style={{ backgroundImage: `url(${s.decor})` }} onClick={() => setThema(id)}>
                  <b>{s.label}</b>
                </button>
              ))}
            </fieldset>
          ))}
        </div>
        <div className="bg-toon">
          <Podium thema={thema} naam={stijl.label} />
          <div className="bg-over">
            <div>
              <h3>{stijl.label}</h3>
              <p>{stijl.wat}</p>
            </div>
            <a className="bg-knop" href={`?maak&thema=${thema}`}>Maak een quiz in deze stijl</a>
            <a className="bg-knop licht" href={`?kijk=voorbeeld:${thema}`}>Bekijk het voorbeeld</a>
            <button type="button" className="bg-knop licht" onClick={() => begin(VOORBEELDEN[thema])}>Speel het voorbeeld</button>
          </div>
        </div>
      </section>
    </main>
  )
}
