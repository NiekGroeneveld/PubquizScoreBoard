// The director's screen, on a laptop or a phone. Nothing reaches the TV and no
// points are given until the director does it here.
import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { SPELERS } from '../spelers'
import { openPakket } from './pakket'
import { FILM, goedTekst, half, heeftFilm, hintsOpen, kandidaten, lees, letter, NIEMAND, ordePunten, WINNAAR } from './loop'
import { useWakker } from '../podium'
import { Antwoord, Kop, Naam, naamVan, teken, Tekening, Thema } from './Beeld'
import Invullen, { Gezicht, Inzetten, opdrachtKeuzes, Stemmen } from './Invullen'
import { useKlok } from './klok'
import { knoppen } from './knoppen'
import { LAPTOP, Toets } from './Toets'
import { Bestanden, MediaMelding } from './Media'
import Muziek from './Muziek'
import { TvKnoppen, useToetsen, useTv } from './Schermen'
import Spelers, { Telefoons, useControle } from './Spelers'
import Tv from './Tv'
import Vragen from './Vragen'

const FASE = {
  lees: 'De vraag staat op tv',
  open: 'Wachtscherm op tv, antwoorden open',
  dicht: 'Wachtscherm op tv, antwoorden gesloten',
  antw: 'De antwoorden staan op tv',
  stem: 'Stemmen open',
  goed: 'Het goede antwoord staat op tv',
  omslag: 'De openingsslide staat op tv',
  spelers: 'Alle spelers staan op tv',
  ronde: 'De titel van de ronde staat op tv',
  inzet: 'Ze zetten hun punten in',
  stand: 'De tussenstand staat op tv',
  orde: 'De stand blijft op tv',
  lijst: 'De lijst staat op tv',
  eind: 'De einduitslag staat op tv',
}

function volgendeNaam(b) {
  const { fase, vraag, quiz, i } = b
  let j = i + 1
  while (!b.bezoekbaar(j)) j++
  const straks = quiz.loop[j]
  const wie = straks?.f === 'lees' && quiz.rondes[straks.r].vragen[straks.q].van
  const daarna = { ronde: 'Volgende ronde', stand: 'Toon de tussenstand', eind: 'Toon de einduitslag', lees: wie ? `Volgende: ${naamVan(wie)}` : 'Volgende vraag', inzet: 'Laat ze inzetten', lijst: 'Volgende lijst' }
  switch (fase) {
    case 'omslag':
      return 'Laat iedereen meedoen'
    case 'join':
      return 'Stel de spelers voor'
    case 'lees':
      if (vraag.geheim) return 'Start met tekenen'
      if (heeftFilm(vraag) && !b.regie.film) return 'Speel het filmpje'
      if (hintsOpen(b) < (vraag.hints?.length || 0)) return `Toon hint ${hintsOpen(b) + 1}`
      if (vraag.opdracht && !b.betKlaar) return `${naamVan(vraag.van)} ${b.bet ? 'typt' : 'kiest'} nog`
      if (vraag.soort === 'lijst') return 'Toon de lijst'
      return b.bet === 'geen' ? `Sla ${naamVan(vraag.van)} over` : 'Start antwoorden'
    case 'open':
      if (!b.allesBinnen) return 'Nog 10 tellen'
      return vraag.geheim ? 'Stop met tekenen' : 'Stop antwoorden'
    case 'orde':
      return b.orde.klaar ? daarna[straks.s] : 'Geef de punten'
    case 'lijst':
      if (b.lijst.klaar) return daarna[straks.f || straks.s]
      return b.lijst.toon ? 'Geef de punten' : b.lijst.af ? 'Toon de hele lijst' : `${naamVan(b.lijst.beurt)} is aan de beurt`
    case 'dicht':
      return 'Toon alle antwoorden'
    case 'stem':
      return b.allesBinnen ? 'Stop en toon de winnaar' : 'Nog 10 tellen'
    case 'antw':
      return vraag.soort !== 'teken' ? 'Toon het goede antwoord' : b.winnaar ? 'Toon de winnaar' : 'Laat ze stemmen'
    case 'inzet':
      return 'Sluit de inzet, toon de vraag'
    case 'goed':
      if (!b.onthuld) return vraag.soort === 'rang' ? `Toon plek ${vraag.goed.length - b.regie.onth}` : b.data.quiz.iconen === false ? 'Toon de volgende naam' : b.data.stijl === 'vuurwerknacht' ? 'Steek de volgende vuurpijl af' : 'Open het volgende cadeau'
      return daarna[straks.f || straks.s]
    case 'ronde':
      if (straks.s === 'orde') return 'Begin'
      if (straks.f === 'lijst') return 'Toon de lijst'
      return straks.s === 'inzet' ? 'Laat ze inzetten' : wie ? `Begin met ${naamVan(wie)}` : 'Toon de vraag'
    default:
      return daarna[straks?.f || straks?.s]
  }
}

// The slide that comes after this one, as a title.
const HIERNA = {
  join: 'Meedoen', spelers: 'De spelers', ronde: 'De titel van de ronde', inzet: 'Inzetten', lees: 'De volgende vraag', open: 'Het wachtscherm', dicht: 'Het wachtscherm',
  antw: 'Alle antwoorden', stem: 'Stemmen', goed: 'Het goede antwoord', stand: 'De tussenstand', orde: 'De stand', lijst: 'De lijst', eind: 'De einduitslag',
}

// Asks for a second tap before something that cannot be undone.
export function Zeker({ children, vraag, className = '', onZeker }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => setOpen(false), 4000)
    return () => clearTimeout(t)
  }, [open])
  return (
    <button type="button" className={`${className} ${open ? 'pas-op' : ''}`} onClick={() => (open ? (setOpen(false), onZeker()) : setOpen(true))}>
      {open ? vraag : children}
    </button>
  )
}

const Wie = ({ id, maat = 42 }) => (
  <>
    <Kop id={id} maat={maat} />
    <Naam id={id} breed={maat > 42 ? 130 : 104} hoog={maat > 42 ? 50 : 42} />
  </>
)

