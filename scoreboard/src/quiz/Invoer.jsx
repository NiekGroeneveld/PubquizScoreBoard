import { useEffect, useMemo, useState } from 'react'
import { SPELERS } from './spelers'

// The full quiz counts in small points: 2 for a right answer.
const BEDRAGEN = { klein: [1, 2, 3, 5, 8, 10], groot: [10, 20, 50, 100, 200, 300] }
const MISSIE = { klein: 8, groot: 200 }
const naamVan = (id) => SPELERS.find((s) => s.id === id)?.naam || id
const teken = (n) => (n < 0 ? `−${-n}` : `+${n}`)
const tijd = (t) => new Date(t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })

function Zeker({ children, onZeker }) {
  const [vraag, setVraag] = useState(false)
  useEffect(() => {
    if (!vraag) return
    const t = setTimeout(() => setVraag(false), 4000)
    return () => clearTimeout(t)
  }, [vraag])
  return (
    <button className="knop licht" onClick={() => (vraag ? (setVraag(false), onZeker()) : setVraag(true))}>
      {vraag ? 'Zeker weten? Tik nog een keer' : children}
    </button>
  )
}

export default function Invoer({ gameId, data, stijl, quiz, offline }) {
  const [gekozen, setGekozen] = useState([])
  const [min, setMin] = useState(false)
  const [eigen, setEigen] = useState('')
  const [melding, setMelding] = useState('')

  const spelers = SPELERS.filter((s) => !data.nietMee[s.id])
  const actief = gekozen.filter((id) => !data.nietMee[id])
  const namen = useMemo(
    () => Object.fromEntries(SPELERS.map((s) => [s.id, stijl.naamIn(s.id, 96, 44)])),
    [stijl]
  )

  // One tap can give points to several people, so it is undone as one.
  const beurten = useMemo(() => {
    const groepen = new Map()
    for (const r of data.regels) {
      if (!groepen.has(r.groep)) groepen.set(r.groep, { ...r, ids: [], spelers: [] })
      groepen.get(r.groep).ids.push(r.id)
      groepen.get(r.groep).spelers.push(naamVan(r.speler))
    }
    return [...groepen.values()]
  }, [data.regels])

  const geef = (punten, reden) => {
    if (!actief.length || !punten) return
    const n = min ? -punten : punten
    quiz.current.geef(actief, n, reden)
    setMelding(`${reden ? `${reden}: ` : ''}${actief.map((id) => naamVan(id)).join(', ')} ${teken(n)}`)
    setGekozen([])
    setMin(false)
    setEigen('')
  }
  const eigenPunten = Math.abs(parseInt(eigen, 10)) || 0
  const schaal = stijl.quiz ? 'klein' : 'groot'
  const missie = eigenPunten || MISSIE[schaal]

  const deel = (mode) => {
    const url = new URL(window.location.href)
    url.search = `?game=${gameId}${mode ? `&mode=${mode}` : ''}`
    return url.toString()
  }

  const status = data.fout
    ? `Niet opgeslagen: ${data.fout}`
    : offline
      ? `Geen internet. ${data.wacht ? `${data.wacht} ${data.wacht === 1 ? 'wijziging wacht' : 'wijzigingen wachten'} op dit apparaat.` : 'Punten blijven op dit apparaat bewaard.'}`
      : data.wacht
        ? 'Opslaan'
        : 'Live'

  return (
    <main className={`invoer ${stijl.klasse || ''}`}>
      <header>
        <h1>{data.naam}</h1>
        <p className={offline || data.fout ? 'status fout' : 'status'} role="status">{status}</p>
      </header>

      <section className="kiezer" aria-label="Spelers">
        <div className="tegels">
          {spelers.map((s) => (
            <button
              key={s.id}
              className="tegel"
              aria-pressed={actief.includes(s.id)}
              aria-label={`${s.naam}, ${data.scores[s.id] || 0} punten`}
              style={{ '--k': s.kleur }}
              onClick={() =>
                setGekozen((g) => (g.includes(s.id) ? g.filter((x) => x !== s.id) : [...g, s.id]))
              }
            >
              <img src={stijl.beeld[s.id]} alt="" />
              <span dangerouslySetInnerHTML={{ __html: namen[s.id] }} />
              <b>{data.scores[s.id] || 0}</b>
            </button>
          ))}
        </div>
      </section>

      <section className="geven" aria-label="Punten geven">
        <div className="rij">
          <p>{actief.length ? actief.map((id) => naamVan(id)).join(', ') : melding || 'Kies wie punten krijgt'}</p>
          {!actief.length && melding && beurten[0] ? (
            <button className="tekst" onClick={() => { quiz.current.verwijder(beurten[0].ids); setMelding('') }}>
              Ongedaan maken
            </button>
          ) : (
            <button
              className="tekst"
              onClick={() => setGekozen(actief.length ? [] : spelers.map((s) => s.id))}
            >
              {actief.length ? 'Wis keuze' : 'Iedereen'}
            </button>
          )}
        </div>
        <div className="bedragen">
          {BEDRAGEN[schaal].map((n) => (
            <button key={n} disabled={!actief.length} onClick={() => geef(n)}>
              {teken(min ? -n : n)}
            </button>
          ))}
        </div>
        <div className="rij">
          <button className="wissel" aria-pressed={min} onClick={() => setMin(!min)}>
            Aftrek
          </button>
          <input
            inputMode="numeric"
            aria-label="Eigen aantal punten"
            placeholder="Eigen"
            value={eigen}
            onChange={(e) => setEigen(e.target.value.replace(/\D/g, '').slice(0, 5))}
            onKeyDown={(e) => e.key === 'Enter' && geef(eigenPunten)}
          />
          <button disabled={!actief.length || !eigenPunten} onClick={() => geef(eigenPunten)}>
            Geef
          </button>
          <button className="missie" disabled={!actief.length} onClick={() => geef(missie, 'Missie')}>
            Missie {teken(min ? -missie : missie)}
          </button>
        </div>
      </section>

      <section className="lijst">
        <h2>Gegeven punten</h2>
        {!beurten.length && <p>Nog niets gegeven.</p>}
        <ul>
          {beurten.map((b) => (
            <li key={b.groep}>
              <span>
                <b>{teken(b.punten)}</b> {b.spelers.join(', ')}
                <small>
                  {tijd(b.t)}
                  {b.reden && ` · ${b.reden}`}
                </small>
              </span>
              <button className="tekst" onClick={() => { quiz.current.verwijder(b.ids); setMelding('') }}>
                Verwijder
              </button>
            </li>
          ))}
        </ul>
      </section>

      <details className="lijst">
        <summary>Instellingen</summary>
        <h2>Wie doet mee</h2>
        <div className="mee">
          {SPELERS.map((s) => (
            <label key={s.id}>
              <input
                type="checkbox"
                checked={!data.nietMee[s.id]}
                onChange={(e) => quiz.current.zetMee(s.id, e.target.checked)}
              />
              {s.naam}
            </label>
          ))}
        </div>
        {stijl.quiz && (
          <a className="knop" href={deel('regie')}>Open de regie van de quiz</a>
        )}
        <a className="knop" href={deel('scherm')} target="_blank" rel="noreferrer">Open het scorescherm</a>
        <button
          className="knop licht"
          onClick={() =>
            navigator.clipboard.writeText(deel('')).then(
              () => setMelding('Link gekopieerd'),
              () => setMelding('Kopiëren lukte niet, kopieer de link uit de adresbalk')
            )
          }
        >
          Kopieer de link voor je telefoon
        </button>
        <Zeker onZeker={() => quiz.current.verwijder(data.regels.map((r) => r.id))}>Zet alles op nul</Zeker>
        <Zeker
          onZeker={() =>
            quiz.current.verwijderQuiz().then(
              () => window.location.assign('../'),
              (err) => setMelding(`Verwijderen lukte niet: ${err.message}`)
            )
          }
        >
          Verwijder deze quiz
        </Zeker>
        <a href="../">Naar het gewone scorebord</a>
      </details>
    </main>
  )
}
