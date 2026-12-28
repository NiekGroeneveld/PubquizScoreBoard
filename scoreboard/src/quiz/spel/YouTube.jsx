// A video from YouTube on the TV, in YouTube's own player. It needs the
// internet, and YouTube decides whether it may play outside its own site.
import { useEffect, useRef, useState } from 'react'
import { heelFilm } from './loop'
import { luister, roep } from './media'

let api = null
const laadApi = () =>
  (api ??= new Promise((klaar, mis) => {
    if (window.YT?.Player) return klaar(window.YT)
    const eerder = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      eerder?.()
      klaar(window.YT)
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => {
      api = null
      script.remove()
      mis(new Error('YouTube is not reachable'))
    }
    document.head.append(script)
  }))

const SPEELT = 1
const KLAAR = 0
// How long it may take before we call it a failure.
const WACHT = 12000

// One player in `vak`. Everything it reports goes to `meld`.
function maakSpeler(vak, id, van, meld) {
  const plek = document.createElement('div')
  vak.append(plek)
  let weg = false
  let speler = null
  laadApi().then((YT) => {
    if (weg) return
    speler = new YT.Player(plek, {
      width: '100%', height: '100%', videoId: id,
      playerVars: { controls: 0, disablekb: 1, fs: 0, rel: 0, playsinline: 1, iv_load_policy: 3, start: Math.floor(van), origin: window.location.origin },
      events: {
        onReady: () => !weg && meld('klaar', speler),
        onStateChange: (e) => !weg && meld('stand', speler, e.data),
        onAutoplayBlocked: () => !weg && meld('stil', speler),
        onError: (e) => !weg && meld('fout', speler, e.data),
      },
    })
  }, () => !weg && meld('fout', null))
  return () => {
    weg = true
    speler?.destroy?.()
    vak.replaceChildren()
  }
}

export default function YouTube({ b, id, stil }) {
  const { fase, regie, vraag } = b
  const antwoord = fase === 'goed' || b.heel
  const van = (antwoord ? vraag.antwoordbegin : null) ?? vraag.begin ?? 0
  const tot = antwoord ? vraag.antwoordstop ?? null : vraag.stop ?? null
  const film = regie.film || 0
  const speelt = !stil && (antwoord ? film > 0 || !heelFilm(vraag) : (fase === 'lees' || fase === 'open') && film > 0)
  const pauze = Boolean(regie.pauze)
  const vak = useRef(null)
  const nu = useRef({})
  // Not before it plays: YouTube shows a title and buttons over a still picture.
  const [beeld, setBeeld] = useState(false)
  nu.current.pauze = pauze

  useEffect(() => {
    if (!speelt) return
    let begonnen = false
    let gedempt = false
    let uit = false
    let speler = null
    setBeeld(false)
    const laat = (soort) => roep({ soort, id })
    const fout = () => {
      if (!uit && !begonnen) laat('yt-fout')
    }
    const wacht = setTimeout(fout, WACHT)
    const klaar = () => {
      uit = true
      speler?.pauseVideo()
      setBeeld(false)
      laat('yt-stil')
    }
    // Sound needs one click in this window. Until then another window gives it.
    const demp = () => {
      if (gedempt || begonnen || uit) return
      gedempt = true
      speler.mute()
      speler.playVideo()
    }
    let proef
    const sluit = maakSpeler(vak.current, id, van, (wat, s, stand) => {
      speler = s
      if (wat === 'fout') return fout()
      if (wat === 'stil') return demp()
      if (wat === 'klaar') {
        speler.seekTo(van, true)
        speler.playVideo()
        // Safari says nothing when it does not start.
        proef = setTimeout(() => !begonnen && [-1, 2, 5].includes(speler.getPlayerState()) && demp(), 2500)
      } else if (stand === SPEELT && !uit) {
        begonnen = true
        setBeeld(true)
        if (nu.current.pauze) speler.pauseVideo()
      } else if (stand === KLAAR) klaar()
    })
    const klok = setInterval(() => {
      if (!begonnen || uit) return
      const t = speler.getCurrentTime()
      if (tot != null && t >= tot) return klaar()
      if (gedempt) roep({ soort: 'yt-geluid', id, t, speelt: speler.getPlayerState() === SPEELT })
    }, 200)
    nu.current.zet = (stop) => {
      if (uit || !begonnen) return
      if (stop) speler.pauseVideo()
      else speler.playVideo()
      setBeeld(!stop)
    }
    const klik = () => {
      if (!gedempt) return
      gedempt = false
      speler.unMute()
      laat('yt-stil')
      if (!uit && !nu.current.pauze) speler.playVideo()
    }
    const soorten = ['pointerdown', 'keydown']
    soorten.forEach((x) => window.addEventListener(x, klik))
    return () => {
      uit = true
      clearTimeout(wacht)
      clearTimeout(proef)
      clearInterval(klok)
      soorten.forEach((x) => window.removeEventListener(x, klik))
      nu.current.zet = null
      laat('yt-stil')
      sluit()
    }
  }, [speelt, id, van, tot, film])
  useEffect(() => nu.current.zet?.(pauze), [pauze])

  return (
    <div className="m-stuk m-yt" style={{ '--vorm': 16 / 9 }}>
      <div className="m-ytvak" ref={vak} />
      {!beeld && <div className="m-ytdoek"><i /></div>}
    </div>
  )
}

// On the director's screen: the sound when the TV may not make any, and what to
// do when YouTube does not play it.
export function useYouTube(id) {
  const vak = useRef(null)
  const [klinkt, setKlinkt] = useState(null)
  const [fout, setFout] = useState(false)
  const speler = useRef(null)
  useEffect(() => {
    setKlinkt(null)
    setFout(false)
    if (!id) return
    let laatst = 0
    const uit = luister((m) => {
      if (m.id !== id) return
      if (m.soort === 'yt-fout') setFout(true)
      else if (m.soort === 'yt-stil') setKlinkt(null)
      else if (m.soort === 'yt-geluid') {
        laatst = m.t
        setFout(false)
        setKlinkt((x) => x ?? laatst)
        const s = speler.current
        if (!s) return
        if (!m.speelt) s.pauseVideo()
        else {
          if (s.getPlayerState() !== SPEELT && s.getPlayerState() !== 3) s.playVideo()
          if (Math.abs(s.getCurrentTime() - m.t) > 0.6) s.seekTo(m.t + 0.15, true)
        }
      }
    })
    return uit
  }, [id])
  const aan = klinkt != null
  useEffect(() => {
    if (!aan) return
    const sluit = maakSpeler(vak.current, id, klinkt, (wat, s) => {
      if (wat !== 'klaar') return
      s.seekTo(klinkt, true)
      s.playVideo()
      speler.current = s
    })
    return () => {
      speler.current = null
      sluit()
    }
    // Only the first moment counts; after that it follows the TV.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aan, id])
  if (fout) return <div className="r-meld"><b>YouTube speelt het filmpje niet af.</b> Ga door met de vraag, of <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">open het op YouTube</a>.</div>
  if (!aan) return null
  return (
    <div className="r-meld r-yt">
      <div ref={vak} />
      <p><b>Het geluid komt uit dit venster.</b> De tv mag nog geen geluid maken. Liever uit de tv? Klik één keer op het venster van de tv.</p>
    </div>
  )
}
