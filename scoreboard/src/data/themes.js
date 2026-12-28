export const BOARD_STYLES = [
  {
    id: 'hexagonal',
    label: 'Hexagonal',
    description: 'Neon hex photo tiles on black',
  },
  {
    id: 'quiznight',
    label: 'Quiz Night',
    description: 'Warm dark cards, gold & round accents',
  },
  {
    id: 'kerstnacht',
    label: 'Kerstnacht',
    description: 'A complete Christmas quiz: slides for the TV, players on their phones, you direct',
  },
  {
    id: 'vuurwerknacht',
    label: 'Vuurwerknacht',
    description: 'A complete New Year quiz: slides for the TV, players on their phones, you direct',
  },
]

// These styles have their own page (quiz/), players and way of scoring.
const QUIZ_PAGE_STYLES = ['kerstnacht', 'vuurwerknacht']
// Of those, the ones with a full quiz: a new game opens on the director screen.
export const HAS_DIRECTOR = ['kerstnacht', 'vuurwerknacht']

export function hasQuizPage(style) {
  return QUIZ_PAGE_STYLES.includes(style)
}

export function quizPageUrl(gameId, mode) {
  const query = new URLSearchParams({ game: gameId })
  if (mode) query.set('mode', mode)
  return `${import.meta.env.BASE_URL}quiz/?${query}`
}

// Rotating round-accent colors from the Quiz Night design system, applied to
// score columns and figures in the order players are displayed.
export const QUIZNIGHT_ACCENTS = ['#F5B841', '#E4572E', '#E14FA0', '#4FC978', '#5B9BF0']

export function quiznightAccentFor(index) {
  return QUIZNIGHT_ACCENTS[index % QUIZNIGHT_ACCENTS.length]
}
