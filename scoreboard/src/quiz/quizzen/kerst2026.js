// The Christmas quiz of 2026, with sample questions.
//
// This is also the example for a next quiz: copy it, change the rounds and
// questions, and add it in quizzen/index.js. Everything here is public. Real
// chat messages go in a .json file with the same shape, which the director
// loads on the "Quiz" tab.
//
// Kinds of rounds (soort):
//   opdracht  the dinner exercises, one player at a time: the player bets on
//             A, B or C, the others guess. C is one they made up and type
//             themselves                       speler, opdrachten: [A, B]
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
      soort: 'opdracht',
      naam: 'De opdrachten',
      uitleg: 'Wie deed wat tijdens het diner?',
      prop: 'cadeau-rood-dicht',
      decor: 'gordijn',
      vragen: [
        { speler: 'mattias', opdrachten: ['Laat iemand twee keer het zout doorgeven', 'Zeg vijf keer het woord ijsbeer'] },
        { speler: 'thijs', opdrachten: ['Proost op iets dat nog moet gebeuren', 'Vraag drie mensen naar hun lievelingskaas'] },
      ],
    },
    {
      soort: 'wie',
      naam: 'Wie is het gesprek?',
      uitleg: 'Wie stuurde dit in de groepsapp?',
      prop: 'ronde-1',
      decor: 'dorp',
      vragen: [
        {
          berichten: [
            ['niek', 'Ik ben er over vijf minuten'],
            ['ivan', 'Dat zei je een uur geleden ook'],
            ['elise', 'Ik sta hier al met bier'],
            ['niek', 'Ja, maar nu heb ik mijn schoenen aan'],
          ],
        },
        { berichten: [['levi', 'Wie heeft mijn oplader? Ik ga niet boos worden.']] },
        {
          berichten: [
            ['jente', 'Wie neemt het toetje mee?'],
            ['bart', 'Ik neem de rekening mee'],
          ],
        },
      ],
    },
    {
      soort: 'meer',
      naam: 'Boys Wrapped',
      uitleg: 'Eén nummer. Wie had het in de top 100?',
      prop: 'ronde-2',
      decor: 'kanaal',
      vragen: [{ lied: 'Man I Need', artiest: 'Olivia Dean', goed: { jente: 3, thijs: 21, elise: 44 } }],
    },
    {
      soort: 'keuze',
      naam: 'Hoe basic ben jij?',
      uitleg: 'Een top 5 naast die van Nederland en de wereld.',
      prop: 'ronde-3',
      decor: 'takken',
      vragen: [
        {
          vraag: 'Hoe basic is Bart?',
          wie: 'bart',
          top: [['Drake', 15], ['Bruno Mars', 11], ['Taylor Swift', 11], ['Olivia Dean', 5], ['Frank Ocean', 0]],
          opties: ['18', '27', '42', '51'],
          goed: 'C',
        },
        { vraag: 'Welk dier staat niet in de kerststal?', opties: ['Os', 'Ezel', 'Giraffe', 'Schaap'], goed: 'C' },
      ],
    },
    {
      soort: 'rang',
      naam: 'Hoe goed kennen we elkaar?',
      uitleg: 'Zet de groep op volgorde, van meest naar minst.',
      prop: 'boom',
      decor: 'kanaal',
      vragen: [
        {
          vraag: 'Wie heeft de meeste paren schoenen?',
          volgorde: ['elise', 'jente', 'ivan', 'bart', 'niek', 'levi', 'thijs', 'folker', 'mattias'],
          waarden: [31, 28, 17, 12, 9, 7, 6, 5, 4],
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
      soort: 'schets',
      naam: 'Teken het',
      uitleg: 'Iedereen tekent iets anders. De rest raadt wat het is.',
      prop: 'ronde-4',
      decor: 'dorp',
      geheim: {
        ivan: 'Een berg', thijs: 'Een voetbal', jente: 'Een ijsje', levi: 'Een politieauto',
        bart: 'Een spaarvarken', mattias: 'Een skilift', folker: 'Een kampvuur', elise: 'Een schoolbord',
      },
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
