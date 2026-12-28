// Lets any AI make the quiz: the guide to copy, and a box for what it wrote.
import { useState } from 'react'
import uitleg from '../../../MAAK-EEN-QUIZ.md?raw'
import { leesBestand } from '../spel/inhoud'
import { keurInstellingen } from '../spel/vooraf'

// The small pictures in a quiz are far too long for a talk with an AI. It gets
// a short name for each, and the picture comes back when the quiz does.
const PRENT = /data:image\/[^"\\]{200,}/g
const naamVan = (prent) => {
  let h = 0
  for (let i = 0; i < prent.length; i++) h = (Math.imul(h, 31) + prent.charCodeAt(i)) | 0
  return `data:image/webp;eigen,${(h >>> 0).toString(36)}`
}
const zonderPrenten = (tekst) => tekst.replace(PRENT, naamVan)
const metPrenten = (nieuw, inhoud) => {
  const hier = Object.fromEntries((JSON.stringify(inhoud).match(PRENT) || []).map((p) => [naamVan(p), p]))
  return JSON.parse(JSON.stringify(nieuw), (k, x) => (typeof x === 'string' && x.startsWith('data:image/webp;eigen,') ? hier[x] : x))
}

const kopieer = (tekst) => navigator.clipboard.writeText(tekst)

export default function Hulp({ inhoud, onQuiz }) {
  const [tekst, setTekst] = useState('')
  const [melding, setMelding] = useState('')
  const [fout, setFout] = useState('')
  const opdracht = () => {
    // Pictures of people never go along, and they would be far too long.
    const spelers = inhoud.spelers?.map(({ figuur, ...s }) => (figuur && !figuur.startsWith('data:') ? { ...s, figuur } : s))
    const nu = inhoud.rondes?.length || spelers?.length ? `\n\n---\n\nDit heb ik al. Ga hiermee verder:\n\n${zonderPrenten(JSON.stringify({ ...inhoud, ...(spelers && { spelers }) }, null, 1))}` : ''
    kopieer(`Help mij een pubquiz te maken. Volg de uitleg hieronder en stel me nu je eerste vraag.\n\n${uitleg}${nu}`).then(
      () => setMelding('Gekopieerd. Plak het in een nieuw gesprek met je AI.'),
      () => setMelding('Kopiëren mag niet in deze browser. Open de uitleg hieronder en kopieer hem zelf.')
    )
  }
  const lees = () => {
    try {
      onQuiz(metPrenten(keurInstellingen(leesBestand(tekst)), inhoud))
    } catch (err) {
      setFout(err.message)
    }
  }
  return (
    <section className="bw-hulpvak">
      <h2>Laat een AI helpen</h2>
      <ol>
        <li>
          <p>Kopieer de uitleg en plak hem in een gesprek met Claude, ChatGPT of een andere AI. Die vraagt naar jullie avond, de namen en of je figuren van de spelers wilt, en bedenkt samen met jou de vragen.</p>
          <button type="button" className="hoofd" onClick={opdracht}>Kopieer de uitleg voor je AI</button>
          {melding && <p role="status">{melding}</p>}
          <details><summary>Lees de uitleg</summary><pre>{uitleg}</pre></details>
        </li>
        <li>
          <label className="bw-veld"><span>Plak hier wat je AI aan het eind geeft</span><textarea rows="4" value={tekst} onChange={(e) => { setTekst(e.target.value); setFout('') }} placeholder={'{ "naam": "Onze oudejaarsquiz", ... }'} /></label>
          {fout && (
            <p className="bw-fout">
              {fout}. <button type="button" className="bw-link" onClick={() => kopieer(`Het programma geeft deze fout: "${fout}". Maak de JSON goed en geef hem helemaal opnieuw.`)}>Kopieer dit voor je AI</button>
            </p>
          )}
          <button type="button" disabled={!tekst.trim()} onClick={lees}>Zet in de quizmaker</button>
          <small>Dit vervangt de rondes en spelers die je nu hebt. Eigen plaatjes van spelers blijven staan.</small>
        </li>
      </ol>
    </section>
  )
}
