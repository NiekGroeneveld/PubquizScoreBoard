// The Christmas quiz of 2026, with sample questions.
//
// This is also the example for a next quiz: copy it, change the rounds and
// questions, and add it in quizzen/index.js. Everything here is public. Real
// chat messages go in a .json file with the same shape, which the director
// loads on the "Quiz" tab.
//
// Kinds of rounds (soort):
//   wie     chat messages, who sent which colour   berichten: [[player, text], ...]
//   meer    pick everyone who fits                 lied, artiest, goed: { player: rank }
//   keuze   multiple choice, 2 to 4 options        vraag, opties, goed: 'A'
//   wijs    vote for a person, the majority wins   vraag
//   tekst   type the answer                        vraag, goed, ook: [other spellings]
//   teken   draw, then vote                        vraag
//   missies the dinner missions, no questions
// Optional per round: punten, uitleg, prop and decor (pictures of the theme),
// inzet: true (stake points first), nakijken: 'knop' or 'hand'.
export default {
  naam: 'Kerstquiz 2026',
  thema: 'kerstnacht',
  spelleider: 'niek',
  voorbeeld: true,
  rondes: [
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
      ],
    },
    {
      soort: 'wijs',
      naam: 'Wijs maar aan',
      uitleg: 'De meeste stemmen gelden.',
      prop: 'ronde-4',
      decor: 'gordijn',
      vragen: [{ vraag: 'Wie raakt als eerste de weg kwijt in de IKEA?' }],
    },
    {
      soort: 'teken',
      naam: 'Teken het',
      uitleg: 'Teken met je vinger. De mooiste wint, of de slechtste.',
      prop: 'boom',
      decor: 'dorp',
      vragen: [{ vraag: 'Een rendier dat te veel glühwein op heeft' }],
    },
    { soort: 'missies' },
    {
      soort: 'tekst',
      naam: 'Slotknal',
      uitleg: 'Zet je punten in voor de laatste vraag.',
      prop: 'ronde-5',
      decor: 'gordijn',
      inzet: true,
      vragen: [{ vraag: 'Welk nummer was in 2026 het grootst in Nederland?', goed: 'I Just Might, Bruno Mars', ook: ['I Just Might'] }],
    },
  ],
}
