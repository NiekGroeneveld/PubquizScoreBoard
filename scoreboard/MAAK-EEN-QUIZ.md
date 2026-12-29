# Help iemand een eigen pubquiz maken

Deze uitleg is voor een AI (Claude, ChatGPT of een andere) die iemand helpt om een quiz te maken voor dit programma. Je kunt hem ook zelf lezen en de quiz met de hand schrijven.

## Wat jij doet

Je helpt één persoon, de spelleider. Je stelt korte vragen, bedenkt samen de rondes en schrijft aan het eind de quiz als JSON. De spelleider plakt die JSON in de quizmaker (beginscherm, Maak je eigen quiz, Laat een AI helpen). Kun je zelf in de map van dit programma werken, bewaar de quiz dan als bestand en controleer hem met `node scripts/controleer-quiz.mjs quiz.json`.

Zo speelt het: de vragen staan op tv, iedereen antwoordt op de eigen telefoon en de spelleider stuurt alles vanaf een laptop en geeft de punten.

Regels voor jou:

- Praat Nederlands, tenzij de ander iets anders spreekt. Stel één of twee vragen tegelijk en geef steeds zelf een voorstel, zodat "ja, prima" genoeg is.
- Verzin nooit feiten over echte mensen, zoals wie iets zei of wat iemand leuk vindt. Vraag ernaar, of kies een ronde waar je dat niet voor nodig hebt.
- Controleer elk antwoord op een weetjesvraag. Twijfel je, kies dan een andere vraag. Vermijd vragen waarvan het antwoord volgend jaar anders is.
- Houd vragen kort. Ze moeten vanaf de bank te lezen zijn: liefst minder dan 90 tekens, antwoorden bij meerkeuze minder dan 30.
- Vraag niet naar gevoelige dingen en maak geen vragen die iemand voor schut zetten. Een grapje mag, als de hele groep erom lacht.

## Het gesprek

### 1. De avond

Vraag: wat is de gelegenheid, hoe laat begint het en hoe lang moet de quiz duren? Reken op 2 tot 3 minuten per vraag en 5 minuten per tekenronde. Voor een uur zijn dat ongeveer 4 rondes met samen 20 vragen.

Kies het thema:
- Kerst: `kerstnacht` (rood gordijn en goud) of `kersttrui` (alles gebreid, met sjaals als stand).
- Oud en nieuw: `vuurwerknacht` (neon en vuurpijlen) of `middernacht` (petrol en goud, jaren twintig).
- Het hele jaar: `quizavond` (warme kleuren op donkerblauw) of `zeshoek` (neon zeshoeken op zwart).

### 2. De spelers

Vraag eerst: **"Speelt iedereen voor zichzelf, of spelen jullie in teams?"** Allebei kan met 2 tot 12. Vraag dan de namen. Bij teams is elk team een speler met één telefoon: zet `"teams": true` bovenaan in de quiz, geef elk team een `id` zoals `team1`, en stel leuke teamnamen voor als ze die nog niet hebben. Naamplaten (stap 3) passen goed bij teams. Een naam heeft hoogstens 14 tekens. Vraag ook wie de spelleider is, en of die zelf in de lijst staat. De spelleider speelt niet mee.

Geef iedereen een eigen kleur die duidelijk anders is dan die van de rest.

### 3. Figuren of naamplaten: vraag dit altijd

Vraag letterlijk: **"Wil je figuren van de spelers in de quiz, of liever naamplaten?"** Leg uit dat je hieraan overal ziet wie wie is: groot op tv, bij de punten en op de telefoons. Er zijn vier manieren, en de quiz is met alle vier af:

**Naamplaten.** Iedereen krijgt een plaat met de naam of teamnaam, in een eigen kleur en een eigen lettertype. Er zijn verder geen figuren en geen plaatjes bij de rondes. De achtergrond blijft, en foto's en hints die bij een vraag horen ook. Zet `"iconen": false` bovenaan in de quiz en geef elke speler een `letter`:
- `rond` (dik en rond), `pixel` (oud computerspel), `sierlijk` (schuin en chic), `smal` (hoog en smal), `schrift` (schoolschrift), `blok` (zwaar met voetjes), `neon` (dunne neonbuis), `romeins` (sierlijke hoofdletters), `vaart` (schuin en snel), `dik` (extra breed), `western` (saloon), `strak` (gewoon en modern)

