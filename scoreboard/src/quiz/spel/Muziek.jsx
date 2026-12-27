// Sound for the evening, on the director's screen: the effects, and Spotify's
// own players. Two players, so the Christmas music goes on where it was after a
// song of a question. The players stay in view on purpose: Spotify may play
// only a preview until someone presses play inside the player itself.
import { useEffect, useRef, useState } from 'react'
import { bewaarLokaal, leesLokaal } from '../opslag'
import { useKlok } from './klok'
import { heeftFilm } from './loop'
import { klankVoor, maakWakker, moment, speel } from './geluid'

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

function Speler({ adres, aan, onStand, online }) {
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

  return (
    <>
      <div className="m-speler" ref={vak} />
      {mis && <p>Spotify is niet bereikbaar. <a href={adres} target="_blank" rel="noreferrer">Open in Spotify</a></p>}
    </>
  )
}

export default function Muziek({ b, stil }) {
  const [keuze, setKeuze] = useState(() => ({ effecten: true, kerst: false, ...leesLokaal(VOORKEUR) }))
  const zet = (nieuw) => {
    maakWakker()
    setKeuze({ ...keuze, ...nieuw })
    bewaarLokaal(VOORKEUR, { effecten: keuze.effecten, ...(nieuw.effecten == null ? {} : { effecten: nieuw.effecten }) })
  }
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

  useEffect(() => {
    window.addEventListener('pointerdown', maakWakker, true)
    window.addEventListener('keydown', maakWakker, true)
    return () => {
      window.removeEventListener('pointerdown', maakWakker, true)
      window.removeEventListener('keydown', maakWakker, true)
    }
  }, [])

  const vorig = useRef(null)
  const nu = moment(b)
  useEffect(() => {
    const van = vorig.current
    vorig.current = nu
    const klank = van && !stil && keuze.effecten && klankVoor(van, nu)
    if (klank) speel(klank)
  })
  const over = useKlok(b.fase === 'open' || b.fase === 'stem' ? b.regie.aftelTot : null, b.data.verschil)
  useEffect(() => {
    if (over && keuze.effecten) speel('tik')
  }, [over, keuze.effecten])

  const { verbonden } = b.data
  return (
    <section className="r-muziek" aria-label="Geluid">
      <p>
        <span>{liedAan ? 'Speelt nu' : 'Muziek'}</span>
        <b>{liedAan ? [lied.lied || 'Nummer bij de vraag', lied.artiest].filter(Boolean).join(', ') : keuze.kerst ? 'Kerstmuziek' : 'Uit'}</b>
      </p>
      {lied ? (
        <button type="button" onClick={() => setStop(liedAan ? lied.key : null)}>{liedAan ? 'Stop het nummer' : 'Speel het nummer'}</button>
      ) : (
        <button type="button" onClick={() => zet({ kerst: !keuze.kerst })}>Kerstmuziek {keuze.kerst ? 'uit' : 'aan'}</button>
      )}
      <button type="button" onClick={() => zet({ effecten: !keuze.effecten })}>Effecten {keuze.effecten ? 'uit' : 'aan'}</button>
      {eerste && (
        <div className="m-vak">
          <Speler adres={laatste.current || eerste} aan={liedAan} onStand={stand} online={verbonden} />
        </div>
      )}
      {kerstOoit && (
        <div className={`m-vak ${lied ? 'weg' : ''}`}>
          <Speler adres={b.quiz.muziek || KERST} aan={keuze.kerst && !liedAan && !(b.st.s === 'vraag' && heeftFilm(b.vraag))} onStand={stand} online={verbonden} />
        </div>
      )}
      {fragment && (liedAan || keuze.kerst) && (
        <p className="m-let">
          Spotify speelt maar 30 seconden. Log in op{' '}
          <a href="https://open.spotify.com" target="_blank" rel="noreferrer">open.spotify.com</a> in deze browser en druk op play in de speler hierboven.
        </p>
      )}
    </section>
  )
}
