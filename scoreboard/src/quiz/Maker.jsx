// The maker's sign when a phone opens the quiz. The wordmark, the four greens and
// the way the bars rise are those of the Overload app ("Made by").
import { useEffect, useState } from 'react'
import woord from './beeld/groeneveld-software.webp'

const DUUR = 2200

const Balkjes = () => [0, 1, 2, 3].map((n) => <i key={n} style={{ '--n': n }} />)

// "haast": a question is open, so the player gets the page at once.
export default function Maker({ haast }) {
  const [stap, setStap] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setStap('gaat'), DUUR)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {
    if (stap !== 'gaat') return
    const t = setTimeout(() => setStap('weg'), 350)
    return () => clearTimeout(t)
  }, [stap])
  if (haast || stap === 'weg') return null
  return (
    <div className={`maker ${stap}`} role="img" aria-label="Made by Groeneveld Software" onClick={() => setStap('weg')}>
      <small>Made by</small>
      <div>
        <img src={woord} alt="" />
        <span><Balkjes /></span>
      </div>
    </div>
  )
}

// Loading in the style of the quiz: four candy canes that rise like those bars.
export const Laden = () => (
  <span className="laad" aria-hidden="true"><Balkjes /></span>
)
