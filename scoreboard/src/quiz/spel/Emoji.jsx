// Emoji that players tap on their phone while they wait, and that fly up along
// the sides of the TV. The director can turn them off (inst.emoji).
import { useContext, useEffect, useRef, useState } from 'react'
import { naamVan, Thema } from './Beeld'
import { FILM } from './loop'
import './emoji.css'

const EMOJI = ['😂', '👏', '🔥', '😱', '🎄', '🍻']
const PAUZE = 1000 // one phone sends at most this often, in milliseconds
const SAMEN = 5 // and never more than this many at once
const VERS = 6000 // older ones are not shown any more
const VLUCHT = 3600
const MAX = 40 // on the TV at the same time

// Only while nobody reads, answers or watches a film.
export function magEmoji(b) {
  if (!b.inst.emoji || b.poll) return false
  if (b.st.s === 'inzet') return false
  if (b.st.s !== 'vraag') return true
  if (b.fase === 'lijst') return Boolean(b.lijst.toon)
  if (b.fase === 'goed') return b.onthuld && !b.regie.film
  if (b.heel) return false
  return b.fase === 'dicht' || b.fase === 'antw'
}

/* ---------- the phone ---------- */
export function EmojiBalk({ stuur }) {
  const [los, setLos] = useState([])
  const wacht = useRef({ e: null, n: 0, t: null, nr: 0 })
  useEffect(() => () => clearTimeout(wacht.current.t), [])
  const weg = () => {
    const w = wacht.current
    w.t = null
    if (!w.n) return
    stuur({ e: w.e, n: w.n })
    w.n = 0
    w.t = setTimeout(weg, PAUZE)
  }
  const tik = (e) => {
    const w = wacht.current
    w.n = w.e === e ? Math.min(SAMEN, w.n + 1) : 1
    w.e = e
    const id = ++w.nr
    setLos((l) => [...l.slice(-11), { id, e }])
    if (!w.t) weg()
  }
  return (
    <div className="e-balk" role="group" aria-label="Stuur een emoji naar de tv">
      {EMOJI.map((x, e) => (
        <button key={x} type="button" onClick={() => tik(e)}>
          {x}
          {los.filter((l) => l.e === e).map((l) => <i key={l.id} aria-hidden="true" onAnimationEnd={() => setLos((r) => r.filter((y) => y.id !== l.id))}>{x}</i>)}
        </button>
      ))}
    </div>
  )
}

/* ---------- the TV ---------- */
export function EmojiTv({ b }) {
  const { stijl } = useContext(Thema)
  const [vliegt, setVliegt] = useState([])
  const gezien = useRef(null)
  const nr = useRef(0)
  const mag = magEmoji(b)
  const { emo } = b.data.quiz
  useEffect(() => {
    const eerst = !gezien.current
    gezien.current ||= {}
    const nieuw = []
    for (const [id, x] of Object.entries(emo || {})) {
      const oud = gezien.current[id]
      gezien.current[id] = x?.t
      if (eerst || !mag || x?.t === oud || !EMOJI[x?.e] || !b.spelers.includes(id)) continue
      if (Date.now() + b.data.verschil - x.t > VERS) continue
      for (let k = 0; k < Math.min(SAMEN, x.n || 1); k++) {
        nieuw.push({ nr: ++nr.current, e: EMOJI[x.e], id: k ? null : id, x: (Math.random() < 0.5 ? 0 : 1700) + Math.random() * 80, w: k * 140, s: 0.8 + Math.random() * 0.5, d: Math.random() * 60 - 30 })
      }
    }
    if (nieuw.length) setVliegt((l) => [...l, ...nieuw].slice(-MAX))
    // Only a new emoji counts, whatever else changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emo])
  if (!mag) return null
  return (
    <div className="t-emoji" aria-hidden="true">
      {vliegt.map((v) => (
        <span key={v.nr} style={{ left: v.x, animationDelay: `${v.w}ms`, animationDuration: `${VLUCHT}ms`, '--s': v.s, '--d': `${v.d}px` }} onAnimationEnd={() => setVliegt((l) => l.filter((y) => y.nr !== v.nr))}>
          {v.e}
          {v.id && (stijl.kaal ? <b>{naamVan(v.id)}</b> : <img src={stijl.beeld[v.id]} alt="" />)}
        </span>
      ))}
    </div>
  )
}

/* ---------- the director ---------- */
export function EmojiKnop({ b, acties }) {
  const { emoji } = b.inst
  return <button type="button" aria-pressed={Boolean(emoji)} title="Emoji van de telefoons over de tv" onClick={() => acties.stel({ emoji: !emoji })}>Emoji {emoji ? 'aan' : 'uit'}</button>
}