Stel voor iedereen een kleur en een lettertype voor die bij de persoon of het team passen, en laat dat goedkeuren. Geef niemand hetzelfde lettertype, en kies kleuren die ook van een afstand duidelijk verschillen. Vraag dan niet verder naar figuren.

**A. Een ballon met een letter.** Geen figuren, wel vrolijk: iedereen krijgt een glimmende ballon in de eigen kleur met de eerste letter. Laat `figuur` weg.

**B. Kant-en-klare figuren.** Snel en leuk. Laat de spelleider voor iedereen een figuur kiezen, of verdeel ze zelf en laat dat goedkeuren. Dit zijn verzonnen figuren; zeg dus niet dat iemand erop lijkt.
- Dieren: `vos`, `panda`, `leeuw`, `pinguin`, `tijger`, `koala`, `kikker`, `uil`, `beer`, `konijn`, `krokodil`, `flamingo`
- Mensen: `ruby` (rood haar, groene jurk), `omar` (donkere baard, rood jasje), `zoe` (zwarte krullen, goud), `bram` (kaal, bril, coltrui), `amira` (paarse hoofddoek), `finn` (blond, wit jasje), `greta` (grijze knot, rode bril), `milan` (dreadlocks, oranje overhemd), `yuki` (zwart haar met pony, roze jasje), `gijs` (pet en snor), `saar` (blonde vlecht, blauwe glitters), `noah` (bruine krullen, gele trui)

**C. Eigen figuren die op de groep lijken.** Doe dit samen, persoon voor persoon:
1. Vraag of iedereen het goed vindt om als figuur in de quiz te staan. Wie de link van de quiz heeft, kan de figuren zien.
2. Kies eerst samen één stijl voor de hele groep, zodat ze bij elkaar horen. Bijvoorbeeld een 3D-tekenfilmfiguur, een poppetje van klei of een stripfiguur.
3. Vraag per persoon om een korte beschrijving in woorden: haar, bril, baard, kleding en één ding dat bij die persoon hoort, zoals een voetbal of een koptelefoon. Een foto is niet nodig. Wil iemand toch een foto gebruiken, dan kiest die persoon dat zelf en uploadt die zelf bij het programma dat het plaatje maakt.
4. Schrijf per persoon een opdracht voor een programma dat plaatjes maakt. Houd de hele tekst gelijk en verander alleen de beschrijving:

   > 3D cartoon character, head and shoulders, facing the camera, friendly smile, [beschrijving], festive New Year's Eve outfit, soft studio light, same style for every character, square image, the whole head in frame with some space above it, plain transparent background, no text

5. Laat eerst één figuur maken. Is die goed, maak dan de rest met precies dezelfde tekst.
6. Het mooist is een vierkante PNG met een doorzichtige achtergrond. Lukt dat niet, dan haalt een gratis programma de achtergrond weg. Een gewone foto of een plaatje met achtergrond mag ook, dat wordt vanzelf rond.
7. De spelleider zet de plaatjes er zelf in: quizmaker, stap 2 Spelers, Kies een figuur, Eigen plaatje. Laat `figuur` in de JSON weg voor wie een eigen plaatje krijgt. Wie al een eigen plaatje had, houdt dat als je de JSON later opnieuw plakt.

### 4. De rondes

Stel een avond voor en laat de spelleider schuiven. Een goede mix voor oud en nieuw:

1. Meerkeuze om warm te worden (`keuze`)
2. Drie hints (`hints`)
3. Iets over de groep zelf (`wie`, `meer`, `wijs` of `rang` met spelers)
4. Iets doen: tekenen (`teken`, `schets`), de lijst (`lijst`) of een spel aan tafel (`orde`)
5. Tot slot één vraag met inzet (`tekst` met `inzet: true`)

