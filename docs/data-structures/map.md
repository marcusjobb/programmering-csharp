---
title: Map
description: "Map är idén om nyckel och värde. I C# heter den IDictionary, och Dictionary och SortedDictionary är två sätt att bygga den. Följ med Han Solo och smugglingen av Bacta."
author: Marcus Ackre Medina
parent: Datastrukturer
nav_order: 100
---
# Map

**Utforska galaxen med IDictionary, Dictionary och SortedDictionary**

Han Solo har ett problem. Bacta, vätskan som läker sår, finns i olika mängder på olika planeter, och han måste hålla reda på var det finns hur mycket. En lista av planeter fungerar inte: han vill inte leta igenom hela listan varje gång han frågar efter Tatooine. Han vill slå upp planeten och få mängden direkt.

Den idén kallas **map**: du kopplar en unik **nyckel** till ett **värde** och hämtar värdet via nyckeln. I Java finns ett gränssnitt som heter just `Map`. I C# heter det `IDictionary<TKey, TValue>`, och det finns flera klasser som uppfyller det.

## När du läst detta ska du kunna

- Förklara vad en map är och vad nyckel och värde betyder.
- Skilja på `IDictionary`, `Dictionary` och `SortedDictionary`.
- Välja rätt av dem utifrån om du behöver snabbhet eller sorterad ordning.
- Göra CRUDL (Create, Read, Update, Delete, List) med nyckel-värde-par.

## TL;DR

`IDictionary<TKey, TValue>` är kontraktet: det säger vad en map kan göra. `Dictionary` är den vanliga, snabba implementationen (hash-tabell) och saknar garanterad ordning. `SortedDictionary` håller nycklarna sorterade men är långsammare. Skriv gärna `IDictionary` i metodsignaturer och `Dictionary` när du skapar objektet.

Har du inte läst [Dictionary](dictionary.md) än: börja där, den här sidan bygger vidare på den.

## Gränssnittet och klasserna

| Namn | Är det | Ordning | Bra när |
|---|---|---|---|
| `IDictionary<TKey, TValue>` | Gränssnitt (kontraktet) | Ingen lovar något | Du skriver en metod som bara ska slå upp värden |
| `Dictionary<TKey, TValue>` | Klass, hash-tabell | Ingen garanterad | Du vill ha snabb uppslagning (standardvalet) |
| `SortedDictionary<TKey, TValue>` | Klass, sorterat träd | Sorterad på nyckel | Du vill gå igenom nycklarna i ordning |

Fördelen med en map är att du hittar data via nyckeln i stället för att leta. Begränsningen är att ordningen i en vanlig `Dictionary` inte är något du kan lita på, och att nycklarna måste vara unika. Lägger du till samma nyckel två gånger med `Add` kastas ett undantag.

Mer om varför du skriver gränssnittet i signaturer finns i [IList och IDictionary](interface-vs-concrete-type.md).

## Exempelkod: smuggling av Bacta

Vi skapar kartan. Variabeln har gränssnittets typ, objektet är en `Dictionary`:

```csharp
IDictionary<string, int> planetBacta = new Dictionary<string, int>();
```

**Create.** Med hakparentes sätter du ett värde (nyckeln skapas om den saknas). `Add` ger ett fel om nyckeln redan finns:

```csharp
planetBacta["Tatooine"] = 1000;
planetBacta["Coruscant"] = 500;
planetBacta.Add("Hoth", 800);
```

**Read.** Hämta mängden via nyckeln:

```csharp
Console.WriteLine($"Bacta-mängden på Tatooine är: {planetBacta["Tatooine"]}");
```

**Update och Delete.** Hakparentes skriver över, `Remove` tar bort:

```csharp
planetBacta["Hoth"] = 1200;
planetBacta.Remove("Coruscant");
```

**Search.** `ContainsKey` svarar ja eller nej. Observera den diskreta och snygga ternary-operatorn jag smög in här:

```csharp
bool coruscantExists = planetBacta.ContainsKey("Coruscant");
Console.WriteLine($"Finns planeten Coruscant i listan? {(coruscantExists ? "Ja" : "Nej")}");
```

Hakparentes på en nyckel som saknas kastar `KeyNotFoundException`. Vill du fråga och hämta i ett enda steg använder du `TryGetValue`:

```csharp
if (planetBacta.TryGetValue("Endor", out int endorBacta))
    Console.WriteLine($"Endor har {endorBacta} liter");
else
    Console.WriteLine("Endor finns inte på Han Solos karta");
```

**List.** Varje post är ett `KeyValuePair`:

```csharp
Console.WriteLine("Planeter och deras Bacta-mängder:");
foreach (KeyValuePair<string, int> post in planetBacta)
{
    Console.WriteLine($"{post.Key}: {post.Value}");
}
```

### Output

```text
Bacta-mängden på Tatooine är: 1000
Finns planeten Coruscant i listan? Nej
Endor finns inte på Han Solos karta
Planeter och deras Bacta-mängder:
Tatooine: 1000
Hoth: 1200
```

I den här körningen kom posterna ut i den ordning de lades in, men det är en tillfällighet i hur `Dictionary` råkar fungera. Räkna aldrig med det.

## Sorterad ordning med SortedDictionary

Behöver du nycklarna i alfabetisk ordning byter du ut klassen och behåller gränssnittet. Resten av koden är oförändrad:

```csharp
IDictionary<string, int> sorted = new SortedDictionary<string, int>(planetBacta);
sorted["Alderaan"] = 0;

foreach (var post in sorted)
    Console.WriteLine($"{post.Key}: {post.Value}");
```

### Output

```text
Alderaan: 0
Hoth: 1200
Tatooine: 1000
```

Alderaan har noll liter. Det är en lång historia, och Han Solo vill inte prata om den.

## Samma metod för båda

Eftersom båda klasserna uppfyller `IDictionary` kan en och samma metod ta emot vilken som helst av dem:

```csharp
static void SkrivUtTotal(IDictionary<string, int> karta)
    => Console.WriteLine($"Totalt: {karta.Values.Sum()} liter");

SkrivUtTotal(planetBacta);
SkrivUtTotal(sorted);
```

### Output

```text
Totalt: 2200 liter
Totalt: 2200 liter
```

## Map med objekt som värde

Värdet kan vara en egen klass, och då lagras en referens, inte en kopia. Exemplet med Superman och Supergirl finns i [Dictionary](dictionary.md#dictionary-med-objekt-som-värde).

## Termer

| Term | Förklaring |
|---|---|
| Map | Idén om nyckel-värde-par. I C# uttrycks den med `IDictionary`. |
| `IDictionary` | Gränssnittet som beskriver vad en map kan göra. |
| `Dictionary` | Implementation med hash-tabell. Snabb, utan garanterad ordning. |
| `SortedDictionary` | Implementation som håller nycklarna sorterade. |
| Nyckel | Unik identifierare som används för att hämta ett värde. |
| Värde | Data som hör ihop med en nyckel. |
| Hash-funktion | Räknar om en nyckel till en plats i hash-tabellen. |

## Slutsats

Gränssnittet säger vad man kan göra, klassen gör det. Och Han Solo hittar sin Bacta utan att rota i alla lådor.
