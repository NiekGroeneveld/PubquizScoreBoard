// What a phone shows when the points come in, and at the end of the evening.
import { useContext, useEffect, useRef, useState } from 'react'
import { leesRij } from './lijst'
import { lees, LETTERS } from './loop'
import { Antwoord, getal, Kop, naamVan, teken, Thema } from './Beeld'

// Half points are written the Dutch way: 1,5.
const plus = (n) => getal(teken(n))
export const punten = (n) => `${getal(n)} ${Math.abs(n) === 1 ? 'punt' : 'punten'}`

/* ---------- points that come in ---------- */
const DUUR = 2800 // how long the green screen stays
const LANDT = 2100 // when the points reach the total in the header

const rustig = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Counts from one number to the next.
function useTellen(doel, ms, wacht = 0) {
  const [n, setN] = useState(doel)
  const nu = useRef(doel)
  useEffect(() => {
    const van = nu.current
    if (van === doel) return
    const zet = (x) => {
      nu.current = x
      setN(x)
    }
    if (rustig()) return zet(doel)
    let frame
    const t = setTimeout(() => {
      const begin = performance.now()
      const stap = (tijd) => {
        const f = Math.min(1, Math.max(0, (tijd - begin) / ms))
        zet(f < 1 ? Math.round(van + (doel - van) * (1 - (1 - f) ** 2)) : doel)
        if (f < 1) frame = requestAnimationFrame(stap)
      }
      frame = requestAnimationFrame(stap)
    }, wacht)
    return () => {
      clearTimeout(t)
      cancelAnimationFrame(frame)
    }
  }, [doel, ms, wacht])
  return n
}

// The total in the header. It waits until the points land there.
export function Totaal({ score, klein }) {
  const vorig = useRef(score)
  const erbij = score > vorig.current
  useEffect(() => {
    vorig.current = score
  }, [score])
  const wacht = useRef(0)
  if (score !== vorig.current) wacht.current = erbij && !klein ? LANDT : 0
  const n = useTellen(score, 600, wacht.current)
  return (
    <b className={`totaal ${n !== score ? 'telt' : ''}`}>
      {getal(n)}
      <small>{Math.abs(n) === 1 ? 'punt' : 'punten'}</small>
    </b>
  )
}

function Teller({ n }) {
  const [doel, setDoel] = useState(rustig() ? n : Math.min(1, n))
  useEffect(() => setDoel(n), [n])
  return plus(useTellen(doel, Math.min(900, 250 + 120 * n), 250))
}

// "3 goed +3, alles goed +2" as separate parts.
const delenVan = (waarom) => (waarom ? waarom.split(', ').map((x) => x.replace('door jou gegeven', 'van de spelleider')) : [])

