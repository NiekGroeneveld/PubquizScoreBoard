import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { SPELERS } from './spelers'
import { rustig, useSchaal, useVuur, useWakker } from './podium'
import { afzenders, laadVragen, leesVragen } from './vragen'
import Scherm from './Scherm'

// The quiz as slides. The position is one slide plus the number of gifts that
// are open on it, so back, forward and reload always give a complete slide.

const PAPIER = ['rood', 'groen', 'ivoor']
const licht = Object.fromEntries(SPELERS.map((s) => [s.id, s.licht]))
const naamVan = Object.fromEntries(SPELERS.map((s) => [s.id, s.naam]))
const GEEN_SCORES = {}

// True `ms` after `aan` turns true, and at once when the slide opens that way.
function useNa(aan, ms) {
  const [na, setNa] = useState(aan)
  useEffect(() => {
    if (!aan || rustig) {
      setNa(aan)
      return
    }
    const t = setTimeout(() => setNa(true), ms)
    return () => clearTimeout(t)
  }, [aan, ms])
  return aan && na
}

function Naam({ stijl, id, breed, hoog }) {
  const html = useMemo(() => stijl.naamIn(id, breed, hoog), [stijl, id, breed, hoog])
  return <div dangerouslySetInnerHTML={{ __html: html }} />
}

function Podium({ stijl, decor, sfeer, vuurRef, className = '', children }) {
  const podium = useRef(null)
  const schaal = useSchaal()
  const vuur = useVuur(podium, stijl, sfeer)
  useEffect(() => {
    if (vuurRef) vuurRef.current = vuur.current
  })
  return (
    <div className="quiz kerstnacht">
      <div className={`podium ${className}`} ref={podium} style={schaal}>
        <div className="decor" style={{ backgroundImage: `url(${decor})` }} />
        {children}
      </div>
    </div>
  )
}

function Omslag({ stijl, spelers }) {
  const stap = Math.min(300, 1656 / Math.max(1, spelers.length - 1))
  const plek = (i) => 960 + (i - (spelers.length - 1) / 2) * stap
  return (
    <Podium stijl={stijl} decor={stijl.decor} sfeer={stijl.goud} className="s-omslag">
      <h1 className="titel groot">The Boys Quiz</h1>
      <p className="onder">{stijl.editie}</p>
      {spelers.map((s, i) => (
        <div key={s.id} className="lid" style={{ left: plek(i) - 240, top: i % 2 ? 512 : 604, zIndex: i % 2 ? 1 : 2, '--i': i }}>
          <img className="speler" src={stijl.beeld[s.id]} alt={s.naam} width="480" height="480" />
        </div>
      ))}
      <div className="vloer" />
      {spelers.map((s, i) => (
        <div key={s.id} className="lidnaam" style={{ left: plek(i), '--i': i }}>
          <Naam stijl={stijl} id={s.id} breed={200} hoog={116} />
        </div>
      ))}
    </Podium>
  )
}

function Spelers({ stijl, spelers }) {
  const vuur = useRef(null)
  useEffect(() => {
    if (rustig) return
    const klokken = spelers.map((s, i) =>
      setTimeout(() => vuur.current?.knal(210 + (i % 3) * 610, 150 + Math.floor(i / 3) * 346, s.licht, 70, 4), 800 + i * 420)
    )
    return () => klokken.forEach(clearTimeout)
  }, [spelers])
  return (
    <Podium stijl={stijl} decor={stijl.decor} sfeer={stijl.goud} vuurRef={vuur} className="s-spelers">
      {spelers.map((s, i) => (
        <div key={s.id} className="kaart" style={{ left: 60 + (i % 3) * 610, top: 36 + Math.floor(i / 3) * 346, '--i': i }}>
          <img className="speler" src={stijl.beeld[s.id]} alt={s.naam} width="300" height="300" />
          <Naam stijl={stijl} id={s.id} breed={350} hoog={190} />
        </div>
      ))}
    </Podium>
  )
}

function Ronde({ stijl, ronde, nummer }) {
  return (
    <Podium stijl={stijl} decor={stijl.quiz.dorp} sfeer={stijl.sneeuw}>
      <div className="laag links" />
      <div className="rek">
        <img src={stijl.quiz['ronde-1']} alt="" />
      </div>
      <div className="rt">
        <p className="nr">Ronde {nummer}</p>
        <h1 className="titel ronde">{ronde.titel}</h1>
        <p className="uitleg">{ronde.uitleg}</p>
        <p className="uitleg">{ronde.punten} punten per goede naam.</p>
      </div>
    </Podium>
  )
}

