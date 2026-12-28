// The rounds with their questions: a list to order, one round open at a time.
import { useEffect, useRef, useState } from 'react'
import { STIJLEN } from '../stijlen'
import { spelersVan } from '../spelers'
import { letter } from '../spel/soorten'
import { SOORT } from './soorten'
import { Kies, Ook, Plaatje, schuif, Tekst, Vink, wissel, zonder } from './velden'

const Weg = ({ onKlik, wat, tekst = 'Weg' }) => <button type="button" className="bw-weg" aria-label={`Haal ${wat} weg`} onClick={onKlik}>{tekst}</button>

function Opties({ v, zet }) {
  const goed = [v.goed].flat()
  const opties = v.opties || []
  const tik = (x) => {
    const nieuw = goed.includes(x) ? goed.filter((y) => y !== x) : [...goed, x].sort()
    zet({ goed: nieuw.length === 1 ? nieuw[0] : nieuw })
  }
  return (
    <div className="bw-lijst">
      <span>Antwoorden. Vink aan wat goed is.</span>
      {opties.map((o, i) => (
        <div key={i} className="bw-optie">
          <input type="checkbox" aria-label={`Antwoord ${letter(i)} is goed`} checked={goed.includes(letter(i))} onChange={() => tik(letter(i))} />
          <b>{letter(i)}</b>
          <input aria-label={`Antwoord ${letter(i)}`} value={o} onChange={(e) => zet({ opties: wissel(opties, i, e.target.value) })} />
        </div>
      ))}
      <div className="bw-rij">
        {opties.length < 6 && <button type="button" onClick={() => zet({ opties: [...opties, ''] })}>Antwoord erbij</button>}
        {opties.length > 2 && <button type="button" onClick={() => zet({ opties: opties.slice(0, -1), goed: goed.filter((x) => x !== letter(opties.length - 1)) })}>Laatste weg</button>}
      </div>
    </div>
  )
}

function Volgorde({ v, zet, spelers }) {
  const mensen = v.volgorde.some((x) => spelers.some((s) => s.id === x))
  const waarden = v.waarden || v.volgorde.map(() => '')
  const wordt = (aan) => zet(aan ? { volgorde: spelers.slice(0, 4).map((s) => s.id), waarden: ['', '', '', ''].slice(0, spelers.length), balken: false } : { volgorde: ['', '', '', ''], waarden: ['', '', '', ''], balken: true })
  return (
    <div className="bw-lijst">
      <Vink label="Zet spelers op volgorde in plaats van woorden" v={mensen} zet={wordt} />
      <span>Van boven naar beneden: de meeste of hoogste eerst. Een getal erachter mag.</span>
      {v.volgorde.map((x, i) => (
        <div key={i} className="bw-optie">
          <b>{i + 1}</b>
          {mensen ? (
            <select aria-label={`Plek ${i + 1}`} value={x} onChange={(e) => zet({ volgorde: wissel(v.volgorde, i, e.target.value) })}>{spelers.map((s) => <option key={s.id} value={s.id}>{s.naam}</option>)}</select>
          ) : (
            <input aria-label={`Plek ${i + 1}`} value={x} onChange={(e) => zet({ volgorde: wissel(v.volgorde, i, e.target.value) })} />
          )}
          <input className="kort" aria-label={`Getal bij plek ${i + 1}`} placeholder="Getal" value={waarden[i] ?? ''} onChange={(e) => zet({ waarden: wissel(v.volgorde.map((_, n) => waarden[n] ?? ''), i, e.target.value) })} />
        </div>
      ))}
      <div className="bw-rij">
        {v.volgorde.length < (mensen ? spelers.length : 6) && <button type="button" onClick={() => zet({ volgorde: [...v.volgorde, mensen ? spelers.find((s) => !v.volgorde.includes(s.id)).id : ''], waarden: [...waarden, ''] })}>Plek erbij</button>}
        {v.volgorde.length > 3 && <button type="button" onClick={() => zet({ volgorde: v.volgorde.slice(0, -1), waarden: waarden.slice(0, -1) })}>Laatste weg</button>}
      </div>
      <Vink label="Laat de getallen zien als balken om op te slepen" v={v.balken} zet={(balken) => zet({ balken })} />
    </div>
  )
}

