// The answer controls. A player uses them on the phone, the director to fill
// in for someone. `vraag` is what the phones get to see of a question.
import Gesprek from './Gesprek'
import { leesRij, schrijfRij } from './lijst'
import { kaal } from './tekst'
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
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
      <Raster wie={vraag.kandidaten || undefined} gekozen={(id) => waarde[slot] === id} onKies={kies} />
    </>
  )
}

// How many are chosen, for a question that asks for more than one. When it is
// full nothing disappears by itself: it says so.
function useVol(aantal, n) {
  const [vol, setVol] = useState(0)
  useEffect(() => {
    if (n < aantal) setVol(0)
  }, [n, aantal])
  const teller = (
    <p className={`hulp tel-op ${vol ? 'vol' : ''}`} key={vol}>
      <span aria-hidden="true">{Array.from({ length: aantal }, (_, i) => <i key={i} className={i < n ? 'aan' : ''} />)}</span>
      {vol ? 'Vol. Tik er eerst een weg.' : `Kies er ${aantal}. Je hebt er ${n}.`}
    </p>
  )
  return [teller, () => setVol((x) => x + 1)]
}

function Meer({ vraag, v, zet }) {
  const waarde = lees('meer', v) || []
  const [teller, isVol] = useVol(vraag.aantal, waarde.length)
  const kies = (id) => {
    const eraf = waarde.includes(id)
    if (!eraf && vraag.aantal > 1 && waarde.length >= vraag.aantal) return isVol()
    zet(schrijf('meer', eraf ? waarde.filter((x) => x !== id) : [...waarde.slice(0, vraag.aantal - 1), id]))
  }
  return (
    <>
      {teller}
      <Raster gekozen={(id) => waarde.includes(id)} onKies={kies} />
    </>
  )
}

