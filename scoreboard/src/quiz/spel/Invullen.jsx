// The answer controls. A player uses them on the phone, the director to fill
// in for someone. `vraag` is what the phones get to see of a question.
import { useContext, useEffect, useRef, useState } from 'react'
import { SPELERS } from '../spelers'
import { kiesInzet, lees, letter, schrijf } from './loop'
import { Mini, naamVan, Naam, pad, PAPIERWIT, Tekening, Thema } from './Beeld'

const IEDEREEN = SPELERS.map((s) => s.id)
const KLEUREN = [
  ['#4A0510', 'Donkerrood'],
  ['#A80E22', 'Rood'],
  ['#0C5438', 'Groen'],
  ['#7A4A1E', 'Bruin'],
  ['#D9A441', 'Goud'],
  ['#2F7BFF', 'Blauw'],
  [PAPIERWIT, 'Gum'],
]
const KLEURNAAM = { rood: 'Rood', groen: 'Groen', ivoor: 'Wit', blauw: 'Blauw' }

export function Gezicht({ id, gekozen, bezet, plek, disabled, onClick, children }) {
  const { stijl } = useContext(Thema)
  return (
    <button type="button" className={`gez ${gekozen ? 'kies' : ''} ${bezet ? 'bezet' : ''}`} aria-pressed={gekozen} aria-label={plek ? `${naamVan(id)}, plek ${plek}` : naamVan(id)} disabled={disabled} onClick={onClick}>
      <img alt="" src={stijl.beeld[id]} />
      <Naam id={id} breed={88} hoog={34} />
      {plek > 0 && <i className="plek">{plek}</i>}
      {children}
    </button>
  )
}
const Raster = ({ wie = IEDEREEN, gekozen, plek, onKies }) => (
  <div className="raster">
    {wie.map((id) => (
      <Gezicht key={id} id={id} gekozen={gekozen(id)} plek={plek?.(id)} onClick={() => onKies(id)} />
    ))}
  </div>
)

function Wie({ vraag, v, zet }) {
  const n = vraag.slots.length
  const waarde = lees('wie', v) || Array(n).fill(null)
  const [slot, setSlot] = useState(() => Math.max(0, waarde.findIndex((x) => !x)))
  const kies = (id) => {
    const nieuw = waarde.slice()
    nieuw[slot] = id
    const leeg = nieuw.findIndex((x) => !x)
    if (leeg >= 0) setSlot(leeg)
    zet(schrijf('wie', nieuw))
  }
  return (
    <>
      <div className="slots">
        {vraag.slots.map((kleur, i) => (
          <button key={kleur} type="button" className={`slot-${kleur} ${i === slot ? 'nu' : ''}`} aria-pressed={i === slot} onClick={() => setSlot(i)}>
            <span>{KLEURNAAM[kleur]}</span>
            <Mini id={waarde[i]} rand="#fff" />
          </button>
        ))}
      </div>
      <Raster gekozen={(id) => waarde[slot] === id} onKies={kies} />
    </>
  )
}

function Meer({ vraag, v, zet }) {
  const waarde = lees('meer', v) || []
  const kies = (id) => {
    const nieuw = waarde.includes(id)
      ? waarde.filter((x) => x !== id)
      : waarde.length < vraag.aantal
        ? [...waarde, id]
        : [...waarde.slice(1), id]
    zet(schrijf('meer', nieuw))
  }
  return (
    <>
      <p className="hulp">
        Kies er {vraag.aantal}. Je hebt er {waarde.length}.
      </p>
      <Raster gekozen={(id) => waarde.includes(id)} onKies={kies} />
    </>
  )
}