function status(b, id) {
  if (b.vraag && id === b.vraag.van) return ['ja', b.vraag.opdracht ? 'Eigen opdracht' : 'Eigen tekening']
  if (b.st.s === 'inzet' && b.heeft(id)) return ['ja', `Inzet ${b.inzet(id)}`]
  if (b.fase === 'stem' && b.stem(id)) return ['ja', `Stemt ${letter(b.volgorde.indexOf(b.stem(id)))}`]
  if (b.vraag && b.st.s === 'vraag' && b.fase !== 'stem') {
    if (b.vraag.soort === 'tekst' && b.antwoord(id) && b.fase !== 'open' && b.oordeel(id) == null && b.voorstel(id) > 0) return ['ja', b.voorstel(id) < b.maxPunten(id) ? 'Lijkt er een beetje op' : 'Lijkt goed']
    if (b.door(id) === 'regie') return ['ja', 'Door jou ingevuld']
    if (b.heeft(id)) return ['ja', 'Binnen']
  }
  if (b.geenTel(id)) return ['geen', 'Geen telefoon']
  if (!b.binnen(id)) return ['weg', 'Doet nog niet mee']
  if (!b.online(id)) return ['weg', 'Telefoon weg']
  if (b.stil(id)) return ['weg', 'Telefoon reageert niet']
  if (b.antwoord(id) && b.st.s === 'vraag' && b.fase !== 'stem') return ['nee', 'Nog niet compleet']
  return ['nee', b.fase === 'open' || b.fase === 'stem' || b.st.s === 'inzet' ? 'Denkt na' : 'Geen antwoord']
}

/* ---------- top: where we are and the next step ---------- */
function Stuur({ b, acties }) {
  const invoer = ['open', 'dicht', 'stem', 'inzet'].includes(b.fase)
  const wie = b.vraag && b.st.s === 'vraag' ? b.raders : b.spelers
  const n = wie.filter(b.heeft).length
  const over = useKlok(b.telt ? b.regie.aftelTot : null, b.data.verschil)
  const waar = b.ronde?.naam
    ? `${b.ronde.naam}${b.teller ? ` (${b.teller.n}/${b.teller.van})` : ''}`
    : ''
  const verder = b.telt ? `Sluit nu${over ? `. Nog ${over}` : ''}` : volgendeNaam(b)
  return (
    <div className="r-stuur">
      <p className="r-waar" role="status">
        {waar && <b>{waar}</b>}
        {b.fase === 'join' ? `${b.spelers.filter(b.binnen).length} van ${b.spelers.length} doen mee` : FASE[b.fase]}
      </p>
      {invoer && (
        <div className="r-tel">
          <b>{n} van {wie.length}</b>
          <span>binnen</span>
          <i>
            {wie.map((id) => (
              <em key={id} className={b.heeft(id) ? 'ja' : b.online(id) ? '' : 'zonder'} title={naamVan(id)}>
                <Gezichtje id={id} />
              </em>
            ))}
          </i>
        </div>
      )}
      <div className="r-knop">
        <button type="button" className="r-terug" disabled={!b.i && !b.regie.groot} onClick={acties.terug}><Toets>←</Toets>Terug</button>
        {b.fase === 'eind' ? (
          <Zeker className="r-hoofd" vraag="Ja, wis alle punten" onZeker={acties.opnieuw}>Opnieuw beginnen</Zeker>
        ) : (
          <button type="button" className="r-hoofd" disabled={b.wacht} onClick={acties.verder}>{verder}<Toets>→</Toets></button>
        )}
      </div>
      <div className="r-extra">
        {knoppen(b, acties).map(({ toets, tekst, doe }) => (
          <button key={toets} type="button" className={{ P: 'r-auto', X: 'r-fout' }[toets]} onClick={doe}><Toets>{toets}</Toets>{tekst}</button>
        ))}
      </div>
    </div>
  )
}

function Gezichtje({ id }) {
  const { stijl } = useContext(Thema)
  return stijl.kaal ? <Naam id={id} breed={78} hoog={30} /> : <img alt={naamVan(id)} src={stijl.beeld[id]} />
}

function Meldingen({ b, acties, laat, offline }) {
  return (
    <>
      <MediaMelding b={b} />
      {offline && (
        <div className="r-meld">
          <b>Geen internet.</b> De tv en dit scherm lopen gewoon door. Laat iedereen het antwoord zeggen of aanwijzen, en tik op Vul in.
          {b.data.wacht > 0 && ' Alles wordt later opgeslagen.'}
        </div>
      )}
      {b.data.fout && <div className="r-meld"><b>Opslaan lukt niet:</b> {b.data.fout}</div>}
      {laat.map((l) => (
        <div className="r-meld" key={l.vraag.key + l.id}>
          <b>Later binnengekomen:</b> {naamVan(l.id)} bij {l.ronde.naam}{' '}
          <span className="antwoordje"><Antwoord vraag={l.vraag} v={l.a.v} /></span>{' '}
          <button type="button" onClick={() => acties.laat(l, true)}>Telt mee</button>
          <button type="button" onClick={() => acties.laat(l, false)}>Telt niet</button>
        </div>
      ))}
    </>
  )
}

/* ---------- answers ---------- */
// What the answer controls need to know of a question.
const voorInvoer = (vraag) => ({
  key: vraag.key,
  soort: vraag.soort,
  opties: vraag.opties || vraag.woorden,
  balken: vraag.balken,
  slots: vraag.slots?.map((s) => s[0]),
  kandidaten: vraag.soort === 'rang' ? kandidaten(vraag) : undefined,
  aantal: Array.isArray(vraag.goed) ? vraag.goed.length : null,
})

