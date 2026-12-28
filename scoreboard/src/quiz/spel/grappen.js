// Small extras for the director. `punten`: what one player gets, two numbers
// are a surprise in between. Without it, it is only for the fun.
export const GRAPPEN = {
  grappig: { naam: 'Grappigste antwoord', icoon: '😂', punten: 1, klank: 'grappig' },
  bijna: { naam: 'Bijna goed', icoon: '🤏', punten: 1, klank: 'punten' },
  cadeau: { naam: 'Verrassingscadeau', icoon: '🎁', punten: [1, 3], klank: 'cadeau' },
  kolen: { naam: 'Een zak kolen', icoon: '🪨', punten: -1, klank: 'kolen' },
  applaus: { naam: 'Applaus', icoon: '👏', klank: 'applaus' },
  trom: { naam: 'Tromgeroffel', icoon: '🥁', klank: 'trom' },
}
export const zoveel = ({ punten }) => (Array.isArray(punten) ? punten[0] + Math.floor(Math.random() * (punten[1] - punten[0] + 1)) : punten || 0)
export const GRAPTIJD = 4200
