// Small pictures every screen uses: names, faces, drawings and answers.
import { leesRij } from './lijst'
import { createContext, useContext, useMemo } from 'react'
import { SPELERS } from '../spelers'
import { useBestand } from './media'
import { isEmoji } from '../emoji'
import { LETTERS, lees } from './loop'

export const Thema = createContext(null)

export const naamVan = (id) => SPELERS.find((s) => s.id === id)?.naam || id
export const lichtVan = (id) => SPELERS.find((s) => s.id === id)?.licht
export const teken = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')

export function Naam({ id, breed, hoog }) {
  const { stijl } = useContext(Thema)
  const html = useMemo(() => stijl.naamIn(id, breed, hoog), [stijl, id, breed, hoog])
  return <span className="naamvak" dangerouslySetInnerHTML={{ __html: html }} />
}

// Without icons the name plate stands next to where the face would be.
export function Kop({ id, maat }) {
  const { stijl } = useContext(Thema)
  if (stijl.kaal) return null
  return (
    <div className="kop" style={{ '--s': `${maat}px`, '--pk': lichtVan(id) }}>
      <i className="dop" />
      <div className="bol">
        <img alt={naamVan(id)} src={stijl.beeld[id]} />
      </div>
    </div>
  )
}

// A player's picture, large and loose.
export function Figuur({ id, maat, ...rest }) {
  const { stijl } = useContext(Thema)
  return stijl.kaal ? null : <img className="speler" src={stijl.beeld[id]} alt={naamVan(id)} width={maat} height={maat} {...rest} />
}

const RAND = { rood: '#D3152C', groen: '#12804F', ivoor: '#C4AC74', blauw: '#3C6FD1' }
// `bij`: the name already stands next to it.
export function Mini({ id, rand, bij }) {
  const { stijl } = useContext(Thema)
  if (!id) return <span className="mini leeg">?</span>
  if (stijl.kaal) return bij ? null : <span className="mini-naam"><Naam id={id} breed={260} hoog={100} /></span>
  return (
    <span className="mini" style={{ '--pk': lichtVan(id), ...(rand && { '--rand': RAND[rand] || rand }) }}>
      <img alt={naamVan(id)} src={stijl.beeld[id]} />
    </span>
  )
}

/* ---------- drawings: a list of lines { k: colour, w: width, p: [x, y, x, y, ...] } on 400 x 300 ---------- */
export const PAPIERWIT = '#FFF9EC'
export function pad(p) {
  if (p.length < 4) return `M${p[0]} ${p[1]}l.1 .1`
  let s = `M${p[0]} ${p[1]}L`
  for (let i = 2; i < p.length; i += 2) s += `${p[i]} ${p[i + 1]} `
  return s
}
export function Tekening({ lijnen, className = '', ...rest }) {
  return (
    <svg className={`tek ${className}`} viewBox="0 0 400 300" role="img" aria-label="Tekening" {...rest}>
      {(lijnen || []).map((l, i) => (
        <path key={i} d={pad(l.p)} stroke={l.k} strokeWidth={l.w} />
      ))}
    </svg>
  )
}

// A hint: emoji, a picture of the program or a file on this computer.
export function Hint({ naam }) {
  const plaat = useBestand(isEmoji(naam) ? null : naam)
  if (isEmoji(naam)) return <span className="h-emoji">{naam}</span>
  if (plaat === null) return null
  return plaat?.goed && !plaat.film ? <img src={plaat.url} alt="" /> : <span className="h-mist">{naam} ontbreekt</span>
}

// One answer, in the same shape on the TV, the phone and the director screen.
export function Antwoord({ vraag, v }) {
  const a = lees(vraag.soort, v)
  if (!a) return null
  switch (vraag.soort) {
    case 'wie':
      return a.map((id, i) => <Mini key={i} id={id} rand={Array.isArray(vraag.slots[i]) ? vraag.slots[i][0] : vraag.slots[i]} />)
    case 'rang':
      if (vraag.woorden || vraag.opties) {
        return (
          <ol className="rangwoorden">
            {a.map((x, i) => (
              <li key={i}>{(vraag.woorden || vraag.opties)[LETTERS.indexOf(x)] || '?'}</li>
            ))}
          </ol>
        )
      }
      return (
        <span className="rangrij">
          {a.map((id, i) => (
            <span key={i}>
              <Mini id={id} />
              <b>{i + 1}</b>
            </span>
          ))}
        </span>
      )
    case 'meer':
      return a.map((id) => <Mini key={id} id={id} />)
    case 'keuze':
      return <b className={`letter ${a.length > 1 ? 'meer' : ''}`}>{a.split(',').sort().join(' ')}</b>
    case 'wijs':
      return <Mini id={a} />
    case 'lijst':
      return <span className="zin">{leesRij(a).join(', ')}</span>
    case 'teken':
      return <Tekening lijnen={a} />
    default:
      return <span className="zin">{a}</span>
  }
}