function VulIn({ b, id, acties, onKlaar, onVolgende }) {
  const mist = b.raders.filter((x) => x !== id && !b.heeft(x))
  const zet = (v) => acties.vulIn(id, v)
  return (
    <div className="r-vul">
      <div className="r-vulkop">
        <Wie id={id} maat={54} />
        <span>Vul in voor {naamVan(id)}</span>
      </div>
      {b.st.s === 'inzet' ? (
        <Inzetten score={b.score(id)} v={Number.isNaN(b.inzet(id)) ? null : b.inzet(id)} zet={zet} />
      ) : b.fase === 'stem' ? (
        <Stemmen volgorde={b.volgorde} tekening={b.antwoord} v={b.stem(id)} zelf={id} zet={zet} />
      ) : (
        <>
          <p className="r-vraag">{b.vraag.geheim ? `Teken: ${b.vraag.geheim[id] || 'iets naar keuze'}` : b.vraag.vraag}</p>
          <Invullen key={b.vraag.key + id} vraag={voorInvoer(b.vraag)} v={b.antwoord(id)} zet={zet} />
        </>
      )}
      <div className="knoprij">
        <button type="button" onClick={onKlaar}>Terug naar de lijst</button>
        {mist.length > 0 && <button type="button" className="hoofd" onClick={() => onVolgende(mist[0])}>Volgende: {naamVan(mist[0])}</button>}
      </div>
    </div>
  )
}

function Oordeel({ b, id, acties, groot, onTerug, onVolgende }) {
  const [eigen, setEigen] = useState('')
  const m = b.maxPunten(id)
  const o = b.oordeel(id)
  const fout = b.ronde.inzet ? -m : 0
  const keur = (n) => acties.keur(id, n)
  const bijna = half(m)
  const zelf = b.vraag.van === id
  return (
    <div className="r-oordeel">
      <div className="r-vulkop">
        <Wie id={id} maat={54} />
        <span>{groot ? 'Groot op tv' : 'Geef punten'}</span>
      </div>
      <div className="r-toon">
        {!zelf ? <Antwoord vraag={b.vraag} v={b.antwoord(id)} /> : b.vraag.tekening ? <Tekening lijnen={lees('teken', b.tekening)} /> : <span className="zin">{b.vraag.goed}</span>}
      </div>
      {b.vraag.soort !== 'teken' && b.vraag.soort !== 'wijs' && (
        <p className="r-goed">Goed antwoord: <b>{goedTekst(b, naamVan)}</b></p>
      )}
      <div className="r-keur">
        <button type="button" className={o != null && o > 0 && o >= m ? 'aan' : ''} onClick={() => keur(m)}><b>Goed</b>{teken(m)}</button>
        <button type="button" className={o > 0 && o < m ? 'aan' : ''} onClick={() => keur(bijna)}><b>Bijna</b>{teken(bijna)}</button>
        <button type="button" className={o != null && o <= 0 ? 'fout' : ''} onClick={() => keur(fout)}><b>Fout</b>{teken(fout)}</button>
      </div>
      <form
        className="r-eigen"
        onSubmit={(e) => {
          e.preventDefault()
          const n = parseInt(eigen.replace('−', '-'), 10)
          if (!Number.isNaN(n)) keur(n)
          setEigen('')
        }}
      >
        <input aria-label="Eigen aantal punten" placeholder={o == null ? 'Eigen aantal' : `Nu ${teken(o)}. Eigen aantal`} autoComplete="off" value={eigen} onChange={(e) => setEigen(e.target.value)} />
        <button>Geef</button>
      </form>
      <div className="knoprij">
        <button type="button" onClick={onTerug}>Terug naar alle antwoorden</button>
        <button type="button" className="hoofd" onClick={onVolgende}>Volgende antwoord</button>
      </div>
    </div>
  )
}

// One point more or less, always there.
function Bij({ b, id, acties, children }) {
  return (
    <span className="r-bij">
      <button type="button" aria-label={`1 punt minder voor ${naamVan(id)}`} onClick={() => acties.erbij(id, -1)}>−</button>
      <span>
        {children}
        <small>{b.score(id)} totaal</small>
      </span>
      <button type="button" aria-label={`1 punt meer voor ${naamVan(id)}`} onClick={() => acties.erbij(id, 1)}>+</button>
    </span>
  )
}

// Between the questions: only the score.
function Scores({ b, acties }) {
  const rij = [...b.spelers].sort((x, y) => b.score(y) - b.score(x))
  return (
    <ul className="r-lijst">
      {rij.map((id, i) => (
        <li key={id}>
          <b className="r-nr">{i + 1}</b>
          <Wie id={id} />
          <span className="r-ant" />
          <Bij b={b} id={id} acties={acties} />
        </li>
      ))}
    </ul>
  )
}

