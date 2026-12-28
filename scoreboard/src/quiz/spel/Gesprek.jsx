// "Wie is het gesprek?" on the phone: the chat as in a chat app. Tap a sender
// and pick who it is; all messages of that sender get the face at once.
import { useContext, useEffect, useRef, useState } from 'react'
import { SPELERS } from '../spelers'
import { lees, schrijf } from './loop'
import { KLEURNAAM } from './Invullen'
import { naamVan, Thema } from './Beeld'

// What a phone may know of a chat: which colour says what, never who that is. A
// name in the text is blurred (||Niek||), so that is left out as well.
export const chatVoorTelefoon = (vraag) => JSON.stringify({
  chat: vraag.chat || '',
  b: vraag.berichten.map(([wie, tekst, tijd, foto]) => [
    vraag.goed.indexOf(wie),
    tekst.split('||').map((deel, i) => (i % 2 ? '' : deel)).join('||'),
    tijd || '',
    foto ? 1 : 0,
  ]),
})

export function leesChat(tekst) {
  try {
    const chat = JSON.parse(tekst)
    return Array.isArray(chat?.b) ? chat : null
  } catch {
    return null
  }
}

function Wie({ id, kleur }) {
  const { stijl } = useContext(Thema)
  return (
    <span className={`g-wie slot-${kleur}`} key={id || 'leeg'}>
      {!id ? '?' : stijl.kaal ? naamVan(id)[0] : <img alt="" src={stijl.beeld[id]} />}
    </span>
  )
}

export default function Gesprek({ vraag, v, zet, chat }) {
  const { stijl } = useContext(Thema)
  const { slots } = vraag
  // Who it can be: everyone who plays, unless the question has its own names.
  const kan = vraag.kandidaten || SPELERS.map((s) => s.id)
  const waarde = lees('wie', v) || Array(slots.length).fill(null)
  const [slot, setSlot] = useState(() => Math.max(0, waarde.findIndex((x) => !x)))
  const vak = useRef(null)
  // Every sender is somebody else, so a face that is moved leaves its old place.
  const kies = (id) => {
    const nieuw = slots.map((_, i) => waarde[i] || null)
    const was = nieuw.indexOf(id)
    if (was === slot) nieuw[slot] = null
    else {
      if (was >= 0) nieuw[was] = null
      nieuw[slot] = id
      const leeg = nieuw.findIndex((x) => !x)
      if (leeg >= 0) setSlot(leeg)
    }
    zet(nieuw.some(Boolean) ? schrijf('wie', nieuw) : '')
  }
  // The first message of the sender it is about comes into view.
  const eerste = useRef(true)
  useEffect(() => {
    if (eerste.current) {
      eerste.current = false
      return
    }
    const bel = vak.current?.querySelector(`[data-slot="${slot}"]`)
    if (!bel) return
    const r = bel.getBoundingClientRect()
    const w = vak.current.getBoundingClientRect()
    if (r.top < w.top || r.bottom > w.bottom) vak.current.scrollTo({ top: vak.current.scrollTop + r.top - w.top - 24, behavior: 'smooth' })
  }, [slot])
  const berichten = chat?.b || slots.map((_, i) => [i, null, '', 0])
  return (
    <div className="gesprek">
      <div className="g-chat" ref={vak}>
        {berichten.map(([n, tekst, tijd, foto], i) => {
          const begin = i === 0 || berichten[i - 1][0] !== n
          return (
            <button key={i} type="button" tabIndex={begin ? 0 : -1} data-slot={n} className={`g-rij ${begin ? 'begin' : ''} ${n === slot ? 'nu' : ''}`} aria-label={`${KLEURNAAM[slots[n]]}${waarde[n] ? `, ${naamVan(waarde[n])}` : ''}: ${tekst ?? ''}`} onClick={() => setSlot(n)}>
              {begin ? <Wie id={waarde[n]} kleur={slots[n]} /> : <i />}
              <span className={`g-bel slot-${slots[n]}`}>
                {begin && <b>{waarde[n] ? naamVan(waarde[n]) : 'Wie is dit?'}</b>}
                {foto ? <em>📷 Foto, kijk op de tv</em> : null}
                {tekst == null ? <em>De berichten staan op de tv</em> : tekst.split('||').map((deel, k) => (k % 2 ? <s key={k}>xoxox</s> : deel))}
                {tijd && <time>{tijd}</time>}
              </span>
            </button>
          )
        })}
      </div>
      <div className="g-dok">
        <div className="g-slots">
          {slots.map((kleur, i) => (
            <button key={kleur} type="button" className={`slot-${kleur} ${i === slot ? 'nu' : ''}`} aria-pressed={i === slot} onClick={() => setSlot(i)}>
              <Wie id={waarde[i]} kleur={kleur} />
              <span>{waarde[i] ? naamVan(waarde[i]) : KLEURNAAM[kleur]}</span>
            </button>
          ))}
        </div>
        <div className={`raster g-gez ${stijl.kaal ? 'kaal' : ''}`} style={{ '--per': Math.ceil(kan.length / (kan.length > 5 ? 2 : 1)) }}>
          {kan.map((id) => {
            const naam = naamVan(id)
            const op = waarde.indexOf(id)
            return (
              <button key={id} type="button" aria-label={naam} aria-pressed={op === slot} className={op < 0 ? '' : `op slot-${slots[op]}`} onClick={() => kies(id)}>
                {!stijl.kaal && <img alt="" src={stijl.beeld[id]} />}
                <span>{naam}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
