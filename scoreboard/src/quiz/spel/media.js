// Videos and photos of a quiz stay on the director's computer: they are kept in
// this browser and nowhere else. The TV is a window of the same browser, so it
// can read them too, also after a reload and without internet.
import { useEffect, useMemo, useState } from 'react'
import { isEmoji } from '../emoji'
import { PLATEN } from '../plaatjes'
import { alleVragen, FILM, youtubeId } from './loop'

const sleutel = (naam) => naam.trim().toLowerCase().normalize('NFC')
// Somebody who only looks through a quiz (?kijk) must not disturb a game that
// runs in another window.
const los = new URLSearchParams(window.location.search).has('kijk')
const kanaal = 'BroadcastChannel' in window && !los ? new BroadcastChannel('boysquiz:media') : null
const horen = new Set()
if (kanaal) kanaal.onmessage = (e) => horen.forEach((f) => f(e.data))
// Tells this window and the others on this computer.
export function roep(bericht) {
  horen.forEach((f) => f(bericht))
  kanaal?.postMessage(bericht)
}
export function luister(f) {
  horen.add(f)
  return () => horen.delete(f)
}

let kast = null
const open = () =>
  (kast ??= new Promise((klaar, mis) => {
    const vraag = indexedDB.open('boysquiz-media', 1)
    vraag.onupgradeneeded = () => vraag.result.createObjectStore('bestanden')
    vraag.onsuccess = () => klaar(vraag.result)
    vraag.onerror = () => {
      kast = null
      mis(vraag.error)
    }
  }))
async function doe(soort, werk) {
  const db = await open()
  return new Promise((klaar, mis) => {
    const t = db.transaction('bestanden', soort)
    const vraag = werk(t.objectStore('bestanden'))
    t.oncomplete = () => klaar(vraag.result)
    t.onerror = t.onabort = () => mis(t.error)
  })
}
export const haal = (naam) => doe('readonly', (s) => s.get(sleutel(naam)))
const zet = (naam, record) => doe('readwrite', (s) => s.put(record, sleutel(naam)))

export const isKlank = (naam) => /\.(mp3|m4a|aac|wav)$/i.test(naam)
const isFilm = (blob, naam) => blob.type.startsWith('video/') || FILM.test(naam)

// Can this browser show the file? iPhone videos do not play everywhere.
function speeltAf(blob, film, klank) {
  return new Promise((klaar) => {
    const url = URL.createObjectURL(blob)
    const el = document.createElement(film ? 'video' : klank ? 'audio' : 'img')
    const uit = (ja) => {
      clearTimeout(wacht)
      URL.revokeObjectURL(url)
      klaar(ja)
    }
    const wacht = setTimeout(() => uit(false), 8000)
    if (film) {
      el.muted = true
      el.preload = 'auto'
      // A file with only sound that plays has no width.
      el.onloadeddata = () => uit(el.videoWidth > 0)
    } else if (klank) el.oncanplay = () => uit(true)
    else el.onload = () => uit(true)
    el.onerror = () => uit(false)
    el.src = url
  })
}

export async function bewaarBestanden(bestanden) {
  navigator.storage?.persist?.().catch(() => {})
  for (const bestand of bestanden) {
    const film = isFilm(bestand, bestand.name)
    const oud = await haal(bestand.name)
    await zet(bestand.name, { blob: bestand, film, goed: await speeltAf(bestand, film, isKlank(bestand.name)), bal: oud?.bal || null, kader: oud?.kader || null, draai: oud?.draai || 0 })
    roep({ soort: 'bestand', naam: sleutel(bestand.name) })
  }
}
// How the director wants to see a file: `bal` hides a face, `kader` is the
// part to zoom in on, `draai` is the number of quarter turns.
export async function pasAan(naam, wijziging) {
  const record = await haal(naam)
  if (!record) return
  await zet(naam, { ...record, ...wijziging })
  roep({ soort: 'bestand', naam: sleutel(naam) })
}

// {url, film, goed, bal, kader, draai}, null while it is read, or false if it is not here.
// A picture that comes with the program is always here.
export function useBestand(naam) {
  const vast = PLATEN[naam]
  const [stand, setStand] = useState(null)
  useEffect(() => {
    let weg = false
    let url = null
    let blob = null
    const laad = async () => {
      const r = naam ? await haal(naam).catch(() => null) : null
      if (weg) return
      if (!r) return setStand(false)
      // Moving the bauble must not start a video again.
      if (!url || blob.size !== r.blob.size || blob.lastModified !== r.blob.lastModified) {
        if (url) URL.revokeObjectURL(url)
        url = URL.createObjectURL(r.blob)
        blob = r.blob
      }
      setStand({ url, film: r.film, goed: r.goed, bal: r.bal, kader: r.kader, draai: r.draai || 0 })
    }
    setStand(null)
    if (vast) return
    laad()
    const stop = luister((m) => m.soort === 'bestand' && naam && m.naam === sleutel(naam) && laad())
    return () => {
      weg = true
      stop()
      if (url) URL.revokeObjectURL(url)
    }
  }, [naam, vast])
  return useMemo(() => (vast ? { url: vast, film: false, goed: true, bal: null, kader: null, draai: 0 } : stand), [vast, stand])
}

// Music under a video: a file, next to the built-in "kerst".
export const muziekVan = (vraag) => (typeof vraag.stil === 'string' && vraag.stil !== 'kerst' ? vraag.stil : null)
export const bestandenVan = (vraag) => [...(vraag.media || []), ...(vraag.antwoordfoto ? [vraag.antwoordfoto] : []), ...(muziekVan(vraag) ? [vraag.stil] : []), ...[vraag.beeld, vraag.beeldantwoord, ...(vraag.berichten || []).map((bericht) => bericht[3])].filter(Boolean), ...(vraag.hints || [])].filter((naam) => !PLATEN[naam] && !isEmoji(naam) && !youtubeId(naam))
export const mediaVan = (quiz) => [...new Set(alleVragen(quiz).flatMap(bestandenVan))]

// What the files of these names are like: {naam: 'ja' | 'nee' | 'weg'}.
export function useStatus(namen) {
  const [stand, setStand] = useState({})
  const lijst = namen.join('\n')
  useEffect(() => {
    let weg = false
    const kijk = async () => {
      const uit = {}
      for (const naam of lijst.split('\n').filter(Boolean)) {
        const r = await haal(naam).catch(() => null)
        uit[naam] = !r ? 'weg' : r.goed ? 'ja' : 'nee'
      }
      if (!weg) setStand(uit)
    }
    kijk()
    const stop = luister((m) => m.soort === 'bestand' && kijk())
    return () => {
      weg = true
      stop()
    }
  }, [lijst])
  return stand
}

// Album covers come from Spotify's own server. All of them are fetched when the
// quiz opens and kept in this browser, so they are there without internet too.
const hoezen = new Map()
export function haalHoezen(links) {
  for (const link of links) {
    if (hoezen.has(link)) continue
    const beeld = new Image()
    beeld.src = link
    hoezen.set(link, beeld)
    if ('caches' in window)
      caches
        .open('hoezen')
        .then(async (kist) => (await kist.match(link)) || kist.put(link, await fetch(link, { mode: 'no-cors' })))
        .catch(() => {})
  }
}
