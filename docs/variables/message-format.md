---
title: Meddelandemallar
description: "En mall är en vanlig sträng med {0} och {1} som fylls i vid körning. Det är det du använder när interpolation inte räcker, till exempel för flera språk."
parent: Variabler
nav_order: 220
---
# Meddelandemallar

Stränginterpolation (`$"Hej {name}"`) är smidig, men den har en begränsning: mallen sitter fast i koden och är färdig när programmet kompileras. Ibland ska mallen vara en **vanlig sträng** som du läser in, byter ut eller översätter. Då använder du `string.Format` med platshållare som `{0}`, `{1}` och `{2}`.

## När du läst detta ska du kunna

- Lagra en mall i en variabel och fylla i den med `string.Format`
- Återanvända samma värde på flera ställen i mallen med samma index
- Förklara när en mall är bättre än interpolation
- Känna till `CompositeFormat` för mallar som används många gånger

## Exempel: 24 burkar i kylen

Vi skriver ut en välkänd sång. Mallarna ligger i vanliga strängvariabler, och indexen styr var värdena hamnar: `{0}` är antalet, `{1}` drycken, `{2}` platsen och `{3}` antalet minus ett.

```csharp
// Kan bytas ut mot valfri dryck, exempelvis Nocco, Monster eller Coca Cola
string drink = "Redbull";
string fridge = "fridge";
string lyrics = "{0} cans of {1} on the {2}, {0} cans of {1}\nTake one down, pass it around, {3} cans of {1} on the {2}";
string nextToLast = "{0} cans of {1} on the {2}, {0} cans of {1}\nTake one down, pass it around, {3} can of {1} on the {2}";
string lastRow = "1 can of {0} on the {1}, 1 can of {0}\nTake one down, pass it around, no more cans of {0} on the {1} :'(";

for (int cans = 24; cans > 0; cans--)
{
    if (cans == 1)
    {
        Console.WriteLine(string.Format(lastRow, drink, fridge));
    }
    else if (cans == 2)
    {
        Console.WriteLine(string.Format(nextToLast, cans, drink, fridge, cans - 1));
    }
    else
    {
        Console.WriteLine(string.Format(lyrics, cans, drink, fridge, cans - 1));
    }
}
```

Resultat (början och slutet):

```text
24 cans of Redbull on the fridge, 24 cans of Redbull
Take one down, pass it around, 23 cans of Redbull on the fridge
23 cans of Redbull on the fridge, 23 cans of Redbull
Take one down, pass it around, 22 cans of Redbull on the fridge
...
2 cans of Redbull on the fridge, 2 cans of Redbull
Take one down, pass it around, 1 can of Redbull on the fridge
1 can of Redbull on the fridge, 1 can of Redbull
Take one down, pass it around, no more cans of Redbull on the fridge :'(
```

Lägg märke till att `{0}` och `{1}` förekommer flera gånger i samma mall, men du skickar bara in värdet en gång. Och vi har en egen mall för "1 can", eftersom engelskan vill ha singular där.

Verkar `{0}` och `{1}` kryptiskt? Det är bara platsreservationer, värdena sätter sig i nummerordning.

## Varför inte interpolation?

Interpolation fungerar bara med en mall som skrivits direkt i koden. Så fort mallen kommer utifrån (en fil, en databas, en översättning) behöver du `string.Format`:

```csharp
var templates = new Dictionary<string, string>
{
    ["sv"] = "{0} burkar {1} i kylen",
    ["en"] = "{0} cans of {1} in the fridge",
    ["de"] = "{1}-Dosen im Kühlschrank: {0}"
};
foreach (var (lang, t) in templates)
    Console.WriteLine($"{lang}: " + string.Format(t, 5, "Nocco"));
```

```text
sv: 5 burkar Nocco i kylen
en: 5 cans of Nocco in the fridge
de: Nocco-Dosen im Kühlschrank: 5
```

Titta på den tyska raden: den vänder på ordningen. Det går eftersom mallen bestämmer var varje värde hamnar. Koden är densamma för alla språk.

Formatkoder fungerar i mallar precis som i vanliga `string.Format`-anrop:

```csharp
Console.WriteLine(string.Format("Pris {0:N2} och {1:P0}", 1234.5, 0.25));   // Pris 1 234,50 och 25 %
```

## En mall som används många gånger: CompositeFormat

Varje gång du anropar `string.Format` får C# läsa igenom mallen på nytt. Körs samma mall tusentals gånger kan du läsa in den en enda gång med `CompositeFormat` (finns sedan .NET 8):

```csharp
using System.Globalization;
using System.Text;

var cf = CompositeFormat.Parse("{0} cans of {1} on the {2}");
for (int i = 0; i < 2; i++)
    Console.WriteLine(string.Format(CultureInfo.CurrentCulture, cf, 24 - i, "Monster", "fridge"));
```

```text
24 cans of Monster on the fridge
23 cans of Monster on the fridge
```

Du behöver inte det i början. Det är en optimering för mallar i tunga loopar.

## string.Format, interpolation eller mall?

| | `$"..."` | `string.Format` med mall |
| --- | --- | --- |
| Mallen står i koden | Ja | Kan göra det, men behöver inte |
| Mallen kan komma från fil eller databas | Nej | Ja |
| Samma värde flera gånger | Skriv variabeln flera gånger | Samma index flera gånger |
| Läsbarhet | Bäst, du ser värdena i texten | Du får slå upp vad `{2}` betyder |
| Översättningar | Svårt | Lätt |

Vem vann? Båda har sin plats. Skriver du en mall som ska ligga i koden: interpolation. Ska mallen kunna bytas utan att kompilera om: `string.Format`.

## Termer

| Term | Förklaring |
| --- | --- |
| Mall | En sträng med platshållare som fylls i senare. |
| Platshållare | `{0}`, `{1}` ... en plats för ett värde. |
| Index | Siffran i platshållaren, som anger vilket värde den tar. |
| `CompositeFormat` | En förtolkad mall som går snabbare att återanvända. |

## Slutsats

En mall är en vanlig sträng med luckor. Låt mallen bestämma var värdena hamnar, och håll koden kvar på ett ställe.

## Obligatorisk dad joke

Varför älskar C#-utvecklare mallar med platshållare? För att de vet att meddelanden med dynamiska värden blir lika magiska som ett trollspö! 😄
