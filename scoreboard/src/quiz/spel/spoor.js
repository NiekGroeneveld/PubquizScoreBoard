// The sound of a video when the TV window may not make sound: a browser blocks
// that until somebody clicked in that window. The picture then plays without
// sound, and its sound comes from a window that may: mostly the director's, on
// the same computer. The TV says every moment where the video is.
import { useEffect } from 'react'
import { geluidspoor, kerstdeun, magGeluid } from './geluid'
import { haal, luister, roep } from './media'

const TEL = 400
// A picture and its sound may be this far apart, in seconds.
const SPELING = 0.12

// For the TV. Gives a function that ends it.
export function geefSpoor(naam, video) {
  const zeg = (speelt) => roep({ soort: 'spoor', naam, speelt, plek: video.currentTime, om: Date.now(), tv: magGeluid() })
  const tel = () => zeg(!video.paused && !video.ended)
  const klok = setInterval(tel, TEL)
  const soorten = ['playing', 'pause', 'seeked', 'ended']
  soorten.forEach((s) => video.addEventListener(s, tel))
  tel()
  return () => {
    clearInterval(klok)
    soorten.forEach((s) => video.removeEventListener(s, tel))
    zeg(false)
  }
}
export function geefDeun() {
  const zeg = (speelt) => roep({ soort: 'deun', speelt, tv: magGeluid() })
  const klok = setInterval(() => zeg(true), TEL)
  zeg(true)
  return () => {
    clearInterval(klok)
    zeg(false)
  }
}

// For both windows; only one of them plays.
export function useSpoor(isTv) {
  useEffect(() => {
    let nu = null // { naam, stop, begin }: what plays here
    let deun = null
    let stil = null
    const uit = () => {
      nu?.stop?.()
      nu = null
    }
    const deunUit = () => {
      deun?.then((stop) => stop?.())
      deun = null
    }
    // A TV window that was closed does not say that it stopped.
    const wacht = () => {
      clearTimeout(stil)
      stil = setTimeout(() => {
        uit()
        deunUit()
      }, TEL * 4)
    }
    const vraagop = (naam) => haal(naam).then((r) => geluidspoor(naam, r.blob)).catch(() => null)
    const stop = luister(async (m) => {
      if (m.soort === 'spoor?') {
        if (!isTv) vraagop(m.naam)
        return
      }
      if (m.soort !== 'spoor' && m.soort !== 'deun') return
      const hier = m.speelt && Boolean(m.tv) === isTv
      wacht()
      if (m.soort === 'deun') {
        if (!hier) deunUit()
        else deun ??= kerstdeun()
        return
      }
      if (!hier) return uit()
      const plek = () => m.plek + (Date.now() - m.om) / 1000
      if (nu?.naam === m.naam) {
        if (!nu.begin || Math.abs(nu.begin() - plek()) < SPELING) return
        uit()
      }
      uit()
      const mijn = (nu = { naam: m.naam })
      const spoor = await vraagop(m.naam)
      // Something else may have started while this was read.
      if (nu !== mijn) return
      if (!spoor) return
      Object.assign(mijn, spoor(plek()))
    })
    return () => {
      stop()
      clearTimeout(stil)
      uit()
      deunUit()
    }
  }, [isTv])
}
