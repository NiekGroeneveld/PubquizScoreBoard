import { figuurVan } from './figuren'
import { op } from './plaatjes'
import { eigenLijst, SPELERS } from './spelers'
import { maakStijl } from './stijl'

const kerst = op(import.meta.glob('./beeld/kerst/*.webp', { eager: true, import: 'default' }))
const nieuw = op(import.meta.glob('./beeld/nieuw/*.webp', { eager: true, import: 'default' }))
const kerstQuiz = op(import.meta.glob('./beeld/kerst-quiz/*.webp', { eager: true, import: 'default' }))
const nieuwQuiz = op(import.meta.glob('./beeld/nieuw-quiz/*.webp', { eager: true, import: 'default' }))

const vuurwerk = maakStijl(false, nieuw)

export const STIJLEN = {
  kerstnacht: {
    label: 'Kerstnacht',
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
  vuurwerknacht: {
    label: 'Vuurwerknacht',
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
}

// The style with the players of the game that is open.
export function stijlVoor(thema) {
  const stijl = STIJLEN[thema] || STIJLEN.kerstnacht
  if (!eigenLijst()) return stijl
  const beeld = Object.fromEntries(SPELERS.map((s) => [s.id, figuurVan(s)]))
  return { ...stijl, beeld, ...maakStijl(!stijl.raket, beeld), ...(stijl.raket && { sneeuw: stijl.sneeuw }) }
}
