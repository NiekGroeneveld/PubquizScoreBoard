// The quizzes that are ready on this computer, on the start page.
import { useEffect, useMemo, useRef, useState } from 'react'
import { begin } from './spel/begin'
import { maakQuiz } from './spel/loop'
import { mediaVan, useStatus } from './spel/media'
import { haalOnline, onlineQuizzen, sleutelUitLink } from './spel/online'
import { openPakket, sjablonen } from './spel/pakket'
import { versieTekst } from './spel/versie'

// `nieuw`: a newer version of it stands online.
function Sjabloon({ inhoud, nieuw, onHaal }) {
  const quiz = useMemo(() => maakQuiz(inhoud), [inhoud])
  const namen = useMemo(() => mediaVan(quiz), [quiz])
  const stand = useStatus(namen)
  const mis = namen.filter((n) => stand[n] !== 'ja').length
  const vragen = quiz.rondes.reduce((n, r) => n + r.vragen.length, 0)
  return (
    <div className="sjabloon-rij">
      {nieuw && (
        <div className="sjabloon-nieuw">
          <b>Er is een nieuwere versie</b>
          <p>Van {versieTekst({ versie: nieuw.gemaakt })}. Op deze computer staat die van {versieTekst(inhoud)}.</p>
          <button type="button" className="knop" onClick={() => onHaal(nieuw)}>Werk bij ({Math.round(nieuw.maat / 1e6)} MB)</button>
        </div>
      )}
    <button type="button" className={`knop sjabloon ${nieuw ? 'licht' : ''}`} onClick={() => begin(inhoud)}>
      {nieuw ? `Speel toch de oude ${inhoud.naam || 'quiz'}` : inhoud.naam || 'Quiz'}
      <small>Versie van {versieTekst(inhoud)}</small>
      <small>
        {vragen} vragen. {!namen.length ? 'Klaar om te spelen' : mis ? `${mis} van ${namen.length} filmpjes en foto's ontbreken` : "Alle filmpjes en foto's staan klaar"}
      </small>
    </button>
    <a href={`?kijk=quiz:${encodeURIComponent(inhoud.naam || '')}`}>Bekijk</a>{' '}
    <a href={`?maak=quiz:${encodeURIComponent(inhoud.naam || '')}`}>Bewerk</a>
    </div>
  )
}

export default function Sjablonen() {
  const [lijst, setLijst] = useState(sjablonen)
  const [melding, setMelding] = useState('')
  const [bezig, setBezig] = useState(false)
  // No `accept`: Safari can make files of a kind it does not know unselectable.
  const kies = useRef(null)
  const doe = async (werk) => {
    setBezig(true)
    setMelding('Even wachten')
    try {
      await werk()
      setLijst(sjablonen())
      setMelding('')
    } catch (err) {
      setMelding(err.name === 'QuotaExceededError' ? 'Er is te weinig ruimte in deze browser.' : `Laden lukte niet. ${err.message}`)
    }
    setBezig(false)
  }
  const laad = (e) => {
    const bestand = e.target.files[0]
    e.target.value = ''
    if (bestand) doe(() => openPakket(bestand, (n, van) => setMelding(`Filmpjes en foto's klaarzetten: ${n} van ${van}`)))
  }

  // The director's own quizzes that stand locked on the site.
  const [online, setOnline] = useState([])
  const haalOp = (quiz) =>
    doe(async () => {
      await haalOnline(quiz, setMelding)
      setOnline(await onlineQuizzen())
    })
  useEffect(() => {
    const kijk = async (sleutel) => {
      const gevonden = await onlineQuizzen()
      setOnline(gevonden)
      // Opened with the link: that is asking for it.
      const deze = sleutel && gevonden.find((q) => q.sleutel === sleutel)
      if (deze?.stand === 'weg') setMelding(`De quiz van deze link ging niet open. ${deze.fout}`)
      else if (deze && deze.stand !== 'klaar') haalOp(deze)
    }
    kijk(sleutelUitLink())
    // The link pasted while this page is already open changes only the address.
    const anders = () => {
      const sleutel = sleutelUitLink()
      if (sleutel) kijk(sleutel)
    }
    // A page that stayed open since yesterday looks again.
    const terug = () => document.visibilityState === 'visible' && onlineQuizzen().then(setOnline, () => {})
    window.addEventListener('hashchange', anders)
    document.addEventListener('visibilitychange', terug)
    return () => {
      window.removeEventListener('hashchange', anders)
      document.removeEventListener('visibilitychange', terug)
    }
    // Once, when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <>
      {!bezig && lijst.map((inhoud) => <Sjabloon key={inhoud.naam} inhoud={inhoud} nieuw={online.find((q) => q.stand === 'nieuw' && q.naam === inhoud.naam)} onHaal={haalOp} />)}
      {!bezig &&
        online
          .filter((q) => q.stand === 'mist')
          .map((q) => (
            <button key={q.sleutel} type="button" className="knop" onClick={() => haalOp(q)}>
              Haal {q.naam} op ({Math.round(q.maat / 1e6)} MB)
            </button>
          ))}
      <button type="button" className="knop licht" disabled={bezig} onClick={() => kies.current.click()}>
        {lijst.length ? 'Laad een andere quiz' : 'Laad een quiz van deze computer'}
      </button>
      <input ref={kies} type="file" className="kies-quiz" hidden onChange={laad} />
      {melding && <p role="status">{melding}</p>}
    </>
  )
}
