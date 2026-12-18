---
title: Evig loop
description: "En evig loop har inget slutvillkor och kör tills något utifrån avbryter den. Farlig av misstag, användbar med en medveten nödutgång."
parent: Loopar
nav_order: 80
---
# Evig loop

En loop som aldrig tar slut. Ofta är det ett misstag, men ibland är det precis vad du vill ha.

## När du läst detta ska du kunna

- Förklara vad en evig (oändlig) loop är
- Skriva en medvetet evig loop med en säker utgång
- Skilja på en evig loop av misstag och en som är avsiktlig
- Veta hur du avbryter ett program som fastnat

## TL;DR

`while (true)` har ett villkor som alltid är sant, och loopen stannar bara när något inuti den säger `break`, `return` eller kastar ett undantag. Det är ett vanligt sätt att skriva menyer och tjänster som ska köra tills de stängs av. Ge den alltid en nödutgång.

## Vad är en evig loop?

En evig loop är en loop som aldrig får ett falskt villkor. Den fortsätter tills programmet avbryts utifrån, eller tills koden i loopen själv hoppar ur den. Det kan vara ett fel (du glömde ändra räknaren) eller ett val.

De vanligaste sätten att skriva en medvetet evig loop:

```csharp
while (true)
{
    // Kod som körs kontinuerligt
}

for (; ; )
{
    // samma sak, men ovanligare
}
```

Det första läses bäst. Ett program som kör `while (true)` utan någon utgång hänger sig, och du får avbryta det manuellt: **Ctrl+C** i terminalen räddar dig. Sen ger du loopen en nödutgång.

Skillnaden mot en oavsiktlig evig loop (du glömde `count--`, se avsnittet nedan) är att du här har bestämt att loopen ska vara evig, och har en plan för hur den slutar.

## När den uppstår av misstag

Vad händer om du glömmer `countdown--` i en nedräkning? Villkoret är alltid sant — loopen kör för evigt. Det kallas en **oändlig loop** och är ett av de vanligaste misstagen för nybörjare.

```csharp
// Varning: detta är ett exempel på ett fel
int countdown = 5;

while (countdown > 0)
{
    Console.WriteLine("T minus " + countdown + "...");
    // countdown-- saknas — loopen stannar aldrig
}
```

Programmet låser sig och måste avslutas med tvång. Kontrollera alltid att din loop har ett sätt att nå sitt slutvillkor.

En variant av samma misstag: räknaren rör sig åt **fel håll**.

```csharp
// Varning: detta är ett exempel på ett fel
int check = 5;

while (check > 0)
{
    check++; // borde vara check-- — nu ökar värdet bort från 0, aldrig mot det
    Console.WriteLine($"Checking {check}");
}
```

Villkoret `check > 0` är alltid sant eftersom `check` bara blir större. Resultatet är detsamma — en oändlig loop — men orsaken är subtilare: koden ändrar räknaren, men i fel riktning.

### En verklig oändlig loop — potatisskalning 1995

Det här hände på riktigt, långt innan jag undervisade i programmering. Jag jobbade i en lokal för film- och reklamproduktion som delade hus med en restaurang. En dag skar sig kocken i fingret och kunde inte skala potatis. Jag hade inte mycket för mig just då, så jag erbjöd mig att hjälpa till — fick en bunke vatten och en säck potatis, och satte igång.

Sen försvann jag helt in i mina egna tankar. Om man skulle skriva om det som kod hade det sett ut ungefär så här:

```csharp
while (SäckenHarPotatis())
{
    SkalaPotatis();
}
```

Villkoret var "så länge det finns potatis kvar" — men ingen hade sagt *hur mycket* det faktiskt skulle vara. En timme senare kom kocken och köksansvarig springande: "Stopp! Du skulle inte skala så mycket!" Men eftersom ingen hade angett ett antal eller ett tydligt slutvillkor hade loopen bara fortsatt, varv efter varv, tills någon utifrån stoppade den — precis som `break;` avbryter en `while`-loop utifrån, snarare än att villkoret själv blir falskt.

