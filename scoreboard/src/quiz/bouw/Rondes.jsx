// The rounds with their questions: a list to order, one round open at a time.
import { useEffect, useRef, useState } from 'react'
import { STIJLEN } from '../stijlen'
import { maakId, spelersVan } from '../spelers'
import { half } from '../spel/loop'
import { getal, puntVelden } from '../spel/afspraken'
import { PerRonde } from './Instellingen'
import { SOORT, VOORBEELD } from './soorten'
import { Kies, Meer, schuif, Tekst, Vink, Weg, wissel, zonder } from './velden'
import Vraag from './Vraag'

const KLEUREN = ['#F2C14E', '#FF5FA8', '#4FA8FF', '#1ED760', '#B06CFF', '#F08A24', '#2FC4B2', '#D3152C']
// The rest of a round's colour follows from the one that is picked: a text
// that reads on it, and a light one for the titles.
function kleurVan(accent) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(accent.slice(i, i + 2), 16))
  const meng = (naar, deel) => `#${[r, g, b].map((x) => Math.round(x + (naar - x) * deel).toString(16).padStart(2, '0')).join('')}`
  return { accent, op: 0.3 * r + 0.59 * g + 0.11 * b > 110 ? meng(0, 0.85) : '#ffffff', titel: meng(255, 0.65) }
}
function Kleur({ v, zet }) {
  const nu = v?.accent.toUpperCase()
  return (
    <div className="bw-lijst" role="group" aria-label="Kleur van de ronde">
      <span>Kleur van de ronde</span>
      <div className="bw-rij bw-kleuren">
        <button type="button" aria-pressed={!v} onClick={() => zet(undefined)}>Gewoon</button>
        {KLEUREN.map((k) => <button key={k} type="button" aria-label={`Kleur ${k}`} aria-pressed={nu === k} style={{ background: k }} onClick={() => nu !== k && zet(kleurVan(k))} />)}
        <label>Eigen kleur<input type="color" value={v?.accent || '#F2C14E'} onChange={(e) => zet(kleurVan(e.target.value.toUpperCase()))} /></label>
      </div>
    </div>
  )
}

// What a round gives without a choice (maakQuiz in loop.js).
function gewoon(r) {
  const punten = r.punten ?? (['teken', 'lijst'].includes(r.soort) ? 1 : 2)
  return { punten, naast: half(punten), beurt: punten, bonus: 2, alles: 0 }
}

// The questions of a round, or its examples (`voorbeeld`).
function Vragen({ r, pas, veld, spelers, gasten, onKijk }) {
  const voorbeeld = veld === 'voorbeeld'
  const vragen = r[veld] || []
  const mix = r.soort === 'tekst' || r.soort === 'keuze'
  const wat = voorbeeld ? 'Voorbeeld' : 'Vraag'
  return vragen.map((v, n) => {
    const eigen = v.soort && (voorbeeld || mix) ? v.soort : r.soort
    // With what there is by then: choosing a file takes a moment.
    const zet = (w) => pas((oud) => ({ [veld]: oud[veld].map((x, i) => (i === n ? { ...x, ...(typeof w === 'function' ? w(x) : w) } : x)) }))
    return (
      <article key={`${vragen.length}-${n}`} className={voorbeeld ? 'oefen' : ''} onFocus={(e) => { e.stopPropagation(); onKijk({ [voorbeeld ? 'x' : 'q']: n }) }} onPointerDown={() => onKijk({ [voorbeeld ? 'x' : 'q']: n })}>
        <div className="bw-kop">
          <b>{wat} {n + 1}</b>
          {!voorbeeld && mix && <button type="button" onClick={() => zet(eigen === 'keuze' ? { soort: 'tekst', opties: undefined, goed: '' } : { soort: 'keuze', opties: ['', '', '', ''], goed: 'A', ook: undefined })}>{eigen === 'keuze' ? 'Maak hier typen van' : 'Maak hier meerkeuze van'}</button>}
          <button type="button" disabled={!n} aria-label="Eerder" onClick={() => { pas({ [veld]: schuif(vragen, n, n - 1) }); onKijk({ [voorbeeld ? 'x' : 'q']: n - 1 }) }}>↑</button>
          <button type="button" disabled={n === vragen.length - 1} aria-label="Later" onClick={() => { pas({ [veld]: schuif(vragen, n, n + 1) }); onKijk({ [voorbeeld ? 'x' : 'q']: n + 1 }) }}>↓</button>
          <Weg wat={`${wat.toLowerCase()} ${n + 1}`} onKlik={() => pas({ [veld]: zonder(vragen, n) })} />
        </div>
        {voorbeeld && <Kies label="Soort vraag" v={eigen} zet={(soort) => pas({ [veld]: wissel(vragen, n, nieuwVoorbeeld(r, soort, spelers)) })} opties={VOORBEELD.map((s) => [s, SOORT[s].naam])} />}
        <Vraag key={eigen} soort={eigen} v={v} zet={zet} spelers={spelers} gasten={gasten} voorbeeld={voorbeeld} />
      </article>
    )
  })
}
const nieuwVoorbeeld = (r, soort, spelers) => ({ ...(soort !== r.soort && { soort }), ...SOORT[soort].nieuw(spelers) })

