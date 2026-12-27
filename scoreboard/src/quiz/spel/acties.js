// Everything the director can do. Each action returns the changes to store as
// one update, so a step and its consequences always arrive together.
import { pasToe, telPunten } from '../opslag'
import { compleet, goedTekst, invoerKey, maakBeeld, REGIE } from './loop'

const nu = () => Date.now()

export function maakActies({ quiz, spelers: alle, naam, lees, wijzig }) {
  const regieVan = (data) => ({ ...REGIE, ...data.quiz.regie })
  const beeld = (data = lees(), regie = regieVan(data)) => maakBeeld(quiz, data, alle, regie)

  // The state as it will be after `wijziging`.
  const straks = (data, wijziging, regie) => {
    const spel = pasToe({ quiz: data.quiz }, wijziging)
    return beeld({ ...data, quiz: spel.quiz || {}, scores: telPunten(spel.quiz) }, regie)
  }

  // What the phones get to see: never the right answer before the reveal, and
  // never the text of a chat message, because the database is public.
  function publiek(b) {
    const { st, ronde, vraag } = b
    const p = { s: st.s, f: st.f || null, spelers: b.spelers.join(','), aftelTot: b.regie.aftelTot || null }
    if (ronde && ronde.soort !== 'missies') Object.assign(p, { naam: ronde.naam, regel: ronde.regel, prop: ronde.prop || null })
    if (vraag) {
      Object.assign(p, {
        key: vraag.key,
        invoer: invoerKey(st, vraag),
        soort: vraag.soort,
        vraag: vraag.vraag,
        opties: vraag.opties || null,
        slots: vraag.slots ? vraag.slots.map((s) => s[0]) : null,
        aantal: Array.isArray(vraag.goed) ? vraag.goed.length : null,
        inzet: Boolean(ronde.inzet),
        onthuld: b.onthuld,
        goed: b.onthuld ? goedTekst(b, naam) : null,
      })
    }
    return p
  }

  // Points exist only because the director gave them: here, per person. The
  // amount is kept with the question too, also when it is 0.
  const toekennen = (b, id, n) => ({
    [`quiz/oordeel/${b.vraag.key}/${id}`]: n,
    [`quiz/punten/v_${b.vraag.key}_${id}`]: n
      ? { speler: id, punten: n, reden: b.ronde.naam, groep: `v_${b.vraag.key}_${id}`, t: nu() }
      : null,
  })

  const intrekken = (key) => ({
    [`quiz/oordeel/${key}`]: null,
    ...Object.fromEntries(alle.map((id) => [`quiz/punten/v_${key}_${id}`, null])),
  })

  function zet(data, wijziging, verandering) {
    const regie = { ...regieVan(data), ...verandering, v: regieVan(data).v + 1 }
    const b = straks(data, wijziging, regie)
    if (verandering.i != null && (b.st.s === 'stand' || b.st.s === 'eind')) {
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
  const INVOER = (st) => st.f === 'open' || st.f === 'stem' || st.s === 'inzet'

  function naar(j, extra = {}) {
    const data = lees()
    const b = beeld(data)
    if (j < 0 || j >= quiz.loop.length) return
    const doel = quiz.loop[j]
    const wijziging = {}
    if (INVOER(b.st)) Object.assign(wijziging, sluit(data, invoerKey(b.st, b.vraag)))
    if (INVOER(doel)) {
      const key = invoerKey(doel, quiz.rondes[doel.r].vragen[doel.q])
      wijziging[`quiz/gesloten/${key}`] = null
      wijziging[`quiz/vast/${key}`] = null
      // Answers can change now, so points already given for them are void.
      if (doel.f === 'open') Object.assign(wijziging, intrekken(key))
    }
    // Back to the answers, or on to the vote: everything is on the TV.
    const tv = doel.f === 'antw' || doel.f === 'stem' ? iedereen(b) : null
    const verandering = { i: j, onth: doel.f === 'goed' ? 1 : 0, groot: null, tv, aftelTot: null, ...extra }
    if (doel.f === 'lees') verandering.namen = quiz.rondes[doel.r].soort !== 'teken'
    zet(data, wijziging, verandering)
  }

  const iedereen = (b) => Object.fromEntries(b.spelers.filter((id) => b.antwoord(id)).map((id) => [id, true]))
  // Answers can only be on the TV on the step "antw"; from "dicht" we go there.
  function opTv(tv, extra = {}) {
    const data = lees()
    const b = beeld(data)
    if (b.fase === 'dicht') naar(b.i + 1, { tv, ...extra })
    else zet(data, {}, { tv, ...extra })
  }

  const acties = {
    beeld,
    // Puts the current state on the phones again, after new questions or players.
    ververs: () => zet(lees(), {}, {}),
    verder() {
      const data = lees()
      const b = beeld(data)
      if (b.fase === 'dicht') return opTv(iedereen(b))
      if (b.fase === 'goed' && !b.onthuld) return zet(data, {}, { onth: b.regie.onth + 1 })
      if (b.fase === 'antw' && b.vraag.soort === 'teken' && b.winnaar) return naar(b.i + 2)
      return naar(b.i + 1)
    },
    terug() {
      const data = lees()
      const b = beeld(data)
      if (b.regie.groot) return zet(data, {}, { groot: null })
      if (b.fase === 'goed' && b.vraag.soort === 'wie' && b.regie.onth > 1) {
        return zet(data, {}, { onth: b.regie.onth - 1 })
      }
      // Skipping the vote forwards means skipping it backwards too.
      if (b.fase === 'goed' && b.vraag.soort === 'teken' && !data.quiz.gesloten?.[`${b.vraag.key}-stem`]) return naar(b.i - 2)
      return naar(b.i - 1)
    },
    spring: naar,
    // Straight to the right answer, without showing everybody's answers.
    slaOver() {
      const b = beeld()
      naar(quiz.loop.findIndex((x, i) => i > b.i && x.f === 'goed'))
    },
    aftellen(seconden) {
      const data = lees()
      zet(data, {}, { aftelTot: nu() + data.verschil + seconden * 1000 })
    },
    alles: () => opTv(iedereen(beeld())),
    niets: () => opTv(null, { groot: null }),
    volgende() {
      const b = beeld()
      const id = (b.regie.namen ? b.spelers : b.volgorde).find((x) => b.antwoord(x) && !b.tv[x])
      if (id) opTv({ ...b.tv, [id]: true })
    },
    wissel(id) {
      const b = beeld()
      opTv({ ...b.tv, [id]: b.tv[id] ? null : true })
    },
    groot(id) {
      const b = beeld()
      opTv(id ? { ...b.tv, [id]: true } : b.regie.tv || null, { groot: id || null })
    },
    namen() {
      const data = lees()
      zet(data, {}, { namen: !regieVan(data).namen })
    },
    kalm() {
      const data = lees()
      zet(data, {}, { kalm: !regieVan(data).kalm })
    },
    keur(id, n) {
      const data = lees()
      zet(data, toekennen(beeld(data), id, n), {})
    },
    // The grading button: gives the points the rules work out to everyone
    // who was not judged yet.
    kijkNa() {
      const data = lees()
      const b = beeld(data)
      zet(data, Object.assign({}, ...b.spelers.filter((id) => b.oordeel(id) == null).map((id) => toekennen(b, id, b.voorstel(id)))), {})
    },
    trekIn() {
      const data = lees()
      zet(data, intrekken(beeld(data).vraag.key), {})
    },
    // Removes one line from the list of given points. If it came from a
    // question, that person counts as not judged there.
    verwijderPunt(puntId) {
      const [soort, key, id] = puntId.split('_')
      wijzig({
        [`quiz/punten/${puntId}`]: null,
        ...(soort === 'v' && id && { [`quiz/oordeel/${key}/${id}`]: null }),
        ...(soort === 'm' && !id && { [`quiz/missie/${key}`]: null }),
      })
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
      const record = v === '' ? null : { v, t: nu(), door: 'regie' }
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
          if (!q.gesloten?.[vraag.key]) return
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
      const wijziging = { [`quiz/vast/${vraag.key}/${id}`]: a }
      // If this question was already graded, this answer gets its points too.
      if (data.quiz.oordeel?.[vraag.key]) {
        const plek = quiz.loop.findIndex((x) => x.f === 'goed' && quiz.rondes[x.r].vragen[x.q].key === vraag.key)
        const toen = straks(data, wijziging, { ...regieVan(data), i: plek })
        Object.assign(wijziging, toekennen(toen, id, toen.voorstel(id)))
      }
      zet(data, wijziging, {})
    },
    geenTel(id, aan) {
      const data = lees()
      zet(data, { [`quiz/geenTel/${id}`]: aan ? true : null }, {})
    },
    // Makes an icon free, for example when someone picked the wrong one.
    losmaken: (id) => wijzig({ [`quiz/wie/${id}`]: null }),
    missie(id, n) {
      const { quiz: q } = lees()
      const som = n === 0 ? 0 : (q.missie?.[id] || 0) + n
      wijzig({
        [`quiz/missie/${id}`]: n == null ? null : som,
        [`quiz/punten/m_${id}`]: n != null && som ? { speler: id, punten: som, reden: 'Missie', groep: `m_${id}`, t: nu() } : null,
      })
    },
    // Back to the start with the same questions; phones stay joined.
    opnieuw() {
      const data = lees()
      const wijziging = {}
      for (const k of ['antw', 'vast', 'gesloten', 'geweigerd', 'oordeel', 'winnaar', 'missie', 'punten', 'oud', 'getoond']) {
        wijziging[`quiz/${k}`] = null
      }
      zet(data, wijziging, { i: 0, onth: 0, groot: null, tv: null, aftelTot: null, namen: true })
    },
  }
  return acties
}


