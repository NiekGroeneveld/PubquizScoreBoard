// Sound for the evening, on the director's screen: the effects, and Spotify's
// own players. Two players, so the Christmas music goes on where it was after a
// song of a question. The players stay in view on purpose: Spotify may play
// only a preview until someone presses play inside the player itself.
import { useEffect, useRef, useState } from 'react'
import { bewaarLokaal, leesLokaal } from '../opslag'
import { useKlok } from './klok'
import { heeftFilm } from './loop'
import { klankVoor, maakWakker, moment, speel, wekMetKlik } from './geluid'
import { luister, roep } from './media'
import { Toets } from './Toets'

// Spotify's "Christmas Hits". A quiz file can name another one with "muziek".
const KERST = 'https://open.spotify.com/playlist/37i9dQZF1DX0Yxoavh5qJV'
const VOORKEUR = 'boysquiz:geluid'

let api = null
// Gives Spotify's player maker. Tries again later when there was no internet.
function laadSpotify() {
  api ??= new Promise((klaar, mis) => {
    window.onSpotifyIframeApiReady = klaar
    const script = document.createElement('script')
    script.src = 'https://open.spotify.com/embed/iframe-api/v1'
    script.async = true
    script.onerror = () => {
      script.remove()
      api = null
      mis(new Error('Spotify did not load'))
    }
    document.head.append(script)
  })
  return api
}

function Speler({ adres, aan, opnieuw, onStand, online }) {
  const vak = useRef(null)
  const speler = useRef(null)
  const [klaar, setKlaar] = useState(false)
  const [mis, setMis] = useState(false)
  const start = useRef(adres)

  useEffect(() => {
    if (!online || speler.current) return
    let weg = false
    const doel = document.createElement('div')
    vak.current.append(doel)
    laadSpotify().then(
      (maker) => {
        if (weg) return
        setMis(false)
        maker.createController(doel, { url: start.current, width: '100%', height: 80 }, (c) => {
          if (weg) return c.destroy()
          speler.current = c
          c.addListener('ready', () => setKlaar(true))
          c.addListener('playback_update', (e) => onStand(e.data))
        })
      },
      () => !weg && setMis(true)
    )
    return () => {
      weg = true
      if (!speler.current) doel.remove()
    }
  }, [online, onStand])
  useEffect(() => () => speler.current?.destroy(), [])

  // One effect for both, so a new song is loaded before it starts.
  const geladen = useRef(adres)
  const speelde = useRef(false)
  useEffect(() => {
    if (!klaar) return
    const c = speler.current
    if (geladen.current !== adres) {
      geladen.current = adres
      speelde.current = false
      c.loadEntity(adres)
    }
    if (aan) {
      if (speelde.current) c.resume()
      else c.play()
      speelde.current = true
    } else c.pause()
  }, [klaar, adres, aan])
  useEffect(() => {
    if (opnieuw) speler.current?.seek(0)
  }, [opnieuw])

  return (
    <>
      <div className="m-speler" ref={vak} />
      {mis && <p>Spotify is niet bereikbaar. <a href={adres} target="_blank" rel="noreferrer">Open in Spotify</a></p>}
    </>
  )
}

// Plays on this screen, or on the TV when this window may not make sound.
const klink = (klank) => speel(klank) || roep({ soort: 'klank', klank })

// Lets the director hear both windows, one after the other.
function Proef() {
  const [uitslag, setUitslag] = useState(null)
  useEffect(() => luister((m) => m.soort === 'proefklaar' && setUitslag((u) => u && { ...u, tv: m.gelukt })), [])
  const test = () => {
    maakWakker()
    setUitslag({ hier: null, tv: null })
    setTimeout(() => {
      const hier = speel('goed')
      setUitslag((u) => ({ ...u, hier }))
    }, 200)
    setTimeout(() => roep({ soort: 'proef' }), 1700)
    setTimeout(() => setUitslag((u) => u && { ...u, tv: u.tv ?? 'weg' }), 2800)
  }
  return (
    <>
      <button type="button" onClick={test}>Test het geluid</button>
      {uitslag && (
        <p className="m-let" role="status">
          Dit scherm: {uitslag.hier == null ? 'even wachten' : uitslag.hier ? 'speelt' : 'geblokkeerd door de browser'}.{' '}
          Tv: {uitslag.tv == null ? 'even wachten' : uitslag.tv === 'weg' ? 'niet open' : uitslag.tv ? 'speelt' : 'geblokkeerd. Filmpjes klinken nu via dit scherm. Klik één keer op het venster van de tv voor geluid daar'}.{' '}
          {uitslag.hier && uitslag.tv === true && 'Hoor je niets? Kijk bij Geluid op je Mac welke uitvoer is gekozen.'}
        </p>
      )}
    </>
  )
}

// What this computer plays. The settings page has the same switches.
export function useGeluid() {
  const [keuze, setKeuze] = useState(() => ({ effecten: true, kerst: false, ...leesLokaal(VOORKEUR) }))
  const zet = (nieuw) => {
    maakWakker()
    setKeuze({ ...keuze, ...nieuw })
    bewaarLokaal(VOORKEUR, { effecten: keuze.effecten, ...(nieuw.effecten == null ? {} : { effecten: nieuw.effecten }) })
  }
  return { keuze, zet }
}