function Cadeau({ stijl, id, papier, x, y, maat, open, vuur }) {
  const uit = useNa(open, 620)
  const eerder = useRef(uit)
  useEffect(() => {
    if (uit && !eerder.current && !rustig) {
      const groot = maat > 700
      const hoogte = y - maat * 0.525
      vuur.current?.knal(x, hoogte, '#F2C14E', groot ? 260 : 130, groot ? 8.5 : 5.5)
      vuur.current?.knal(x, hoogte, licht[id], 60, 4)
    }
    eerder.current = uit
  }, [uit, id, x, y, maat, vuur])
  const deel = (soort) => stijl.quiz[`cadeau-${papier}-${soort}`]
  return (
    <div
      className={`ver ver-${papier} ${uit ? 'uit' : open ? 'schud' : ''}`}
      style={{ left: x - maat / 2, top: y - maat * 0.865, width: maat, height: maat, '--s': `${maat}px` }}
    >
      <div className="stralen" />
      <img className="open" src={deel('open')} alt="" />
      <div className="raam">
        <img className="speler rijst" src={stijl.beeld[id]} alt={uit ? naamVan[id] : ''} style={{ width: maat * 0.7, height: maat * 0.7 }} />
      </div>
      <img className="open voor" src={deel('open')} alt="" />
      <img className="dicht" src={deel('dicht')} alt="Cadeau" />
      <img className="deksel" src={deel('deksel')} alt="" />
      <b className="vraagteken">?</b>
      <div className="bordje">
        <Naam stijl={stijl} id={id} breed={maat * 0.6} hoog={maat * 0.25} />
      </div>
    </div>
  )
}

function Bel({ stijl, wie, papier, rechts, i, bekend, naam, children }) {
  const zichtbaar = useNa(bekend, 1300)
  return (
    <div className={`bel bel-${papier} ${rechts ? 'b' : ''} ${zichtbaar ? 'bekend' : ''}`} style={{ '--i': i }}>
      {naam && (
        <div className="wie">
          <Naam stijl={stijl} id={wie} breed={300} hoog={92} />
        </div>
      )}
      {children}
    </div>
  )
}

// Where the gifts stand, by number of senders.
const PLEKKEN = {
  1: { maat: 880, y: 1052, x: [1010] },
  2: { maat: 570, y: 985, x: [1275, 1668] },
  3: { maat: 430, y: 985, x: [1160, 1450, 1740] },
}

function Vraag({ stijl, ronde, vraag, nummer, stap, voorbeeld }) {
  const vuur = useRef(null)
  const chat = useRef(null)
  const wie = afzenders(vraag)
  const plek = PLEKKEN[wie.length]
  const alleen = wie.length === 1
  const klaar = useNa(alleen && stap > 0, 2300)

  // Long conversations get smaller letters until they fit on the screen.
  useLayoutEffect(() => {
    const el = chat.current
    let maat = alleen ? 46 : 50
    const passend = () => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth
    el.style.setProperty('--letter', `${maat}px`)
    while (maat > 22 && !passend()) el.style.setProperty('--letter', `${--maat}px`)
  }, [vraag, alleen])

  return (
    <Podium
      stijl={stijl}
      decor={alleen ? stijl.quiz.dorp : stijl.quiz.takken}
      sfeer={stijl.sneeuw}
      vuurRef={vuur}
      className={`${alleen ? 's-alleen' : 's-vraag'} ${klaar ? 'klaar' : ''}`}
    >
      {alleen && <img className="boom l" src={stijl.quiz.boom} alt="" />}
      {alleen && <img className="boom r" src={stijl.quiz.boom} alt="" />}
      <div className={`laag ${alleen ? 'midden' : 'links'}`} />
      <div className="vraagkop">
        <span className="nr">Vraag {nummer}</span>
        <span>{ronde.titel}</span>
        {voorbeeld && <span className="voorbeeld">Voorbeeld</span>}
      </div>
      <div className="chat" ref={chat}>
        {vraag.berichten.map(([id, tekst], i) => {
          const n = wie.indexOf(id)
          return (
            <Bel key={i} stijl={stijl} wie={id} papier={PAPIER[n]} rechts={n % 2 === 1} i={i} bekend={stap > n} naam={!alleen}>
              {tekst}
            </Bel>
          )
        })}
      </div>
      {wie.map((id, n) => (
        <Cadeau key={id} stijl={stijl} id={id} papier={PAPIER[n]} x={plek.x[n]} y={plek.y} maat={plek.maat} open={stap > n} vuur={vuur} />
      ))}
      {alleen && (
        <div className="punten">
          <b>+{ronde.punten}</b>
          punten
        </div>
      )}
    </Podium>
  )
}

