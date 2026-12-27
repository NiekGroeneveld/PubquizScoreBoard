import { useEffect, useRef, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { openQuiz, maakQuiz, laatsteQuiz } from './opslag'
import { STIJLEN } from './stijlen'
import { laadLetters } from './stijl'
import Scherm from './Scherm'
import Invoer from './Invoer'
import Spel from './spel/Spel'
import { leesGeheim } from './spel/inhoud'
import './letters.css'
import './quiz.css'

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
  const laatste = laatsteQuiz()
  return (
    <main className="start">
      <h1>The Boys Quiz</h1>
      {laatste && (
        <a className="knop" href={`?game=${laatste}${leesGeheim(laatste) ? '&mode=regie' : ''}`}>
          Verder met de laatste quiz
        </a>
      )}
      {Object.entries(STIJLEN).map(([style, s]) => (
        <button
          key={style}
          className="knop licht"
          onClick={() => window.location.assign(`?game=${maakQuiz({ style })}${s.quiz ? '&mode=regie' : ''}`)}
        >
          Nieuwe quiz: {s.label}
        </button>
      ))}
      <a href="../">Naar het gewone scorebord</a>
    </main>
  )
}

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
      if (e.key.toLowerCase() === 'p' && e.target.tagName !== 'INPUT') setPaneel((p) => !p)
    }
    window.addEventListener('keydown', toets)
    return () => window.removeEventListener('keydown', toets)
  }, [])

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
      <main className="start">
        <h1>Stand ophalen</h1>
        {data?.fout && <p>{data.fout}</p>}
        {traag && !data?.fout && <p>Geen verbinding. Zodra er internet is, komt de stand vanzelf.</p>}
      </main>
    )
  }

  const stijl = STIJLEN[data.stijl] || STIJLEN.kerstnacht
  const offline = traag && !data.verbonden
  if (SPEL.includes(mode) && stijl.quiz) {
    return <Spel gameId={gameId} data={data} stijl={stijl} spel={quiz} offline={offline} mode={mode} />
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
  ReactDOM.createRoot(document.getElementById('root')).render(gameId ? <Quiz /> : <Start />)
})
