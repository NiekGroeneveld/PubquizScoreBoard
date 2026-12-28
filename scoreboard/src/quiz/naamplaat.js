// Who a player is in a quiz without figures: a plate in their own colour, with
// their name in their own typeface.
import { LETTERTYPES } from './lettertypes'

const BREED = 520
const HOOG = 200
const RAND = 32
const veilig = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

// Dark or white letters, whichever is easier to read on this colour.
function inktOp(kleur) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const x = parseInt(kleur.slice(i, i + 2), 16) / 255
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.19 ? '#0B0D18' : '#FFFFFF'
}

const pen = document.createElement('canvas').getContext('2d')

// All plates have the same shape, so the letters fill what there is: on one
// line, or on two when that makes them clearly larger.
function letters({ naam, letter }, inkt) {
  const [familie, groot, snit, ruim = 0] = LETTERTYPES[letter] || LETTERTYPES.rond
  const tekst = naam || '?'
  const maat = (regel) => {
    pen.font = `${snit} 100px "${familie}"`
    return pen.measureText(regel)
  }
  const past = (regels) => Math.min((BREED - 2 * RAND) / Math.max(...regels.map((r) => maat(r).width + ruim * r.length)), (regels.length > 1 ? 0.78 : 1.2) * groot)
  const woorden = tekst.split(' ')
  let regels = [tekst]
  for (let i = 1; i < woorden.length; i++) {
    const twee = [woorden.slice(0, i).join(' '), woorden.slice(i).join(' ')]
    if (past(twee) > past(regels) * 1.1) regels = twee
  }
  const px = 100 * past(regels)
  const vast = maat('H').actualBoundingBoxAscent / 100
  return regels
    .map((regel, i) => {
      const m = maat(regel)
      // One line stands in the middle by its own letters, two by their capitals.
      const midden = regels.length > 1 ? (vast * px) / 2 + (i - 0.5) * 82 : ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 200) * px
      return `<text x="${BREED / 2}" y="${(HOOG / 2 + midden).toFixed(1)}" text-anchor="middle" fill="${inkt}" font-family="'${familie}'" font-size="${px.toFixed(1)}" font-weight="${snit.replace('italic ', '')}"${snit.startsWith('italic') ? ' font-style="italic"' : ''}${ruim ? ` letter-spacing="${ruim}"` : ''}>${veilig(regel)}</text>`
    })
    .join('')
}

export function naamplaat(speler, maxBreed, maxHoog, klasse = '') {
  const hoog = Math.min(maxHoog, (maxBreed * HOOG) / BREED)
  return `<svg class="naam plaat ${klasse}" role="img" aria-label="${veilig(speler.naam)}" style="height:${hoog.toFixed(1)}px;width:${((hoog * BREED) / HOOG).toFixed(1)}px;--pk:${speler.licht || speler.kleur}" viewBox="0 0 ${BREED} ${HOOG}"><rect x="5" y="5" width="${BREED - 10}" height="${HOOG - 10}" rx="38" fill="${speler.kleur}" stroke="#fff" stroke-width="7"/>${letters(speler, inktOp(speler.kleur))}</svg>`
}
