// The two slides that open bit by bit: the rounds of tonight at the start, and
// who won at the end. Every bit is one click of the director. `regie.onth`
// counts them; at 0 the overview has not started and the finale only has its title.

// Everyone by place, best first; the same score shares a place.
export function plaatsen(spelers, score) {
  const rij = [...new Set(spelers.map(score))].sort((a, b) => b - a)
  return rij.map((punten) => ({
    punten,
    plek: spelers.filter((id) => score(id) > punten).length + 1,
    wie: spelers.filter((id) => score(id) === punten),
  }))
}

// What the clicks show: everyone below the top three from last to fourth, a
// drum roll, the third place, a drum roll for who is left, the winner, and all
// places together. Whoever is left stays unknown until the winner is there.
export function finaleStappen(groepen) {
  const rij = [{ s: 'begin' }]
  for (let g = groepen.length - 1; g > 1; g--) {
    // With two winners the next one down is already fourth.
    if (g < groepen.length - 1 && groepen[g].plek < 4 && groepen[g + 1].plek > 3) rij.push({ s: 'trom' })
    rij.push({ s: 'plek', g })
  }
  if (groepen.length > 1) rij.push({ s: 'duel' })
  return [...rij, { s: 'winnaar' }, { s: 'alles' }]
}

export function maakFinale(spelers, score, onth) {
  const groepen = plaatsen(spelers, score)
  const stappen = finaleStappen(groepen)
  const n = Math.min(stappen.length - 1, Math.max(0, onth))
  const nu = stappen[n]
  // Groups from this number on are on the TV.
  const vanaf = ['winnaar', 'alles'].includes(nu.s) ? 0 : Math.min(groepen.length, ...stappen.slice(0, n + 1).filter((x) => x.s === 'plek').map((x) => x.g))
  return { groepen, nu, n, vanaf, volgende: stappen[n + 1] || null, winnaars: groepen[0]?.wie || [], open: vanaf === 0 }
}
