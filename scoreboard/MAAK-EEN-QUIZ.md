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

Kies het thema: `vuurwerknacht` (oud en nieuw) of `kerstnacht` (kerst).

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

### 5. Schrijven en laten zien

Schrijf de vragen per ronde en laat ze lezen. Verander wat niet past. Geef pas aan het eind de hele quiz als één blok JSON.

### 6. Afronden

Zeg wat de spelleider nog doet:

1. Plak de JSON in de quizmaker. Komt er een foutmelding, plak die dan hier terug, dan maak jij hem goed.
2. Zet eigen foto's, filmpjes en figuren erin (die kunnen niet in JSON).
3. Start de quiz en speel hem één keer alleen door. Wis daarna alles met Opnieuw beginnen.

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
- `titel`, `ondertitel`, `spelleider`, `figuur` en `muziek` (een link van open.spotify.com) mogen weg.
- `"iconen": false` geeft naamplaten in plaats van figuren, met per speler `"letter": "neon"` (zie stap 3). Laat allebei weg voor een quiz met figuren.
- `"teams": true` spreekt de telefoons aan als team. Laat het weg als iedereen voor zichzelf speelt.
- Staat de spelleider niet bij de spelers, laat `spelleider` dan weg.

### Elke ronde

```json
{ "soort": "keuze", "naam": "Warmlopen", "uitleg": "Kies het goede antwoord.", "prop": "klok", "decor": "dak", "vragen": [] }
```

- `prop` is het grote plaatje bij de titel. Oud en nieuw: `klok`, `loep`, `ballonnen`, `plaat`, `beker`, `microfoon`, `film`, `klapbord`, `vraag`, `knaller`, `fles`, `tekenen`. Kerst: `boom`, `ronde-1` tot en met `ronde-5`.
- `decor` is de achtergrond. Oud en nieuw: `dak`, `club`, `kamer`, `gracht`, `skyline`. Kerst: `gordijn`, `takken`, `dorp`, `haard`, `kanaal`, `diner`, `bergtop`, `ijs`, `comedy`.
- Mag op één vraag: `maal`, bijvoorbeeld 2 voor dubbele punten op alleen die vraag.
- Mag erbij: `punten` (gewoon 2), `alles` (extra als iemand alles goed heeft, bij `wie`, `meer` en `rang`), `naast` (bij `rang`, voor één plek ernaast), `beurt` (bij `lijst`, per goed antwoord als je om de beurt speelt) en `kleur`, een eigen kleur voor de ronde: `{ "accent": "#4FA8FF", "op": "#04162B", "titel": "#D5EAFF" }`. `op` is de tekst op het accent, `titel` is licht.

- Mag op elke vraag: `plaatje`, een klein plaatje in een kerstbal bij de vraag, als `data:image/...`.
- Mag erbij: `voorbeeld`, een lijst met een of meer oefenvragen aan het begin van de ronde. Ze geven geen punten en de spelleider kan ze overslaan. Een voorbeeld ziet eruit als een gewone vraag en mag een eigen `soort` hebben (`wie`, `meer`, `keuze`, `wijs`, `tekst`, `rang` of `lijst`). Zonder namen kan ook: `"iedereen": true` bij `meer` (iedereen is goed) en `"meeste": true` bij `wie`, met `"1"` en `"2"` als afzenders (goed is wie de meesten kiezen). Bij `wie` kan `"namen": ["niek", "piet"]` bepalen uit wie je kiest. Iemand die niet meespeelt, zet je dan bovenaan in het bestand: `"gasten": [{ "id": "piet", "naam": "Piet" }]`. Bij `lijst` zegt `"vorm"` hoe je het voorbeeld speelt: `"beurt"` of `"typ"`. Staan ze er allebei in, dan stemmen de spelers daarna hoe ze de ronde spelen.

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

**`tekst`: typ het antwoord.** `ook` zijn andere goede antwoorden. Kleine tikfouten herkent het programma. In een ronde `keuze` of `tekst` kun je mengen door bij een vraag `"soort": "tekst"` of `"soort": "keuze"` te zetten.

