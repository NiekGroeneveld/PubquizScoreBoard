// The boxes of the maker.
import { useState } from 'react'
import { Hint } from '../spel/Beeld'
import { isEmoji } from '../emoji'
import { PLATEN } from '../plaatjes'
import { bewaarBestanden } from '../spel/media'

export const Tekst = ({ label, hulp, v, zet, plek, lang, soort = 'text', ...rest }) => (
  <label className="bw-veld">
    <span>{label}</span>
    {lang ? <textarea rows="2" value={v || ''} placeholder={plek} onChange={(e) => zet(e.target.value)} {...rest} /> : <input type={soort} value={v ?? ''} placeholder={plek} onChange={(e) => zet(soort === 'number' ? (e.target.value === '' ? undefined : Number(e.target.value)) : e.target.value)} {...rest} />}
    {hulp && <small>{hulp}</small>}
  </label>
)

export const Kies = ({ label, hulp, v, zet, opties }) => (
  <label className="bw-veld">
    <span>{label}</span>
    <select value={v || ''} onChange={(e) => zet(e.target.value || undefined)}>
      {opties.map(([id, naam]) => <option key={id} value={id}>{naam}</option>)}
    </select>
    {hulp && <small>{hulp}</small>}
  </label>
)

export const Vink = ({ label, v, zet }) => (
  <label className="bw-vink"><input type="checkbox" checked={Boolean(v)} onChange={(e) => zet(e.target.checked)} />{label}</label>
)

// Other answers that are right too, with commas between them.
export const Ook = ({ v = [], zet }) => {
  const [tekst, setTekst] = useState(v.join(', '))
  return <Tekst label="Ook goed" hulp="Andere woorden die je goed rekent, met een komma ertussen. Tikfouten herkent de quiz zelf." v={tekst} zet={(t) => { setTekst(t); zet(t.split(',').map((x) => x.trim()).filter(Boolean)) }} />
}

// Every file gets a name of its own: phones call many photos "image.jpg".
async function neem(bestand) {
  const [, basis, eind] = /^(.*?)(\.[a-z0-9]+)?$/i.exec(bestand.name)
  const naam = `${basis.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 30)}-${Math.random().toString(36).slice(2, 6)}${(eind || `.${bestand.type.split('/')[1]}`).toLowerCase()}`
  await bewaarBestanden([new File([bestand], naam, { type: bestand.type })])
  return naam
}

// A picture: a file, one that comes with the program, or emoji.
export function Plaatje({ label, v, zet, emoji, film, klein }) {
  const [open, setOpen] = useState(false)
  const [melding, setMelding] = useState('')
  const upload = async (e) => {
    const bestand = e.target.files[0]
    e.target.value = ''
    if (!bestand) return
    try {
      zet(await neem(bestand))
      setOpen(false)
      setMelding('')
    } catch {
      setMelding('Dit bestand past niet meer in deze browser.')
    }
  }
  return (
    <div className={`bw-plaatje ${klein ? 'klein' : ''}`}>
      <span>{label}</span>
      <div className="bw-toon">{v ? film ? <em>{v}</em> : <Hint naam={v} /> : <em>Nog leeg</em>}</div>
      <div className="bw-rij">
        <label className="bw-knop">{film ? 'Kies een filmpje' : 'Kies een foto'}<input type="file" accept={film ? 'video/*' : 'image/*'} hidden onChange={upload} /></label>
        {!film && <button type="button" onClick={() => setOpen(!open)}>{emoji ? 'Plaatjes en emoji' : 'Plaatjes'}</button>}
        {v && <button type="button" onClick={() => zet('')}>Leeg</button>}
      </div>
      {open && (
        <div className="bw-platen">
          {emoji && <input aria-label="Typ een emoji" placeholder="Typ hier een emoji" value={isEmoji(v) ? v : ''} onChange={(e) => (e.target.value === '' || isEmoji(e.target.value)) && zet(e.target.value)} />}
          <div className="bw-raster">
            {Object.entries(PLATEN).map(([naam, url]) => <button key={naam} type="button" aria-label={naam} title={naam} aria-pressed={v === naam} onClick={() => { zet(naam); setOpen(false) }}><img src={url} alt="" loading="lazy" /></button>)}
          </div>
        </div>
      )}
      {melding && <p className="bw-fout">{melding}</p>}
    </div>
  )
}

export const wissel = (rij, i, w) => rij.map((x, n) => (n === i ? w : x))
export const zonder = (rij, i) => rij.filter((_, n) => n !== i)
export function schuif(rij, van, naar) {
  if (naar < 0 || naar >= rij.length) return rij
  const uit = [...rij]
  uit.splice(naar, 0, ...uit.splice(van, 1))
  return uit
}