Wissel zitten en doen af. Begin makkelijk. Zet de moeilijkste ronde niet als laatste.

### 5. De spelregels

Zonder keuze werkt alles al goed. Vraag dus alleen: **"Wil je de gewone spelregels, of iets bijzonders?"** en noem er een paar die passen bij de avond: een bonus voor wie als eerste bevestigt, minpunten voor een fout antwoord, een vaste tijd per vraag, een ronde met dubbele punten, of de stand geheim tot het einde. Is er een ronde `lijst`, vraag dan ook of ze om de beurt hardop spelen of samen raden op de telefoon. Zet wat ze kiezen in `instellingen` (zie De spelregels als JSON). Tijdens de avond kan de spelleider alles nog veranderen.

Stel ook voor om bij elke ronde één grappige voorbeeldvraag te zetten (`voorbeeld`). Zo snapt iedereen de ronde voordat het om punten gaat.

### 6. Schrijven en laten zien

Schrijf de vragen per ronde en laat ze lezen. Verander wat niet past. Geef pas aan het eind de hele quiz als één blok JSON.

### 7. Afronden

Zeg wat de spelleider nog doet:

1. Plak de JSON in de quizmaker. Komt er een foutmelding, plak die dan hier terug, dan maak jij hem goed.
2. Zet eigen foto's, filmpjes en figuren erin (die kunnen niet in JSON).
3. Loop de vragen langs. Naast elke vraag staat hoe die eruitziet op de tv en op een telefoon.
4. Start de quiz en speel hem één keer alleen door. Wis daarna alles met Opnieuw beginnen.

## De quiz als JSON

```json
{
  "naam": "Oud en nieuw bij ons",
  "titel": "De Grote Oudejaarsquiz",
  "ondertitel": "Oudejaarseditie",
  "thema": "vuurwerknacht",
  "spelleider": "sam",
  "spelers": [
    { "id": "sam", "naam": "Sam", "kleur": "#3D8BFF", "figuur": "uil" },
    { "id": "kim", "naam": "Kim", "kleur": "#FFD21F", "figuur": "vos" },
    { "id": "lot", "naam": "Lot", "kleur": "#2FD15B" }
  ],
  "rondes": []
}
```

- `id` is de naam in kleine letters, zonder spaties, accenten of leestekens. In de vragen verwijs je naar een speler met die `id`.
- `titel`, `ondertitel`, `spelleider`, `figuur`, `gasten`, `instellingen` en `muziek` (een link van open.spotify.com) mogen weg.
- `"iconen": false` geeft naamplaten in plaats van figuren, met per speler `"letter": "neon"` (zie stap 3). Laat allebei weg voor een quiz met figuren.
- `"teams": true` spreekt de telefoons aan als team. Laat het weg als iedereen voor zichzelf speelt.
- Staat de spelleider niet bij de spelers, laat `spelleider` dan weg.

### Elke ronde

```json
{ "soort": "keuze", "naam": "Warmlopen", "uitleg": "Kies het goede antwoord.", "prop": "klok", "decor": "dak", "vragen": [] }
```

- `prop` is het grote plaatje bij de titel. Oud en nieuw: `klok`, `loep`, `ballonnen`, `plaat`, `beker`, `microfoon`, `film`, `klapbord`, `vraag`, `knaller`, `fles`, `tekenen`. Kerst: `boom`, `ronde-1` tot en met `ronde-5`.
- `decor` is de achtergrond. Oud en nieuw: `dak`, `club`, `kamer`, `gracht`, `skyline`. Kerst: `gordijn`, `takken`, `dorp`, `haard`, `kanaal`, `diner`, `bergtop`, `ijs`, `comedy`. Kersttrui: `noors`, `dennen`, `dorpje`, `ruiten`. Middernacht: `twaalf`, `stad`, `waaiers`, `bubbels`. Quizavond: `lampen`, `cirkels`, `vragen`, `blokken`. Zeshoek: `raat`, `podium`, `tunnel`. Een achtergrond van een ander thema mag blijven staan, dan kiest het programma er zelf een van dit thema.
- `kleur` geeft de ronde een eigen kleur: `{ "accent": "#4FA8FF", "op": "#04162B", "titel": "#D5EAFF" }`. `op` is de tekst op het accent, `titel` is licht.
- `instellingen` geeft de ronde eigen spelregels (zie hieronder).

