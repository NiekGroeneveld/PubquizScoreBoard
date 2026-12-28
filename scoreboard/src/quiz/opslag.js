// Data of a quiz game, live in Firebase and safe without internet.
//
// Every award is its own record under games/<id>/quiz/punten, and a score is
// the sum of a player's records. Two devices can therefore enter points at the
// same time, and sending a record twice changes nothing.
//
// Each change is first kept in localStorage, under its own key, and leaves it
// once Firebase has confirmed it. The screen shows server data plus those
// changes. Because every change has its own key, two windows on one computer
// (the director and the TV) never overwrite each other, and they see each
// other's changes through the "storage" event, also without internet. Only one
// window at a time sends them, in the order they were made, and only while it
// is connected. Otherwise a late one could put an old step over a newer one.
import { get, ref, push, update, onValue, remove, onDisconnect, set, goOffline, goOnline } from 'firebase/database'
import { database } from '../firebase/config'

const sleutel = (gameId) => `boysquiz:${gameId}`
const serverSleutel = (gameId) => `boysquiz:${gameId}:server`
const opBegin = (gameId) => `boysquiz:${gameId}:op:`
const LAATSTE = 'boysquiz:laatste'

const nieuwId = () => push(ref(database, 'games')).key
// Sorts by time on this computer. Ids of Firebase follow the server's clock,
// which is not known yet in a window that opened without internet.
let volgnummer = 0
const opId = () => `${Date.now().toString(36).padStart(9, '0')}-${String(volgnummer++).padStart(6, '0')}-${Math.random().toString(36).slice(2, 7)}`

export function leesLokaal(naam) {
  try {
    return JSON.parse(localStorage.getItem(naam))
  } catch {
    return null
  }
}

export function bewaarLokaal(naam, waarde) {
  try {
    if (waarde == null) localStorage.removeItem(naam)
    else localStorage.setItem(naam, JSON.stringify(waarde))
    return true
  } catch (err) {
    console.error('Could not keep a local copy:', err)
    return false
  }
}

function leesWachtrij(gameId) {
  const begin = opBegin(gameId)
  const ops = []
  for (let i = 0; i < localStorage.length; i++) {
    const naam = localStorage.key(i)
    if (!naam.startsWith(begin)) continue
    const data = leesLokaal(naam)
    if (data) ops.push({ id: naam.slice(begin.length), data })
  }
  // The ids are made in order of time.
  return ops.sort((a, b) => (a.id < b.id ? -1 : 1))
}

// The first version kept the server data and the queue together in one key.
function zetOudeOpslagOver(gameId) {
  const oud = leesLokaal(sleutel(gameId))
  if (!oud) return
  for (const op of oud.wachtrij || []) bewaarLokaal(opBegin(gameId) + op.id, op.data)
  if (oud.server && !leesLokaal(serverSleutel(gameId))) bewaarLokaal(serverSleutel(gameId), oud.server)
  bewaarLokaal(sleutel(gameId), null)
}

export function laatsteQuiz() {
  try {
    return localStorage.getItem(LAATSTE)
  } catch {
    return null
  }
}

// The games this browser is the director of, or saw last, newest first. First
// what this browser knows, then the same list with the news from the database.
export function openSpellen(meld) {
  const ids = new Set([laatsteQuiz()].filter(Boolean))
  for (let i = 0; i < localStorage.length; i++) {
    const m = /^boysquiz:(.+):geheim$/.exec(localStorage.key(i))
    if (m) ids.add(m[1])
  }
  const maak = (id, server) => {
    const spel = leesWachtrij(id).reduce((s, op) => pasToe(s, op.data), server || {})
    const quiz = spel.quiz || {}
    return spel.createdAt && { id, naam: spel.name || 'Quiz', begonnen: spel.createdAt, nu: quiz.nu, spelers: Object.keys(quiz.wie || {}).length }
  }
  const toon = (lijst) => meld(lijst.filter(Boolean).sort((a, b) => b.begonnen - a.begonnen))
  let weg = false
  const hier = [...ids].map((id) => maak(id, leesLokaal(serverSleutel(id))))
  toon(hier)
  Promise.all([...ids].map((id, i) => get(ref(database, `games/${id}`)).then((snap) => maak(id, snap.val()), () => hier[i]))).then((lijst) => !weg && toon(lijst))
  return () => {
    weg = true
  }
}