function Rij({ b, id, acties, onVul, onPas }) {
  const { fase, vraag } = b
  const v = b.antwoord(id)
  const [soort, tekst] = status(b, id)
  const o = b.oordeel(id)
  const isVraag = b.st.s === 'vraag'
  const na = ['dicht', 'antw', 'goed'].includes(fase)
  const typ = vraag.soort === 'tekst'
  const knop = (n, tekst, aan = o === n) => (
    <button key={tekst} type="button" className={aan ? (n === 'A' || n > 0 ? 'aan' : 'fout') : o == null && n === voorstel ? 'voor' : ''} aria-pressed={aan} aria-label={/\d/.test(tekst) ? `${tekst} punten` : undefined} onClick={() => acties.keur(id, n)}>{tekst}</button>
  )
  const max = isVraag ? b.maxPunten(id) : 0
  const eigen = vraag.van === id && isVraag
  const beoordeelt = isVraag && na && (typ ? v || eigen : fase === 'goed')
  const kan = v || (eigen && fase === 'goed')
  const voorstel = isVraag ? b.voorstel(id) : 0
  return (
    <li className={isVraag && b.tv[id] ? 'optv' : ''}>
      <Wie id={id} />
      <span className="r-ant">
        {isVraag && v && fase !== 'stem' && (
          <span className="antwoordje"><Antwoord vraag={vraag} v={v} /></span>
        )}
        <span className={`r-st ${soort}`}>{tekst}</span>
      </span>
      <span className="r-act">
        {isVraag && ['dicht', 'antw', 'stem', 'goed'].includes(fase) && v && (
          <button type="button" className="mg" onClick={() => acties.groot(id)}>Groot</button>
        )}
        {fase === 'antw' && v && (
          <button type="button" className={b.tv[id] ? 'aan' : ''} aria-pressed={Boolean(b.tv[id])} onClick={() => acties.wissel(id)}>Op tv</button>
        )}
        {typ && kan && na && (
          eigen && vraag.opdracht
            ? [knop('A', 'Ja, 3 getuigen', b.isA(id)), knop(0, 'Nee', o === 0 && !b.isA(id))]
            : b.ronde.inzet
              ? [knop(max, 'Goed'), knop(-max, 'Fout')]
              : [max, half(max), 0].map((n) => knop(n, `${n}`))
        )}
        {typ && !v && fase === 'goed' && o == null && b.ronde.inzet && (
          <button type="button" onClick={() => acties.keur(id, -max)}>Geen antwoord {teken(-max)}</button>
        )}
        {vraag.soort === 'teken' && v && ['antw', 'stem', 'goed'].includes(fase) && (
          <button type="button" className={b.winnaar === id ? 'aan' : ''} aria-pressed={b.winnaar === id} onClick={() => acties.winnaar(id)}>Winnaar</button>
        )}
        {fase === 'goed' && !typ && o == null && (
          <button type="button" className="voor" onClick={() => acties.keur(id, voorstel)}>Geef {teken(voorstel)}</button>
        )}
        {fase === 'goed' && kan && !typ && <button type="button" onClick={() => onPas(id)}>Anders</button>}
        {!eigen && (['open', 'dicht', 'stem', 'inzet'].includes(fase) || (fase === 'antw' && !v)) && (
          <button type="button" onClick={() => onVul(id)}>Vul in</button>
        )}
      </span>
      <Bij b={b} id={id} acties={acties}>
        {na && <b className={`r-p ${o == null && beoordeelt ? 'voor' : ''}`}>{o != null ? teken(o) : beoordeelt ? `${teken(voorstel === 'A' ? b.eigenPunten(true) : voorstel)}?` : '–'}</b>}
      </Bij>
    </li>
  )
}

// Someone's exercise: which one did they do? Only this screen has the texts.
function Wedden({ b, acties, onZelf }) {
  const [tekst, setTekst] = useState('')
  const { van, opdrachten, goed } = b.vraag
  // The last one they made up, so that it can be chosen again after another one.
  const [zelf, setZelf] = useState(null)
  const eigen = letter(opdrachten.length)
  const nuZelf = b.bet === eigen ? b.ruweBet : null
  useEffect(() => {
    if (nuZelf) setZelf({ v: nuZelf, tekst: goed })
  }, [nuZelf, goed])
  const kies = (v) => acties.vulIn(van, v)
  return (
    <div className="r-opd">
      <div className="r-vulkop">
        <Wie id={van} maat={54} />
        <span>{!b.bet ? 'Kiest op de telefoon, of kies hier' : b.bet === 'geen' ? 'Niets gedaan, geen punten' : b.bet === 'typt' ? `Koos ${eigen} en typt nog` : 'Deed deze opdracht'}</span>
      </div>
      {opdrachtKeuzes(opdrachten.length).map(([k], i) => (
        <button key={k} type="button" className={b.bet === k ? 'aan' : ''} aria-pressed={b.bet === k} disabled={k === eigen && !zelf} onClick={() => kies(k === eigen ? zelf.v : k)}>
          <b>{k === 'geen' ? 'Geen' : k}</b>
          {k === 'geen' ? 'Niets gedaan. Sla deze speler over' : k === eigen ? zelf?.tekst || 'Zelf bedacht, nog geen tekst' : opdrachten[i]}
        </button>
      ))}
      {onZelf && (
        <form
          className="r-eigen"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!tekst.trim()) return
            kies(await onZelf(tekst.trim()))
            setTekst('')
          }}
        >
          <input aria-label={`Opdracht ${eigen} van ${naamVan(van)}`} placeholder={`Of typ opdracht ${eigen} voor ${naamVan(van)}`} autoComplete="off" maxLength={90} value={tekst} onChange={(e) => setTekst(e.target.value)} />
          <button>Gebruik als {eigen}</button>
        </form>
      )}
      <p className="r-goed">Alleen jij ziet deze teksten.</p>
    </div>
  )
}

// The result of a game in another app, while the TV keeps showing the score.
function Orde({ b, acties }) {
  const rij = b.orde.v ? b.orde.v.split(',') : []
  const { klaar } = b.orde
  return (
    <>
      <p className="r-goed">{klaar ? 'De punten zijn gegeven. Aanpassen kan bij Punten.' : 'Tik iedereen aan, van beste naar slechtste. De stand blijft op tv.'}</p>
      <div className="raster r-ras">
        {b.spelers.map((id) => (
          <Gezicht key={id} id={id} gekozen={rij.includes(id)} plek={rij.indexOf(id) + 1} disabled={klaar} onClick={() => acties.ordeTik(id)} />
        ))}
      </div>
      <ol className="r-orde">
        {rij.map((id, i) => (
          <li key={id}>{naamVan(id)} <b>{teken(ordePunten(b.spelers.length, i))}</b></li>
        ))}
      </ol>
      {klaar && <button type="button" className="r-licht" onClick={acties.ordeWeg}>Haal deze punten weg en begin opnieuw</button>}
    </>
  )
}

