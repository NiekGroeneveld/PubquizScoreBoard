// An example quiz for New Year's Eve with every kind of round that works
// without files of your own. The players are made up. It is also the start for
// a new quiz in the maker (bouw/). How a quiz is written: MAAK-EEN-QUIZ.md.
const roze = { accent: '#FF5FA8', op: '#2B0016', titel: '#FFD3E8' }
const groen = { accent: '#1ED760', op: '#03240F', titel: '#CFFFE0' }
const blauw = { accent: '#4FA8FF', op: '#04162B', titel: '#D5EAFF' }
const paars = { accent: '#B06CFF', op: '#1A0536', titel: '#EBD9FF' }

export default {
  naam: 'Oud en nieuw quiz',
  titel: 'De Oudejaarsquiz',
  thema: 'vuurwerknacht',
  voorbeeld: true,
  spelers: [
    { id: 'noor', naam: 'Noor', kleur: '#FFD21F', figuur: 'zoe' },
    { id: 'daan', naam: 'Daan', kleur: '#3D8BFF', figuur: 'finn' },
    { id: 'fleur', naam: 'Fleur', kleur: '#2FD15B', figuur: 'ruby' },
    { id: 'joris', naam: 'Joris', kleur: '#FF8A1F', figuur: 'leeuw' },
    { id: 'esra', naam: 'Esra', kleur: '#FF7FC0', figuur: 'flamingo' },
    { id: 'luuk', naam: 'Luuk', kleur: '#19D3C5', figuur: 'pinguin' },
  ],
  rondes: [
    {
      soort: 'keuze',
      naam: 'Warmlopen',
      uitleg: 'Kies het goede antwoord op je telefoon.',
      prop: 'klok',
      decor: 'dak',
      vragen: [
        { vraag: 'Welk land begint als eerste aan het nieuwe jaar?', opties: ['Japan', 'Kiribati', 'Australië', 'IJsland'], goed: 'B' },
        { vraag: 'In welk land eet je om middernacht twaalf druiven?', opties: ['Spanje', 'Zweden', 'Griekenland', 'Ierland'], goed: 'A' },
        { vraag: 'In welke drie landen is het eerder middernacht dan bij ons?', opties: ['India', 'Brazilië', 'Japan', 'Canada', 'Australië'], goed: ['A', 'C', 'E'] },
        { vraag: 'Welke kleur krijgt vuurwerk door koper?', opties: ['Rood', 'Geel', 'Blauw', 'Wit'], goed: 'C' },
        { soort: 'tekst', vraag: 'Wat gooien Denen op oudejaarsavond stuk tegen de deur van hun vrienden?', goed: 'Borden', ook: ['Bord', 'Servies', 'Serviesgoed'] },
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
        { vraag: 'Welk woord hoort bij alle drie?', hints: ['kies', 'dop', 'kroonluchter'], hintnamen: ['Kroon op je kies', 'Kroonkurk', 'Kroonluchter'], goed: 'Kroon', ook: ['Kroontje', 'Kronen'] },
        { vraag: 'Welk woord hoort bij alle drie?', hints: ['solsleutel', 'moersleutel', 'hangslot'], hintnamen: ['Solsleutel', 'Moersleutel', 'Hier past hij op'], goed: 'Sleutel', ook: ['Sleutels'] },
        { vraag: 'Wat hebben ze alle drie?', hints: ['vleugel', 'toetsenbord', 'telefoon'], hintnamen: ['Vleugel', 'Toetsenbord', 'Telefoon'], goed: 'Toetsen', ook: ['Toets', 'Knoppen'] },
        { vraag: 'Welke avond is dit?', hints: ['oliebollen', 'sterretje', 'champagne'], goed: 'Oudejaarsavond', ook: ['Oud en nieuw', 'Oudjaar', 'Oudejaarsnacht', 'Nieuwjaar', '31 december'] },
      ],
    },
    {
      soort: 'wie',
      naam: 'Wie zei dat?',
      uitleg: 'Een bericht uit de groepsapp. Van wie is het?',
      prop: 'ballonnen',
      decor: 'kamer',
      vragen: [
        { chat: 'Oud en nieuw plannen', berichten: [['joris', 'Ik neem alleen sterretjes mee dit jaar', '19:02'], ['esra', 'Dat zei je vorig jaar ook', '19:03'], ['joris', 'Vorig jaar waren het grote sterretjes', '19:03']] },
        { chat: 'Oud en nieuw plannen', berichten: [['luuk', 'Hoeveel oliebollen is normaal voor één persoon?', '16:40'], ['noor', 'Twee', '16:41'], ['luuk', 'Ik bedoel per uur', '16:41']], noot: 'Het werden er elf.' },
      ],
    },
    {
      soort: 'meer',
      naam: 'Wie draaide dit?',
      uitleg: 'Dit nummer staat in de toplijst van een paar mensen. Van wie?',
      prop: 'plaat',
      decor: 'club',
      kleur: groen,
      vragen: [
        { lied: 'Happy New Year', artiest: 'ABBA', goed: { fleur: 2, daan: 11 } },
        { lied: 'The Final Countdown', artiest: 'Europe', goed: { joris: 1, noor: 8, luuk: 23 } },
      ],
    },
    {
      soort: 'rang',
      naam: 'Hoog, hoger, hoogst',
      uitleg: 'Zet ze op volgorde. De hoogste staat bovenaan.',
      prop: 'beker',
      decor: 'dak',
      vragen: [
        { vraag: 'Hoe hoog zijn deze torens?', uitleg: 'In meters.', volgorde: ['Burj Khalifa', 'Eiffeltoren', 'Euromast', 'Domtoren'], waarden: [828, 330, 185, 112], balken: true, ongeveer: true },
        { vraag: 'Wie blijft op 1 januari het langst in bed?', volgorde: ['luuk', 'fleur', 'joris', 'noor'], waarden: ['14:10', '12:30', '11:00', '7:45'] },
      ],
    },
    {
      soort: 'lijst',
      naam: 'Maak de lijst af',
      uitleg: 'Om de beurt noem je er één. Fout is eruit.',
      prop: 'microfoon',
      decor: 'gracht',
      vragen: [
        { vraag: 'Wat zijn de acht planeten van ons zonnestelsel?', lijst: ['Mercurius', 'Venus', 'Aarde', 'Mars', 'Jupiter', 'Saturnus', 'Uranus', 'Neptunus'] },
      ],
    },
    {
      soort: 'foto',
      naam: 'Wat zie je?',
      uitleg: 'Je ziet een klein stukje van een foto.',
      prop: 'film',
      decor: 'kamer',
      kleur: paars,
      vragen: [
        { bestand: 'oliebollen', vraag: 'Wat is dit?', zoom: { x: 0.5, y: 0.3, maal: 6 }, goed: 'Oliebollen', ook: ['Oliebol'] },
        { bestand: 'kroonluchter', vraag: 'Waar is dit een stukje van?', zoom: { x: 0.3, y: 0.62, maal: 5 }, opties: ['Een oorbel', 'Een kroonluchter', 'Een taart', 'Een kerstboom'], goed: 'B' },
      ],
    },
    {
      soort: 'wijs',
      naam: 'Wijs maar aan',
      uitleg: 'Kies een persoon. Stem je met de meesten mee? Dan heb je punten.',
      prop: 'vraag',
      decor: 'gracht',
      kleur: roze,
      vragen: [
        { vraag: 'Wie is om half één al naar bed?' },
        { vraag: 'Wie houdt zijn goede voornemens het langst vol?' },
      ],
    },
    {
      soort: 'opdracht',
      naam: 'De geheime opdracht',
      uitleg: 'Iedereen kreeg een kaartje met opdrachten. Wat deed deze speler?',
      prop: 'knaller',
      decor: 'kamer',
      vragen: [
        { speler: 'noor', opdrachten: ['Begin drie keer over het weer', 'Proost met iedereen, twee keer', 'Zeg niet één keer ja'] },
        { speler: 'daan', opdrachten: ['Noem iemand de hele avond kampioen', 'Vraag drie mensen hoe laat het is', 'Neurie een liedje tot iemand meedoet'] },
      ],
    },
    {
      soort: 'teken',
      naam: 'Teken het',
      uitleg: 'Iedereen tekent hetzelfde. De mooiste krijgt de punten.',
      prop: 'tekenen',
      decor: 'dak',
      vragen: [{ vraag: 'Teken een oliebol met goede voornemens' }],
    },
    {
      soort: 'schets',
      naam: 'Geheim getekend',
      uitleg: 'Iedereen tekent iets anders. De rest raadt wat het is.',
      prop: 'tekenen',
      decor: 'dak',
      kleur: paars,
      geheim: { noor: 'Vuurpijl', daan: 'Champagne', fleur: 'Nieuwjaarsduik', joris: 'Kater', esra: 'Aftellen', luuk: 'Vuurwerkbril' },
    },
    {
      soort: 'orde',
      naam: 'Oliebolhappen',
      uitleg: 'Handen op je rug. Wie heeft zijn oliebol het eerst op?',
      prop: 'beker',
      decor: 'kamer',
    },
    {
      soort: 'tekst',
      naam: 'Alles of niets',
      uitleg: 'Zet eerst je punten in. Dan pas komt de vraag.',
      inzet: true,
      prop: 'fles',
      decor: 'club',
      vragen: [{ vraag: 'Hoeveel seconden telt de laatste minuut van het jaar, als er een schrikkelseconde bij komt?', goed: '61', ook: ['Eenenzestig', '61 seconden'] }],
    },
  ],
}
