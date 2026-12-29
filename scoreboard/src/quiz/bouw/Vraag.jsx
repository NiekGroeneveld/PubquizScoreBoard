// One question in the maker: what it always needs first, the rest behind
// "Meer opties".
import { useState } from 'react'
import { MAX_NAAM } from '../spelers'
import { youtubeId } from '../spel/loop'
import { useBestand } from '../spel/media'
import { letter } from '../spel/soorten'
import { Hint } from '../spel/Beeld'
import { Bestand, Kies, Meer, Ook, Plaatje, Prentje, Tekst, Tijd, Vink, Weg, Wijs, wissel, zonder } from './velden'

// `een`: only one can be right.
function Opties({ v, zet, een }) {
  const goed = [v.goed].flat()
  const opties = v.opties || []
  const tik = (x) => {
    if (een) return zet({ goed: x })
    const nieuw = goed.includes(x) ? goed.filter((y) => y !== x) : [...goed, x].sort()
    zet({ goed: nieuw.length === 1 ? nieuw[0] : nieuw })
  }
  return (
    <div className="bw-lijst">
      <span>Antwoorden. {een ? 'Kies' : 'Vink aan'} wat goed is.</span>
      <div className="bw-opties">{opties.map((o, i) => (
        <div key={i} className="bw-optie">
          <input type={een ? 'radio' : 'checkbox'} aria-label={`Antwoord ${letter(i)} is goed`} checked={goed.includes(letter(i))} onChange={() => tik(letter(i))} />
          <b>{letter(i)}</b>
          <input aria-label={`Antwoord ${letter(i)}`} value={o} onChange={(e) => zet({ opties: wissel(opties, i, e.target.value) })} />
        </div>
      ))}</div>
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
      <Vink label="De getallen zijn ongeveer" v={v.ongeveer} zet={(aan) => zet({ ongeveer: aan || undefined })} />
    </div>
  )
}

const STUKKEN = 4
function Berichten({ v, zet, spelers, gasten }) {
  // An example can be about nobody: then the right answer is who most pick.
  const wie = v.meeste ? ['1', '2', '3', '4'].map((id) => ({ id, naam: `Persoon ${id}` })) : [...spelers, ...gasten.lijst]
  const pas = (i, plek, w) => zet((oud) => ({ berichten: wissel(oud.berichten, i, wissel([...oud.berichten[i], '', '', ''].slice(0, STUKKEN), plek, w)) }))
  const van = (i, id) => {
    pas(i, 0, id)
    // Whoever does not play is only in the choice when it says so.
    if (v.meeste) return
    const namen = v.namen || (gasten.lijst.some((g) => g.id === id) ? spelers.map((s) => s.id) : null)
    if (namen && !namen.includes(id)) zet({ namen: [...namen, id] })
  }
  return (
    <div className="bw-lijst">
      <span>Berichten, van hoogstens vier mensen</span>
      {v.berichten.map((b, i) => (
        <div key={i} className="bw-bericht">
          <div className="bw-optie">
            <select aria-label={`Afzender van bericht ${i + 1}`} value={b[0]} onChange={(e) => van(i, e.target.value)}>{wie.map((s) => <option key={s.id} value={s.id}>{s.naam}</option>)}</select>
            <input aria-label={`Bericht ${i + 1}`} placeholder={b[3] ? 'Tekst erbij (mag leeg)' : 'Wat stond er?'} value={b[1] || ''} onChange={(e) => pas(i, 1, e.target.value)} />
            <input className="kort" aria-label={`Tijd van bericht ${i + 1}`} placeholder="19:02" value={b[2] || ''} onChange={(e) => pas(i, 2, e.target.value)} />
          </div>
          <div className="bw-rij">
            {b[3] && <span className="bw-duim"><Hint naam={b[3]} /></span>}
            <Bestand tekst={b[3] ? 'Andere foto' : 'Foto of sticker'} zet={(x) => pas(i, 3, x)} />
            {b[3] && <button type="button" onClick={() => pas(i, 3, '')}>Foto weg</button>}
            {v.berichten.length > 1 && <Weg wat={`bericht ${i + 1}`} tekst="Bericht weg" onKlik={() => zet({ berichten: zonder(v.berichten, i) })} />}
          </div>
        </div>
      ))}
      <div className="bw-rij"><button type="button" onClick={() => zet({ berichten: [...v.berichten, [v.berichten.at(-1)?.[0] || wie[0].id, '', '']] })}>Bericht erbij</button></div>
      <small>Zet ||streepjes|| om woorden die een naam verraden. Die zijn wazig tot het antwoord.</small>
    </div>
  )
}

