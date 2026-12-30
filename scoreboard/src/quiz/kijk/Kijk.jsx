// ?kijk: look through a whole quiz alone, like a slideshow.
//
//   ?kijk=quiz:<name>        a quiz that is on this computer
//   ?kijk=voorbeeld:<style>  an example
//   ?kijk#quiz=<key>         a locked quiz from the site: a link for somebody else
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Laden } from '../Maker'
import { useWakker } from '../podium'
import { VOORBEELDEN } from '../quizzen'
import { zetSpelers } from '../spelers'
import { metGasten, STIJLEN, stijlVoor } from '../stijlen'
import { naamVan, Thema } from '../spel/Beeld'
import { maakQuiz, vraagVan } from '../spel/loop'
import { bestandenVan, useStatus } from '../spel/media'
import { bekijkOnline } from '../spel/online'
import { sjablonen } from '../spel/pakket'
import { volledig } from '../spel/Schermen'
import { useBeelden } from '../spel/Spel'
import Tv from '../spel/Tv'
import { beeldVan, maakStappen } from './stappen'
import '../spel/spel.css'
import '../spel/tv.css'
import '../spel/nieuw.css'
import '../spel/sjabloon.css'
import '../spel/kaal.css'
import './kijk.css'

const params = new URLSearchParams(window.location.search)
const wat = params.get('kijk') || ''
// The key leaves the address, so it is not in a screenshot. This tab keeps it,
// for a reload.
function leesSleutel() {
  const uitLink = new URLSearchParams(window.location.hash.slice(1)).get('quiz')
  if (uitLink) {
    sessionStorage.setItem('boysquiz:kijksleutel', uitLink)
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
  }
  return wat ? null : uitLink || sessionStorage.getItem('boysquiz:kijksleutel')
}
// Every page loads this file, and on the start page the key is for Sjablonen.jsx.
const sleutel = params.has('kijk') ? leesSleutel() : null
const hier = () => (wat.startsWith('quiz:') ? sjablonen().find((s) => s.naam === wat.slice(5)) : wat.startsWith('voorbeeld:') && Object.hasOwn(VOORBEELDEN, wat.slice(10)) ? VOORBEELDEN[wat.slice(10)] : null) || null

// After a reload it opens where it was.
const PLEK = `boysquiz:kijk:${wat}${sleutel?.slice(0, 8) || ''}`
const leesPlek = () => Number(sessionStorage.getItem(PLEK)) || 0