Resten av veckan serverade köket potatisrätter.

**Moralen:** en loop utan ett tydligt slutvillkor stannar inte av sig själv — den kör tills något annat avbryter den. Bäst att vara den som skriver villkoret, inte den som till slut behöver ropa "stopp".

## Utgångar

| Utgång | Vad den gör |
|---|---|
| `break;` | Hoppar ur loopen, och programmet fortsätter efter den |
| `return;` | Lämnar hela metoden, och därmed loopen |
| `throw ...` | Kastar ett undantag som avbryter loopen |
| `Environment.Exit(0)` | Stänger hela programmet |

Finns ingen utgång alls varnar kompilatorn om koden efter loopen: `CS0162: Unreachable code detected`. Den vet att `while (true)` utan `break` aldrig släpper igenom något.

## Exempel: en meny

En klassiker. Menyn ska visas tills användaren väljer att avsluta, och då vet vi först inne i loopen att det är dags:

```csharp
while (true)
{
    Console.WriteLine("Välj ett alternativ:");
    Console.WriteLine("1. Visa alla produkter");
    Console.WriteLine("2. Lägg till en produkt");
    Console.WriteLine("3. Ta bort en produkt");
    Console.WriteLine("4. Avsluta programmet");

    string? choice = Console.ReadLine();
    switch (choice)
    {
        case "1":
            // Visa alla produkter
            break;
        case "2":
            // Lägg till en produkt
            break;
        case "3":
            // Ta bort en produkt
            break;
        case "4":
            Console.WriteLine("Programmet avslutas. Hej då!");
            return;
        default:
            Console.WriteLine("Felaktigt val. Försök igen.");
            break;
    }
}
```

Lägg märke till att `break` inuti `switch` bara avslutar `switch`, inte loopen. Det är `return` på val 4 som tar oss ut. Vill du hoppa ur loopen i stället för att lämna metoden, sätter du en `bool` (`bool running = true; while (running) ...`) eller använder en [namngiven loop](named-loops.md).

## Exempel: en tjänst med avbrytsignal

Det finns ett snyggare sätt än `while (true)` när något utifrån ska kunna stoppa loopen: en `CancellationToken`. Loopen är evig tills någon säger stopp.

```csharp
using var cts = new CancellationTokenSource();
int tick = 0;
while (!cts.Token.IsCancellationRequested)
{
    tick++;
    Console.WriteLine($"Tick {tick}");
    if (tick == 3) cts.Cancel();
}
Console.WriteLine("Loopen avbröts utifrån");
```

```text
Tick 1
Tick 2
Tick 3
Loopen avbröts utifrån
```

I ett riktigt program är det ofta en annan del av programmet som anropar `Cancel()`. Det gör att tjänsten kan stängas ned snyggt.

## När är en evig loop rätt?

- **Menyer** och kommandotolkar som körs tills användaren avslutar.
- **Bakgrundsjobb** som hela tiden väntar på nya uppgifter.
- **Spel-loopar** som ritar och uppdaterar tills spelet stängs.

## Begränsningar

- **Svår att felsöka.** Hänger programmet vet du inte alltid varför.
- **Risk för hängning.** Utan en utgång kan bara Ctrl+C eller en omstart stoppa den.
- **Äter processor.** En evig loop som inte väntar på något använder processorn för fullt.

## Termer

| Term | Förklaring |
|---|---|
| Evig loop | En loop som inte har något slutvillkor. |
| `while (true)` | Vanligaste sättet att skriva en medvetet evig loop. |
| `break` | Hoppar ur den närmaste loopen eller `switch`. |
| `CancellationToken` | Signal som en loop kan kolla för att veta att den ska sluta. |

## Slutsats

En evig loop är bra när programmet ska leva tills någon säger till, och farlig när den uppstår av misstag. Skriv alltid ner var utgången är innan du skriver loopen.

Sitter programmet fast? Oh noes! Lugnt, Ctrl+C i terminalen räddar dig.
