// Checks a quiz up front, so a typo shows now and not halfway the evening.
// scripts/controleer-quiz.mjs does the same outside the browser.
import { isEmoji } from '../emoji'
import { LETTERNAMEN } from '../lettertypes'
import { isKleur, isPlaatje, maakId, MAX_NAAM, MAX_SPELERS, MIN_SPELERS, spelersVan } from '../spelers'
import { goedeLetters, letter, SOORTEN, soortVan } from './soorten'

const MAX_AFZENDERS = 4
const isTekst = (t) => typeof t === 'string' && t.trim() !== ''

const isBestand = (t) => /\.[a-z0-9]{2,5}$/i.test(t)
export const HINTS = [2, 3, 4]

// Gives every player an id, so a file only needs names.
export function klaar(inhoud) {
  if (!Array.isArray(inhoud?.spelers)) return inhoud
  const ids = []
  const spelers = inhoud.spelers.map((s) => {
    if (!s || typeof s !== 'object') return s
    const id = s.id ?? maakId(s.naam ?? '', ids)
    ids.push(id)
    return { ...s, id }
  })
  return { ...inhoud, spelers }
}

// `platen` and `figuren`: the names of the pictures that come with the program.
export function controleer(inhoud, { platen = [], figuren = [] } = {}) {
  const eis = (goed, waar, wat) => {
    if (!goed) throw new Error(`${waar}: ${wat}`)
  }
  if (inhoud?.spelers != null) {
    const lijst = inhoud.spelers
    eis(Array.isArray(lijst) && lijst.length >= MIN_SPELERS && lijst.length <= MAX_SPELERS, 'Spelers', `geef ${MIN_SPELERS} tot ${MAX_SPELERS} spelers`)
    lijst.forEach((s, i) => {
      const waar = `Speler ${i + 1}`
      eis(isTekst(s?.naam), waar, 'geen naam')
      eis(s.naam.trim().length <= MAX_NAAM, waar, `"${s.naam}" is langer dan ${MAX_NAAM} tekens`)
      eis(/^[a-z][a-z0-9]{0,17}$/.test(s.id), waar, `id "${s.id}" mag alleen kleine letters en cijfers hebben`)
      eis(lijst.findIndex((x) => x.id === s.id) === i, waar, `"${s.id}" staat er twee keer in`)
      eis(s.kleur == null || isKleur(s.kleur), waar, 'geef kleur als #rrggbb')
      eis(s.letter == null || LETTERNAMEN.includes(s.letter), waar, `lettertype "${s.letter}" bestaat niet. Kies uit: ${LETTERNAMEN.join(', ')}`)
      eis(s.figuur == null || isPlaatje(s.figuur) || figuren.includes(s.figuur), waar, `figuur "${String(s.figuur).slice(0, 30)}" bestaat niet. Kies uit: ${figuren.join(', ')}`)
    })
  }
  const spelers = spelersVan(inhoud)
  const isSpeler = (id) => spelers.some((s) => s.id === id)
  const speler = (id, waar) => eis(isSpeler(id), waar, `"${id}" is geen speler. Kies uit: ${spelers.map((s) => s.id).join(', ')}`)
  // A picture is a file on the computer, or one that comes with the program.
  const plaatje = (x) => isTekst(x) && (isBestand(x) || platen.includes(x))
  eis(inhoud?.iconen == null || typeof inhoud.iconen === 'boolean', 'Iconen', 'geef true of false')
  eis(inhoud?.teams == null || typeof inhoud.teams === 'boolean', 'Teams', 'geef true of false')
  eis(inhoud?.titel == null || isTekst(inhoud.titel), 'Titel', 'is geen tekst')
  if (!Array.isArray(inhoud?.rondes) || !inhoud.rondes.length) throw new Error('Er staan geen rondes in')
  const spotify = (link) => link == null || /^https:\/\/open\.spotify\.com\/[\w/-]+/.test(link)
  eis(spotify(inhoud.muziek), 'Muziek', 'geef een link van open.spotify.com')
  eis(inhoud.gasten == null || (Array.isArray(inhoud.gasten) && inhoud.gasten.every((g) => isTekst(g?.naam) && /^[a-z][a-z0-9]{0,17}$/.test(g.id) && !isSpeler(g.id))), 'Gasten', 'geef iedere gast een naam en een eigen id')
  if (inhoud.spelleider) speler(inhoud.spelleider, 'Spelleider')
  inhoud.rondes.forEach((ronde, r) => {
    const waar = `Ronde ${r + 1}`
    eis(SOORTEN.includes(ronde?.soort), waar, `onbekende soort "${ronde?.soort}"`)
    eis(isTekst(ronde.naam), waar, 'geen naam')
    eis(ronde.punten == null || Number.isFinite(ronde.punten), waar, 'punten is geen getal')
    eis(ronde.beeld == null || isTekst(ronde.beeld), waar, 'beeld is geen bestandsnaam')
    eis(ronde.kleur == null || ['accent', 'op', 'titel'].every((k) => /^#[0-9a-f]{6}$/i.test(ronde.kleur[k])), waar, 'geef bij kleur accent, op en titel als #rrggbb')
    for (const v of ronde.vragen || []) eis(v?.maal == null || (Number.isInteger(v.maal) && v.maal > 0), waar, 'maal is geen heel getal')
    for (const k of ['bonus', 'alles', 'naast', 'beurt']) eis(ronde[k] == null || Number.isFinite(ronde[k]), waar, `${k} is geen getal`)
    eis(!ronde.inzet || ronde.soort === 'tekst' || ronde.soort === 'keuze', waar, 'inzetten kan alleen bij typen en meerkeuze')
    if (ronde.soort === 'orde') return
    if (ronde.soort === 'schets') {
      eis(ronde.geheim && Object.keys(ronde.geheim).length, waar, 'niemand heeft iets om te tekenen')
      for (const [id, tekst] of Object.entries(ronde.geheim)) {
        speler(id, waar)
        eis(isTekst(tekst), waar, `geen onderwerp voor ${id}`)
      }
      return
    }
    eis(Array.isArray(ronde.vragen) && ronde.vragen.length, waar, 'geen vragen')
    const keur = (ronde, v, plek) => {
      eis([v.beeld, v.beeldantwoord].every((x) => x == null || isTekst(x)), plek, 'beeld is geen bestandsnaam')
      eis(spotify(v.spotify), plek, 'geef bij spotify een link van open.spotify.com')
      eis(v.noot == null || isTekst(v.noot), plek, 'noot is geen tekst')
      if (ronde.soort === 'wie') {
        eis(Array.isArray(v.berichten) && v.berichten.length, plek, 'geen berichten')
        eis(v.chat == null || isTekst(v.chat), plek, 'chat is geen naam van een groep')
        for (const b of v.berichten) {
          eis(Array.isArray(b) && (isTekst(b[1]) || isTekst(b[3])), plek, 'een bericht zonder tekst')
          eis(b[3] == null || isTekst(b[3]), plek, 'de foto bij een bericht is geen bestandsnaam')
          eis(b[2] == null || isTekst(b[2]), plek, 'de tijd van een bericht is geen tekst')
          if (!v.namen?.includes(b[0])) speler(b[0], plek)
        }
        eis(v.namen == null || (Array.isArray(v.namen) && v.namen.length > 1), plek, 'namen is geen lijst')
        for (const id of v.namen || []) if (!inhoud.gasten?.some((g) => g?.id === id)) speler(id, plek)
        eis(new Set(v.berichten.map((b) => b[0])).size <= MAX_AFZENDERS, plek, `meer dan ${MAX_AFZENDERS} afzenders`)
        return
      }
      if (ronde.soort === 'meer') {
        eis(isTekst(v.lied), plek, 'geen nummer')
        eis(v.hoes == null || /^https:\/\/[\w.-]+\.(spotifycdn\.com|scdn\.co)\//.test(v.hoes), plek, 'hoes is geen link naar een albumhoes van Spotify')
        eis(v.goed && Object.keys(v.goed).length, plek, 'niemand had dit nummer')
        for (const [id, n] of Object.entries(v.goed)) {
          speler(id, plek)
          eis(Number.isFinite(n), plek, `geen plek voor ${id}`)
        }
        return
      }
      if (ronde.soort === 'opdracht') {
        speler(v.speler, plek)
        eis(Array.isArray(v.opdrachten) && [2, 3].includes(v.opdrachten.length) && v.opdrachten.every(isTekst), plek, 'geef twee of drie opdrachten')
        return
      }
      if (ronde.soort === 'hints') {
        eis(Array.isArray(v.hints) && HINTS.includes(v.hints.length), plek, 'geef drie hints (twee of vier mag ook)')
        for (const x of v.hints) eis(plaatje(x) || isEmoji(x), plek, `hint "${x}" is geen bestandsnaam, geen emoji en geen plaatje van het programma. Kies uit: ${platen.join(', ')}`)
        eis(v.hintnamen == null || (Array.isArray(v.hintnamen) && v.hintnamen.length === v.hints.length && v.hintnamen.every(isTekst)), plek, 'geef bij hintnamen net zoveel woorden als hints')
        eis(v.vraag == null || isTekst(v.vraag), plek, 'vraag is geen tekst')
        eis(isTekst(v.goed), plek, 'geen goed antwoord')
      } else eis(isTekst(v.vraag), plek, 'geen vraag')
      eis(v.ook == null || (Array.isArray(v.ook) && v.ook.every(isTekst)), plek, 'ook is geen lijst met antwoorden')
      eis(v.uitleg == null || isTekst(v.uitleg), plek, 'uitleg is geen tekst')
      eis(v.plaatje == null || /^data:image\/(png|jpeg|webp|svg\+xml)[;,]/.test(v.plaatje), plek, 'plaatje is geen data:image')
      if (ronde.soort === 'video' || ronde.soort === 'foto') {
        const bestanden = v.bestanden || [v.bestand]
        eis(Array.isArray(bestanden) && bestanden.every(isTekst), plek, 'geen bestand')
        eis(v.stop == null || v.stop > 0, plek, 'stop is geen aantal seconden')
        eis(v.begin == null || (v.begin >= 0 && (v.stop == null || v.begin < v.stop)), plek, 'begin moet een aantal seconden voor stop zijn')
        eis([v.antwoordbegin, v.antwoordstop].every((n) => n == null || n >= 0), plek, 'antwoordbegin en antwoordstop zijn seconden')
        const deel = (n) => Number.isFinite(n) && n >= 0 && n <= 1
        eis(v.bal == null || typeof v.bal === 'boolean' || (deel(v.bal.x) && deel(v.bal.y) && deel(v.bal.r)), plek, 'geef bij bal x, y en r tussen 0 en 1')
        eis(v.zoom == null || (typeof v.zoom === 'object' && (v.zoom.maal == null || (deel(v.zoom.x) && deel(v.zoom.y) && v.zoom.maal > 1))), plek, 'geef bij zoom x en y tussen 0 en 1, en maal')
        eis(v.stil == null || typeof v.stil === 'boolean' || isTekst(v.stil), plek, 'stil is true, "kerst" of een muziekbestand')
        eis(v.antwoord == null || v.antwoord === 'opnieuw', plek, 'antwoord kan alleen "opnieuw" zijn')
        eis(v.antwoordfoto == null || isTekst(v.antwoordfoto), plek, 'antwoordfoto is geen bestandsnaam')
        const opties = v.opties || (v.bestanden && bestanden)
        eis(opties ? opties.some((_, n) => letter(n) === v.goed) : [v.goed].flat().every(isTekst), plek, 'geen goed antwoord')
        return
      }
      if (ronde.soort === 'lijst') {
        eis(Array.isArray(v.lijst) && v.lijst.length > 1 && v.lijst.length <= 20, plek, 'geef een lijst van 2 tot 20 antwoorden')
        for (const x of v.lijst) {
          eis(isTekst(x) || isTekst(x?.naam), plek, 'een antwoord zonder naam')
          eis(['hint', 'getal'].every((k) => x[k] == null || isTekst(x[k])), plek, 'hint en getal zijn tekst')
        }
      }
      if (ronde.soort === 'rang') {
        eis(Array.isArray(v.volgorde) && v.volgorde.length > 2 && new Set(v.volgorde).size === v.volgorde.length, plek, 'geef een volgorde zonder dubbele namen')
        // People, or words. One wrong name between people is a mistake.
        const mensen = v.volgorde.filter(isSpeler).length
        if (mensen) for (const id of v.volgorde) speler(id, plek)
        else eis(v.volgorde.every(isTekst) && v.volgorde.length < 7, plek, 'geef 3 tot 6 woorden')
        eis(v.waarden == null || (Array.isArray(v.waarden) && v.waarden.length === v.volgorde.length), plek, 'geef bij elke plek een getal')
        eis(!v.balken || v.waarden?.every((n, i) => n > 0 && (!i || n <= v.waarden[i - 1])), plek, 'voor balken zijn getallen van hoog naar laag nodig')
      }
      if (soortVan(ronde, v) === 'tekst') eis(isTekst(v.goed), plek, 'geen goed antwoord')
      if (soortVan(ronde, v) === 'keuze') {
        eis(Array.isArray(v.opties) && v.opties.length > 1 && v.opties.length < 7 && v.opties.every(isTekst), plek, 'geef 2 tot 6 opties')
        const goed = goedeLetters(v)
        eis(goed.length && new Set(goed).size === goed.length, plek, 'geen goed antwoord')
        for (const x of goed) eis(v.opties.some((_, n) => letter(n) === x), plek, `"${x}" is geen optie`)
        if (v.wie) speler(v.wie, plek)
      }
    }
    ronde.vragen.forEach((v, i) => keur(ronde, v, `${waar}, vraag ${i + 1}`))
    // Examples: like the questions, but `iedereen` and `meeste` need no answer.
    eis(ronde.voorbeeld == null || Array.isArray(ronde.voorbeeld), waar, 'voorbeeld is geen lijst van vragen')
    for (const [i, v] of (ronde.voorbeeld || []).entries()) {
      const plek = `${waar}, voorbeeld ${i + 1}`
      const soort = v?.soort || ronde.soort
      eis(['wie', 'meer', 'keuze', 'wijs', 'tekst', 'rang', 'lijst', 'video', 'foto'].includes(soort), plek, `een voorbeeld kan niet van de soort "${soort}" zijn`)
      eis(v.vorm == null || (soort === 'lijst' && ['beurt', 'typ'].includes(v.vorm)), plek, 'vorm is "beurt" of "typ", bij een lijst')
      const los = { ...v, ...(v.iedereen && { goed: { [spelers[0].id]: 1 } }), ...(v.meeste && Array.isArray(v.berichten) && { berichten: v.berichten.map((b) => [spelers[0].id, ...b.slice(1)]) }) }
      keur({ ...ronde, soort }, los, plek)
    }
  })
  return inhoud
}
