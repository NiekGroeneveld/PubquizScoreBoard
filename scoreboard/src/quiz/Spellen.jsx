// The games this browser runs, on the start page: go on with one or end it.
// Only this browser's own games. The database is public, but other people's
// games are not ours to show.
import { useEffect, useState } from 'react'
import { openSpellen, verwijderSpel } from './opslag'
import { leesGeheim } from './spel/inhoud'
import { Zeker } from './spel/Zeker'

const wanneer = (t) => {
  const dag = new Date(t)
  const uur = dag.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })
  const vandaag = new Date().toDateString() === dag.toDateString()
  return `${vandaag ? 'vandaag' : dag.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })} ${uur}`
}
const waar = (nu) => (!nu || ['omslag', 'join', 'spelers'].includes(nu.s) ? 'Nog niet begonnen' : nu.s === 'eind' ? 'Afgelopen' : `Bij ${nu.naam || 'de stand'}`)
const wie = (n) => (!n ? 'nog geen spelers' : n === 1 ? '1 speler' : `${n} spelers`)

export default function Spellen() {
  const [lijst, setLijst] = useState([])
  const [fout, setFout] = useState('')
  useEffect(() => openSpellen(setLijst), [])
  if (!lijst.length) return null
  const stop = (id) => {
    setFout('')
    verwijderSpel(id).then(
      () => setLijst((l) => l.filter((s) => s.id !== id)),
      () => setFout('Stoppen lukt niet zonder internet.')
    )
  }
  return (
    <section className="spellen">
      <h2>{lijst.length === 1 ? 'Dit spel staat open' : 'Deze spellen staan open'}</h2>
      <ul>
        {lijst.map(({ id, naam, begonnen, nu, spelers }) => (
          <li key={id}>
            <div>
              <b>{naam}</b>
              <small>Gestart {wanneer(begonnen)}. {waar(nu)}, {wie(spelers)}</small>
            </div>
            <a className="knop" href={`?game=${id}${leesGeheim(id) ? '&mode=regie' : ''}`}>Verder</a>
            <Zeker className="knop licht" vraag="Zeker? Alle punten weg" onZeker={() => stop(id)}>Stop</Zeker>
          </li>
        ))}
      </ul>
      {fout && <p role="alert">{fout}</p>}
    </section>
  )
}
