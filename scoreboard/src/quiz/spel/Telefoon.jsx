// The phone of a player.
import { Laden } from '../Maker'
import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { bewaarLokaal, leesLokaal } from '../opslag'
import { useWakker } from '../podium'
import { compleet, hussel, lees, letter, LETTERS } from './loop'
import { Antwoord, Kop, Naam, naamVan, teken, Thema } from './Beeld'
import { isBrief, maakSlot, opent, schrijfBrief } from './slot'
import Invullen, { Gezicht, Inzetten, Stemmen, Typen, Wedden } from './Invullen'
import { useKlok } from './klok'
import { leesRij, metTijden } from './lijst'
import { StemTelefoon } from './SnelStemmen'
import { GRAPPEN, GRAPTIJD } from './grappen'

function toestelId() {
  let id = leesLokaal('boysquiz:toestel')
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('')
    bewaarLokaal('boysquiz:toestel', id)
  }
  return id
}

// The rules of tonight that differ from usual.
const Regels = ({ nu, lang }) => nu.regels?.length > 0 && (
  <p className="afspraak">{nu.regels.map((r) => <span key={r.k}>{lang ? r.lang : r.kort}</span>)}</p>
)

// Once it is sent, an answer stays. So choosing and sending are two steps here,
// and what is ready when the time is up goes along by itself.
function Definitief({ nu, eigen, stuur, over, children }) {
  const [klad, setKlad] = useState(eigen || null)
  const klaar = compleet(nu, klad)
  const laatste = over === 1
  const stuurNu = useRef(null)
  stuurNu.current = () => !eigen && klaar && stuur(klad)
  useEffect(() => {
    if (laatste) stuurNu.current()
  }, [laatste])
  if (eigen && compleet(nu, eigen)) {
    return (
      <>
        {children}
        <Midden boven={<span className="antwoordje"><Antwoord vraag={nu} v={eigen} /></span>} kop="Je antwoord staat vast">
          <p>Veranderen kan niet meer.</p>
        </Midden>
      </>
    )
  }
  return (
    <>
      {children}
      <Invullen vraag={nu} v={klad} zet={nu.soort === 'tekst' ? stuur : setKlad} />
      {nu.soort !== 'tekst' && (
        <div className="onder1">
          <button type="button" className="hoofd" disabled={!klaar} onClick={() => stuur(klad)}>Dit is mijn antwoord</button>
          <p className="hulp">Je kunt het daarna niet meer veranderen.</p>
        </div>
      )}
    </>
  )
}

// An own answer after the reveal: each part right or wrong.
function Nagekeken({ nu, v, raak }) {
  const { stijl } = useContext(Thema)
  let delen
  if (nu.soort === 'lijst') delen = leesRij(v).map((x, i) => [x, raak?.[i] === '1'])
  else if (!nu.juist) return <span className="antwoordje"><Antwoord vraag={nu} v={v} /></span>
  else if (nu.soort === 'keuze') delen = v.split(',').sort().map((x) => [`${x}. ${nu.opties?.[LETTERS.indexOf(x)] || ''}`, nu.juist.includes(x)])
  else {
    const rij = lees(nu.soort, v) || []
    const woorden = nu.soort === 'rang' && nu.opties
    delen = rij.map((x, i) => [
      !x ? '–' : woorden ? `${i + 1}. ${woorden[LETTERS.indexOf(x)]}` : <>{nu.soort === 'rang' && `${i + 1}. `}{!stijl.kaal && <img alt="" src={stijl.beeld[x]} />}{naamVan(x)}</>,
      nu.soort === 'meer' ? nu.juist.includes(x) : x === nu.juist[i],
    ])
  }
  return <ul className="gekeken" aria-label="Jouw antwoord">{delen.map(([x, ok], i) => <li key={i} className={ok ? 'ok' : 'mis'}>{x}</li>)}</ul>
}

const spelersVan = (nu) => (nu?.spelers || '').split(',').filter(Boolean)