function Show({ inhoud, laadt }) {
  const [stijl, thema, quiz, stappen] = useMemo(() => {
    zetSpelers(inhoud.spelers)
    const st = stijlVoor(STIJLEN[inhoud.thema]?.quiz ? inhoud.thema : 'kerstnacht', inhoud.iconen === false)
    metGasten(st, inhoud.gasten)
    const q = maakQuiz(inhoud, naamVan)
    return [st, { stijl: st }, q, maakStappen(q)]
  }, [inhoud])
  const [n, setN] = useState(() => Math.min(leesPlek(), stappen.length - 1))
  const klaar = useBeelden(stijl)
  useWakker()
  useEffect(() => {
    document.title = quiz.titel
  }, [quiz])
  useEffect(() => sessionStorage.setItem(PLEK, n), [n])

  const ga = useCallback((d) => setN((x) => Math.max(0, Math.min(stappen.length - 1, x + d))), [stappen])
  const scherm = () => (document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : volledig())
  const [stil, setStil] = useState(false)
  useEffect(() => {
    const toets = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('select')) return
      if ([' ', 'Enter'].includes(e.key) && e.target.closest?.('button, a')) return
      const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, Enter: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]
      if (d) ga(d)
      else if (e.key.toLowerCase() === 'f') scherm()
      else return
      e.preventDefault()
    }
    let t
    // On a full screen the bar goes away when nobody moves.
    const wakker = () => {
      setStil(false)
      clearTimeout(t)
      t = setTimeout(() => setStil(true), 2500)
    }
    wakker()
    window.addEventListener('keydown', toets)
    window.addEventListener('pointermove', wakker)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', toets)
      window.removeEventListener('pointermove', wakker)
    }
  }, [ga])

  const stap = stappen[n]
  const [open, setOpen] = useState({ stap: null, onth: 0 })
  const onth = open.stap === stap ? open.onth : stap.regie?.onth
  useEffect(() => {
    if (!klaar || !stap.tot || onth >= stap.tot) return
    const t = setTimeout(() => setOpen({ stap, onth: onth + 1 }), stap.tempo)
    return () => clearTimeout(t)
  }, [klaar, stap, onth])
  const b = useMemo(() => (stap.eind ? null : beeldVan(quiz, stap, onth)), [quiz, stap, onth])
  const vraag = b && vraagVan(quiz, b.st)
  const bestanden = useStatus(useMemo(() => (vraag ? bestandenVan(vraag) : []), [vraag]))
  const mist = Object.values(bestanden).includes('weg')
  const deel = !b ? 'eind' : (stap.r ?? '')

  return (
    <Thema.Provider value={thema}>
      <main className={`kijk ${stil ? 'stil' : ''}`}>
        <div className="kijk-beeld" onClick={(e) => b && ga(e.clientX < window.innerWidth * 0.3 ? -1 : 1)}>
          {!klaar ? <Laden /> : b ? <Tv b={b} joinUrl="" /> : (
            <div className="kijk-eind">
              <h1>Dat was de quiz</h1>
              <button type="button" className="hoofd" onClick={() => setN(0)}>Bekijk opnieuw</button>
              {!sleutel && <a href="./">Naar het begin</a>}
            </div>
          )}
        </div>
        <nav className="kijk-balk" aria-label="Door de quiz">
          <i style={{ width: `${(100 * n) / (stappen.length - 1)}%` }} />
          <button type="button" disabled={!n} onClick={() => ga(-1)}>Terug</button>
          <select aria-label="Ga naar een ronde" value={deel} onChange={(e) => {
            const doel = e.target.value
            setN(doel === 'eind' ? stappen.length - 1 : doel === '' ? 0 : stappen.findIndex((s) => String(s.r) === doel))
            e.target.blur()
          }}>
            <option value="">Begin</option>
            {quiz.rondes.map((r, i) => <option key={i} value={i}>{r.nummer}. {r.naam}</option>)}
            <option value="eind">Einde</option>
          </select>
          <span role="status">{mist ? (laadt ? 'Dit beeld wordt nog geladen' : 'Een foto of filmpje staat niet op deze computer') : b?.teller ? `${b.teller.n} van ${b.teller.van}` : ''}</span>
          {document.fullscreenEnabled && <button type="button" className="kijk-vol" onClick={scherm}>Volledig scherm</button>}
          <button type="button" className="hoofd" disabled={!b} onClick={() => ga(1)}>Verder</button>
        </nav>
      </main>
    </Thema.Provider>
  )
}

export default function Kijk() {
  const [inhoud, setInhoud] = useState(hier)
  const [laadt, setLaadt] = useState(Boolean(sleutel))
  const [fout, setFout] = useState('')
  const [stap, setStap] = useState('')
  const begonnen = useRef(false)
  useEffect(() => {
    // Another link pasted in this tab changes only the part after the #.
    const anders = () => window.location.reload()
    window.addEventListener('hashchange', anders)
    if (sleutel && !begonnen.current) {
      begonnen.current = true
      bekijkOnline(sleutel, setInhoud, setStap).catch((err) => setFout(err.name === 'QuotaExceededError' ? 'Er is te weinig ruimte in deze browser.' : err.message)).finally(() => setLaadt(false))
    }
    return () => window.removeEventListener('hashchange', anders)
  }, [])
  if (inhoud) return <Show inhoud={inhoud} laadt={laadt} />
  if (laadt) return <main className="start"><Laden /><h1>De quiz ophalen</h1><p role="status">{stap}</p></main>
  return (
    <main className="start">
      <h1>Deze quiz gaat niet open</h1>
      <p>{fout || 'Hij staat niet op deze computer.'}</p>
      {sleutel ? <button type="button" className="knop" onClick={() => window.location.reload()}>Probeer opnieuw</button> : <a className="knop" href="./">Naar het begin</a>}
    </main>
  )
}
