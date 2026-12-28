// The video or photo of a question on the TV, and choosing the files.
import { useEffect, useRef, useState } from 'react'
import { alleVragen, heelFilm, letter, youtubeId } from './loop'
import { Kop, Naam } from './Beeld'
import { kerstdeun, magGeluid } from './geluid'
import { geefDeun, geefSpoor } from './spoor'
import YouTube, { useYouTube } from './YouTube'
import { bestandenVan, bewaarBestanden, isKlank, luister, mediaVan, muziekVan, pasAan, roep, useBestand, useStatus } from './media'

export const plekBal = (vraag, bestand) => (vraag.bal ? (bestand?.bal ?? (vraag.bal === true ? null : vraag.bal)) : null)

// With the answer the whole video plays, from start to end and with its sound.
// Before that, `stop`, `begin` and `stil` keep the answer hidden.
function Film({ b, naam, url, stil, rust, onVorm }) {
  const el = useRef(null)
  const { fase } = b
  const uit = fase === 'goed' || b.heel
  const stop = uit ? null : b.vraag.stop
  // `begin`: what comes before it gives the answer away. A little later than
  // asked, because the frame at that moment may have started before it.
  const begin = b.vraag.begin && !uit ? b.vraag.begin + 0.04 : 0
  const [klaar, setKlaar] = useState(false)
  const film = b.regie.film || 0
  // While they answer it can play again.
  const vraagt = fase === 'lees' || fase === 'open'
  const deun = !stil && vraagt && b.vraag.stil === 'kerst'
  const muziek = useBestand(!stil && vraagt ? muziekVan(b.vraag) : null)?.url
  const dempt = Boolean(stil || (b.vraag.stil && !uit))
  const verder = useRef(() => {})
  // Ends the sound from another window, while that plays.
  const elders = useRef(null)
  useEffect(() => {
    const v = el.current
    if (rust) {
      v.pause()
      if (rust !== 'stand') return
      // The picture of a slide that is still to come.
      const zet = () => (v.currentTime = uit ? v.duration * 0.4 : begin)
      if (v.readyState >= 1) zet()
      else v.addEventListener('loadedmetadata', zet, { once: true })
      return () => v.removeEventListener('loadedmetadata', zet)
    }
    const tot = stop || Infinity
    // With the right answer it stands still: everyone saw how it ends.
    const speelt = uit ? film > 0 || !heelFilm(b.vraag) : vraagt && film > 0
    let kader
    let weg = false
    let zwijg = null
    const stilElders = () => {
      elders.current?.()
      elders.current = null
    }
    const stilte = () => {
      zwijg?.()
      zwijg = null
    }
    const begeleid = async () => {
      let uitzetten = null
      if (deun) uitzetten = (await kerstdeun()) || geefDeun()
      else if (muziek) {
        const plaat = new Audio(muziek)
        plaat.loop = true
        uitzetten = await plaat.play().then(() => () => plaat.pause(), () => null)
      } else return
      if (!uitzetten) roep({ soort: 'stil' })
      zwijg = uitzetten
      if (weg || v.paused) stilte()
    }
    const kijk = () => {
      if (v.currentTime >= tot) {
        v.pause()
        v.currentTime = tot
      } else kader = requestAnimationFrame(kijk)
    }
    const start = async () => {
      v.currentTime = speelt || fase === 'lees' ? begin : Math.min(tot, Math.max(0, v.duration - 0.1))
      if (!speelt) {
        // Another window may have to give the sound, so it reads that beforehand.
        if (!dempt) [naam, b.vraag.antwoordfoto].filter(Boolean).forEach((x) => roep({ soort: 'spoor?', naam: x }))
        return
      }
      v.muted = dempt
      try {
        await v.play()
      } catch (err) {
        // Sound needs one click in this window. The picture can go on, and
        // another window plays the sound.
        if (weg || err.name !== 'NotAllowedError') return
        v.muted = true
        elders.current ??= geefSpoor(naam, v)
        roep({ soort: 'stil' })
        await v.play().catch(() => {})
      }
      if (weg) return
      kijk()
      begeleid()
    }
    v.addEventListener('pause', stilte)
    verder.current = () => {
      if (!speelt || v.ended || v.currentTime >= tot) return
      v.play().then(begeleid, () => {})
    }
    if (v.readyState >= 1) start()
    else v.addEventListener('loadedmetadata', start, { once: true })
    return () => {
      weg = true
      stilElders()
      stilte()
      v.removeEventListener('pause', stilte)
      cancelAnimationFrame(kader)
      v.removeEventListener('loadedmetadata', start)
      v.pause()
    }
  }, [url, fase, uit, film, begin, stop, deun, muziek, dempt, rust])
  const pauze = Boolean(b.regie.pauze)
  const stond = useRef(pauze)
  useEffect(() => {
    if (stond.current === pauze || rust) return
    stond.current = pauze
    if (pauze) el.current.pause()
    else if (el.current.paused) verder.current()
  }, [pauze, rust])
  useEffect(() => {
    if (stil) return
    const klik = () => {
      const v = el.current
      const speelde = !v.paused
      // From here on it has its own sound.
      elders.current?.()
      elders.current = null
      v.muted = dempt
      // Safari stops a video that gets its sound back.
      if (speelde && v.paused) v.play().catch(() => {})
      roep({ soort: 'geluid' })
    }
    const soorten = ['pointerdown', 'click', 'keydown']
    soorten.forEach((s) => window.addEventListener(s, klik))
    return () => soorten.forEach((s) => window.removeEventListener(s, klik))
  }, [stil, dempt])
  // Hidden until it is at the right moment, so nothing earlier flashes by.
  return <video ref={el} src={url} playsInline preload="auto" muted={dempt} style={{ visibility: klaar ? 'visible' : 'hidden' }} onSeeked={(e) => e.target.currentTime >= begin - 0.01 && setKlaar(true)} onLoadedMetadata={(e) => onVorm(e.target.videoWidth, e.target.videoHeight)} />
}

