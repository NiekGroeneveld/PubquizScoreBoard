// The answers on the director's screen. Not a line for every player: each
// different answer stands there once, with everyone who gave it, and of an
// answer with several parts only what is wrong.
import { useContext, useEffect, useState } from 'react'
import { Mini, Naam, naamVan, teken, Thema } from './Beeld'
import { knoppen } from './knoppen'
import { ookKey } from './lijst'
import { goedeLetters, half, lees, letter, LETTERS } from './loop'
import { kaal } from './tekst'
import { Toets } from './Toets'

export function Gezichtje({ id }) {
  const { stijl } = useContext(Thema)
  return stijl.kaal ? <Naam id={id} breed={78} hoog={30} /> : <img alt={naamVan(id)} src={stijl.beeld[id]} />
}

// The three verdicts, the same everywhere: what it means, and what it gives.
export function Oordelen({ keuzes, nu, klaar, geef }) {
  return (
    <div className="r-kknop">
      {keuzes.map(([soort, tekst, n]) => (
        <button key={soort} type="button" className={`${soort} ${nu === soort ? (klaar ? 'aan' : 'voor') : ''}`} aria-pressed={nu === soort && klaar} onClick={() => geef(n)}>
          <b>{tekst}</b>{n !== 'A' && <span>{teken(n)}</span>}
        </button>
      ))}
    </div>
  )
}

// Where the points of an answer come from. What is for one person stands with
// their name.
export function Opbouw({ b, id }) {
  const rij = b.opbouw(id).filter(([, tekst]) => !['snelste', 'als eerste bevestigd', 'antwoord teruggenomen'].includes(tekst))
  return rij.length ? <span className="r-opbouw">{rij.map(([n, tekst], i) => <span key={i}>{tekst} <b>{teken(n)}</b></span>)}</span> : null
}

// People with the same answer. `onVul`: a tap answers for them.
export function Mensen({ b, ids, onVul }) {
  const snel = b.snelste()
  return (
    <span className="r-kwie">
      {ids.map((id) => {
        const wie = <><Gezichtje id={id} /><b>{naamVan(id)}</b>{snel === id && <i className="r-snel">{b.rekent.zeker ? 'eerste' : 'snelste'} {teken(b.rekent.snel)}</i>}{b.straf(id) < 0 && <i className="r-snel">terug {teken(b.straf(id))}</i>}</>
        return onVul ? <button key={id} type="button" aria-label={`Vul in voor ${naamVan(id)}`} onClick={() => onVul(id)}>{wie}</button> : <span key={id}>{wie}</span>
      })}
    </span>
  )
}

const KLEUR = { rood: 'Rood', groen: 'Groen', ivoor: 'Wit', blauw: 'Blauw' }

// What is wrong in an answer with parts: [label, player or word].
function Verschil({ vraag, v }) {
  const a = lees(vraag.soort, v) || []
  const { goed } = vraag
  const deel = (kop, x, i, soort = 'mis') => (
    <span key={`${kop}${i}`} className={`r-deel ${soort}`}>
      {kop && <small>{kop}</small>}
      {vraag.woorden ? <b>{vraag.woorden[LETTERS.indexOf(x)] || 'leeg'}</b> : x ? <><Mini id={x} /><b>{naamVan(x)}</b></> : <b>leeg</b>}
    </span>
  )
  if (vraag.soort === 'meer') {
    const fout = a.filter((x) => !goed.includes(x))
    const mist = goed.filter((x) => !a.includes(x))
    return <>{fout.map((x, i) => deel(i ? '' : 'Fout', x, i))}{mist.map((x, i) => deel(i ? '' : 'Mist', x, `m${i}`, 'mist'))}</>
  }
  const mis = goed.map((g, i) => [g, i]).filter(([g, i]) => a[i] !== g)
  return <>{mis.map(([, i]) => deel(vraag.soort === 'wie' ? KLEUR[vraag.slots[i][0]] || vraag.slots[i][1] : `Plek ${i + 1}`, a[i], i))}</>
}

function Wat({ b, v }) {
  const { vraag } = b
  switch (vraag.soort) {
    case 'keuze': {
      const a = v.split(',').sort()
      const goed = goedeLetters(vraag)
      return <q>{a.map((x) => <span key={x} className={`r-optie ${goed.includes(x) ? 'goed' : ''}`}><b>{x}</b> {vraag.opties?.[LETTERS.indexOf(x)]}</span>)}</q>
    }
    case 'wijs':
      return <q>{naamVan(v)}</q>
    case 'wie': case 'meer': case 'rang': {
      const a = lees(vraag.soort, v) || []
      const alles = vraag.soort === 'meer' ? a.length === vraag.goed.length && vraag.goed.every((x) => a.includes(x)) : vraag.goed.every((x, i) => a[i] === x)
      return alles ? <q className="goed">Alles goed</q> : <span className="r-delen"><Verschil vraag={vraag} v={v} /></span>
    }
    default:
      return <q>{v}</q>
  }
}

