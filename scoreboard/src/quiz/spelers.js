// The nine players of The Boys Quiz 2026, in their fixed order and colours.
// They are separate from the figures in the database, so other games keep
// their own list. `licht` is the same colour, readable on a dark screen.
export const SPELERS = [
  { id: 'niek', naam: 'Niek', kleur: '#FF2D3A' },
  { id: 'ivan', naam: 'Ivan', kleur: '#1F3F8F', licht: '#7FA2FF' },
  { id: 'thijs', naam: 'Thijs', kleur: '#2FD15B' },
  { id: 'jente', naam: 'Jente', kleur: '#FF7FC0' },
  { id: 'levi', naam: 'Levi', kleur: '#2F7BFF' },
  { id: 'bart', naam: 'Bart', kleur: '#FFD21F' },
  { id: 'mattias', naam: 'Mattias', kleur: '#FF8A1F' },
  { id: 'folker', naam: 'Folker', kleur: '#D9BE8C' },
  { id: 'elise', naam: 'Elise', kleur: '#A45CFF', licht: '#BE8CFF' },
].map((s) => ({ ...s, licht: s.licht || s.kleur }))
