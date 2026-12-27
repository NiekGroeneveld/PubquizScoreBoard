// The Christmas quiz of 2026, with made-up sample questions. They name nobody
// from the group.
//
// This is also the example for a next quiz: copy it, change the rounds and
// questions, and add it in quizzen/index.js. Everything here is public. Real
// chat messages go in a .json file with the same shape, which the director
// loads on the "Quiz" tab.
//
// Kinds of rounds (soort):
//   opdracht  the dinner exercises, one player at a time: the player says which
//             one of the card they did, the others guess it. The letter after
//             the last one is their own idea, which they type themselves
//                                              speler, opdrachten: [A, B, C]
//   wie       chat messages, who sent which colour   berichten: [[player, text, time?, photo?], ...],
//             chat: the name of the group, on the TV from the start,
//             noot: a remark with the answer. ||This|| is blurred until then.
//             No more than four people.
//   meer      pick everyone who fits                 lied, artiest, goed: { player: rank }
//   keuze     multiple choice, 2 to 6 options        vraag, opties, goed: 'A'
//             goed: ['A', 'C', 'E'] asks for that many answers; one short
//             gives half the points
//   tekst     type the answer                        vraag, goed, ook: [other spellings]
//   rang      put people in order                    vraag, volgorde: [most, ..., least], waarden
//             volgorde can also hold 3 to 6 words. balken: true shows the
//             amounts as bars to drag onto, ongeveer: true says "ongeveer"
//   schets    everyone draws a secret subject, then each drawing is guessed
//             geheim: { player: subject } on the round, no vragen
//   teken     everyone draws the same, then votes    vraag
//   wijs      vote for a person, the majority wins   vraag
//   lijst     one list for everyone: name one in turn, wrong is out
//             vraag, lijst: [{ naam, hint, getal }, ...], hint is on the TV
//             from the start; on the round: bonus (2) for the last one in
//   video     a video that stops, then the answer      vraag, bestand, goed,
//             opties, stop (seconds). antwoordfoto: a photo or another
//             video with the answer
//   orde      a game in another app: the director taps the final order
// Optional per round: punten (2), uitleg, prop and decor (pictures of the
// theme), inzet: true (stake points first), nakijken: 'knop' or 'hand'.
// kleur: { accent, op, titel }: the round's own colours as #rrggbb (op is the
// text on the accent), beeld: a picture for every question of the round.
// Optional per question: beeld, a photo the director picks under "Quiz", like
// the videos, and beeldantwoord, another one with the right answer.
// uitleg: a small line under the question.
// soort: 'tekst' or 'keuze' mixes typing and multiple choice in one round.
// Optional for keuze: wie and top, a player with a top 5 next to the options.
export default {
  naam: 'Kerstquiz 2026',
  thema: 'kerstnacht',
  spelleider: 'niek',
  voorbeeld: true,
  rondes: [
    {
      soort: 'keuze',
      naam: 'Kersttrivia',
      uitleg: 'Kies het goede antwoord.',
      prop: 'ronde-3',
      decor: 'takken',
      vragen: [
        { vraag: 'Welk dier staat niet in de kerststal?', opties: ['Os', 'Ezel', 'Giraffe', 'Schaap'], goed: 'C' },
        { vraag: 'Welke drie horen bij de rendieren van de Kerstman?', opties: ['Dasher', 'Bello', 'Comet', 'Minoes', 'Vixen'], goed: ['A', 'C', 'E'] },
        { soort: 'tekst', vraag: 'Welke kleur heeft de neus van Rudolf?', goed: 'Rood', ook: ['Rode'] },
      ],
    },
    {
      soort: 'rang',
      naam: 'Meer of minder',
      uitleg: 'Zet ze op volgorde, van meest naar minst.',
      prop: 'boom',
      decor: 'kanaal',
      vragen: [
        {
          vraag: 'Wat ging er bij dit verzonnen diner het hardst doorheen?',
          volgorde: ['Aardappels', 'Stoofpeertjes', 'Rollade', 'Spruitjes'],
          waarden: [48, 31, 22, 3],
          balken: true,
        },
      ],
    },
    {
      soort: 'lijst',
      naam: 'Maak de lijst af',
      uitleg: 'Om de beurt noem je er één. Fout is eruit.',
      prop: 'ronde-3',
      decor: 'gordijn',
      vragen: [
        {
          vraag: 'Welke kerstnummers zijn dit?',
          lijst: [
            { naam: 'All I Want for Christmas Is You', hint: 'Mariah Carey' },
            { naam: 'Last Christmas', hint: 'Wham!' },
            { naam: 'Driving Home for Christmas', hint: 'Chris Rea' },
            { naam: 'Merry Xmas Everybody', hint: 'Slade' },
            { naam: 'Feliz Navidad', hint: 'José Feliciano' },
            { naam: 'Santa Tell Me', hint: 'Ariana Grande' },
            { naam: 'Rockin’ Around the Christmas Tree', hint: 'Brenda Lee' },
            { naam: 'Flappie', hint: 'Youp van ’t Hek' },
            { naam: 'Jingle Bell Rock', hint: 'Bobby Helms' },
            { naam: 'Wonderful Christmastime', hint: 'Paul McCartney' },
          ],
        },
        {
          vraag: 'Wat zijn de twaalf provincies van Nederland?',
          lijst: ['Groningen', 'Friesland', 'Drenthe', 'Overijssel', 'Flevoland', 'Gelderland', 'Utrecht', 'Noord-Holland', 'Zuid-Holland', 'Zeeland', 'Noord-Brabant', 'Limburg'],
        },
      ],
    },
    {
      soort: 'teken',
      naam: 'Teken het',
      uitleg: 'Iedereen tekent hetzelfde. De mooiste krijgt de punten.',
      prop: 'ronde-4',
      decor: 'dorp',
      vragen: [{ vraag: 'Teken een sneeuwpop die te laat is' }],
    },
    {
      soort: 'orde',
      naam: 'Quiplash',
      uitleg: 'Pak je telefoon en ga naar jackbox.tv.',
      prop: 'ronde-5',
      decor: 'gordijn',
    },
  ],
}
