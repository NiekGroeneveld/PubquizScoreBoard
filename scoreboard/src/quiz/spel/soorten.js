// The kinds of rounds, on their own so that a script can use them too.
export const LETTERS = 'ABCDEFGHIJKLMNOP'
export const letter = (i) => LETTERS[i]

// A question in a round has a kind of its own (vraag.soort), which decides how
// people answer it: "hints", "opdracht" and "schets" are typed.
export const SOORTEN = ['wie', 'meer', 'keuze', 'wijs', 'tekst', 'hints', 'teken', 'rang', 'opdracht', 'schets', 'orde', 'lijst', 'video', 'foto']

// Multiple choice can have more than one right answer: goed is then a list of
// letters, and everyone picks that many. The answer is stored as "A,C,E".
export const goedeLetters = (vraag) => [vraag.goed].flat()

// Typing and multiple choice can be mixed in one round.
const MIX = ['tekst', 'keuze']
export const soortVan = (ronde, vraag) => (MIX.includes(ronde.soort) && MIX.includes(vraag.soort) ? vraag.soort : ronde.soort)
