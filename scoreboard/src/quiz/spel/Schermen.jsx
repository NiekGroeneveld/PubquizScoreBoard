// Puts the TV slideshow on the right screen. Chrome can list the connected
// screens and open a window on one of them. A browser that can't gets a normal
// window, to drag to the TV.
import { useEffect, useRef, useState } from 'react'
import { bewaarLokaal, leesLokaal } from '../opslag'
import { luister, roep } from './media'

const KEUZE = 'boysquiz:tvscherm'
const kan = 'getScreenDetails' in window

export function volledig() {
  const p = document.documentElement.requestFullscreen?.()
  p?.catch(() => {})
}

// In the TV window: tells the director how it is shown, and goes full screen
// when the director's click is passed on.
export function useTvVenster() {
  useEffect(() => {
    // A window that opened full screen by itself has no fullscreen element.
    const vol = () => Boolean(document.fullscreenElement) || (window.innerHeight >= window.screen.height && window.innerWidth >= window.screen.width)
    const meld = () => roep({ soort: 'tv', stand: vol() ? 'volledig' : 'venster' })
    const weg = () => roep({ soort: 'tv', stand: 'weg' })
    const bericht = (e) => {
      if (e.origin === window.location.origin && e.data === 'boysquiz:volledig') volledig()
    }
    meld()
    const stop = luister((m) => m.soort === 'tv?' && meld())
    window.addEventListener('message', bericht)
    window.addEventListener('resize', meld)
    window.addEventListener('pagehide', weg)
    document.addEventListener('fullscreenchange', meld)
    return () => {
      stop()
      window.removeEventListener('message', bericht)
      window.removeEventListener('resize', meld)
      window.removeEventListener('pagehide', weg)
      document.removeEventListener('fullscreenchange', meld)
    }
  }, [])
}

const midden = (s) => [s.left + s.width / 2, s.top + s.height / 2]
// Two screens can have the same name, so also where it stands.
function kant(scherm, hier) {
  const [x, y] = midden(scherm)
  const [x0, y0] = midden(hier)
  if (Math.abs(x - x0) >= Math.abs(y - y0)) return x < x0 ? 'links van dit scherm' : 'rechts van dit scherm'
  return y < y0 ? 'boven dit scherm' : 'onder dit scherm'
}
const zelfde = (s, k) => k && s.label === k.label && s.width === k.width && s.height === k.height

// Everything the director's screen needs to run the TV window.
export function useTv(adres, naam) {
  const venster = useRef(null)
  const [stand, setStand] = useState('weg')
  const [schermen, setSchermen] = useState(null)
  const [melding, setMelding] = useState('')

  useEffect(() => {
    let gehoord = 0
    const stop = luister((m) => {
      if (m.soort !== 'tv') return
      gehoord = Date.now()
      setStand(m.stand)
    })
    roep({ soort: 'tv?' })
    // A closing window can't always say so, so keep asking if it is there.
    const vraag = setInterval(() => {
      if (venster.current?.closed || Date.now() - gehoord > 5000) setStand('weg')
      roep({ soort: 'tv?' })
    }, 1500)
    return () => {
      stop()
      clearInterval(vraag)
    }
  }, [])

  const open = (scherm) => {
    const plek = scherm
      ? `popup,left=${scherm.availLeft},top=${scherm.availTop},width=${scherm.availWidth},height=${scherm.availHeight},fullscreen`
      : 'popup,width=1280,height=720'
    // An open window can't always be moved, so it opens again in the new place.
    if (scherm && venster.current && !venster.current.closed) {
      venster.current.close()
      venster.current = window.open(adres, `${naam}-${Date.now()}`, plek)
    } else venster.current = window.open(adres, naam, plek)
    setMelding(venster.current ? '' : 'De browser hield het venster tegen. Tik nog een keer op Open de tv.')
    setSchermen(null)
  }
  const kies = (scherm) => {
    bewaarLokaal(KEUZE, { label: scherm.label, width: scherm.width, height: scherm.height })
    open(scherm)
  }

  const start = async (opnieuw) => {
    if (!kan) {
      open(null)
      return
    }
    let details
    try {
      details = await window.getScreenDetails()
    } catch {
      open(null)
      setMelding('Chrome mag je schermen niet zien. Sleep het venster zelf naar de tv, of sta "Vensterbeheer" toe via het icoon links van het adres.')
      return
    }
    const hier = details.currentScreen
    const andere = details.screens.filter((s) => s !== hier)
    if (!andere.length) {
      open(null)
      setMelding('Je laptop ziet maar één scherm. Kies bij Beeldschermen voor uitbreiden, niet synchroon.')
      return
    }
    const vorige = leesLokaal(KEUZE)
    const bekend = andere.filter((s) => zelfde(s, vorige))
    if (!opnieuw && bekend.length === 1) open(bekend[0])
    else if (!opnieuw && andere.length === 1) kies(andere[0])
    else setSchermen(andere.map((s) => ({ scherm: s, naam: s.label || 'Scherm', plek: kant(s, hier), maat: `${s.width} × ${s.height}` })))
  }

  // The click on this screen counts for the TV window too. After a reload of
  // this screen the window is found again by its name.
  const maakVol = () => {
    const w = venster.current && !venster.current.closed ? venster.current : window.open('', naam)
    venster.current = w
    if (!w) return
    if (w.location.href === 'about:blank') w.location.href = adres
    try {
      w.postMessage('boysquiz:volledig', { targetOrigin: window.location.origin, delegate: 'fullscreen' })
    } catch {
      w.postMessage('boysquiz:volledig', window.location.origin)
    }
    setTimeout(() => roep({ soort: 'tv?' }), 600)
    setMelding('Blijft het een venster? Klik op het tv-venster en druk op F.')
  }
  useEffect(() => {
    if (stand === 'volledig') setMelding('')
  }, [stand])

  return { stand, schermen, melding, start, kies, maakVol, kan, sluitKeuze: () => setSchermen(null) }
}

export function TvKnoppen({ tv }) {
  return (
    <>
      {tv.schermen ? (
        <div className="r-schermen">
          <p><b>Welk scherm is de tv?</b> Dit wordt onthouden.</p>
          {tv.schermen.map((s, i) => (
            <button key={i} type="button" onClick={() => tv.kies(s.scherm)}>
              <b>{s.naam}</b>
              <span>{s.plek}, {s.maat}</span>
            </button>
          ))}
          <button type="button" onClick={tv.sluitKeuze}>Annuleer</button>
        </div>
      ) : (
        <div className="r-bar">
          {tv.stand === 'venster' && <button type="button" className="hoofd" onClick={tv.maakVol}>Zet de tv op volledig scherm</button>}
          {tv.stand === 'weg' && <button type="button" className="hoofd" onClick={() => tv.start(false)}>Open de tv</button>}
          {tv.kan && <button type="button" onClick={() => tv.start(true)}>Kies een ander scherm</button>}
        </div>
      )}
      {tv.melding && <p className="r-meld" role="status">{tv.melding}</p>}
    </>
  )
}
