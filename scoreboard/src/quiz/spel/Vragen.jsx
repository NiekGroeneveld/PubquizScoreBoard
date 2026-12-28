// All questions that are loaded, with their answers. From here the director
// goes to any of them, skips one, or looks back at one that was played.
import { puntenVan } from './afspraken'
import { useState } from 'react'
import { naamVan } from './Beeld'
import { bestandenVan } from './media'
import { FILM, goedTekst } from './loop'

const watIs = (vraag) =>
  vraag.van ? naamVan(vraag.van) : vraag.geheim ? 'Iedereen tekent' : vraag.lied ? `${vraag.lied}, ${vraag.artiest}` : vraag.hints ? `Hints: ${(vraag.hintnamen || vraag.hints).join(', ')}` : vraag.berichten ? vraag.berichten.map((b) => b[1]).filter(Boolean).join(' / ') : vraag.vraag

// The answer as far as it is known before anyone played.
function antwoordVan(vraag) {
  if (vraag.opdrachten) return vraag.opdrachten.map((o, i) => `${'ABC'[i]}: ${o}`).join('. ')
  if (vraag.regels) return vraag.regels.map((x) => x.naam).join(', ')
  if (vraag.soort === 'wijs' || vraag.geheim) return ''
  return goedTekst({ vraag }, naamVan)
}

export default function Vragen({ b, acties, onKijk, onHeen }) {
  const { quiz } = b
  const nu = b.st.r ?? -1
  const [zoek, setZoek] = useState('')
  const { over = {}, gesloten = {}, lijst = {} } = b.data.quiz
  const naar = (f) => {
    acties.spring(quiz.loop.findIndex(f))
    onHeen()
  }
  const geweest = new Map(acties.geweest().map((i) => [quiz.rondes[quiz.loop[i].r].vragen[quiz.loop[i].q].key, i]))
  const past = (tekst) => tekst.toLowerCase().includes(zoek.trim().toLowerCase())
  const los = [['omslag', 'Opening'], ['join', 'Meedoen'], ['eind', 'Einduitslag']]
  return (
    <div className="r-vragen">
      <div className="r-zoek">
        <input type="search" aria-label="Zoek een vraag" placeholder="Zoek een vraag of antwoord" value={zoek} onChange={(e) => setZoek(e.target.value)} />
        <span className="r-ga">
          {los.map(([s, naam]) => (
            <button key={s} type="button" aria-current={b.st.s === s ? 'step' : undefined} onClick={() => naar((st) => st.s === s)}>{naam}</button>
          ))}
        </span>
      </div>
      {quiz.rondes.map((ronde, r) => {
        const rij = ronde.vragen.filter((v) => !zoek.trim() || past(`${watIs(v)} ${antwoordVan(v)}`))
        if (zoek.trim() && !rij.length) return null
        const klaar = ronde.vragen.filter((v) => gesloten[v.key] || lijst[v.key]?.klaar).length
        return (
          <details key={`${r}-${nu === r}-${Boolean(zoek.trim())}`} open={nu === r || Boolean(zoek.trim())}>
            <summary>
              <b>{ronde.nummer}. {ronde.naam}</b>
              {ronde.vragen.length > 0 && <span>{klaar} van {ronde.vragen.length} gespeeld</span>}
            </summary>
            <ul className="r-ga">
              <li className="kop">
                <span className="v-tekst">{ronde.regelMet(puntenVan(b.inst, ronde, r))}</span>
                <button type="button" className="heen" onClick={() => naar((st) => st.s === 'ronde' && st.r === r)}>Begin {ronde.naam}</button>
              </li>
              {rij.map((v) => {
                const hier = b.vraag?.key === v.key
                const terug = geweest.get(v.key)
                const films = bestandenVan(v).some((n) => FILM.test(n))
                return (
                  <li key={v.key} className={`in ${hier ? 'hier' : ''} ${over[v.key] ? 'over' : ''}`}>
                    <span className="v-tekst">
                      <small>{v.van || v.geheim ? '' : `Vraag ${v.nummer}. `}{hier ? 'Nu op tv' : over[v.key] ? 'Overgeslagen' : gesloten[v.key] ? 'Geweest' : ''}{films ? ' Filmpje' : ''}</small>
                      <b>{watIs(v)}</b>
                      <span>{antwoordVan(v)}</span>
                    </span>
                    {terug != null && <button type="button" onClick={() => onKijk(terug)}>Kijk terug</button>}
                    {!hier && <button type="button" aria-pressed={Boolean(over[v.key])} onClick={() => acties.overslaan(v.key, !over[v.key])}>{over[v.key] ? 'Doe toch mee' : 'Sla over'}</button>}
                    <button type="button" className="heen" disabled={Boolean(over[v.key])} onClick={() => naar((st) => st.s === (ronde.inzet ? 'inzet' : 'vraag') && st.r === r && ronde.vragen[st.q].key === v.key)}>Ga hierheen</button>
                  </li>
                )
              })}
              {quiz.loop.some((st) => st.s === 'stand' && st.r === r) && (
                <li>
                  <span className="v-tekst">Tussenstand</span>
                  <button type="button" className="heen" onClick={() => naar((st) => st.s === 'stand' && st.r === r)}>Toon de tussenstand</button>
                </li>
              )}
            </ul>
          </details>
        )
      })}
    </div>
  )
}
