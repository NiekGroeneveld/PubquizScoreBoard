// Everyone's phone: who is connected, and a personal invitation for someone
// who dropped out, changed phones or never came in.
import { useEffect, useRef, useState } from 'react'
import { Kop, Naam, naamVan } from './Beeld'
import { qrSvg } from './qr'

const PING = 20000
const GEDULD = 5000

// The database notices a phone that lost its connection only after a while, and
// a locked phone can look connected. So this screen asks all phones to answer.
// Gives a function that tells who did not.
export function useControle(b, spel) {
  const [stil, setStil] = useState({})
  const { verbonden } = b.data
  const vraag = useRef(null)
  useEffect(() => {
    if (!verbonden) return
    const wacht = new Set()
    let laatste
    const controleer = () => {
      if (document.visibilityState === 'hidden') return
      const t = Date.now()
      laatste = t
      spel.current.ping(t)
      const klok = setTimeout(() => {
        wacht.delete(klok)
        const q = spel.current.nu().quiz
        // Another director's window asks with its own clock; it can tell then.
        if (q.ping !== laatste) return
        setStil(Object.fromEntries(Object.keys(q.online || {}).filter((id) => !(q.pong?.[id] >= t)).map((id) => [id, t])))
      }, GEDULD)
      wacht.add(klok)
    }
    vraag.current = controleer
    controleer()
    const elke = setInterval(controleer, PING)
    return () => {
      clearInterval(elke)
      wacht.forEach(clearTimeout)
    }
  }, [verbonden, spel])
  return {
    // An answer after that counts at once.
    stil: (id) => Boolean(stil[id]) && !(b.data.quiz.pong?.[id] >= stil[id]),
    controleer: () => vraag.current?.(),
  }
}

export const verbinding = (b, id) =>
  b.geenTel(id) ? ['geen', 'Speelt zonder telefoon']
  : !b.binnen(id) ? ['nee', 'Doet nog niet mee']
  : !b.data.verbonden ? ['nee', 'Niet te zien zonder internet']
  : !b.online(id) ? ['weg', 'Telefoon weg']
  : b.stil(id) ? ['weg', 'Telefoon reageert niet']
  : ['ja', 'Verbonden']

export function Telefoons({ b, onOpen }) {
  if (!b.data.verbonden) return null
  const lijst = b.spelers.filter((id) => !b.geenTel(id))
  const mis = lijst.filter((id) => verbinding(b, id)[0] !== 'ja')
  return (
    <button type="button" className={`r-tels ${mis.length ? 'mis' : ''}`} onClick={onOpen}>
      <b>{lijst.length - mis.length} van {lijst.length}</b>
      <span>{mis.length ? `telefoons verbonden. Nog niet: ${mis.map(naamVan).join(', ')}` : 'telefoons verbonden'}</span>
    </button>
  )
}

function Uitnodiging({ b, id, link, onKlaar }) {
  const [melding, setMelding] = useState('')
  const naam = naamVan(id)
  const tekst = `Hoi ${naam}, dit is jouw link voor de pubquiz: ${link}`
  const [soort, status] = verbinding(b, id)
  return (
    <div className="r-uit">
      <div className="r-vulkop">
        <Kop id={id} maat={54} />
        <Naam id={id} breed={130} hoog={50} />
        <span className={`r-st ${soort}`} role="status">{status}</span>
      </div>
      <img src={qrSvg(link)} alt={`QR-code voor ${naam}`} />
      <p>Laat {naam} deze code scannen, of stuur de link. {naam} is dan meteen {naam}, met dezelfde punten. Dit werkt ook op een andere telefoon.</p>
      <div className="knoprij">
        <a className="hoofd" href={`https://wa.me/?text=${encodeURIComponent(tekst)}`} target="_blank" rel="noreferrer">Stuur via WhatsApp</a>
        {navigator.share && <button type="button" onClick={() => navigator.share({ text: tekst }).catch(() => {})}>Deel</button>}
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(link).then(() => setMelding('Link gekopieerd'), () => setMelding(link))}
        >
          Kopieer de link
        </button>
        <button type="button" onClick={onKlaar}>Terug naar de lijst</button>
      </div>
      {melding && <p className="r-meld" role="status">{melding}</p>}
    </div>
  )
}

export default function Spelers({ b, acties, links, spel }) {
  const [wie, setWie] = useState(null)
  const zetMee = (ids, mee) => {
    ids.forEach((id) => spel.current.zetMee(id, mee))
    acties.ververs()
  }
  const wachtOp = b.spelers.filter((id) => !b.binnen(id))
  const thuis = Object.keys(b.data.nietMee).filter((id) => b.data.nietMee[id])
  if (wie) return <Uitnodiging b={b} id={wie} link={links.persoonlijk(wie)} onKlaar={() => setWie(null)} />
  return (
    <>
      <ul className="r-lijst">
        {b.spelers.map((id) => {
          const [soort, tekst] = verbinding(b, id)
          return (
            <li key={id}>
              <Kop id={id} maat={42} />
              <Naam id={id} breed={104} hoog={42} />
              <span className="r-ant">
                <span className={`r-st ${soort}`}>{tekst}</span>
              </span>
              <span className="r-act">
                <button type="button" aria-label={`Nodig ${naamVan(id)} uit`} onClick={() => setWie(id)}>Nodig uit</button>
                {b.data.quiz.wie?.[id] ? (
                  <button type="button" onClick={() => acties.losmaken(id)}>Maak vrij</button>
                ) : (
                  <button type="button" onClick={() => acties.geenTel(id, !b.geenTel(id))}>{b.geenTel(id) ? 'Heeft toch een telefoon' : 'Geen telefoon'}</button>
                )}
              </span>
            </li>
          )
        })}
      </ul>
      {wachtOp.length > 0 && wachtOp.length < b.spelers.length && (
        <>
          <p>Met minder mensen spelen of testen? Dan wacht de quiz niet op {wachtOp.map(naamVan).join(', ')}.</p>
          <button type="button" className="r-klein" onClick={() => zetMee(wachtOp, false)}>Speel met alleen wie nu meedoet</button>
        </>
      )}
      {thuis.length > 0 && (
        <button type="button" className="r-klein" onClick={() => zetMee(thuis, true)}>Laat {thuis.length === 1 ? naamVan(thuis[0]) : 'iedereen'} weer meedoen</button>
      )}
      <button type="button" className="r-licht" onClick={b.controleer}>Controleer nu opnieuw</button>
    </>
  )
}
