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
    description: 'Christmas baubles on a velvet stage, with a points screen for your phone',
  },
  {
    id: 'vuurwerknacht',
    label: 'Vuurwerknacht',
    description: 'New Year rocket race, with a points screen for your phone',
  },
]

// These styles have their own page (quiz/), players and way of scoring.
const QUIZ_PAGE_STYLES = ['kerstnacht', 'vuurwerknacht']

export function hasQuizPage(style) {
  return QUIZ_PAGE_STYLES.includes(style)
}

export function quizPageUrl(gameId, readOnly = false) {
  const query = new URLSearchParams({ game: gameId })
  if (readOnly) query.set('mode', 'view')
  return `${import.meta.env.BASE_URL}quiz/?${query}`
}

// Rotating round-accent colors from the Quiz Night design system, applied to
// score columns and figures in the order players are displayed.
export const QUIZNIGHT_ACCENTS = ['#F5B841', '#E4572E', '#E14FA0', '#4FC978', '#5B9BF0']

export function quiznightAccentFor(index) {
  return QUIZNIGHT_ACCENTS[index % QUIZNIGHT_ACCENTS.length]
}
