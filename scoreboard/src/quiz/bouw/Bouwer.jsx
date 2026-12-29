// Making a quiz without writing a file: who plays, the rounds, the questions.
// Everything stays in this browser until the quiz is started or saved as a file.
import { useEffect, useMemo, useState } from 'react'
import { FIGUREN, figuurVan } from '../figuren'
import { bewaarLokaal, leesLokaal } from '../opslag'
import { VOORBEELDEN } from '../quizzen'
import { KLEUREN, maakId, MAX_NAAM, MAX_SPELERS, MIN_SPELERS, spelersVan } from '../spelers'
import { STIJLEN } from '../stijlen'
import { begin } from '../spel/begin'
import { check, leesInhoud } from '../spel/inhoud'
import { maakQuiz } from '../spel/loop'
import { mediaVan, useStatus } from '../spel/media'
import { bewaarSjabloon, maakPakket, sjablonen } from '../spel/pakket'
import { metVersie } from '../spel/versie'
import { keurInstellingen } from '../spel/vooraf'
import { HeleQuiz } from './Instellingen'
import Hulp from './Hulp'
import Proef from './Proef'
import { maakFiguur } from './figuur'
import Rondes from './Rondes'
import { schoon } from './schoon'
import { LETTERNAMEN } from '../lettertypes'
import { naamplaat } from '../naamplaat'
import { Kies, Tekst } from './velden'
import '../spel/nieuw.css'
import '../spel/sjabloon.css'
import './bouw.css'

const PLEK = 'boysquiz:bouw'
const LEEG = { naam: '', titel: '', thema: 'vuurwerknacht', spelers: ['', '', '', ''].map((naam, i) => ({ id: `s${i + 1}`, naam, kleur: KLEUREN[i] })), rondes: [] }

// ?maak=<game> or ?maak=quiz:<name> opens a copy of a quiz that is here.
function uitLink() {
  const wat = new URLSearchParams(window.location.search).get('maak')
  if (!wat) return null
  return (wat.startsWith('quiz:') ? sjablonen().find((s) => s.naam === wat.slice(5)) : leesInhoud(wat)) || null
}
// ?maak&thema=<style>: chosen on the start page.
const gekozen = () => {
  const thema = new URLSearchParams(window.location.search).get('thema')
  return Object.hasOwn(STIJLEN, thema || '') ? thema : null
}
const kopie = (inhoud) => {
  const { voorbeeld, ...rest } = structuredClone(inhoud)
  return { ...rest, ...(voorbeeld && { naam: `Mijn ${rest.naam.toLowerCase()}` }) }
}

function Begin({ bezig, link, onKies, onHulp }) {
  const thema = gekozen()
  const voorbeeld = VOORBEELDEN[thema || LEEG.thema]
  const leeg = () => ({ ...structuredClone(LEEG), ...(thema && { thema }) })
  return (
    <section className="bw-begin">
      <h2>Maak je eigen pubquiz</h2>
      <p>Met je eigen namen, je eigen vragen en als je wilt een figuur voor iedereen. Wat je maakt, blijft in deze browser tot je de quiz start.</p>
      {link && <button type="button" className="bw-groot" onClick={() => onKies(kopie(link))}><b>Bewerk een kopie van {link.naam || 'deze quiz'}</b></button>}
      {bezig && <button type="button" className="bw-groot" onClick={() => onKies(bezig)}><b>Ga verder met {bezig.naam || 'je quiz'}</b>Je was hier al aan bezig.</button>}
      <button type="button" className="bw-groot" onClick={() => onKies(kopie(voorbeeld))}><b>Begin met {thema ? `een voorbeeld in ${STIJLEN[thema].label}` : 'het voorbeeld voor oud en nieuw'}</b>Er staan al rondes en vragen in. Zet er je eigen namen in en verander wat je wilt.</button>
      <button type="button" className="bw-groot" onClick={() => onKies(leeg())}><b>Begin leeg</b>Je maakt alles zelf.</button>
      <button type="button" className="bw-groot" onClick={() => { onKies(bezig || leeg()); onHulp() }}><b>Laat een AI helpen</b>Die stelt je vragen en schrijft de quiz. Jij plakt hem hier terug.</button>
      {bezig && <p className="bw-let">Kies je iets anders dan verdergaan, dan vervangt dat {bezig.naam || 'je quiz'}. Bewaar die eerst bij stap 4 als je hem nog nodig hebt.</p>}
    </section>
  )
}