// A list to finish together. The director always sees it whole: tap the line
// that was named, then who gets it. Tapping the line twice gives it to the
// player whose turn it is.
function Lijst({ b, acties }) {
  const { lijst, vraag } = b
  const { beurt } = lijst
  const [kies, setKies] = useState(null)
  const van = kies == null ? null : lijst.open[kies]
  const geef = (id) => {
    acties.lijstWie(kies, id)
    setKies(null)
  }
  const tik = (n) => {
    if (kies !== n) setKies(n)
    else if (beurt && !lijst.open[n]) geef(beurt)
    else setKies(null)
  }
  // The number of a player, while a line is waiting for one.
  useEffect(() => {
    if (kies == null) return
    const toets = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea')) return
      if (e.key === 'Escape') setKies(null)
      else if (e.key === '0') geef(NIEMAND)
      else if (b.spelers[Number(e.key) - 1]) geef(b.spelers[Number(e.key) - 1])
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    window.addEventListener('keydown', toets, true)
    return () => window.removeEventListener('keydown', toets, true)
  })
  return (
    <>
      <div className="r-wie" role="group" aria-label="Wie krijgt de punten?">
        <p role="status">
          {kies != null ? <>Wie noemde <b>{vraag.regels[kies].naam}</b>?</>
            : beurt ? <><b>{naamVan(beurt)}</b> is aan de beurt. Tik het antwoord aan, en dan wie het noemde.</>
            : lijst.klaar ? 'De lijst is klaar. Aanpassen kan nog: tik een antwoord aan.'
            : lijst.alles ? 'De hele lijst is genoemd.'
            : lijst.nog.length === 1 ? `${naamVan(lijst.nog[0])} is als laatste over.` : 'De lijst is gestopt.'}
        </p>
        <div>
          {b.spelers.map((id, i) => (
            <button key={id} type="button" className={`${id === beurt ? 'beurt' : ''} ${id === van ? 'aan' : ''}`} disabled={kies == null} aria-label={naamVan(id)} onClick={() => geef(id)}>
              <Gezichtje id={id} />
              <span>{naamVan(id)}</span>
              <Toets>{i + 1}</Toets>
            </button>
          ))}
          <button type="button" className={`niemand ${van === NIEMAND ? 'aan' : ''}`} disabled={kies == null} onClick={() => geef(NIEMAND)}><span>Niemand, toon alleen</span><Toets>0</Toets></button>
          {van && <button type="button" className="niemand" onClick={() => geef(null)}><span>Maak weer dicht</span></button>}
        </div>
      </div>
      <ol className="r-regels">
        {vraag.regels.map((x, n) => {
          const wie = lijst.open[n]
          return (
            <li key={n}>
              <button type="button" className={`${wie ? 'aan' : ''} ${kies === n ? 'kies' : ''}`} aria-pressed={kies === n} onClick={() => tik(n)}>
                <b>{n + 1}</b>
                <span>
                  {x.naam}
                  {(x.hint || x.getal) && <small>{[x.hint, x.getal].filter(Boolean).join(', ')}</small>}
                </span>
                {wie && (wie === NIEMAND ? <small>Niemand</small> : <Gezichtje id={wie} />)}
              </button>
            </li>
          )
        })}
      </ol>
      <div className="r-bar">
        {beurt && <Zeker vraag="Stoppen? Tik nog een keer" onZeker={acties.lijstToon}>Stop en toon de hele lijst</Zeker>}
      </div>
      <ul className="r-lijst r-beurt">
        {b.spelers.map((id) => {
          const uit = lijst.uit.includes(id)
          return (
            <li key={id}>
              <Wie id={id} />
              <span className="r-ant"><span className={`r-st ${uit ? 'weg' : 'ja'}`}>{uit ? 'Ligt eruit' : id === beurt ? 'Aan de beurt' : 'Doet nog mee'}</span></span>
              <span className="r-act">
                {beurt && id !== beurt && !uit && <button type="button" onClick={() => acties.lijstAan(id)}>Aan de beurt</button>}
                {!lijst.klaar && !lijst.toon && <button type="button" onClick={() => acties.lijstUit(id, !uit)}>{uit ? 'Weer erin' : 'Eruit'}</button>}
              </span>
              <Bij b={b} id={id} acties={acties}><b className="r-p">{teken(lijst.klaar ? lijst.punten(id) : lijst.goed(id) * b.ronde.punten)}</b></Bij>
            </li>
          )
        })}
      </ul>
    </>
  )
}

// Kinds of questions with an answer that is known beforehand.
const HEEFT_GOED = (vraag) => !['lijst', 'teken', 'wijs'].includes(vraag.soort)

// While looking back there are no big buttons, so those are here then. `kort`:
// the right answer is already in view, next to the slide.
function Antwoorden({ b, acties, spel, links, onZelf, terugkijken, kort }) {
  const [vul, setVul] = useState(null)
  const [pas, setPas] = useState(null)
  const plek = `${b.i}`
  useEffect(() => {
    setVul(null)
    setPas(null)
  }, [plek])

  if (b.fase === 'orde') return <Orde b={b} acties={acties} />
  if (b.lijst) return <Lijst b={b} acties={acties} />
  if (b.vraag?.soort === 'lijst') {
    return (
      <>
        <p className="r-goed">Lees de vraag voor. Daarna komt de lijst op tv en begint de eerste speler.</p>
        <ol className="r-orde">{b.vraag.regels.map((x, n) => <li key={n}>{x.naam}</li>)}</ol>
      </>
    )
  }
  if (!b.vraag) {
    if (['omslag', 'join', 'spelers'].includes(b.fase)) return <Spelers b={b} acties={acties} links={links} spel={spel} />
    return <Scores b={b} acties={acties} />
  }
  if (vul) return <VulIn b={b} id={vul} acties={acties} onKlaar={() => setVul(null)} onVolgende={setVul} />
  const groot = b.regie.groot
  const beoordeel = groot || (b.fase === 'goed' && pas)
  if (b.fase === 'lees' && b.vraag.opdracht) return <Wedden key={b.vraag.key} b={b} acties={acties} onZelf={onZelf} />
  if (beoordeel && (b.antwoord(beoordeel) || b.vraag.van === beoordeel)) {
    const lijst = (b.regie.namen ? b.spelers : b.volgorde).filter((id) => b.antwoord(id) || (!groot && b.vraag.van === id))
    const volgende = lijst[(lijst.indexOf(beoordeel) + 1) % lijst.length]
    return (
      <Oordeel key={beoordeel} b={b} id={beoordeel} acties={acties} groot={Boolean(groot)}
        onTerug={() => (groot ? acties.groot(null) : setPas(null))}
        onVolgende={() => (groot ? acties.groot(volgende) : setPas(volgende))} />
    )
  }
  const isVraag = b.st.s === 'vraag'
  return (
    <>
      {terugkijken && b.fase === 'goed' && b.onthuld && (
        <>
          <button type="button" className="r-auto" disabled={b.nagekeken} onClick={acties.kijkNa}>
            {b.nagekeken ? 'De punten zijn gegeven' : 'Geef iedereen de voorgestelde punten'}
          </button>
          {b.spelers.some((id) => b.oordeel(id) != null) && (
            <button type="button" className="r-licht" onClick={acties.trekIn}>Haal de punten van deze vraag weer weg</button>
          )}
        </>
      )}
      {b.fase === 'goed' && b.vraag.opdracht && b.bet !== 'geen' && (
        <div className="r-meld">Bevestigen drie getuigen de missie van {naamVan(b.vraag.van)}? Tik dan bij {naamVan(b.vraag.van)} op Ja, 3 getuigen. Anders op Nee: dan levert de missie niets op.</div>
      )}
      {b.vraag.hints && b.fase === 'lees' && <p className="r-goed">Hints: {b.vraag.hints.map((h, i) => b.vraag.hintnamen?.[i] || h).join(', ')}</p>}
      {isVraag && !b.vraag.geheim && (!kort || !HEEFT_GOED(b.vraag)) && (
        <p className="r-goed">
          {b.vraag.soort === 'teken' ? 'Winnaar' : b.vraag.soort === 'wijs' ? 'Meeste stemmen' : 'Goed antwoord'}: <b>{goedTekst(b, naamVan)}</b>
        </p>
      )}
      {b.fase === 'antw' && b.vraag.soort === 'teken' && (
        <div className="r-meld">
          Laat iedereen stemmen, of tik zelf op Winnaar achter een tekening. Die krijgt {WINNAAR} punten extra.
        </div>
      )}
      <ul className="r-lijst">
        {b.spelers.map((id) => (
          <Rij key={id} b={b} id={id} acties={acties} onVul={setVul} onPas={setPas} />
        ))}
      </ul>
    </>
  )
}

