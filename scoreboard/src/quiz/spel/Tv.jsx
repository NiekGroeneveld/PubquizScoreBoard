// The television: a slideshow without any controls. It only shows what the
// director chose. Slides are 1920 x 1080 and scaled to the screen.
import { Fragment, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { rustig, useSchaal, useVuur } from '../podium'
import { alleVragen, goedeLetters, hintsOpen, isDubbel, kandidaten, lees, letter, LETTERS, NIEMAND, zoveelStemmen } from './loop'
import { SPELERS } from '../spelers'
import { Antwoord, Figuur, getal, Hint, Kop, Mini, lichtVan, Naam, naamVan, teken, Tekening, Thema } from './Beeld'
import Media, { VraagMedia } from './Media'
import { haalHoezen, useBestand } from './media'
import Melding from './Melding'
import { FinaleTv, Overzicht } from './Finale'
import { StemTv } from './SnelStemmen'
import { GRAPPEN, GRAPTIJD } from './grappen'
import { useKlok } from './klok'
import { qrSvg } from './qr'
import { SOORT } from '../bouw/soorten'
import { EmojiTv } from './Emoji'
import { KLEURNAAM } from './Invullen'

// True `ms` after `aan` turns true, and at once when the slide opens that way.
function useNa(aan, ms) {
  const [na, setNa] = useState(aan)
  useEffect(() => {
    if (!aan || rustig) {
      setNa(aan)
      return
    }
    const t = setTimeout(() => setNa(true), ms)
    return () => clearTimeout(t)
  }, [aan, ms])
  return aan && na
}

export const Titel = ({ className, children }) => <h1 className={`titel ${className}`}>{children}</h1>
// A title from the quiz itself can be of any length.
function QuizTitel({ b, className, maat }) {
  const { titel, spelers } = b.quiz
  const ref = usePassend(spelers ? maat : 0, 60, [titel])
  return <h1 className={`titel ${className} ${spelers ? 'past' : ''}`} ref={ref}>{titel}</h1>
}
export const Decor = ({ naam, ver }) => {
  const { stijl } = useContext(Thema)
  const src = stijl.quiz[naam] || stijl.beeld[naam] || stijl.decor
  return <div className={`decor ${ver ? 'ver-weg' : ''}`} style={{ backgroundImage: `url(${src})` }} />
}
export const Plaat = ({ naam, className }) => {
  const { stijl } = useContext(Thema)
  return <img className={className} src={stijl.quiz[naam]} alt="" />
}
// Which rules of tonight hold for this question, hanging from the top.
const Regels = ({ b }) => b.regels.length > 0 && (
  <div className="t-regels">{b.regels.map((r) => <span key={r.k} className={`r-${r.k}`}>{r.kort}</span>)}</div>
)
const Kopje = ({ b }) => (
  <>
  <Regels b={b} />
  <div className={`t-kop ${b.regels.length ? 'met' : ''}`}>
    <span className="nr">{b.ronde.naam}</span>
    {b.teller && <span className="t-label">{b.vraag.chat ? '' : `${b.teller.soort} `}{b.teller.n} van {b.teller.van}</span>}
    {b.vraag?.chat && <span className="t-label t-groep">{b.vraag.chat}</span>}
    {b.vb ? <span className="voorbeeld">Voorbeeld, telt niet mee</span> : b.quiz.voorbeeld && <span className="voorbeeld">Voorbeeld</span>}
  </div>
  {/* A small picture that goes with the question, as an ornament. */}
  {b.vraag?.plaatje && <div className="t-prent"><img src={b.vraag.plaatje} alt="" /></div>}
  </>
)

// The photo with a question comes from this computer, like the videos. One that
// is not here leaves a slide without a photo.
function useBeeld({ vraag, fase }) {
  const naam = (fase === 'goed' && vraag?.beeldantwoord) || vraag?.beeld
  const foto = useBestand(naam)
  return (foto?.goed && !foto.film && foto.url) || null
}
const Plaatje = ({ b }) => (b.beeld ? <img className="t-beeld" src={b.beeld} alt="" /> : null)

// Gives text the largest size that fits its box.
function usePassend(van, tot, deps) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !van) return
    let n = van
    const heel = (x) => x.scrollHeight <= x.clientHeight + 1 && x.scrollWidth <= x.clientWidth + 1
    // Options are boxes of their own, and a long word must fit in its box.
    const past = () => heel(el) && (!el.matches('.t-opties') || [...el.children].every(heel))
    el.style.fontSize = `${n}px`
    // The faces of who chose it hang over the edge.
    el.classList.add('meet')
    while (n > tot && !past()) {
      n -= 2
      el.style.fontSize = `${n}px`
    }
    el.classList.remove('meet')
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
  return ref
}

/* ---------- opening ---------- */
function Omslag({ b }) {
  const { stijl } = useContext(Thema)
  const alle = b.quiz.spelleider ? [b.quiz.spelleider, ...b.spelers] : b.spelers
  const stap = Math.min(300, 1656 / Math.max(1, alle.length - 1))
  // More than nine stand a little smaller, so everyone stays in sight.
  const maat = alle.length > 9 ? 370 : 480
  const plek = (i) => 960 + (i - (alle.length - 1) / 2) * stap
  return (
    <>
      <Decor />
      <QuizTitel b={b} className="groot" maat={stijl.raket ? 200 : stijl.toren ? 210 : 170} />
      <p className="onder">{b.quiz.ondertitel || stijl.editie}</p>
      {alle.map((id, i) => (
        <div key={id} className="lid" style={{ left: plek(i) - maat / 2, width: maat, height: maat, top: (i % 2 ? 512 : 604) + (480 - maat) * (i % 2 ? 0 : 0.8), zIndex: i % 2 ? 1 : 2, '--i': i }}>
          <Figuur id={id} maat={maat} />
        </div>
      ))}
      {!stijl.kaal && <div className="vloer" />}
      {alle.map((id, i) => (
        <div key={id} className="lidnaam" style={{ left: plek(i), '--i': i }}>
          <Naam id={id} breed={Math.min(stap - 6, 200)} hoog={116} />
        </div>
      ))}
    </>
  )
}

