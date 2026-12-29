// How the question that is being edited looks on the TV and on a phone. It
// follows along while you type.
import { useEffect, useMemo, useRef, useState } from 'react'
import { bewaarLokaal, leesLokaal } from '../opslag'
import { spelersVan } from '../spelers'
import { STIJLEN } from '../stijlen'
import { FASEN, maakProef, proefInhoud } from './proef'

const PLEK = 'boysquiz:proefbeeld'

// What the two frames read. There is one maker or start page (Begin.jsx) on a page.
const horen = new Set()
let beeld = null
let huidig = null
export const zetHuidig = (h) => {
  huidig = h
}
export const roep = (nieuw) => {
  beeld = { ...beeld, ...nieuw }
  horen.forEach((f) => f())
}

window.boysProef = {
  lees: () => beeld,
  luister: (f) => {
    horen.add(f)
    return () => horen.delete(f)
  },
  wijzig: (w) => huidig?.proef.wijzig(w),
}

// A frame as large as a real screen, made to fit.
export function Scherm({ mode, titel, breed }) {
  const vak = useRef(null)
  const [schaal, setSchaal] = useState(0)
  useEffect(() => {
    const el = vak.current
    const kijker = new ResizeObserver(() => setSchaal(el.clientWidth / breed))
    kijker.observe(el)
    return () => kijker.disconnect()
  }, [breed])
  return <div ref={vak} className="bw-kader"><iframe title={titel} src={`?proef=${mode}`} style={{ transform: `scale(${schaal})` }} allow="autoplay" /></div>
}

// Not at every key: this waits until the typing stops for a moment.
function useRustig(x, ms) {
  const [nu, setNu] = useState(x)
  useEffect(() => {
    const t = setTimeout(() => setNu(x), ms)
    return () => clearTimeout(t)
  }, [x, ms])
  return nu
}

function Beeld({ q: vers, doel: versDoel, zetThema, onDicht }) {
  const doelTekst = JSON.stringify(versDoel)
  const { q, doelTekst: plek } = useRustig(useMemo(() => ({ q: vers, doelTekst }), [vers, doelTekst]), 300)
  const [ander, setAnder] = useState(null)
  const eigen = STIJLEN[q.thema]?.quiz ? q.thema : 'kerstnacht'
  const thema = ander || eigen
  const [gekozen, setGekozen] = useState(null)
  const [fout, setFout] = useState('')
  const [, teken] = useState(0)

  const doel = useMemo(() => JSON.parse(plek), [plek])
  const spelers = spelersVan(q).filter((s) => s.id !== q.spelleider)
  // Whoever the question is about does something else, so somebody else is in view.
  const over = q.rondes[doel?.r]?.vragen?.[doel?.q]?.speler
  const ik = (spelers.find((s) => s.id === gekozen) || spelers.find((s) => s.id !== over) || spelers[0])?.id

  useEffect(() => {
    let nieuw = null
    const meld = () => {
      if (!nieuw || huidig?.proef !== nieuw) return
      roep({ data: nieuw.lees() })
      teken((n) => n + 1)
    }
    try {
      const wat = proefInhoud(q, doel)
      nieuw = maakProef(wat, doel, huidig?.proef.lees(), meld)
      // The same question stays at the same moment while it changes.
      if (!(huidig?.plek === plek && nieuw.naarStand(huidig.proef.stand())) && nieuw.fasen().length) nieuw.naarFase('vraag')
      huidig = { proef: nieuw, plek }
      roep({ inhoud: wat.inhoud, data: nieuw.lees() })
      setFout(wat.let)
    } catch (err) {
      setFout(`Nog niet te zien: ${err.message.replace(/^Ronde \d+(, (vraag|voorbeeld) \d+)?: /, '')}`)
    }
    teken((n) => n + 1)
  }, [q, doel, plek])
  useEffect(() => roep({ thema }), [thema])

  const proef = huidig?.proef
  const data = proef?.lees()
  // The slide shows the right answer first, then the points come.
  useEffect(() => {
    const ms = proef?.straks()
    if (ms == null) return
    const t = setTimeout(() => proef.punten(), ms)
    return () => clearTimeout(t)
  }, [proef, data])

  const fase = proef?.fase()
  return (
    <>
      <div className="bw-schermen">
        <div className="bw-tv">{beeld?.data && beeld.thema && <Scherm mode="tv" titel="De tv" breed={1280} />}</div>
        <div className="bw-gsm">{beeld?.data && beeld.thema && ik && <Scherm key={ik} mode={`speel&speler=${ik}`} titel="De telefoon" breed={390} />}</div>
        <div className="bw-stuur">
          {fout && <p className="bw-mis">{fout}.</p>}
          <div className="bw-knoppen" role="group" aria-label="Welk moment?">
            {proef?.fasen().map((f) => <button key={f} type="button" aria-pressed={f === fase} onClick={() => { proef.naarFase(f); if (f === 'film') proef.speelFilm() }}>{FASEN[f]}</button>)}
          </div>
          <div className="bw-knoppen">
            <button type="button" disabled={!proef?.kanTerug()} onClick={() => proef.terug()}>Terug</button>
            <button type="button" disabled={!proef || proef.einde()} onClick={() => proef.verder()}>Verder</button>
          </div>
          <div className="bw-knoppen" role="group" aria-label="Thema bekijken">
            {Object.entries(STIJLEN).map(([id, { label: naam }]) => <button key={id} type="button" aria-pressed={thema === id} onClick={() => setAnder(id === eigen ? null : id)}>{naam}</button>)}
            {thema !== eigen && <button type="button" onClick={() => { zetThema(thema); setAnder(null) }}>Neem dit thema</button>}
          </div>
          <label className="bw-veld bw-extra"><span>Telefoon van</span><select value={ik} onChange={(e) => setGekozen(e.target.value)}>{spelers.map((s, i) => <option key={s.id} value={s.id}>{s.naam || `Speler ${i + 1}`}</option>)}</select></label>
          <p className="bw-extra">Tik op de telefoon om zelf te antwoorden. De anderen doen vanzelf mee.</p>
          <button type="button" className="bw-dicht" onClick={onDicht}>Verberg</button>
        </div>
      </div>
    </>
  )
}

export default function Proef(props) {
  const [open, setOpen] = useState(() => leesLokaal(PLEK) !== 'dicht')
  const wissel = () => {
    bewaarLokaal(PLEK, open ? 'dicht' : null)
    setOpen(!open)
  }
  return (
    <aside className={`bw-proef ${open ? '' : 'dicht'}`} aria-label="Voorbeeld op tv en telefoon">
      {open ? <Beeld {...props} onDicht={wissel} /> : <button type="button" onClick={wissel}>Toon het voorbeeld</button>}
    </aside>
  )
}
