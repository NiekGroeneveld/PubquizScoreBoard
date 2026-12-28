// The answer controls. A player uses them on the phone, the director to fill
// in for someone. `vraag` is what the phones get to see of a question.
import { leesRij, schrijfRij } from './lijst'
import { useContext, useEffect, useRef, useState } from 'react'
import { SPELERS } from '../spelers'
import { kiesInzet, lees, letter, LETTERS, schrijf } from './loop'
import { Mini, naamVan, Naam, pad, PAPIERWIT, Tekening, Thema } from './Beeld'

const KLEUREN = [
  ['#4A0510', 'Donkerrood'],
  ['#A80E22', 'Rood'],
  ['#0C5438', 'Groen'],
  ['#7A4A1E', 'Bruin'],
  ['#D9A441', 'Goud'],
  ['#2F7BFF', 'Blauw'],
  [PAPIERWIT, 'Gum'],
]
export const KLEURNAAM = { rood: 'Rood', groen: 'Groen', ivoor: 'Wit', blauw: 'Blauw' }

export function Gezicht({ id, gekozen, bezet, plek, disabled, onClick, children }) {
  const { stijl } = useContext(Thema)
  return (
    <button type="button" className={`gez ${gekozen ? 'kies' : ''} ${bezet ? 'bezet' : ''}`} aria-pressed={gekozen} aria-label={plek ? `${naamVan(id)}, plek ${plek}` : naamVan(id)} disabled={disabled} onClick={onClick}>
      {!stijl.kaal && <img alt="" src={stijl.beeld[id]} />}
      <Naam id={id} breed={88} hoog={stijl.kaal ? 50 : 34} />
      {plek > 0 && <i className="plek">{plek}</i>}
      {children}
    </button>
  )
}
const Raster = ({ wie = SPELERS.map((s) => s.id), gekozen, plek, onKies }) => (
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

// Bars with the amounts: drag every name or word to its bar. A tap works too: it
// goes to the first free bar, or back.
function Balken({ vraag, v, zet }) {
  const { stijl } = useContext(Thema)
  // The newest order, also when two taps come faster than the screen.
  const stand = useRef(v)
  useEffect(() => {
    stand.current = v
  }, [v])
  const plekken = (x) => vraag.balken.map((_, i) => lees('rang', x)?.[i] || '')
  const waarde = plekken(v)
  const [sleep, setSleep] = useState(null)
  const start = useRef(null)
  const leg = (x, plek) => {
    const nieuw = plekken(stand.current)
    const van = nieuw.indexOf(x)
    if (van >= 0) nieuw[van] = plek == null ? '' : nieuw[plek]
    if (plek != null) nieuw[plek] = x
    stand.current = nieuw.some(Boolean) ? schrijf('rang', nieuw) : ''
    zet(stand.current)
  }
  const tik = (x) => {
    const nu = plekken(stand.current)
    const vrij = nu.indexOf('')
    if (nu.includes(x)) leg(x, null)
    else if (vrij >= 0) leg(x, vrij)
  }
  const onder = (e) => document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.dataset.plek)?.dataset.plek
  const pak = (x) => ({
    type: 'button',
    onPointerDown: (e) => {
      if (start.current) return
      e.currentTarget.setPointerCapture(e.pointerId)
      start.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
    },
    onPointerMove: (e) => {
      const s = start.current
      if (s?.id !== e.pointerId) return
      if (!s.los && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 8) return
      s.los = true
      setSleep({ wat: x, dx: e.clientX - s.x, dy: e.clientY - s.y, boven: onder(e) })
    },
    onPointerUp: (e) => {
      const s = start.current
      if (s?.id !== e.pointerId) return
      // A tap counts here and not at the click: a browser can leave out the
      // click when the next tap comes fast.
      start.current = null
      if (s.los) {
        const plek = onder(e)
        leg(x, plek == null ? null : Number(plek))
      } else tik(x)
      setSleep(null)
    },
    onPointerCancel: () => {
      start.current = null
      setSleep(null)
    },
    // Only a click without a pointer, from a keyboard.
    onClick: (e) => e.detail === 0 && tik(x),
    className: `b-stuk ${sleep?.wat === x ? 'los' : ''}`,
    style: sleep?.wat === x ? { transform: `translate(${sleep.dx}px,${sleep.dy}px)` } : undefined,
  })
  const Stuk = (x) => (
    <button key={x} {...pak(x)}>
      {vraag.opties ? (
        vraag.opties[LETTERS.indexOf(x)]
      ) : (
        <>
          <Mini id={x} />
          {!stijl.kaal && naamVan(x)}
        </>
      )}
    </button>
  )
  const over = vraag.kandidaten.filter((x) => !waarde.includes(x))
  return (
    <div className="balken">
      <ol>
        {vraag.balken.map((lang, i) => (
          <li key={i} data-plek={i} className={sleep?.boven === String(i) ? 'boven' : ''} style={{ '--lang': `${lang}%` }}>
            <b>{i + 1}</b>
            {waarde[i] && Stuk(waarde[i])}
          </li>
        ))}
      </ol>
      <p className="hulp">{over.length ? 'Sleep ze naar de juiste balk. Tikken mag ook.' : 'Klaar. Schuiven kan nog.'}</p>
      <div className="b-over">{over.map(Stuk)}</div>
    </div>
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

const PLEK = ['eerste', 'tweede', 'derde']
// What a player can choose, for a card with `kaart` exercises on it.
// `teksten`: what is on it, for whoever may read that.
export const opdrachtKeuzes = (kaart, teksten) => [
  ...PLEK.slice(0, kaart).map((p, i) => [letter(i), teksten?.[i] || `De ${p} op je kaartje`]),
  [letter(kaart), 'Zelf bedacht, in overleg met de spelleider'],
  ['geen', 'Ik heb niets gedaan'],
]
export function Wedden({ v, zet, kaart, metEigen, teksten }) {
  return (
    <div className="keuzes missies">
      {opdrachtKeuzes(kaart, teksten).filter(([k]) => k !== letter(kaart) || metEigen).map(([k, tekst]) => (
        <button key={k} type="button" className={v === k ? 'kies' : ''} aria-pressed={v === k} onClick={() => zet(k)}>
          <b>{k === 'geen' ? '–' : k}</b>
          <span>{tekst}</span>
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

// As many answers as someone can think of, one at a time.
function Opsommen({ v, zet, vast }) {
  const rij = leesRij(v)
  const [tekst, setTekst] = useState('')
  const nieuw = useRef(rij)
  // The newest list, also when two answers come faster than the screen.
  useEffect(() => {
    nieuw.current = leesRij(v)
  }, [v])
  const stuur = (e) => {
    e.preventDefault()
    const t = tekst.trim()
    setTekst('')
    if (!t || nieuw.current.some((x) => x.toLowerCase() === t.toLowerCase())) return
    nieuw.current = [...nieuw.current, t]
    zet(schrijfRij(nieuw.current))
  }
  return (
    <form className="typ som" onSubmit={stuur}>
      <div>
        <input aria-label="Nog een antwoord" autoComplete="off" autoCorrect="off" enterKeyHint="send" maxLength={50} placeholder="Typ een antwoord" value={tekst} onChange={(e) => setTekst(e.target.value)} />
        <button className="hoofd" onPointerDown={(e) => e.preventDefault()}>Erbij</button>
      </div>
      <p className="bewaard">{rij.length ? `${rij.length} ${rij.length === 1 ? 'antwoord' : 'antwoorden'} verstuurd` : 'Typ er zo veel als je weet, één voor één.'}</p>
      <ul>
        {rij.map((x, i) => (
          <li key={x}>
            {x}
            {!vast && <button type="button" aria-label={`Haal ${x} weg`} onClick={() => { nieuw.current = rij.filter((_, j) => j !== i); zet(schrijfRij(nieuw.current)) }}>×</button>}
          </li>
        )).reverse()}
      </ul>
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

export default function Invullen({ vraag, v, zet, concept, vast }) {
  // The phone may switch questions while someone is typing.
  useEffect(() => () => document.activeElement?.blur?.(), [vraag.key])
  switch (vraag.soort) {
    case 'wie':
      return <Wie vraag={vraag} v={v} zet={zet} />
    case 'meer':
      return <Meer vraag={vraag} v={v} zet={zet} />
    case 'rang':
      return vraag.balken ? <Balken vraag={vraag} v={v} zet={zet} /> : <Rang vraag={vraag} v={v} zet={zet} />
    case 'wijs':
      return <Raster gekozen={(id) => v === id} onKies={zet} />
    case 'keuze':
      return <Keuze vraag={vraag} v={v} zet={zet} />
    case 'teken':
      return <Tekenen v={v} zet={zet} concept={concept} />
    case 'lijst':
      return <Opsommen v={v} zet={zet} vast={vast} />
    default:
      return <Typen v={v} zet={zet} />
  }
}
