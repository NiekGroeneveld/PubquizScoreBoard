// A setting that changes shows for a moment at the top in the middle: every
// setting on the director's screen, and the rules of the game on the TV too.
import { useEffect, useRef, useState } from 'react'
import { getal, INST, isRondeDubbel, puntenVan, puntVelden, rondeKeuzes } from './afspraken'

const TIJD = 4000
const punten = (n) => (n === 1 ? '1 punt' : `${getal(n)} ${n < 1 ? 'punt' : 'punten'}`)
const aan = (wat, meer) => (v) => `${wat} ${meer ? 'staan' : 'staat'} ${v ? 'aan' : 'uit'}`

// What the players notice. The TV shows these as well.
const SPEL = {
  snel: (v) => (v ? `Bonus voor de snelste: ${punten(v)}` : 'Geen bonus meer voor de snelste'),
  zeker: (v) => (v ? `Trivia: ${punten(v)} voor wie als eerste bevestigt` : 'Bevestigen bij trivia staat uit'),
  zekerGoed: (v) => (v ? 'De bonus is alleen voor een goed antwoord' : 'De bonus is voor wie het eerst bevestigt, goed of fout'),
  zekerTerug: (v) => (v ? 'Een bevestigd antwoord terugnemen mag' : 'Een bevestigd antwoord staat vast'),
  zekerStraf: (v) => (v ? `Een bevestigd antwoord terugnemen kost ${punten(v)}` : 'Een bevestigd antwoord terugnemen is gratis'),
  min: (v) => (v ? `Fout antwoord: ${punten(v)} eraf` : 'Geen minpunten meer'),
  meteen: (v) => (v ? 'Antwoorden mag zodra de vraag op tv staat' : 'Antwoorden mag als de spelleider het zegt'),
  auto: (v) => (v ? `${v} tellen per vraag` : 'Geen vaste tijd meer per vraag'),
  vast: (v) => (v ? 'Je antwoord is meteen definitief' : 'Je antwoord veranderen mag weer'),
  anoniem: (v) => (v ? 'Antwoorden komen zonder naam op tv' : 'Antwoorden komen met naam op tv'),
  standDicht: (v) => (v ? 'De stand blijft geheim tot het einde' : 'De stand komt weer na elke ronde'),
  lijst: (v) => (v === 'typ' ? 'Lijsten: samen raden op de telefoon' : 'Lijsten: om de beurt, hardop'),
  lijstLevens: (v) => (v ? `Samen raden met ${v} ${v === 1 ? 'leven' : 'levens'}` : 'Samen raden zonder levens'),
  lijstEen: (v) => `Nummer 1 van een lijst telt ${v ? 'dubbel' : 'gewoon'}`,
  lijstClaim: (v) => (v ? 'Wie een antwoord als eerste typt, krijgt het punt' : 'Elk goed antwoord in de lijst telt'),
  lijstTijd: (v) => (v ? `${v} tellen om een lijst te typen` : 'Geen vaste tijd meer om een lijst te typen'),
  reeks: aan('Vlammetjes', true),
}
// What only the director has to know.
const REGIE = {
  voorbeeld: aan('Voorbeeldvragen', true),
  emoji: aan('Emoji van de telefoons', true),
  geven: (v) => (v === 'zelf' ? 'Jij geeft de punten zelf' : 'Punten komen vanzelf bij het goede antwoord'),
  poort: (v) => (v ? 'Eerst punten geven, dan pas door' : 'Doorgaan zonder punten mag'),
  toon: (v) => (v === 'een' ? 'Antwoorden komen één voor één' : 'Antwoorden komen allemaal tegelijk'),
  tel: (v) => `Aftellen duurt ${v} tellen`,
  lijstLive: (v) => (v === 'naam' ? 'Op tv: ook het antwoord terwijl ze typen' : 'Op tv: alleen dat het geraden is'),
  lijstWie: (v) => (v === 'eind' ? 'Wie het goed had: zodra de lijst open is' : v ? 'Wie het goed had: meteen op tv' : 'Wie het goed had: nooit op tv'),
  filmStil: (v) => `Geluid van de filmpjes staat ${v ? 'uit' : 'aan'}`,
  figuren: (v) => (v ? 'Tv en telefoons tonen de figuren' : 'Tv en telefoons tonen alleen namen'),
  beweegt: aan('Bewegende achtergrond'),
  effecten: aan('Geluidseffecten', true),
  kerst: aan('Muziek op de achtergrond'),
}

const anders = (a, b) => JSON.stringify(a ?? null) !== JSON.stringify(b ?? null)

// The change between two moments, in one line. Null when nothing changed that
// this screen has to tell.
function verschil(oud, nu, rondes, tv) {
  const wat = tv ? SPEL : { ...SPEL, ...REGIE }
  const k = Object.keys(wat).find((x) => anders(oud[x], nu[x]))
  if (k) return wat[k](nu[k])
  for (const [r, ronde] of rondes.entries()) {
    if (isRondeDubbel(oud, r) !== isRondeDubbel(nu, r)) return `${ronde.naam} · ${isRondeDubbel(nu, r) ? 'dubbele punten' : 'weer gewone punten'}`
    const eigen = (x) => x.ronde?.[`r${r}`] || {}
    const zelf = rondeKeuzes(ronde).find((x) => wat[x] && anders(eigen(oud)[x], eigen(nu)[x]))
    if (zelf) return `${ronde.naam} · ${wat[zelf](eigen(nu)[zelf] ?? nu[zelf])}`
    const [voor, na] = [puntenVan(oud, ronde, r), puntenVan(nu, ronde, r)]
    const velden = puntVelden(ronde).filter(([veld]) => voor[veld] !== na[veld])
    if (velden.length === 1) return `${ronde.naam} · ${velden[0][1]}: ${punten(na[velden[0][0]])}`
    if (velden.length) return `${ronde.naam} · ${nu.per?.[`r${r}`] ? 'andere punten' : 'punten weer zoals het was'}`
    const n = ronde.vragen.findIndex((v) => anders(oud.lijstPer?.[v.key], nu.lijstPer?.[v.key]))
    if (n >= 0 && nu.lijstPer?.[ronde.vragen[n].key]) return nu.lijstPer[ronde.vragen[n].key] === 'typ' ? 'Deze lijst: samen raden op de telefoon' : 'Deze lijst: om de beurt, hardop'
  }
  return null
}

// One message at a time: a new change takes the place of the one before.
export default function Melding({ b, geluid, className }) {
  const stand = { ...INST, ...b.regie.inst, figuren: b.data.quiz.iconen !== false, beweegt: !b.regie.kalm, effecten: geluid?.effecten, kerst: geluid?.kerst }
  const nu = JSON.stringify(stand)
  const vorig = useRef(stand)
  const [bericht, setBericht] = useState(null)
  useEffect(() => {
    const tekst = verschil(vorig.current, stand, b.quiz.rondes, !geluid)
    vorig.current = stand
    if (tekst) setBericht((x) => ({ tekst, n: (x?.n || 0) + 1 }))
    // Only when a setting changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nu])
  useEffect(() => {
    if (!bericht) return
    const t = setTimeout(() => setBericht(null), TIJD)
    return () => clearTimeout(t)
  }, [bericht])
  if (!geluid) return bericht && <p className={className} key={bericht.n}>{bericht.tekst}</p>
  return <div className={className} role="status">{bericht && <p key={bericht.n}>{bericht.tekst}</p>}</div>
}