// Ends a game for everyone, and forgets it here.
export async function verwijderSpel(gameId) {
  await Promise.race([
    remove(ref(database, `games/${gameId}`)),
    new Promise((_, mis) => setTimeout(() => mis(new Error('no connection')), 6000)),
  ])
  const begin = `${sleutel(gameId)}:`
  for (const naam of Object.keys(localStorage)) if (naam.startsWith(begin)) localStorage.removeItem(naam)
  if (laatsteQuiz() === gameId) localStorage.removeItem(LAATSTE)
}

// Works offline too: the game is created on this device and sent later.
// `spelers`: the group's own list of players, if it has one.
// `iconen`: false for a quiz without icons.
// `inst`: the settings this quiz starts with, if it has any.
export function maakQuiz({ name, isPublic = true, style, spelers, iconen, inst }) {
  const gameId = nieuwId()
  const nu = Date.now()
  bewaarLokaal(opBegin(gameId) + opId(), {
    name: (name || '').trim() || 'The Boys Quiz - 2026',
    isPublic: Boolean(isPublic),
    style,
    createdAt: nu,
    lastUpdated: nu,
    ...(spelers && { 'quiz/spelers': spelers }),
    ...(iconen === false && { 'quiz/iconen': false }),
    ...(inst && { 'quiz/regie/inst': inst }),
  })
  return gameId
}

// Writes one path ("quiz/punten/abc") into a copy of the game.
function zet(doel, pad, waarde) {
  const [kop, ...rest] = pad.split('/')
  const kopie = { ...doel }
  if (rest.length) kopie[kop] = zet(kopie[kop], rest.join('/'), waarde)
  else if (waarde === null) delete kopie[kop]
  else kopie[kop] = waarde
  return kopie
}

export const pasToe = (spel, data) =>
  Object.entries(data).reduce((s, [pad, waarde]) => zet(s, pad, waarde), spel)

export function telPunten(quiz) {
  const scores = {}
  for (const r of Object.values(quiz?.punten || {})) scores[r.speler] = (scores[r.speler] || 0) + r.punten
  return scores
}

function stand(server, wachtrij) {
  const spel = wachtrij.reduce((s, op) => pasToe(s, op.data), server || {})
  const quiz = spel.quiz || {}
  return {
    naam: spel.name,
    stijl: spel.style,
    scores: telPunten(quiz),
    regels: Object.entries(quiz.punten || {})
      .map(([id, r]) => ({ id, ...r }))
      .sort((a, b) => b.t - a.t || (a.id < b.id ? 1 : -1)),
    nietMee: quiz.nietMee || {},
    quiz,
  }
}

