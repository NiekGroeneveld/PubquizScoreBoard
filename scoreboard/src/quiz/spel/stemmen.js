// A quick vote: the director asks something at any moment, everyone taps on the
// phone, and the TV shows the result. The quiz stays where it is.

// `opties`: null votes for a player.
export const KLAAR = [
  ['Wie wint vanavond?', null],
  ['Wie is het meest dronken?', null],
  ['Wie zat er het verst naast?', null],
  ['Telt dit goed?', ['Ja', 'Nee']],
  ['Tijd voor pauze?', ['Ja', 'Nee']],
]

// The vote that is on now, with who voted what.
export function stemming(q, spelers) {
  const { poll } = q
  if (!poll) return null
  const van = q.pollstem?.[poll.id] || {}
  const keuzes = poll.opties ? poll.opties.map((tekst, i) => ({ k: `${i}`, tekst })) : spelers.map((id) => ({ k: id, speler: id }))
  const alle = keuzes.map((x) => ({ ...x, wie: spelers.filter((id) => van[id] === x.k) }))
  const meest = Math.max(1, ...alle.map((x) => x.wie.length))
  return {
    ...poll, alle, meest,
    heeft: (id) => van[id] != null,
    n: spelers.filter((id) => van[id] != null).length,
    winnaars: alle.filter((x) => x.wie.length === meest),
  }
}