/* ---------- 1: name and theme ---------- */
function DeQuiz({ q, zet }) {
  return (
    <section>
      <h2>De quiz</h2>
      <Tekst label="Naam" hulp="Zo herken je hem op je computer." v={q.naam} zet={(naam) => zet({ naam })} plek="Oud en nieuw bij ons" />
      <Tekst label="Titel op tv" hulp="Laat leeg om de naam te gebruiken." v={q.titel} zet={(titel) => zet({ titel })} plek={q.naam || 'De Grote Oudejaarsquiz'} />
      <Tekst label="Regel onder de titel" v={q.ondertitel} zet={(ondertitel) => zet({ ondertitel })} plek={STIJLEN[q.thema]?.editie} />
      <fieldset className="bw-themas">
        <legend>Thema</legend>
        {Object.entries(STIJLEN).map(([id, s]) => (
          <button key={id} type="button" aria-pressed={q.thema === id} style={{ backgroundImage: `url(${s.decor})` }} onClick={() => zet({ thema: id })}><span>{s.label}<small>{s.groep}</small></span></button>
        ))}
      </fieldset>
      <Tekst label="Achtergrondmuziek" hulp="Een link van een afspeellijst op open.spotify.com. Mag leeg blijven." v={q.muziek} zet={(muziek) => zet({ muziek })} plek="https://open.spotify.com/playlist/..." />
      <HeleQuiz q={q} zet={zet} />
    </section>
  )
}

/* ---------- 2: players ---------- */
const Plaat = ({ s }) => <span className="bw-plaat" dangerouslySetInnerHTML={{ __html: naamplaat(s, 156, 60) }} />

