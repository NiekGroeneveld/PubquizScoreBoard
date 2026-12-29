// One question played in memory, to see it on the TV and a phone while it is
// being made. It is a real evening (acties.js), only without a database: the
// other players answer by themselves.
import { pasToe, telPunten } from '../opslag'
import { SPELERS, spelersVan, zetSpelers } from '../spelers'
import { maakActies } from '../spel/acties'
import { chatVoorTelefoon } from '../spel/Gesprek'
import { check } from '../spel/inhoud'
import { schrijfRij } from '../spel/lijst'
import { alleVragen, filmEerst, goedeLetters, heelFilm, hintsOpen, invoerKey, kandidaten, letter, maakQuiz, REGIE, schrijf, SPANNING, vraagVan } from '../spel/loop'
import { sluitOp } from '../spel/slot'
import { vooraf } from '../spel/vooraf'
import { schoon } from './schoon'
import { SOORT } from './soorten'

/* ---------- the quiz so far, with something in every empty box ---------- */
const VRAAG = 'Hier komt je vraag'
const vulGaten = (soort, v, ruw, spelers) => {
  const een = spelers[0].id
  const uit = { ...v }
  if (!['hints', 'wie', 'meer', 'opdracht'].includes(soort)) uit.vraag ||= VRAAG
  if (ruw.opties) {
    uit.opties = ruw.opties.map((o, i) => o.trim() || `Antwoord ${letter(i)}`)
    if (!goedeLetters(uit).length || goedeLetters(uit).some((x) => !uit.opties[x?.charCodeAt?.(0) - 65])) uit.goed = 'A'
  } else if (['tekst', 'hints', 'foto', 'video'].includes(soort) && !uit.bestanden) uit.goed ??= 'Het goede antwoord'
  if (soort === 'foto' || soort === 'video') {
    if (ruw.bestanden) uit.bestanden = ruw.bestanden.map((x, i) => x || `Foto ${letter(i)}`)
    else uit.bestand ||= soort === 'foto' ? 'De foto' : 'Het filmpje'
    if (uit.begin >= uit.stop) delete uit.stop
  }
  if (soort === 'hints') {
    uit.hints = ruw.hints.map((x) => x || '❓')
    delete uit.hintnamen
  }
  if (soort === 'wie') uit.berichten = uit.berichten?.length ? uit.berichten : [[ruw.berichten?.[0]?.[0] || een, 'Hier komt een bericht']]
  if (soort === 'meer') {
    uit.lied ||= 'Naam van het nummer'
    if (!Object.keys(uit.goed || {}).length) uit.goed = { [een]: 1 }
  }
  if (soort === 'rang') {
    uit.volgorde = ruw.volgorde.map((x, i) => x || `Plek ${i + 1}`)
    if (uit.waarden?.length !== uit.volgorde.length || !uit.waarden.every((n, i) => n > 0 && (!i || n <= uit.waarden[i - 1]))) {
      delete uit.waarden
      delete uit.balken
    }
  }
  if (soort === 'lijst') uit.lijst = ruw.lijst.map((x, i) => (typeof x === 'string' ? x.trim() : x.naam?.trim()) ? x : { naam: `Antwoord ${i + 1}` })
  if (soort === 'opdracht') uit.opdrachten = ruw.opdrachten.map((x, i) => x || `Opdracht ${letter(i)}`)
  return uit
}