const sleutel = (soort, v) => (soort === 'tekst' ? kaal(v) || v : ['meer', 'keuze'].includes(soort) ? v.split(',').sort().join() : v)

export default function Groepen({ b, acties, onVul, missie }) {
  const { fase, vraag } = b
  const typ = vraag.soort === 'tekst'
  // An example is not judged.
  const keurt = !b.vb
  const na = ['dicht', 'antw', 'goed'].includes(fase)
  const max = b.ronde.punten
  const fout = b.fout(b.raders[0])
  const [los, setLos] = useState(false)

  // Different points for the same answer make it two lines, so that shows too.
  const per = {}
  for (const id of b.raders.filter(b.antwoord)) (per[`${sleutel(vraag.soort, b.antwoord(id))}|${b.oordeel(id) ?? ''}`] ??= []).push(id)
  let groepen = Object.values(per).map((ids) => ({ ids, teksten: [b.antwoord(ids[0])], raak: b.voorstel(ids[0]) }))
  // Typed: what needs a look on top. The rest: the best answer on top. The
  // order follows the suggestion, so nothing jumps when you tap.
  if (na) groepen.sort((x, y) => (typ ? x.raak - y.raak : y.raak - x.raak))
  if (typ) groepen.sort((x, y) => (x.raak === half(max) ? 0 : x.raak <= 0 ? 1 : 2) - (y.raak === half(max) ? 0 : y.raak <= 0 ? 1 : 2))
  // What looks right is one line, however they wrote it.
  const goed = groepen.filter((g) => g.raak >= max && g.ids.every((id) => b.oordeel(id) == null || b.oordeel(id) === max))
  const samen = typ && na && goed.length > 1
  if (samen && !los) groepen = [...groepen.filter((g) => !goed.includes(g)), { ids: goed.flatMap((g) => g.ids), teksten: goed.flatMap((g) => g.teksten), raak: max, som: true }]

  const keur = (ids, n) => acties.keurAlle(ids, n)
  const nu = (ids) => b.oordeel(ids[0]) ?? b.voorstel(ids[0])
  // The number keys, unless "1" does something else on this step.
  const cijfer = typ && keurt && ['antw', 'goed'].includes(fase) && !knoppen(b, acties).some((k) => k.toets === '1')
  useEffect(() => {
    if (!cijfer) return
    const toets = (e) => {
      const g = groepen[Number(e.key) - 1]
      if (!g || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea')) return
      e.preventDefault()
      e.stopPropagation()
      keur(g.ids, nu(g.ids) >= max ? fout : max)
    }
    window.addEventListener('keydown', toets, true)
    return () => window.removeEventListener('keydown', toets, true)
  })
  const keuzes = [['goed', 'Goed', max], ...(half(max) < max ? [['bijna', 'Bijna', half(max)]] : []), ['fout', 'Fout', fout]]
  const vul = fase !== 'goed' ? onVul : null
  const zonder = b.raders.filter((id) => !b.antwoord(id))
  return (
    <>
      {missie}
      <ul className="r-kijkna">
        {groepen.map(({ ids, teksten, som }, i) => {
          const klaar = ids.every((id) => b.oordeel(id) != null)
          const n = nu(ids)
          const optv = ids.every((id) => b.tv[id])
          return (
            <li key={ids.join()}>
              {cijfer && (i < 9 ? <Toets>{i + 1}</Toets> : <span />)}
              <div className="r-kant">
                {teksten.map((v) => <Wat key={v} b={b} v={v} />)}
                <Mensen b={b} ids={ids} onVul={vul} />
              </div>
              <span className="r-act">
                {fase === 'goed' && !typ && keurt && <Opbouw b={b} id={ids[0]} />}
                {som && <button type="button" onClick={() => setLos(true)}>Los bekijken</button>}
                {fase === 'antw' && <button type="button" className={optv ? 'aan' : ''} aria-pressed={optv} onClick={() => ids.filter((id) => Boolean(b.tv[id]) === optv).forEach((id) => acties.wissel(id))}>Op tv</button>}
                {na && !som && <button type="button" onClick={() => acties.groot(ids[0])}>Groot op tv</button>}
              </span>
              {!keurt ? null : typ && na ? <Oordelen keuzes={keuzes} nu={n >= max ? 'goed' : n <= 0 ? 'fout' : 'bijna'} klaar={klaar} geef={(x) => keur(ids, x)} />
                : fase === 'goed' && (
                  <span className="r-stel">
                    <button type="button" aria-label={`1 punt minder voor ${ids.map(naamVan).join(', ')}`} onClick={() => keur(ids, n - 1)}>−</button>
                    <b className={`r-p ${klaar ? (n > 0 ? 'gaf' : '') : 'voor'}`}>{teken(n)}</b>
                    <button type="button" aria-label={`1 punt meer voor ${ids.map(naamVan).join(', ')}`} onClick={() => keur(ids, n + 1)}>+</button>
                  </span>
                )}
            </li>
          )
        })}
      </ul>
      {samen && los && <button type="button" className="r-licht" onClick={() => setLos(false)}>Zet de goede antwoorden weer samen</button>}
      {zonder.length > 0 && (
        <div className="r-zonder">
          <span>{fase === 'open' ? 'Denken nog na' : 'Geen antwoord'}</span>
          <Mensen b={b} ids={zonder} onVul={vul} />
        </div>
      )}
      {vul && <p className="r-hint">Tik op een naam om voor die persoon in te vullen.</p>}
    </>
  )
}

// Everyone types a list on their phone. On top what is not in the list, because
// only that needs a look; below it the list, with who has each line.
export function TypLijst({ b, acties, onVul }) {
  const { lijst, vraag } = b
  const alle = b.spelers.flatMap((id) => lijst.van[id].map((x, i) => ({ ...x, id, i })))
  // In the order they came in, so nothing moves under the mouse.
  const kijk = alle.filter((x) => x.n < 0 || (!x.telt && !x.dubbel)).sort((x, y) => x.t - y.t)
  // With lives a mistake of the quiz has to be put right while they go on.
  const mag = lijst.dicht || lijst.max > 0
  const wissel = (x) => (x.ook && x.telt ? acties.lijstIs(x, null) : acties.lijstKeur(x.id, x.i, !x.telt))
  // The answer that is waiting for its line in the list.
  const [kies, setKies] = useState(null)
  const nu = kies && kijk.find((x) => x.id === kies.id && x.i === kies.i && x.tekst === kies.tekst)
  const is = (n) => {
    acties.lijstIs(nu, n)
    setKies(null)
  }
  const tik = (x) => {
    if (x.n >= 0 || x.telt) return mag && wissel(x)
    // Without a letter in it there is nothing to remember it by.
    if (!ookKey(x.tekst)) return mag && wissel(x)
    setKies(nu && x.id === nu.id && x.i === nu.i ? null : x)
  }
  useEffect(() => {
    if (!nu) return
    const toets = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      setKies(null)
    }
    window.addEventListener('keydown', toets, true)
    return () => window.removeEventListener('keydown', toets, true)
  })
  return (
    <>
      {kijk.length > 0 && (
        <div className="r-typ">
          <b>Niet herkend. Klopt er toch een? Tik het aan</b>
          {kijk.map((x) => (
            <button key={`${x.id}${x.i}`} type="button" disabled={!mag && (x.n >= 0 || x.telt)} aria-pressed={x.telt || x === nu} className={x === nu ? 'kies' : x.telt ? 'aan' : x.laat || x.op ? 'laat' : ''} onClick={() => tik(x)}>
              <Gezichtje id={x.id} />{x.tekst}{x.laat && <small>te laat</small>}{x.op && !x.telt && <small>was al af</small>}{x.twijfel && <small>onduidelijk</small>}{x.telt && <small>goed</small>}
            </button>
          ))}
        </div>
      )}
      {nu && (
        <div className="r-welk" role="status">
          <p>Welk antwoord is <b>{nu.tekst}</b>? Tik het aan in de lijst.</p>
          {mag && <button type="button" onClick={() => { wissel(nu); setKies(null) }}>Staat er niet bij, telt toch</button>}
          <button type="button" onClick={() => setKies(null)}>Laat maar</button>
        </div>
      )}
      <ol className={`r-regels r-gevonden ${nu ? 'kiest' : ''}`}>
        {vraag.regels.map((r, n) => {
          const wie = alle.filter((x) => x.n === n && x.telt)
          const tekst = <span>{r.naam}{(r.hint || r.getal) && <small>{[r.hint, r.getal].filter(Boolean).join(', ')}</small>}</span>
          if (nu) return <li key={n} className={wie.length ? 'aan' : ''}><button type="button" className="is" onClick={() => is(n)}><b>{n + 1}</b>{tekst}{wie.map((x) => <Gezichtje key={x.id} id={x.id} />)}</button></li>
          return (
            <li key={n} className={wie.length ? 'aan' : ''}>
              <b>{n + 1}</b>
              {tekst}
              {wie.map((x) => <button key={x.id} type="button" disabled={!mag && !x.ook} aria-label={`${naamVan(x.id)}: ${r.naam} telt niet`} title={`${naamVan(x.id)}${x.ook ? ` typte ${x.tekst}` : ''}. Tik om dit niet te laten tellen`} onClick={() => wissel(x)}><Gezichtje id={x.id} /></button>)}
            </li>
          )
        })}
      </ol>
      <div className="r-zonder"><span>Vul in voor</span><Mensen b={{ ...b, snelste: () => null }} ids={b.spelers} onVul={onVul} /></div>
    </>
  )
}
