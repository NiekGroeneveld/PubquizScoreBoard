// An example Christmas quiz with made-up players, without files of your own.
// How a quiz is written: MAAK-EEN-QUIZ.md.
const roze = { accent: '#FF5FA8', op: '#2B0016', titel: '#FFD3E8' }
const groen = { accent: '#1ED760', op: '#03240F', titel: '#CFFFE0' }
const blauw = { accent: '#4FA8FF', op: '#04162B', titel: '#D5EAFF' }

export default {
  naam: 'Kerstquiz',
  titel: 'De Grote Kerstquiz',
  thema: 'kersttrui',
  voorbeeld: true,
  spelers: [
    { id: 'lotte', naam: 'Lotte', kleur: '#FFD21F', figuur: 'greta' },
    { id: 'sem', naam: 'Sem', kleur: '#3D8BFF', figuur: 'milan' },
    { id: 'yara', naam: 'Yara', kleur: '#FF7FC0', figuur: 'amira' },
    { id: 'teun', naam: 'Teun', kleur: '#FF8A1F', figuur: 'beer' },
    { id: 'fien', naam: 'Fien', kleur: '#2FD15B', figuur: 'koala' },
    { id: 'boaz', naam: 'Boaz', kleur: '#19D3C5', figuur: 'vos' },
  ],
  rondes: [
    {
      soort: 'keuze',
      naam: 'Warmlopen',
      uitleg: 'Kies het goede antwoord op je telefoon.',
      prop: 'boom',
      decor: 'takken',
      vragen: [
        { vraag: 'Welk land geeft Londen elk jaar een grote kerstboom?', opties: ['Zweden', 'Noorwegen', 'Canada', 'Duitsland'], goed: 'B' },
        { vraag: 'Bij welk land hoort Kersteiland?', opties: ['Australië', 'Indonesië', 'Finland', 'Chili'], goed: 'A' },
        { vraag: 'Hoeveel cadeaus krijg je in totaal in The Twelve Days of Christmas?', opties: ['12', '78', '144', '364'], goed: 'D' },
        { soort: 'tekst', vraag: 'Wie schreef A Christmas Carol?', goed: 'Charles Dickens', ook: ['Dickens'] },
      ],
    },
    {
      soort: 'hints',
      naam: 'Drie hints',
      uitleg: 'Drie plaatjes wijzen naar één woord. Welk woord?',
      prop: 'ronde-4',
      decor: 'dorp',
      kleur: blauw,
      vragen: [
        { vraag: 'Wat zoeken we?', hints: ['❄️', '🥕', '🎩'], goed: 'Sneeuwpop', ook: ['Sneeuwman'] },
        { vraag: 'Wat zoeken we?', hints: ['🐑', '👶', '⭐'], goed: 'Kerststal', ook: ['Stal', 'De kerststal'] },
      ],
    },
    {
      soort: 'wie',
      naam: 'Wie zei dat?',
      uitleg: 'Een bericht uit de groepsapp. Van wie is het?',
      prop: 'ronde-1',
      decor: 'haard',
      vragen: [
        { chat: 'Kerstdiner', berichten: [['teun', 'Ik neem het toetje mee', '15:12'], ['fien', 'Vorig jaar was dat een zak pepernoten', '15:13'], ['teun', 'Een grote zak', '15:13']] },
        { chat: 'Kerstdiner', berichten: [['lotte', 'Hoe laat moet de kalkoen erin?', '16:55'], ['sem', 'Vanmorgen', '16:56']], noot: 'Het werd gourmetten.' },
      ],
    },
    {
      soort: 'meer',
      naam: 'Wie draaide dit?',
      uitleg: 'Dit nummer staat in de toplijst van een paar mensen. Van wie?',
      prop: 'ronde-2',
      decor: 'comedy',
      kleur: groen,
      vragen: [{ lied: 'Last Christmas', artiest: 'Wham!', goed: { yara: 1, boaz: 7 } }],
    },
    {
      soort: 'rang',
      naam: 'Oud, ouder, oudst',
      uitleg: 'Zet ze op volgorde. De oudste staat bovenaan.',
      prop: 'boom',
      decor: 'takken',
      vragen: [{ vraag: 'Welke kersthit is het oudst?', volgorde: ['White Christmas', "Rockin' Around the Christmas Tree", 'Last Christmas', 'All I Want for Christmas Is You'], waarden: ['1942', '1958', '1984', '1994'] }],
    },
    {
      soort: 'wijs',
      naam: 'Wijs maar aan',
      uitleg: 'Kies een persoon. Stem je met de meesten mee? Dan heb je punten.',
      prop: 'ronde-3',
      decor: 'dorp',
      kleur: roze,
      vragen: [{ vraag: 'Wie valt er na het hoofdgerecht in slaap?' }, { vraag: 'Wie heeft de cadeaus op 24 december nog niet?' }],
    },
    {
      soort: 'teken',
      naam: 'Teken het',
      uitleg: 'Iedereen tekent hetzelfde. De mooiste krijgt de punten.',
      prop: 'boom',
      decor: 'haard',
      vragen: [{ vraag: 'Teken een rendier op vakantie' }],
    },
    {
      soort: 'tekst',
      naam: 'Alles of niets',
      uitleg: 'Zet eerst je punten in. Dan pas komt de vraag.',
      inzet: true,
      prop: 'ronde-5',
      decor: 'takken',
      vragen: [{ vraag: 'Hoeveel armen heeft een sneeuwvlok meestal?', goed: '6', ook: ['Zes'] }],
    },
  ],
}