// One answer, or as many as the question asks for (vraag.aantal).
function Keuze({ vraag, v, zet }) {
  const waarde = v ? v.split(',') : []
  const aantal = vraag.aantal || 1
  const [teller, isVol] = useVol(aantal, waarde.length)
  const kies = (x) => {
    if (aantal === 1) return zet(x)
    if (waarde.includes(x)) return zet(waarde.filter((y) => y !== x).join(','))
    if (waarde.length >= aantal) return isVol()
    zet([...waarde, x].join(','))
  }
  return (
    <>
      {aantal > 1 && teller}
      <div className={`keuzes ${vraag.opties.length > 4 ? 'veel' : ''} ${vraag.opties.some((o) => o.length > 22) ? 'lange' : ''}`}>
        {vraag.opties.map((o, i) => (
          <button key={i} type="button" className={waarde.includes(letter(i)) ? 'kies' : ''} aria-pressed={waarde.includes(letter(i))} onClick={() => kies(letter(i))}>
            <b>{letter(i)}</b>
            <span>{o}</span>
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
  // The bar that was tapped: the next name goes there.
  const [doel, setDoel] = useState(null)
  const volgende = doel != null && !waarde[doel] ? doel : waarde.indexOf('')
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
    const vrij = doel != null && !nu[doel] ? doel : nu.indexOf('')
    // Taken off its bar: that is where the next one goes.
    if (nu.includes(x)) {
      setDoel(nu.indexOf(x))
      leg(x, null)
    } else if (vrij >= 0) {
      setDoel(null)
      leg(x, vrij)
    }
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
        setDoel(null)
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
    <div className={`balken ${vraag.opties ? '' : 'zij'} ${over.length ? '' : 'klaar'}`}>
      <ol>
        {vraag.balken.map((lang, i) => (
          <li key={i} data-plek={i} className={`${sleep?.boven === String(i) ? 'boven' : ''} ${i === volgende ? 'volgt' : ''}`} style={{ '--lang': `${lang}%` }} onClick={(e) => e.target.closest('button') || waarde[i] || setDoel(i)}>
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

// What is typed or drawn but not sent goes along by itself in the last second.
function useOpHetLaatst(laatste, doe) {
  const nu = useRef(doe)
  nu.current = doe
  useEffect(() => {
    if (laatste) nu.current()
  }, [laatste])
}

// Room for a sentence or two, on the phone and on the director's screen.
export const LANG = 200

// A field that grows with its text. The enter key sends, so it holds no new lines.
export function Groei({ tekst, zet, ...rest }) {
  const veld = useRef(null)
  useLayoutEffect(() => {
    const el = veld.current
    const pas = () => {
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`
    }
    pas()
    // The font can arrive later, and the phone can turn.
    document.fonts?.ready.then(pas)
    window.addEventListener('resize', pas)
    return () => window.removeEventListener('resize', pas)
  }, [tekst])
  return (
    <textarea
      ref={veld} className="groei" rows={1} maxLength={LANG} autoComplete="off" enterKeyHint="send" {...rest} value={tekst}
      onChange={(e) => zet(e.target.value.replace(/\s*\n\s*/g, ' '))}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
        e.preventDefault()
        e.target.form?.requestSubmit()
      }}
    />
  )
}

// `vast`: confirmed, so locked. `meld` hears the text that was not sent yet.
export function Typen({ v, begin, zet, laatste, telefoon, vast, meld, label = 'Jouw antwoord', plek = 'Typ hier', knop = 'Verander je antwoord' }) {
  const [tekst, setTekst] = useState(v || begin || '')
  const verstuurd = Boolean(v) && tekst.trim() === v
  useOpHetLaatst(laatste, () => tekst.trim() && !verstuurd && zet(tekst.trim()))
  const open = verstuurd ? '' : tekst.trim()
  useEffect(() => {
    meld?.(open)
    return () => meld?.('')
  }, [meld, open])
  const stuur = (e) => {
    e.preventDefault()
    document.activeElement?.blur?.()
    if (tekst.trim() && !verstuurd) zet(tekst.trim())
  }
  return (
    <form className={`typ ${telefoon && verstuurd ? 'verstuurd' : ''}`} onSubmit={stuur}>
      <Groei aria-label={label} autoCorrect="off" spellCheck={false} placeholder={plek} tekst={tekst} zet={setTekst} />
      {LANG - tekst.length <= 40 && <p className="uitleg">{tekst.length < LANG ? `Nog ${LANG - tekst.length} ${LANG - tekst.length === 1 ? 'teken' : 'tekens'}` : 'Langer kan niet.'}</p>}
      {!vast && <button className="hoofd" disabled={telefoon && (verstuurd || !tekst.trim())}>{telefoon && verstuurd ? 'Verstuurd ✓' : v ? knop : 'Verstuur'}</button>}
      {v && !(telefoon && verstuurd) && <p className="bewaard">Verstuurd: {v}</p>}
      {telefoon && !vast && <p className="uitleg">{verstuurd ? 'Je mag het nog veranderen.' : v ? 'Dit is nog niet verstuurd.' : 'Spelfouten zijn niet erg.'}</p>}
    </form>
  )
}

// As many answers as someone can think of, one at a time.
// What the director's screen said about each guess (nu.raak): right, wrong,
// had it already, could be two answers, does not count.
const OORDEEL = { 0: ['fout', 'fout'], 1: ['goed', 'goed!'], 2: ['los', 'had je al'], 3: ['vaag', 'typ het preciezer'], 4: ['los', 'telt niet'] }

// The lives of a player. A lost one breaks, once.
function Levens({ max, over }) {
  const was = useRef(over)
  const kwijt = over < was.current
  useEffect(() => {
    if (over < was.current) navigator.vibrate?.(200)
    was.current = over
  }, [over])
  return (
    <p className={`levens ${kwijt ? 'kwijt' : ''}`} key={over} role="status" aria-label={`Nog ${over} van de ${max} levens`}>
      {max > 8 ? <b>❤️ {over}</b> : Array.from({ length: max }, (_, i) => <i key={i} className={i < over ? '' : i === over ? 'weg net' : 'weg'}>❤️</i>)}
    </p>
  )
}

function Opsommen({ v, zet, vast, laatste, max, levens, raak }) {
  const rij = leesRij(v)
  const [tekst, setTekst] = useState('')
  const nieuw = useRef(rij)
  // The newest list, also when two answers come faster than the screen.
  useEffect(() => {
    nieuw.current = leesRij(v)
  }, [v])
  // The answer that was typed again: { x, n } makes it shake each time.
  const [dubbel, setDubbel] = useState(null)
  const erbij = () => {
    const t = tekst.trim()
    setTekst('')
    if (!t) return
    const al = nieuw.current.find((x) => x.toLowerCase() === t.toLowerCase() || (kaal(t) && kaal(x) === kaal(t)))
    setDubbel(al ? { x: al, n: (dubbel?.n || 0) + 1 } : null)
    if (al) return
    nieuw.current = [...nieuw.current, t]
    zet(schrijfRij(nieuw.current))
  }
  useEffect(() => {
    if (!dubbel) return
    const t = setTimeout(() => setDubbel(null), 2200)
    return () => clearTimeout(t)
  }, [dubbel])
  const stuur = (e) => {
    e.preventDefault()
    erbij()
  }
  useOpHetLaatst(laatste, () => !(max > 0 && levens === 0) && erbij())
  const af = max > 0 && levens === 0
  const goed = raak ? [...raak].filter((x) => x === '1').length : 0
  const stand = dubbel ? `${dubbel.x} heb je al`
    : raak != null && rij.length ? `${goed} goed`
      : rij.length ? `${rij.length} ${rij.length === 1 ? 'antwoord' : 'antwoorden'} verstuurd` : 'Typ er zo veel als je weet, één voor één.'
  return (
    <form className="typ som" onSubmit={stuur}>
      {max > 0 && <Levens max={max} over={levens ?? max} />}
      {af ? <p className="af">Je levens zijn op. Kijk naar de tv.</p> : <div>
        <input aria-label="Nog een antwoord" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="send" maxLength={50} placeholder="Typ een antwoord" value={tekst} onChange={(e) => setTekst(e.target.value)} />
        <button className="hoofd" onPointerDown={(e) => e.preventDefault()}>{max > 0 ? 'Raad' : 'Erbij'}</button>
      </div>}
      <p className={`bewaard ${dubbel ? 'al' : ''}`} key={dubbel?.n}>{stand}</p>
      <ul>
        {rij.map((x, i) => (
          <li key={`${x}${raak?.[i] ?? ''}`} className={dubbel?.x === x ? 'al' : raak == null ? '' : OORDEEL[raak[i]]?.[0] || 'kijkt'}>
            {x}
            {raak != null && <small>{OORDEEL[raak[i]]?.[1] || '…'}</small>}
            {!vast && <button type="button" aria-label={`Haal ${x} weg`} onClick={() => { nieuw.current = rij.filter((_, j) => j !== i); zet(schrijfRij(nieuw.current)) }}>×</button>}
          </li>
        )).reverse()}
      </ul>
    </form>
  )
}

const MAX_TEKENING = 24000 // characters, so eight drawings load quickly
function Tekenen({ v, zet, concept, laatste }) {
  const [lijnen, setLijnen] = useState(() => lees('teken', concept?.lees()) || lees('teken', v) || [])
  const [kleur, setKleur] = useState(KLEUREN[0][0])
  const [dik, setDik] = useState(7)
  const vel = useRef(null)
  const bezig = useRef(null)
  const verstuurd = v === schrijf('teken', lijnen)
  const vol = schrijf('teken', lijnen).length > MAX_TEKENING
  useOpHetLaatst(laatste, () => lijnen.length > 0 && !verstuurd && zet(schrijf('teken', lijnen)))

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

// `telefoon`: this is the phone of the player, with its own look for some kinds.
// `laatste`: the last second of the countdown. `chat`: the chat of this
// question, if this phone could open it.
export default function Invullen({ vraag, v, zet, concept, vast, telefoon, laatste, chat, max, levens, raak, meld }) {
  // The phone may switch questions while someone is typing.
  useEffect(() => () => document.activeElement?.blur?.(), [vraag.key])
  switch (vraag.soort) {
    case 'wie':
      return telefoon ? <Gesprek vraag={vraag} v={v} zet={zet} chat={chat} /> : <Wie vraag={vraag} v={v} zet={zet} />
    case 'meer':
      return <Meer vraag={vraag} v={v} zet={zet} />
    case 'rang':
      return vraag.balken ? <Balken vraag={vraag} v={v} zet={zet} /> : <Rang vraag={vraag} v={v} zet={zet} />
    case 'wijs':
      return <Raster gekozen={(id) => v === id} onKies={zet} />
    case 'keuze':
      return <Keuze vraag={vraag} v={v} zet={zet} />
    case 'teken':
      return <Tekenen v={v} zet={zet} concept={concept} laatste={laatste} />
    case 'lijst':
      return <Opsommen v={v} zet={zet} vast={vast} laatste={laatste} max={max} levens={levens} raak={raak} />
    default:
      return <Typen v={v} zet={zet} telefoon={telefoon} laatste={laatste} vast={vast} meld={meld} />
  }
}
