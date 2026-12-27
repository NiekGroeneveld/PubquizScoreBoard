import { maakStijl } from './stijl'

const op = (bestanden) =>
  Object.fromEntries(
    Object.entries(bestanden).map(([pad, url]) => [pad.split('/').pop().replace('.webp', ''), url])
  )

const kerst = op(import.meta.glob('./beeld/kerst/*.webp', { eager: true, import: 'default' }))
const nieuw = op(import.meta.glob('./beeld/nieuw/*.webp', { eager: true, import: 'default' }))
const kerstQuiz = op(import.meta.glob('./beeld/kerst-quiz/*.webp', { eager: true, import: 'default' }))

export const STIJLEN = {
  kerstnacht: {
    label: 'Kerstnacht',
    editie: 'Kersteditie 2026',
    beeld: kerst,
    // Pictures for the slides. Only the Christmas edition has slides so far.
    quiz: kerstQuiz,
    decor: kerst.gordijn,
    hoogte: (f) => 585 - f * 385,
    ...maakStijl(true, kerst),
  },
  vuurwerknacht: {
    label: 'Vuurwerknacht',
    editie: 'Oudejaarseditie 2026',
    beeld: nieuw,
    decor: nieuw.skyline,
    hoogte: (f) => 660 - f * 400,
    ...maakStijl(false, nieuw),
  },
}