/* ---------- looking back ---------- */
function Terugkijken({ acties, onKijk }) {
  const lijst = acties.geweest()
  if (!lijst.length) return <p className="r-leeg">Hier komen de vragen die al geweest zijn.</p>
  return (
    <>
      <p className="r-goed">Bekijk een eerdere vraag en pas punten aan. Het spel blijft staan waar het is.</p>
      <ul className="r-lijst r-oud">
        {lijst.map((i) => {
          const b = acties.terugkijk(i)
          return (
            <li key={i}>
              <span className="r-ant">
                <b>{b.vraag.lied ? `${b.vraag.lied}, ${b.vraag.artiest}` : b.vraag.vraag}</b>
                <span className="r-st">{b.ronde.naam}: {goedTekst(b, naamVan)}</span>
              </span>
              <span className="r-act">
                <button type="button" onClick={() => onKijk(i)}>Bekijk</button>
              </span>
            </li>
          )
        })}
      </ul>
    </>
  )
}

function KijkStuur({ b, antw, onAntw, optv, onTv, onKlaar }) {
  return (
    <div className="r-stuur r-kijk">
      <p className="r-waar" role="status">
        <b>Je kijkt terug.</b> {b.vraag.vraag} {optv ? 'Dit staat nu op tv.' : 'De tv en de telefoons merken niets.'}
      </p>
      <div className="r-knop">
        <button type="button" className="r-hoofd" onClick={onKlaar}>Terug naar het spel</button>
      </div>
      <button type="button" className="r-klein" onClick={onAntw}>{antw ? 'Bekijk het goede antwoord' : 'Bekijk alle antwoorden'}</button>
      <button type="button" className="r-klein" onClick={onTv}>{optv ? 'Haal van tv' : 'Toon op tv'}</button>
    </div>
  )
}

/* ---------- points, quiz ---------- */
const BEDRAGEN = [1, 2, 3, 5, 8, 10]
function Punten({ b, acties, spel }) {
  const [gekozen, setGekozen] = useState([])
  const [aftrek, setAftrek] = useState(false)
  const [eigen, setEigen] = useState('')
  const [weg, setWeg] = useState(null)
  const geef = (n) => {
    if (!gekozen.length || !n) return
    spel.current.geef(gekozen, aftrek ? -n : n, 'Met de hand')
    setGekozen([])
    setAftrek(false)
    setEigen('')
  }
  return (
    <>
      <div className="raster r-ras">
        {b.spelers.map((id) => (
          <Gezicht key={id} id={id} gekozen={gekozen.includes(id)} onClick={() => setGekozen((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]))}>
            <b>{b.score(id)}</b>
          </Gezicht>
        ))}
      </div>
      <div className="r-geef">
        <p>{gekozen.length ? gekozen.map(naamVan).join(', ') : 'Tik eerst wie er punten krijgt'}</p>
        <div>
          {BEDRAGEN.map((n) => (
            <button key={n} type="button" disabled={!gekozen.length} onClick={() => geef(n)}>{teken(aftrek ? -n : n)}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); geef(Math.abs(parseInt(eigen, 10)) || 0) }}>
          <button type="button" className="af" aria-pressed={aftrek} onClick={() => setAftrek(!aftrek)}>Aftrek</button>
          <input inputMode="numeric" aria-label="Eigen aantal punten" placeholder="Eigen aantal" value={eigen} onChange={(e) => setEigen(e.target.value.replace(/\D/g, '').slice(0, 5))} />
          <button disabled={!gekozen.length || !eigen}>Geef</button>
        </form>
      </div>
      <h3>Gegeven punten</h3>
      {weg && (
        <p className="r-meld">
          {teken(weg.punten)} van {naamVan(weg.speler)} is weg.{' '}
          <button
            type="button"
            onClick={() => {
              acties.zetPuntTerug(weg)
              setWeg(null)
            }}
          >
            Zet terug
          </button>
        </p>
      )}
      {!b.data.regels.length && <p className="r-leeg">Nog geen punten gegeven.</p>}
      <ul className="r-boek">
        {b.data.regels.map((r) => (
          <li key={r.id}>
            <b>{teken(r.punten)} {naamVan(r.speler)}</b>
            <span>{r.reden}</span>
            <button type="button" onClick={() => { acties.verwijderPunt(r.id); setWeg(r) }}>Verwijder</button>
          </li>
        ))}
      </ul>
    </>
  )
}

