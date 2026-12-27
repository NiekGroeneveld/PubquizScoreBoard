import { useEffect, useState } from 'react'

// Seconds left until a moment in server time, or 0.
export function useKlok(tot, verschil) {
  const reken = () => (tot ? Math.max(0, Math.ceil((tot - Date.now() - verschil) / 1000)) : 0)
  const [, tik] = useState(0)
  useEffect(() => {
    if (!tot) return
    const t = setInterval(() => tik((n) => n + 1), 250)
    return () => clearInterval(t)
  }, [tot])
  return reken()
}
