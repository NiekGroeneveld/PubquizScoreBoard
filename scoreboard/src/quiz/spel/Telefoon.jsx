// The phone of a player.
import { Laden } from '../Maker'
import { metGasten } from '../stijlen'
import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { bewaarLokaal, leesLokaal } from '../opslag'
import { useWakker } from '../podium'
import { compleet, hussel, letter } from './loop'
import { Antwoord, getal, Kop, Naam, naamVan, teken, Thema } from './Beeld'
import { isBrief, maakSlot, opent, schrijfBrief } from './slot'
import Invullen, { Gezicht, Inzetten, Stemmen, Typen, Wedden } from './Invullen'
import { leesChat } from './Gesprek'
import { EmojiBalk } from './Emoji'
import { useKlok } from './klok'
import { FinaleTelefoon } from './Finale'
import { metTijden } from './lijst'
import { delenVanAntwoord, kopVan, Nagekeken, Plek, Punten, Totaal } from './Uitslag'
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
function Definitief({ nu, eigen, stuur, over, chat, children }) {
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
      <Invullen telefoon chat={chat} laatste={laatste} vraag={nu} v={klad} zet={nu.soort === 'tekst' ? stuur : setKlad} />
      {nu.soort !== 'tekst' && (
        <div className="onder1">
          <button type="button" className="hoofd" disabled={!klaar} onClick={() => stuur(klad)}>Dit is mijn antwoord</button>
          <p className="hulp">Je kunt het daarna niet meer veranderen.</p>
        </div>
      )}
    </>
  )
}

const spelersVan = (nu) => (nu?.spelers || '').split(',').filter(Boolean)

const Midden = ({ boven, kop, children, className = '' }) => (
  <div className={`mid ${className}`}>
    {boven}
    <h2>{kop}</h2>
    {children}
  </div>
)

// The countdown, in the header: nothing on the page moves when it starts.
function Klok({ over }) {
  const van = useRef(over)
  if (over > van.current) van.current = over
  return (
    <div className={`t-tel ${over <= 5 ? 'bijna' : ''}`} style={{ '--deel': over / van.current }}>
      <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" /><circle cx="22" cy="22" r="19" pathLength="1" /></svg>
      <b key={over}>{over}</b>
    </div>
  )
}

// Confirming an answer (nu.zeker): the first one who does that and is right gets
// a bonus. Taking it back costs points, so that takes two taps.
function Zeker({ regel, vast, klaar, bevestig, terug, eerder }) {
  const [weet, setWeet] = useState(false)
  // Confirming again starts with the first tap again.
  useEffect(() => setWeet(false), [vast])
  useEffect(() => {
    if (!weet) return
    const t = setTimeout(() => setWeet(false), 5000)
    return () => clearTimeout(t)
  }, [weet])
  if (!vast && eerder) return <p className="hulp zonder">Je nam je antwoord terug, dus de bonus kan niet meer. Je antwoord telt gewoon mee.</p>
  if (!vast) {
    return (
      <div className={`zeker ${klaar ? 'plakt' : ''}`}>
        <button type="button" className="hoofd" disabled={!klaar} onClick={bevestig}>
          Bevestig mijn antwoord
          <small>Als eerste{regel.eis === false ? '' : ' en goed'} +{getal(regel.bonus)}, {!regel.terug ? 'daarna niet meer wisselen' : regel.straf ? `terugnemen −${getal(regel.straf)}` : 'terugnemen mag'}</small>
        </button>
      </div>
    )
  }
  return (
    <div className="zeker vast" role="status">
      <b>🔒 Bevestigd</b>
      {regel.terug && <button type="button" className={weet ? 'pas-op' : ''} onClick={() => (weet ? terug() : setWeet(true))}>{!regel.straf ? (weet ? 'Ja, zonder bonus' : 'Neem terug') : weet ? `Ja, −${getal(regel.straf)} en geen bonus` : `Neem terug (−${getal(regel.straf)})`}</button>}
    </div>
  )
}

