// The kinds of rounds as the maker shows them, with what a new question holds.
export const SOORT = {
  hints: { naam: 'Drie hints', wat: 'Drie plaatjes gaan één voor één open en wijzen naar één woord. Iedereen typt dat woord.', prop: 'loep', nieuw: () => ({ vraag: 'Welk woord hoort bij alle drie?', hints: ['', '', ''], hintnamen: ['', '', ''], goed: '', ook: [] }) },
  keuze: { naam: 'Meerkeuze', wat: 'Twee tot zes antwoorden, één of meer zijn goed.', prop: 'klok', nieuw: () => ({ vraag: '', opties: ['', '', '', ''], goed: 'A' }) },
  tekst: { naam: 'Typ het antwoord', wat: 'Een open vraag. Jij keurt de antwoorden goed of fout.', prop: 'microfoon', nieuw: () => ({ vraag: '', goed: '', ook: [] }) },
  foto: { naam: 'Foto', wat: 'Een vraag bij een foto van jezelf. Je kunt een klein stukje laten zien.', prop: 'film', nieuw: () => ({ bestand: '', vraag: '', goed: '', ook: [] }) },
  video: { naam: 'Filmpje', wat: 'Een filmpje stopt op het spannende moment. Wat gebeurt er dan?', prop: 'klapbord', nieuw: () => ({ bestand: '', vraag: '', stop: '', goed: '', ook: [] }) },
  wie: { naam: 'Wie zei dat?', wat: 'Berichten uit de groepsapp. Van wie zijn ze?', prop: 'ballonnen', nieuw: (s) => ({ chat: '', berichten: [[s[0].id, '', '']] }) },
  meer: { naam: 'Wie draaide dit nummer?', wat: 'Een nummer uit iemands toplijst. Van wie?', prop: 'plaat', nieuw: () => ({ lied: '', artiest: '', goed: {} }) },
  rang: { naam: 'Op volgorde', wat: 'Zet woorden of spelers op de goede volgorde.', prop: 'beker', nieuw: () => ({ vraag: '', volgorde: ['', '', '', ''], waarden: ['', '', '', ''], balken: true }) },
  lijst: { naam: 'Maak de lijst af', wat: 'Om de beurt noem je er één. Fout is eruit.', prop: 'microfoon', nieuw: () => ({ vraag: '', lijst: Array.from({ length: 6 }, () => ({ naam: '', hint: '' })) }) },
  wijs: { naam: 'Wijs maar aan', wat: 'Wie past hier het best bij? De meeste stemmen winnen.', prop: 'vraag', nieuw: () => ({ vraag: 'Wie ' }) },
  teken: { naam: 'Iedereen tekent hetzelfde', wat: 'Iedereen tekent op de telefoon, daarna wordt er gestemd.', prop: 'tekenen', nieuw: () => ({ vraag: 'Teken ' }) },
  schets: { naam: 'Geheim getekend', wat: 'Iedereen tekent iets anders. De rest raadt wat het is.', prop: 'tekenen' },
  opdracht: { naam: 'Geheime opdracht', wat: 'Spelers doen de hele avond stiekem een opdracht. De rest raadt welke.', prop: 'knaller', nieuw: (s) => ({ speler: s[0].id, opdrachten: ['', '', ''] }) },
  orde: { naam: 'Spel aan tafel', wat: 'Een spel zonder telefoon. Jij tikt daarna de volgorde aan.', prop: 'beker' },
}
// What an example can be, whatever the round is.
export const VOORBEELD = ['keuze', 'tekst', 'wie', 'meer', 'rang', 'lijst', 'wijs', 'foto', 'video']