function Speler({ s, i, wat, zet, weg, kaal, bezet }) {
  const [open, setOpen] = useState(false)
  const [melding, setMelding] = useState('')
  const eigen = s.figuur?.startsWith('data:')
  const upload = async (e) => {
    const bestand = e.target.files[0]
    e.target.value = ''
    if (!bestand) return
    try {
      zet({ figuur: await maakFiguur(bestand) })
      setMelding('')
      setOpen(false)
    } catch {
      setMelding('Dit plaatje lukt niet. Kies een jpg of png.')
    }
  }
  return (
    <li>
      {kaal ? <Plaat s={{ ...s, naam: s.naam || `${wat} ${i + 1}` }} /> : <img className="bw-fig" src={figuurVan({ ...s, naam: s.naam || String(i + 1) })} alt="" style={{ '--k': s.kleur }} />}
      <div className="bw-speler">
        <input aria-label={`Naam van speler ${i + 1}`} placeholder={`${wat} ${i + 1}`} maxLength={MAX_NAAM} value={s.naam} onChange={(e) => zet({ naam: e.target.value })} />
        <input type="color" aria-label={`Kleur van ${s.naam || `speler ${i + 1}`}`} value={s.kleur} onChange={(e) => zet({ kleur: e.target.value })} />
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{kaal ? 'Lettertype' : s.figuur ? 'Ander figuur' : 'Kies een figuur'}</button>
        <button type="button" className="bw-weg" aria-label={`Haal ${s.naam || `speler ${i + 1}`} weg`} onClick={weg}>Weg</button>
      </div>
      {open && kaal && (
        <div className="bw-figuren">
          <div className="bw-letters">
            {LETTERNAMEN.map((letter) => (
              <button key={letter} type="button" aria-label={`Lettertype ${letter}`} aria-pressed={s.letter === letter} onClick={() => { zet({ letter }); setOpen(false) }}>
                <Plaat s={{ ...s, letter, naam: s.naam || `${wat} ${i + 1}` }} />
                {bezet[letter] && <small>Heeft {bezet[letter]} al</small>}
              </button>
            ))}
          </div>
        </div>
      )}
      {open && !kaal && (
        <div className="bw-figuren">
          <div className="bw-raster">
            {Object.entries(FIGUREN).map(([naam, url]) => (
              <button key={naam} type="button" aria-label={`Figuur ${naam}`} aria-pressed={s.figuur === naam} onClick={() => { zet({ figuur: naam }); setOpen(false) }}><img src={url} alt="" loading="lazy" /></button>
            ))}
          </div>
          <div className="bw-rij">
            <label className="bw-knop">{eigen ? 'Ander eigen plaatje' : 'Eigen plaatje'}<input type="file" accept="image/*" hidden onChange={upload} /></label>
            {s.figuur && <button type="button" onClick={() => { zet({ figuur: undefined }); setOpen(false) }}>Zonder figuur</button>}
          </div>
          <p className="bw-hulp">Een eigen plaatje kan iedereen zien die de link van de quiz heeft. Vraag het dus even aan {s.naam || 'die persoon'}. Een vierkant plaatje met een doorzichtige achtergrond is het mooist; een gewone foto wordt rond.</p>
          {melding && <p className="bw-fout">{melding}</p>}
        </div>
      )}
    </li>
  )
}
function Spelers({ q, zet, onHulp }) {
  if (!q.spelers) {
    return (
      <section>
        <h2>De spelers</h2>
        <p>Deze quiz hoort bij een vaste groep: {spelersVan(q).map((s) => s.naam).join(', ')}.</p>
        <button type="button" onClick={() => zet({ spelers: spelersVan(q).map(({ id, naam, kleur }) => ({ id, naam, kleur })) })}>Kies je eigen spelers</button>
      </section>
    )
  }
  // Everyone has a typeface, also who did not choose one.
  const lijst = q.spelers.map((s, i, alle) => ({ ...s, letter: s.letter || LETTERNAMEN.filter((l) => !alle.some((x) => x.letter === l))[alle.slice(0, i).filter((x) => !x.letter).length] }))
  const kaal = q.iconen === false
  const teams = Boolean(q.teams)
  const wat = teams ? 'Team' : 'Speler'
  const bezetVoor = (s) => Object.fromEntries(lijst.filter((x) => x.id !== s.id).map((x) => [x.letter, x.naam || 'iemand']))
  const pas = (i, w) => zet({ spelers: lijst.map((s, n) => (n === i ? { ...s, ...w } : s)) })
  // Teams have a name right away, so a quiz for twelve is ready to go.
  const erbij = (tot = lijst.length + 1) => {
    const nieuw = [...lijst]
    while (nieuw.length < tot) {
      const n = nieuw.length
      const vrij = KLEUREN.find((k) => !nieuw.some((s) => s.kleur.toLowerCase() === k.toLowerCase())) || KLEUREN[n % KLEUREN.length]
      nieuw.push({ id: maakId(`s${n + 1}`, nieuw.map((s) => s.id)), naam: teams ? `Team ${n + 1}` : '', kleur: vrij })
    }
    zet({ spelers: nieuw })
  }
  const verdeel = () => {
    const over = Object.keys(FIGUREN).filter((f) => !lijst.some((s) => s.figuur === f)).sort(() => Math.random() - 0.5)
    zet({ spelers: lijst.map((s) => (s.figuur ? s : { ...s, figuur: over.pop() })) })
  }
  return (
    <section>
      <h2>{teams ? 'De teams' : 'De spelers'}</h2>
      <p>{teams ? 'Elk team doet mee met één telefoon. Vragen over een team gaan vanzelf mee als je de naam verandert.' : 'Wie doen er mee? Vragen over iemand gaan vanzelf mee als je een naam verandert.'}</p>
      <div className="bw-soort" role="group" aria-label="Wie spelen er tegen elkaar?">
        <button type="button" aria-pressed={!teams} onClick={() => zet({ teams: undefined })}><b>Spelers</b>Iedereen speelt voor zichzelf, {MIN_SPELERS} tot {MAX_SPELERS} spelers.</button>
        <button type="button" aria-pressed={teams} onClick={() => zet({ teams: true })}><b>Teams</b>Je speelt samen, {MIN_SPELERS} tot {MAX_SPELERS} teams met een eigen naam.</button>
      </div>
      <div className="bw-soort" role="group" aria-label="Hoe herken je ze?">
        <button type="button" aria-pressed={!kaal} onClick={() => zet({ iconen: undefined })}><b>Met figuren</b>Een figuur, een eigen plaatje of een ballon met een letter.</button>
        <button type="button" aria-pressed={kaal} onClick={() => zet({ iconen: false })}><b>Met naamplaten</b>De naam, met een eigen kleur en een eigen lettertype.</button>
      </div>
      <ul className={`bw-spelers ${kaal ? 'kaal' : ''}`}>
        {lijst.map((s, i) => (
          <Speler key={s.id} s={s} i={i} wat={wat} kaal={kaal} bezet={bezetVoor(s)} zet={(w) => pas(i, w)} weg={() => zet({ spelers: lijst.filter((_, n) => n !== i), ...(q.spelleider === s.id && { spelleider: undefined }) })} />
        ))}
      </ul>
      <div className="bw-rij">
        {lijst.length < MAX_SPELERS && <button type="button" onClick={() => erbij()}>{wat} erbij</button>}
        {teams && lijst.length < MAX_SPELERS - 1 && <button type="button" onClick={() => erbij(MAX_SPELERS)}>Vul aan tot {MAX_SPELERS} teams</button>}
        <span className="bw-tel">{lijst.length} van {MAX_SPELERS}</span>
        {!kaal && lijst.some((s) => !s.figuur) && <button type="button" onClick={verdeel}>Geef iedereen een figuur</button>}
        {!kaal && lijst.some((s) => s.figuur) && <button type="button" onClick={() => zet({ spelers: lijst.map(({ figuur, ...s }) => s) })}>Speel zonder figuren</button>}
      </div>
      <Kies label="Spelleider" hulp="Staat de spelleider hierboven? Kies die persoon, dan speelt die niet mee." v={q.spelleider} zet={(spelleider) => zet({ spelleider })} opties={[['', 'Staat er niet bij'], ...lijst.map((s, i) => [s.id, s.naam || `${wat} ${i + 1}`])]} />
      {kaal ? <p className="bw-hulp">Kies kleuren die ver uit elkaar liggen. Op de dia's staan dan ook geen andere plaatjes, behalve foto's en hints bij een vraag.</p> : <p className="bw-hulp">Figuren hoeven niet. Zonder figuur krijgt iemand een ballon met zijn letter. Wil je figuren die op jullie lijken? <button type="button" className="bw-link" onClick={onHulp}>Een AI kan je daarbij helpen</button>.</p>}
      {lijst.length < MIN_SPELERS && <p className="bw-fout">Er zijn minstens {MIN_SPELERS} {teams ? 'teams' : 'spelers'} nodig.</p>}
    </section>
  )
}