// `open`: the window with the players and the test. They stay there when it is
// closed, only out of sight, so the music goes on.
export default function Muziek({ b, stil, geluid: { keuze, zet }, open, onOpen }) {
  const lied = b.st.s === 'vraag' && b.vraag?.spotify ? b.vraag : null
  const [stop, setStop] = useState(null)
  const liedAan = Boolean(lied) && stop !== lied.key
  const [fragment, setFragment] = useState(false)
  // The player for songs is there during the whole round, so the first song is
  // ready before its question opens. The Christmas one stays once it was used.
  const laatste = useRef(null)
  if (lied) laatste.current = lied.spotify
  const eerste = b.ronde?.vragen.find((v) => v.spotify)?.spotify
  const [kerstOoit, setKerstOoit] = useState(false)
  useEffect(() => {
    if (keuze.kerst) setKerstOoit(true)
  }, [keuze.kerst])

  // A preview lasts 30 seconds.
  const stand = useRef(({ duration, isPaused }) => {
    if (!isPaused && duration) setFragment(duration <= 31000)
  }).current

  useEffect(wekMetKlik, [])
  const [opnieuw, setOpnieuw] = useState(0)
  const liedKnop = () => setStop(liedAan ? lied.key : null)
  // The app has the whole song. "spotify:track:..." opens it right there.
  const app = lied && `spotify:${new URL(lied.spotify).pathname.split('/').filter((x) => x && !x.startsWith('intl-')).join(':')}`
  const kerstKnop = () => (b.data.stijl !== 'vuurwerknacht' || b.quiz.muziek) && zet({ kerst: !keuze.kerst })
  const effectKnop = () => zet({ effecten: !keuze.effecten })
  useEffect(() => {
    const toets = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return
      const doe = { K: lied ? liedKnop : kerstKnop, E: effectKnop }[e.key.toUpperCase()]
      doe?.()
    }
    window.addEventListener('keydown', toets)
    return () => window.removeEventListener('keydown', toets)
  })

  const vorig = useRef(null)
  const nu = moment(b)
  useEffect(() => {
    const van = vorig.current
    vorig.current = nu
    const klank = van && !stil && keuze.effecten && klankVoor(van, nu)
    if (klank) klink(klank)
  })
  const over = useKlok(b.telt ? b.regie.aftelTot : null, b.data.verschil)
  useEffect(() => {
    // Only the end is worth hearing.
    if (over && over <= 10 && keuze.effecten) klink('tik')
  }, [over, keuze.effecten])

  const { verbonden } = b.data
  // Only the Christmas edition has music of its own.
  const eigenMuziek = b.data.stijl === 'vuurwerknacht'
  const achtergrond = eigenMuziek ? 'Achtergrondmuziek' : 'Kerstmuziek'
  return (
    <section className="r-muziek" aria-label="Geluid">
      {lied ? (
        <button type="button" className={liedAan ? 'aan' : ''} onClick={liedKnop}><Toets>K</Toets>{liedAan ? 'Stop het nummer' : 'Speel het nummer'}</button>
      ) : (
        (!eigenMuziek || b.quiz.muziek) && <button type="button" className={keuze.kerst ? 'aan' : ''} onClick={kerstKnop}><Toets>K</Toets>{achtergrond} {keuze.kerst ? 'uit' : 'aan'}</button>
      )}
      <button type="button" onClick={effectKnop}><Toets>E</Toets>Effecten {keuze.effecten ? 'uit' : 'aan'}</button>
      <button type="button" aria-expanded={open} onClick={onOpen}>Geluid{fragment && (liedAan || keuze.kerst) && <i className="r-let" title="Spotify speelt maar 30 seconden" />}</button>
      <div className={`r-lade ${open ? '' : 'weg'}`} {...(open ? {} : { inert: '' })}>
      <p>
        <span>{liedAan ? 'Speelt nu' : 'Muziek'}</span>
        <b>{liedAan ? [lied.lied || 'Nummer bij de vraag', lied.artiest].filter(Boolean).join(', ') : keuze.kerst ? achtergrond : 'Uit'}</b>
      </p>
      {liedAan && <button type="button" onClick={() => setOpnieuw((n) => n + 1)}>Begin opnieuw</button>}
      {lied && <a className="m-app" href={app} onClick={() => setStop(lied.key)}>Open in Spotify</a>}
      <Proef />
      {eerste && (
        <div className="m-vak">
          <Speler adres={laatste.current || eerste} aan={liedAan} opnieuw={opnieuw} onStand={stand} online={verbonden} />
        </div>
      )}
      {kerstOoit && (
        <div className={`m-vak ${lied ? 'weg' : ''}`}>
          <Speler adres={b.quiz.muziek || KERST} aan={keuze.kerst && !liedAan && !(b.st.s === 'vraag' && heeftFilm(b.vraag))} onStand={stand} online={verbonden} />
        </div>
      )}
      {fragment && (liedAan || keuze.kerst) && (
        <p className="m-let">
          Spotify speelt hier maar 30 seconden. Tik op Open in Spotify voor het hele nummer, of log in op{' '}
          <a href="https://open.spotify.com" target="_blank" rel="noreferrer">open.spotify.com</a> in deze browser en druk op play in de speler hierboven.
        </p>
      )}
      </div>
    </section>
  )
}
