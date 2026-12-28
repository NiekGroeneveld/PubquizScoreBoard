// The quizzes that are ready on this computer, on the start page.
import { useMemo, useRef, useState } from 'react'
import { begin } from './spel/begin'
import { maakQuiz } from './spel/loop'
import { mediaVan, useStatus } from './spel/media'
import { openPakket, sjablonen } from './spel/pakket'

function Sjabloon({ inhoud }) {
  const quiz = useMemo(() => maakQuiz(inhoud), [inhoud])
  const namen = useMemo(() => mediaVan(quiz), [quiz])
  const stand = useStatus(namen)
  const mis = namen.filter((n) => stand[n] !== 'ja').length
  const vragen = quiz.rondes.reduce((n, r) => n + r.vragen.length, 0)
  return (
    <div className="sjabloon-rij">
          <button type="button" className="knop sjabloon" onClick={() => begin(inhoud)}>
      {inhoud.naam || 'Quiz'}
      <small>
        {vragen} vragen. {!namen.length ? 'Klaar om te spelen' : mis ? `${mis} van ${namen.length} filmpjes en foto's ontbreken` : "Alle filmpjes en foto's staan klaar"}
      </small>
    </button>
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
  const laad = async (e) => {
    const bestand = e.target.files[0]
    e.target.value = ''
    if (!bestand) return
    setBezig(true)
    setMelding('Even wachten')
    try {
      await openPakket(bestand, (n, van) => setMelding(`Filmpjes en foto's klaarzetten: ${n} van ${van}`))
      setLijst(sjablonen())
      setMelding('')
    } catch (err) {
      setMelding(err.name === 'QuotaExceededError' ? 'Er is te weinig ruimte in deze browser.' : `Laden lukte niet. ${err.message}`)
    }
    setBezig(false)
  }
  return (
    <>
      {!bezig && lijst.map((inhoud) => <Sjabloon key={inhoud.naam} inhoud={inhoud} />)}
      <button type="button" className="knop licht" disabled={bezig} onClick={() => kies.current.click()}>
        {lijst.length ? 'Laad een andere quiz' : 'Laad een quiz van deze computer'}
      </button>
      <input ref={kies} type="file" className="kies-quiz" hidden onChange={laad} />
      {melding && <p role="status">{melding}</p>}
    </>
  )
}