/* ---------- 4: ready ---------- */
function Klaar({ inhoud, fout, onHeen }) {
  const [melding, setMelding] = useState('')
  const quiz = useMemo(() => (fout ? null : maakQuiz(inhoud)), [inhoud, fout])
  const namen = useMemo(() => (quiz ? mediaVan(quiz) : []), [quiz])
  const stand = useStatus(namen)
  const mis = namen.filter((n) => stand[n] === 'weg' || stand[n] === 'nee')
  if (fout) {
    return (
      <section>
        <h2>Nog niet klaar</h2>
        <p className="bw-fout">{fout.message}.</p>
        <button type="button" className="hoofd" onClick={onHeen}>Ga erheen</button>
      </section>
    )
  }
  const bewaar = () => {
    if (!bewaarSjabloon(metVersie(inhoud))) return setMelding('Er is te weinig ruimte in deze browser.')
    setMelding('Bewaard. Hij staat op het beginscherm van deze browser.')
  }
  const download = async () => {
    try {
      setMelding('Het bestand wordt gemaakt')
      const a = document.createElement('a')
      a.href = URL.createObjectURL(await maakPakket(metVersie(inhoud)))
      a.download = `${inhoud.naam.replace(/[^\p{L}\p{N} -]/gu, '').trim().replace(/\s+/g, '-').toLowerCase() || 'quiz'}.boysquiz`
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 60000)
      setMelding('Klaar. Op een andere computer open je dit bestand met "Laad een quiz van deze computer".')
    } catch (err) {
      setMelding(err.message)
    }
  }
  const vragen = quiz.rondes.reduce((n, r) => n + r.vragen.length, 0)
  return (
    <section>
      <h2>Klaar om te spelen</h2>
      <p>{quiz.rondes.length} {quiz.rondes.length === 1 ? 'ronde' : 'rondes'}, {vragen} vragen, {spelersVan(inhoud).length} spelers.</p>
      {mis.length > 0 && <p className="bw-fout">Deze bestanden staan niet op deze computer of spelen hier niet af: {mis.join(', ')}.</p>}
      <div className="bw-rij">
        <button type="button" className="hoofd" onClick={() => { const nu = metVersie(inhoud); bewaarSjabloon(nu); begin(nu) }}>Start deze quiz</button>
        <button type="button" onClick={bewaar}>Bewaar op het beginscherm</button>
        <button type="button" onClick={download}>Download als bestand</button>
      </div>
      {melding && <p role="status">{melding}</p>}
      <h3>Zo speel je</h3>
      <ol>
        <li>Start de quiz op een laptop. Dat scherm is alleen voor de spelleider.</li>
        <li>Sluit de tv aan en tik op Open de tv.</li>
        <li>Iedereen scant de code op tv en kiest zijn naam.</li>
        <li>Met de pijltjestoetsen ga je door de avond. Jij geeft de punten.</li>
      </ol>
      <p className="bw-hulp">Speel hem één keer alleen door. Daarna wis je alles met Opnieuw beginnen, bij Quiz.</p>
    </section>
  )
}

const STAPPEN = [['quiz', 'De quiz'], ['spelers', 'Spelers'], ['rondes', 'Rondes en vragen'], ['klaar', 'Klaar']]

