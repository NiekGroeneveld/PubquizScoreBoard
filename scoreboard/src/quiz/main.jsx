import { Component, useEffect, useMemo, useRef, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { openQuiz, maakQuiz } from './opslag'
import { STIJLEN, stijlVoor } from './stijlen'
import { zetSpelers } from './spelers'
import { laadLetters } from './stijl'
import Scherm from './Scherm'
import Invoer from './Invoer'
import Sjablonen from './Sjablonen'
import Spellen from './Spellen'
import Bouwer from './bouw/Bouwer'
import Proefscherm from './bouw/Proefscherm'
import Spel from './spel/Spel'
import Maker, { Laden } from './Maker'
import './letters.css'
import './quiz.css'

// ?maak                   make a quiz of your own (see bouw/)
// ?proef=tv|speel         inside the maker: how a question will look
// ?game=<id>              enter points (phone)
// ?game=<id>&mode=speel   a player joins the quiz on a phone
// ?game=<id>&mode=regie   the director runs the quiz
// ?game=<id>&mode=tv      the quiz as slides for the TV, opened from mode=regie
// ?game=<id>&mode=scherm  score screen for the TV, press P to enter points there
// ?game=<id>&mode=view    score screen, read only
const params = new URLSearchParams(window.location.search)
const gameId = params.get('game')
const mode = params.get('mode')
const SPEL = ['speel', 'regie', 'tv']

function Start() {
  return (
    <main className="start begin">
      <h1>Pubquiz</h1>
      <a className="knop hoofd" href="?maak">Maak je eigen quiz</a>
      <Spellen />
      <Sjablonen />
      {Object.entries(STIJLEN).map(([style, s]) => (
        <button
          key={style}
          className="knop licht"
          onClick={() => window.location.assign(`?game=${maakQuiz({ style })}${s.quiz ? '&mode=regie' : ''}`)}
        >
          Nieuwe quiz: {s.label}, met voorbeeldvragen
        </button>
      ))}
      <a href="../">Naar het gewone scorebord</a>
    </main>
  )
}

// If a screen breaks during the evening it opens again by itself. Everything is
// stored, so it comes back where it was.
class Vangnet extends Component {
  state = { fout: false }
  static getDerivedStateFromError() {
    return { fout: true }
  }
  componentDidCatch(err) {
    console.error(err)
    const vorige = Number(sessionStorage.getItem('boysquiz:herstart')) || 0
    if (Date.now() - vorige < 15000) return
    sessionStorage.setItem('boysquiz:herstart', Date.now())
    window.location.reload()
  }
  render() {
    if (!this.state.fout) return this.props.children
    return (
      <main className="start">
        <h1>Er ging iets mis</h1>
        <button type="button" className="knop" onClick={() => window.location.reload()}>Open opnieuw</button>
      </main>
    )
  }
}

// A player who comes back while answers are open does not wait for the sign.
const haast = (nu) => nu?.f === 'open' || nu?.vroeg || nu?.f === 'stem' || nu?.s === 'inzet'

function Quiz() {
  const [data, setData] = useState(null)
  const [traag, setTraag] = useState(false)
  const [paneel, setPaneel] = useState(false)
  const quiz = useRef(null)

  useEffect(() => {
    quiz.current = openQuiz(gameId, setData, { volgt: mode === 'tv' })
    const wacht = setTimeout(() => setTraag(true), 4000)
    return () => {
      clearTimeout(wacht)
      quiz.current.stop()
    }
  }, [])

  useEffect(() => {
    if (mode !== 'scherm') return
    const toets = (e) => {
      if (e.key.toLowerCase() === 'p' && !e.target.closest?.('input, textarea')) setPaneel((p) => !p)
    }
    window.addEventListener('keydown', toets)
    return () => window.removeEventListener('keydown', toets)
  }, [])

  // The players of this game, before anything of it is drawn.
  const lijst = JSON.stringify(data?.quiz?.spelers || null)
  const kaal = data?.quiz?.iconen === false
  const stijl = useMemo(() => {
    zetSpelers(JSON.parse(lijst))
    return stijlVoor(data?.stijl, kaal)
  }, [lijst, data?.stijl, kaal])
  const naam = data?.naam
  useEffect(() => {
    if (naam) document.title = naam
  }, [naam])

  const maker = mode === 'speel' && <Maker key="maker" haast={haast(data?.quiz?.nu)} />

  if (data?.weg) {
    return (
      <main className="start">
        <h1>Deze quiz bestaat niet meer</h1>
        <a className="knop" href="./">Naar het begin</a>
      </main>
    )
  }
  if (!data?.bekend) {
    return (
      <>
        {maker}
        <main className="start">
          {!data?.fout && <Laden />}
          <h1>{SPEL.includes(mode) ? 'De quiz ophalen' : 'Stand ophalen'}</h1>
          {data?.fout && <p>{data.fout}</p>}
          {traag && !data?.fout && <p>Geen verbinding. Zodra er internet is, komt de stand vanzelf.</p>}
        </main>
      </>
    )
  }

  const offline = traag && !data.verbonden
  if (SPEL.includes(mode) && stijl.quiz) {
    return (
      <>
        {maker}
        <Spel gameId={gameId} data={data} stijl={stijl} spel={quiz} offline={offline} mode={mode} />
      </>
    )
  }
  const invoer = <Invoer gameId={gameId} data={data} stijl={stijl} quiz={quiz} offline={offline} />
  if (mode !== 'scherm' && mode !== 'view') return invoer
  return (
    <>
      <Scherm gameId={gameId} data={data} stijl={stijl} naam={data.stijl} offline={offline} />
      {mode === 'scherm' && (
        <button className="paneelknop" onClick={() => setPaneel((p) => !p)}>
          {paneel ? 'Sluiten' : 'Punten invoeren (P)'}
        </button>
      )}
      {paneel && <aside className="paneel">{invoer}</aside>}
    </>
  )
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch((err) => {
    console.error('Offline copy is not available:', err)
  })
}

laadLetters().then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(<Vangnet>{gameId ? <Quiz /> : params.has('proef') && window.parent.boysProef ? <Proefscherm mode={params.get('proef')} /> : params.has('maak') ? <Bouwer /> : <Start />}</Vangnet>)
})