function maakDias(inhoud) {
  const dias = [
    { soort: 'omslag', stappen: 0 },
    { soort: 'spelers', stappen: 0 },
  ]
  inhoud.rondes.forEach((ronde, r) => {
    dias.push({ soort: 'ronde', stappen: 0, ronde, nummer: r + 1 })
    ronde.vragen.forEach((vraag, v) =>
      dias.push({ soort: 'vraag', stappen: afzenders(vraag).length, ronde, vraag, nummer: v + 1 })
    )
    dias.push({ soort: 'stand', stappen: 0 })
  })
  return dias
}

// The address keeps the position (#5.1), so a reload continues where it was.
function leesPlek(dias) {
  const [d, s] = window.location.hash.slice(1).split('.').map(Number)
  const dia = Math.min(Math.max((d || 1) - 1, 0), dias.length - 1)
  return { dia, stap: Math.min(Math.max(s || 0, 0), dias[dia].stappen) }
}

// Every picture is in memory before the first slide, so a slide never opens
// half empty when the wifi is slow or gone.
const geladen = []
function useBeelden(stijl) {
  const [klaar, setKlaar] = useState(false)
  useEffect(() => {
    let weg = false
    const alles = [...Object.values(stijl.beeld), ...Object.values(stijl.quiz)].map((src) => {
      const img = new Image()
      img.src = src
      geladen.push(img)
      return img.decode().catch(() => {})
    })
    Promise.race([Promise.all(alles), new Promise((r) => setTimeout(r, 10000))]).then(() => !weg && setKlaar(true))
    return () => {
      weg = true
    }
  }, [stijl])
  return klaar
}

