import { figuurVan } from './figuren'
import { op } from './plaatjes'
import { eigenLijst, SPELERS, zetGasten } from './spelers'
import { maakStijl } from './stijl'

const kerst = op(import.meta.glob('./beeld/kerst/*.webp', { eager: true, import: 'default' }))
const nieuw = op(import.meta.glob('./beeld/nieuw/*.webp', { eager: true, import: 'default' }))
const kerstQuiz = op(import.meta.glob('./beeld/kerst-quiz/*.webp', { eager: true, import: 'default' }))
const eigen = op(import.meta.glob('./beeld/sjablonen/*.webp', { eager: true, import: 'default' }))
const nieuwQuiz = op(import.meta.glob('./beeld/nieuw-quiz/*.webp', { eager: true, import: 'default' }))

const vuurwerk = maakStijl(false, nieuw)

// The backgrounds, and the other pictures: objects that go with a round.
const DECOR_NIEUW = { dak: 'Dak met vuurwerk', club: 'Zaal met gordijn', kamer: 'Huiskamer', gracht: 'Gracht', skyline: 'Huisjes' }
const DECOR_KERST = { gordijn: 'Gordijn', takken: 'Takken', dorp: 'Dorp', haard: 'Haard', kanaal: 'Kanaal', diner: 'Diner', bergtop: 'Bergtop', ijs: 'IJs', comedy: 'Podium' }
const los = (beelden, decors) => Object.fromEntries(Object.entries(beelden).filter(([n]) => !decors[n] && !n.startsWith('cadeau')))
const dingen = los(nieuwQuiz, DECOR_NIEUW)
const kerstDingen = los(kerstQuiz, DECOR_KERST)

// A template style: flat, with its own backgrounds (scripts/maak-decors.mjs) and
// looks (spel/sjabloon.css). People are behind a card that opens, and the scores
// are towers. `decors`: { name: label }, the first one is also the cover.
function sjabloon(id, { decors, props, sneeuwt, ...rest }) {
  const plek = (naam) => eigen[`${id}-${naam}`]
  const namen = Object.keys(decors)
  const beeld = sneeuwt ? kerst : nieuw
  const bouw = maakStijl(Boolean(sneeuwt), beeld)
  // A quiz can change its style, and then its rounds still have the backgrounds
  // of the old one. Each of those gets a fixed one of these.
  const anders = Object.fromEntries([...Object.keys(DECOR_NIEUW), ...Object.keys(DECOR_KERST)].map((n, i) => [n, plek(namen[(i + 1) % namen.length])]))
  return {
    klasse: `sjabloon ${id}`,
    toren: true,
    sneeuwt,
    beeld,
    quiz: { ...anders, ...props, ...Object.fromEntries(namen.map((n) => [n, plek(n)])) },
    decors,
    decor: plek(namen[0]),
    hoogte: (f) => 640 - f * 400,
    ...bouw,
    // Snow or gold dust, the same on every slide.
    ...(sneeuwt ? { goud: bouw.sneeuw } : { sneeuw: bouw.goud }),
    ...rest,
  }
}