function Ronde({ r, i, aantal, zet, weg, verplaats, open, onOpen, spelers, gasten, thema, fout, onKijk }) {
  const soort = SOORT[r.soort] || { naam: r.soort, wat: '' }
  // The round above closes when this one opens, which would push it out of sight.
  const kaart = useRef(null)
  useEffect(() => {
    if (open && kaart.current.getBoundingClientRect().top < 60) kaart.current.scrollIntoView()
  }, [open])
  const pas = (w) => zet((oud) => ({ ...oud, ...(typeof w === 'function' ? w(oud) : w) }))
  const vragen = r.vragen || []
  const mix = r.soort === 'tekst' || r.soort === 'keuze'
  const beelden = Object.keys(STIJLEN[thema]?.quiz || {})
  const decors = thema === 'vuurwerknacht' ? [['dak', 'Dak met vuurwerk'], ['club', 'Zaal met gordijn'], ['kamer', 'Huiskamer'], ['gracht', 'Gracht'], ['skyline', 'Huisjes']] : [['gordijn', 'Gordijn'], ['takken', 'Takken'], ['dorp', 'Dorp'], ['haard', 'Haard'], ['kanaal', 'Kanaal'], ['diner', 'Diner'], ['bergtop', 'Bergtop'], ['ijs', 'IJs'], ['comedy', 'Podium']]
  const props = beelden.filter((n) => n === r.prop || (!decors.some(([d]) => d === n) && !n.startsWith('cadeau')))
  const punten = gewoon(r)
  const anders = ['punten', 'naast', 'alles', 'beurt', 'bonus', 'inzet', 'kleur'].filter((k) => r[k] != null && r[k] !== false).length + Object.keys(r.instellingen || {}).length
  return (
    <li ref={kaart} className={fout ? 'mist' : ''}>
      <div className="bw-kop">
        <button type="button" className="bw-open" aria-expanded={open} onClick={onOpen}><i>{i + 1}</i><b>{r.naam || soort.naam}</b><small>{soort.naam}{vragen.length ? `, ${vragen.length} ${vragen.length === 1 ? 'vraag' : 'vragen'}` : ''}</small></button>
        <button type="button" disabled={!i} aria-label="Eerder" onClick={() => verplaats(-1)}>↑</button>
        <button type="button" disabled={i === aantal - 1} aria-label="Later" onClick={() => verplaats(1)}>↓</button>
      </div>
      {fout && <p className="bw-fout">{fout}</p>}
      {open && (
        <div className="bw-ronde" onFocus={() => onKijk({})}>
          <p className="bw-hulp">{soort.wat}</p>
          <div className="bw-rij">
            <Tekst label="Naam van de ronde" v={r.naam} zet={(naam) => pas({ naam })} />
            <Tekst label="Uitleg op tv" v={r.uitleg} zet={(uitleg) => pas({ uitleg })} />
          </div>
          <details>
            <summary>Plaatje, achtergrond en kleur</summary>
            <div className="bw-props">{props.map((n) => <button key={n} type="button" aria-label={`Plaatje ${n}`} aria-pressed={r.prop === n} onClick={() => pas({ prop: n })}><img src={STIJLEN[thema].quiz[n]} alt="" loading="lazy" /></button>)}</div>
            <Kies label="Achtergrond" v={r.decor} zet={(decor) => pas({ decor })} opties={[['', 'Gewoon'], ...decors]} />
            <Kleur v={r.kleur} zet={(kleur) => pas({ kleur })} />
          </details>
          {(r.soort !== 'orde' || r.instellingen) && (
            <Meer titel="Punten en spelregels" n={anders}>
              {mix && <Vink label="Laat iedereen eerst punten inzetten" v={r.inzet} zet={(inzet) => pas({ inzet })} />}
              {!r.inzet && <div className="bw-regels">{puntVelden(r).map(([k, label]) => <Tekst key={k} label={label} soort="number" min="0" max="50" step="0.5" plek={getal(punten[k])} v={r[k]} zet={(x) => pas({ [k]: x })} />)}</div>}
              <PerRonde r={r} zet={pas} />
            </Meer>
          )}
          {r.soort === 'schets' && (
            <div className="bw-lijst">
              <span>Wat tekent iedereen? Alleen die speler ziet het.</span>
              {spelers.map((s) => <div key={s.id} className="bw-optie"><b className="breed">{s.naam}</b><input aria-label={`Wat tekent ${s.naam}?`} value={r.geheim?.[s.id] || ''} onChange={(e) => pas({ geheim: { ...r.geheim, [s.id]: e.target.value } })} /></div>)}
            </div>
          )}
          {r.soort !== 'orde' && (
            <Meer titel="Voorbeeldvraag" n={r.voorbeeld?.length} telt="gemaakt">
              <p className="bw-hulp">Een oefenvraag aan het begin van de ronde. Die geeft geen punten, en de spelleider kan hem overslaan.{r.soort === 'lijst' && ' Zet er twee in, één per manier van spelen. Dan stemmen de spelers daarna hoe ze de ronde spelen.'}</p>
              <Vragen r={r} pas={pas} veld="voorbeeld" spelers={spelers} gasten={gasten} onKijk={onKijk} />
              <button type="button" onClick={() => pas({ voorbeeld: [...(r.voorbeeld || []), nieuwVoorbeeld(r, VOORBEELD.includes(r.soort) ? r.soort : 'keuze', spelers)] })}>Voorbeeld erbij</button>
            </Meer>
          )}
          {soort.nieuw && <Vragen r={r} pas={pas} veld="vragen" spelers={spelers} gasten={gasten} onKijk={onKijk} />}
          <div className="bw-rij">
            {soort.nieuw && <button type="button" className="hoofd" onClick={() => { pas({ vragen: [...vragen, soort.nieuw(spelers)] }); onKijk({ q: vragen.length }) }}>Vraag erbij</button>}
            <Weg wat="deze ronde" tekst="Ronde weg" onKlik={weg} />
          </div>
        </div>
      )}
    </li>
  )
}

