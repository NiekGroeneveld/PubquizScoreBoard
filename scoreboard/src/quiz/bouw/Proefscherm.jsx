// The TV or a phone inside the maker. The page around it (Proef.jsx) holds the
// evening; this frame only draws it, at the real size of such a screen.
import { useMemo, useRef, useSyncExternalStore } from 'react'
import { SPELERS, zetSpelers } from '../spelers'
import { metGasten, stijlVoor } from '../stijlen'
import { naamVan, Thema } from '../spel/Beeld'
import { maakBeeld, maakQuiz, REGIE } from '../spel/loop'
import Telefoon from '../spel/Telefoon'
import Tv from '../spel/Tv'

const bron = window.parent.boysProef
const JOIN = new URL('./', window.location.href).toString()

export default function Proefscherm({ mode }) {
  const { inhoud, data, thema } = useSyncExternalStore(bron.luister, bron.lees)
  const [stijl, quiz] = useMemo(() => {
    zetSpelers(inhoud.spelers)
    const st = stijlVoor(thema, inhoud.iconen === false)
    metGasten(st, inhoud.gasten)
    return [{ stijl: st }, maakQuiz(inhoud, naamVan)]
  }, [inhoud, thema])
  const spel = useRef({ wijzig: bron.wijzig, aanwezig() {}, pong() {}, emoji() {} })
  return (
    <Thema.Provider value={stijl}>
      {mode === 'tv' ? <Tv b={maakBeeld(quiz, data, SPELERS.map((s) => s.id), { ...REGIE, ...data.quiz.regie })} joinUrl={JOIN} /> : <Telefoon gameId="proef" data={data} quiz={spel} />}
    </Thema.Provider>
  )
}
