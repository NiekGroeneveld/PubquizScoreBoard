import { figuurVan } from './figuren'
import { op } from './plaatjes'
import { eigenLijst, SPELERS, zetGasten } from './spelers'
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
    ...maakStijl(!stijl.raket, beeld, kaal),
    ...(stijl.raket && { sneeuw: stijl.sneeuw }),
    ...(kaal && { kaal, klasse: `${stijl.klasse || ''} kaal`.trim() }),
  }
}
