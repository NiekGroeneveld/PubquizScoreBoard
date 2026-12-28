// The typefaces a player can have in a quiz with name plates. As many as there
// are places in a quiz, so everyone has one of their own. The order is the one
// they are handed out in: the first few differ the most.
// [family, size compared to the others, style and weight, letter spacing]
export const LETTERTYPES = {
  rond: ['Titan One', 1, '400'],
  pixel: ['Press Start 2P', 0.72, '400'],
  sierlijk: ['Bodoni Moda', 1.12, 'italic 800'],
  smal: ['Anton', 1.08, '400', 3],
  schrift: ['Playwrite NL', 0.82, '400'],
  blok: ['Alfa Slab One', 0.94, '400', 2],
  neon: ['Tilt Neon', 1.08, '400'],
  romeins: ['Cinzel Decorative', 0.96, '900'],
  vaart: ['Kanit', 1.08, 'italic 900'],
  dik: ['Chango', 0.84, '400'],
  western: ['Holtwood One SC', 0.82, '400'],
  strak: ['Familjen Grotesk', 1.04, '700'],
}
export const LETTERNAMEN = Object.keys(LETTERTYPES)