// `onKijk`: tells which question, example or round is being edited.
export default function Rondes({ q, zet, open, setOpen, fout, onKijk }) {
  const [kiest, setKiest] = useState(!q.rondes.length)
  const spelers = spelersVan(q).map((s, i) => ({ ...s, naam: s.naam || `Speler ${i + 1}` }))
  const { rondes } = q
  // People in a chat who do not play.
  const alles = JSON.stringify(rondes)
  const gasten = {
    lijst: q.gasten || [],
    vrij: (id) => q.gasten?.some((g) => g.id === id) && !alles.includes(`"${id}"`),
    weg: (id) => zet((oud) => ({ gasten: oud.gasten.filter((g) => g.id !== id) })),
    erbij: (naam) => {
      const oud = gasten.lijst.find((g) => g.naam.toLowerCase() === naam.toLowerCase())
      const id = oud?.id || maakId(naam, [...spelers, ...gasten.lijst].map((s) => s.id))
      if (!oud) zet((nu) => ({ gasten: [...(nu.gasten || []), { id, naam }] }))
      return id
    },
  }
  const [, mist, wat] = /^Ronde (\d+)(?:, )?:? ?(.*)$/.exec(fout?.message || '') || []
  const kies = (soort) => {
    const s = SOORT[soort]
    zet({ rondes: [...rondes, { soort, naam: s.naam, uitleg: '', prop: q.thema === 'vuurwerknacht' ? s.prop : 'boom', decor: q.thema === 'vuurwerknacht' ? ['dak', 'club', 'kamer', 'gracht'][rondes.length % 4] : 'gordijn', ...(s.nieuw && { vragen: [s.nieuw(spelers)] }), ...(soort === 'schets' && { geheim: {} }) }] })
    setOpen(rondes.length)
    setKiest(false)
  }
  return (
    <section>
      <h2>Rondes en vragen</h2>
      <ol className="bw-rondes">
        {rondes.map((r, i) => (
          <Ronde
            key={i} r={r} i={i} aantal={rondes.length} spelers={spelers} gasten={gasten} thema={q.thema} open={open === i} onOpen={() => setOpen(open === i ? -1 : i)}
            fout={Number(mist) === i + 1 ? wat : ''}
            onKijk={(wat) => onKijk({ r: i, ...wat })}
            zet={(n) => zet((oud) => ({ rondes: oud.rondes.map((x, k) => (k === i ? n(x) : x)) }))}
            weg={() => { zet({ rondes: zonder(rondes, i) }); setOpen(-1) }}
            verplaats={(n) => { zet({ rondes: schuif(rondes, i, i + n) }); setOpen(open === i ? i + n : -1) }}
          />
        ))}
      </ol>
      {kiest ? (
        <div className="bw-kiezen">
          <h3>Wat voor ronde?</h3>
          <div>
            {Object.entries(SOORT).map(([id, s]) => <button key={id} type="button" onClick={() => kies(id)}><b>{s.naam}</b>{s.wat}</button>)}
          </div>
        </div>
      ) : (
        <button type="button" className="hoofd" onClick={() => setKiest(true)}>Ronde erbij</button>
      )}
    </section>
  )
}