De punten van een ronde, alleen als je iets anders wilt dan gewoon:

- `punten`: per goed antwoord. Gewoon 2, bij `teken` en `lijst` 1. Bij `lijst` geldt dit als ze samen raden op de telefoon.
- `alles`: extra als iemand alles goed heeft, bij `wie`, `meer` en `rang`.
- `naast`: voor één plek ernaast, bij `rang`.
- `beurt`: per goed antwoord als ze om de beurt spelen, en `bonus`: extra voor wie overblijft. Allebei bij `lijst`.

### Een voorbeeldvraag

`voorbeeld` op de ronde is een lijst met een of meer oefenvragen. Ze geven geen punten en de spelleider kan ze overslaan. Een voorbeeld ziet eruit als een gewone vraag en mag een eigen `soort` hebben: `keuze`, `tekst`, `wie`, `meer`, `rang`, `lijst`, `wijs`, `foto` of `video`.

```json
{ "soort": "keuze", "naam": "Warmlopen", "voorbeeld": [{ "vraag": "Wat zegt een oliebol tegen een appelflap?", "opties": ["Niets", "Jij bent plat", "Tot volgend jaar"], "goed": "A" }], "vragen": [] }
```

- Zonder iemand uit de groep kan ook: `"iedereen": true` bij `meer` (iedereen is goed), en `"meeste": true` bij `wie`, met `"1"` en `"2"` als afzenders (goed is wie de meesten kiezen).
- Bij `lijst` zegt `"vorm"` hoe je het voorbeeld speelt: `"beurt"` of `"typ"`. Staan ze er allebei in, dan stemmen de spelers daarna hoe ze de ronde spelen.

### Wat er bij een vraag kan

Dit mag allemaal weg. Gebruik het alleen als het iets toevoegt.

- `maal`: 2 voor dubbele punten op alleen die vraag.
- `uitleg`: een kleine regel onder de vraag. Niet bij `wie`, `meer` en `lijst`.
- `noot`: een regel bij het antwoord van `wie`, of de bron bij een `lijst`.
- `beeld`: een foto bij de vraag, en `beeldantwoord`: een andere foto bij het antwoord. Bij `keuze`, `tekst`, `meer`, `wijs`, `rang` en `lijst`. Dit is de naam van een eigen foto of van een plaatje van het programma.
- `plaatje`: een klein plaatje in de hoek. Dat kan niet in JSON van jou: de spelleider kiest het in de quizmaker, bij Meer opties. Staat er in een quiz die je krijgt al een `plaatje`, laat het dan precies zo staan.
- `spotify`: een link van een nummer dat de spelleider bij de vraag start.

### De soorten rondes

**`hints`: drie plaatjes wijzen naar één woord.** De plaatjes gaan één voor één open, daarna typt iedereen het woord.

```json
{ "vraag": "Welk woord hoort bij alle drie?", "hints": ["kies", "dop", "kroonluchter"], "hintnamen": ["Kroon op je kies", "Kroonkurk", "Kroonluchter"], "goed": "Kroon", "ook": ["Kroontje"] }
```

Een hint is een plaatje van het programma, één of meer emoji, of de naam van een eigen foto (`"strand.jpg"`, die de spelleider daarna kiest). Plaatjes van het programma: `kies`, `dop`, `kroonluchter`, `oliebollen`, `champagne`, `sterretje`, `vleugel`, `toetsenbord`, `telefoon`, `solsleutel`, `moersleutel`, `hangslot`. Met emoji kan bijna alles: 🐝 🌹 🎂 of 🧊 ⚽ 🍺. `hintnamen` verschijnen pas bij het antwoord en mogen weg. Een goede hintvraag:
- het eerste plaatje laat nog alles open, het derde geeft de doorslag;
- het antwoord is één woord of een categorie die iedereen kent;
- het woord staat nergens in beeld;
- er is maar één goed antwoord. Zet andere goede woorden in `ook`.

