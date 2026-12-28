// The boxes of the maker.
import { useState } from 'react'
import { Hint } from '../spel/Beeld'
import { isEmoji } from '../emoji'
import { PLATEN } from '../plaatjes'
import { bewaarBestanden, pasAan, useBestand } from '../spel/media'

export const Tekst = ({ label, hulp, v, zet, plek, lang, soort = 'text', ...rest }) => (
  <label className="bw-veld">
    <span>{label}</span>
    {lang ? <textarea rows="2" value={v || ''} placeholder={plek} onChange={(e) => zet(e.target.value)} {...rest} /> : <input type={soort} value={v ?? ''} placeholder={plek} onChange={(e) => zet(soort === 'number' ? (e.target.value === '' ? undefined : Number(e.target.value)) : e.target.value)} {...rest} />}
    {hulp && <small>{hulp}</small>}
  </label>
)

// Seconds, also written as minutes: 80 or 1:20.
const alsTijd = (n) => (n == null || n === '' ? '' : n < 60 ? String(n).replace('.', ',') : `${Math.floor(n / 60)}:${String(Math.round((n % 60) * 10) / 10).replace('.', ',').replace(/^(\d)(?!\d)/, '0$1')}`)
export function Tijd({ label, hulp, v, zet }) {
  const [tekst, setTekst] = useState(null)
  const typ = (t) => {
    setTekst(t)
    const m = /^(?:(\d+):)?(\d+(?:[.,]\d*)?)$/.exec(t.trim())
    if (!t.trim()) zet(undefined)
    else if (m) zet(Number(m[1] || 0) * 60 + Number(m[2].replace(',', '.')))
  }
  return <Tekst label={label} hulp={hulp} plek="1:20" inputMode="text" v={tekst ?? alsTijd(v)} zet={typ} onBlur={() => setTekst(null)} />
}

