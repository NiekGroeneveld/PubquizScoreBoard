// What every full-screen page shares: it fits a 1920x1080 stage to the screen,
// draws the particles and keeps the laptop awake.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches

// Fits the window, or the element in `vak` for a small preview.
export function useSchaal(vak) {
  const [maat, setMaat] = useState({ schaal: 1, breed: 1920 })
  useLayoutEffect(() => {
    const el = vak?.current
    const meet = () => {
      const [w, h] = el ? [el.clientWidth, el.clientHeight] : [innerWidth, innerHeight]
      setMaat({ schaal: Math.min(w / 1920, h / 1080), breed: w })
    }
    meet()
    if (!el) {
      addEventListener('resize', meet)
      return () => removeEventListener('resize', meet)
    }
    const kijker = new ResizeObserver(meet)
    kijker.observe(el)
    return () => kijker.disconnect()
  }, [vak])
  return { transform: `translate(-50%,-50%) scale(${maat.schaal})`, '--w': `${maat.breed}px`, '--schaal': maat.schaal }
}

// Returns the canvas in front of the players; `sfeer` falls behind them.
// `uit`: a picture that stands still has none.
export function useVuur(podium, stijl, sfeer, uit = false) {
  const vuur = useRef(null)
  useEffect(() => {
    if (uit) return
    const plek = podium.current
    const achter = stijl.Vuur(plek, 'achter')
    vuur.current = stijl.Vuur(plek)
    if (!rustig) achter.sfeer = sfeer
    return () => plek.querySelectorAll('canvas').forEach((c) => c.remove())
  }, [podium, stijl, sfeer, uit])
  return vuur
}

// Keeps the screen on while the page is open. The system can say no, or take it
// back (low battery, another app), so every tap asks again when it is gone.
export function useWakker() {
  useEffect(() => {
    let slot = null
    let bezig = false
    let weg = false
    const vraag = async () => {
      if (bezig || (slot && !slot.released) || document.visibilityState !== 'visible') return
      bezig = true
      slot = await navigator.wakeLock?.request('screen').catch(() => null)
      bezig = false
      if (weg) slot?.release()
    }
    vraag()
    document.addEventListener('visibilitychange', vraag)
    window.addEventListener('pointerup', vraag)
    return () => {
      weg = true
      document.removeEventListener('visibilitychange', vraag)
      window.removeEventListener('pointerup', vraag)
      slot?.release()
    }
  }, [])
}