// Points that just came in, over whatever is on the phone. While someone can
// answer (klein) it is only a small sign, so it never covers a button.
export function Punten({ score, bekend, klein, waarom, vol }) {
  const vorig = useRef(null)
  const [bij, setBij] = useState(null)
  useEffect(() => {
    if (!bekend) return
    const n = vorig.current == null ? 0 : score - vorig.current
    // Everything wiped for a new game is not a loss.
    if (n && (n > 0 || score)) {
      setBij((b) => ({ n, key: (b?.key || 0) + 1 }))
      if (n > 0) navigator.vibrate?.(vol ? [60, 60, 60, 60, 160] : [60, 50, 90])
    }
    vorig.current = score
    // `vol` only colours what is there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score, bekend])
  useEffect(() => {
    if (!bij) return
    const t = setTimeout(() => setBij(null), DUUR)
    return () => clearTimeout(t)
  }, [bij])
  if (!bij) return null
  if (klein || bij.n < 0) return <div className={`t-bijtje ${bij.n < 0 ? 'min' : ''}`} key={bij.key} role="status">{plus(bij.n)}</div>
  const delen = delenVan(waarom)
  return (
    <div className={`t-feest ${vol ? 'vol' : ''}`} key={bij.key} role="status" aria-label={`${punten(bij.n)} erbij`}>
      <i className="golf" />
      {Array.from({ length: vol ? 26 : 16 }, (_, i) => <i key={i} className="snip" style={{ '--i': i, '--v': (i * 37) % 50 }} />)}
      <div aria-hidden="true">
        <b><Teller n={bij.n} /></b>
        <span>{bij.n === 1 ? 'punt' : 'punten'}</span>
        {delen.length > 1 && <ul>{delen.map((x, i) => <li key={i} style={{ '--i': i }}>{x}</li>)}</ul>}
      </div>
    </div>
  )
}

/* ---------- an own answer after the reveal ---------- */
// Each part of the answer: what you had, whether that is right, and what it is.
export function delenVanAntwoord(nu, v, raak) {
  if (nu.soort === 'lijst') return leesRij(v).map((x, i) => ({ mijn: x, ok: raak?.[i] === '1' }))
  if (!nu.juist) return null
  const a = lees(nu.soort, v)
  if (nu.soort === 'keuze') {
    const mijn = a ? a.split(',') : []
    return nu.juist.map((x) => ({ ok: mijn.includes(x) }))
  }
  if (nu.soort === 'meer') return nu.juist.map((x) => ({ ok: Boolean(a?.includes(x)) }))
  return nu.juist.map((x, i) => ({ mijn: a?.[i] || null, goed: x, ok: a?.[i] === x }))
}

function Wie({ id }) {
  const { stijl } = useContext(Thema)
  return <>{!stijl.kaal && <img alt="" src={stijl.beeld[id]} />}{naamVan(id)}</>
}

export function Nagekeken({ nu, v, raak }) {
  const delen = delenVanAntwoord(nu, v, raak)
  if (!delen) return v ? <span className="antwoordje"><Antwoord vraag={nu} v={v} /></span> : null
  if (nu.soort === 'lijst') return <ul className="gekeken">{delen.map((d, i) => <li key={i} className={d.ok ? 'ok' : 'mis'}>{d.mijn}</li>)}</ul>
  if (nu.soort === 'keuze') {
    const mijn = v ? v.split(',') : []
    return (
      <ul className="u-opties">
        {nu.opties.map((o, i) => {
          const x = LETTERS[i]
          const goed = nu.juist.includes(x)
          const had = mijn.includes(x)
          return (
            <li key={x} className={goed ? 'ok' : had ? 'mis' : ''}>
              <b>{x}</b>
              <span>{o}{had && <small>jouw antwoord</small>}</span>
            </li>
          )
        })}
      </ul>
    )
  }
  if (nu.soort === 'meer') {
    const mijn = lees('meer', v) || []
    return (
      <>
        <ul className="gekeken">
          {nu.juist.map((x) => <li key={x} className={mijn.includes(x) ? 'ok' : 'gemist'}><Wie id={x} /></li>)}
          {mijn.filter((x) => !nu.juist.includes(x)).map((x) => <li key={x} className="mis"><Wie id={x} /></li>)}
        </ul>
        {nu.juist.some((x) => !mijn.includes(x)) && <p className="u-uitleg">Met een stippellijn: die miste je.</p>}
      </>
    )
  }
  const woord = (x) => (nu.soort === 'rang' && nu.opties ? nu.opties[LETTERS.indexOf(x)] : <Wie id={x} />)
  return (
    <ol className={`u-rij ${nu.soort === 'rang' && nu.opties ? 'woorden' : ''}`}>
      {delen.map((d, i) => (
        <li key={i} className={d.ok ? 'ok' : 'mis'}>
          <b className={nu.slots ? `slot-${nu.slots[i]}` : ''}>{nu.slots ? '' : i + 1}</b>
          <span>{woord(d.goed)}</span>
          {!d.ok && d.mijn && <small>jij: {nu.opties ? woord(d.mijn) : naamVan(d.mijn)}</small>}
        </li>
      ))}
    </ol>
  )
}

// How it went, in one line.
export function kopVan(n, delen) {
  const raak = delen?.filter((d) => d.ok).length
  if (n <= 0) return raak && delen.length > 1 ? `${raak} van de ${delen.length} goed` : 'Helaas'
  if (!delen || delen.length < 2) return 'Lekker!'
  return raak === delen.length ? 'Alles goed!' : `${raak} van de ${delen.length} goed`
}

/* ---------- the end ---------- */
// The evening of one player, from what is in the game anyway.
export function avondVan(q, ik, spelers) {
  const ronde = {}
  for (const [id, p] of Object.entries(q.punten || {})) {
    const m = /^([vsol])_r?(\d+)/.exec(id)
    if (p.speler !== ik || !m) continue
    const r = (ronde[m[2]] ||= { punten: 0, naam: '' })
    r.punten += p.punten
    if (m[1] !== 's') r.naam ||= p.reden.replace(/, (vraag|plek) \d+$/, '')
  }
  const beste = Object.values(ronde).filter((r) => r.naam && r.punten > 0).sort((a, b) => b.punten - a.punten)[0]
  const gelijk = {}
  const vorm = (v) => String(v).toLowerCase().split(',').sort().join()
  for (const [key, wie] of Object.entries(q.vast || {})) {
    if (key.includes('-') || !wie[ik]?.v || String(wie[ik].v).startsWith('[')) continue
    for (const id of spelers) if (id !== ik && wie[id]?.v && vorm(wie[id].v) === vorm(wie[ik].v)) gelijk[id] = (gelijk[id] || 0) + 1
  }
  const maat = Object.entries(gelijk).sort((a, b) => b[1] - a[1])[0]
  const goed = Object.values(q.oordeel || {}).filter((o) => o?.[ik] === 'A' || o?.[ik] > 0).length
  const snelst = Object.entries(q.punten || {}).filter(([id, p]) => id.startsWith('s_') && p.speler === ik).length
  return { beste, maat: maat && maat[1] > 1 ? { id: maat[0], n: maat[1] } : null, goed, snelst }
}

export function Avond({ q, ik, spelers, team }) {
  const { beste, maat, goed, snelst } = avondVan(q, ik, spelers)
  if (!beste && !maat) return null
  const rijen = [
    beste && ['🏅', team ? 'Jullie beste ronde' : 'Je beste ronde', `${beste.naam}, ${punten(beste.punten)}`],
    goed > 0 && ['✅', 'Vragen met punten', goed],
    snelst > 0 && ['⚡', 'Als eerste goed', `${snelst} keer`],
    maat && ['🧠', team ? 'Dacht het meest zoals jullie' : 'Dacht het meest zoals jij', `${naamVan(maat.id)}, ${maat.n} keer hetzelfde antwoord`],
  ].filter(Boolean)
  return (
    <section className="avond">
      <h3>{team ? 'Jullie avond' : 'Jouw avond'}</h3>
      <ul>{rijen.map(([icoon, wat, hoe], i) => <li key={wat} style={{ '--i': i }}><i>{icoon}</i><span>{wat}<b>{hoe}</b></span></li>)}</ul>
    </section>
  )
}

const plekIn = (scores, spelers, id) => spelers.filter((x) => (scores?.[x] || 0) > (scores?.[id] || 0)).length + 1

// The place of this player. At the end the TV tells it first.
export function Plek({ nu, q, scores, ik, spelers }) {
  const eind = nu.s === 'eind'
  const [zie, setZie] = useState(!eind)
  useEffect(() => {
    if (zie) return
    const t = setTimeout(() => setZie(true), 5500)
    return () => clearTimeout(t)
  }, [zie])
  const team = nu.teams
  if (!zie) {
    return (
      <div className="mid">
        <Kop id={ik} maat={170} />
        <h2>En de winnaar is…</h2>
        <p>Kijk naar de tv.</p>
      </div>
    )
  }
  const score = scores[ik] || 0
  const plek = plekIn(scores, spelers, ik)
  const van = (id) => scores[id] || 0
  const boven = spelers.filter((id) => van(id) > score).sort((a, b) => van(a) - van(b))[0]
  const onder = spelers.filter((id) => van(id) < score).sort((a, b) => van(b) - van(a))[0]
  const samen = spelers.filter((id) => id !== ik && van(id) === score)
  const stijgt = q.oud && Object.values(q.oud).some(Boolean) ? plekIn(q.oud, spelers, ik) - plek : 0
  const wint = eind && plek === 1
  return (
    <>
      <div className={`mid plek ${wint ? 'wint' : ''}`}>
        {wint && Array.from({ length: 22 }, (_, i) => <i key={i} className="snip" style={{ '--i': i, '--v': (i * 37) % 50 }} />)}
        <Kop id={ik} maat={eind ? 130 : 160} />
        <h2>{wint ? (team ? 'Jullie hebben gewonnen!' : 'Je hebt gewonnen!') : `${team ? 'Jullie staan' : 'Je staat'} ${plek}e`}</h2>
        <p>{punten(score)}{samen.length ? `, gelijk met ${samen.length > 2 ? `${samen.length} anderen` : samen.map(naamVan).join(' en ')}` : ''}</p>
        {!eind && stijgt !== 0 && <p className={`stijgt ${stijgt < 0 ? 'zakt' : ''}`}>{stijgt > 0 ? '▲' : '▼'} {Math.abs(stijgt)} {Math.abs(stijgt) === 1 ? 'plek' : 'plekken'} {stijgt > 0 ? 'gestegen' : 'gezakt'}</p>}
        {(boven || onder) && (
          <p className="buren">
            {boven && <span>Nog {getal(van(boven) - score)} tot {naamVan(boven)}</span>}
            {onder && <span>{getal(score - van(onder))} voor op {naamVan(onder)}</span>}
          </p>
        )}
      </div>
      {eind && <Avond q={q} ik={ik} spelers={spelers} team={team} />}
    </>
  )
}