export default function Diashow({ gameId, data, stijl, offline, onPunten }) {
  const [inhoud, setInhoud] = useState(leesVragen)
  const dias = useMemo(() => maakDias(inhoud), [inhoud])
  const [plek, setPlek] = useState(() => leesPlek(dias))
  const [stand, setStand] = useState(false) // score in between, with S
  const [doek, setDoek] = useState('')
  const [muis, setMuis] = useState(false)
  const [melding, setMelding] = useState('')
  const klaar = useBeelden(stijl)
  const bezig = useRef(false)
  const klok = useRef(0)
  const laatste = useRef(0)
  const bestand = useRef(null)
  useWakker()

  const spelers = useMemo(() => SPELERS.filter((s) => !data.nietMee[s.id]), [data.nietMee])

  useEffect(() => {
    window.history.replaceState(null, '', `#${plek.dia + 1}${plek.stap ? `.${plek.stap}` : ''}`)
  }, [plek])
  useEffect(() => () => clearTimeout(klok.current), [])

  // The curtain closes, the slide changes behind it, the curtain opens.
  const achterDoek = useCallback((wissel) => {
    if (rustig) {
      wissel()
      return
    }
    bezig.current = true
    setDoek('dicht')
    klok.current = setTimeout(() => {
      wissel()
      setDoek('open')
      bezig.current = false
      klok.current = setTimeout(() => setDoek(''), 900)
    }, 560)
  }, [])

  const ga = useCallback(
    (richting) => {
      const nu = performance.now()
      // One press of a remote or a nervous click sometimes arrives twice.
      if (bezig.current || nu - laatste.current < 300) return
      laatste.current = nu
      clearTimeout(klok.current)
      setDoek('')
      if (stand) {
        achterDoek(() => setStand(false))
        return
      }
      const { dia, stap } = plek
      if (richting > 0 ? stap < dias[dia].stappen : stap > 0) {
        setPlek({ dia, stap: stap + richting })
        return
      }
      const doel = dia + richting
      if (!dias[doel]) return
      const nieuw = { dia: doel, stap: richting > 0 ? 0 : dias[doel].stappen }
      if (dias[dia].soort === 'vraag' && dias[doel].soort === 'vraag') setPlek(nieuw)
      else achterDoek(() => setPlek(nieuw))
    },
    [achterDoek, dias, plek, stand]
  )

  const toonStand = useCallback(() => {
    if (bezig.current || (!stand && dias[plek.dia].soort === 'stand')) return
    clearTimeout(klok.current)
    achterDoek(() => setStand(!stand))
  }, [achterDoek, dias, plek, stand])

  const volledig = useCallback(() => {
    const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
    p?.catch(() => {})
  }, [])

  useEffect(() => {
    const toets = (e) => {
      if (e.target.tagName === 'INPUT' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const knop = e.target.closest?.('button, a, summary')
      if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) || (!knop && [' ', 'Enter'].includes(e.key))) ga(1)
      else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) ga(-1)
      else if (e.key.toLowerCase() === 's') toonStand()
      else if (e.key.toLowerCase() === 'f') volledig()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', toets)
    return () => window.removeEventListener('keydown', toets)
  }, [ga, toonStand, volledig])

  // Mouse and buttons are only there while the mouse moves.
  useEffect(() => {
    let t
    const beweeg = (e) => {
      if (!e.movementX && !e.movementY) return
      setMuis(true)
      clearTimeout(t)
      t = setTimeout(() => setMuis(false), 2500)
    }
    window.addEventListener('mousemove', beweeg)
    return () => {
      clearTimeout(t)
      window.removeEventListener('mousemove', beweeg)
    }
  }, [])

  useEffect(() => {
    if (!melding) return
    const t = setTimeout(() => setMelding(''), 7000)
    return () => clearTimeout(t)
  }, [melding])

  const kiesBestand = async (e) => {
    const gekozen = e.target.files[0]
    e.target.value = ''
    if (!gekozen) return
    try {
      const nieuw = laadVragen(await gekozen.text())
      setInhoud(nieuw)
      setStand(false)
      setPlek({ dia: 0, stap: 0 })
      const aantal = nieuw.rondes.reduce((n, r) => n + r.vragen.length, 0)
      setMelding(`${aantal} ${aantal === 1 ? 'vraag' : 'vragen'} geladen`)
    } catch (err) {
      setMelding(`Laden lukte niet: ${err.message}`)
    }
  }

  // A button that keeps the focus would react to the next press of the space bar.
  const knop = (doe) => (e) => {
    e.currentTarget.blur()
    doe()
  }

  if (!klaar) {
    return (
      <div className="quiz kerstnacht laden">
        <p>De cadeaus worden ingepakt</p>
      </div>
    )
  }

  const dia = dias[plek.dia]
  const eigen = { stijl, spelers }
  return (
    <div className={`diashow ${muis ? '' : 'stil'}`}>
      <div className="klikvlak" onClick={() => ga(1)}>
        {stand || dia.soort === 'stand' ? (
          <Scherm key={stand ? 'tussendoor' : plek.dia} gameId={gameId} data={data} stijl={stijl} naam={data.stijl} offline={offline} begin={GEEN_SCORES} />
        ) : dia.soort === 'omslag' ? (
          <Omslag {...eigen} />
        ) : dia.soort === 'spelers' ? (
          <Spelers {...eigen} />
        ) : dia.soort === 'ronde' ? (
          <Ronde key={plek.dia} {...eigen} ronde={dia.ronde} nummer={dia.nummer} />
        ) : (
          <Vraag key={plek.dia} {...eigen} ronde={dia.ronde} vraag={dia.vraag} nummer={dia.nummer} stap={plek.stap} voorbeeld={inhoud.voorbeeld} />
        )}
      </div>
      {doek && (
        <div className={`doek ${doek}`} aria-hidden="true">
          <i />
          <i />
        </div>
      )}
      {melding && <p className="melding" role="status">{melding}</p>}
      <nav className="knoppen" aria-label="Quiz">
        <button onClick={knop(() => ga(-1))}>Terug</button>
        <span>{plek.dia + 1} van {dias.length}</span>
        <button onClick={knop(() => ga(1))}>Verder</button>
        <button onClick={knop(toonStand)}>Stand (S)</button>
        <button onClick={knop(onPunten)}>Punten (P)</button>
        <button onClick={knop(volledig)}>Volledig scherm (F)</button>
        <button onClick={knop(() => bestand.current.click())}>Vragen laden</button>
        <input ref={bestand} type="file" accept=".json,application/json" hidden onChange={kiesBestand} />
      </nav>
    </div>
  )
}
