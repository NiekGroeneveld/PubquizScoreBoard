import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { SPELERS } from './spelers'

const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches

function Getal({ waarde }) {
  const [nu, setNu] = useState(waarde)
  const vorige = useRef(waarde)
  useEffect(() => {
    const van = vorige.current
    vorige.current = waarde
    if (van === waarde || rustig) {
      setNu(waarde)
      return
    }
    const begin = performance.now()
    let frame
    const tel = (t) => {
      const f = Math.min(1, Math.max(0, (t - begin) / 1300))
      setNu(Math.round(van + (waarde - van) * (1 - (1 - f) ** 3)))
      if (f < 1) frame = requestAnimationFrame(tel)
    }
    frame = requestAnimationFrame(tel)
    return () => cancelAnimationFrame(frame)
  }, [waarde])
  return nu
}

// Drawn once: redrawing the SVG on every score would restart its animations.
const Html = memo(function Html({ html, className }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />
})

const sleutel = (gameId) => `boysquiz:${gameId}:getoond`
function laatstGetoond(gameId) {
  try {
    return JSON.parse(localStorage.getItem(sleutel(gameId)))
  } catch {
    return null
  }
}

export default function Scherm({ gameId, data, stijl, naam, offline }) {
  const kerst = naam !== 'vuurwerknacht'
  const [schaal, setSchaal] = useState(1)
  // Opens with the score it showed last, then moves to the current one, so
  // the room sees what changed since the previous round.
  const [getoond, setGetoond] = useState(() => laatstGetoond(gameId) || data.scores)
  const [winst, setWinst] = useState({})
  const [klaar, setKlaar] = useState(rustig)
  const podium = useRef(null)
  const vuur = useRef(null)

  useLayoutEffect(() => {
    const maat = () => setSchaal(Math.min(innerWidth / 1920, innerHeight / 1080))
    maat()
    addEventListener('resize', maat)
    return () => removeEventListener('resize', maat)
  }, [])

  useEffect(() => {
    const achter = stijl.Vuur(podium.current, 'achter')
    vuur.current = stijl.Vuur(podium.current)
    if (!rustig) achter.sfeer = stijl.sfeer
    const t = setTimeout(() => setKlaar(true), 3000)
    return () => {
      clearTimeout(t)
      podium.current?.querySelectorAll('canvas').forEach((c) => c.remove())
    }
  }, [stijl])

  // Keeps a laptop awake while the score is on the TV.
  useEffect(() => {
    let slot
    const vraag = () => {
      if (document.visibilityState !== 'visible') return
      navigator.wakeLock?.request('screen').then((s) => (slot = s), () => {})
    }
    vraag()
    document.addEventListener('visibilitychange', vraag)
    return () => {
      document.removeEventListener('visibilitychange', vraag)
      slot?.release()
    }
  }, [])

  const spelers = useMemo(() => SPELERS.filter((s) => !data.nietMee[s.id]), [data.nietMee])
  const plek = useMemo(() => {
    const stap = Math.min(260, 1600 / Math.max(1, spelers.length - 1))
    const links = 960 - (stap * (spelers.length - 1)) / 2
    return spelers.map((_, i) => links + i * stap)
  }, [spelers])

  const waarden = spelers.map((s) => getoond[s.id] || 0)
  const min = Math.min(...waarden)
  const max = Math.max(...waarden)
  const y = (score) => stijl.hoogte(max === min ? 0.5 : (score - min) / (max - min))

  const nieuw = JSON.stringify(data.scores)
  useEffect(() => {
    if (!klaar) return
    const t = setTimeout(() => {
      const scores = JSON.parse(nieuw)
      const verschil = {}
      for (const s of SPELERS) {
        const d = (scores[s.id] || 0) - (getoond[s.id] || 0)
        if (d) verschil[s.id] = d
      }
      try {
        localStorage.setItem(sleutel(gameId), nieuw)
      } catch {
        // Only costs the animation after a reload.
      }
      if (!Object.keys(verschil).length) return
      setGetoond(scores)
      setWinst({ ...verschil, beurt: Date.now() })
    }, 350)
    return () => clearTimeout(t)
  }, [klaar, nieuw, gameId, getoond])

  useEffect(() => {
    if (!winst.beurt || rustig) return
    const t = setTimeout(() => {
      spelers.forEach((s, i) => {
        if (!(winst[s.id] > 0)) return
        const hoog = y(getoond[s.id] || 0) + 90
        vuur.current.knal(plek[i], hoog, s.licht, 80, 4.2)
        if (kerst) vuur.current.knal(plek[i], hoog, '#F2C14E', 50, 3.4)
      })
    }, 1100)
    return () => clearTimeout(t)
    // Only when points came in, not when the layout changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winst])

  return (
    <div className={`quiz ${kerst ? 'kerstnacht' : 'vuurwerknacht'}`}>
      <div className="podium" ref={podium} style={{ transform: `translate(-50%,-50%) scale(${schaal})` }}>
        <div className="decor" style={{ backgroundImage: `url(${stijl.decor})` }} />
        <div className="laag" />
        <h1 className="titel stand">Tussenstand</h1>
        {spelers.map((s, i) => {
          const score = getoond[s.id] || 0
          const getal = <Getal waarde={score} />
          const plus = winst[s.id] && (
            <span key={winst.beurt} className="plus">
              {winst[s.id] > 0 ? '+' : '−'}
              {Math.abs(winst[s.id])}
            </span>
          )
          return (
            <div key={s.id}>
              <div
                className={`kolom ${max > min && score === max ? 'eerste' : ''}`}
                data-speler={s.id}
                style={{ left: plek[i], '--y': `${y(score)}px`, '--i': i, '--pk': s.licht }}
              >
                {kerst ? (
                  <i className="draad" />
                ) : (
                  <>
                    <i className="spoor" />
                    <img className="raket" src={stijl.beeld.vuurpijl} alt="" />
                  </>
                )}
                <Html html={stijl.kop(s.id, kerst ? 178 : 166)} />
                {kerst ? (
                  <div className="bij">
                    <Html html={stijl.naamIn(s.id, 196, 92)} />
                    <b>{getal}</b>
                  </div>
                ) : (
                  <b className="sc">{getal}</b>
                )}
                {plus}
              </div>
              {!kerst && (
                <div className="grond" style={{ left: plek[i] }}>
                  <Html html={stijl.naamIn(s.id, 190, 96)} />
                </div>
              )}
            </div>
          )
        })}
        {offline && <p className="los">Geen internet. Voer punten in op deze computer.</p>}
      </div>
    </div>
  )
}