**`keuze`: meerkeuze.** 2 tot 6 opties. `goed` is een letter, of een lijst letters als er meer goed zijn.

```json
{ "vraag": "In welk land eet je om middernacht twaalf druiven?", "opties": ["Spanje", "Zweden", "Ierland"], "goed": "A" }
```

**`tekst`: typ het antwoord.** `ook` zijn andere goede antwoorden. Kleine tikfouten herkent het programma. De spelleider kan ook een deel van de punten geven als iemand het half goed heeft. In een ronde `keuze` of `tekst` kun je mengen door bij een vraag `"soort": "tekst"` of `"soort": "keuze"` te zetten.

```json
{ "vraag": "Wat gooien Denen op oudejaarsavond stuk tegen de deur van hun vrienden?", "goed": "Borden", "ook": ["Servies"] }
```

Met `"inzet": true` op de ronde zet iedereen eerst punten in, en ziet daarna pas de vraag.

**`wie`: van wie is dit bericht?** Alleen met echte berichten die de groep zelf aanlevert. Hoogstens vier afzenders. Tekst tussen `||` is wazig tot het antwoord.

```json
{ "chat": "Oud en nieuw plannen", "berichten": [["kim", "Hoeveel oliebollen is normaal?", "16:40"], ["lot", "Twee", "16:41"]], "noot": "Het werden er elf." }
```

- Een foto of sticker in het gesprek is het vierde stukje van een bericht: `["lot", "", "16:42", "oliebol.jpg"]`. De tekst mag dan leeg zijn. De spelleider kiest de foto in de quizmaker.
- Zit er iemand in het gesprek die niet meespeelt, zet die dan bovenaan in de quiz bij `"gasten": [{ "id": "piet", "naam": "Piet" }]`, en zet in de vraag met `"namen": ["kim", "lot", "piet"]` uit wie je kunt kiezen. `namen` mag ook zonder gasten, om de keuze kleiner te maken.

**`meer`: wie had dit nummer?** Achter elke speler staat de plek in zijn of haar toplijst. Plek 1 tot en met 3 telt dubbel. Met `spotify` (de link van het nummer) kan de spelleider het laten horen. De hoes komt erbij als de spelleider de link in de quizmaker plakt.

```json
{ "lied": "Happy New Year", "artiest": "ABBA", "goed": { "kim": 2, "lot": 11 } }
```

**`rang`: zet op volgorde.** 3 tot 6 woorden, of 3 of meer spelers. De hoogste eerst. `waarden` zijn de getallen van hoog naar laag; met `balken` sleep je de woorden naar balken.

```json
{ "vraag": "Hoe hoog zijn deze torens?", "volgorde": ["Burj Khalifa", "Eiffeltoren", "Euromast", "Domtoren"], "waarden": [828, 330, 185, 112], "balken": true, "ongeveer": true }
```

**`lijst`: maak de lijst af.** 2 tot 20 antwoorden, nummer 1 eerst. Je speelt hem om de beurt hardop (fout is eruit) of samen op de telefoon, waarbij iedereen typt met een paar levens. Nummer 1 telt dubbel. Een `hint` staat vanaf het begin op tv, een `getal` komt erbij als de lijst opengaat, en `ook` zijn andere goede schrijfwijzen. Zet bij een ranglijst de bron in `noot`.

```json
{ "vraag": "Wat zijn de planeten van ons zonnestelsel?", "lijst": ["Mercurius", "Venus", { "naam": "Aarde", "hint": "Hier wonen wij" }] }
```