```json
{ "vraag": "Wat gooien Denen op oudejaarsavond stuk tegen de deur van hun vrienden?", "goed": "Borden", "ook": ["Servies"] }
```

Met `"inzet": true` op de ronde zet iedereen eerst punten in, en ziet daarna pas de vraag.

**`wie`: van wie is dit bericht?** Alleen met echte berichten die de groep zelf aanlevert. Hoogstens vier afzenders. Tekst tussen `||` is wazig tot het antwoord.

```json
{ "chat": "Oud en nieuw plannen", "berichten": [["kim", "Hoeveel oliebollen is normaal?", "16:40"], ["lot", "Twee", "16:41"]], "noot": "Het werden er elf." }
```

**`meer`: wie had dit nummer?** Achter elke speler staat de plek in zijn of haar toplijst. Plek 1 tot en met 3 telt dubbel.

```json
{ "lied": "Happy New Year", "artiest": "ABBA", "goed": { "kim": 2, "lot": 11 } }
```

**`rang`: zet op volgorde.** 3 tot 6 woorden, of 3 of meer spelers. De hoogste eerst. `waarden` zijn de getallen van hoog naar laag; met `balken` sleep je de woorden naar balken.

```json
{ "vraag": "Hoe hoog zijn deze torens?", "volgorde": ["Burj Khalifa", "Eiffeltoren", "Euromast", "Domtoren"], "waarden": [828, 330, 185, 112], "balken": true, "ongeveer": true }
```

**`lijst`: maak de lijst af.** Om de beurt noemt iemand er één, fout is eruit. 2 tot 20 antwoorden, met een hint als je wilt.

```json
{ "vraag": "Wat zijn de planeten van ons zonnestelsel?", "lijst": ["Mercurius", "Venus", { "naam": "Aarde", "hint": "Hier wonen wij" }] }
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

Een `bestand` mag ook een link van YouTube zijn: `https://www.youtube.com/watch?v=...`. Dat werkt alleen met internet, en niet bij elk filmpje. Met `begin` en `stop` kies je het stuk bij de vraag, met `antwoordbegin` en `antwoordstop` het stuk bij het antwoord, in seconden.

**`foto`: een vraag bij een foto.** `bestand` is de naam van een eigen foto of een plaatje van het programma. Met `zoom` zie je eerst een klein stukje (`x` en `y` van 0 tot 1, `maal` is hoe dichtbij). Antwoord met `goed` en `ook`, of met `opties`.

```json
{ "bestand": "oliebollen", "vraag": "Wat is dit?", "zoom": { "x": 0.5, "y": 0.3, "maal": 6 }, "goed": "Oliebollen", "ook": ["Oliebol"] }
```

**`video`: een filmpje dat stopt.** `stop` is het aantal seconden waarop het stopt. Bij het antwoord speelt het hele filmpje.

```json
{ "bestand": "sprong.mp4", "vraag": "Haalt hij de overkant?", "stop": 4.5, "opties": ["Ja", "Nee"], "goed": "B" }
```

**`orde`: een spel aan tafel**, zoals oliebolhappen. Geen vragen. De spelleider tikt na afloop de volgorde aan.

```json
{ "soort": "orde", "naam": "Oliebolhappen", "uitleg": "Handen op je rug. Wie heeft zijn oliebol het eerst op?" }
```

## Voor je de JSON geeft

Loop dit na:

- Elke `id` in een vraag staat bij `spelers`.
- Elke ronde heeft een `naam`, en `vragen` met minstens één vraag (behalve `orde` en `schets`).
- Bij `keuze` klopt de letter in `goed` met de optie. Het goede antwoord staat niet steeds op dezelfde plek.
- Elk weetje is gecontroleerd.
- Het is geldige JSON: dubbele aanhalingstekens, geen komma na het laatste stuk, geen opmerkingen.
