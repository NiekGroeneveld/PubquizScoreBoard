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
  return { transform: `translate(-50%,-50%) scale(${maat.schaal})`, '--w': `${maat.breed}px` }
}

// Returns the canvas in front of the players; `sfeer` falls behind them.
export function useVuur(podium, stijl, sfeer) {
  const vuur = useRef(null)
  useEffect(() => {
    const plek = podium.current
    const achter = stijl.Vuur(plek, 'achter')
    vuur.current = stijl.Vuur(plek)
    if (!rustig) achter.sfeer = sfeer
    return () => plek.querySelectorAll('canvas').forEach((c) => c.remove())
  }, [podium, stijl, sfeer])
  return vuur
}

export function useWakker() {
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
}