// Who people can choose from. Without a choice that is everyone who plays.
function Namen({ v, zet, spelers, gasten }) {
  const [nieuw, setNieuw] = useState('')
  const namen = v.namen || spelers.map((s) => s.id)
  const vast = new Set(v.berichten.map((b) => b[0]))
  const allen = [...spelers, ...gasten.lijst]
  const zetNamen = (rij) => zet({ namen: rij.length === spelers.length && spelers.every((s) => rij.includes(s.id)) ? undefined : allen.map((s) => s.id).filter((id) => rij.includes(id)) })
  return (
    <div className="bw-lijst">
      <span>Uit wie kunnen ze kiezen?</span>
      <div className="bw-namen">
        {allen.map((s) => (
          <label key={s.id} className="bw-vink">
            <input type="checkbox" checked={namen.includes(s.id)} disabled={vast.has(s.id) && namen.includes(s.id)} onChange={(e) => zetNamen(e.target.checked ? [...namen, s.id] : namen.filter((x) => x !== s.id))} />
            {s.naam}
            {gasten.vrij(s.id) && <Weg wat={s.naam} onKlik={() => gasten.weg(s.id)} />}
          </label>
        ))}
      </div>
      <div className="bw-optie">
        <input aria-label="Naam van iemand die niet meespeelt" placeholder="Iemand die niet meespeelt" maxLength={MAX_NAAM} value={nieuw} onChange={(e) => setNieuw(e.target.value)} />
        <button type="button" disabled={!nieuw.trim()} onClick={() => { zet({ namen: [...namen, gasten.erbij(nieuw.trim())] }); setNieuw('') }}>Zet erbij</button>
      </div>
      <small>Wie je erbij zet, kun je ook kiezen als afzender van een bericht.</small>
    </div>
  )
}

const Antwoord = ({ v, zet }) => (
  <>
    <Tekst label="Goed antwoord" hulp="Spelling maakt niet uit: tikfouten herkent de quiz zelf." v={typeof v.goed === 'string' ? v.goed : ''} zet={(goed) => zet({ goed })} />
    <Ook v={v.ook} zet={(ook) => zet({ ook })} />
  </>
)

// A photo or video is answered by typing, by choosing, or by picking players.
function MetKeuze({ v, zet, spelers }) {
  const hoe = v.opties ? 'keuze' : Array.isArray(v.goed) ? 'spelers' : 'typ'
  const wordt = (x) => zet({ opties: x === 'keuze' ? ['', '', ''] : undefined, goed: x === 'keuze' ? 'A' : x === 'spelers' ? [spelers[0].id] : '', ook: undefined })
  return (
    <>
      <Kies label="Zo antwoorden ze" v={hoe} zet={wordt} opties={[['typ', 'Zelf typen'], ['keuze', 'Kiezen uit antwoorden'], ['spelers', 'Een of meer spelers aanwijzen']]} />
      {hoe === 'keuze' && <Opties een v={v} zet={zet} />}
      {hoe === 'typ' && <Antwoord key="typ" v={v} zet={zet} />}
      {hoe === 'spelers' && (
        <div className="bw-lijst">
          <span>Wie is goed?</span>
          <div className="bw-namen">{spelers.map((s) => <Vink key={s.id} label={s.naam} v={v.goed.includes(s.id)} zet={(aan) => zet({ goed: aan ? [...v.goed, s.id] : v.goed.filter((x) => x !== s.id) })} />)}</div>
        </div>
      )}
    </>
  )
}