const isKwart = (bestand) => bestand.draai % 2 === 1
// Width / height as it is shown, from that of the file.
const naDraai = (bestand, maat) => (!maat ? 1.5 : isKwart(bestand) ? 1 / maat : maat)

// The file itself, turned the way the director wants.
function Beeldje({ bestand, vorm, onMaat, children }) {
  const kwart = isKwart(bestand)
  const meet = (b, h) => onMaat(b / h)
  return (
    <div className="m-draai" style={{ width: kwart ? `${100 / vorm}%` : '100%', height: kwart ? `${100 * vorm}%` : '100%', rotate: `${bestand.draai * 90}deg` }}>
      {children(meet)}
    </div>
  )
}

const kaderVan = (vraag, bestand) => (vraag.zoom ? (bestand?.kader ?? (vraag.zoom.maal ? vraag.zoom : null)) : null)
// Puts the chosen point in the middle, as far as the picture reaches.
const begin = (punt, maal) => Math.min(0, Math.max(1 - maal, 0.5 - punt * maal))

// A face, or whatever else should stay hidden, is never on the TV before the
// director has pointed it out.
export const mistPlek = (vraag, bestand) =>
  vraag.bal && !plekBal(vraag, bestand) ? 'de bal' : vraag.zoom && !kaderVan(vraag, bestand) ? 'het stuk dat in beeld mag' : null