// In the order of the start page and the maker. `groep`: what it is for.
export const STIJLEN = {
  kerstnacht: {
    label: 'Kerstnacht',
    groep: 'Kerst',
    wat: 'Rood gordijn, goud en sneeuw. De spelers hangen als kerstballen in de stand.',
    decors: DECOR_KERST,
    editie: 'Kersteditie',
    beeld: kerst,
    // Pictures for the slides: props and backgrounds.
    quiz: kerstQuiz,
    prop: 'boom',
    plaat: 'ronde-2',
    decor: kerst.gordijn,
    hoogte: (f) => 585 - f * 385,
    ...maakStijl(true, kerst),
  },
  kersttrui: sjabloon('kersttrui', {
    label: 'Kersttrui 2026',
    groep: 'Kerst',
    wat: 'Het hele scherm is gebreid. Hoe meer punten, hoe langer je sjaal.',
    editie: 'Kersteditie 2026',
    decors: { noors: 'Noorse trui', dennen: 'Dennenbos', dorpje: 'Dorpje', ruiten: 'Ruiten' },
    props: { ...dingen, ...kerstDingen },
    prop: 'boom',
    plaat: 'ronde-2',
    sneeuwt: true,
  }),
  vuurwerknacht: {
    label: 'Vuurwerknacht',
    groep: 'Oud en nieuw',
    wat: 'Neon boven een donkere stad. In de stand schiet iedereen omhoog als vuurpijl.',
    decors: DECOR_NIEUW,
    editie: 'Oudejaarseditie',
    // The look of the slides, the phones and the director: nieuw.css.
    klasse: 'nieuw',
    beeld: nieuw,
    quiz: { ...nieuwQuiz, skyline: nieuw.skyline },
    prop: 'knaller',
    plaat: 'plaat',
    // Rockets instead of gifts and baubles.
    raket: nieuw.vuurpijl,
    decor: nieuw.skyline,
    hoogte: (f) => 660 - f * 400,
    ...vuurwerk,
    // It never snows here.
    sneeuw: vuurwerk.goud,
  },
  middernacht: sjabloon('middernacht', {
    label: 'Middernacht',
    groep: 'Oud en nieuw',
    wat: 'Nog één minuut. Gouden lijnen uit de jaren twintig, en torens voor de punten.',
    editie: 'Oudejaarseditie',
    decors: { twaalf: 'De klok', stad: 'Stad', waaiers: 'Waaiers', bubbels: 'Bubbels' },
    props: dingen,
    prop: 'fles',
    plaat: 'plaat',
  }),
  quizavond: sjabloon('quizavond', {
    label: 'Quizavond',
    groep: 'Het hele jaar',
    wat: 'De warme kleuren van Quiz Night op het scorebord, met blokken voor de punten.',
    editie: 'Pubquiz',
    decors: { lampen: 'Lampen', cirkels: 'Bogen', vragen: 'Vraagtekens', blokken: 'Blokken' },
    props: dingen,
    prop: 'vraag',
    plaat: 'plaat',
  }),
  zeshoek: sjabloon('zeshoek', {
    label: 'Neon zeshoek',
    groep: 'Het hele jaar',
    wat: 'Felle zeshoeken op zwart, zoals het eerste scorebord.',
    editie: 'Pubquiz',
    decors: { raat: 'Zeshoeken', podium: 'Podium', tunnel: 'Tunnel' },
    props: dingen,
    prop: 'beker',
    plaat: 'plaat',
  }),
}
// Only the first Christmas edition has music of its own.
export const eigenMuziek = (thema) => (STIJLEN[thema] ? thema : 'kerstnacht') === 'kerstnacht'

// Gives people who do not play a face as well.
export function metGasten(stijl, lijst) {
  for (const s of zetGasten(lijst)) stijl.beeld[s.id] ??= figuurVan(s)
}

// The style with the players of the game that is open.
// `kaal`: a quiz without icons (`"iconen": false`). Then everyone is a
// plate with their name, in their own colour and typeface, and the slides have no figures, gifts, rockets or other pictures (see spel/kaal.css).
export function stijlVoor(thema, kaal) {
  const stijl = STIJLEN[thema] || STIJLEN.kerstnacht
  if (!eigenLijst() && !kaal) return stijl
  const beeld = eigenLijst() ? Object.fromEntries(SPELERS.map((s) => [s.id, figuurVan(s)])) : stijl.beeld
  return {
    ...stijl,
    beeld,
    ...maakStijl(stijl.toren ? Boolean(stijl.sneeuwt) : !stijl.raket, beeld, kaal),
    ...(stijl.raket && { sneeuw: stijl.sneeuw }),
    ...(stijl.toren && { sneeuw: stijl.sneeuw, goud: stijl.goud }),
    ...(kaal && { kaal, klasse: `${stijl.klasse || ''} kaal`.trim() }),
  }
}