function Berichten({ v, zet, spelers }) {
  const pas = (i, plek, w) => zet({ berichten: wissel(v.berichten, i, wissel([...v.berichten[i], '', '', ''].slice(0, 4), plek, w)) })
  return (
    <div className="bw-lijst">
      <span>Berichten, van hoogstens vier mensen</span>
      {v.berichten.map((b, i) => (
        <div key={i} className="bw-optie">
          <select aria-label={`Afzender van bericht ${i + 1}`} value={b[0]} onChange={(e) => pas(i, 0, e.target.value)}>{spelers.map((s) => <option key={s.id} value={s.id}>{s.naam}</option>)}</select>
          <input aria-label={`Bericht ${i + 1}`} placeholder="Wat stond er?" value={b[1] || ''} onChange={(e) => pas(i, 1, e.target.value)} />
          <input className="kort" aria-label={`Tijd van bericht ${i + 1}`} placeholder="19:02" value={b[2] || ''} onChange={(e) => pas(i, 2, e.target.value)} />
          {v.berichten.length > 1 && <Weg wat={`bericht ${i + 1}`} onKlik={() => zet({ berichten: zonder(v.berichten, i) })} />}
        </div>
      ))}
      <div className="bw-rij"><button type="button" onClick={() => zet({ berichten: [...v.berichten, [spelers[0].id, '', '']] })}>Bericht erbij</button></div>
      <small>Zet ||streepjes|| om woorden die een naam verraden. Die zijn wazig tot het antwoord.</small>
    </div>
  )
}

const Antwoord = ({ v, zet }) => (
  <>
    <Tekst label="Goed antwoord" v={typeof v.goed === 'string' ? v.goed : ''} zet={(goed) => zet({ goed })} />
    <Ook v={v.ook} zet={(ook) => zet({ ook })} />
  </>
)

// A photo or video is answered by typing or by choosing.
function MetKeuze({ v, zet }) {
  return (
    <>
      <Vink label="Meerkeuze in plaats van typen" v={v.opties} zet={(aan) => zet(aan ? { opties: ['', '', ''], goed: 'A', ook: undefined } : { opties: undefined, goed: '' })} />
      {v.opties ? <Opties v={v} zet={zet} /> : <Antwoord v={v} zet={zet} />}
    </>
  )
}

