// An example quiz for any evening, with made-up players and without files of
// your own. How a quiz is written: MAAK-EEN-QUIZ.md.
const roze = { accent: '#FF5FA8', op: '#2B0016', titel: '#FFD3E8' }
const groen = { accent: '#1ED760', op: '#03240F', titel: '#CFFFE0' }
const blauw = { accent: '#4FA8FF', op: '#04162B', titel: '#D5EAFF' }

export default {
  naam: 'Pubquiz',
  titel: 'De Vrijdagquiz',
  thema: 'quizavond',
  voorbeeld: true,
  spelers: [
    { id: 'mila', naam: 'Mila', kleur: '#FFD21F', figuur: 'saar' },
    { id: 'jurre', naam: 'Jurre', kleur: '#3D8BFF', figuur: 'gijs' },
    { id: 'aya', naam: 'Aya', kleur: '#FF7FC0', figuur: 'yuki' },
    { id: 'koen', naam: 'Koen', kleur: '#2FD15B', figuur: 'krokodil' },
    { id: 'tess', naam: 'Tess', kleur: '#FF8A1F', figuur: 'tijger' },
    { id: 'rik', naam: 'Rik', kleur: '#B06CFF', figuur: 'uil' },
  ],
  rondes: [
    {
      soort: 'keuze',
      naam: 'Warmlopen',
      uitleg: 'Kies het goede antwoord op je telefoon.',
      prop: 'vraag',
      decor: 'dak',
      vragen: [
        { vraag: 'Wat is de hoofdstad van Australië?', opties: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], goed: 'C' },
        { vraag: 'Hoeveel snaren heeft een viool?', opties: ['3', '4', '5', '6'], goed: 'B' },
        { vraag: 'Welke drie zijn zoogdieren?', opties: ['Dolfijn', 'Haai', 'Vleermuis', 'Pinguïn', 'Egel'], goed: ['A', 'C', 'E'] },
        { soort: 'tekst', vraag: 'Hoe heet een groep wolven?', goed: 'Roedel', ook: ['Een roedel', 'Wolvenroedel'] },
      ],
    },
    {
      soort: 'hints',
      naam: 'Drie hints',
      uitleg: 'Drie plaatjes wijzen naar één woord. Welk woord?',
      prop: 'loep',
      decor: 'club',
      kleur: blauw,
      vragen: [
        { vraag: 'Welk woord hoort bij alle drie?', hints: ['solsleutel', 'moersleutel', 'hangslot'], hintnamen: ['Solsleutel', 'Moersleutel', 'Hier past hij op'], goed: 'Sleutel', ook: ['Sleutels'] },
        { vraag: 'Welk woord hoort bij alle drie?', hints: ['kies', 'dop', 'kroonluchter'], hintnamen: ['Kroon op je kies', 'Kroonkurk', 'Kroonluchter'], goed: 'Kroon', ook: ['Kroontje', 'Kronen'] },
      ],
    },
    {
      soort: 'wie',
      naam: 'Wie zei dat?',
      uitleg: 'Een bericht uit de groepsapp. Van wie is het?',
      prop: 'ballonnen',
      decor: 'kamer',
      vragen: [
        { chat: 'Vrijdag borrel', berichten: [['tess', 'Ik ben er over vijf minuten', '20:05'], ['rik', 'Dat zei je om acht uur ook', '20:06'], ['tess', 'Toen meende ik het nog', '20:06']] },
        { chat: 'Vrijdag borrel', berichten: [['jurre', 'Wie heeft mijn jas?', '01:12'], ['aya', 'Die heb je aan', '01:13']] },
      ],
    },
    {
      soort: 'meer',
      naam: 'Wie draaide dit?',
      uitleg: 'Dit nummer staat in de toplijst van een paar mensen. Van wie?',
      prop: 'plaat',
      decor: 'club',
      kleur: groen,
      vragen: [{ lied: 'Bohemian Rhapsody', artiest: 'Queen', goed: { koen: 3, mila: 14 } }],
    },
    {
      soort: 'rang',
      naam: 'Lang, langer, langst',
      uitleg: 'Zet ze op volgorde. De langste staat bovenaan.',
      prop: 'beker',
      decor: 'dak',
      vragen: [{ vraag: 'Hoe lang zijn deze rivieren?', uitleg: 'In kilometers.', volgorde: ['Nijl', 'Donau', 'Rijn', 'Maas'], waarden: [6650, 2850, 1230, 925], balken: true, ongeveer: true }],
    },
    {
      soort: 'lijst',
      naam: 'Maak de lijst af',
      uitleg: 'Om de beurt noem je er één. Fout is eruit.',
      prop: 'microfoon',
      decor: 'gracht',
      vragen: [{ vraag: 'Wat zijn de twaalf provincies van Nederland?', lijst: ['Groningen', 'Friesland', 'Drenthe', 'Overijssel', 'Flevoland', 'Gelderland', 'Utrecht', 'Noord-Holland', 'Zuid-Holland', 'Zeeland', 'Noord-Brabant', 'Limburg'] }],
    },
    {
      soort: 'wijs',
      naam: 'Wijs maar aan',
      uitleg: 'Kies een persoon. Stem je met de meesten mee? Dan heb je punten.',
      prop: 'vraag',
      decor: 'kamer',
      kleur: roze,
      vragen: [{ vraag: 'Wie verdwaalt er met de navigatie aan?' }, { vraag: 'Wie zou een week zonder telefoon het langst volhouden?' }],
    },
    {
      soort: 'teken',
      naam: 'Teken het',
      uitleg: 'Iedereen tekent hetzelfde. De mooiste krijgt de punten.',
      prop: 'tekenen',
      decor: 'gracht',
      vragen: [{ vraag: 'Teken een fiets uit je hoofd' }],
    },
    {
      soort: 'tekst',
      naam: 'Alles of niets',
      uitleg: 'Zet eerst je punten in. Dan pas komt de vraag.',
      inzet: true,
      prop: 'fles',
      decor: 'club',
      vragen: [{ vraag: 'Hoeveel stippen staan er in totaal op een dobbelsteen?', goed: '21', ook: ['Eenentwintig'] }],
    },
  ],
}