export default function Bouwer() {
  const [link] = useState(uitLink)
  const [bezig] = useState(() => leesLokaal(PLEK))
  const [q, setQ] = useState(null)
  const [stap, setStap] = useState('quiz')
  const [hulp, setHulp] = useState(false)
  const [open, setOpen] = useState(0)
  const [vol, setVol] = useState(false)
  useEffect(() => {
    document.title = 'Maak je eigen pubquiz'
  }, [])
  useEffect(() => {
    if (!q) return
    const t = setTimeout(() => setVol(!bewaarLokaal(PLEK, q)), 250)
    return () => clearTimeout(t)
  }, [q])
  const zet = (w) => setQ((oud) => ({ ...oud, ...(typeof w === 'function' ? w(oud) : w) }))

  const { inhoud, fout } = useMemo(() => {
    if (!q) return {}
    const net = schoon(q)
    try {
      if (!net.naam) throw new Error('De quiz: heeft nog geen naam')
      return { inhoud: keurInstellingen(check(net)) }
    } catch (err) {
      return { inhoud: net, fout: err }
    }
  }, [q])
  const heen = () => {
    const ronde = /^Ronde (\d+)/.exec(fout.message)
    if (ronde) setOpen(Number(ronde[1]) - 1)
    setStap(ronde || /rondes/.test(fout.message) ? 'rondes' : /^Spel(er|leider)/.test(fout.message) ? 'spelers' : 'quiz')
  }
  // What the preview shows: what is being edited, or the slide that goes with this step.
  const [kijk, setKijk] = useState(null)
  const ronde = stap === 'rondes' ? q?.rondes[open] : null
  const doel = stap === 'spelers' ? { s: 'spelers' } : !ronde ? null : kijk?.r === open ? kijk : ronde.vragen?.length ? { r: open, q: 0 } : { r: open }
  const plek = STAPPEN.findIndex(([id]) => id === stap)

  return (
    <main className="bouw">
      <header>
        <a href="./">Beginscherm</a>
        <b>{q?.naam || 'Een nieuwe quiz'}</b>
        {q && <button type="button" aria-pressed={hulp} onClick={() => setHulp(!hulp)}>{hulp ? 'Verberg de hulp' : 'Laat een AI helpen'}</button>}
      </header>
      {!q ? (
        <Begin bezig={bezig} link={link} onKies={setQ} onHulp={() => setHulp(true)} />
      ) : (
        <div className="bw-werk">
        <div className="bw-blad">
          {hulp && (
            <Hulp
              inhoud={inhoud}
              onQuiz={(nieuw) => {
                setKijk(null)
                // The helper never sees pictures of people, so those stay.
                const eigen = (s) => (q.spelers || []).find((o) => o.figuur?.startsWith('data:') && (o.id === s.id || o.naam.trim().toLowerCase() === s.naam.toLowerCase()))
                setQ({ ...nieuw, spelers: nieuw.spelers && spelersVan(nieuw).map(({ licht, ...s }) => ({ ...s, ...(!s.figuur && eigen(s) && { figuur: eigen(s).figuur }) })) })
                setOpen(0)
                setStap('rondes')
                setHulp(false)
              }}
            />
          )}
          <nav aria-label="Stappen">
            {STAPPEN.map(([id, naam], i) => (
              <button key={id} type="button" aria-current={stap === id ? 'step' : undefined} onClick={() => setStap(id)}><i>{i + 1}</i>{naam}</button>
            ))}
          </nav>
          {vol && <p className="bw-fout">Er is te weinig ruimte in deze browser om dit te bewaren. Kies kleinere eigen plaatjes.</p>}
          {stap === 'quiz' && <DeQuiz q={q} zet={zet} />}
          {stap === 'spelers' && <Spelers q={q} zet={zet} onHulp={() => setHulp(true)} />}
          {stap === 'rondes' && <Rondes q={q} zet={zet} open={open} setOpen={setOpen} fout={fout} onKijk={setKijk} />}
          {stap === 'klaar' && <Klaar inhoud={inhoud} fout={fout} onHeen={heen} />}
          <footer>
            {plek > 0 ? <button type="button" onClick={() => setStap(STAPPEN[plek - 1][0])}>Terug</button> : <span />}
            {plek < STAPPEN.length - 1 && <button type="button" className="hoofd" onClick={() => setStap(STAPPEN[plek + 1][0])}>Verder: {STAPPEN[plek + 1][1].toLowerCase()}</button>}
          </footer>
        </div>
        <Proef q={q} doel={doel} zetThema={(thema) => zet({ thema })} />
        </div>
      )}
    </main>
  )
}