function QuizTab({ b, acties, spel, links, tv, onBestand }) {
  const [melding, setMelding] = useState('')
  const kies = useRef(null)
  const stof = b.data.stijl === 'vuurwerknacht' ? 'Goudstof staat' : 'Sneeuw en goudstof staan'
  const kopieer = (tekst, wat) =>
    navigator.clipboard.writeText(tekst).then(
      () => setMelding(`${wat} gekopieerd`),
      () => setMelding(tekst)
    )
  const laad = async (e) => {
    const bestand = e.target.files[0]
    e.target.value = ''
    if (!bestand) return
    try {
      const n = await onBestand(JSON.stringify(await openPakket(bestand, (i, van) => setMelding(`Filmpjes en foto's klaarzetten: ${i} van ${van}`))))
      setMelding(`Geladen: ${n} ${n === 1 ? 'vraag' : 'vragen'}`)
    } catch (err) {
      setMelding(`Laden lukte niet. ${err.message}`)
    }
  }
  return (
    <div className="r-quiz">
      {melding && <p className="r-meld" role="status">{melding}</p>}
      <h3>Schermen</h3>
      <TvKnoppen tv={tv} />
      <div className="r-bar">
        <button type="button" onClick={() => kopieer(links.speler, 'De link voor spelers is')}>Kopieer de link voor spelers</button>
        <button type="button" onClick={() => kopieer(links.regie, 'De regielink is')}>Kopieer de regielink</button>
      </div>
      <p>De regielink is alleen voor jou: daarmee zie je alle antwoorden.</p>
      <details>
        <summary>De tv aansluiten</summary>
        <ol>
          <li>Kabel: sluit de laptop aan met HDMI. AirPlay: kies de tv bij Schermsynchronisatie in het bedieningspaneel.</li>
          <li>Kies bij Systeeminstellingen, Beeldschermen voor de tv: gebruik als uitgebreid beeldscherm. Anders ziet iedereen dit scherm.</li>
          <li>Tik in Chrome op Open de tv, sta Vensterbeheer toe en kies de tv. Tik daarna op Zet de tv op volledig scherm. In een andere browser sleep je het venster zelf naar de tv en druk je op F.</li>
          <li>Blader met de pijltjestoetsen, net als in PowerPoint: rechts is de volgende stap, links is terug. Dat werkt op de tv en op dit scherm.</li>
          <li>Wordt dit scherm zwart als de tv volledig scherm is? Zet bij Systeeminstellingen, Bureaublad en Dock aan: Beeldschermen hebben aparte Spaces.</li>
          <li>Sluit de oplader aan. Vallen de randen weg, zet de tv dan op volledig beeld of Just Scan.</li>
        </ol>
      </details>
      <button type="button" className="r-licht" aria-pressed={Boolean(b.regie.kalm)} onClick={acties.kalm}>
        {b.regie.kalm ? `${stof} uit. Zet aan` : `Hapert de tv? Zet ${stof === 'Goudstof staat' ? 'goudstof' : 'sneeuw en goudstof'} uit`}
      </button>

      <h3>Vragen</h3>
      <p>{b.quiz.voorbeeld ? 'Dit zijn voorbeeldvragen. Laad het bestand met de echte vragen, of maak ze zelf.' : b.quiz.naam}</p>
      <div className="r-bar">
        <button type="button" onClick={() => kies.current.click()}>Laad een quizbestand</button>
        <input ref={kies} type="file" className="kies-quiz" hidden onChange={laad} />
        <button type="button" onClick={() => window.open(`?maak=${spelId(links.tv)}`, '_blank')}>Bewerk een kopie van deze quiz</button>
      </div>

      <Bestanden quiz={b.quiz} />

      <h3>Wie doet mee</h3>
      <div className="mee">
        {SPELERS.filter((s) => s.id !== b.quiz.spelleider).map((s) => (
          <label key={s.id}>
            <input
              type="checkbox"
              checked={!b.data.nietMee[s.id]}
              onChange={(e) => {
                spel.current.zetMee(s.id, e.target.checked)
                acties.ververs()
              }}
            />
            {s.naam}
          </label>
        ))}
      </div>
      <h3>Wissen</h3>
      <Zeker className="r-licht" vraag="Zeker weten? Tik nog een keer" onZeker={acties.opnieuw}>Begin opnieuw: wis alle punten en antwoorden</Zeker>
    </div>
  )
}

// A drawing vote sits between the answers and the winner.
const stapVan = (quiz, { i, antw }) => (antw ? quiz.loop.findLastIndex((st, j) => j < i && st.f === 'antw') : i)

/* ---------- the whole screen ---------- */
const TABS = [['antw', 'Antwoorden'], ['vragen', 'Vragen'], ['punten', 'Punten'], ['spelers', 'Spelers'], ['terug', 'Terugkijken'], ['quiz', 'Quiz']]
const LIJF = { antw: Antwoorden, vragen: Vragen, punten: Punten, spelers: Spelers, terug: Terugkijken, quiz: QuizTab }

const spelId = (adres) => new URL(adres).searchParams.get('game')

