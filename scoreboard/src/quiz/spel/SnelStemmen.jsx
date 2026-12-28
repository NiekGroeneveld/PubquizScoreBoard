// The quick vote (stemmen.js) on every screen: the director starts it, the
// phones vote, the TV shows it over the slide.
import { useContext, useState } from 'react'
import { Kop, Mini, Naam, naamVan, Thema } from './Beeld'
import { zoveelStemmen } from './loop'
import { KLAAR } from './stemmen'
import './stemmen.css'

// How many choices of their own.
const MEEST = 5

/* ---------- the director ---------- */
export default function SnelStemmen({ b, acties }) {
  const { poll } = b
  const [tekst, setTekst] = useState('')
  const [soort, setSoort] = useState('janee')
  const [eigen, setEigen] = useState(['', ''])
  const keuzes = [...new Set(eigen.map((x) => x.trim()).filter(Boolean))]
  const kan = tekst.trim() && (soort !== 'eigen' || keuzes.length > 1)
  const start = (vraag, opties) => {
    acties.pollStart(vraag, opties)
    setTekst('')
    setEigen(['', ''])
  }
  if (!poll) {
    return (
      <section className="ss" aria-label="Snel stemmen">
        <form onSubmit={(e) => { e.preventDefault(); if (kan) start(tekst.trim(), { speler: null, janee: ['Ja', 'Nee'], eigen: keuzes }[soort]) }}>
          <input aria-label="Vraag om over te stemmen" placeholder="Typ je vraag" maxLength={90} autoComplete="off" autoFocus value={tekst} onChange={(e) => setTekst(e.target.value)} />
          <div className="ss-soort" role="group" aria-label="Waar stemmen ze op?">
            {[['janee', 'Ja of nee'], ['eigen', 'Eigen keuzes'], ['speler', 'Op een speler']].map(([k, naam]) => <button key={k} type="button" aria-pressed={soort === k} onClick={() => setSoort(k)}>{naam}</button>)}
          </div>
          {soort === 'eigen' && (
            <div className="ss-eigen">
              {/* There is always one empty place more, up to five. */}
              {eigen.map((x, i) => <input key={i} aria-label={`Keuze ${i + 1}`} placeholder={`Keuze ${i + 1}`} maxLength={24} autoComplete="off" value={x} onChange={(e) => {
                const nieuw = eigen.map((y, j) => (j === i ? e.target.value : y))
                setEigen(nieuw.length < MEEST && nieuw.every(Boolean) ? [...nieuw, ''] : nieuw)
              }} />)}
            </div>
          )}
          <button className="ss-start" disabled={!kan}>Start de stemming</button>
        </form>
        <div className="ss-klaar">
          <p>Of kies er een. Die start meteen.</p>
          {KLAAR.map(([vraag, opties]) => <button key={vraag} type="button" onClick={() => start(vraag, opties)}>{vraag}</button>)}
        </div>
      </section>
    )
  }
  const winnaars = poll.winnaars.filter((x) => x.speler)
  // How to play a round: the players vote, the director can always decide.
  const vormen = poll.vormen && (
    <>
      {poll.toon && poll.winnaars.length !== 1 && <p>{poll.n ? 'Gelijk. Kies jij?' : 'Niemand stemde. Kies jij?'}</p>}
      {poll.vormen.map((vorm, i) => <button key={vorm} type="button" className={poll.toon && poll.winnaars.length === 1 && poll.winnaars[0].k === `${i}` ? 'ss-start' : ''} onClick={() => acties.kiesVorm(vorm)}>Speel: {poll.opties[i]}</button>)}
    </>
  )
  return (
    <section className="ss" aria-label="Snel stemmen">
      <p className="ss-nu"><b>{poll.vraag}</b><span role="status">{poll.n} van {b.spelers.length} stemden</span></p>
      {!poll.toon && !poll.vormen && <p className="ss-wie">Alleen jij ziet de stemmen. Aan de punten verandert niets.</p>}
      <ul>
        {poll.alle.filter((x) => x.wie.length || !x.speler).sort((x, y) => y.wie.length - x.wie.length).map((x) => (
          <li key={x.k}><b>{x.tekst || naamVan(x.speler)}</b><span>{x.wie.map(naamVan).join(', ') || 'niemand'}</span><b>{x.wie.length}</b></li>
        ))}
      </ul>
      <div className="ss-knop">
        {!poll.toon && <button type="button" className="ss-start" onClick={acties.pollToon}>Toon de uitslag op tv</button>}
        {poll.toon && winnaars.map((x) => <button key={x.k} type="button" onClick={() => acties.erbij(x.speler, 1)}>+1 voor {naamVan(x.speler)}</button>)}
        {vormen || <button type="button" className={poll.toon ? 'ss-start' : ''} onClick={acties.pollWeg}>{poll.toon ? 'Klaar, terug naar de quiz' : 'Sluit, zonder de uitslag te tonen'}</button>}
      </div>
    </section>
  )
}

