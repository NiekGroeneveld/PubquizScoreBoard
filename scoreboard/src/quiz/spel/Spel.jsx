// A quiz evening: connects the stored game to the director, TV or phone.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SPELERS, zetSpelers } from '../spelers'
import { metGasten } from '../stijlen'
import { useWakker } from '../podium'
import { QUIZZEN } from '../quizzen'
import { maakActies } from './acties'
import { bewaarInhoud, leesBestand, leesGeheim, leesInhoud, maakGeheim, ontsleutel, versleutel } from './inhoud'
import { alleVragen, maakBeeld, maakQuiz, REGIE, titelVan, vraagVan } from './loop'
import { useToetsen, useTvVenster, volledig as vulScherm } from './Schermen'
import { isBrief, leesBrief, maakBrievenbus, openBrieven, schrijfBrief, sluitOp } from './slot'
import { naamVan, Thema } from './Beeld'
import { chatVoorTelefoon } from './Gesprek'
import Regie from './Regie'
import Telefoon from './Telefoon'
import Tv from './Tv'
import './spel.css'
import './regie.css'
import './tv.css'
import './nieuw.css'
import './sjabloon.css'
import './kaal.css'
import './telefoon.css'

const alle = () => SPELERS.map((s) => s.id)

// The questions: from this computer, or the encrypted copy in the game.
function useInhoud(gameId, data) {
  const [geheim, setGeheim] = useState(() => leesGeheim(gameId))
  const [inhoud, setInhoud] = useState(() => leesInhoud(gameId))
  const [fout, setFout] = useState('')
  const pakket = data.quiz.inhoud
  const gelezen = useRef(null)
  useEffect(() => {
    if (!pakket || !geheim || gelezen.current === pakket) return
    gelezen.current = pakket
    ontsleutel(pakket, geheim).then(
      (nieuw) => {
        bewaarInhoud(gameId, nieuw)
        setInhoud(nieuw)
      },
      () => setFout('Deze regielink hoort niet bij deze quiz.')
    )
  }, [gameId, pakket, geheim])
  return { inhoud, setInhoud, geheim, setGeheim, fout }
}

const adres = (gameId, mode, geheim, speler) => {
  const url = new URL(window.location.pathname, window.location.origin)
  url.search = `?game=${gameId}${mode ? `&mode=${mode}` : ''}`
  if (speler) url.searchParams.set('speler', speler)
  if (geheim) url.hash = `k=${geheim}`
  return url.toString()
}

const Melding = ({ kop, children }) => (
  <main className="start">
    <h1>{kop}</h1>
    {children}
  </main>
)

// Every picture is in memory before the first slide, so a slide never opens
// half empty when the wifi is slow or gone.
const geladen = []
export function useBeelden(stijl) {
  const [klaar, setKlaar] = useState(false)
  useEffect(() => {
    let weg = false
    const alles = [...Object.values(stijl.beeld), ...Object.values(stijl.quiz)].map((src) => {
      const img = new Image()
      img.src = src
      geladen.push(img)
      return img.decode().catch(() => {})
    })
    Promise.race([Promise.all(alles), new Promise((r) => setTimeout(r, 8000))]).then(() => !weg && setKlaar(true))
    return () => {
      weg = true
    }
  }, [stijl])
  return klaar
}

function TvVenster({ b, acties, joinUrl, stijl }) {
  const klaar = useBeelden(stijl)
  const [stil, setStil] = useState(true)
  useWakker()
  useTvVenster()
  // Keys, not buttons: the TV shows only slides.
  useToetsen(acties, {
    verder: ['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'],
    terug: ['ArrowLeft', 'ArrowUp', 'PageUp'],
  })
  useEffect(() => {
    const volledig = () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      else vulScherm()
    }
    const toets = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key.toLowerCase() !== 'f') return
      e.preventDefault()
      volledig()
    }
    let t
    const muis = () => {
      setStil(false)
      clearTimeout(t)
      t = setTimeout(() => setStil(true), 1500)
    }
    window.addEventListener('keydown', toets)
    window.addEventListener('dblclick', volledig)
    window.addEventListener('mousemove', muis)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', toets)
      window.removeEventListener('dblclick', volledig)
      window.removeEventListener('mousemove', muis)
    }
  }, [])
  if (!klaar) return <div className={`quiz kerstnacht ${stijl.klasse || ''}`} />
  return (
    <div className={stil ? 'stil' : ''}>
      <Tv b={b} joinUrl={joinUrl} />
    </div>
  )
}