function Join({ b, joinUrl }) {
  const { stijl } = useContext(Thema)
  return (
    <>
      <Decor />
      <div className="laag t-scherm" />
      <QuizTitel b={b} className="t-groot" maat={150} />
      <div className="t-qr">
        <img src={qrSvg(joinUrl)} alt="QR-code om mee te doen" />
        <p>{b.data.quiz.nu?.teams ? 'Scan en kies je team' : stijl.kaal ? 'Scan en kies je naam' : 'Scan en kies je icoon'}</p>
      </div>
      <div className={`t-boom ${b.spelers.length > 10 ? 'vol heel' : b.spelers.length > 8 ? 'vol' : ''}`}>
        {b.spelers.map((id) => (
          <div key={id} className={`t-gast ${b.binnen(id) ? 'er' : ''}`}>
            <i className="t-leeg" />
            <div className="t-in">
              <Kop id={id} maat={190} />
              <Naam id={id} breed={230} hoog={92} />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

// Without icons: only the names, over the whole slide.
function naamplek(i, n) {
  const rij = n > 9 ? 4 : n < 5 ? 2 : 3
  const rijen = Math.ceil(n / rij)
  const r = Math.floor(i / rij)
  const inRij = Math.min(rij, n - r * rij)
  return { x: 960 + ((i % rij) - (inRij - 1) / 2) * (1740 / rij), y: 540 + (r - (rijen - 1) / 2) * Math.min(300, 960 / rijen) }
}
const Namen = ({ wie }) =>
  wie.map((id, i) => (
    <div key={id} className="k-naam" style={{ left: naamplek(i, wie.length).x, top: naamplek(i, wie.length).y, '--i': i }}>
      <Naam id={id} breed={wie.length > 9 ? 390 : 500} hoog={wie.length > 6 ? 200 : 260} />
    </div>
  ))

function Spelers({ b, vuur }) {
  const { stijl } = useContext(Thema)
  const alle = b.quiz.spelleider ? [b.quiz.spelleider, ...b.spelers] : b.spelers
  // Three in a row, four when there are more than nine, two when there are few.
  const n = alle.length
  const rij = n > 9 ? 4 : n < 5 && b.quiz.spelers ? 2 : 3
  const maat = n > 9 ? 0.75 : 1
  const links = (1920 - rij * 610 * maat) / 2 + 15
  const boven = b.quiz.spelers ? (1080 - Math.ceil(n / rij) * 340 * maat) / 2 : 24
  const plek = stijl.kaal ? (i) => naamplek(i, n) : (i) => ({ x: links + (i % rij) * 610 * maat, y: boven + Math.floor(i / rij) * 340 * maat })
  useEffect(() => {
    if (rustig) return
    const klokken = alle.map((id, i) =>
      setTimeout(() => vuur.current?.knal(plek(i).x + (stijl.kaal ? 0 : 150 * maat), plek(i).y + (stijl.kaal ? 0 : 126 * maat), lichtVan(id), 70, 4), 900 + i * 420)
    )
    return () => klokken.forEach(clearTimeout)
    // Once, when the slide opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (stijl.kaal) {
    return (
      <>
        <Decor ver />
        <Namen wie={alle} />
      </>
    )
  }
  return (
    <>
      <Decor ver />
      {alle.map((id, i) => (
        <div key={id} className="kaart" style={{ left: plek(i).x / maat, top: plek(i).y / maat, zoom: maat === 1 ? undefined : maat, '--i': i }}>
          <Figuur id={id} maat={300} />
          <Naam id={id} breed={350} hoog={190} />
        </div>
      ))}
    </>
  )
}

function Ronde({ b }) {
  const { stijl } = useContext(Thema)
  return (
    <>
      <Decor naam={b.ronde.decor} />
      <div className="laag links" />
      {!stijl.kaal && (
        <div className="rek">
          <Plaat naam={[b.ronde.prop, SOORT[b.ronde.soort]?.prop].find((p) => stijl.quiz[p]) || stijl.prop} />
        </div>
      )}
      <div className="rt">
        <p className="nr">Ronde {b.ronde.nummer}</p>
        <Titel className={`ronde ${b.ronde.naam.length > 20 ? 'lang' : ''}`}>{b.ronde.naam}</Titel>
        <p className="uitleg">{b.ronde.uitleg}</p>
        <p className="t-regel">{b.ronde.regel}</p>
        {b.regels.length > 0 && <ul className="t-afspraak">{b.regels.map((r, i) => <li key={r.k} style={{ '--i': i }}>{r.lang}</li>)}</ul>}
      </div>
    </>
  )
}

/* ---------- question ---------- */
// Everyone in a row: who is in on the waiting slide, points after the reveal.
// Momentum: a flame with the number of questions in a row.
function Reeks({ b, id }) {
  const reeks = b.reeks(id)
  if (!reeks) return null
  return (
    <i className={`t-reeks ${reeks.top ? 'top' : ''}`}>
      <svg viewBox="0 0 40 48" aria-hidden="true"><path fill="#ff6a13" d="M21 1c2 9 15 14 15 29a16 16 0 0 1-32 0c0-8 5-11 7-18 3 2 4 5 4 8 5-5 7-11 6-19z" /><path fill="#ffd34d" d="M21 20c1 6 8 8 8 16a9 9 0 0 1-18 0c0-5 3-6 4-10 2 1 3 3 3 5 2-3 4-6 3-11z" /></svg>
      {reeks.n}
    </i>
  )
}

function Rij({ b }) {
  const goed = b.fase === 'goed'
  return (
    <div className="t-rij" style={{ '--n': b.spelers.length }}>
      {b.spelers.map((id) => {
        const er = b.heeft(id)
        const n = b.onthuld ? b.oordeel(id) : null
        return (
          <div key={id} className={`t-plek ${goed || (id === b.vraag.van && b.st.s === 'vraag') ? '' : er ? 'klaar' : 'wacht'} ${n != null ? 'telt' : ''} ${n > 0 ? '' : 'nul'}`}>
            <div className="t-wie">
              <Kop id={id} maat={Math.min(goed ? 130 : 150, 1500 / b.spelers.length)} />
              <Naam id={id} breed={Math.min(206, 1700 / b.spelers.length)} hoog={84} />
            </div>
            <b className="t-plus">{n != null && teken(n)}</b>
            <Reeks b={b} id={id} />
            {n != null && (b.bonus(id) > 0 || b.straf(id) < 0) && <i className="t-snel">{[b.bonus(id) > 0 && `${b.rekent.zeker ? 'Eerste' : 'Snelste'} ${teken(b.bonus(id))}`, b.straf(id) < 0 && `Terug ${teken(b.straf(id))}`].filter(Boolean).join(', ')}</i>}
          </div>
        )
      })}
    </div>
  )
}

// Who chose this, small, under or next to an answer that is on the slide.
function Koos({ b, wie, wacht = 0 }) {
  const ids = b.fase === 'goed' && b.regie.namen ? b.spelers.filter(wie) : []
  if (!ids.length) return null
  return <em className={`t-koos ${ids.length > 5 ? 'veel' : ''}`} style={{ '--w': `${wacht}ms` }}>{ids.map((id, i) => <i key={id} style={{ '--i': i }}><Mini id={id} /></i>)}</em>
}
const kiest = (b, x) => (id) => [lees(b.vraag.soort, b.antwoord(id)) || []].flat().join(',').split(',').includes(x)

function Cadeau({ id, papier, x, y, maat, open, wacht = 0, vuur }) {
  const { stijl } = useContext(Thema)
  const schud = useNa(open, wacht)
  const uit = useNa(open, wacht + 620)
  const eerder = useRef(uit)
  useEffect(() => {
    if (uit && !eerder.current && !rustig) {
      vuur.current?.knal(x, y - maat * 0.525, '#F2C14E', 130, 5.5)
      vuur.current?.knal(x, y - maat * 0.525, lichtVan(id), 60, 4)
    }
    eerder.current = uit
  }, [uit, id, x, y, maat, vuur])
  if (stijl.kaal) {
    return (
      <div className={`k-kaart ver-${papier} ${uit ? 'uit' : ''}`} style={{ left: x - maat * 0.37, top: y - maat * 0.7, width: maat * 0.74, height: maat * 0.6, '--s': `${maat}px` }}>
        {uit ? <Naam id={id} breed={maat * 0.66} hoog={maat * 0.4} /> : <b>?</b>}
      </div>
    )
  }
  if (stijl.raket) {
    // A rocket that goes up, and then the person is there.
    return (
      <div className={`ver vuurpijl ver-${papier} ${uit ? 'uit' : schud ? 'schud' : ''}`} style={{ left: x - maat / 2, top: y - maat * 0.865, width: maat, height: maat, '--s': `${maat}px`, '--pk': lichtVan(id) }}>
        <i className="ring" />
        <img className="speler rijst" src={stijl.beeld[id]} alt="" style={{ width: maat * 0.74, height: maat * 0.74 }} />
        <img className="raket" src={stijl.raket} alt="" />
        <b className="vraagteken">?</b>
        <div className="bordje">
          <Naam id={id} breed={maat * 0.8} hoog={maat * 0.27} />
        </div>
      </div>
    )
  }
  if (stijl.toren) {
    // A card that opens like the door of an advent calendar.
    return (
      <div className={`ver s-luik ver-${papier} ${uit ? 'uit' : schud ? 'schud' : ''}`} style={{ left: x - maat * 0.4, top: y - maat * 0.8, width: maat * 0.8, height: maat * 0.8, '--s': `${maat}px`, '--pk': lichtVan(id) }}>
        <div className="s-kamer"><img src={stijl.beeld[id]} alt="" /></div>
        <b className="s-deur">?</b>
        <div className="s-bord"><Naam id={id} breed={maat * 0.8} hoog={maat * 0.26} /></div>
      </div>
    )
  }
  const deel = (soort) => stijl.quiz[`cadeau-${papier}-${soort}`]
  return (
    <div
      className={`ver ver-${papier} ${uit ? 'uit' : schud ? 'schud' : ''}`}
      style={{ left: x - maat / 2, top: y - maat * 0.865, width: maat, height: maat, '--s': `${maat}px` }}
    >
      <div className="stralen" />
      <img className="open" src={deel('open')} alt="" />
      <div className="raam">
        <img className="speler rijst" src={stijl.beeld[id]} alt="" style={{ width: maat * 0.7, height: maat * 0.7 }} />
      </div>
      <img className="open voor" src={deel('open')} alt="" />
      <img className="dicht" src={deel('dicht')} alt="" />
      <img className="deksel" src={deel('deksel')} alt="" />
      <b className="vraagteken">?</b>
      <div className="bordje">
        <Naam id={id} breed={maat * 0.6} hoog={maat * 0.25} />
      </div>
    </div>
  )
}

// A picture someone sent. While the chat is read, a tall one (a screenshot) does
// not fit in its bubble and stands large next to the chat (groot).
function ChatFoto({ naam, groot, stil, onMaat, className = '', style }) {
  const foto = useBestand(naam)
  const [vorm, setVorm] = useState(null)
  const staand = vorm && vorm < 1
  if (foto === null) return null
  if (!foto || !foto.goed || foto.film) return groot ? null : '📷'
  const weg = !vorm || (groot ? !staand : staand && stil)
  const meet = (e) => {
    setVorm(e.target.naturalWidth / e.target.naturalHeight)
    onMaat?.()
  }
  return <img className={`${className} ${weg ? 'weg' : vorm > 4 ? 'strook' : ''}`} style={style} src={foto.url} alt="" onLoad={meet} />
}

// ||Between lines|| is blurred until the whole answer is there. Another word is
// under the blur, so nobody can read it after all.
const Bericht = ({ tekst, open }) => tekst.split('||').map((deel, i) => (i % 2 ? <span key={i} className="wazig">{open ? deel : 'xoxox'}</span> : deel))

// With this many messages a chat takes the whole slide while it is read.
const LANG = 7

function Bel({ bericht, b, i, onMaat }) {
  const [wie, tekst, tijd, foto] = bericht
  const n = b.vraag.goed.indexOf(wie)
  const bekend = useNa(b.fase === 'goed' && b.regie.onth > n, n ? 1700 : 2400)
  return (
    <div className={`bel bel-${b.vraag.slots[n][0]} ${n % 2 ? 'b' : 'a'} ${bekend ? 'bekend' : ''} ${b.onthuld ? 'helder' : ''}`} style={{ '--i': i }}>
      <div className="wie">
        <Naam id={wie} breed={220} hoog={b.vraag.berichten.length > LANG ? 44 : 74} />
      </div>
      {foto && <ChatFoto naam={foto} stil={b.fase === 'lees'} onMaat={onMaat} />}
      <Bericht tekst={tekst} open={b.onthuld} />
      {tijd && <time>{tijd}</time>}
    </div>
  )
}

const CADEAUS = {
  1: { maat: 560, y: 750, x: [1440] },
  2: { maat: 430, y: 720, x: [1255, 1640] },
  3: { maat: 350, y: 690, x: [1190, 1462, 1734] },
  4: { maat: 278, y: 680, x: [1140, 1348, 1556, 1764] },
}
function VraagWie({ b, vuur }) {
  const [maten, setMaten] = useState(0)
  const chat = usePassend(46, 20, [b.vraag.key, maten])
  const plek = CADEAUS[b.vraag.goed.length]
  const aantal = b.vraag.berichten.length
  const lang = aantal > LANG
  const foto = b.vraag.berichten.filter((x) => x[3]).length > 2
  return (
    <>
      <div className={`chat t-chat ${lang ? 'lang' : ''} ${foto ? 'fotos' : ''}`} style={{ '--rijen': Math.ceil(aantal / 2) }} ref={chat}>
        {b.vraag.berichten.map((bericht, i) => (
          <Bel key={i} bericht={bericht} b={b} i={i} onMaat={() => setMaten((n) => n + 1)} />
        ))}
      </div>
      {b.fase === 'lees' &&
        b.vraag.berichten.map(([wie, , , foto], i) => foto && <ChatFoto key={i} naam={foto} groot className={`t-chatfoto rand-${b.vraag.slots[b.vraag.goed.indexOf(wie)][0]}`} style={{ '--i': i }} />)}
      {b.vraag.noot && b.onthuld && <p className="t-noot">{b.vraag.noot}</p>}
      {(b.fase !== 'lees' || !lang) && b.vraag.goed.map((id, i) => (
        <Cadeau key={id} id={id} papier={b.vraag.slots[i][0]} x={plek.x[i]} y={plek.y} maat={plek.maat} open={b.fase === 'goed' && b.regie.onth > i} wacht={i ? 0 : 700} vuur={vuur} />
      ))}
      {b.vraag.goed.map((id, i) => b.fase === 'goed' && b.regie.onth > i && (
        <div key={id} className="t-kooscadeau" style={{ left: plek.x[i], top: plek.y }}><Koos b={b} wie={(x) => lees('wie', b.antwoord(x))?.[i] === id} wacht={i ? 1100 : 1800} /></div>
      ))}
    </>
  )
}

function VraagMeer({ b }) {
  const { stijl } = useContext(Thema)
  const { lied, artiest, goed, plek, hoes } = b.vraag
  const [mis, setMis] = useState(null)
  const titel = usePassend(130, 60, [lied])
  return (
    <>
      <h1 className="titel t-lied" ref={titel}>{lied}</h1>
      <p className="t-artiest">{artiest}</p>
      {!b.beeld && (hoes && mis !== hoes ? <img className="t-hoes" src={hoes} alt="" onError={() => setMis(hoes)} /> : !stijl.kaal && <Plaat naam={stijl.plaat} className="t-plaat" />)}
      <div className={`t-had ${goed.length > 4 ? 'veel' : ''}`}>
        {goed.map((id, i) => (
          <div key={id} style={{ '--i': i }}>
            <Kop id={id} maat={goed.length > 4 ? 140 : 160} />
            <Naam id={id} breed={goed.length > 4 ? 150 : 220} hoog={goed.length > 4 ? 70 : 80} />
            {plek?.[id] && <b className="nr">#{plek[id]}</b>}
            {isDubbel(b.vraag, id) && <i className="t-dubbel">Dubbel</i>}
            <Koos b={b} wie={kiest(b, id)} wacht={900 + i * 900} />
          </div>
        ))}
      </div>
    </>
  )
}

function VraagKeuze({ b }) {
  const { stijl } = useContext(Thema)
  const { wie, top } = b.vraag
  return (
    <>
      {wie && top ? (
        <>
          <div className="t-basic">
            <Figuur id={wie} maat={430} />
            <Naam id={wie} breed={330} hoog={130} />
          </div>
          <ol className="t-top">
            {top.map(([naam, n], i) => (
              <li key={naam} style={{ '--i': i }}>
                <span>{naam}</span>
                <b>{n}</b>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <Vraagtekst b={b} />
      )}
      <Opties b={b} breed={!(wie && top)} />
    </>
  )
}

// The options in equal boxes: two next to each other, or three with an odd number.
function Opties({ b, breed }) {
  const { opties } = b.vraag
  const goed = b.fase === 'goed' ? goedeLetters(b.vraag) : []
  const lijst = usePassend(66, 26, [b.vraag.key])
  return (
    <div className={`t-opties ${breed ? 't-breed' : ''} t-${opties.length} ${opties.length === 3 || opties.length > 4 ? 't-veel' : ''}`} ref={lijst}>
      {opties.map((o, i) => (
        <div key={i} className={goed.includes(letter(i)) ? 'goed' : ''}>
          <b>{letter(i)}</b>
          <span>{o}</span>
          <Koos b={b} wie={kiest(b, letter(i))} wacht={500} />
        </div>
      ))}
    </div>
  )
}

// Pictures that point at one word: they open one by one while the question is read.
function Hints({ b, klein }) {
  const { stijl } = useContext(Thema)
  const { hints, hintnamen } = b.vraag
  const open = hintsOpen(b)
  return (
    <div className={`t-hints ${klein ? 'klein' : ''}`} style={{ '--n': hints.length }}>
      {hints.map((h, i) => (
        <figure key={i} className={i < open ? 'open' : ''}>
          <b className="nr">{i + 1}</b>
          <div>{i < open ? <Hint naam={h} /> : stijl.quiz.vraag && !stijl.kaal ? <img className="dichte" src={stijl.quiz.vraag} alt="" /> : <span className="dichte">?</span>}</div>
          {b.fase === 'goed' && hintnamen && <figcaption>{hintnamen[i]}</figcaption>}
        </figure>
      ))}
    </div>
  )
}

// Next to a picture there is less room, so there the text finds its own size.
function Vraagtekst({ b }) {
  const ref = usePassend(b.vraag.hints ? 76 : b.beeld ? 88 : b.vraag.opties ? 92 : b.vraag.balken ? 76 : 0, 34, [b.vraag.key, b.fase, b.beeld])
  return <h2 className="t-vraag" ref={ref}>
      {b.vraag.vraag}
      {b.vraag.uitleg && b.fase !== 'goed' && <small>{b.vraag.uitleg}</small>}
    </h2>
}

// The places open from last to first.
function VraagRang({ b, vuur }) {
  const { volgorde, waarden, balken, woorden, ongeveer } = b.vraag
  const vanaf = volgorde.length - (b.fase === 'goed' ? b.regie.onth : 0)
  const winnaar = vanaf <= 0
  useEffect(() => {
    if (winnaar && !rustig) vuur.current?.knal(170, 330, '#F2C14E', 180, 7)
  }, [winnaar, vuur])
  const getal = (i) => waarden && <span>{ongeveer ? 'ongeveer ' : ''}{typeof waarden[i] === 'number' ? waarden[i].toLocaleString('nl-NL') : waarden[i]}</span>
  if (balken) {
    // Everything to place stands next to the bars, in an order that says nothing.
    return (
      <>
        <Vraagtekst b={b} />
        <ol className="t-balken">
          {volgorde.map((x, i) => (
            <li key={x} className={i >= vanaf ? 'op' : ''} style={{ '--lang': balken[i], '--i': i }}>
              <b className="nr">{i + 1}</b>
              <i />
              {i >= vanaf && (
                <strong>
                  {woorden ? <em>{x}</em> : <><Mini id={x} bij /><Naam id={x} breed={170} hoog={56} /></>}
                  {getal(i)}
                  <Koos b={b} wie={(id) => lees('rang', b.antwoord(id))?.[i] === b.vraag.goed[i]} wacht={300} />
                </strong>
              )}
            </li>
          ))}
        </ol>
        {b.fase !== 'goed' && (
          <div className={`t-los ${woorden && woorden.every((x) => /^\p{Extended_Pictographic}/u.test(x)) ? 'emoji' : ''}`}>
            {woorden ? woorden.map((x) => <span key={x}>{x}</span>) : kandidaten(b.vraag).map((id) => <span key={id}><Mini id={id} bij /><Naam id={id} breed={190} hoog={60} /></span>)}
          </div>
        )}
      </>
    )
  }
  return (
    <>
      <Vraagtekst b={b} />
      <div className="t-trap">
        {volgorde.map((id, i) => (
          <div key={id} className={`t-tree ${i >= vanaf ? 'op' : ''}`} style={{ left: (9 - volgorde.length) * 100 + i * 200, top: i * 17 }}>
            <b className="nr">{i + 1}</b>
            {i >= vanaf && (
              <div className="t-op">
                <Kop id={id} maat={132} />
                <Naam id={id} breed={190} hoog={72} />
                {getal(i)}
                <Koos b={b} wie={(x) => lees('rang', b.antwoord(x))?.[i] === b.vraag.goed[i]} wacht={300} />
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
}

// A question about one player: their exercise, or their drawing.
function VraagVan({ b }) {
  const { stijl } = useContext(Thema)
  const { van, vraag, goed, opdracht } = b.vraag
  const antwoord = usePassend(58, 30, [goed, b.fase])
  return (
    <div className="t-opd">
      {opdracht ? (
        <div className="t-dader">
          <Figuur id={van} maat={500} />
          <Naam id={van} breed={430} hoog={160} />
        </div>
      ) : (
        <div className="t-schets">
          <Tekening lijnen={lees('teken', b.tekening)} />
          <Naam id={van} breed={340} hoog={120} />
        </div>
      )}
      <div className="t-opt">
        <h2>{vraag}</h2>
        {opdracht && b.fase === 'lees' && (
          <p className="t-kiest">{!b.betKlaar ? `${naamVan(van)} kiest welke opdracht het was` : b.bet === 'geen' ? 'Niets gedaan. Geen punten!' : 'De keuze staat vast'}</p>
        )}
        {b.fase === 'goed' && <p className="t-brief2" ref={antwoord}>{goed}</p>}
      </div>
    </div>
  )
}

function Uitslag({ b, vuur }) {
  const toon = b.fase === 'goed'
  const m = toon && b.vraag.soort === 'wijs' ? b.meeste() : null
  const top =
    toon && b.vraag.soort === 'teken'
      ? b.winnaar || b.spelers.filter((id) => b.antwoord(id)).sort((x, y) => b.stemmen(y) - b.stemmen(x))[0]
      : null
  const knal = Boolean(m?.m || top)
  useEffect(() => {
    if (!knal || rustig) return
    const t = setTimeout(() => vuur.current?.knal(m ? 960 : 700, 400, '#F2C14E', 200, 7), 700)
    return () => clearTimeout(t)
    // Again when another winner is chosen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [knal, top])
  if (b.vraag.soort === 'tekst') return <TekstGoed goed={b.vraag.goed} toon={toon} />
  if (m) {
    return (
      <div className="t-uitslag">
        {m.wie.slice(0, 3).map((id) => (
          <div key={id}>
            <Kop id={id} maat={220} />
            <Naam id={id} breed={340} hoog={130} />
            <b className="nr">{zoveelStemmen(m.m)}</b>
            <Koos b={b} wie={(x) => b.antwoord(x) === id} wacht={700} />
          </div>
        ))}
      </div>
    )
  }
  if (top) {
    return (
      <div className="t-winst" key={top}>
        <Tekening lijnen={lees('teken', b.antwoord(top))} />
        <div>
          <Kop id={top} maat={200} />
          <Naam id={top} breed={420} hoog={150} />
          <b className="nr">{b.winnaar === top ? 'Winnaar' : zoveelStemmen(b.stemmen(top))}</b>
        </div>
      </div>
    )
  }
  return null
}
function TekstGoed({ goed, toon }) {
  const ref = usePassend(140, 50, [goed])
  // Not in the page before the reveal, so nobody finds it.
  return <div className="t-goed titel" ref={ref}>{toon && goed}</div>
}

function Vraag({ b, vuur, stil, rust }) {
  const soort = b.vraag.media ? 'media' : b.vraag.hints ? 'hints' : b.vraag.soort
  const donker = soort === 'wie' || soort === 'meer'
  return (
    <>
      <Decor naam={b.ronde.decor} />
      <div className={`laag ${donker ? 'links' : 't-scherm'}`} />
      <Kopje b={b} />
      {soort === 'meer' && <div className="aantal t-aantal">{b.vraag.goed.length}</div>}
      <div className={`t-main v-${soort}`}>
        <Plaatje b={b} />
        {soort === 'media' && <VraagMedia b={b} stil={stil} rust={rust} koos={(x) => <Koos b={b} wie={kiest(b, x)} wacht={700} />} />}
        {soort === 'wie' && <VraagWie b={b} vuur={vuur} />}
        {soort === 'meer' && <VraagMeer b={b} />}
        {soort === 'keuze' && <VraagKeuze b={b} />}
        {soort === 'rang' && <VraagRang b={b} vuur={vuur} />}
        {b.vraag.van && <VraagVan b={b} />}
        {soort === 'lijst' && <Vraagtekst b={b} />}
        {soort !== 'lijst' && !donker && !b.vraag.van && soort !== 'keuze' && soort !== 'rang' && soort !== 'media' && (
          <>
            <Vraagtekst b={b} />
            {b.vraag.hints && <Hints b={b} />}
            <Uitslag b={b} vuur={vuur} />
          </>
        )}
      </div>
      <Rij b={b} />
      {b.fase === 'goed' && <Groot b={b} />}
    </>
  )
}

// The question again, small, on the waiting slide and above the answers.
// `kaal`: the options are already on the slide.
// `ruim`: it has the whole slide.
function Kort({ b, boven, kaal, ruim }) {
  const v = b.vraag
  const [maten, setMaten] = useState(0)
  const ref = usePassend(boven ? 36 : ruim ? 72 : 56, 14, [v.key, maten])
  let inhoud
  if (v.soort === 'wie') {
    inhoud = v.berichten.map(([wie, tekst, tijd, foto], i) => (
      <span key={i} className={`t-bel bel-${v.slots[v.goed.indexOf(wie)][0]}`}>{foto && <ChatFoto naam={foto} onMaat={() => setMaten((n) => n + 1)} />}<Bericht tekst={tekst} />{tijd && <time>{tijd}</time>}</span>
    ))
  } else if (v.soort === 'meer' && !v.media) {
    inhoud = (
      <>
        <h2>{v.lied}, {v.artiest}</h2>
        <p>{v.goed.length === 1 ? 'Eén iemand had dit nummer' : `${v.goed.length} mensen hadden dit nummer`}</p>
      </>
    )
  } else {
    inhoud = (
      <>
        <h2>{v.vraag}</h2>
        {v.uitleg && <p>{v.uitleg}</p>}
        {v.woorden && !kaal && (
          <p className="t-kk">
            {v.woorden.map((woord) => (
              <span key={woord}>{woord}</span>
            ))}
          </p>
        )}
        {v.opties && !kaal && !(v.media?.length > 1) && (
          <p className="t-kk t-vakken">
            {v.opties.map((o, i) => (
              <span key={i}><b>{letter(i)}</b><span>{o}</span></span>
            ))}
          </p>
        )}
      </>
    )
  }
  return <div className={`t-kort ${boven ? 't-boven' : ''} ${ruim ? 't-ruim' : ''}`} ref={ref}>{inhoud}</div>
}

function Wacht({ b, stil, rust }) {
  // The options stay in the boxes of the question itself.
  if (b.vraag.opties && !b.vraag.media && !b.vraag.top && !b.vraag.hints && !b.vraag.van) {
    return (
      <>
        <Decor naam={b.ronde.decor} ver />
        <Kopje b={b} />
        <div className="t-main v-keuze">
          <Plaatje b={b} />
          <Vraagtekst b={b} />
          <Opties b={b} breed />
        </div>
        <Rij b={b} />
      </>
    )
  }
  return (
    <>
      <Decor naam={b.ronde.decor} ver />
      <Kopje b={b} />
      <Kort b={b} ruim={!(b.vraag.tekening || b.vraag.media || b.beeld || b.vraag.hints)} />
      {b.vraag.tekening && (
        <div className="t-schets">
          <Tekening lijnen={lees('teken', b.tekening)} />
        </div>
      )}
      {b.vraag.media && <Media b={b} stil={stil} rust={rust} />}
      <Plaatje b={b} />
      {b.vraag.hints && <Hints b={b} klein />}
      <Rij b={b} />
    </>
  )
}

// The countdown to the end of answering or voting.
function Klok({ b }) {
  const over = useKlok(b.telt ? b.regie.aftelTot : null, b.data.verschil)
  return <div className={`t-klok ${over ? 'aan' : ''}`}>{over || ''}</div>
}

function Stempel({ b, id }) {
  const n = b.oordeel(id)
  if (n == null) return null
  return (
    <i className={`t-stempel ${n > 0 ? '' : 'mis'}`}>
      {n <= 0 ? 'Fout' : n >= b.maxPunten(id) ? 'Goed!' : 'Bijna!'}
      <b>{teken(n)}</b>
    </i>
  )
}

function Zin({ b, v, groot }) {
  const ref = usePassend(groot ? 150 : 50, groot ? 50 : 22, [v, groot])
  return (
    <div className={groot ? 't-doek k-tekst' : 't-inh k-zin'} ref={ref}>
      <Antwoord vraag={b.vraag} v={v} />
    </div>
  )
}
const Inhoud = ({ b, v, groot }) =>
  b.vraag.soort === 'tekst' ? (
    <Zin b={b} v={v} groot={groot} />
  ) : (
    <div className={groot ? `t-doek k-${b.vraag.soort}` : 't-inh'}>
      <Antwoord vraag={b.vraag} v={v} />
    </div>
  )

/* ---------- everyone's answers, by kind of question ---------- */
// A person who answered, with the points once they are given.
function Wie({ b, id, i }) {
  const { stijl } = useContext(Thema)
  const n = b.oordeel(id)
  return (
    <span className="a-wie" style={{ '--i': i }}>
      <Mini id={id} bij />
      <Naam id={id} breed={stijl.kaal ? Math.min(180, 1500 / b.spelers.length) : 130} hoog={stijl.kaal ? 70 : 42} />
      {n != null && <b className={n > 0 ? '' : 'mis'}>{teken(n)}</b>}
    </span>
  )
}
// Who has nothing on the TV: no answer, or one the director did not show yet.
function Rest({ b }) {
  const niets = b.spelers.filter((id) => !b.antwoord(id) && id !== b.vraag.van)
  const dicht = b.spelers.filter((id) => b.antwoord(id) && !b.tv[id])
  if (!niets.length && !dicht.length) return null
  return (
    <p className="a-rest">
      {dicht.length > 0 && <span>Nog geheim {dicht.map((id) => <Mini key={id} id={id} />)}</span>}
      {niets.length > 0 && <span>Geen antwoord {niets.map((id) => <Mini key={id} id={id} />)}</span>}
    </p>
  )
}

// Multiple choice: everyone stands next to what they picked.
function PerOptie({ b, wat }) {
  const { opties } = b.vraag
  return (
    <ul className="a-opties">
      {opties.map((o, i) => (
        <li key={i}>
          <b>{letter(i)}</b>
          <span className="a-tekst">{o}</span>
          <span className="a-rij">{b.spelers.filter((id) => wat(id)?.split(',').includes(letter(i))).map((id, n) => <Wie key={id} b={b} id={id} i={n} />)}</span>
        </li>
      ))}
    </ul>
  )
}

// Pick people: under each person stands who picked them.
function PerPersoon({ b, wat }) {
  const kan = SPELERS.map((s) => s.id)
  return (
    <ul className="a-personen">
      {kan.map((op) => {
        const door = b.spelers.filter((id) => [wat(id)].flat().includes(op))
        return (
          <li key={op} className={door.length ? '' : 'niemand'}>
            <Kop id={op} maat={Math.min(130, 1360 / kan.length)} />
            <Naam id={op} breed={Math.min(176, 1700 / kan.length)} hoog={60} />
            <span className={door.length > 4 ? 'veel' : ''}>{door.map((id, n) => <Wie key={id} b={b} id={id} i={n} />)}</span>
          </li>
        )
      })}
    </ul>
  )
}

// Who is who, and rankings: a column for every player.
function PerSpeler({ b, wat }) {
  const { stijl } = useContext(Thema)
  const { soort, slots, goed, woorden } = b.vraag
  const rijen = soort === 'wie' ? slots.map((s) => s[0]) : goed.map((_, i) => i + 1)
  return (
    <div className={`a-tabel a-${woorden ? 'woorden' : 'koppen'}`} style={{ '--n': b.spelers.length, '--r': rijen.length }}>
      <i />
      {b.spelers.map((id, i) => <Wie key={id} b={b} id={id} i={i} />)}
      {rijen.map((rij, r) => (
        <Fragment key={rij}>
          <span className="a-nr">{soort === 'wie' ? (stijl.kaal ? <b className={`k-kleur ver-${rij}`}>{KLEURNAAM[rij]}</b> : stijl.toren ? <b className={`s-tegel ver-${rij}`}>?</b> : stijl.raket ? <img className={`ver-${rij} t-pijl`} src={stijl.raket} alt="" /> : <Plaat naam={`cadeau-${rij}-dicht`} />) : <b>{rij}</b>}</span>
          {b.spelers.map((id, i) => {
            const x = wat(id)?.[r]
            return (
              <span key={id} className={`a-cel ${x ? '' : 'leeg'}`} style={{ '--i': i }}>
                {x && (woorden ? woorden[LETTERS.indexOf(x)] : <Mini id={x} />)}
              </span>
            )
          })}
        </Fragment>
      ))}
    </div>
  )
}
const PER = { keuze: PerOptie, meer: PerPersoon, wijs: PerPersoon, wie: PerSpeler, rang: PerSpeler }

// One answer over the whole slide.
function Groot({ b }) {
  const { namen, groot } = b.regie
  const v = groot && b.antwoord(groot)
  if (!v) return null
  return (
    <div className="t-groot-antw aan vers" key={groot}>
      <h2>{b.vraag.vraag}</h2>
      <Inhoud b={b} v={v} groot />
      <Stempel b={b} id={groot} />
      <div className="t-van">
        {namen ? (
          <>
            <Kop id={groot} maat={150} />
            <Naam id={groot} breed={420} hoog={150} />
          </>
        ) : (
          b.vraag.soort === 'teken' && <b className="nr">{letter(b.volgorde.indexOf(groot))}</b>
        )}
      </div>
    </div>
  )
}

function Antwoorden({ b }) {
  const { stijl } = useContext(Thema)
  const { namen } = b.regie
  const tekenen = b.vraag.soort === 'teken'
  const nummer = (id) => tekenen && <b className="nr">{letter(b.volgorde.indexOf(id))}</b>
  // Without names, and for what people typed or drew, everyone has a card.
  const Per = namen && PER[b.vraag.soort]
  const wat = (id) => b.tv[id] && lees(b.vraag.soort, b.antwoord(id))
  return (
    <>
      <Decor naam={b.ronde.decor} ver />
      <Kopje b={b} />
      <Kort b={b} boven kaal={Boolean(Per)} />
      {Per ? (
        <>
          <Per b={b} wat={wat} />
          <Rest b={b} />
        </>
      ) : (
      <div className={`t-muur k-${b.vraag.soort} ${b.spelers.length > 10 ? 'vol' : ''}`} style={{ '--n': Math.max(1, Math.ceil(b.spelers.length / 2)) }}>
        {(namen ? b.spelers : b.volgorde).map((id, i) => {
          const v = b.antwoord(id)
          const zie = v && b.tv[id]
          return (
            <div key={id} className={`t-vak ${zie ? 'zie' : ''}`} style={{ '--i': i }}>
              {!v ? (
                <div className="t-niets">{id !== b.vraag.van ? 'Geen antwoord' : b.vraag.opdracht ? 'Eigen opdracht' : 'Eigen tekening'}</div>
              ) : zie ? (
                <>
                  <Inhoud b={b} v={v} />
                  {!tekenen && <Stempel b={b} id={id} />}
                </>
              ) : stijl.kaal ? (
                <b className="k-dicht">?</b>
              ) : (
                <Plaat naam={stijl.raket || stijl.toren ? 'vraag' : `cadeau-${i % 2 ? 'groen' : 'rood'}-dicht`} className="t-pakje" />
              )}
              <div className="t-van">
                {namen && <Kop id={id} maat={84} />}
                {namen && <Naam id={id} breed={b.spelers.length > 10 ? 150 : 230} hoog={74} />}
                {v && nummer(id)}
              </div>
            </div>
          )
        })}
      </div>
      )}
      <Groot b={b} />
    </>
  )
}

/* ---------- a list, one answer each ---------- */
// `wie`: who had it. `gevonden`: who had it, while it is still a secret what it is.
function Regel({ x, n, wie: allen, toon, plek, vuur, gevonden, toonWie }) {
  const wie = allen[0]
  const open = Boolean(wie)
  const eerder = useRef(open)
  const vak = useRef(null)
  useEffect(() => {
    if (open && !eerder.current && !rustig) vuur.current?.knal(vak.current.offsetLeft + vak.current.offsetWidth / 2, vak.current.offsetTop + vak.current.offsetHeight / 2 + 250, lichtVan(wie), 80, 5)
    eerder.current = open
  }, [open, wie, vuur])
  const ref = usePassend(plek.letter, 18, [x.naam, x.hint, open || toon])
  return (
    <div className={`t-regel2 ${open ? 'open' : toon ? 'gemist' : gevonden ? 'gevonden' : ''}`} style={{ gridArea: `${plek.rij} / ${plek.kolom}`, '--i': n }} ref={vak}>
      <b className="nr">{n + 1}</b>
      <div className="t-rtekst" ref={ref}>
        {open || toon ? <b>{x.naam}</b> : gevonden ? <b className="t-geraden">Geraden</b> : <i className="t-streep" />}
        {x.hint && <span>{x.hint}</span>}
      </div>
      {(open || toon) && x.getal && <em>{x.getal}</em>}
      {toonWie && (open ? allen : gevonden || []).map((id) => <Mini key={id} id={id} />)}
    </div>
  )
}

function Lijst({ b, vuur }) {
  const { lijst, vraag } = b
  const { regels } = vraag
  const hoog = Math.ceil(regels.length / 2)
  const h2 = usePassend(60, 34, [vraag.key])
  // Typed by everyone: until it is closed, others could copy what they see. A
  // claimed one is of no use to them any more.
  const opTv = (n) => {
    if (!lijst.typ) return { wie: lijst.open[n] && lijst.open[n] !== NIEMAND ? [lijst.open[n]] : [], toon: lijst.toon || lijst.open[n] === NIEMAND }
    const wie = lijst.wie(n)
    return lijst.toon || lijst.claim || b.inst.lijstLive === 'naam' ? { wie, toon: lijst.toon } : { wie: [], gevonden: wie.length ? wie : null }
  }
  const binnen = (id) => lijst.van?.[id]?.length || 0
  return (
    <>
      <Decor naam={b.ronde.decor} ver />
      <Kopje b={b} />
      <div className="t-lvraag" ref={h2}><h2>{vraag.vraag}</h2></div>
      {vraag.noot && <p className="t-noot">{vraag.noot}</p>}
      <div className="t-lijst2" style={{ '--r': hoog }}>
        {regels.map((x, n) => (
          <Regel key={n} x={x} n={n} {...opTv(n)} toonWie={lijst.toonWie} vuur={vuur} plek={{ rij: (n % hoog) + 1, kolom: n < hoog ? 1 : 2, letter: hoog > 8 ? 30 : 34 }} />
        ))}
      </div>
      <div className="t-rij" style={{ '--n': b.spelers.length }}>
        {b.spelers.map((id) => {
          const uit = lijst.uit.includes(id)
          const n = b.vb ? null : lijst.klaar ? lijst.punten(id) : lijst.typ ? null : lijst.genoemd(id) || null
          return (
            <div key={id} className={`t-plek ${uit && !lijst.klaar && !(lijst.typ && lijst.dicht) ? 'af' : ''} ${!lijst.typ && (id === lijst.beurt || (lijst.af && !lijst.klaar && !uit)) ? 'beurt' : ''} ${lijst.typ && !lijst.max && !lijst.klaar && !binnen(id) ? 'wacht' : ''} ${n != null ? 'telt' : ''} ${n > 0 ? '' : 'nul'}`}>
              <div className="t-wie">
                <Kop id={id} maat={108} />
                <Naam id={id} breed={Math.min(190, 1700 / b.spelers.length)} hoog={66} />
              </div>
              <b className="t-plus">{n != null && teken(n)}</b>
              <Reeks b={b} id={id} />
              {lijst.typ && !lijst.klaar && (lijst.max ? <i className="t-levens" aria-label={`Nog ${lijst.levens[id]} levens`}>{Array.from({ length: lijst.max }, (_, i) => <b key={i} className={i < lijst.levens[id] ? '' : 'op'}>♥</b>)}</i> : <i className="t-snel">{binnen(id)}</i>)}
            </div>
          )
        })}
      </div>
    </>
  )
}

/* ---------- between the questions ---------- */
const Inzet = ({ b }) => (
  <>
    <Decor />
    <div className="laag t-scherm" />
    <Titel className="t-groot">Zet je punten in</Titel>
    <p className="t-onder">Goed is je inzet erbij. Fout is je inzet eraf.</p>
    <Rij b={b} />
  </>
)

function Getal({ van, naar }) {
  const [n, setN] = useState(van)
  const nu = useRef(van)
  useEffect(() => {
    const begin = nu.current
    if (begin === naar) return
    if (rustig) {
      nu.current = naar
      setN(naar)
      return
    }
    const t0 = performance.now()
    let frame
    const tel = (t) => {
      const f = Math.min(1, Math.max(0, (t - t0) / 1400))
      nu.current = f < 1 ? Math.round(begin + (naar - begin) * (1 - (1 - f) ** 3)) : naar
      setN(nu.current)
      if (f < 1) frame = requestAnimationFrame(tel)
    }
    frame = requestAnimationFrame(tel)
    return () => cancelAnimationFrame(frame)
  }, [naar])
  return getal(n)
}

// Opens with the score of the previous time, then the baubles move.
function Stand({ b }) {
  const { stijl } = useContext(Thema)
  const oud = b.data.quiz.oud || {}
  const [begonnen, setBegonnen] = useState(rustig)
  useEffect(() => {
    if (begonnen) return
    const t = setTimeout(() => setBegonnen(true), 1700)
    return () => clearTimeout(t)
  }, [begonnen])
  const waarde = (id) => (begonnen ? b.score(id) : oud[id] || 0)
  const alle = b.spelers.map(waarde)
  const min = Math.min(...alle)
  const max = Math.max(...alle)
  const y = (n) => {
    const deel = max === min ? 0.5 : (n - min) / (max - min)
    return stijl.kaal ? 760 - deel * (stijl.raket || stijl.toren ? 440 : 340) : stijl.raket || stijl.toren ? stijl.hoogte(deel) : max === min ? 540 : 570 - deel * 400
  }

  const stap = Math.min(260, 1582 / Math.max(1, b.spelers.length - 1))
  return (
    <>
      <Decor />
      <div className="laag" />
      <Titel className="stand">
        {b.st.s === 'orde' ? b.ronde.naam : 'Tussenstand'}
      </Titel>
      {b.spelers.map((id, i) => (
        <div
          key={id}
          className="kolom t-kolom"
          style={{ left: 960 + (i - (b.spelers.length - 1) / 2) * stap, top: y(waarde(id)), '--i': i, '--pk': lichtVan(id) }}
        >
          {stijl.kaal ? (
            <>
              <i className="k-staaf" style={{ width: Math.min(150, stap - 24) }} />
              <b className="k-score"><Getal van={oud[id] || 0} naar={waarde(id)} /></b>
            </>
          ) : stijl.toren ? (
            <>
              <i className="s-toren" style={{ '--b': `${Math.min(150, stap - 22)}px` }} />
              <Kop id={id} maat={Math.min(158, stap - 14)} />
              <b className="s-score"><Getal van={oud[id] || 0} naar={waarde(id)} /></b>
            </>
          ) : stijl.raket ? (
            <>
              <i className="spoor" />
              <img className="raket" src={stijl.raket} alt="" />
              <Kop id={id} maat={Math.min(166, stap - 14)} />
              <b className="sc"><Getal van={oud[id] || 0} naar={waarde(id)} /></b>
            </>
          ) : (
            <>
              <i className="draad" />
              <Kop id={id} maat={Math.min(186, stap)} />
              <div className="bij">
                <Naam id={id} breed={Math.min(210, stap + 14)} hoog={94} />
                <b><Getal van={oud[id] || 0} naar={waarde(id)} /></b>
              </div>
            </>
          )}
        </div>
      ))}
      {(stijl.raket || stijl.toren || stijl.kaal) && b.spelers.map((id, i) => (
        <div key={id} className="grond" style={{ left: 960 + (i - (b.spelers.length - 1) / 2) * stap }}>
          <Naam id={id} breed={Math.min(200, stap - 8)} hoog={96} />
        </div>
      ))}
    </>
  )
}

/* ---------- the show ---------- */
// The score stays a surprise: the rules of the evening, but no numbers.
function StandDicht({ b }) {
  const { stijl } = useContext(Thema)
  return (
    <>
      <Decor />
      <div className="laag" />
      {b.st.s === 'orde' && <Titel className="t-groot">{b.ronde.naam}</Titel>}
      <div className="t-geheim">
        {!stijl.kaal && <Plaat naam={stijl.prop} />}
        <p>De stand blijft geheim tot het einde</p>
      </div>
      <div className="t-rij" style={{ '--n': b.spelers.length }}>
        {b.spelers.map((id) => (
          <div key={id} className="t-plek">
            <div className="t-wie">
              <Kop id={id} maat={Math.min(130, 1500 / b.spelers.length)} />
              <Naam id={id} breed={Math.min(206, 1700 / b.spelers.length)} hoog={84} />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

// An extra from the director, over whatever is on the slide.
function Grap({ b }) {
  const { grap } = b.data.quiz
  const over = grap ? grap.t + GRAPTIJD - Date.now() - b.data.verschil : 0
  const [, klaar] = useState(0)
  useEffect(() => {
    if (over <= 0) return
    const t = setTimeout(() => klaar((n) => n + 1), over)
    return () => clearTimeout(t)
    // Only for a new one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grap?.t])
  const wat = GRAPPEN[grap?.soort]
  if (over <= 0 || !wat) return null
  return (
    <div className={`t-grap g-${grap.soort}`} key={grap.t}>
      {Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i, '--x': `${(i * 137) % 100}%` }}>{wat.icoon}</i>)}
      <div>
        {grap.id ? <Kop id={grap.id} maat={300} /> : <b className="g-icoon">{wat.icoon}</b>}
        <div>
          <p>{wat.naam}</p>
          {grap.id && <Naam id={grap.id} breed={620} hoog={170} />}
          {grap.punten ? <b className={grap.punten > 0 ? '' : 'min'}>{teken(grap.punten)}</b> : null}
        </div>
      </div>
    </div>
  )
}

// One point more or less by hand, wherever the quiz is: the ball of that player
// comes by with it.
function Erbij({ b }) {
  const { regels, bekend } = b.data
  const som = {}
  for (const r of regels) if (r.id.startsWith('h_')) som[r.speler] = (som[r.speler] || 0) + r.punten
  const nu = JSON.stringify(som)
  const vorig = useRef(nu)
  const [bij, setBij] = useState([])
  useEffect(() => {
    if (vorig.current === nu) return
    const oud = JSON.parse(vorig.current)
    vorig.current = nu
    const nieuw = Object.entries({ ...Object.fromEntries(Object.keys(oud).map((id) => [id, 0])), ...som }).map(([id, n]) => ({ id, n: n - (oud[id] || 0) })).filter((x) => x.n && b.spelers.includes(x.id))
    // Taps shortly after each other add up.
    setBij((rij) => [...rij.filter((x) => !nieuw.some((y) => y.id === x.id)), ...nieuw.map((y) => ({ id: y.id, n: y.n + (rij.find((x) => x.id === y.id)?.n || 0) }))].filter((x) => x.n))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nu, bekend])
  useEffect(() => {
    if (!bij.length) return
    const t = setTimeout(() => setBij([]), 2800)
    return () => clearTimeout(t)
  }, [bij])
  return bij.length > 0 && (
    <div className="t-bijval">
      {bij.map(({ id, n }) => (
        <div key={`${id}${n}`}>
          <Kop id={id} maat={200} />
          <Naam id={id} breed={300} hoog={110} />
          <b className={n > 0 ? '' : 'min'}>{teken(n)}</b>
        </div>
      ))}
    </div>
  )
}

const DIAS = { omslag: Omslag, join: Join, spelers: Spelers, overzicht: Overzicht, ronde: Ronde, inzet: Inzet, orde: Stand, stand: Stand, eind: FinaleTv, lees: Vraag, goed: Vraag, open: Wacht, dicht: Wacht, antw: Antwoorden, stem: Antwoorden, lijst: Lijst }
// Steps that share a slide change it instead of moving to a new one.
const dia = (b) => {
  const { st, fase } = b
  const groep = b.finale ? { winnaar: 'winnaar', duel: 'duel' }[b.finale.nu.s] || fase : (b.heel ? 'film' : { dicht: 'open', stem: 'antw' }[fase]) || fase
  return [groep, st.r ?? '', st.q ?? ''].join('-')
}

// Indoors it does not snow.
const BINNEN = ['gordijn', 'diner', 'haard', 'comedy']

function Dia({ b: alles, schaal, className, joinUrl, klein, stand }) {
  const beeld = useBeeld(alles)
  const b = { ...alles, beeld }
  const { stijl } = useContext(Thema)
  const podium = useRef(null)
  // The scores always look the same; a round can have its own place and colour.
  const eigen = b.ronde && !['stand', 'eind', 'inzet', 'orde'].includes(b.st.s)
  const goud = !eigen || !b.ronde.decor || BINNEN.includes(b.ronde.decor)
  const kleur = eigen && b.ronde.kleur
  const vuur = useVuur(podium, stijl, goud ? stijl.goud : stijl.sneeuw, stand)
  const Soort = b.heel ? Vraag : b.inst.standDicht && ['stand', 'orde'].includes(b.fase) ? StandDicht : DIAS[b.fase]
  return (
    <div className={`podium s-${b.st.s} ${kleur ? 'gekleurd' : ''} ${eigen && b.beeld ? 'met-beeld' : ''} ${b.regie.vol ? 'vol' : ''} ${b.kijkt || b.heel ? 'kijkt' : ''} ${className}`} ref={podium} style={kleur ? { ...schaal, '--accent': kleur.accent, '--op': kleur.op, '--titel': kleur.titel } : schaal} data-f={b.fase}>
      <Soort b={b} vuur={vuur} joinUrl={joinUrl} stil={klein || b.inst.filmStil} rust={stand ? 'stand' : className === 'oud'} />
      <Klok b={b} />
    </div>
  )
}

// Moves the chosen place to the middle, as far as the slide reaches.
const ZOOM = 2
function dichtbij(zoom, schaal) {
  if (!zoom) return undefined
  const [x, y] = [[zoom.x, 1920], [zoom.y, 1080]].map(([p, lang]) => Math.max(-0.5, Math.min(0.5, (0.5 - p) * ZOOM)) * lang * schaal['--schaal'] * (ZOOM - 1))
  return { transform: `translate(${x}px, ${y}px) scale(${ZOOM})` }
}

// `klein`: a preview without sound. `stand`: a slide that is still to come, so
// it does not move either.
export default function Tv({ b, joinUrl, klein, stand }) {
  const { stijl } = useContext(Thema)
  const vak = useRef(null)
  const schaal = useSchaal(vak)
  const key = dia(b)
  const { rondes } = b.quiz
  useEffect(() => haalHoezen(alleVragen({ rondes }).map((v) => v.hoes).filter(Boolean)), [rondes])
  // The slide that is leaving stays as it was until the transition is over.
  const [oud, setOud] = useState(null)
  const vorig = useRef({ key, b })
  const [richting, setRichting] = useState('')
  const [getoond, setGetoond] = useState(key)
  if (key !== getoond) {
    setGetoond(key)
    setRichting(b.i < vorig.current.b.i ? 'achteruit' : 'vooruit')
    setOud(rustig ? null : vorig.current)
  }
  useEffect(() => {
    vorig.current = { key, b }
  })
  useEffect(() => {
    if (!oud) return
    const t = setTimeout(() => setOud(null), 900)
    return () => clearTimeout(t)
  }, [oud])
  return (
    <div className={`quiz kerstnacht ${stijl.klasse || ''} t-show ${richting} ${klein ? 'klein' : ''} ${b.regie.kalm ? 'rustig' : ''} ${stand ? 'stilstaand' : ''}`} ref={vak} aria-hidden={klein}>
      <div className="t-zoom" style={dichtbij(b.regie.zoom, schaal)}>
      {oud && oud.key !== key && <Dia key={oud.key} b={oud.b} schaal={schaal} className="oud" joinUrl={joinUrl} klein={klein} stand={stand} />}
      <Dia key={key} b={b} schaal={schaal} className={richting ? 'in' : ''} joinUrl={joinUrl} klein={klein} stand={stand} />
      </div>
      {!stand && <div className="podium t-extra" style={schaal}>{!klein && <EmojiTv b={b} />}<StemTv b={b} /><Erbij b={b} /><Grap b={b} /><Melding b={b} className="t-nieuws" /></div>}
    </div>
  )
}