function Vraag({ soort, v, zet, spelers }) {
  const vraag = <Tekst label="Vraag" lang v={v.vraag} zet={(x) => zet({ vraag: x })} />
  switch (soort) {
    case 'hints':
      return (
        <>
          {vraag}
          <div className="bw-hints">
            {v.hints.map((h, i) => (
              <div key={i}>
                <Plaatje label={`Hint ${i + 1}`} emoji v={h} zet={(x) => zet({ hints: wissel(v.hints, i, x) })} />
                <input aria-label={`Naam bij hint ${i + 1}`} placeholder="Wat is het? (mag leeg)" value={v.hintnamen?.[i] || ''} onChange={(e) => zet({ hintnamen: wissel(v.hints.map((_, n) => v.hintnamen?.[n] || ''), i, e.target.value) })} />
              </div>
            ))}
          </div>
          <Antwoord v={v} zet={zet} />
        </>
      )
    case 'keuze':
      return <>{vraag}<Opties v={v} zet={zet} /><Plaatje klein label="Foto erbij (mag leeg)" v={v.beeld} zet={(beeld) => zet({ beeld })} /></>
    case 'tekst':
      return <>{vraag}<Antwoord v={v} zet={zet} /><Plaatje klein label="Foto erbij (mag leeg)" v={v.beeld} zet={(beeld) => zet({ beeld })} /></>
    case 'foto':
      return (
        <>
          <Plaatje klein label="De foto" v={v.bestand} zet={(bestand) => zet({ bestand })} />
          <Vink label="Laat eerst maar een klein stukje zien" v={v.zoom} zet={(aan) => zet({ zoom: aan ? { x: 0.5, y: 0.5, maal: 4 } : undefined })} />
          {v.zoom && (
            <div className="bw-rij">
              <Tekst label="Van links (%)" soort="number" min="0" max="100" v={Math.round(v.zoom.x * 100)} zet={(n = 0) => zet({ zoom: { ...v.zoom, x: Math.min(1, Math.max(0, n / 100)) } })} />
              <Tekst label="Van boven (%)" soort="number" min="0" max="100" v={Math.round(v.zoom.y * 100)} zet={(n = 0) => zet({ zoom: { ...v.zoom, y: Math.min(1, Math.max(0, n / 100)) } })} />
              <Tekst label="Hoe dichtbij (x)" soort="number" min="2" max="12" v={v.zoom.maal} zet={(n) => zet({ zoom: { ...v.zoom, maal: Math.max(1.5, n || 4) } })} />
            </div>
          )}
          {vraag}
          <MetKeuze v={v} zet={zet} />
        </>
      )
    case 'video':
      return (
        <>
          <Plaatje klein film label="Het filmpje" v={v.bestand} zet={(bestand) => zet({ bestand })} />
          <Tekst label="Stopt na (seconden)" hulp="Leeg: het filmpje speelt helemaal af." soort="number" min="0" step="0.1" v={v.stop} zet={(stop) => zet({ stop })} />
          {vraag}
          <MetKeuze v={v} zet={zet} />
        </>
      )
    case 'wie':
      return (
        <>
          <Tekst label="Naam van de groepsapp" v={v.chat} zet={(chat) => zet({ chat })} />
          <Berichten v={v} zet={zet} spelers={spelers} />
          <Tekst label="Opmerking bij het antwoord (mag leeg)" v={v.noot} zet={(noot) => zet({ noot })} />
        </>
      )
    case 'meer':
      return (
        <>
          <Tekst label="Nummer" v={v.lied} zet={(lied) => zet({ lied })} />
          <Tekst label="Artiest" v={v.artiest} zet={(artiest) => zet({ artiest })} />
          <div className="bw-lijst">
            <span>Wie had dit nummer, en op welke plek? Plek 1 tot en met 3 telt dubbel.</span>
            {spelers.map((s) => (
              <div key={s.id} className="bw-optie">
                <b className="breed">{s.naam}</b>
                <input className="kort" type="number" min="1" aria-label={`Plek bij ${s.naam}`} placeholder="Plek" value={v.goed?.[s.id] ?? ''} onChange={(e) => {
                  const goed = { ...v.goed, [s.id]: Number(e.target.value) }
                  if (!e.target.value) delete goed[s.id]
                  zet({ goed })
                }} />
              </div>
            ))}
          </div>
          <Tekst label="Link van het nummer (mag leeg)" plek="https://open.spotify.com/track/..." v={v.spotify} zet={(spotify) => zet({ spotify })} />
        </>
      )
    case 'rang':
      return <>{vraag}<Volgorde v={v} zet={zet} spelers={spelers} /></>
    case 'lijst':
      return (
        <>
          {vraag}
          <div className="bw-lijst">
            <span>De antwoorden. Een hint staat vanaf het begin op tv.</span>
            {v.lijst.map((x, i) => {
              const regel = typeof x === 'string' ? { naam: x } : x
              return (
                <div key={i} className="bw-optie">
                  <b>{i + 1}</b>
                  <input aria-label={`Antwoord ${i + 1}`} value={regel.naam} onChange={(e) => zet({ lijst: wissel(v.lijst, i, { ...regel, naam: e.target.value }) })} />
                  <input aria-label={`Hint ${i + 1}`} placeholder="Hint (mag leeg)" value={regel.hint || ''} onChange={(e) => zet({ lijst: wissel(v.lijst, i, { ...regel, hint: e.target.value }) })} />
                  <Weg wat={`antwoord ${i + 1}`} onKlik={() => zet({ lijst: zonder(v.lijst, i) })} />
                </div>
              )
            })}
            {v.lijst.length < 20 && <div className="bw-rij"><button type="button" onClick={() => zet({ lijst: [...v.lijst, { naam: '', hint: '' }] })}>Antwoord erbij</button></div>}
          </div>
        </>
      )
    case 'opdracht':
      return (
        <>
          <Kies label="Speler" v={v.speler} zet={(speler) => zet({ speler })} opties={spelers.map((s) => [s.id, s.naam])} />
          {['A', 'B', 'C'].map((l, i) => <Tekst key={l} label={`Opdracht ${l}`} v={v.opdrachten[i]} zet={(x) => zet({ opdrachten: wissel([...v.opdrachten, '', '', ''].slice(0, 3), i, x) })} />)}
        </>
      )
    default:
      return vraag
  }
}

