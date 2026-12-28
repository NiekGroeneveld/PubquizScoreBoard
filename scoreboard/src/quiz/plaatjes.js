// Pictures by their name: "./beeld/platen/kies.webp" becomes kies.
export const op = (bestanden) =>
  Object.fromEntries(Object.entries(bestanden).map(([pad, url]) => [pad.split('/').pop().replace('.webp', ''), url]))

// Pictures every quiz can use by name, instead of a file: as a hint, next to a
// question or in a photo round.
export const PLATEN = op(import.meta.glob('./beeld/platen/*.webp', { eager: true, import: 'default' }))