function Stuk({ b, naam, i, stil, rust }) {
  const bestand = useBestand(naam)
  const [maat, setMaat] = useState(null)
  const { vraag } = b
  const open = b.fase === 'goed' || b.heel
  const keuze = vraag.media.length > 1
  const antwoord = naam === vraag.antwoordfoto
  if (!bestand || (!antwoord && mistPlek(vraag, bestand) && (!open || vraag.zoom?.blijf))) return null
  const bal = !antwoord && plekBal(vraag, bestand)
  const kader = !antwoord && (!open || vraag.zoom?.blijf) && kaderVan(vraag, bestand)
  const vorm = naDraai(bestand, maat)
  return (
    <div
      className={`m-stuk ${keuze && open ? (letter(i) === vraag.goed ? 'goed' : 'mis') : ''} ${maat ? '' : 'leeg'} ${!keuze && vorm < 0.95 ? 'staand' : ''}`}
      style={{ '--vorm': vorm }}
    >
      <div className="m-zoom" style={kader ? { transform: `translate(${begin(kader.x, kader.maal) * 100}%, ${begin(kader.y, kader.maal) * 100}%) scale(${kader.maal})` } : undefined}>
        <Beeldje bestand={bestand} vorm={vorm} onMaat={setMaat}>
          {(meet) =>
            bestand.film ? (
              <Film b={b} naam={naam} url={bestand.url} stil={stil} rust={rust} onVorm={meet} />
            ) : (
              <img src={bestand.url} alt="" onLoad={(e) => meet(e.target.naturalWidth, e.target.naturalHeight)} />
            )
          }
        </Beeldje>
        {bal && (
          <i className={`m-bal ${open ? 'valt' : ''}`} style={{ left: `${bal.x * 100}%`, top: `${bal.y * 100}%`, width: `${bal.r * 200}%` }}>
            <i className="dop" />
          </i>
        )}
      </div>
      {keuze && <b className="nr">{letter(i)}</b>}
    </div>
  )
}

function Media({ b, stil, rust }) {
  const { media, antwoordfoto } = b.vraag
  const namen = (b.fase === 'goed' || b.heel) && antwoordfoto ? [antwoordfoto] : media
  return (
    <div className={`t-media ${media.length > 1 ? 'veel' : ''}`}>
      {namen.map((naam, i) => youtubeId(naam) ? <YouTube key={naam} b={b} id={youtubeId(naam)} stil={stil || Boolean(rust)} /> : (
        <Stuk key={`${naam}-${i}`} b={b} naam={naam} i={i} stil={stil} rust={rust} />
      ))}
    </div>
  )
}
export default Media