// A video: a file of your own, or a link to YouTube in whatever form it comes.
const LINK = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:shorts\/|embed\/|live\/|watch\?(?:[^#\s]*&)?v=))([\w-]{11})/
function Filmpje({ label, v, zet, foto, hulp }) {
  const [tekst, setTekst] = useState(null)
  const id = youtubeId(v)
  const typ = (t) => {
    setTekst(t)
    const nieuw = LINK.exec(t)?.[1]
    if (nieuw) zet(`https://www.youtube.com/watch?v=${nieuw}`, Number(/[?&](?:t|start)=(\d+)/.exec(t)?.[1]) || undefined)
    else if (!t.trim() && id) zet('')
  }
  return (
    <div className="bw-lijst">
      <span>{label}</span>
      {v && !id && <p className="bw-hulp">Gekozen: {v}</p>}
      <div className="bw-rij">
        <Bestand tekst={foto ? 'Kies een filmpje of foto' : 'Kies een filmpje'} soort={foto ? 'video/*,image/*' : 'video/*'} zet={(x) => { setTekst(null); zet(x) }} />
        {v && <button type="button" onClick={() => { setTekst(null); zet('') }}>Leeg</button>}
      </div>
      <input aria-label={`${label}: link van YouTube`} placeholder="Of plak een link van YouTube" value={tekst ?? (id ? v : '')} onChange={(e) => typ(e.target.value)} onBlur={() => setTekst(null)} />
      {tekst?.trim() && !LINK.test(tekst) && <small className="bw-fout">Dit is geen link naar een filmpje op YouTube.</small>}
      <small>{hulp || 'Een link werkt alleen met internet, en niet bij elk filmpje. Bekijk hem hieronder even.'}</small>
    </div>
  )
}

// The piece that will play, to look at before the evening.
function Stuk({ v, zet }) {
  const id = youtubeId(v.bestand)
  const eigen = useBestand(id ? null : v.bestand)
  const [film, setFilm] = useState(null)
  const [kijk, setKijk] = useState(null)
  const nu = () => Math.round(film.currentTime * 10) / 10
  const link = (van, tot) => `https://www.youtube-nocookie.com/embed/${id}?rel=0&start=${Math.floor(van || 0)}${tot ? `&end=${Math.ceil(tot)}` : ''}`
  if (id)
    return (
      <div className="bw-film">
        {kijk && <iframe key={kijk} title="Voorbeeld van het filmpje" src={kijk} allow="encrypted-media; fullscreen" />}
        <div className="bw-rij">
          <button type="button" onClick={() => setKijk(link(v.begin, v.stop))}>Bekijk het stuk bij de vraag</button>
          <button type="button" onClick={() => setKijk(link(v.antwoordbegin ?? v.begin, v.antwoordstop))}>Bekijk het stuk bij het antwoord</button>
        </div>
      </div>
    )
  if (!eigen?.film) return null
  return (
    <div className="bw-film">
      <video ref={setFilm} src={eigen.url} controls playsInline preload="metadata" />
      <div className="bw-rij">
        <button type="button" onClick={() => zet({ begin: nu() || undefined })}>Laat hem hier beginnen</button>
        <button type="button" onClick={() => zet({ stop: nu() || undefined })}>Laat hem hier stoppen</button>
      </div>
    </div>
  )
}

const DICHTBIJ = { x: 0.5, y: 0.5, maal: 4 }
const BAL = { x: 0.5, y: 0.5, r: 0.08 }
// Hiding a piece works on a file of your own, not on YouTube.
function Verstop({ v, zet, foto }) {
  if (youtubeId(v.bestand)) return null
  return (
    <>
      {!foto && <Vink label="Laat eerst maar een klein stukje zien" v={v.zoom} zet={(aan) => zet({ zoom: aan ? DICHTBIJ : undefined })} />}
      {!foto && v.zoom && <Wijs naam={v.bestand} wat="kader" v={v.zoom} stop={v.stop} zet={(zoom) => zet({ zoom })} />}
      <Vink label="Verberg iets achter een kerstbal tot het antwoord" v={v.bal} zet={(aan) => zet({ bal: aan ? BAL : undefined })} />
      {v.bal && <Wijs naam={v.bestand} wat="bal" v={v.bal} stop={v.stop} zet={(bal) => zet({ bal })} />}
    </>
  )
}

function Fotos({ v, zet }) {
  return (
    <div className="bw-lijst">
      <span>De foto's. Kies welke goed is.</span>
      <div className="bw-hints">
        {v.bestanden.map((f, i) => (
          <div key={i}>
            <Plaatje label={`Foto ${letter(i)}`} v={f} zet={(x) => zet((oud) => ({ bestanden: wissel(oud.bestanden, i, x) }))} />
            <label className="bw-vink"><input type="radio" checked={v.goed === letter(i)} onChange={() => zet({ goed: letter(i) })} />Dit is de goede</label>
          </div>
        ))}
      </div>
      <div className="bw-rij">
        {v.bestanden.length < 4 && <button type="button" onClick={() => zet({ bestanden: [...v.bestanden, ''] })}>Foto erbij</button>}
        {v.bestanden.length > 2 && <button type="button" onClick={() => zet({ bestanden: v.bestanden.slice(0, -1), ...(v.goed === letter(v.bestanden.length - 1) && { goed: 'A' }) })}>Laatste weg</button>}
      </div>
    </div>
  )
}

// The link of a song also gives its name and cover.
const SPOTIFY = /^https:\/\/open\.spotify\.com\/(?:intl-\w+\/)?track\/\w+/
function Nummer({ v, zet, hoes }) {
  const typ = async (link) => {
    zet({ spotify: link, ...(hoes && { hoes: undefined }) })
    const adres = SPOTIFY.exec(link)?.[0]
    if (!hoes || !adres) return
    const lied = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(adres)}`).then((r) => r.json()).catch(() => null)
    if (lied) zet((oud) => (oud.spotify === link ? { hoes: lied.thumbnail_url, lied: oud.lied || lied.title } : {}))
  }
  return <Tekst label={hoes ? 'Link van het nummer (mag leeg)' : 'Nummer bij de vraag'} hulp={hoes ? 'De hoes komt er dan vanzelf bij.' : 'Een link van Spotify. De spelleider start het nummer.'} plek="https://open.spotify.com/track/..." v={v.spotify} zet={typ} />
}

const METFOTO = ['keuze', 'tekst', 'meer', 'wijs', 'rang', 'lijst']
const METUITLEG = ['keuze', 'tekst', 'hints', 'teken', 'wijs', 'rang', 'foto', 'video']
// What any question can have. Only what does something with this kind.
function Extra({ soort, v, zet, voorbeeld, children }) {
  const vaak = METFOTO.includes(soort)
  const velden = ['plaatje', 'maal', 'uitleg', 'noot', 'beeldantwoord', 'namen', 'bal', 'antwoordfoto', 'stil', ...(soort === 'meer' ? [] : ['spotify']), ...(['keuze', 'tekst'].includes(soort) ? [] : ['beeld'])]
  return (
    <Meer n={velden.filter((k) => v[k] && v[k] !== 1).length}>
      {children}
      {METUITLEG.includes(soort) && <Tekst label="Regel uitleg onder de vraag" v={v.uitleg} zet={(uitleg) => zet({ uitleg })} />}
      {['wie', 'lijst'].includes(soort) && <Tekst label={soort === 'lijst' ? 'Bron of opmerking bij de lijst' : 'Opmerking bij het antwoord'} v={v.noot} zet={(noot) => zet({ noot })} />}
      {!voorbeeld && <Kies label="Punten voor deze vraag" v={v.maal > 1 ? String(v.maal) : ''} zet={(n) => zet({ maal: n && Number(n) })} opties={[['', 'Gewoon'], ...[...new Set([2, 3, ...(v.maal > 3 ? [v.maal] : [])])].map((n) => [String(n), n === 2 ? 'Dubbel' : `${n} keer zoveel`])]} />}
      <Prentje v={v.plaatje} zet={(plaatje) => zet({ plaatje })} />
      {vaak && !['keuze', 'tekst'].includes(soort) && <Plaatje klein label="Foto bij de vraag" v={v.beeld} zet={(beeld) => zet({ beeld })} />}
      {vaak && <Plaatje klein label="Andere foto bij het antwoord" v={v.beeldantwoord} zet={(beeldantwoord) => zet({ beeldantwoord })} />}
      {soort !== 'meer' && soort !== 'video' && <Nummer v={v} zet={zet} />}
    </Meer>
  )
}

function Lijst({ v, zet }) {
  const regels = v.lijst.map((x) => (typeof x === 'string' ? { naam: x } : x))
  const [meer, setMeer] = useState(() => regels.some((x) => x.getal || x.ook?.length))
  const pas = (i, w) => zet((oud) => ({ lijst: wissel(oud.lijst, i, { ...(typeof oud.lijst[i] === 'string' ? { naam: oud.lijst[i] } : oud.lijst[i]), ...w }) }))
  return (
    <div className="bw-lijst">
      <span>De antwoorden, nummer 1 eerst. Een hint staat vanaf het begin op tv.</span>
      <Vink label="Ook getallen en andere goede schrijfwijzen invullen" v={meer} zet={setMeer} />
      {/* The key is the length: taking one away must not leave its words in the next. */}
      {regels.map((x, i) => (
        <div key={`${regels.length}-${i}`} className="bw-regel">
          <div className="bw-optie">
            <b>{i + 1}</b>
            <input aria-label={`Antwoord ${i + 1}`} value={x.naam || ''} onChange={(e) => pas(i, { naam: e.target.value })} />
            <input aria-label={`Hint ${i + 1}`} placeholder="Hint (mag leeg)" value={x.hint || ''} onChange={(e) => pas(i, { hint: e.target.value })} />
            <Weg wat={`antwoord ${i + 1}`} onKlik={() => zet({ lijst: zonder(v.lijst, i) })} />
          </div>
          {meer && (
            <div className="bw-optie">
              <b />
              <input className="kort" aria-label={`Getal bij ${i + 1}`} placeholder="12 miljoen" value={x.getal || ''} onChange={(e) => pas(i, { getal: e.target.value })} />
              <Ook kaal={`Ook goed bij ${i + 1}`} v={x.ook} zet={(ook) => pas(i, { ook })} />
            </div>
          )}
        </div>
      ))}
      {v.lijst.length < 20 && <div className="bw-rij"><button type="button" onClick={() => zet({ lijst: [...v.lijst, { naam: '', hint: '' }] })}>Antwoord erbij</button></div>}
      {meer && <small>Het getal komt op tv als de lijst opengaat.</small>}
    </div>
  )
}

const GELUID = [['', 'Aan'], ['uit', 'Uit tot het antwoord'], ['kerst', 'Kerstmuziek tot het antwoord'], ['eigen', 'Eigen muziek tot het antwoord']]

export default function Vraag({ soort, v, zet, spelers, gasten, voorbeeld }) {
  const vraag = <Tekst label="Vraag" lang v={v.vraag} zet={(x) => zet({ vraag: x })} />
  const extra = (kinderen) => <Extra soort={soort} v={v} zet={zet} voorbeeld={voorbeeld}>{kinderen}</Extra>
  switch (soort) {
    case 'hints':
      return (
        <>
          {vraag}
          <div className="bw-hints">
            {v.hints.map((h, i) => (
              <div key={i}>
                <Plaatje label={`Hint ${i + 1}`} emoji v={h} zet={(x) => zet((oud) => ({ hints: wissel(oud.hints, i, x) }))} />
                <input aria-label={`Naam bij hint ${i + 1}`} placeholder="Wat is het? (mag leeg)" value={v.hintnamen?.[i] || ''} onChange={(e) => zet({ hintnamen: wissel(v.hints.map((_, n) => v.hintnamen?.[n] || ''), i, e.target.value) })} />
              </div>
            ))}
          </div>
          <Antwoord v={v} zet={zet} />
          {extra(
            <div className="bw-rij">
              {v.hints.length < 4 && <button type="button" onClick={() => zet({ hints: [...v.hints, ''], hintnamen: [...v.hints.map((_, n) => v.hintnamen?.[n] || ''), ''] })}>Hint erbij</button>}
              {v.hints.length > 2 && <button type="button" onClick={() => zet({ hints: v.hints.slice(0, -1), hintnamen: v.hintnamen?.slice(0, v.hints.length - 1) })}>Laatste hint weg</button>}
            </div>
          )}
        </>
      )
    case 'keuze':
    case 'tekst':
      return <>{vraag}{soort === 'keuze' ? <Opties v={v} zet={zet} /> : <Antwoord v={v} zet={zet} />}<Plaatje klein label="Foto erbij (mag leeg)" v={v.beeld} zet={(beeld) => zet({ beeld })} />{extra()}</>
    case 'foto':
      return (
        <>
          {v.bestanden ? <Fotos v={v} zet={zet} /> : <Plaatje klein label="De foto" v={v.bestand} zet={(bestand) => zet({ bestand })} />}
          {!v.bestanden && <Vink label="Laat eerst maar een klein stukje zien" v={v.zoom} zet={(aan) => zet({ zoom: aan ? DICHTBIJ : undefined })} />}
          {!v.bestanden && v.zoom && <Wijs naam={v.bestand} wat="kader" v={v.zoom} zet={(zoom) => zet({ zoom })} />}
          {vraag}
          {!v.bestanden && <MetKeuze v={v} zet={zet} spelers={spelers} />}
          {extra(
            <>
              <Vink label="Meer foto's: kies de goede" v={v.bestanden} zet={(aan) => zet(aan ? { bestanden: [v.bestand || '', '', ''], bestand: undefined, goed: 'A', opties: undefined, ook: undefined, zoom: undefined, bal: undefined } : { bestand: v.bestanden[0], bestanden: undefined, opties: undefined, goed: '' })} />
              {!v.bestanden && <Verstop v={v} zet={zet} foto />}
              <Filmpje foto label="Iets anders bij het antwoord" hulp="Gewoon zie je bij het antwoord de hele foto." v={v.antwoordfoto} zet={(antwoordfoto) => zet({ antwoordfoto })} />
            </>
          )}
        </>
      )
    case 'video': {
      const online = youtubeId(v.bestand)
      return (
        <>
          <Filmpje label="Het filmpje" v={v.bestand} zet={(bestand, begin) => zet({ bestand, ...(begin && { begin }) })} />
          <div className="bw-rij">
            <Tijd label="Begint bij" v={v.begin} zet={(begin) => zet({ begin })} />
            <Tijd label="Stopt bij" hulp="Leeg: hij speelt helemaal af." v={v.stop} zet={(stop) => zet({ stop })} />
          </div>
          {(online || youtubeId(v.antwoordfoto)) && (
            <div className="bw-rij">
              <Tijd label="Bij het antwoord: vanaf" v={v.antwoordbegin} zet={(antwoordbegin) => zet({ antwoordbegin })} />
              <Tijd label="Bij het antwoord: tot" v={v.antwoordstop} zet={(antwoordstop) => zet({ antwoordstop })} />
            </div>
          )}
          <Stuk v={v} zet={zet} />
          {vraag}
          <MetKeuze v={v} zet={zet} spelers={spelers} />
          {extra(
            <>
              <Filmpje foto label="Een ander filmpje of een foto bij het antwoord" hulp="Gewoon speelt bij het antwoord het hele filmpje." v={v.antwoordfoto} zet={(antwoordfoto) => zet({ antwoordfoto })} />
              {!online && <Kies label="Geluid van het filmpje bij de vraag" v={v.stil === true ? 'uit' : v.stil && v.stil !== 'kerst' ? 'eigen' : v.stil} zet={(x) => zet({ stil: x === 'uit' ? true : x === 'eigen' ? 'muziek.mp3' : x })} opties={GELUID} />}
              {typeof v.stil === 'string' && v.stil !== 'kerst' && <div className="bw-rij"><Bestand tekst="Kies de muziek" soort="audio/*" zet={(stil) => zet({ stil })} /><span>{v.stil}</span></div>}
              <Verstop v={v} zet={zet} />
            </>
          )}
        </>
      )
    }
    case 'wie':
      return (
        <>
          {voorbeeld && <Vink label="Niemand is goed: het antwoord is wie de meesten kiezen" v={v.meeste} zet={(aan) => zet({ meeste: aan || undefined, namen: undefined, berichten: v.berichten.map((b) => [aan ? '1' : spelers[0].id, ...b.slice(1)]) })} />}
          <Tekst label="Naam van de groepsapp" v={v.chat} zet={(chat) => zet({ chat })} />
          <Berichten v={v} zet={zet} spelers={spelers} gasten={gasten} />
          {extra(!v.meeste && <Namen v={v} zet={zet} spelers={spelers} gasten={gasten} />)}
        </>
      )
    case 'meer':
      return (
        <>
          <Nummer hoes v={v} zet={zet} />
          <Tekst label="Nummer" v={v.lied} zet={(lied) => zet({ lied })} />
          <Tekst label="Artiest" v={v.artiest} zet={(artiest) => zet({ artiest })} />
          {voorbeeld && <Vink label="Iedereen is goed" v={v.iedereen} zet={(aan) => zet({ iedereen: aan || undefined })} />}
          {!v.iedereen && (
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
          )}
          {extra()}
        </>
      )
    case 'rang':
      return <>{vraag}<Volgorde v={v} zet={zet} spelers={spelers} />{extra()}</>
    case 'lijst':
      return (
        <>
          {voorbeeld && <Kies label="Zo spelen ze dit voorbeeld" v={v.vorm} zet={(vorm) => zet({ vorm })} opties={[['', 'Zoals de ronde'], ['beurt', 'Om de beurt, hardop'], ['typ', 'Samen raden op de telefoon']]} />}
          {vraag}
          <Lijst v={v} zet={zet} />
          {extra()}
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
      return <>{vraag}{extra()}</>
  }
}