// Who still has to answer, for someone who is done.
function Wachten({ op }) {
  const { stijl } = useContext(Thema)
  if (!op.length) return <p className="hulp wacht">Iedereen is klaar!</p>
  return (
    <p className="hulp wacht">
      {!stijl.kaal && op.length < 6 && <span aria-hidden="true">{op.map((id) => <img key={id} alt="" src={stijl.beeld[id]} />)}</span>}
      {op.length > 3 ? `Nog ${op.length} zijn bezig` : `Wachten op ${op.map(naamVan).join(' en ').replace(/ en (?=.* en )/g, ', ')}`}
    </p>
  )
}

// What someone will have to do, while the question is still being read.
const STRAKS = {
  wie: 'Straks koppel je elke afzender aan iemand.',
  meer: 'Straks tik je iedereen aan die erbij hoort.',
  keuze: 'Straks kies je op je telefoon.',
  rang: 'Straks zet je ze op volgorde.',
  wijs: 'Straks stem je op iemand.',
  tekst: 'Straks typ je je antwoord.',
  lijst: 'Denk vast na.',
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
  const pakket = (q.nu?.geheim || q.nu?.soort === 'wie' || (q.nu?.eigen === 'opdracht' && q.nu.van === ik)) && q.geheim?.[q.nu.key]?.[ik]?.pakket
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
      {c && !doorRegie && <Typen key={nu.key} v={isBrief(v) ? zelf : ''} begin={zelf} zet={verstuur} label="Jouw eigen opdracht" plek="Wat moest je doen?" knop="Verander je opdracht" />}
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
  // The TV still shows the question, but the phones can answer already. The one it
  // is about has something else to do.
  const nu = useMemo(() => (q.nu?.vroeg && q.nu.van !== ik ? { ...q.nu, f: 'open', invoer: q.nu.key } : q.nu), [q.nu, ik])
  useMemo(() => nu?.gasten && metGasten(stijl, nu.gasten), [nu?.gasten, stijl])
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
  const zeker = key && q.zeker?.[key]?.[ik]
  const zetZeker = (t, n) => spel.current.wijzig({ [`quiz/zeker/${key}/${ik}`]: { t, n } })
  // Text that was typed but not sent goes along with the confirmation.
  const [getypt, setGetypt] = useState('')
  const bevestig = () => {
    const t = Date.now() + data.verschil
    spel.current.wijzig({ ...(getypt && { [`quiz/antw/${key}/${ik}`]: { v: getypt, t } }), [`quiz/zeker/${key}/${ik}`]: { t, n: zeker?.n || 0 } })
  }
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
  let stem = null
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
  } else {
    // A vote lies over the question. What someone is typing stays there.
    inhoud = speel()
    if (q.poll) stem = <StemTelefoon key={q.poll.id} poll={q.poll} spelers={spelers} ik={ik} v={q.pollstem?.[q.poll.id]?.[ik]} zet={(v) => spel.current.wijzig({ [`quiz/pollstem/${q.poll.id}/${ik}`]: v })} />
  }

  function speel() {
    const eigen = key && mijn(key)?.v
    const chat = nu.soort === 'wie' ? leesChat(geheim) : null
    const vraagje = (tekst) => (
      <>
        <h2 className={`vraagje ${nu.van ? 'over' : ''}`}>{nu.van && !stijl.kaal && <img alt="" src={stijl.beeld[nu.van]} />}<span>{tekst}{chat?.chat && <small>Uit {chat.chat}</small>}</span></h2>
        <Regels nu={nu} />
        {nu.uitleg && <p className="hulp uitleg">{nu.uitleg}</p>}
      </>
    )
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
    if (nu.s === 'eind') return <FinaleTelefoon nu={nu} q={q} ik={ik} score={score} spelers={spelers} />
    if (nu.s === 'stand') return <Plek key={nu.s} nu={nu} q={q} scores={data.scores} ik={ik} spelers={spelers} />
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
            <Invullen key={`${key}-${mijn(key)?.door || ''}`} laatste={over === 1} vraag={nu} v={eigen} zet={stuurLijst} vast={nu.vast || nu.lijst.claim || nu.lijst.max} max={nu.lijst.max} levens={nu.lijst.levens?.[ik]} raak={nu.raak ? nu.raak[ik] || '' : null} />
            {nu.lijst.max > 0 && nu.lijst.levens?.[ik] !== 0 && <p className="hulp">Fout kost een leven. Op de tv zie je alleen waar je naam staat.</p>}
            {nu.lijst.claim && <p className="hulp">Wie een antwoord het eerst goed heeft, krijgt het punt. Wat al weg is, staat op de tv.</p>}
          </>
        )
      }
      return (
        <Midden className={`uitslag ${nu.lijst.klaar ? (n > 0 ? 'raak' : 'mis') : ''}`} boven={nu.lijst.klaar && <b className="groot">{getal(teken(n))}</b>} kop={nu.lijst.klaar ? (n > 0 ? 'Lekker!' : 'Helaas') : nu.raak ? 'Dit had je goed' : 'Je antwoorden staan vast'}>
          {nu.raak && eigen ? <Nagekeken nu={nu} v={eigen} raak={nu.raak[ik]} /> : antwoord}
          <p>{nu.lijst.klaar ? '' : 'Kijk naar de tv.'}</p>
        </Midden>
      )
    }
    if (nu.lijst) {
      const { beurt, af } = nu.lijst
      const nog = (nu.lijst.nog || '').split(',').filter(Boolean)
      const erin = nog.includes(ik)
      const tot = beurt && erin ? (nog.indexOf(ik) - nog.indexOf(beurt) + nog.length) % nog.length : 0
      return (
        <Midden key={beurt === ik ? 'jij' : erin ? 'in' : 'uit'} className={beurt === ik && !af ? 'beurt' : !erin && !af ? 'eruit' : ''} boven={<Kop id={af || !beurt ? ik : beurt} maat={170} />} kop={af ? (erin ? zeg('Jij bent nog over!', 'Jullie zijn nog over!') : 'De lijst is klaar') : beurt === ik ? zeg('Jij bent aan de beurt', 'Jullie zijn aan de beurt') : `${naamVan(beurt)} is aan de beurt`}>
          <p>{af ? 'Kijk naar de tv.' : beurt === ik ? 'Noem er één hardop.' : erin ? (tot === 1 ? zeg('Hierna ben jij. Heb je er een?', 'Hierna zijn jullie. Hebben jullie er een?') : zeg(`Nog ${tot} beurten, dan jij. Denk vast na.`, `Nog ${tot} beurten, dan jullie. Denk vast na.`)) : zeg('Jij ligt eruit.', 'Jullie liggen eruit.')}</p>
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
        <Midden className="lees" boven={nu.van ? <Kop id={nu.van} maat={130} /> : prop(nu.prop)} kop={nu.kijkt ? 'Kijk naar de tv' : nu.vraag}>
          <p>{nu.kijkt ? 'Eerst het filmpje, dan de vraag.' : nu.van ? `Denk vast na: wat deed ${naamVan(nu.van)} vanavond?` : STRAKS[nu.soort] || 'Je kunt zo antwoorden.'}</p>
        </Midden>
      )
    }
    if (nu.f === 'open' && nu.vast && nu.soort !== 'teken') {
      return (
        <Definitief key={`${key}-${mijn(key)?.door || ''}`} nu={nu} eigen={eigen} over={over} chat={chat} stuur={(v) => {
          stuur(v)
          if (nu.zeker) bevestig()
        }}>
          {vraagje(nu.vraag)}
        </Definitief>
      )
    }
    if (nu.f === 'open') {
      const klaar = compleet(nu, eigen)
      const metHulp = nu.soort !== 'tekst' && nu.soort !== 'teken' && !nu.zeker
      const opSlot = Boolean(nu.zeker && zeker?.t && klaar)
      return (
        <>
          {vraagje(!nu.geheim ? nu.vraag : geheim ? `Teken: ${geheim}` : 'Vraag de spelleider wat je moet tekenen')}
          {mijn(key)?.door === 'regie' && <p className="hulp boven">De spelleider vulde dit voor je in. Je mag het veranderen.</p>}
          <fieldset disabled={opSlot} className={opSlot ? 'opslot' : ''}>
            <Invullen key={`${key}-${mijn(key)?.door || ''}`} telefoon vast={opSlot} meld={setGetypt} laatste={over === 1 && !opSlot} chat={chat} vraag={nu} v={eigen} zet={stuur} concept={concept} />
          </fieldset>
          {nu.zeker && <Zeker regel={nu.zeker} vast={opSlot} eerder={zeker?.n > 0} klaar={klaar || Boolean(getypt)} bevestig={bevestig} terug={() => zetZeker(null, (zeker?.n || 0) + 1)} />}
          {metHulp && (
            <p className={`hulp opgeslagen ${klaar ? 'ja' : ''}`} key={klaar}>{!eigen ? (nu.soort === 'rang' ? 'Bovenaan staat de meeste.' : 'Tik om te kiezen.') : !klaar ? 'Je bent er nog niet.' : los ? 'Bewaard op je telefoon.' : 'Opgeslagen. Je mag nog wisselen.'}</p>
          )}
          {klaar && !los && <Wachten op={spelers.filter((id) => id !== nu.van && id !== ik && !compleet(nu, q.antw?.[key]?.[id]?.v))} />}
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
      const terug = q.punten?.[`z_${key}_${ik}`]?.punten || 0
      const stemmen = Object.values(q.vast?.[`${key}-stem`] || {}).filter((s) => s.v === ik).length
      const delen = nu.van === ik ? null : delenVanAntwoord(nu, eigen)
      // The only one with points is worth a line, once everyone was judged.
      const raders = spelers.filter((id) => id !== nu.van)
      const enige = n > 0 && raders.length > 2 && raders.every((id) => id === ik || (q.oordeel?.[key]?.[id] != null && !(q.oordeel[key][id] > 0)))
      if (nu.voorbeeld) {
        const raak = delen?.filter((d) => d.ok).length
        return (
          <Midden className="uitslag" kop={!delen || !eigen ? 'Zo werkt het' : raak === delen.length ? 'Goed!' : delen.length > 1 ? `${raak} van de ${delen.length} goed` : 'Mis!'}>
            {delen ? <Nagekeken nu={nu} v={eigen} /> : <>{eigen && <><small>Jouw antwoord</small>{antwoord}</>}<p className="u-goed">{nu.soort === 'wijs' ? 'Meeste stemmen' : 'Goed antwoord'}: {nu.goed}</p></>}
            <p>Dit was een voorbeeld. Hierna telt het.</p>
          </Midden>
        )
      }
      if (n == null) {
        return (
          <Midden className="spanning" kop={nu.vanzelf ? 'Kijk naar de tv' : 'De spelleider geeft zo de punten'}>
            {eigen ? <><small>Jouw antwoord</small>{antwoord}</> : nu.van !== ik && <p>Je had geen antwoord.</p>}
            <i className="puntjes" aria-hidden="true"><i /><i /><i /></i>
          </Midden>
        )
      }
      const toont = delen && nu.van !== ik
      return (
        <Midden key="uitslag" className={`uitslag ${n > 0 ? 'raak' : 'mis'}`} boven={<b className="groot">{getal(teken(n + snel + terug))}</b>} kop={nu.van === ik ? (n > 0 ? 'Lekker!' : 'Helaas') : kopVan(n, delen)}>
          {enige && <p className="enige">Als enige!</p>}
          {snel > 0 && <p><b>{nu.waarom?.[ik]?.includes('als eerste bevestigd') ? 'Als eerste bevestigd' : 'Je was de snelste'}: {getal(teken(snel))}</b></p>}
          {terug < 0 && <p>Antwoord teruggenomen: {teken(terug)}</p>}
          {!eigen && nu.van !== ik && <p>Je had geen antwoord.</p>}
          {toont ? <Nagekeken nu={nu} v={eigen} /> : eigen && <><small>Jouw antwoord</small>{antwoord}</>}
          {nu.waarom?.[ik]?.includes(',') && <p className="waarom">{nu.waarom[ik].replace('door jou gegeven', 'van de spelleider')}</p>}
          {!toont && <p className="u-goed">{nu.van === ik ? `${nu.eigen === 'tekening' ? 'Je tekende' : 'Jouw opdracht'}: ${nu.goed}` : nu.soort === 'teken' ? `${stemmen} ${stemmen === 1 ? 'stem' : 'stemmen'} op jouw tekening` : `${nu.soort === 'wijs' ? 'Meeste stemmen' : 'Goed antwoord'}: ${nu.goed}`}</p>}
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
  // Someone can answer right now: nothing may cover the page.
  const bezig = Boolean(nu) && (Boolean(q.poll) || nu.f === 'open' || nu.f === 'stem' || nu.s === 'inzet' || (nu.f === 'lees' && nu.van === ik) || Boolean(nu.lijst?.typ && !q.gesloten?.[key]))
  const ingevuld = Boolean(nu) && (nu.f === 'stem' ? Boolean(q.antw?.[nu.invoer]?.[ik]) : compleet(nu, key && mijn(key)?.v))
  const waarom = nu?.waarom?.[ik]
  const heelGoed = Boolean(waarom?.includes('alles goed') || (nu?.onthuld && nu.juist?.length > 1 && delenVanAntwoord(nu, mijn(key)?.v).every((d) => d.ok)))
  const chatScherm = bezig && nu.f === 'open' && nu.soort === 'wie' && !q.poll && speelt && eigenaar && !(nu.vast && ingevuld)
  return (
    <main className={`tel kerstnacht ${stijl.klasse || ''} ${over > 0 && over <= 5 && !ingevuld && speelt ? 'haast' : ''}`}>
      <header className="t-kopb">
        {speelt && eigenaar ? (
          <div className="ik">
            <Kop id={ik} maat={46} />
            <Naam id={ik} breed={110} hoog={44} />
            {over > 0 && <Klok key={nu.aftelTot} over={over} />}
            {/* The TV tells how it ended, not this corner. */}
            {data.quiz.nu?.finale !== 'spannend' && <Totaal score={score} klein={bezig} />}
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
          <span className="lees-voor">{over === 10 || over === 5 ? `Nog ${over} tellen` : ''}</span>
        ) : data.fout ? (
          <div className="strook weg">Opslaan lukt niet. Zeg het tegen de spelleider.</div>
        ) : null}
      </div>
      <div className={`ruit ${chatScherm ? 'heel' : ''} ${stem ? 'stemt' : ''}`}>{nu?.voorbeeld && !q.poll && speelt && eigenaar && <p className="t-vb">Voorbeeld, telt niet mee</p>}{inhoud}{stem && <div className="stem">{stem}</div>}</div>
      {nu?.emoji && !q.poll && speelt && eigenaar && <EmojiBalk stuur={(x) => spel.current.emoji(ik, x)} />}
      {speelt && eigenaar && q.grap?.id === ik && <Grap key={q.grap.t} grap={q.grap} verschil={data.verschil} />}
      {speelt && eigenaar && <Punten key={ik} score={score} bekend={data.bekend} klein={bezig} waarom={waarom} vol={heelGoed} />}
    </main>
  )
}