// Everything that can stay as it is. It says when something in it is not.
export const Meer = ({ titel = 'Meer opties', n = 0, telt = 'aangepast', children }) => (
  <details className="bw-meer">
    <summary>{titel}{n > 0 && <small>{n} {telt}</small>}</summary>
    <div>{children}</div>
  </details>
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

export const Weg = ({ onKlik, wat, tekst = 'Weg' }) => <button type="button" className="bw-weg" aria-label={`Haal ${wat} weg`} onClick={onKlik}>{tekst}</button>

export const Vink = ({ label, v, zet }) => (
  <label className="bw-vink"><input type="checkbox" checked={Boolean(v)} onChange={(e) => zet(e.target.checked)} />{label}</label>
)

// Other answers that are right too, with commas between them.
export const Ook = ({ v = [], zet, kaal }) => {
  const [tekst, setTekst] = useState(v.join(', '))
  const typ = (t) => {
    setTekst(t)
    zet(t.split(',').map((x) => x.trim()).filter(Boolean))
  }
  if (kaal) return <input aria-label={kaal} placeholder="Ook goed: bijnaam, afkorting" value={tekst} onChange={(e) => typ(e.target.value)} />
  return <Tekst label="Ook goed" hulp="Andere woorden die je goed rekent, met een komma ertussen. Tikfouten herkent de quiz zelf." v={tekst} zet={typ} />
}

// Every file gets a name of its own: phones call many photos "image.jpg".
async function neem(bestand) {
  const [, basis, eind] = /^(.*?)(\.[a-z0-9]+)?$/i.exec(bestand.name)
  const naam = `${basis.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 30)}-${Math.random().toString(36).slice(2, 6)}${(eind || `.${bestand.type.split('/')[1]}`).toLowerCase()}`
  await bewaarBestanden([new File([bestand], naam, { type: bestand.type })])
  return naam
}

// Chooses a file and keeps it in this browser.
export function Bestand({ tekst, soort = 'image/*', zet }) {
  const [melding, setMelding] = useState('')
  const upload = async (e) => {
    const bestand = e.target.files[0]
    e.target.value = ''
    if (!bestand) return
    try {
      zet(await neem(bestand))
      setMelding('')
    } catch {
      setMelding('Dit bestand past niet meer in deze browser.')
    }
  }
  return (
    <>
      <label className="bw-knop">{tekst}<input type="file" accept={soort} hidden onChange={upload} /></label>
      {melding && <p className="bw-fout">{melding}</p>}
    </>
  )
}

// A small picture that travels in the quiz itself.
const KLEIN = 320
function teken(breed, hoog, hoe) {
  const doek = document.createElement('canvas')
  doek.width = breed
  doek.height = hoog
  hoe(doek.getContext('2d'))
  return doek.toDataURL('image/webp', 0.82)
}
async function verklein(bestand) {
  const beeld = await createImageBitmap(bestand)
  const schaal = Math.min(1, KLEIN / Math.max(beeld.width, beeld.height))
  const [b, h] = [beeld.width, beeld.height].map((n) => Math.max(1, Math.round(n * schaal)))
  return teken(b, h, (g) => g.drawImage(beeld, 0, 0, b, h))
}
const vanEmoji = (emoji) => teken(KLEIN, KLEIN, (g) => {
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `${KLEIN * (isEmoji(emoji) && [...new Intl.Segmenter().segment(emoji)].length > 1 ? 0.4 : 0.76)}px sans-serif`
  g.fillText(emoji, KLEIN / 2, KLEIN * 0.54)
})
export function Prentje({ v, zet }) {
  const [melding, setMelding] = useState('')
  const upload = async (e) => {
    const bestand = e.target.files[0]
    e.target.value = ''
    if (!bestand) return
    await verklein(bestand).then((x) => { zet(x); setMelding('') }, () => setMelding('Dit plaatje kan deze browser niet openen.'))
  }
  return (
    <div className="bw-prentje">
      <span>Klein plaatje in de hoek</span>
      <div className="bw-rij">
        {v && <img src={v} alt="" />}
        <label className="bw-knop">Kies een plaatje<input type="file" accept="image/*" hidden onChange={upload} /></label>
        <input className="kort" aria-label="Of typ een emoji" placeholder="of emoji" value="" onChange={(e) => isEmoji(e.target.value) && zet(vanEmoji(e.target.value))} />
        {v && <button type="button" onClick={() => zet(undefined)}>Weg</button>}
      </div>
      {melding && <p className="bw-fout">{melding}</p>}
    </div>
  )
}

// Points at a place in a photo or video: what to hide behind a bauble (r), or
// what to show from close by (maal).
export function Wijs({ naam, wat, v, stop, zet }) {
  const bestand = useBestand(naam)
  if (!bestand) return <p className="bw-hulp">Kies eerst het bestand.</p>
  const p = { x: 0.5, y: 0.5, ...(wat === 'bal' ? { r: 0.08 } : { maal: 4 }), ...(typeof v === 'object' && v) }
  const nieuw = (w) => {
    // What the director pointed out earlier in this browser no longer holds.
    if (bestand.bal || bestand.kader) pasAan(naam, { bal: null, kader: null })
    zet({ ...p, ...w })
  }
  const deel = 100 / (p.maal || 1)
  const rand = (x) => Math.min(100 - deel, Math.max(0, x * 100 - deel / 2))
  return (
    <div className="bw-wijs">
      <span>{wat === 'bal' ? 'Tik op wat verborgen moet blijven' : 'Tik op het stukje dat je eerst laat zien'}</span>
      <div
        onClick={(e) => {
          const vak = e.currentTarget.getBoundingClientRect()
          nieuw({ x: (e.clientX - vak.left) / vak.width, y: (e.clientY - vak.top) / vak.height })
        }}
      >
        {bestand.film ? <video src={bestand.url} muted playsInline preload="auto" onLoadedMetadata={(e) => { e.target.currentTime = Math.min(stop || 0.1, e.target.duration) }} /> : <img src={bestand.url} alt="" />}
        {typeof v !== 'object' || v.x == null ? null : wat === 'bal' ? <i className="bal" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${p.r * 200}%` }} /> : <i style={{ left: `${rand(p.x)}%`, top: `${rand(p.y)}%`, width: `${deel}%`, height: `${deel}%` }} />}
      </div>
      <label>{wat === 'bal' ? 'Hoe groot' : 'Hoe dichtbij'}{wat === 'bal' ? <input type="range" min="0.02" max="0.4" step="0.01" value={p.r} onChange={(e) => nieuw({ r: Number(e.target.value) })} /> : <input type="range" min="1.5" max="12" step="0.5" value={p.maal} onChange={(e) => nieuw({ maal: Number(e.target.value) })} />}</label>
    </div>
  )
}

// A picture: a file, one that comes with the program, or emoji.
export function Plaatje({ label, v, zet, emoji, klein }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`bw-plaatje ${klein ? 'klein' : ''}`}>
      <span>{label}</span>
      <div className="bw-toon">{v ? <Hint naam={v} /> : <em>Nog leeg</em>}</div>
      <div className="bw-rij">
        <Bestand tekst="Kies een foto" zet={(x) => { zet(x); setOpen(false) }} />
        <button type="button" onClick={() => setOpen(!open)}>{emoji ? 'Plaatjes en emoji' : 'Plaatjes'}</button>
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
