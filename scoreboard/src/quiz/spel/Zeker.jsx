import { useEffect, useState } from 'react'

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