// One answer, or as many as the question asks for (vraag.aantal).
function Keuze({ vraag, v, zet }) {
  const waarde = v ? v.split(',') : []
  const aantal = vraag.aantal || 1
  const kies = (x) => {
    if (aantal === 1) return zet(x)
    const nieuw = waarde.includes(x) ? waarde.filter((y) => y !== x) : [...waarde.slice(waarde.length < aantal ? 0 : 1), x]
    zet(nieuw.join(','))
  }
  return (
    <>
      {aantal > 1 && (
        <p className="hulp">
          Kies er {aantal}. Je hebt er {waarde.length}.
        </p>
      )}
      <div className={`keuzes ${vraag.opties.length > 4 ? 'veel' : ''}`}>
        {vraag.opties.map((o, i) => (
          <button key={i} type="button" className={waarde.includes(letter(i)) ? 'kies' : ''} aria-pressed={waarde.includes(letter(i))} onClick={() => kies(letter(i))}>
            <b>{letter(i)}</b>
            {o}
          </button>
        ))}
      </div>
    </>
  )
}

// Tap everyone in order. Tapping someone again takes that person out.
function Rang({ vraag, v, zet }) {
  const waarde = lees('rang', v) || []
  const kies = (id) => {
    if (waarde.includes(id)) zet(schrijf('rang', waarde.filter((x) => x !== id)))
    else if (waarde.length < vraag.aantal) zet(schrijf('rang', [...waarde, id]))
  }
  return (
    <>
      <p className="hulp boven">{waarde.length < vraag.aantal ? `Tik wie op plek ${waarde.length + 1} staat.` : 'Klaar. Tik iemand weg om te schuiven.'}</p>
      <Raster wie={vraag.kandidaten} gekozen={(id) => waarde.includes(id)} plek={(id) => waarde.indexOf(id) + 1} onKies={kies} />
    </>
  )
}

export const OPDRACHTEN = [['A', 'De eerste op je kaartje'], ['B', 'De tweede op je kaartje'], ['C', 'Zelf bedacht'], ['geen', 'Ik heb niets gedaan']]
export function Wedden({ v, zet, metC }) {
  return (
    <div className="keuzes inz">
      {OPDRACHTEN.filter(([k]) => k !== 'C' || metC).map(([k, tekst]) => (
        <button key={k} type="button" className={v === k ? 'kies' : ''} aria-pressed={v === k} onClick={() => zet(k)}>
          <b>{k === 'geen' ? 'Geen' : k}</b>
          {tekst}
        </button>
      ))}
    </div>
  )
}

export function Typen({ v, begin, zet, lengte = 60, label = 'Jouw antwoord', plek = 'Typ hier', knop = 'Verander je antwoord' }) {
  const [tekst, setTekst] = useState(v || begin || '')
  const stuur = (e) => {
    e.preventDefault()
    e.target.querySelector('input').blur()
    if (tekst.trim()) zet(tekst.trim())
  }
  return (
    <form className="typ" onSubmit={stuur}>
      <input aria-label={label} autoComplete="off" autoCorrect="off" enterKeyHint="send" maxLength={lengte} placeholder={plek} value={tekst} onChange={(e) => setTekst(e.target.value)} />
      <button className="hoofd">{v ? knop : 'Verstuur'}</button>
      {v && <p className="bewaard">Verstuurd: {v}</p>}
    </form>
  )
}