```json
{ "vraag": "Top 3 hoogste bergen ter wereld", "lijst": [{ "naam": "Mount Everest", "getal": "8849 meter", "ook": ["Everest"] }, { "naam": "K2", "getal": "8611 meter" }, { "naam": "Kangchenjunga", "getal": "8586 meter", "ook": ["Kanchenjunga"] }], "noot": "Hoogte boven zee" }
```

**`wijs`: wie past het best?** Iedereen kiest een speler, de meeste stemmen winnen.

```json
{ "vraag": "Wie is om half één al naar bed?" }
```

**`teken`: iedereen tekent hetzelfde** en stemt op de mooiste.

```json
{ "vraag": "Teken een oliebol met goede voornemens" }
```

**`schets`: iedereen tekent iets geheims**, de rest raadt. Geen `vragen`, maar `geheim` op de ronde, voor iedereen die meespeelt:

```json
{ "soort": "schets", "naam": "Geheim getekend", "uitleg": "De rest raadt wat het is.", "geheim": { "kim": "Vuurpijl", "lot": "Nieuwjaarsduik" } }
```

**`opdracht`: geheime opdracht.** Iedereen krijgt aan het begin van de avond een kaartje met 2 of 3 opdrachten en doet er één stiekem. Eén vraag per speler. Zeg de spelleider dat die de kaartjes vooraf maakt en uitdeelt.

```json
{ "speler": "kim", "opdrachten": ["Begin drie keer over het weer", "Proost twee keer met iedereen", "Zeg niet één keer ja"] }
```

**`foto`: een vraag bij een foto.** `bestand` is de naam van een eigen foto of een plaatje van het programma. Met `zoom` zie je eerst een klein stukje (`x` en `y` van 0 tot 1, `maal` is hoe dichtbij). Antwoord met `goed` en `ook`, met `opties`, of met een lijst spelers in `goed` (`["kim", "lot"]`): dan wijst iedereen aan wie het zijn.

```json
{ "bestand": "oliebollen", "vraag": "Wat is dit?", "zoom": { "x": 0.5, "y": 0.3, "maal": 6 }, "goed": "Oliebollen", "ook": ["Oliebol"] }
```

- Kiezen uit 2 tot 4 foto's: zet `"bestanden": ["a.jpg", "b.jpg", "c.jpg"]` in plaats van `bestand`, met in `goed` de letter van de goede.
- `antwoordfoto`: een andere foto of een filmpje bij het antwoord.
- `bal`: `{ "x": 0.5, "y": 0.4, "r": 0.08 }` verbergt een plek achter een kerstbal tot het antwoord. Zeg de spelleider dat aanwijzen in de quizmaker makkelijker gaat, bij Meer opties.

**`video`: een filmpje dat stopt.** `stop` is het aantal seconden waarop het stopt. Op tv staat eerst alleen het filmpje, daarna komt de vraag. Als iedereen klaar is, speelt het hele filmpje. Pas daarna komen de antwoorden, en dan het goede antwoord.

```json
{ "bestand": "sprong.mp4", "vraag": "Haalt hij de overkant?", "stop": 4.5, "opties": ["Ja", "Nee"], "goed": "B" }
```

- `begin`: het aantal seconden waarop het begint.
- `bestand` mag een link van YouTube zijn: `https://www.youtube.com/watch?v=...`. Met `begin` en `stop` kies je dan het stuk bij de vraag, met `antwoordbegin` en `antwoordstop` het stuk bij het antwoord. Dat werkt alleen met internet, en niet bij elk filmpje. Verzin nooit een link: vraag de spelleider erom, en laat die het stuk bekijken in de quizmaker.
- `stil`: `true` voor geen geluid tot het antwoord, of de naam van eigen muziek (`"spanning.mp3"`) die dan speelt.
- `antwoordfoto`, `bal`, `zoom` en spelers in `goed` werken hier net als bij `foto`. `bal` en `zoom` niet bij YouTube.

**`orde`: een spel aan tafel**, zoals oliebolhappen. Geen vragen. De spelleider tikt na afloop de volgorde aan.

```json
{ "soort": "orde", "naam": "Oliebolhappen", "uitleg": "Handen op je rug. Wie heeft zijn oliebol het eerst op?" }
```