function Ronde({ r, i, aantal, zet, weg, verplaats, open, onOpen, spelers, thema, fout }) {
  const soort = SOORT[r.soort] || { naam: r.soort, wat: '' }
  // The round above closes when this one opens, which would push it out of sight.
  const kaart = useRef(null)
  useEffect(() => {
    if (open && kaart.current.getBoundingClientRect().top < 60) kaart.current.scrollIntoView()
  }, [open])
  const pas = (w) => zet({ ...r, ...w })
  const vragen = r.vragen || []
  const mix = r.soort === 'tekst' || r.soort === 'keuze'
  const beelden = Object.keys(STIJLEN[thema]?.quiz || {})
  const decors = thema === 'vuurwerknacht' ? [['dak', 'Dak met vuurwerk'], ['club', 'Zaal met gordijn'], ['kamer', 'Huiskamer'], ['gracht', 'Gracht'], ['skyline', 'Huisjes']] : [['gordijn', 'Gordijn'], ['takken', 'Takken'], ['dorp', 'Dorp'], ['haard', 'Haard'], ['kanaal', 'Kanaal'], ['diner', 'Diner'], ['bergtop', 'Bergtop'], ['ijs', 'IJs'], ['comedy', 'Podium']]
  const props = beelden.filter((n) => !decors.some(([d]) => d === n) && !n.startsWith('cadeau'))
  return (
    <li ref={kaart} className={fout ? 'mist' : ''}>
      <div className="bw-kop">
        <button type="button" className="bw-open" aria-expanded={open} onClick={onOpen}><i>{i + 1}</i><b>{r.naam || soort.naam}</b><small>{soort.naam}{vragen.length ? `, ${vragen.length} ${vragen.length === 1 ? 'vraag' : 'vragen'}` : ''}</small></button>
        <button type="button" disabled={!i} aria-label="Eerder" onClick={() => verplaats(-1)}>↑</button>
        <button type="button" disabled={i === aantal - 1} aria-label="Later" onClick={() => verplaats(1)}>↓</button>
      </div>
      {fout && <p className="bw-fout">{fout}</p>}
      {open && (
        <div className="bw-ronde">
          <p className="bw-hulp">{soort.wat}</p>
          <Tekst label="Naam van de ronde" v={r.naam} zet={(naam) => pas({ naam })} />
          <Tekst label="Uitleg op tv" v={r.uitleg} zet={(uitleg) => pas({ uitleg })} />
          <details>
            <summary>Plaatje, achtergrond en punten</summary>
            <div className="bw-props">{props.map((n) => <button key={n} type="button" aria-label={`Plaatje ${n}`} aria-pressed={r.prop === n} onClick={() => pas({ prop: n })}><img src={STIJLEN[thema].quiz[n]} alt="" loading="lazy" /></button>)}</div>
            <Kies label="Achtergrond" v={r.decor} zet={(decor) => pas({ decor })} opties={[['', 'Gewoon'], ...decors]} />
            {r.soort !== 'orde' && <Tekst label="Punten per goed antwoord" soort="number" min="1" max="50" plek={r.soort === 'teken' || r.soort === 'lijst' ? '1' : '2'} v={r.punten} zet={(punten) => pas({ punten })} />}
            {mix && <Vink label="Laat iedereen eerst punten inzetten" v={r.inzet} zet={(inzet) => pas({ inzet })} />}
          </details>
          {r.soort === 'schets' && (
            <div className="bw-lijst">
              <span>Wat tekent iedereen? Alleen die speler ziet het.</span>
              {spelers.map((s) => <div key={s.id} className="bw-optie"><b className="breed">{s.naam}</b><input aria-label={`Wat tekent ${s.naam}?`} value={r.geheim?.[s.id] || ''} onChange={(e) => pas({ geheim: { ...r.geheim, [s.id]: e.target.value } })} /></div>)}
            </div>
          )}
          {soort.nieuw && vragen.map((v, n) => {
            const eigen = mix && v.soort ? v.soort : r.soort
            const zetVraag = (w) => pas({ vragen: wissel(vragen, n, { ...v, ...w }) })
            return (
              <article key={n}>
                <div className="bw-kop">
                  <b>Vraag {n + 1}</b>
                  {mix && <button type="button" onClick={() => zetVraag(eigen === 'keuze' ? { soort: 'tekst', opties: undefined, goed: '' } : { soort: 'keuze', opties: ['', '', '', ''], goed: 'A', ook: undefined })}>{eigen === 'keuze' ? 'Maak hier typen van' : 'Maak hier meerkeuze van'}</button>}
                  <button type="button" disabled={!n} aria-label="Eerder" onClick={() => pas({ vragen: schuif(vragen, n, n - 1) })}>↑</button>
                  <button type="button" disabled={n === vragen.length - 1} aria-label="Later" onClick={() => pas({ vragen: schuif(vragen, n, n + 1) })}>↓</button>
                  <Weg wat={`vraag ${n + 1}`} onKlik={() => pas({ vragen: zonder(vragen, n) })} />
                </div>
                <Vraag soort={eigen} v={v} zet={zetVraag} spelers={spelers} />
              </article>
            )
          })}
          <div className="bw-rij">
            {soort.nieuw && <button type="button" className="hoofd" onClick={() => pas({ vragen: [...vragen, soort.nieuw(spelers)] })}>Vraag erbij</button>}
            <Weg wat="deze ronde" tekst="Ronde weg" onKlik={weg} />
          </div>
        </div>
      )}
    </li>
  )
}

export default function Rondes({ q, zet, open, setOpen, fout }) {
  const [kiest, setKiest] = useState(!q.rondes.length)
  const spelers = spelersVan(q).map((s, i) => ({ ...s, naam: s.naam || `Speler ${i + 1}` }))
  const { rondes } = q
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
            key={i} r={r} i={i} aantal={rondes.length} spelers={spelers} thema={q.thema} open={open === i} onOpen={() => setOpen(open === i ? -1 : i)}
            fout={Number(mist) === i + 1 ? wat : ''}
            zet={(n) => zet((oud) => ({ rondes: wissel(oud.rondes, i, n) }))}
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