export function VraagMedia({ b, stil, rust, koos }) {
  const { vraag, opties, goed, soort, media } = b.vraag
  const open = b.fase === 'goed'
  return (
    <>
      {!b.kijkt && !b.heel && <h2 className="t-mvraag">{vraag}</h2>}
      <Media b={b} stil={stil} rust={rust} />
      {opties && media.length === 1 && !b.kijkt && !b.heel && (
        <div className="t-mopties">
          {opties.map((o, i) => (
            <div key={i} className={open ? (letter(i) === goed ? 'goed' : 'mis') : ''}>
              <b>{letter(i)}</b>
              <span>{o}</span>
              {koos?.(letter(i))}
            </div>
          ))}
        </div>
      )}
      {open && soort === 'tekst' && <p className="t-brief2">{goed}</p>}
      {open && soort === 'meer' && (
        <div className="t-mwie">
          {goed.map((id) => (
            <div key={id}>
              <Kop id={id} maat={goed.length > 2 ? 150 : 260} />
              <Naam id={id} breed={goed.length > 2 ? 200 : 340} hoog={goed.length > 2 ? 80 : 130} />
              {koos?.(id)}
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/* ---------- the director's side ---------- */
// Turning a file, and pointing out the face to hide or the part to show.
function Aanpassen({ naam, vraag, onKlaar }) {
  const bestand = useBestand(naam)
  const [maat, setMaat] = useState(null)
  if (!bestand) return null
  const vorm = naDraai(bestand, maat)
  const wat = naam === vraag.antwoordfoto ? null : vraag.bal ? 'bal' : vraag.zoom ? 'kader' : null
  const bal = wat === 'bal' && plekBal(vraag, bestand)
  const kader = wat === 'kader' && kaderVan(vraag, bestand)
  const groter = (maal) => pasAan(naam, bal ? { bal: { ...bal, r: Math.min(0.5, bal.r * maal) } } : { kader: { x: kader.x, y: kader.y, maal: Math.max(1.1, kader.maal / maal) } })
  return (
    <div className="r-bal">
      <p className="r-goed">
        {wat === 'bal' ? 'Tik op wat verborgen moet blijven. Maak de bal daarna passend.' : wat ? 'Tik op het midden van wat in beeld mag. Alleen het stuk binnen de gele rand komt op tv.' : naam}
      </p>
      <div
        className="m-stuk"
        style={{ '--vorm': vorm }}
        onClick={(e) => {
          if (!wat) return
          const vak = e.currentTarget.getBoundingClientRect()
          const plek = { x: (e.clientX - vak.left) / vak.width, y: (e.clientY - vak.top) / vak.height }
          pasAan(naam, wat === 'bal' ? { bal: { ...plek, r: bal?.r || 0.06 } } : { kader: { ...plek, maal: kader?.maal || 2.5 } })
        }}
      >
        <Beeldje bestand={bestand} vorm={vorm} onMaat={setMaat}>
          {(meet) =>
            bestand.film ? (
              <video
                src={bestand.url}
                muted
                playsInline
                preload="auto"
                onLoadedMetadata={(e) => {
                  meet(e.target.videoWidth, e.target.videoHeight)
                  e.target.currentTime = Math.min(vraag.stop || (vraag.begin || 0) + 0.1, e.target.duration)
                }}
              />
            ) : (
              <img src={bestand.url} alt={naam} onLoad={(e) => meet(e.target.naturalWidth, e.target.naturalHeight)} />
            )
          }
        </Beeldje>
        {bal && <i className="m-bal" style={{ left: `${bal.x * 100}%`, top: `${bal.y * 100}%`, width: `${bal.r * 200}%` }} />}
        {kader && <i className="m-kader" style={{ left: `${(-begin(kader.x, kader.maal) / kader.maal) * 100}%`, top: `${(-begin(kader.y, kader.maal) / kader.maal) * 100}%`, width: `${100 / kader.maal}%`, height: `${100 / kader.maal}%` }} />}
      </div>
      <div className="r-bar">
        {/* A place that was pointed out is wrong after turning. */}
        <button type="button" onClick={() => pasAan(naam, { draai: (bestand.draai + 1) % 4, bal: null, kader: null })}>Draai</button>
        {wat && <button type="button" disabled={!bal && !kader} onClick={() => groter(1 / 1.15)}>Kleiner</button>}
        {wat && <button type="button" disabled={!bal && !kader} onClick={() => groter(1.15)}>Groter</button>}
        <button type="button" onClick={onKlaar}>Klaar</button>
      </div>
    </div>
  )
}

export function Bestanden({ quiz }) {
  const namen = mediaVan(quiz)
  const stand = useStatus(namen)
  const kies = useRef(null)
  const [bezig, setBezig] = useState(false)
  const [fout, setFout] = useState('')
  const [los, setLos] = useState([])
  const [open, setOpen] = useState(null)
  if (!namen.length) return null
  const vragen = alleVragen(quiz)
  const vraagVan = (naam) => vragen.find((v) => bestandenVan(v).includes(naam))
  const laad = async (e) => {
    const lijst = [...e.target.files]
    e.target.value = ''
    if (!lijst.length) return
    setBezig(true)
    setFout('')
    const zoek = new Set(namen.map((n) => n.toLowerCase()))
    setLos(lijst.map((f) => f.name).filter((n) => !zoek.has(n.toLowerCase())))
    try {
      await bewaarBestanden(lijst)
    } catch (err) {
      setFout(err.name === 'QuotaExceededError' ? 'Er is te weinig ruimte in deze browser voor deze bestanden.' : `Bewaren lukte niet. ${err.message}`)
    }
    setBezig(false)
  }
  return (
    <>
      <h3>Filmpjes en foto's</h3>
      <p>Ze blijven op deze computer en gaan niet naar internet. Kies ze op de laptop die op de tv zit.</p>
      <div className="r-bar">
        <button type="button" disabled={bezig} onClick={() => kies.current.click()}>{bezig ? 'Bezig met bewaren' : "Kies filmpjes en foto's"}</button>
        <input ref={kies} className="kies-media" type="file" accept="video/*,image/*,audio/*,.mov" multiple hidden onChange={laad} />
      </div>
      {fout && <p className="r-meld" role="alert">{fout}</p>}
      {los.length > 0 && <p className="r-meld">Geen vraag gebruikt {los.join(', ')}. Klopt de naam?</p>}
      <ul className="r-lijst">
        {namen.map((naam) => (
          <li key={naam}>
            <span className="r-ant">
              <b>{naam}</b>
              <span className={`r-st ${stand[naam] === 'ja' ? 'ja' : 'weg'}`}>
                {{ ja: 'Klaar', nee: 'Speelt niet in deze browser. Zet het om naar H.264 of JPG', weg: 'Nog niet gekozen' }[stand[naam]]}
              </span>
            </span>
            {stand[naam] === 'ja' && !isKlank(naam) && (
              <span className="r-act">
                <button type="button" aria-label={`Pas ${naam} aan`} aria-expanded={open === naam} onClick={() => setOpen(open === naam ? null : naam)}>
                  {vraagVan(naam).bal ? 'Kerstbal' : vraagVan(naam).zoom ? 'Zoom' : 'Bekijk'}
                </button>
              </span>
            )}
          </li>
        ))}
      </ul>
      {open && namen.includes(open) && <Aanpassen key={open} naam={open} vraag={vraagVan(open)} onKlaar={() => setOpen(null)} />}
    </>
  )
}

// What the director should know before a question with a video or photo.
export function MediaMelding({ b }) {
  const namen = b.ronde && ['ronde', 'lees'].includes(b.fase) ? [...new Set((b.fase === 'lees' ? [b.vraag] : b.ronde.vragen).flatMap(bestandenVan))] : []
  const stand = useStatus(namen)
  const bestand = useBestand(b.vraag?.media?.[0])
  const plek = b.fase === 'lees' && bestand && mistPlek(b.vraag, bestand)
  const hier = magGeluid()
  // A blocked video, or a TV window that says beforehand it may not make sound.
  const [stil, setStil] = useState(false)
  const [blok, setBlok] = useState(false)
  useEffect(() => luister((m) => {
    if (m.soort === 'stil' || m.soort === 'geluid') setStil(m.soort === 'stil')
    else if (m.soort === 'tv') {
      setBlok(m.geluid === false)
      if (m.stand === 'weg') setStil(false)
    }
  }), [])
  const mis = namen.filter((n) => stand[n] && stand[n] !== 'ja')
  const youtube = useYouTube(b.vraag?.media?.map(youtubeId).find(Boolean))
  return (
    <>
      {youtube}
      {mis.length > 0 && <div className="r-meld"><b>Kan niet op tv:</b> {mis.join(', ')}. Kies de bestanden bij Quiz.</div>}
      {plek && <div className="r-meld"><b>Dit staat nog niet op tv.</b> Wijs eerst {plek} aan, bij Quiz.</div>}
      {(stil || blok) && <div className="r-meld"><b>De tv mag nog geen geluid maken.</b> {hier ? 'Het geluid van filmpjes komt daarom uit dit venster. Liever uit de tv? Klik één keer op het venster van de tv.' : 'Klik één keer op dit scherm, of op het venster van de tv.'}</div>}
    </>
  )
}