// `volgt`: this window (the TV) leaves the sending to another one if it can.
export function openQuiz(gameId, opWijziging, { volgt = false } = {}) {
  const verstuurd = new Set()
  const pad = (rest = '') => ref(database, `games/${gameId}${rest}`)
  let server
  let verbonden = false
  let verschil = leesLokaal('boysquiz:klok') || 0
  let fout = null
  let weg = false
  let gestopt = false
  let aanwezig = null

  // The window that holds this lock sends. A window someone looks at takes it
  // over, because a tab in the background of a phone may be asleep.
  let verzender = !navigator.locks
  let laatLos = () => {}
  function wordVerzender() {
    if (verzender || gestopt) return
    navigator.locks
      .request(`boysquiz:verzender:${gameId}`, volgt ? {} : { steal: true }, () => {
        if (gestopt) return undefined
        verzender = true
        verstuur()
        return new Promise((klaar) => {
          laatLos = klaar
        })
      })
      .catch(() => {})
      .finally(() => {
        verzender = false
      })
  }

  zetOudeOpslagOver(gameId)
  server = leesLokaal(serverSleutel(gameId)) || undefined
  try {
    localStorage.setItem(LAATSTE, gameId)
  } catch {
    // Only used to offer "continue" on the start screen.
  }

  let laatst
  function bereken() {
    const wachtrij = leesWachtrij(gameId)
    laatst = {
      ...stand(server, wachtrij),
      bekend: Boolean(server || wachtrij.length),
      wacht: wachtrij.length,
      verbonden,
      verschil,
      fout,
      weg,
    }
    return laatst
  }
  function meld() {
    if (!gestopt) opWijziging(bereken())
  }

  function verstuur() {
    if (gestopt || !verzender || !verbonden) return
    for (const op of leesWachtrij(gameId)) {
      if (verstuurd.has(op.id)) continue
      verstuurd.add(op.id)
      update(pad(), op.data)
        .then(() => {
          fout = null
          bewaarLokaal(opBegin(gameId) + op.id, null)
        })
        .catch((err) => {
          // Stays in the queue, so nothing is lost on this device.
          verstuurd.delete(op.id)
          fout = err.message
        })
        .finally(meld)
    }
  }

  function wijzig(data) {
    bewaarLokaal(opBegin(gameId) + opId(), { ...data, lastUpdated: Date.now() })
    verstuur()
    meld()
  }

  // Shows the others that this phone is connected. Firebase removes it itself
  // when the connection drops.
  function meldAanwezig() {
    if (!aanwezig || !verbonden) return
    const plek = pad(`/quiz/online/${aanwezig.speler}/${aanwezig.toestel}`)
    onDisconnect(plek).remove().catch(() => {})
    set(plek, true).catch(() => {})
  }

  const stopSpel = onValue(
    pad(),
    (snap) => {
      server = snap.val() || undefined
      weg = !server && !leesWachtrij(gameId).length
      bewaarLokaal(serverSleutel(gameId), server)
      meld()
    },
    (err) => {
      fout = err.message
      meld()
    }
  )
  const stopVerbinding = onValue(ref(database, '.info/connected'), (snap) => {
    verbonden = snap.val() === true
    if (verbonden) {
      verstuur()
      meldAanwezig()
    }
    meld()
  })
  // The countdown compares this device's clock with the server's.
  const stopKlok = onValue(ref(database, '.info/serverTimeOffset'), (snap) => {
    if (!Number.isFinite(snap.val()) || !verbonden) return
    verschil = snap.val()
    bewaarLokaal('boysquiz:klok', verschil)
    meld()
  })

  // Another window on this computer changed something. While offline its
  // server copy can be newer than ours.
  const anderVenster = (e) => {
    if (e.key === serverSleutel(gameId) && !verbonden && e.newValue) server = JSON.parse(e.newValue)
    else if (!e.key?.startsWith(opBegin(gameId))) return
    if (e.newValue) verstuur()
    meld()
  }
  window.addEventListener('storage', anderVenster)

  // A phone that was locked often still holds a dead connection.
  let verborgen = 0
  const zichtbaar = () => {
    if (document.visibilityState === 'hidden') {
      verborgen = Date.now()
      return
    }
    if (!volgt) wordVerzender()
    if (verborgen && Date.now() - verborgen > 5000) {
      verborgen = 0
      goOffline(database)
      goOnline(database)
    }
  }
  document.addEventListener('visibilitychange', zichtbaar)

  wordVerzender()
  meld()

  return {
    wijzig,
    // The newest data, also between two renders.
    nu: () => laatst,
    aanwezig(speler, toestel) {
      if (aanwezig && aanwezig.speler !== speler && verbonden) {
        remove(pad(`/quiz/online/${aanwezig.speler}/${aanwezig.toestel}`)).catch(() => {})
      }
      aanwezig = speler ? { speler, toestel } : null
      meldAanwezig()
    },
    // A check of the phones: the director asks, every phone that hears it gives
    // the same number back. Not kept when offline, an old answer means nothing.
    ping(t) {
      if (verbonden) set(pad('/quiz/ping'), t).catch(() => {})
    },
    pong(speler, t) {
      if (verbonden) set(pad(`/quiz/pong/${speler}`), t).catch(() => {})
    },
    // Only for fun, so it is not kept when there is no connection.
    emoji(speler, { e, n }) {
      if (verbonden) set(pad(`/quiz/emo/${speler}`), { e, n, t: Date.now() + verschil }).catch(() => {})
    },
    geef(spelers, punten, reden) {
      const groep = nieuwId()
      const t = Date.now()
      const data = {}
      for (const speler of spelers) {
        data[`quiz/punten/${nieuwId()}`] = { speler, punten, reden: reden || '', groep, t }
      }
      wijzig(data)
    },
    verwijder(ids) {
      if (ids.length) wijzig(Object.fromEntries(ids.map((id) => [`quiz/punten/${id}`, null])))
    },
    zetMee(speler, mee) {
      wijzig({ [`quiz/nietMee/${speler}`]: mee ? null : true })
    },
    async verwijderQuiz() {
      await verwijderSpel(gameId)
    },
    stop() {
      gestopt = true
      laatLos()
      stopSpel()
      stopVerbinding()
      stopKlok()
      window.removeEventListener('storage', anderVenster)
      document.removeEventListener('visibilitychange', zichtbaar)
    },
  }
}
