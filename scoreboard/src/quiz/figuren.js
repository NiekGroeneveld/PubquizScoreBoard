// What a player looks like, for a group with its own list of players.
import { op } from './plaatjes'

// Made-up figures that anyone can pick.
export const FIGUREN = op(import.meta.glob('./beeld/figuren/*.webp', { eager: true, import: 'default' }))

const veilig = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
// Without a figure: a shiny balloon in the player's colour.
function ballon({ naam, kleur }) {
  const letter = veilig([...naam.toUpperCase()].slice(0, 1).join('') || '?')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480"><defs><radialGradient id="g" cx=".34" cy=".24" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".2" stop-color="${kleur}"/><stop offset=".7" stop-color="${kleur}"/><stop offset="1" stop-color="#000"/></radialGradient></defs><path d="M240 424q-34 26-6 56" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5"/><path d="M240 398l24 34h-48z" fill="${kleur}"/><path d="M240 22c108 0 182 78 182 184 0 104-92 198-182 198S58 310 58 206C58 100 132 22 240 22z" fill="${kleur}"/><path d="M240 22c108 0 182 78 182 184 0 104-92 198-182 198S58 310 58 206C58 100 132 22 240 22z" fill="url(#g)" opacity=".62"/><ellipse cx="150" cy="116" rx="30" ry="50" transform="rotate(34 150 116)" fill="#fff" opacity=".6"/><g font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="210" text-anchor="middle"><text x="240" y="290" fill="#000" opacity=".35">${letter}</text><text x="240" y="282" fill="#fff">${letter}</text></g></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export const figuurVan = (speler) => FIGUREN[speler.figuur] || (speler.figuur?.startsWith('data:') ? speler.figuur : ballon(speler))
