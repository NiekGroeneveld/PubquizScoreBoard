// What every full-screen page shares: it fits a 1920x1080 stage to the screen,
// draws the particles and keeps the laptop awake.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches

export function useSchaal() {
  const [schaal, setSchaal] = useState(1)
  useLayoutEffect(() => {
    const maat = () => setSchaal(Math.min(innerWidth / 1920, innerHeight / 1080))
    maat()
    addEventListener('resize', maat)
    return () => removeEventListener('resize', maat)
  }, [])
  return { transform: `translate(-50%,-50%) scale(${schaal})` }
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