// `doel` is what is being edited: { r, q }, { r, x } for an example, { r } for
// the title of a round, or nothing for the first slide. Other questions that are
// not ready are left out. Throws with what is missing if there is nothing to show.
export function proefInhoud(q, doel) {
  const spelers = q.spelers?.map((s, i) => ({ ...s, naam: s.naam?.trim() || `${q.teams ? 'Team' : 'Speler'} ${i + 1}` }))
  const net = schoon({ ...q, naam: q.naam?.trim() || 'Jouw quiz', ...(spelers && { spelers }), muziek: undefined })
  const wie = spelersVan(net)
  const basis = { ...net, rondes: undefined }
  const mag = (ronde) => {
    try {
      check({ ...basis, rondes: [ronde] })
      return true
    } catch {
      return false
    }
  }
  let plek = null
  const rondes = net.rondes.map((ronde, r) => {
    const { vragen = [], voorbeeld = [], ...kop } = { ...ronde, naam: ronde.naam || SOORT[ronde.soort]?.naam || 'Ronde' }
    // A round without questions still counts: the next one keeps its number.
    const leeg = { soort: 'orde', naam: kop.naam, prop: kop.prop, decor: kop.decor, kleur: kop.kleur, uitleg: kop.uitleg }
    const hier = doel?.r === r
    if (kop.soort === 'orde') return kop
    if (kop.soort === 'schets') {
      const geheim = Object.fromEntries(wie.filter((s) => s.id !== net.spelleider).map((s) => [s.id, kop.geheim?.[s.id] || 'Iets geheims']))
      return hier ? { ...kop, geheim } : mag(kop) ? kop : leeg
    }
    const kies = (rij, veld, nummer) => rij.flatMap((v, i) => {
      const deze = hier && doel[nummer] === i
      const los = (x) => ({ ...kop, vragen: veld === 'vragen' ? [x] : [{ soort: 'keuze', vraag: 'x', opties: ['a', 'b'], goed: 'A' }], ...(veld === 'voorbeeld' && { soort: 'keuze', inzet: undefined, voorbeeld: [{ ...x, soort: x.soort || kop.soort }] }) })
      if (mag(los(v))) return [{ v, deze }]
      if (!deze) return []
      const vol = vulGaten(v.soort || kop.soort, v, q.rondes[r][veld][i], wie)
      // Still wrong: this says what.
      if (!mag(los(vol))) check({ ...basis, rondes: [los(vol)] })
      return [{ v: vol, deze }]
    })
    const echt = kies(vragen, 'vragen', 'q')
    const oefen = kies(voorbeeld, 'voorbeeld', 'x')
    if (hier && doel.q != null) plek = echt.findIndex((x) => x.deze)
    if (hier && doel.x != null) plek = oefen.findIndex((x) => x.deze)
    if (!echt.length && !oefen.length) return leeg
    return { ...kop, vragen: echt.map((x) => x.v), voorbeeld: oefen.map((x) => x.v) }
  })
  const v = doel?.q != null ? q.rondes[doel.r]?.vragen?.[doel.q] : doel?.x != null ? q.rondes[doel.r]?.voorbeeld?.[doel.x] : null
  const kaal = v && 'bestand' in v && !v.bestand
  return { inhoud: { ...net, rondes }, plek, let: kaal ? `Er is nog geen ${(v.soort || q.rondes[doel.r].soort) === 'foto' ? 'foto' : 'filmpje'} gekozen` : '' }
}

/* ---------- what the others answer ---------- */
const TEKENING = [
  [{ k: '#A80E22', w: 9, p: [60, 60, 200, 220, 330, 70] }, { k: '#2F7BFF', w: 9, p: [100, 240, 300, 240] }],
  [{ k: '#15803D', w: 9, p: [80, 230, 200, 60, 320, 230, 80, 230] }, { k: '#D9A400', w: 9, p: [200, 60, 200, 20] }],
  [{ k: '#2F7BFF', w: 9, p: [90, 90, 90, 220, 310, 220, 310, 90, 90, 90] }, { k: '#A80E22', w: 9, p: [150, 150, 250, 150] }],
].map((t) => JSON.stringify(t))
const draai = (rij, n) => rij.map((_, i) => rij[(i + n) % rij.length])

function verzin(b, id) {
  const { st, vraag, spelers } = b
  const i = spelers.indexOf(id)
  // Two of every three know it.
  const weet = i % 3 !== 1
  if (st.s === 'inzet') return String(1 + (i % 3))
  if (st.f === 'stem') return spelers[(i + 1) % Math.min(3, spelers.length)] === id ? spelers[(i + 2) % spelers.length] : spelers[(i + 1) % Math.min(3, spelers.length)]
  if (b.lijst) return schrijfRij([...vraag.regels.filter((_, n) => (n + i) % 3 === 0).map((x) => x.naam), ...(weet ? [] : ['Geen idee'])])
  switch (vraag.soort) {
    case 'keuze': {
      const goed = goedeLetters(vraag)
      const alle = vraag.opties.map((_, n) => letter(n))
      return [...(weet ? goed : draai(alle, alle.indexOf(goed[0]) + 1).slice(0, goed.length))].sort().join(',')
    }
    case 'wie': {
      const kan = vraag.namen || SPELERS.map((s) => s.id)
      return schrijf('wie', weet ? vraag.goed : draai(kan, i).slice(0, vraag.goed.length))
    }
    case 'meer':
      return schrijf('meer', weet ? vraag.goed : draai(SPELERS.map((s) => s.id), i).slice(0, vraag.goed.length))
    case 'rang':
      return schrijf('rang', weet ? vraag.goed : draai(kandidaten(vraag), 1).slice(0, vraag.goed.length))
    case 'wijs':
      return spelers[weet ? 0 : i]
    case 'teken':
      return TEKENING[i % TEKENING.length]
    default:
      return weet ? vraag.goed : 'Geen idee'
  }
}

