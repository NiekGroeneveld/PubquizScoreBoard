// The questions on the slides.
//
// The repository and the site are public, so real messages from the group chat
// do not belong here. They go in a file with this same shape, loaded on the
// quiz computer with "Vragen laden". That computer remembers them, also
// without internet.
import { SPELERS } from './spelers'

const SLEUTEL = 'boysquiz:vragen'
export const MAX_AFZENDERS = 3

export const VOORBEELD = {
  voorbeeld: true,
  rondes: [
    {
      soort: 'gesprek',
      titel: 'Wie is het gesprek?',
      uitleg: 'Wie stuurde dit in de groepsapp?',
      punten: 10,
      vragen: [
        {
          berichten: [
            ['niek', 'Ik ben er over vijf minuten'],
            ['ivan', 'Dat zei je een uur geleden ook'],
            ['niek', 'Ja, maar nu heb ik mijn schoenen aan'],
          ],
        },
        { berichten: [['levi', 'Wie heeft mijn oplader? Ik ga niet boos worden.']] },
        {
          berichten: [
            ['jente', 'Wie neemt het toetje mee?'],
            ['bart', 'Ik neem de rekening mee'],
            ['folker', 'Ik neem honger mee'],
          ],
        },
        {
          berichten: [
            ['thijs', 'Iemand nog wakker?'],
            ['thijs', 'Laat maar, het is half negen'],
          ],
        },
        {
          berichten: [
            ['elise', 'We eten om 18.00 uur'],
            ['mattias', 'Echt 18.00 uur of onze 18.00 uur?'],
            ['elise', '18.00 uur'],
          ],
        },
      ],
    },
  ],
}

// Senders in order of appearance: this is also the order of the gifts.
export const afzenders = (vraag) => [...new Set(vraag.berichten.map(([wie]) => wie))]

// Checks everything up front, so a typo shows now and not halfway the evening.
export function controleer(inhoud) {
  if (!Array.isArray(inhoud?.rondes) || !inhoud.rondes.length) throw new Error('er staan geen rondes in')
  inhoud.rondes.forEach((ronde, r) => {
    const waar = `ronde ${r + 1}`
    if (ronde?.soort !== 'gesprek') throw new Error(`${waar} heeft een onbekende soort`)
    if (typeof ronde.titel !== 'string' || !ronde.titel) throw new Error(`${waar} heeft geen titel`)
    if (!Number.isFinite(ronde.punten)) throw new Error(`bij ${waar} staan geen punten`)
    if (!Array.isArray(ronde.vragen) || !ronde.vragen.length) throw new Error(`${waar} heeft geen vragen`)
    ronde.vragen.forEach((vraag, v) => {
      const plek = `${waar}, vraag ${v + 1}`
      if (!Array.isArray(vraag?.berichten) || !vraag.berichten.length) throw new Error(`${plek} heeft geen berichten`)
      for (const bericht of vraag.berichten) {
        const [wie, tekst] = Array.isArray(bericht) ? bericht : []
        if (!SPELERS.some((s) => s.id === wie)) throw new Error(`${plek}: "${wie}" is geen speler`)
        if (typeof tekst !== 'string' || !tekst.trim()) throw new Error(`${plek} heeft een leeg bericht`)
      }
      if (afzenders(vraag).length > MAX_AFZENDERS) throw new Error(`${plek} heeft meer dan ${MAX_AFZENDERS} afzenders`)
    })
  })
  return inhoud
}

export function leesVragen() {
  try {
    const tekst = localStorage.getItem(SLEUTEL)
    return tekst ? controleer(JSON.parse(tekst)) : VOORBEELD
  } catch (err) {
    console.error('Could not read the saved questions:', err)
    return VOORBEELD
  }
}

export function laadVragen(tekst) {
  let inhoud
  try {
    inhoud = JSON.parse(tekst)
  } catch {
    throw new Error('dit is geen vragenbestand')
  }
  controleer(inhoud)
  localStorage.setItem(SLEUTEL, JSON.stringify(inhoud))
  return inhoud
}