export default function Regie({ b: spelBeeld, acties, spel, offline, links, onBestand, onZelf }) {
  const { stijl } = useContext(Thema)
  const [tab, setTab] = useState('antw')
  useWakker()
  const controle = useControle(spelBeeld, spel)
  const b = { ...spelBeeld, ...controle }
  const laat = acties.teLaat()

  // Looking back moves this screen only. The step kept here is the right answer
  // of that question; "antw" is one step before it.
  const [kijk, setKijk] = useState(b.regie.kijk == null ? null : { i: b.quiz.loop[b.regie.kijk].f === 'antw' ? b.regie.kijk + 1 : b.regie.kijk, antw: b.quiz.loop[b.regie.kijk].f === 'antw' })
  const optv = b.regie.kijk != null
  const plek = kijk && stapVan(b.quiz, kijk)
  const terug = kijk && { ...acties.terugkijk(plek, b.data), ...controle }
  const terugActies = useMemo(() => (plek == null ? null : acties.terugActies(plek)), [acties, plek])
  const bekijk = (nieuw) => {
    setKijk(nieuw)
    setTab(nieuw ? 'antw' : 'terug')
    if (optv) acties.kijkTv(nieuw && stapVan(b.quiz, nieuw))
  }
  const toon = terug || b
  // Going on with the game ends the looking back, and so do other questions.
  const spelPlek = useRef(b.i)
  useEffect(() => {
    if (spelPlek.current !== b.i) setKijk(null)
    spelPlek.current = b.i
  }, [b.i])
  const laad = (tekst) => {
    setKijk(null)
    return onBestand(tekst)
  }
  const breed = useBreed()

  // Closes the question when the countdown is over. Only this screen does it,
  // and only if the question is still open.
  const { aftelTot } = b.regie
  useEffect(() => {
    if (!aftelTot || !['open', 'stem'].includes(b.fase)) return
    const plek = b.i
    const t = setTimeout(() => {
      const nu = acties.beeld()
      if (nu.i === plek && nu.regie.aftelTot === aftelTot) acties.verder()
    }, Math.max(0, aftelTot - Date.now() - b.data.verschil))
    return () => clearTimeout(t)
    // A clock correction halfway should not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aftelTot, b.fase, b.i, acties])

  // A new step needs the answers again.
  const { fase } = b
  useEffect(() => {
    if (b.vraag || fase === 'orde') setTab('antw')
    // Only when the step changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase, b.vraag?.key])

  const tv = useTv(links.tv, `tv-${spelId(links.tv)}`)
  // Only left and right: up, down, space and Enter belong to this screen itself.
  useToetsen(acties, { verder: ['ArrowRight', 'PageDown'], terug: ['ArrowLeft', 'PageUp'], aan: !terug })
  const Lijf = LIJF[tab]
  // Everything that is changed lives in these, so a check of the phones does
  // not draw the next slide again.
  const { quiz: opgeslagen, nietMee, scores } = b.data
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const straks = useMemo(() => (breed && !terug ? acties.hierna() : null), [breed, Boolean(terug), acties, opgeslagen, nietMee, scores])
  const extra = (
    <>
      {LAPTOP && (tv.stand !== 'volledig' || tv.schermen) && <div className="r-tvknop"><TvKnoppen tv={tv} /></div>}
      <Telefoons b={b} onOpen={() => setTab('spelers')} />
      <Muziek b={b} stil={Boolean(terug)} />
    </>
  )
  const { zoom } = toon.regie
  const kiesPlek = (e) => {
    const vak = e.currentTarget.getBoundingClientRect()
    acties.zoom(zoom ? null : { x: (e.clientX - vak.left) / vak.width, y: (e.clientY - vak.top) / vak.height })
  }
  const antwoord = toon.vraag && HEEFT_GOED(toon.vraag) && goedTekst(toon, naamVan)
  return (
    <main className={`regie kerstnacht ${stijl.klasse || ''}`}>
      <section className="r-links">
        <div className="r-merk">
          <b>{terug ? 'Je kijkt terug' : 'Nu op tv'}</b>
          <span>{offline ? 'Geen internet' : b.data.wacht ? 'Opslaan' : 'Live'}</span>
        </div>
        {breed && (
          <div className={`r-tv ${terug ? '' : zoom ? 'uit' : 'in'}`} title={terug ? undefined : zoom ? 'Klik om uit te zoomen' : 'Klik op een plek om daar op tv in te zoomen'} onClick={terug ? undefined : kiesPlek}>
            <Tv b={toon} joinUrl={links.speler} klein />
          </div>
        )}
        {terug ? (
          <KijkStuur
            b={terug}
            antw={kijk.antw}
            optv={optv}
            onAntw={() => bekijk({ ...kijk, antw: !kijk.antw })}
            onTv={() => acties.kijkTv(optv ? null : plek)}
            onKlaar={() => bekijk(null)}
          />
        ) : (
          <Stuur b={b} acties={acties} />
        )}
        <Meldingen b={b} acties={acties} laat={laat} offline={offline} />
        {breed && extra}
      </section>
      <section className="r-rechts">
        {breed && !terug && (
          <div className="r-straks">
            <div className="r-tv">
              {straks && <Tv key={`${straks.i}-${b.i}`} b={{ ...straks, regie: { ...straks.regie, kalm: true } }} joinUrl={links.speler} klein stand />}
            </div>
            <div>
              <p><span>Hierna</span><b>{!straks ? 'Dit is de laatste dia' : straks.fase === 'ronde' ? straks.ronde.naam : HIERNA[straks.fase]}</b></p>
              {antwoord && <p className="r-antw"><span>{b.vraag.opdracht ? `De missie van ${naamVan(b.vraag.van)}` : 'Goed antwoord'}</span><b>{antwoord}</b></p>}
            </div>
          </div>
        )}
        <div className="r-paneel">
          {!breed && extra}
          <div className="reg-tabs" role="tablist">
            {TABS.map(([k, t]) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{t}</button>
            ))}
          </div>
          <Lijf b={tab === 'antw' ? toon : b} acties={tab === 'antw' && terug ? terugActies : acties} spel={spel} links={links} tv={tv} onKijk={(i) => bekijk({ i, antw: false })} onHeen={() => setTab('antw')} onBestand={laad} onZelf={onZelf} terugkijken={Boolean(terug)} kort={breed && !terug} />
        </div>
      </section>
    </main>
  )
}

function useBreed() {
  const mq = useMemo(() => matchMedia('(min-width: 981px)'), [])
  const [breed, setBreed] = useState(mq.matches)
  useEffect(() => {
    const f = () => setBreed(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [mq])
  return breed
}