const Midden = ({ boven, kop, children, className = '' }) => (
  <div className={`mid ${className}`}>
    {boven}
    <h2>{kop}</h2>
    {children}
  </div>
)

// Points that just came in, over whatever is on the phone.
function Punten({ score, bekend }) {
  const vorig = useRef(null)
  const [bij, setBij] = useState(null)
  useEffect(() => {
    if (!bekend) return
    const n = vorig.current == null ? 0 : score - vorig.current
    // Everything wiped for a new game is not a loss.
    if (n && (n > 0 || score)) {
      setBij((b) => ({ n, key: (b?.key || 0) + 1 }))
      if (n > 0) navigator.vibrate?.(80)
    }
    vorig.current = score
  }, [score, bekend])
  useEffect(() => {
    if (!bij) return
    const t = setTimeout(() => setBij(null), 2600)
    return () => clearTimeout(t)
  }, [bij])
  if (!bij) return null
  return (
    <div className={`t-erbij ${bij.n > 0 ? '' : 'min'}`} key={bij.key} role="status">
      {bij.n > 0 && Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
      <b>{teken(bij.n)}</b>
      <span>{Math.abs(bij.n) === 1 ? 'punt' : 'punten'}</span>
    </div>
  )
}

// Why there are extra points: an extra from the director.
function Grap({ grap, verschil }) {
  const [weg, setWeg] = useState(grap.t + GRAPTIJD < Date.now() + verschil)
  useEffect(() => {
    const t = setTimeout(() => setWeg(true), GRAPTIJD)
    return () => clearTimeout(t)
  }, [])
  const wat = GRAPPEN[grap.soort]
  return !weg && wat && <div className="t-grapje"><i>{wat.icoon}</i>{wat.naam}</div>
}

// What only this player may read: the director locks it with this phone's key.
function useGeheim({ gameId, q, spel, ik, meedoen }) {
  const [slot, setSlot] = useState(null)
  const [tekst, setTekst] = useState(null)
  useEffect(() => {
    let weg = false
    maakSlot(gameId).then((s) => !weg && setSlot(s), (err) => console.error('No key on this phone:', err))
    return () => {
      weg = true
    }
  }, [gameId])
  const bekend = q.slot?.[ik]
  useEffect(() => {
    if (slot && meedoen && bekend !== slot.publiek) spel.current.wijzig({ [`quiz/slot/${ik}`]: slot.publiek })
  }, [slot, meedoen, bekend, ik, spel])
  const pakket = (q.nu?.geheim || (q.nu?.eigen === 'opdracht' && q.nu.van === ik)) && q.geheim?.[q.nu.key]?.[ik]?.pakket
  useEffect(() => {
    let weg = false
    setTekst(null)
    if (slot && pakket) opent(pakket, slot).then((t) => !weg && setTekst(t), () => {})
    return () => {
      weg = true
    }
  }, [slot, pakket])
  return tekst
}

// The exercises on this player's card, once this phone opened them.
const opKaart = (geheim) => {
  try {
    const lijst = JSON.parse(geheim)
    return Array.isArray(lijst) ? lijst : null
  } catch {
    return null
  }
}

// The turn of the player whose exercise it is. One they made up is typed: the text
// goes to the director only, and the choice counts once it is sent.
function Beurt({ gameId, nu, record, brievenbus, stuur, los, geheim }) {
  const v = record?.v
  const naam = `boysquiz:${gameId}:zelf`
  const [zelf, setZelf] = useState(() => {
    const oud = leesLokaal(naam)
    return oud?.key === nu.key ? oud.tekst : ''
  })
  const kaart = nu.kaart || 2
  const eigen = letter(kaart)
  const c = v === eigen || isBrief(v)
  const doorRegie = record?.door === 'regie'
  const verstuur = async (tekst) => {
    bewaarLokaal(naam, { key: nu.key, tekst })
    setZelf(tekst)
    stuur(await schrijfBrief(tekst, brievenbus))
  }
  return (
    <>
      <h2 className="vraagje">Jij bent aan de beurt. Welke opdracht heb je gedaan?</h2>
      <Wedden v={c ? eigen : v} kaart={kaart} teksten={opKaart(geheim)} metEigen={Boolean(brievenbus)} zet={(k) => (k === eigen && isBrief(v) ? null : stuur(k))} />
      {c && !doorRegie && <Typen key={nu.key} v={isBrief(v) ? zelf : ''} begin={zelf} zet={verstuur} lengte={90} label="Jouw eigen opdracht" plek="Wat moest je doen?" knop="Verander je opdracht" />}
      <p className="hulp">
        {v == null ? 'Je mocht er één doen. Alleen de opdracht die je kiest, telt.' : v === eigen ? 'Typ je opdracht en verstuur hem. Alleen de spelleider kan hem lezen.' : c && doorRegie ? 'De spelleider vulde je opdracht in.' : los ? 'Bewaard op je telefoon.' : 'Opgeslagen. Je mag nog wisselen.'}
      </p>
    </>
  )
}

export default function Telefoon({ gameId, data, quiz: spel }) {
  const { stijl } = useContext(Thema)
  const toestel = useMemo(toestelId, [])
  useWakker()
  const [ik, setIk] = useState(() => leesLokaal(`boysquiz:${gameId}:ik`))
  const [kiest, setKiest] = useState(false)
  const [bezet, setBezet] = useState(null)
  const [genodigd, setGenodigd] = useState(() => new URLSearchParams(window.location.search).get('speler'))
  const [los, setLos] = useState(false)
  const [toast, setToast] = useState('')
  const q = data.quiz
  const nu = q.nu
  const eigenaar = ik && q.wie?.[ik]
  const elders = Boolean(eigenaar) && eigenaar !== toestel
  const geheim = useGeheim({ gameId, q, spel, ik, meedoen: eigenaar === toestel })
  const over = useKlok(nu?.f === 'open' || nu?.f === 'stem' || (nu?.lijst?.typ && !q.gesloten?.[nu.key]) ? nu.aftelTot : null, data.verschil)

  const word = (id) => {
    const wijziging = { [`quiz/wie/${id}`]: toestel, [`quiz/geenTel/${id}`]: null }
    if (ik && ik !== id && q.wie?.[ik] === toestel) wijziging[`quiz/wie/${ik}`] = null
    bewaarLokaal(`boysquiz:${gameId}:ik`, id)
    setIk(id)
    setKiest(false)
    setBezet(null)
    spel.current.wijzig(wijziging)
  }

  useEffect(() => {
    spel.current.aanwezig(ik && !elders ? ik : null, toestel)
  }, [spel, ik, elders, toestel])

  // The director asks which phones are really there.
  const { ping } = q
  const meedoen = Boolean(ik) && eigenaar === toestel
  useEffect(() => {
    if (ping && meedoen) spel.current.pong(ik, ping)
  }, [ping, meedoen, ik, spel])

  // A personal link makes this phone that player, once. After that the address
  // is the normal one, so opening it again does not take the player back.
  const mag = Boolean(genodigd) && spelersVan(nu).includes(genodigd)
  useEffect(() => {
    if (!mag) return
    word(genodigd)
    setGenodigd(null)
    const url = new URL(window.location)
    url.searchParams.delete('speler')
    window.history.replaceState(null, '', url)
    // Only when the invitation can be used.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mag])

  // A short dip in the connection is not worth a message.
  const wasLos = useRef(false)
  useEffect(() => {
    if (!data.verbonden) {
      const t = setTimeout(() => {
        wasLos.current = true
        setLos(true)
      }, 3000)
      return () => clearTimeout(t)
    }
    setLos(false)
    if (!wasLos.current) return
    wasLos.current = false
    setToast('Je bent er weer')
    const t = setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(t)
  }, [data.verbonden])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [nu?.s, nu?.f, nu?.key])

  const spelers = spelersVan(nu)
  const key = nu?.key
  // A team shares one phone, so that is spoken to as a group.
  const zeg = (een, team) => (nu?.teams ? team : een)
  const mijn = (k) => (q.gesloten?.[k] ? q.vast : q.antw)?.[k]?.[ik]
  const stuur = (v) => spel.current.wijzig({ [`quiz/antw/${nu.invoer}/${ik}`]: v === '' ? null : { v, t: Date.now() + data.verschil } })
  const stuurLijst = (v) => spel.current.wijzig({ [`quiz/antw/${key}/${ik}`]: v === '' ? null : metTijden(q.antw?.[key]?.[ik], v, Date.now() + data.verschil) })
  const score = data.scores[ik] || 0
  const prop = (naam) => !stijl.kaal && <img className="prop" alt="" src={stijl.quiz[naam] || stijl.quiz[stijl.prop]} />

  // A drawing that is not sent yet survives closing the page.
  const concept = {
    lees: () => {
      const c = leesLokaal(`boysquiz:${gameId}:concept`)
      return c?.key === key ? c.v : null
    },
    bewaar: (v) => bewaarLokaal(`boysquiz:${gameId}:concept`, { key, v }),
  }

  let inhoud
  if (!nu) {
    inhoud = <Midden boven={prop(stijl.prop)} kop="Nog heel even">De quiz is nog niet klaargezet.</Midden>
  } else if (bezet) {
    inhoud = (
      <>
        <Midden boven={<Kop id={bezet} maat={120} />} kop={`${naamVan(bezet)} speelt al op een andere telefoon`}>
          <p>{zeg('Ben jij', 'Zijn jullie')} {naamVan(bezet)}? Dan {zeg('ga je', 'gaan jullie')} hier verder, met dezelfde punten.</p>
        </Midden>
        <div className="onder1">
          <button type="button" className="hoofd" onClick={() => word(bezet)}>{zeg('Ja, ik ben', 'Ja, wij zijn')} {naamVan(bezet)}</button>
          <button type="button" onClick={() => setBezet(null)}>Nee, kies een ander</button>
        </div>
      </>
    )
  } else if (!ik || kiest || !spelers.includes(ik)) {
    inhoud = (
      <>
        <h2 className="vraagje">{zeg('Wie ben jij?', 'Welk team zijn jullie?')}</h2>
        <div className="raster">
          {spelers.map((id) => {
            const vol = q.wie?.[id] && q.wie[id] !== toestel
            return <Gezicht key={id} id={id} bezet={vol} onClick={() => (vol ? setBezet(id) : word(id))} />
          })}
        </div>
        <p className="hulp">{stijl.kaal ? 'Een grijze naam zit er al in.' : 'Een grijs icoon zit er al in.'}</p>
      </>
    )
  } else if (elders) {
    inhoud = (
      <>
        <Midden boven={<Kop id={ik} maat={120} />} kop={`${naamVan(ik)} speelt nu op een andere telefoon`}>
          <p>Je punten en antwoorden zijn veilig.</p>
        </Midden>
        <div className="onder1">
          <button type="button" className="hoofd" onClick={() => word(ik)}>Hier verder spelen</button>
          <button type="button" onClick={() => setKiest(true)}>{zeg('Ik ben iemand anders', 'Wij zijn een ander team')}</button>
        </div>
      </>
    )
  } else if (!eigenaar) {
    // The director made this icon free, or the quiz was set up again.
    inhoud = (
      <>
        <Midden boven={<Kop id={ik} maat={150} />} kop={`${zeg('Ben jij', 'Zijn jullie')} ${naamVan(ik)}?`} />
        <div className="onder1">
          <button type="button" className="hoofd" onClick={() => word(ik)}>{zeg('Ja, doe mee', 'Ja, wij doen mee')}</button>
          <button type="button" onClick={() => setKiest(true)}>{zeg('Ik ben iemand anders', 'Wij zijn een ander team')}</button>
        </div>
      </>
    )
  } else if (q.poll) {
    inhoud = <StemTelefoon key={q.poll.id} poll={q.poll} spelers={spelers} ik={ik} v={q.pollstem?.[q.poll.id]?.[ik]} zet={(v) => spel.current.wijzig({ [`quiz/pollstem/${q.poll.id}/${ik}`]: v })} />
  } else inhoud = speel()

  function speel() {
    const eigen = key && mijn(key)?.v
    const antwoord = eigen && (
      <span className="antwoordje">
        <Antwoord vraag={nu} v={eigen} />
      </span>
    )
    if (nu.s === 'omslag' || nu.s === 'join' || nu.s === 'spelers') {
      return (
        <>
          <Midden boven={<Kop id={ik} maat={170} />} kop={zeg('Je doet mee', 'Jullie doen mee')}>
            <p>De quiz begint zo. Houd deze pagina open.</p>
          </Midden>
          <div className="onder1">
            <button type="button" onClick={() => setKiest(true)}>{zeg('Ik ben iemand anders', 'Wij zijn een ander team')}</button>
          </div>
        </>
      )
    }
    if (nu.s === 'ronde') {
      return (
        <Midden boven={prop(nu.prop)} kop={nu.naam}>
          <p>{nu.regel}</p>
          <Regels lang nu={nu} />
        </Midden>
      )
    }
    if (nu.s === 'orde') {
      return (
        <Midden boven={<Kop id={ik} maat={130} />} kop={`Speel ${nu.naam}`}>
          <p>{nu.uitleg}</p>
          <p>Kom daarna hier terug.</p>
        </Midden>
      )
    }
    if (nu.s === 'stand' && nu.standDicht) {
      return (
        <Midden boven={<Kop id={ik} maat={170} />} kop="De stand blijft geheim">
          <p>Pas aan het einde zie je wie er wint.</p>
        </Midden>
      )
    }
    if (nu.s === 'stand' || nu.s === 'eind') {
      const boven = spelers.filter((id) => (data.scores[id] || 0) > score).sort((a, b) => data.scores[a] - data.scores[b])
      return (
        <Midden boven={<Kop id={ik} maat={170} />} kop={nu.s === 'eind' && !boven.length ? zeg('Je hebt gewonnen!', 'Jullie hebben gewonnen!') : `${zeg('Je staat', 'Jullie staan')} ${boven.length + 1}e`}>
          <p>
            {score} punten{boven.length ? `. Nog ${data.scores[boven[0]] - score} tot ${naamVan(boven[0])}` : ''}
          </p>
        </Midden>
      )
    }
    if (nu.s === 'inzet') {
      const v = q.antw?.[nu.invoer]?.[ik]?.v
      return (
        <>
          <h2 className="vraagje">{zeg('Hoeveel durf je?', 'Hoeveel durven jullie?')}</h2>
          <Inzetten score={score} v={v} zet={stuur} />
          <p className="hulp">{v == null ? 'Goed is erbij, fout is eraf.' : 'Je mag nog wisselen.'}</p>
        </>
      )
    }
    if (nu.lijst?.typ) {
      const n = q.punten?.[`l_${key}_${ik}`]?.punten || 0
      if (!q.gesloten?.[key]) {
        return (
          <>
            <h2 className="vraagje">{nu.vraag}</h2>
            <Regels nu={nu} />
            <Invullen key={`${key}-${mijn(key)?.door || ''}`} vraag={nu} v={eigen} zet={stuurLijst} vast={nu.vast || nu.lijst.claim} />
            {nu.lijst.claim && <p className="hulp">Wie een antwoord het eerst goed heeft, krijgt het punt. Wat al weg is, staat op de tv.</p>}
          </>
        )
      }
      return (
        <Midden className={`uitslag ${nu.lijst.klaar ? (n > 0 ? 'raak' : 'mis') : ''}`} boven={nu.lijst.klaar && <b className="groot">{teken(n)}</b>} kop={nu.lijst.klaar ? (n > 0 ? 'Lekker!' : 'Helaas') : nu.raak ? 'Dit had je goed' : 'Je antwoorden staan vast'}>
          {nu.raak && eigen ? <Nagekeken nu={nu} v={eigen} raak={nu.raak[ik]} /> : antwoord}
          <p>{nu.lijst.klaar ? '' : 'Kijk naar de tv.'}</p>
        </Midden>
      )
    }
    if (nu.lijst) {
      const { beurt, af } = nu.lijst
      const erin = (nu.lijst.nog || '').split(',').includes(ik)
      return (
        <Midden boven={<Kop id={af || !beurt ? ik : beurt} maat={170} />} kop={af ? (erin ? zeg('Jij bent nog over!', 'Jullie zijn nog over!') : 'De lijst is klaar') : beurt === ik ? zeg('Jij bent aan de beurt', 'Jullie zijn aan de beurt') : `${naamVan(beurt)} is aan de beurt`}>
          <p>{af ? 'Kijk naar de tv.' : beurt === ik ? 'Noem er één hardop.' : erin ? zeg('Jij doet nog mee. Denk vast na.', 'Jullie doen nog mee. Denk vast na.') : zeg('Jij ligt eruit.', 'Jullie liggen eruit.')}</p>
        </Midden>
      )
    }
    if (nu.van === ik && nu.eigen === 'opdracht' && nu.f === 'lees') {
      return <Beurt geheim={geheim} key={key} gameId={gameId} nu={nu} record={q.antw?.[nu.invoer]?.[ik]} brievenbus={q.brief?.publiek} stuur={stuur} los={los} />
    }
    if (nu.van === ik && nu.f !== 'goed') {
      return nu.eigen === 'opdracht' ? (
        <Midden boven={<Kop id={ik} maat={170} />} kop="De rest raadt jouw opdracht">
          <p>Laat niets merken. Elke goede gok kost je een punt.</p>
        </Midden>
      ) : (
        <Midden kop="De rest raadt jouw tekening">
          <p>Niets verklappen.</p>
        </Midden>
      )
    }
    if (nu.geheim && nu.f === 'lees') {
      return (
        <Midden boven={prop(nu.prop)} kop="Straks teken jij iets geheims">
          <p>Alleen jij ziet wat. Houd je telefoon voor jezelf.</p>
        </Midden>
      )
    }
    if (nu.f === 'lees') {
      return (
        <Midden boven={prop(nu.prop)} kop="Kijk naar de tv">
          <p>Je kunt zo antwoorden.</p>
        </Midden>
      )
    }
    if (nu.f === 'open' && nu.vast && nu.soort !== 'teken') {
      return (
        <Definitief key={`${key}-${mijn(key)?.door || ''}`} nu={nu} eigen={eigen} stuur={stuur} over={over}>
          <h2 className="vraagje">{nu.vraag}</h2>
          <Regels nu={nu} />
          {nu.uitleg && <p className="hulp">{nu.uitleg}</p>}
        </Definitief>
      )
    }
    if (nu.f === 'open') {
      return (
        <>
          <h2 className="vraagje">{!nu.geheim ? nu.vraag : geheim ? `Teken: ${geheim}` : 'Vraag de spelleider wat je moet tekenen'}</h2>
          <Regels nu={nu} />
          {nu.uitleg && <p className="hulp">{nu.uitleg}</p>}
          {mijn(key)?.door === 'regie' && <p className="hulp boven">De spelleider vulde dit voor je in. Je mag het veranderen.</p>}
          <Invullen key={`${key}-${mijn(key)?.door || ''}`} vraag={nu} v={eigen} zet={stuur} concept={concept} />
          {nu.soort !== 'tekst' && nu.soort !== 'teken' && (
            <p className="hulp">{!eigen ? (nu.soort === 'rang' ? 'Bovenaan staat de meeste.' : 'Tik om te kiezen.') : !compleet(nu, eigen) ? 'Je bent er nog niet.' : los ? 'Bewaard op je telefoon.' : 'Opgeslagen. Je mag nog wisselen.'}</p>
          )}
        </>
      )
    }
    if (nu.f === 'stem') {
      return (
        <>
          <h2 className="vraagje">Welke is de beste?</h2>
          <Stemmen volgorde={hussel(spelers, key)} tekening={(id) => q.vast?.[key]?.[id]?.v} v={q.antw?.[nu.invoer]?.[ik]?.v} zelf={ik} zet={stuur} />
        </>
      )
    }
    if (nu.f === 'goed' && nu.onthuld) {
      const oordeel = q.oordeel?.[key]?.[ik]
      // "A": the points of an exercise move along with what the others got.
      const n = oordeel === 'A' ? q.punten?.[`v_${key}_${ik}`]?.punten ?? 0 : oordeel
      const snel = q.punten?.[`s_${key}_${ik}`]?.punten || 0
      const stemmen = Object.values(q.vast?.[`${key}-stem`] || {}).filter((s) => s.v === ik).length
      return (
        <Midden
          className={`uitslag ${n == null ? '' : n > 0 ? 'raak' : 'mis'}`}
          boven={n != null && <b className="groot">{teken(n + snel)}</b>}
          kop={n == null ? (nu.vanzelf ? 'Kijk naar de tv' : 'De spelleider geeft zo de punten') : n > 0 ? 'Lekker!' : 'Helaas'}
        >
          {eigen ? <><small>Jouw antwoord</small>{n == null ? antwoord : <Nagekeken nu={nu} v={eigen} />}</> : nu.van !== ik && <p>Je had geen antwoord.</p>}
          {n != null && snel > 0 && <p><b>Je was de snelste: {teken(snel)}</b></p>}
          {nu.waarom?.[ik]?.includes(',') && <p className="waarom">{nu.waarom[ik]}</p>}
          <p hidden={n == null && Boolean(nu.vanzelf)}>{nu.van === ik ? `${nu.eigen === 'tekening' ? 'Je tekende' : 'Jouw opdracht'}: ${nu.goed}` : nu.soort === 'teken' ? `${stemmen} ${stemmen === 1 ? 'stem' : 'stemmen'} op jouw tekening` : `${nu.soort === 'wijs' ? 'Meeste stemmen' : 'Goed antwoord'}: ${nu.goed}`}</p>
        </Midden>
      )
    }
    if (!eigen && nu.van !== ik) {
      return (
        <Midden kop="Niet op tijd">
          <p>Zeg je antwoord tegen de spelleider. Die kan het nog invullen.</p>
        </Midden>
      )
    }
    return (
      <Midden boven={antwoord} kop="Je antwoord staat vast">
        <p>Kijk naar de tv.</p>
      </Midden>
    )
  }

  const wachten = data.wacht > 0
  const speelt = ik && !elders && !kiest && !bezet
  return (
    <main className={`tel kerstnacht ${stijl.klasse || ''}`}>
      <header className="t-kopb">
        {speelt && eigenaar ? (
          <div className="ik">
            <Kop id={ik} maat={46} />
            <Naam id={ik} breed={110} hoog={44} />
            <b>
              {score}
              <small>punten</small>
            </b>
          </div>
        ) : (
          <b className="merk">{data.naam}</b>
        )}
      </header>
      <div role="status">
        {los && ik ? (
          <div className="strook weg">
            <Laden />
            <span>
              <b>Geen verbinding</b>
              {wachten ? 'Je antwoord is bewaard en gaat straks mee.' : 'We blijven het proberen.'} Duurt het lang? Zeg het tegen de spelleider.
            </span>
          </div>
        ) : toast ? (
          <div className="strook terug">{toast}</div>
        ) : over > 0 ? (
          <div className="strook tel10">Nog {over} tellen</div>
        ) : data.fout ? (
          <div className="strook weg">Opslaan lukt niet. Zeg het tegen de spelleider.</div>
        ) : null}
      </div>
      <div className="ruit">{inhoud}</div>
      {speelt && eigenaar && q.grap?.id === ik && <Grap key={q.grap.t} grap={q.grap} verschil={data.verschil} />}
      {speelt && eigenaar && <Punten key={ik} score={score} bekend={data.bekend} />}
    </main>
  )
}
