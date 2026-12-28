// The rounds of tonight, and the finale: see finale.js for the steps.
import { useContext, useEffect } from 'react'
import { rustig } from '../podium'
import { SOORT } from '../bouw/soorten'
import { Figuur, getal, Kop, lichtVan, Naam, naamVan, Thema } from './Beeld'
import { Decor, Plaat, Titel } from './Tv'
import { Avond } from './Uitslag'
import './finale.css'

export function Overzicht({ b }) {
  const { stijl } = useContext(Thema)
  const { rondes } = b.quiz
  const open = b.regie.onth - 1
  const kolommen = rondes.length < 5 ? rondes.length : Math.ceil(rondes.length / 2)
  return (
    <>
      <Decor ver />
      <Titel className="f-kop">{rondes.length} rondes</Titel>
      <div className={`f-rondes ${rondes.length > 8 ? 'veel' : ''}`} style={{ '--k': kolommen }}>
        {rondes.map((r, i) => (
          <div key={i} className={`f-ronde ${i < open ? 'open' : ''} ${i === open - 1 ? 'nieuw' : ''}`} style={{ '--accent': r.kleur?.accent || 'var(--goud)' }}>
            <b>{r.nummer}</b>
            {i < open && (
              <div>
                {!stijl.kaal && <Plaat naam={[r.prop, SOORT[r.soort]?.prop].find((p) => stijl.quiz[p]) || stijl.prop} />}
                <span>{r.naam}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
}

const samen = (ids) => ids.map(naamVan).join(', ').replace(/, ([^,]*)$/, ' en $1')

export function FinaleTv({ b, vuur, stil }) {
  const { finale: f } = b
  const { s } = f.nu
  const winnaar = s === 'winnaar'
  const eerste = f.winnaars[0]
  useEffect(() => {
    if (!winnaar || rustig || stil) return
    let n = 0
    const knal = () => vuur.current?.knal(160 + Math.random() * 1600, 120 + Math.random() * 420, n++ % 2 ? '#F2C14E' : lichtVan(f.winnaars[n % f.winnaars.length]), 190, 8)
    const begin = [500, 750, 1000, 1200].map((ms) => setTimeout(knal, ms))
    const klok = setInterval(knal, 620)
    return () => {
      begin.forEach(clearTimeout)
      clearInterval(klok)
    }
    // Once, when the winner is shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winnaar, eerste])
  if (winnaar) return <Winnaar f={f} />
  if (s === 'duel') return <Duel b={b} f={f} />
  return <Trap b={b} f={f} />
}

// Everyone on a step of the stairs, the last place on the left.
function Trap({ b, f }) {
  const { stijl } = useContext(Thema)
  const rij = f.groepen.flatMap((g, n) => g.wie.map((id) => ({ id, n, ...g }))).reverse()
  const breed = Math.min(250, 1760 / rij.length)
  const { s } = f.nu
  const titel = { begin: 'De einduitslag', trom: 'En dan nu: de top 3', alles: `${samen(f.winnaars)} ${f.winnaars.length > 1 ? 'winnen' : 'wint'}!` }[s]
  return (
    <>
      <Decor ver />
      <Titel className={`f-kop ${s === 'trom' ? 'f-tril' : ''}`}>{titel || `Plek ${f.groepen[f.nu.g].plek}`}</Titel>
      <div className={`f-trap ${s === 'trom' ? 'spannend' : ''}`} style={{ '--b': `${breed}px` }}>
        {rij.map(({ id, n, plek, punten }, i) => {
          const open = n >= f.vanaf
          return (
            <div key={id} className={`f-trede ${open ? 'open' : ''} ${f.nu.g === n ? 'nieuw' : ''} p${plek}`} style={{ '--h': `${175 + (rij.length < 2 ? 1 : i / (rij.length - 1)) * 290}px`, '--i': i, '--pk': lichtVan(id) }}>
              {open && (
                <div className="f-wie">
                  <Kop id={id} maat={Math.min(170, breed - 24)} />
                  <Naam id={id} breed={breed - 14} hoog={stijl.kaal ? 110 : 80} />
                </div>
              )}
              <div className="f-blok">
                {/* A step that is shared shows its place only once it is open. */}
                <b>{open ? plek : '?'}</b>
                {open && <span>{getal(punten)} {punten === 1 ? 'punt' : 'punten'}</span>}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

// Whoever is left, in the order of the quiz: it says nothing about who is first.
function Duel({ b, f }) {
  const { stijl } = useContext(Thema)
  const over = f.groepen.slice(0, f.vanaf).flatMap((g) => g.wie)
  const rij = b.spelers.filter((id) => over.includes(id))
  const maat = Math.min(620, 1700 / rij.length)
  return (
    <>
      <Decor ver />
      <Titel className="f-kop f-tril">Wie wint?</Titel>
      <div className="f-duel">
        {rij.map((id, i) => (
          <div key={id} style={{ '--i': i, '--pk': lichtVan(id), width: maat }}>
            <Figuur id={id} maat={maat} />
            <Naam id={id} breed={maat - 30} hoog={stijl.kaal ? 260 : 130} />
          </div>
        ))}
      </div>
    </>
  )
}

function Winnaar({ f }) {
  const { stijl } = useContext(Thema)
  const { winnaars } = f
  const maat = Math.min(720, 1800 / winnaars.length)
  const { punten } = f.groepen[0]
  return (
    <>
      <Decor />
      <i className="f-stralen" style={{ '--pk': lichtVan(winnaars[0]) }} />
      <div className="f-winnaars">
        {winnaars.map((id, i) => (
          <div key={id} style={{ '--i': i, width: maat }}>
            <Figuur id={id} maat={maat} />
            <Naam id={id} breed={maat - 40} hoog={stijl.kaal ? 320 : winnaars.length > 3 ? 110 : 190} />
          </div>
        ))}
      </div>
      <div className="f-lint">
        <b>{winnaars.length > 1 ? 'winnen samen!' : 'wint!'}</b>
        <span>{getal(punten)} {punten === 1 ? 'punt' : 'punten'}</span>
      </div>
      {!rustig && <div className="f-snippers" aria-hidden="true">{Array.from({ length: 60 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--w': `${(i * 53) % 40 / 10}s`, '--d': `${3.5 + (i % 7) * 0.4}s`, '--c': ['#f2c14e', '#fff', '#d3152c', '#12804f', lichtVan(winnaars[i % winnaars.length])][i % 5] }} />)}</div>}
    </>
  )
}

// The same moment on the phones: nobody reads their own place there before the TV shows it.
export function FinaleTelefoon({ nu, q, ik, score, spelers }) {
  const { stijl } = useContext(Thema)
  const plek = nu.plek?.[ik]
  const wint = nu.finale === 'winnaar' && nu.winnaars?.includes(ik)
  const jullie = Boolean(nu.teams)
  const punten = `${getal(score)} ${score === 1 ? 'punt' : 'punten'}`
  return (
    <>
    <div className={`f-tel ${wint ? 'wint' : ''}`}>
      {stijl.kaal ? <Naam id={ik} breed={260} hoog={120} /> : <Kop id={ik} maat={190} />}
      {wint ? (
        <>
          <h2>{jullie || nu.winnaars.length > 1 ? 'Jullie hebben gewonnen!' : 'Je hebt gewonnen!'}</h2>
          <p>{punten}</p>
          {!rustig && <div className="f-snippers" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--w': `${(i * 53) % 40 / 10}s`, '--d': `${3 + (i % 5) * 0.4}s`, '--c': ['#f2c14e', '#d3152c', '#12804f', '#fff'][i % 4] }} />)}</div>}
        </>
      ) : plek ? (
        <>
          <h2>{jullie ? 'Jullie zijn' : 'Je bent'} {plek}e</h2>
          <p>{punten}</p>
        </>
      ) : (
        <>
          <h2>{nu.plek ? `${jullie ? 'Jullie zijn' : 'Je bent'} nog niet genoemd` : 'De einduitslag'}</h2>
          <p>Kijk naar de tv.</p>
        </>
      )}
    </div>
    {nu.finale === 'winnaar' && <Avond q={q} ik={ik} spelers={spelers} team={jullie} />}
    </>
  )
}