function Leiding({ gameId, data, stijl, spel, offline, mode }) {
  const { inhoud, setInhoud, geheim, setGeheim, fout } = useInhoud(gameId, data)
  const quiz = useMemo(() => {
    if (!inhoud) return inhoud
    metGasten(stijl, inhoud.gasten)
    return maakQuiz(inhoud, naamVan)
  }, [inhoud, stijl])
  const eigenaar = !data.quiz.inhoud || geheim

  // Puts new questions in this game, readable only with the director's link.
  const plaats = useCallback(
    async (nieuw) => {
      const sleutel = geheim || maakGeheim(gameId)
      bewaarInhoud(gameId, nieuw)
      setInhoud(nieuw)
      setGeheim(sleutel)
      // The phones have to know who can play, so the names are not secret.
      zetSpelers(nieuw.spelers)
      spel.current.wijzig({ 'quiz/inhoud': await versleutel(nieuw, sleutel), 'quiz/spelers': nieuw.spelers || null, 'quiz/iconen': nieuw.iconen === false ? false : null, ...(nieuw.spelers && { name: titelVan(nieuw) }) })
    },
    [gameId, geheim, setInhoud, setGeheim, spel]
  )

  // The first time the director opens a game it gets the standard quiz.
  const begonnen = useRef(false)
  useEffect(() => {
    if (mode !== 'regie' || data.quiz.inhoud || begonnen.current) return
    begonnen.current = true
    plaats(leesInhoud(gameId) || QUIZZEN[data.stijl])
  }, [mode, data.quiz.inhoud, data.stijl, gameId, plaats])

  const acties = useMemo(
    () => quiz && maakActies({ quiz, spelers: alle(), naam: naamVan, lees: () => spel.current.nu(), wijzig: (d) => spel.current.wijzig(d) }),
    [quiz, spel]
  )
  // Phones only know what is in "nu", so it has to be there from the start.
  const heeftNu = Boolean(data.quiz.nu)
  useEffect(() => {
    if (mode === 'regie' && acties && !heeftNu) acties.ververs()
  }, [mode, acties, heeftNu])

  // Everyone's own drawing subject, and the exercises on their own card, locked
  // for the phone they are meant for.
  const { slot, geheim: verstuurd } = data.quiz
  const bezig = useRef(new Set())
  // A chat goes to the phones once its question is on the TV, not before. It is
  // locked like the rest, because the database is public.
  const stap = quiz?.loop[data.quiz.regie?.i ?? 0]
  const vraagNu = quiz && vraagVan(quiz, stap)
  const chatNu = vraagNu?.soort === 'wie' ? vraagNu.key : null
  useEffect(() => {
    if (mode !== 'regie' || !quiz || !slot) return
    for (const vraag of alleVragen(quiz)) {
      const geheimen = vraag.key === chatNu ? Object.fromEntries(Object.keys(slot).map((id) => [id, chatVoorTelefoon(vraag)])) : vraag.opdracht ? { [vraag.van]: JSON.stringify(vraag.opdrachten) } : vraag.geheim || {}
      for (const [id, tekst] of Object.entries(geheimen)) {
        const wat = `${vraag.key}/${id}`
        if (!slot[id] || verstuurd?.[vraag.key]?.[id]?.voor === slot[id] || bezig.current.has(wat)) continue
        bezig.current.add(wat)
        sluitOp(tekst, slot[id])
          .then((pakket) => spel.current.wijzig({ [`quiz/geheim/${wat}`]: { voor: slot[id], pakket } }))
          .catch((err) => console.error('Could not send the subject:', err))
          .finally(() => bezig.current.delete(wat))
      }
    }
  }, [mode, quiz, slot, verstuurd, spel, chatNu])

  // Exercises that players made up come in locked. The key is in the game too,
  // for whoever has the director's link: this screen and the TV.
  const { brief } = data.quiz
  const maakt = useRef(false)
  useEffect(() => {
    if (mode !== 'regie' || !geheim || !data.quiz.inhoud || brief || !data.verbonden || maakt.current) return
    maakt.current = true
    maakBrievenbus()
      .then(async ({ publiek, prive }) => spel.current.wijzig({ 'quiz/brief': { publiek, prive: await versleutel(prive, geheim) } }))
      .catch((err) => console.error('Could not make the key:', err))
      .finally(() => {
        maakt.current = false
      })
  }, [mode, geheim, brief, data.quiz.inhoud, data.verbonden, spel])
  const [, setGeopend] = useState(0)
  const dicht = [data.quiz.antw, data.quiz.vast]
    .flatMap((groep) => Object.entries(groep || {}))
    .filter(([key]) => key.endsWith('-bet'))
    .flatMap(([, wie]) => Object.values(wie).map((a) => a.v))
    .filter((v) => isBrief(v) && leesBrief(v) === undefined)
    .join(' ')
  useEffect(() => {
    if (!dicht || !brief || !geheim) return
    ontsleutel(brief.prive, geheim)
      .then((prive) => openBrieven(dicht.split(' '), prive))
      .then(() => setGeopend((n) => n + 1), (err) => console.error('Could not open an exercise:', err))
  }, [dicht, brief, geheim])

  // Another window can be a moment behind on the director's last step. An older
  // step never replaces a newer one, so the TV does not jump back and forth.
  const hoogste = useRef(REGIE)
  const regie = { ...REGIE, ...data.quiz.regie }
  if (regie.v >= hoogste.current.v || !data.quiz.regie) hoogste.current = regie

  if (!eigenaar || fout) {
    return (
      <Melding kop="Alleen voor de spelleider">
        <p>{fout || 'Open dit scherm met de regielink. Die staat op het scherm van de spelleider, bij Quiz.'}</p>
        <a className="knop" href={adres(gameId, 'speel')}>Doe mee als speler</a>
      </Melding>
    )
  }
  if (!quiz) return <Melding kop={mode === 'tv' ? 'Open eerst het regiescherm' : 'Quiz klaarzetten'} />

  const b = maakBeeld(quiz, data, alle(), hoogste.current)
  const links = { persoonlijk: (id) => adres(gameId, 'speel', null, id), speler: adres(gameId, 'speel'), regie: adres(gameId, 'regie', geheim), tv: adres(gameId, 'tv', geheim) }
  if (mode === 'tv') return <TvVenster b={hoogste.current.kijk == null ? b : acties.terugkijk(hoogste.current.kijk, data)} acties={acties} joinUrl={links.speler} stijl={stijl} />
  return (
    <Regie
      b={b}
      acties={acties}
      spel={spel}
      offline={offline}
      links={links}
      onZelf={brief && ((tekst) => schrijfBrief(tekst, brief.publiek))}
      onVersie={async (nieuw) => {
        await plaats(leesBestand(JSON.stringify(nieuw)))
        maakActies({ quiz: maakQuiz(nieuw, naamVan), spelers: alle(), naam: naamVan, lees: () => spel.current.nu(), wijzig: (d) => spel.current.wijzig(d) }).vervang(quiz)
      }}
      onBestand={async (tekst) => {
        const nieuw = leesBestand(tekst)
        await plaats(nieuw)
        // Other questions, so answers and points of the old ones are void.
        const straks = maakQuiz(nieuw, naamVan)
        maakActies({ quiz: straks, spelers: alle(), naam: naamVan, lees: () => spel.current.nu(), wijzig: (d) => spel.current.wijzig(d) }).opnieuw()
        return straks.rondes.reduce((n, r) => n + r.vragen.length, 0)
      }}
    />
  )
}

export default function Spel(props) {
  const thema = useMemo(() => ({ stijl: props.stijl }), [props.stijl])
  return (
    <Thema.Provider value={thema}>
      {props.mode === 'regie' || props.mode === 'tv' ? (
        <Leiding {...props} />
      ) : (
        <Telefoon gameId={props.gameId} data={props.data} quiz={props.spel} />
      )}
    </Thema.Provider>
  )
}