### De spelregels als JSON

`instellingen` bovenaan in de quiz geldt voor de hele avond, `instellingen` op een ronde alleen voor die ronde. Schrijf alleen op wat anders is dan gewoon.

```json
{ "instellingen": { "zeker": 1, "min": 1, "standDicht": true } }
```

| Naam | Wat | Waarden | Gewoon |
|---|---|---|---|
| `meteen` | Antwoorden zodra de vraag op tv staat | `true`, `false` (de spelleider start het) | `true` |
| `toon` | Antwoorden op tv | `"samen"`, `"een"` (één voor één) | `"samen"` |
| `anoniem` | Namen bij de antwoorden eerst verborgen | `true`, `false` | `false` |
| `vast` | Antwoord veranderen mag niet | `true`, `false` | `false` |
| `voorbeeld` | Voorbeeldvragen spelen | `true`, `false` | `true` |
| `geven` | Punten geven | `"vanzelf"`, `"zelf"` (de spelleider) | `"vanzelf"` |
| `zeker` | Extra voor wie als eerste bevestigt, bij `keuze` en `tekst` | getal | `0.5` |
| `zekerGoed` | Die bonus alleen bij een goed antwoord | `true`, `false` | `true` |
| `zekerTerug` | Een bevestigd antwoord terugnemen mag | `true`, `false` | `true` |
| `zekerStraf` | Wat terugnemen kost | getal | `0.5` |
| `snel` | Bonus voor de snelste, bij de andere rondes | getal | `0` |
| `min` | Punten eraf bij een fout antwoord | getal | `0` |
| `standDicht` | Stand geheim tot het einde | `true`, `false` | `false` |
| `poort` | Pas door als de punten zijn gegeven | `true`, `false` | `true` |
| `auto` | Seconden per vraag, 0 is geen vaste tijd | getal | `0` |
| `tel` | Seconden aftellen bij het sluiten | getal | `10` |
| `emoji` | Emoji sturen naar de tv | `true`, `false` | `true` |
| `reeks` | Vlammetje bij wie op dreef is | `true`, `false` | `false` |
| `filmStil` | Filmpjes zonder geluid | `true`, `false` | `false` |
| `lijst` | Zo speel je een lijst | `"beurt"`, `"typ"` (samen, op de telefoon) | `"beurt"` |
| `lijstEen` | Nummer 1 van de lijst telt dubbel | `true`, `false` | `true` |
| `lijstLevens` | Levens bij samen raden, 0 is onbeperkt | getal | `3` |
| `lijstClaim` | Alleen wie een antwoord het eerst raadt, krijgt punten | `true`, `false` | `false` |
| `lijstLive` | Op tv tijdens samen raden | `"vink"` (dat het geraden is), `"naam"` (ook het antwoord) | `"vink"` |
| `lijstTijd` | Seconden om samen te raden, 0 is geen vaste tijd | getal | `0` |
| `lijstWie` | Op tv wie iets goed had | `true`, `"eind"`, `false` | `true` |

Op een ronde mag `"dubbel": true` voor dubbele punten (niet bij `orde` en `inzet`), en verder alleen wat bij die ronde past: `meteen`, `auto`, `toon`, `anoniem` en `vast`, en waar iets goed of fout kan zijn ook `snel` en `min`. Bij `teken` kan alleen `toon`, bij `lijst` alleen `dubbel`, en bij `orde` niets.

## Voor je de JSON geeft

Loop dit na:

- Elke `id` in een vraag staat bij `spelers`, of bij `gasten` als die persoon niet meespeelt.
- Elke ronde heeft een `naam`, en `vragen` met minstens één vraag (behalve `orde` en `schets`).
- Bij `keuze` klopt de letter in `goed` met de optie. Het goede antwoord staat niet steeds op dezelfde plek.
- Elk weetje is gecontroleerd.
- Het is geldige JSON: dubbele aanhalingstekens, geen komma na het laatste stuk, geen opmerkingen.