const MAX_TEKENING = 24000 // characters, so eight drawings load quickly
function Tekenen({ v, zet, concept }) {
  const [lijnen, setLijnen] = useState(() => lees('teken', concept?.lees()) || lees('teken', v) || [])
  const [kleur, setKleur] = useState(KLEUREN[0][0])
  const [dik, setDik] = useState(7)
  const vel = useRef(null)
  const bezig = useRef(null)
  const verstuurd = v === schrijf('teken', lijnen)
  const vol = schrijf('teken', lijnen).length > MAX_TEKENING

  const bewaar = (nieuw) => {
    setLijnen(nieuw)
    concept?.bewaar(schrijf('teken', nieuw))
  }
  const punt = (e) => {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(vel.current.getScreenCTM().inverse())
    return [Math.round(q.x), Math.round(q.y)]
  }
  const begin = (e) => {
    if (bezig.current || vol) return
    e.preventDefault()
    vel.current.setPointerCapture(e.pointerId)
    bezig.current = { id: e.pointerId, lijn: { k: kleur, w: kleur === PAPIERWIT ? 28 : dik, p: punt(e) } }
    setLijnen((l) => [...l, bezig.current.lijn])
  }
  const beweeg = (e) => {
    const b = bezig.current
    if (b?.id !== e.pointerId) return
    const p = b.lijn.p
    const [x, y] = punt(e)
    if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) < 3) return
    p.push(x, y)
    // Straight to the line itself: redrawing everything lags on older phones.
    vel.current.lastElementChild.setAttribute('d', pad(p))
  }
  const einde = (e) => {
    if (bezig.current?.id !== e.pointerId) return
    bezig.current = null
    setLijnen((l) => {
      concept?.bewaar(schrijf('teken', l))
      return l.slice()
    })
  }
  return (
    <div className="tekenen">
      <svg ref={vel} className="tek vel" viewBox="0 0 400 300" role="img" aria-label="Tekenvel. Teken met je vinger" onPointerDown={begin} onPointerMove={beweeg} onPointerUp={einde} onPointerCancel={einde}>
        {lijnen.map((l, i) => (
          <path key={i} d={pad(l.p)} stroke={l.k} strokeWidth={l.w} />
        ))}
      </svg>
      <div className="stiften">
        {KLEUREN.map(([k, naam]) => (
          <button key={k} type="button" className={kleur === k ? 'nu' : ''} style={{ '--k': k }} aria-label={naam} aria-pressed={kleur === k} onClick={() => setKleur(k)}>
            {k === PAPIERWIT ? 'Gum' : ''}
          </button>
        ))}
      </div>
      <div className="knoprij">
        <button type="button" onClick={() => setDik(dik < 10 ? 14 : 7)}>{dik < 10 ? 'Dikker' : 'Dunner'}</button>
        <button type="button" disabled={!lijnen.length} onClick={() => bewaar(lijnen.slice(0, -1))}>Stap terug</button>
        <button type="button" className="hoofd" disabled={!lijnen.length || verstuurd} onClick={() => zet(schrijf('teken', lijnen))}>
          {verstuurd ? 'Verstuurd' : 'Klaar'}
        </button>
      </div>
      {vol && <p className="hulp">Je vel is vol. Tik op Klaar of doe een stap terug.</p>}
    </div>
  )
}

export function Inzetten({ score, v, zet }) {
  return (
    <div className="keuzes inz">
      {kiesInzet(score).map((n, i) => (
        <button key={i} type="button" className={Number(v) === n && v != null ? 'kies' : ''} onClick={() => zet(String(n))}>
          <b>{n}</b>
          {['Voorzichtig', 'Een kwart', 'De helft', 'Alles'][i]}
        </button>
      ))}
    </div>
  )
}

export function Stemmen({ volgorde, tekening, v, zelf, zet }) {
  return (
    <div className="stemmen">
      {volgorde.map((id, i) => {
        const t = tekening(id)
        if (!t) return null
        return (
          <button key={id} type="button" disabled={id === zelf} className={v === id ? 'kies' : ''} aria-pressed={v === id} onClick={() => zet(id)}>
            <Tekening lijnen={lees('teken', t)} />
            <b>{letter(i)}{id === zelf && ' is van jou'}</b>
          </button>
        )
      })}
    </div>
  )
}

export default function Invullen({ vraag, v, zet, concept }) {
  // The phone may switch questions while someone is typing.
  useEffect(() => () => document.activeElement?.blur?.(), [vraag.key])
  switch (vraag.soort) {
    case 'wie':
      return <Wie vraag={vraag} v={v} zet={zet} />
    case 'meer':
      return <Meer vraag={vraag} v={v} zet={zet} />
    case 'rang':
      return <Rang vraag={vraag} v={v} zet={zet} />
    case 'wijs':
      return <Raster gekozen={(id) => v === id} onKies={zet} />
    case 'keuze':
      return <Keuze vraag={vraag} v={v} zet={zet} />
    case 'teken':
      return <Tekenen v={v} zet={zet} concept={concept} />
    default:
      return <Typen v={v} zet={zet} />
  }
}