/* ---------- the evening ---------- */
export const FASEN = { film: 'Filmpje', vraag: 'Vraag', teken: 'Tekenen', antw: 'Antwoorden', goed: 'Goed antwoord' }
const faseVan = (b) => (b.kijkt ? 'film' : b.fase === 'lijst' ? (b.lijst.toon ? 'goed' : 'vraag') : b.fase === 'open' && b.vraag.soort === 'teken' ? 'teken' : ['lees', 'open'].includes(b.fase) ? 'vraag' : ['dicht', 'antw', 'stem'].includes(b.fase) ? 'antw' : b.fase === 'goed' ? 'goed' : null)

// `eerder`: the evening before this one, so the phone in view stays joined.
export function maakProef({ inhoud, plek }, doel, eerder, meld) {
  zetSpelers(inhoud.spelers)
  const naam = (id) => [...spelersVan(inhoud), ...(inhoud.gasten || [])].find((s) => s.id === id)?.naam || id
  const quiz = maakQuiz(inhoud, naam)
  const ids = SPELERS.map((s) => s.id)
  let data
  let vorige = []
  const zetData = (q) => {
    data = { naam: quiz.titel, scores: telPunten(q), regels: [], nietMee: {}, quiz: q, bekend: true, wacht: 0, verbonden: true, verschil: 0 }
  }
  const wijzig = (w) => {
    zetData(pasToe({ quiz: data.quiz }, w).quiz)
    vergrendel()
    meld()
  }
  const acties = maakActies({ quiz, spelers: ids, naam, lees: () => data, wijzig })

  // What only one phone may read goes there locked, like on the evening.
  const bezig = new Set()
  function vergrendel() {
    const vraag = vraagVan(quiz, quiz.loop[data.quiz.regie?.i ?? 0])
    for (const [id, slot] of Object.entries(data.quiz.slot || {})) {
      const tekst = !vraag ? null : vraag.soort === 'wie' ? chatVoorTelefoon(vraag) : vraag.opdracht && vraag.van === id ? JSON.stringify(vraag.opdrachten) : vraag.geheim?.[id]
      const wat = tekst && `${vraag.key}/${id}/${slot}`
      if (!wat || bezig.has(wat)) continue
      bezig.add(wat)
      sluitOp(tekst, slot).then((pakket) => wijzig({ [`quiz/geheim/${vraag.key}/${id}`]: { voor: slot, pakket } }))
    }
  }

  // Everyone who did not answer yet does so now, also on the phone in view.
  const vul = () => {
    let b = acties.beeld()
    const key = invoerKey(b.lijst ? { f: 'open' } : b.st, b.vraag)
    if (b.fase === 'lees' && b.vraag.opdracht && !b.betKlaar) wijzig({ [`quiz/antw/${key}/${b.vraag.van}`]: { v: 'A', t: 1 } })
    // Which exercise it was makes the right answer.
    b = acties.beeld()
    const invoer = b.vroeg ? b.vraag.key : key
    const wie = (b.st.f === 'stem' || b.st.s === 'inzet' || b.lijst ? b.spelers : b.raders).filter((id) => !data.quiz.antw?.[invoer]?.[id])
    wijzig(Object.fromEntries(wie.map((id, n) => [`quiz/antw/${invoer}/${id}`, { v: verzin(b, id), t: n + 1 }])))
  }
  const doorlopen = () => {
    const b = acties.beeld()
    if (b.st.s === 'inzet') {
      vul()
      return acties.volgendeStap()
    }
    if (b.lijst) {
      if (b.lijst.toon) return acties.volgendeStap()
      if (b.lijst.typ && !b.lijst.dicht) {
        vul()
        acties.lijstSluit()
      }
      return acties.lijstToon()
    }
    if (b.fase === 'orde') {
      if (b.orde.klaar) return acties.volgendeStap()
      wijzig({ [`quiz/orde/${b.st.r}`]: { v: b.spelers.join(',') } })
      return acties.ordeGeef()
    }
    if (b.vroeg && b.vraag.hints && hintsOpen(b) < b.vraag.hints.length) return acties.verder()
    if (b.invoer || b.vroeg || (b.fase === 'lees' && b.vraag.opdracht)) {
      vul()
      acties.sluit()
      if (acties.beeld().fase === 'dicht' && !heelFilm(b.vraag)) acties.alles()
      return
    }
    if (b.kijkt) return acties.toonVraag()
    if (b.fase === 'dicht' && b.heel) return acties.alles()
    if (b.fase === 'goed' && b.onthuld) {
      punten()
      return acties.volgendeStap()
    }
    return acties.verder()
  }
  const einde = () => {
    const b = acties.beeld()
    return Boolean(b.finale && !b.finale.volgende)
  }
  const verder = () => {
    if (einde()) return
    const was = data
    doorlopen()
    // The vote on how to play a list is not part of the question.
    if (acties.beeld().poll) acties.kiesVorm('beurt')
    if (data.quiz.regie !== was.quiz.regie) vorige.push(was.quiz)
  }
  const punten = () => {
    const b = acties.beeld()
    if (b.vb) return
    if (b.lijst?.toon && !b.lijst.klaar) acties.lijstGeef(true)
    else if (b.fase === 'goed' && b.onthuld && !b.nagekeken) acties.kijkNa()
  }

  // The first step of what is being edited.
  const eerste = () => {
    if (doel?.r == null) return doel?.s ? quiz.loop.findIndex((st) => st.s === doel.s) : 0
    const st = (f) => quiz.loop.findIndex((x) => x.r === doel.r && f(x))
    if (plek >= 0 && plek != null) return st((x) => x.s === 'vraag' && (doel.x != null ? x.x === plek : x.q === plek))
    return st((x) => x.s === 'ronde')
  }
  const start = () => {
    vorige = []
    const { wie, slot } = (data || eerder)?.quiz || {}
    // The phone can always answer with the question in view: here it shows what that looks like.
    const inst = { ...vooraf(inhoud), meteen: true }
    for (const k of Object.keys(inst.ronde || {})) delete inst.ronde[k].meteen
    zetData({ spelers: inhoud.spelers, iconen: inhoud.iconen === false ? false : undefined, wie: Object.fromEntries(ids.map((id) => [id, wie?.[id] || 'x'])), slot, regie: { ...REGIE, inst } })
    bezig.clear()
    // What came before the question: a secret drawing, or the points they bet.
    for (const v of alleVragen(quiz)) {
      const eerder = v.tekening ? [v.tekening, (n) => TEKENING[n % TEKENING.length]] : quiz.rondes.some((r) => r.inzet && r.vragen.includes(v)) && [`${v.key}-inzet`, (n) => String(1 + (n % 3))]
      if (eerder) zetData(pasToe({ quiz: data.quiz }, { [`quiz/antw/${eerder[0]}`]: Object.fromEntries(ids.map((id, n) => [id, { v: eerder[1](n), t: 1 }])) }).quiz)
    }
    acties.spring(Math.max(0, eerste()))
  }
  const ga = (wil) => {
    start()
    for (let n = 0; n < 40 && !wil(acties.beeld()); n++) {
      const { key } = acties.beeld().vraag || {}
      verder()
      if (key && acties.beeld().vraag?.key !== key) {
        // Past the question: the last step that belonged to it.
        zetData(vorige.pop())
        break
      }
    }
    meld()
    return wil(acties.beeld())
  }
  start()
  return {
    lees: () => data,
    wijzig,
    verder,
    punten,
    einde,
    beeld: acties.beeld,
    // How long before the points follow, or null.
    straks() {
      const b = acties.beeld()
      if (b.vb || !(b.lijst ? b.lijst.toon && !b.lijst.klaar : b.fase === 'goed' && b.onthuld && !b.nagekeken)) return null
      return SPANNING(b.vraag)
    },
    kanTerug: () => vorige.length > 0,
    terug() {
      const { wie, slot, geheim } = data.quiz
      if (vorige.length) zetData({ ...vorige.pop(), wie, slot, geheim })
      meld()
    },
    fase: () => faseVan(acties.beeld()),
    fasen() {
      const { vraag } = acties.beeld()
      return !vraag ? [] : vraag.soort === 'lijst' ? ['vraag', 'goed'] : vraag.geheim ? ['vraag', 'teken'] : [...(filmEerst(vraag) ? ['film'] : []), 'vraag', ...(vraag.soort === 'teken' ? ['teken'] : []), 'antw', 'goed']
    },
    // With every hint open: whoever makes them wants to see them all.
    naarFase: (f) => ga((b) => faseVan(b) === f && (f !== 'goed' || b.onthuld || b.lijst) && (f !== 'antw' || b.fase === 'antw') && (f !== 'vraag' || hintsOpen(b) === (b.vraag.hints?.length || 0))),
    speelFilm: () => acties.film(),
    // The same moment again, after the question changed.
    stand: () => {
      const { st, regie } = acties.beeld()
      return { ...st, onth: regie.onth }
    },
    naarStand: (was) => ga((b) => ['s', 'f'].every((k) => b.st[k] === was[k]) && b.regie.onth === was.onth),
  }
}
