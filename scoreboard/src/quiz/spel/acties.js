// Everything the director can do. Each action returns the changes to store as
// one update, so a step and its consequences always arrive together.
import { pasToe, telPunten } from '../opslag'
import { instVan, isRondeDubbel, lijstTypt, teken } from './afspraken'
import { magEmoji } from './Emoji'
import { GRAPPEN } from './grappen'
import { metTijden, ookKey } from './lijst'
import { alleVragen, compleet, filmEerst, goedTekst, heeftFilm, heelFilm, hintsOpen, invoerKey, kandidaten, kanMeteen, lijstStand, maakBeeld, moetPunten, niemandPunten, ordePunten, REGIE, SPANNING, vanzelf, vraagVan as vraagBij } from './loop'

const nu = () => Date.now()
const lijstVan = (rij) => (rij ? rij.split(',') : [])

// What one tap adds to the countdown, in seconds.
const TELLEN = 10
// How long everyone sees the points before the next slide, in milliseconds.
const ZIEN = 2500

// How the picture on the TV was changed. A new slide starts without.
const GEWOON = { groot: null, zoom: null, vol: false, pauze: false }

export function maakActies({ quiz, spelers: alle, naam, lees, wijzig }) {
  const regieVan = (data) => ({ ...REGIE, ...data.quiz.regie })
  const vraagVan = (st) => vraagBij(quiz, st)
  const beeld = (data = lees(), regie = regieVan(data)) => maakBeeld(quiz, data, alle, regie)

  // The state as it will be after `wijziging`.
  const straks = (data, wijziging, regie) => {
    const spel = pasToe({ quiz: data.quiz }, wijziging)
    return beeld({ ...data, quiz: spel.quiz || {}, scores: telPunten(spel.quiz) }, regie)
  }

  // What the phones get to see: never the right answer before the reveal, and
  // never the text of a chat message, because the database is public.
  function publiek(b) {
    const { st, ronde, vraag, finale } = b
    const p = { s: st.s, f: st.f || null, spelers: b.spelers.join(','), aftelTot: b.regie.aftelTot || null, regels: b.regels.length ? b.regels : null, standDicht: b.inst.standDicht || null, vast: b.inst.vast || null, teams: quiz.teams || null, emoji: magEmoji(b) || null }
    if (finale) {
      // Places only once the TV shows them.
      const plek = finale.groepen.slice(finale.vanaf).flatMap((g) => g.wie.map((id) => [id, g.plek]))
      Object.assign(p, { finale: finale.open ? 'winnaar' : 'spannend', winnaars: finale.open ? finale.winnaars : null, plek: plek.length ? Object.fromEntries(plek) : null })
    }
    if (ronde) Object.assign(p, { naam: ronde.naam, regel: ronde.regel, prop: ronde.prop || null, uitleg: ronde.uitleg || null })
    if (vraag) {
      Object.assign(p, {
        key: vraag.key,
        voorbeeld: b.vb || null,
        invoer: invoerKey(st, vraag),
        vroeg: b.vroeg || null,
        soort: vraag.soort,
        // Not before the TV has it.
        kijkt: b.kijkt || null,
        vraag: b.kijkt ? null : vraag.vraag,
        opties: (!b.kijkt && (vraag.opties || vraag.woorden)) || null,
        uitleg: (!b.kijkt && vraag.uitleg) || null,
        balken: vraag.balken || null,
        slots: vraag.slots ? vraag.slots.map((s) => s[0]) : null,
        // Who can be tapped in a ranking, in the fixed order.
        gasten: vraag.gasten?.length ? vraag.gasten : null,
        kandidaten: vraag.soort === 'rang' || vraag.namen ? kandidaten(vraag) : null,
        aantal: Array.isArray(vraag.goed) ? vraag.goed.length : null,
        inzet: Boolean(ronde.inzet),
        van: vraag.van || null,
        eigen: vraag.opdracht ? 'opdracht' : vraag.tekening ? 'tekening' : null,
        // How many exercises are on the card. The next letter is their own.
        kaart: vraag.opdrachten?.length || null,
        zeker: (st.f === 'open' || b.vroeg) && b.rekent.zeker ? { bonus: b.rekent.snel, straf: b.rekent.straf || null, terug: b.inst.zekerTerug, eis: b.rekent.eis } : null,
        geheim: Boolean(vraag.geheim),
        onthuld: b.onthuld,
        goed: b.onthuld ? goedTekst(b, naam) : null,
        // To mark each part of an own answer as right or wrong.
        juist: b.onthuld && ['wie', 'meer', 'rang', 'keuze'].includes(vraag.soort) ? [vraag.goed].flat() : null,
        vanzelf: b.regie.geef ? true : null,
        // Where everyone's points come from.
        waarom: b.nagekeken || b.lijst?.klaar ? Object.fromEntries(b.spelers.map((id) => [id, b.opbouw(id).map(([n, tekst]) => `${tekst} ${teken(n)}`).join(', ')])) : null,
        raak: b.lijst?.typ && (b.lijst.toon || b.lijst.max) ? Object.fromEntries(Object.keys(b.lijst.van).filter((id) => b.lijst.van[id].length).map((id) => [id, b.lijst.raak(id)])) : null,
        lijst: b.lijst && { beurt: b.lijst.beurt || null, nog: b.lijst.nog.join(','), af: b.lijst.af || b.lijst.toon, typ: b.lijst.typ || null, claim: b.lijst.claim || null, max: b.lijst.max || null, levens: (b.lijst.max && b.lijst.levens) || null, klaar: b.lijst.klaar || null },
      })
    }
    return p
  }

  // Points exist only because the director gave them: here, `gegeven` holds an
  // amount per person. It is kept with the question too, also when it is 0.
  function toekennen(data, plek, gegeven, eerst = {}) {
    const { key, van } = vraagVan(quiz.loop[plek])
    const wijziging = { ...eerst, [`quiz/telt/${key}`]: beeld(data, { ...regieVan(data), i: plek }).rekent }
    for (const [id, n] of Object.entries(gegeven)) wijziging[`quiz/oordeel/${key}/${id}`] = n
    const na = straks(data, wijziging, { ...regieVan(data), i: plek })
    // The points for someone's own exercise depend on the other judgements.
    for (const id of new Set([...Object.keys(gegeven), ...(van && na.isA(van) ? [van] : [])])) {
      const punten = na.oordeel(id)
      const groep = `v_${key}_${id}`
      wijziging[`quiz/punten/${groep}`] = punten ? { speler: id, punten, reden: na.ronde.naam, groep, t: nu() } : null
    }
    // The extra points move along when somebody else turns out to be first.
    const eerste = na.snelste()
    for (const id of alle) {
      const groep = `s_${key}_${id}`
      const punten = id === eerste && na.oordeel(id) != null ? na.rekent.snel : 0
      if ((data.quiz.punten?.[groep]?.punten || 0) !== punten) wijziging[`quiz/punten/${groep}`] = punten ? { speler: id, punten, reden: `Snelste, ${na.ronde.naam}`, groep, t: nu() } : null
    }
    // Everyone pays for taking a confirmed answer back.
    for (const id of alle) {
      const groep = `z_${key}_${id}`
      const punten = na.oordeel(id) != null ? -na.terug(id) * (na.rekent.straf || 0) || 0 : 0
      if ((data.quiz.punten?.[groep]?.punten || 0) !== punten) wijziging[`quiz/punten/${groep}`] = punten ? { speler: id, punten, reden: `Teruggenomen, ${na.ronde.naam}`, groep, t: nu() } : null
    }
    return wijziging
  }
  // Points given on the current step can be taken back one by one.
  let gedaan = []
  const nuGedaan = () => gedaan.filter((x) => x.i === regieVan(lees()).i)
  function geefPunten(data, wijziging, verandering = {}) {
    const oud = Object.fromEntries(
      Object.keys(wijziging).map((pad) => [pad, pad.split('/').reduce((x, k) => x?.[k], data) ?? null])
    )
    gedaan = [...nuGedaan(), { i: regieVan(data).i, oud }]
    zet(data, wijziging, verandering)
  }

  const plekVan = (key) => quiz.loop.findIndex((x) => x.f === 'goed' && vraagVan(x).key === key)

  const intrekken = (key) => ({
    [`quiz/oordeel/${key}`]: null,
    [`quiz/telt/${key}`]: null,
    [`quiz/niemand/${key}`]: null,
    ...Object.fromEntries(alle.flatMap((id) => [[`quiz/punten/v_${key}_${id}`, null], [`quiz/punten/s_${key}_${id}`, null], [`quiz/punten/z_${key}_${id}`, null]])),
  })

  function zet(data, wijziging, verandering) {
    // Whatever the director does next, the TV stops looking back, and does not
    // move on by itself any more.
    const regie = { ...regieVan(data), kijk: null, door: null, ...verandering, v: regieVan(data).v + 1 }
    let b = straks(data, wijziging, regie)
    // A new right answer on the TV: its points follow by themselves.
    const eerst = beeld(data)
    const nieuw = regie.i !== eerst.i || (b.onthuld && !eerst.onthuld) || (b.lijst?.toon && !eerst.lijst?.toon)
    if (nieuw) {
      regie.geef = vanzelf(b) ? nu() + data.verschil + SPANNING(b.vraag) : null
      b = { ...b, regie }
    } else if (!vanzelf(b)) regie.geef = null
    if (verandering.i != null && ['stand', 'eind', 'orde'].includes(b.st.s) && !(b.inst.standDicht && b.st.s !== 'eind')) {
      wijziging['quiz/oud'] = data.quiz.getoond || null
      wijziging['quiz/getoond'] = b.data.scores
    }
    wijziging['quiz/regie'] = regie
    wijziging['quiz/nu'] = publiek(b)
    wijzig(wijziging)
  }

  // Freezes what is in, or opens the same question again.
  const sluit = (data, key) => ({
    [`quiz/gesloten/${key}`]: true,
    [`quiz/vast/${key}`]: data.quiz.antw?.[key] || null,
  })
  // The keys that take input on a step. While a question is read these can be
  // two: someone picks their exercise, and the others guess already.
  const invoerVan = (st, vroeg) => {
    const vraag = vraagVan(st)
    const eigen = st.f === 'open' || st.f === 'stem' || st.s === 'inzet' || (st.f === 'lees' && vraag.opdracht)
    return [eigen && invoerKey(st, vraag), vroeg && vraag.key].filter(Boolean)
  }

  function naar(j, extra = {}) {
    const data = lees()
    const b = beeld(data)
    if (j < 0 || j >= quiz.loop.length) return
    const doel = quiz.loop[j]
    const wijziging = {}
    // The settings of the round it goes to.
    const inst = instVan(b.regie.inst, doel.r)
    const key = vraagVan(doel)?.key
    // A question that already gave points stays closed until it is opened by hand.
    // A video starts without its question.
    const kijkt = doel.f === 'lees' && filmEerst(vraagVan(doel)) && !extra.onth
    const vroeg = inst.meteen && !kijkt && kanMeteen(doel, vraagVan(doel)) && !Object.keys(data.quiz.oordeel?.[key] || {}).length
    for (const k of invoerVan(b.st, b.vroeg)) Object.assign(wijziging, sluit(data, k))
    for (const k of invoerVan(doel, vroeg)) {
      wijziging[`quiz/gesloten/${k}`] = null
      wijziging[`quiz/vast/${k}`] = null
    }
    // Answers can change now, so points already given for them are void.
    if (doel.f === 'open') Object.assign(wijziging, intrekken(key))
    // Back to the answers, or on to the vote: everything is on the TV.
    const tv = doel.f === 'antw' || doel.f === 'stem' ? iedereen(b) : null
    const verandering = { i: j, onth: doel.f === 'goed' || (doel.f === 'lees' && vraagVan(doel).hints) ? 1 : 0, ...GEWOON, tv, film: 0, aftelTot: null, ...extra }
    if (doel.f === 'lees') verandering.namen = vraagVan(doel).soort !== 'teken' && !inst.anoniem
    // The time starts with the answering, or on the waiting slide after something
    // that is watched first. A clock that runs already goes on.
    const { soort, hints, opdracht } = vraagVan(doel) || {}
    const later = (heeftFilm(vraagVan(doel)) && !extra.onth) || hints || opdracht
    if (inst.auto && soort !== 'teken' && (doel.f === 'open' || (vroeg && !later))) {
      const loopt = doel.f === 'open' && b.vroeg && b.vraag.key === key && b.regie.aftelTot
      verandering.aftelTot = loopt || nu() + data.verschil + inst.auto * 1000
    }
    const typt = doel.f === 'lijst' && lijstTypt(inst, vraagVan(doel))
    if (typt && inst.lijstTijd && !data.quiz.gesloten?.[vraagVan(doel).key]) verandering.aftelTot = nu() + data.verschil + inst.lijstTijd * 1000
    zet(data, wijziging, verandering)
  }

  const naarNa = (i) => {
    const b = beeld()
    let j = i + 1
    while (!b.bezoekbaar(j)) j++
    naar(j)
  }
  const stemtVorm = (ronde) => ['beurt', 'typ'].every((vorm) => ronde.voorbeelden.some((v) => v.vorm === vorm))

  const iedereen = (b) => Object.fromEntries(b.spelers.filter((id) => b.antwoord(id)).map((id) => [id, true]))
  // Answers can only be on the TV on the step "antw"; from "dicht" we go there.
  function opTv(tv, extra = {}) {
    const data = lees()
    const b = beeld(data)
    if (b.fase === 'dicht') naar(b.i + 1, { tv, ...extra })
    else zet(data, {}, { tv, ...extra })
  }

  // Looking back at step i: the same question with everything shown, while the
  // game stays where it is. Points can still change, nothing else.
  const terugRegie = (data, i) => {
    const regie = { ...regieVan(data), i, onth: 99, ...GEWOON, film: 0, aftelTot: null, namen: true }
    return { ...regie, tv: iedereen(beeld(data, regie)) }
  }

  // Stores the turns of a list. A line that is given counts right away.
  function zetLijst(gedaan, stand = {}) {
    const data = lees()
    const { vb, vraag, ronde, spelers, rekent: telt } = beeld(data)
    const plek = `quiz/lijst/${vraag.key}`
    const { toon, klaar } = { ...data.quiz.lijst?.[vraag.key], ...stand }
    const beurten = gedaan.map((x) => x.join('=')).join(',')
    const na = lijstStand(vraag, ronde, spelers, { beurten }, telt.een)
    const bezig = beurten || toon || klaar
    const wijziging = {
      [plek]: bezig ? { beurten, toon: toon || null, klaar: klaar || null } : null,
      [`quiz/telt/${vraag.key}`]: bezig ? telt : null,
    }
    for (const id of spelers) {
      const groep = `l_${vraag.key}_${id}`
      const punten = vb ? 0 : klaar ? na.punten(id) : na.genoemd(id)
      const oud = data.quiz.punten?.[groep]
      if ((oud?.punten || 0) === punten) continue
      wijziging[`quiz/punten/${groep}`] = punten ? { speler: id, punten, reden: `${ronde.naam}, vraag ${vraag.nummer}`, groep, t: nu() } : null
    }
    zet(data, wijziging, {})
  }

  const eerstvolgende = (b) => (b.regie.namen ? b.spelers : b.volgorde).find((x) => b.antwoord(x) && !b.tv[x])

  // A list that everyone types: the points are only given at the end.
  function zetTyp(stand, verandering = {}) {
    const data = lees()
    const { vraag, ronde, rekent: telt } = beeld(data)
    const record = { ...data.quiz.lijst?.[vraag.key], ...stand }
    const wijziging = { [`quiz/lijst/${vraag.key}`]: Object.values(record).some(Boolean) ? record : null, [`quiz/telt/${vraag.key}`]: record.klaar ? telt : null }
    const { lijst } = straks(data, wijziging, regieVan(data))
    for (const id of alle) {
      const groep = `l_${vraag.key}_${id}`
      const punten = record.klaar && lijst.van[id] ? lijst.punten(id) : 0
      if ((data.quiz.punten?.[groep]?.punten || 0) !== punten) wijziging[`quiz/punten/${groep}`] = punten ? { speler: id, punten, reden: `${ronde.naam}, vraag ${vraag.nummer}`, groep, t: nu() } : null
    }
    zet(data, wijziging, verandering)
  }

  const acties = {
    terugkijk: (i, data = lees()) => beeld(data, terugRegie(data, i)),
    terugActies: (i) =>
      maakActies({
        quiz,
        spelers: alle,
        naam,
        lees: () => {
          const data = lees()
          return { ...data, quiz: { ...data.quiz, regie: terugRegie(data, i) } }
        },
        wijzig: (wijziging) => {
          const rest = { ...wijziging }
          delete rest['quiz/regie']
          delete rest['quiz/nu']
          wijzig(rest)
        },
      }),
    // The questions that were played, newest first.
    geweest() {
      const data = lees()
      const b = beeld(data)
      return quiz.loop
        .map((st, i) => ({ st, i }))
        .filter(({ st, i }) => {
          if (st.f !== 'goed' || st.x != null || !b.bezoekbaar(i)) return false
          const { key } = vraagVan(st)
          return key !== b.vraag?.key && data.quiz.gesloten?.[key]
        })
        .map(({ i }) => i)
        .reverse()
    },
    // The points that come by themselves, when the slide is ready for them.
    geefNu() {
      const b = beeld()
      if (!vanzelf(b)) return
      if (b.lijst) acties.lijstGeef(true)
      else acties.kijkNa()
    },
    // A quick vote over the slide. A running countdown stops, so the question
    // underneath does not close meanwhile.
    pollStart(vraag, opties, vormen = null) {
      const data = lees()
      const t = nu() + data.verschil
      zet(data, { 'quiz/poll': { id: `p${t}`, vraag, opties, vormen, t }, 'quiz/pollstem': null }, { aftelTot: null })
    },
    pollToon: () => wijzig({ 'quiz/poll/toon': true }),
    pollWeg: () => wijzig({ 'quiz/poll': null, 'quiz/pollstem': null }),
    // A little extra from the director: something to see and hear on every
    // screen, with or without points for one player.
    grap(soort, id = null, punten = 0) {
      const data = lees()
      const t = nu() + data.verschil
      const wijziging = { 'quiz/grap': { soort, id, punten, t } }
      const groep = `f_${soort}_${id}_${t}`
      if (id && punten) wijziging[`quiz/punten/${groep}`] = { speler: id, punten, reden: GRAPPEN[soort].naam, groep, t: nu() }
      geefPunten(data, wijziging)
    },
    kijkTv: (i) => zet(lees(), {}, { kijk: i }),
    beeld,
    // Puts the current state on the phones again, after new questions or players.
    ververs: () => zet(lees(), {}, {}),
    verder() {
      const data = lees()
      const b = beeld(data)
      if (b.regie.kijk != null) return zet(data, {}, {})
      if (b.poll?.toon && b.poll.vormen) return b.poll.winnaars.length === 1 && acties.kiesVorm(b.poll.vormen[b.poll.winnaars[0].k])
      if (b.poll) return b.poll.toon ? acties.pollWeg() : acties.pollToon()
      if (b.fase === 'dicht' && heelFilm(b.vraag) && !b.heel) return acties.film()
      if (b.fase === 'dicht') return b.inst.toon === 'een' && eerstvolgende(b) ? acties.volgende() : opTv(iedereen(b))
      if (b.fase === 'antw' && b.inst.toon === 'een' && eerstvolgende(b)) return acties.volgende()
      if (b.invoer && !b.telt && !b.allesBinnen) return acties.aftellen(b.inst.tel)
      if (b.fase === 'orde' && !b.orde.klaar) return acties.ordeGeef()
      if (b.lijst?.typ && !b.lijst.klaar) {
        if (!b.lijst.dicht) return acties.lijstSluit()
        return !b.lijst.toon ? acties.lijstToon() : b.vb ? acties.volgendeStap() : acties.lijstGeef()
      }
      if (b.lijst && !b.lijst.klaar) return b.lijst.toon ? (b.vb ? acties.volgendeStap() : acties.lijstGeef()) : b.lijst.af && acties.lijstToon()
      if (b.kijkt) return b.regie.film ? acties.toonVraag() : acties.film()
      if (b.fase === 'lees' && heeftFilm(b.vraag) && !filmEerst(b.vraag) && !b.regie.film) return acties.film()
      if (b.fase === 'lees' && b.vraag.hints && hintsOpen(b) < b.vraag.hints.length) return zet(data, {}, { ...GEWOON, onth: hintsOpen(b) + 1 })
      if (b.fase === 'goed' && !b.onthuld) return zet(data, {}, { ...GEWOON, onth: b.regie.onth + 1 })
      if (b.st.s === 'spelers' && b.regie.onth <= quiz.rondes.length) return zet(data, {}, { ...GEWOON, onth: b.regie.onth + 1 })
      if (b.finale) return b.finale.volgende && zet(data, {}, { ...GEWOON, onth: b.finale.n + 1 })
      if (niemandPunten(b)) return
      // One click: everyone gets the points, sees them, and the quiz moves on.
      if (moetPunten(b)) return acties.kijkNa({ door: nu() + data.verschil + ZIEN })
      if (b.fase === 'antw' && b.vraag.soort === 'teken' && b.winnaar) return naar(b.i + 2)
      // Everyone answered while the question was read: no need to wait for them.
      if (b.vroeg && b.allesBinnen && b.bezoekbaar(b.i + 2)) return acties.sluit()
      return acties.volgendeStap()
    },
    // On without giving points, for a question that does not count.
    volgendeStap() {
      const b = beeld()
      let j = b.i + 1
      while (!b.bezoekbaar(j)) j++
      if (b.vb && quiz.loop[j].x == null && stemtVorm(b.ronde)) return acties.stemVorm()
      return naar(j)
    },
    // Past this example, whatever step it is on.
    voorbeeldOver() {
      const b = beeld()
      const laatste = quiz.loop.findLastIndex((st) => st.r === b.st.r && st.x === b.st.x)
      if (!quiz.loop.slice(laatste).some((st) => st.r === b.st.r && st.x > b.st.x) && stemtVorm(b.ronde)) return acties.stemVorm()
      naarNa(laatste)
    },
    // Straight to the real questions, without a vote either.
    voorbeeldenOver() {
      const b = beeld()
      naarNa(quiz.loop.findLastIndex((st) => st.r === b.st.r && st.x != null))
    },
    // After both ways to play a list were shown, the players choose one.
    stemVorm: () => acties.pollStart('Hoe spelen we deze ronde?', ['Om de beurt', 'Samen raden'], ['beurt', 'typ']),
    kiesVorm(vorm) {
      acties.pollWeg()
      acties.stel({ lijst: vorm, lijstPer: null })
      acties.voorbeeldenOver()
    },
    terug() {
      const data = lees()
      const b = beeld(data)
      if (b.regie.kijk != null) return zet(data, {}, {})
      if (b.poll) return b.poll.toon ? wijzig({ 'quiz/poll/toon': null }) : acties.pollWeg()
      if (b.regie.zoom) return zet(data, {}, { zoom: null })
      if (b.regie.groot || b.regie.vol) return zet(data, {}, { groot: null, vol: false })
      if (b.regie.onth > 1 && (b.fase === 'goed' || (b.fase === 'lees' && b.vraag.hints))) {
        return zet(data, {}, { ...GEWOON, onth: b.regie.onth - 1 })
      }
      if (b.heel) return zet(data, {}, { ...GEWOON, film: 0 })
      if (b.fase === 'lees' && filmEerst(b.vraag) && !b.kijkt) return naar(b.i)
      if (b.fase === 'overzicht') return zet(data, {}, { ...GEWOON, onth: b.regie.onth - 1 })
      if (b.finale?.n) return zet(data, {}, { ...GEWOON, onth: b.finale.n - 1 })
      // Skipping the vote forwards means skipping it backwards too.
      if (b.fase === 'goed' && b.vraag.soort === 'teken' && !data.quiz.gesloten?.[`${b.vraag.key}-stem`]) return naar(b.i - 2)
      let j = b.i - 1
      while (!b.bezoekbaar(j)) j--
      // Back to a question with hints: they were all open.
      const doel = quiz.loop[j]
      return naar(j, doel?.s === 'spelers' ? { onth: quiz.rondes.length + 1 } : doel?.f === 'lees' && vraagVan(doel).hints ? { onth: vraagVan(doel).hints.length } : doel?.f === 'lees' && filmEerst(vraagVan(doel)) && j === b.i - 1 ? { onth: 1 } : {})
    },
    // Plays the video on the TV, again if it already did.
    film() {
      const data = lees()
      zet(data, {}, { film: (regieVan(data).film || 0) + 1, pauze: false })
    },
    // The question joins its video, and the phones open.
    toonVraag() {
      const { i, regie } = beeld()
      naar(i, { onth: 1, film: regie.film || 0 })
    },
    pauzeer() {
      const data = lees()
      zet(data, {}, { pauze: !regieVan(data).pauze })
    },
    // Only the video or photo, as large as the TV.
    vol() {
      const data = lees()
      zet(data, {}, { vol: !regieVan(data).vol })
    },
    // Closer to one place on the slide (0 to 1 from the left and the top).
    zoom: (plek) => zet(lees(), {}, { zoom: plek || null }),
    // What the TV shows after this slide: the same steps, on a copy. Null at the end.
    hierna() {
      let data = lees()
      const nu = beeld(data)
      if (nu.finale && !nu.finale.volgende) return null
      const proef = maakActies({
        quiz, spelers: alle, naam,
        lees: () => data,
        wijzig: (w) => {
          const kopie = pasToe({ quiz: data.quiz }, w)
          data = { ...data, quiz: kopie.quiz || {}, scores: telPunten(kopie.quiz) }
        },
      })
      const { fase } = nu
      if (fase === 'lijst' && !nu.lijst.toon) proef.lijstToon()
      else if (nu.kijkt) proef.toonVraag()
      else if (nu.wacht || fase === 'open' || fase === 'stem' || (fase === 'lees' && heeftFilm(nu.vraag))) {
        let j = nu.i + 1
        while (!nu.bezoekbaar(j)) j++
        proef.spring(j)
        // The slide that waits for answers does not change when they close.
        if (fase === 'open') proef.verder()
      } else {
        proef.verder()
        // The first click only gave the points.
        if (moetPunten(nu)) proef.volgendeStap()
      }
      return beeld(data)
    },
    spring: naar,
    // Straight to the right answer, without showing everybody's answers.
    slaOver() {
      const b = beeld()
      naar(quiz.loop.findIndex((x, i) => i > b.i && x.f === 'goed'))
    },
    // Closes the question without a countdown.
    sluit() {
      if (beeld().lijst) return acties.lijstSluit()
      const b = beeld()
      naar(b.i + (b.vroeg ? 2 : 1))
    },
    langer() {
      const data = lees()
      const straks = nu() + data.verschil
      zet(data, {}, { aftelTot: Math.max(straks, regieVan(data).aftelTot || 0) + TELLEN * 1000 })
    },
    aftellen(seconden) {
      const data = lees()
      zet(data, {}, { aftelTot: seconden ? nu() + data.verschil + seconden * 1000 : null })
    },
    alles: () => opTv(iedereen(beeld())),
    niets: () => opTv(null, { groot: null }),
    volgende() {
      const b = beeld()
      const id = eerstvolgende(b)
      if (id) opTv({ ...b.tv, [id]: true })
    },
    wissel(id) {
      const b = beeld()
      opTv({ ...b.tv, [id]: b.tv[id] ? null : true })
    },
    groot(id) {
      const data = lees()
      const b = beeld(data)
      if (b.fase === 'goed') return zet(data, {}, { ...GEWOON, groot: id || null })
      opTv(id ? { ...b.tv, [id]: true } : b.regie.tv || null, { ...GEWOON, groot: id || null })
    },
    namen() {
      const data = lees()
      zet(data, {}, { namen: !regieVan(data).namen })
    },
    // Tonight's rules. What was already given stays as it is.
    stel(nieuw) {
      const data = lees()
      const b = beeld(data)
      const verandering = { inst: { ...b.regie.inst, ...nieuw } }
      // Names follow at once, except for drawings, which start without.
      const { anoniem } = instVan(verandering.inst, b.st.r)
      if (anoniem !== b.inst.anoniem && b.vraag?.soort !== 'teken') verandering.namen = !anoniem
      zet(data, {}, verandering)
    },
    // Other points for one round; null goes back to what the quiz says.
    waarde(r, veld, n) {
      const { inst } = beeld()
      acties.stel({ per: { ...inst.per, [`r${r}`]: veld ? { ...inst.per?.[`r${r}`], [veld]: n } : null } })
    },
    // Something else for one round; without a value it follows the whole quiz.
    stelRonde(r, k, v) {
      const { ronde } = beeld().regie.inst || {}
      const { [k]: weg, ...rest } = ronde?.[`r${r}`] || {}
      acties.stel({ ronde: { ...ronde, [`r${r}`]: v == null ? rest : { ...rest, [k]: v } } })
    },
    dubbel(r) {
      const { inst } = beeld()
      acties.stel({ dubbel: { ...inst.dubbel, [`r${r}`]: isRondeDubbel(inst, r) ? null : true } })
    },
    iconen: (aan) => wijzig({ 'quiz/iconen': aan ? null : false }),
    kalm() {
      const data = lees()
      zet(data, {}, { kalm: !regieVan(data).kalm })
    },
    keur(id, n) {
      const data = lees()
      if (beeld(data).vb) return
      geefPunten(data, toekennen(data, beeld(data).i, { [id]: n }))
    },
    // The same judgement for everyone who wrote the same.
    keurAlle(ids, n) {
      const data = lees()
      if (beeld(data).vb) return
      geefPunten(data, toekennen(data, beeld(data).i, Object.fromEntries(ids.map((id) => [id, n]))))
    },
    // Nobody was right. The director says so, and the quiz moves on.
    niemandGoed() {
      wijzig({ [`quiz/niemand/${beeld().vraag.key}`]: true })
      acties.verder()
    },
    // One more or one less, at any moment. For a question that was judged it
    // changes that judgement; otherwise it is a line of its own.
    erbij(id, n) {
      const data = lees()
      const b = beeld(data)
      const plek = b.st.s === 'vraag' && b.st.f !== 'lijst' && !b.vb ? b : null
      if (plek && !b.isA(id) && (b.oordeel(id) != null || (b.fase === 'goed' && b.onthuld))) {
        const basis = b.oordeel(id) ?? b.voorstel(id)
        if (basis !== 'A') return acties.keur(id, basis + n)
      }
      const groep = `h_${b.vraag?.key || `s${b.i}`}_${id}`
      const punten = (data.quiz.punten?.[groep]?.punten || 0) + n
      geefPunten(data, { [`quiz/punten/${groep}`]: punten ? { speler: id, punten, reden: 'Met de hand', groep, t: nu() } : null })
    },
    kanOngedaan: () => nuGedaan().length > 0,
    ongedaan() {
      const laatste = nuGedaan().at(-1)
      if (!laatste) return
      gedaan = gedaan.slice(0, -1)
      zet(lees(), laatste.oud, {})
    },
    // A question the evening passes by, for example when time runs out.
    overslaan(key, aan) {
      const data = lees()
      zet(data, { [`quiz/over/${key}`]: aan ? true : null }, {})
    },
    // Grants everything that was suggested, for everyone who was not judged yet.
    kijkNa(verandering) {
      const data = lees()
      const b = beeld(data)
      if (b.vb) return
      const nog = b.spelers.filter((id) => b.oordeel(id) == null)
      geefPunten(data, toekennen(data, b.i, Object.fromEntries(nog.map((id) => [id, b.voorstel(id)]))), verandering)
    },
    trekIn() {
      const data = lees()
      geefPunten(data, intrekken(beeld(data).vraag.key))
    },
    // Removes one line from the list of given points. If it came from a
    // question, that person counts as not judged there.
    verwijderPunt(puntId) {
      const [soort, key, id] = puntId.split('_')
      if (soort === 'v' && id) wijzig(toekennen(lees(), plekVan(key), { [id]: null }))
      else wijzig({ [`quiz/punten/${puntId}`]: null })
    },
    zetPuntTerug({ id: puntId, ...record }) {
      const [soort, key, id] = puntId.split('_')
      if (soort === 'v' && id) wijzig(toekennen(lees(), plekVan(key), { [id]: record.punten }))
      else wijzig({ [`quiz/punten/${puntId}`]: record })
    },
    winnaar(id) {
      const data = lees()
      const b = beeld(data)
      zet(data, { [`quiz/winnaar/${b.vraag.key}`]: b.winnaar === id ? null : id }, {})
    },
    // The director answers for someone. After closing it counts right away.
    vulIn(id, v) {
      const data = lees()
      const b = beeld(data)
      const key = invoerKey(b.st, b.vraag)
      const t = nu() + data.verschil
      const record = v === '' ? null : { ...(b.lijst ? metTijden(data.quiz.antw?.[key]?.[id], v, t) : { v, t }), door: 'regie' }
      const wijziging = { [`quiz/antw/${key}/${id}`]: record }
      if (data.quiz.gesloten?.[key]) wijziging[`quiz/vast/${key}/${id}`] = record
      zet(data, wijziging, {})
    },
    // Answers that came in, or changed, after the question was closed.
    teLaat() {
      const { quiz: q } = lees()
      const uit = []
      quiz.rondes.forEach((ronde) =>
        ronde.vragen.forEach((vraag) => {
          // Once the points of a list are given, it is over.
          if (!q.gesloten?.[vraag.key] || q.lijst?.[vraag.key]?.klaar) return
          for (const [id, a] of Object.entries(q.antw?.[vraag.key] || {})) {
            const vast = q.vast?.[vraag.key]?.[id]
            if (a.t !== vast?.t && a.v !== vast?.v && a.t !== q.geweigerd?.[vraag.key]?.[id] && compleet(vraag, a.v)) {
              uit.push({ id, vraag, ronde, a })
            }
          }
        })
      )
      return uit
    },
    laat({ id, vraag, a }, telt) {
      const data = lees()
      if (!telt) return wijzig({ [`quiz/geweigerd/${vraag.key}/${id}`]: a.t })
      let wijziging = { [`quiz/vast/${vraag.key}/${id}`]: a }
      // If this question was already graded, this answer gets its points too.
      // Typed answers wait for the director.
      if (data.quiz.oordeel?.[vraag.key]) {
        const plek = plekVan(vraag.key)
        const toen = straks(data, wijziging, { ...regieVan(data), i: plek })
        if (toen.kanNakijken) wijziging = toekennen(data, plek, { [id]: toen.voorstel(id) }, wijziging)
      }
      zet(data, wijziging, {})
    },
    geenTel(id, aan) {
      const data = lees()
      zet(data, { [`quiz/geenTel/${id}`]: aan ? true : null }, {})
    },
    // Makes an icon free, for example when someone picked the wrong one.
    losmaken: (id) => wijzig({ [`quiz/wie/${id}`]: null }),
    // A game played elsewhere: the director taps everyone from best to worst.
    ordeTik(id) {
      const b = beeld()
      if (b.orde.klaar) return
      const rij = lijstVan(b.orde.v)
      wijzig({ [`quiz/orde/${b.st.r}`]: { v: (rij.includes(id) ? rij.filter((x) => x !== id) : [...rij, id]).join(',') } })
    },
    ordeGeef() {
      const data = lees()
      const b = beeld(data)
      const rij = lijstVan(b.orde.v)
      const wijziging = { [`quiz/orde/${b.st.r}`]: { v: b.orde.v, klaar: true, maal: b.rekent.maal } }
      rij.forEach((id, i) => {
        const groep = `o_${b.st.r}_${id}`
        wijziging[`quiz/punten/${groep}`] = { speler: id, punten: ordePunten(rij.length, i) * b.rekent.maal, reden: `${b.ronde.naam}, plek ${i + 1}`, groep, t: nu() }
      })
      wijziging['quiz/oud'] = data.scores
      wijziging['quiz/getoond'] = straks(data, wijziging, regieVan(data)).data.scores
      zet(data, wijziging, {})
    },
    ordeWeg() {
      const data = lees()
      const { r } = beeld(data).st
      zet(data, { [`quiz/orde/${r}`]: null, ...Object.fromEntries(alle.map((id) => [`quiz/punten/o_${r}_${id}`, null])) }, {})
    },
    // A list: a turn is a right answer (its line) or a wrong one ("x").
    lijstBeurt(wat) {
      const { lijst } = beeld()
      if (!lijst?.beurt || lijst.open[wat]) return
      zetLijst([...lijst.gedaan, [lijst.beurt, wat]])
    },
    // Line n was named by this player. "-" is nobody, null closes it again.
    lijstWie(n, id) {
      const { lijst } = beeld()
      const rij = lijst.gedaan.filter(([, wat]) => wat !== String(n))
      const plek = lijst.gedaan.findIndex(([, wat]) => wat === String(n))
      if (id) rij.splice(plek < 0 ? rij.length : plek, 0, [id, String(n)])
      zetLijst(rij)
    },
    // Out, or back in after a mistake.
    lijstUit(id, uit) {
      const { lijst } = beeld()
      zetLijst(uit ? [...lijst.gedaan, [id, 'x']] : lijst.gedaan.filter(([wie, wat]) => wie !== id || wat !== 'x'))
    },
    lijstAan(id) {
      const data = lees()
      zet(data, { [`quiz/lijst/${beeld(data).vraag.key}/beurt`]: id }, {})
    },
    // Takes back the last thing: the extra points, showing everything, or a turn.
    lijstTerug() {
      const { lijst, vraag } = beeld()
      if (lijst.typ) {
        if (lijst.klaar) return zetTyp({ klaar: null })
        if (lijst.toon) return zetTyp({ toon: null })
        // Everyone can go on typing.
        const { ook } = lees().quiz.lijst?.[vraag.key] || {}
        return zet(lees(), { [`quiz/gesloten/${vraag.key}`]: null, [`quiz/vast/${vraag.key}`]: null, [`quiz/lijst/${vraag.key}`]: ook ? { ook } : null }, { aftelTot: null })
      }
      if (lijst.klaar) zetLijst(lijst.gedaan, { klaar: null })
      else if (lijst.toon) zetLijst(lijst.gedaan, { toon: null })
      else zetLijst(lijst.gedaan.slice(0, -1))
    },
    lijstToon: () => (beeld().lijst.typ ? zetTyp({ toon: true }) : zetLijst(beeld().lijst.gedaan, { toon: true })),
    lijstSluit() {
      const data = lees()
      zet(data, sluit(data, beeld(data).vraag.key), { aftelTot: null })
    },
    // Another way to play this list, as long as nothing happened yet.
    lijstVorm(vorm) {
      const { inst, vraag } = beeld()
      acties.stel({ lijstPer: { ...inst.lijstPer, [vraag.key]: vorm } })
    },
    // The director decides whether one typed answer counts.
    lijstKeur(id, i, telt) {
      const { vraag } = beeld()
      zetTyp({ keur: { ...lees().quiz.lijst?.[vraag.key]?.keur, [`${id}_${i}`]: telt } })
    },
    // This answer is line n of the list, for everyone who typed it. Null: not after all.
    lijstIs({ tekst, id, i }, n) {
      const was = lees().quiz.lijst?.[beeld().vraag.key]
      zetTyp({ ook: { ...was?.ook, [ookKey(tekst)]: n }, keur: { ...was?.keur, [`${id}_${i}`]: null } })
    },
    // Tells the phones about new guesses: right or wrong, and the lives left.
    lijstMeld() {
      const data = lees()
      const b = beeld(data)
      if (!b.lijst?.max || !data.quiz.nu || data.quiz.nu.key !== b.vraag.key) return
      const { raak, lijst } = publiek(b)
      wijzig({ 'quiz/nu/raak': raak, 'quiz/nu/lijst': lijst })
    },
    // Ends the list: whoever is still in gets the extra points.
    lijstGeef: (blijf) => (beeld().lijst.typ ? zetTyp({ klaar: true }, beeld().inst.poort && !blijf ? { door: nu() + lees().verschil + ZIEN } : {}) : zetLijst(beeld().lijst.gedaan, { klaar: true })),
    // Back to the start with the same questions; phones stay joined.
    // This game goes on with a newer version of its quiz: the same players and
    // points, on the same question. `oud` is the quiz that was in play.
    vervang(oud) {
      const data = lees()
      const regie = regieVan(data)
      const st = oud.loop[Math.min(regie.i, oud.loop.length - 1)]
      const zelfde = (a, b) => ['s', 'r', 'q', 'x', 'f'].every((k) => a[k] === b[k])
      const i = [quiz.loop.findIndex((x) => zelfde(x, st)), quiz.loop.findIndex((x) => x.s === 'ronde' && x.r === st.r), 0].find((n) => n >= 0)
      const kern = (v) => JSON.stringify([v?.soort, v?.vraag, v?.opties, v?.goed, v?.regels])
      const nieuw = Object.fromEntries(alleVragen(quiz).map((v) => [v.key, kern(v)]))
      // The chats are locked per phone, and go out again.
      const wijziging = { 'quiz/geheim': null }
      for (const v of alleVragen(oud)) {
        // Another question now: what was answered to the old one says nothing.
        if (nieuw[v.key] === kern(v) || data.quiz.oordeel?.[v.key] || data.quiz.lijst?.[v.key]?.klaar) continue
        for (const k of ['antw', 'vast', 'gesloten', 'zeker', 'lijst', 'telt']) if (data.quiz[k]?.[v.key]) wijziging[`quiz/${k}/${v.key}`] = null
      }
      zet(data, wijziging, { i, onth: zelfde(quiz.loop[i], st) ? regie.onth : 0, ...GEWOON, film: 0, aftelTot: null })
    },
    opnieuw() {
      const data = lees()
      const wijziging = {}
      for (const k of ['antw', 'vast', 'gesloten', 'geweigerd', 'oordeel', 'winnaar', 'missie', 'orde', 'lijst', 'telt', 'over', 'geheim', 'punten', 'oud', 'getoond', 'grap', 'niemand', 'poll', 'pollstem', 'zeker']) {
        wijziging[`quiz/${k}`] = null
      }
      zet(data, wijziging, { i: 0, onth: 0, ...GEWOON, tv: null, aftelTot: null, namen: true })
    },
  }
  return acties
}


