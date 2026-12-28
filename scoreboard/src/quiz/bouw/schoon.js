// A quiz in the making has empty boxes. This leaves those out, so that what is
// left is the quiz as the program reads it.
const leeg = (x) => x == null || (typeof x === 'string' && !x.trim()) || (Array.isArray(x) && !x.length)
const net = (x) => (typeof x === 'string' ? x.trim() : x)
const vol = (rij) => (rij || []).map(net).filter((x) => !leeg(x))
const gevuld = (ding) => Object.fromEntries(Object.entries(ding).map(([k, x]) => [k, net(x)]).filter(([, x]) => !leeg(x)))

function schoonVraag(vraag) {
  const v = gevuld(vraag)
  if (v.bestanden) v.bestanden = vol(v.bestanden)
  for (const k of ['ook', 'opdrachten', 'hints']) if (v[k]) v[k] = vol(v[k])
  if (v.hintnamen && vol(v.hintnamen).length !== v.hints?.length) delete v.hintnamen
  if (v.opties) {
    // Only from the end: a letter in the answer counts on its place.
    v.opties = v.opties.map(net)
    while (v.opties.length && leeg(v.opties.at(-1))) v.opties.pop()
    if (!v.opties.length) delete v.opties
  }
  if (v.volgorde) {
    const rijen = v.volgorde.map((naam, i) => [net(naam), v.waarden?.[i]]).filter(([naam]) => !leeg(naam))
    v.volgorde = rijen.map(([naam]) => naam)
    if (rijen.some(([, n]) => leeg(n))) delete v.waarden
    else v.waarden = rijen.map(([, n]) => (Number.isFinite(Number(n)) ? Number(n) : net(n)))
    if (!v.waarden) delete v.balken
  }
  if (v.lijst) v.lijst = v.lijst.map((x) => (typeof x === 'string' ? x.trim() : gevuld({ ...x, ook: vol(x.ook) }))).filter((x) => !leeg(typeof x === 'string' ? x : x.naam))
  if (v.berichten) {
    v.berichten = v.berichten.filter((b) => !leeg(b[1]) || !leeg(b[3])).map((b) => {
      const rij = [b[0], net(b[1]) || '', leeg(b[2]) ? null : net(b[2]), b[3] || null]
      while (rij.length > 2 && rij.at(-1) == null) rij.pop()
      return rij
    })
  }
  for (const k of ['ook', 'opdrachten', 'hints']) if (v[k] && !v[k].length) delete v[k]
  return v
}

export function schoon(q) {
  const uit = Object.fromEntries(Object.entries(q).filter(([, x]) => !leeg(x)))
  if (q.spelers) uit.spelers = q.spelers.filter((s) => !leeg(s.naam)).map((s) => gevuld(s))
  uit.rondes = (q.rondes || []).map((ronde) => {
    const r = Object.fromEntries(Object.entries(ronde).map(([k, x]) => [k, net(x)]).filter(([, x]) => !leeg(x) && x !== false))
    for (const k of ['vragen', 'voorbeeld']) if (r[k]) r[k] = r[k].map(schoonVraag)
    if (r.geheim) r.geheim = Object.fromEntries(Object.entries(r.geheim).filter(([, x]) => !leeg(x)).map(([id, x]) => [id, x.trim()]))
    return r
  })
  return uit
}
