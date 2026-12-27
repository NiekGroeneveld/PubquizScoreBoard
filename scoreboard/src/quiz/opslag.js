// Scores of a quiz game, live in Firebase and safe without internet.
//
// Every award is its own record under games/<id>/quiz/punten, and a score is
// the sum of a player's records. Two devices can therefore enter points at the
// same time, and sending a record twice changes nothing.
//
// Each change goes into a queue in localStorage first and leaves it once
// Firebase has confirmed it. The screen shows server data plus the queue.
import { ref, push, update, onValue, remove } from 'firebase/database'
import { database } from '../firebase/config'

const sleutel = (gameId) => `boysquiz:${gameId}`
const LAATSTE = 'boysquiz:laatste'

function lees(gameId) {
  try {
    return JSON.parse(localStorage.getItem(sleutel(gameId))) || {}
  } catch {
    return {}
  }
}

function bewaar(gameId, wijziging) {
  const nieuw = { ...lees(gameId), ...wijziging }
  try {
    localStorage.setItem(sleutel(gameId), JSON.stringify(nieuw))
  } catch (err) {
    console.error('Could not keep a local copy of the scores:', err)
  }
  return nieuw
}

const nieuwId = () => push(ref(database, 'games')).key

export function laatsteQuiz() {
  try {
    return localStorage.getItem(LAATSTE)
  } catch {
    return null
  }
}

// Works offline too: the game is created on this device and sent later.
export function maakQuiz({ name, isPublic = true, style }) {
  const gameId = nieuwId()
  const nu = Date.now()
  const data = {
    name: (name || '').trim() || 'The Boys Quiz 2026',
    isPublic: Boolean(isPublic),
    style,
    createdAt: nu,
    lastUpdated: nu,
  }
  bewaar(gameId, { wachtrij: [{ id: nieuwId(), data }] })
  return gameId
}

// Writes one queued path ("quiz/punten/abc") into a copy of the game.
function zet(doel, pad, waarde) {
  const [kop, ...rest] = pad.split('/')
  const kopie = { ...doel }
  if (rest.length) kopie[kop] = zet(kopie[kop], rest.join('/'), waarde)
  else if (waarde === null) delete kopie[kop]
  else kopie[kop] = waarde
  return kopie
}

export function stand(lokaal) {
  let spel = lokaal.server || {}
  for (const op of lokaal.wachtrij || []) {
    for (const [pad, waarde] of Object.entries(op.data)) spel = zet(spel, pad, waarde)
  }
  const regels = Object.entries(spel.quiz?.punten || {})
    .map(([id, r]) => ({ id, ...r }))
    .sort((a, b) => b.t - a.t || (a.id < b.id ? 1 : -1))
  const scores = {}
  for (const r of regels) scores[r.speler] = (scores[r.speler] || 0) + r.punten
  return {
    naam: spel.name,
    stijl: spel.style,
    scores,
    regels,
    nietMee: spel.quiz?.nietMee || {},
  }
}

export function openQuiz(gameId, opWijziging) {
  const verstuurd = new Set()
  let verbonden = false
  let fout = null
  let weg = false
  let gestopt = false

  try {
    localStorage.setItem(LAATSTE, gameId)
  } catch {
    // Only used to offer "continue" on the start screen.
  }

  function meld() {
    if (gestopt) return
    const lokaal = lees(gameId)
    opWijziging({
      ...stand(lokaal),
      bekend: Boolean(lokaal.server || lokaal.wachtrij?.length),
      wacht: lokaal.wachtrij?.length || 0,
      verbonden,
      fout,
      weg,
    })
  }

  function verstuur() {
    for (const op of lees(gameId).wachtrij || []) {
      if (verstuurd.has(op.id)) continue
      verstuurd.add(op.id)
      update(ref(database, `games/${gameId}`), op.data)
        .then(() => {
          fout = null
          bewaar(gameId, {
            wachtrij: (lees(gameId).wachtrij || []).filter((o) => o.id !== op.id),
          })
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
    const op = { id: nieuwId(), data: { ...data, lastUpdated: Date.now() } }
    bewaar(gameId, { wachtrij: [...(lees(gameId).wachtrij || []), op] })
    verstuur()
    meld()
  }

  const stopSpel = onValue(
    ref(database, `games/${gameId}`),
    (snap) => {
      const server = snap.val()
      weg = !server && !lees(gameId).wachtrij?.length
      bewaar(gameId, { server: server || undefined })
      meld()
    },
    (err) => {
      fout = err.message
      meld()
    }
  )
  const stopVerbinding = onValue(ref(database, '.info/connected'), (snap) => {
    verbonden = snap.val() === true
    if (verbonden) verstuur()
    meld()
  })
  // Another tab on this computer changed the scores.
  const anderTab = (e) => e.key === sleutel(gameId) && meld()
  window.addEventListener('storage', anderTab)

  verstuur()
  meld()

  return {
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
      await remove(ref(database, `games/${gameId}`))
      localStorage.removeItem(sleutel(gameId))
      localStorage.removeItem(LAATSTE)
    },
    stop() {
      gestopt = true
      stopSpel()
      stopVerbinding()
      window.removeEventListener('storage', anderTab)
    },
  }
}