/* ---------- the phone ---------- */
export function StemTelefoon({ poll, spelers, ik, v, zet }) {
  const { stijl } = useContext(Thema)
  if (poll.toon) {
    return <div className="mid"><h2>Kijk naar de tv</h2><p>De uitslag van de stemming staat erop.</p></div>
  }
  return (
    <>
      <h2 className="vraagje">{poll.vraag}</h2>
      {poll.opties ? (
        <div className="keuzes">
          {poll.opties.map((o, i) => <button key={o} type="button" className={v === `${i}` ? 'kies' : ''} aria-pressed={v === `${i}`} onClick={() => zet(`${i}`)}>{o}</button>)}
        </div>
      ) : (
        <div className="raster">
          {spelers.map((id) => (
            <button key={id} type="button" className={`gez ${v === id ? 'kies' : ''}`} aria-pressed={v === id} aria-label={naamVan(id)} onClick={() => zet(id)}>
              {!stijl.kaal && <img alt="" src={stijl.beeld[id]} />}
              <Naam id={id} breed={96} hoog={36} />
              {id === ik && <small>jijzelf</small>}
            </button>
          ))}
        </div>
      )}
      <p className="hulp">{v == null ? 'Snel stemmen: tik je keuze aan.' : 'Je stem is binnen. Je mag nog wisselen.'}</p>
    </>
  )
}

/* ---------- the TV ---------- */
export function StemTv({ b }) {
  const { poll } = b
  if (!poll) return null
  return (
    <div className={`t-poll ${poll.toon ? 'uitslag' : ''}`}>
      <p className="t-pollkop">Snel stemmen</p>
      <h2 className={poll.vraag.length > 40 ? 'lang' : ''}>{poll.vraag}</h2>
      {poll.toon ? (
        <ul className={!poll.opties ? '' : poll.opties.some((o) => o.length > 6) ? `groot breed ${poll.opties.length > 3 ? 'veel' : ''}` : 'groot'}>
          {[...poll.alle].filter((x) => !x.speler || x.wie.length).sort((x, y) => y.wie.length - x.wie.length).map((x, i) => (
            <li key={x.k} className={x.wie.length === poll.meest ? 'wint' : ''} style={{ '--i': i, '--deel': x.wie.length / poll.meest }}>
              {x.speler ? <Kop id={x.speler} maat={84} /> : <b>{x.tekst}</b>}
              {x.speler && <Naam id={x.speler} breed={210} hoog={70} />}
              <span><i />{x.wie.map((id) => <Mini key={id} id={id} />)}</span>
              <b>{zoveelStemmen(x.wie.length)}</b>
            </li>
          ))}
          {!poll.n && <li className="niemand">Niemand stemde</li>}
          {poll.vormen && poll.n > 0 && poll.winnaars.length > 1 && <li className="niemand">Gelijk! De quizmaster kiest</li>}
        </ul>
      ) : (
        <div className="t-pollwie" style={{ '--n': b.spelers.length }}>
          {b.spelers.map((id) => (
            <div key={id} className={poll.heeft(id) ? 'klaar' : ''}><Kop id={id} maat={Math.min(170, 1500 / b.spelers.length)} /><Naam id={id} breed={Math.min(206, 1600 / b.spelers.length)} hoog={84} /></div>
          ))}
        </div>
      )}
    </div>
  )
}
