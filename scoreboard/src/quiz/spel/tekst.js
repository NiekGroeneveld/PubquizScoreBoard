// Comparing what people type.
export const kaal = (t) =>
  String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')

// How many letters differ.
export function afstand(a, b) {
  let rij = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const vorige = rij
    rij = [i]
    for (let j = 1; j <= b.length; j++) {
      rij[j] = Math.min(vorige[j] + 1, rij[j - 1] + 1, vorige[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
  }
  return rij[b.length]
}
