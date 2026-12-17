---
title: Byte och Short
description: "byte och short är små heltalstyper som sparar minne. De ger dig en bra anledning att förstå overflow, och en kärnvapenbeväpnad Gandhi."
parent: Variabler
nav_order: 90
---
# Byte och Short

Ibland vet du att talen aldrig blir stora: en ålder, ett betyg, en färgkanal, en bokstav i en fil. Då kan du använda `byte` och `short`, som tar mindre plats än `int`.

## När du läst detta ska du kunna

- Förklara vad `byte`, `sbyte` och `short` rymmer
- Veta att `byte` i C# är **osignerad**, till skillnad från i vissa andra språk
- Förklara varför `byte + byte` blir en `int`
- Förstå vad overflow innebär och hur `checked` fångar det

## TL;DR

| Typ | Storlek | Värden |
|---|---|---|
| `byte` | 1 byte | 0 till 255 |
| `sbyte` | 1 byte | -128 till 127 |
| `short` | 2 byte | -32 768 till 32 767 |

Använd dem när minnet är knappt eller när du arbetar med binär data. Annars: `int`.

## byte: det minsta heltalet

`byte` är 8 bitar och rymmer 0–255. Observera att C# skiljer sig från flera andra språk här: `byte` är **osignerad** och har alltså inga negativa tal. Vill du ha ett signerat 8-bitars tal finns `sbyte`. Typen används mest till binärdata (filer, nätverk) och för att lagra ASCII-värden:

```csharp
byte[] hej = System.Text.Encoding.ASCII.GetBytes("Hej");
Console.WriteLine(string.Join(" ", hej));   // 72 101 106
```

## short: halvvägs till int

`short` är 16 bitar och rymmer -32 768 till 32 767. Du behöver den när `byte` är för liten men en `int` är onödigt stor.

## Räkna med små typer

```csharp
byte smallNumber = 100;
short mediumNumber = 1000;

int result = smallNumber + mediumNumber;
Console.WriteLine($"Result: {result}");
```

```text
Result: 1100
```

Resultatet av en addition är en `int`, även när båda sidorna är mindre. Det betyder att du måste göra en cast om du vill stoppa tillbaka svaret i en `byte`:

```csharp
byte a = 200;
byte b = 100;
// byte sum = a + b;           // kompilerar inte: CS0266, a + b är en int
byte sum = (byte)(a + b);      // 300 ryms inte i en byte...
Console.WriteLine(sum);        // 44
```

300 minus 256 är 44. Talet har slagit runt.

## Overflow: när siffrorna tar slut

Går du över gränsen slår värdet runt, tyst och stilla. En bils vägmätare som går från 999 999 till 000 000 gör samma sak.

```csharp
short counter = 32767;
counter++;
Console.WriteLine(counter);   // -32768
```

Vill du i stället få ett fel kapslar du in uträkningen i `checked`:

```csharp
try
{
    checked
    {
        byte aggression2 = 1;
        aggression2 -= 2;
    }
}
catch (OverflowException e)
{
    Console.WriteLine("checked: " + e.Message);
}
```

```text
checked: Arithmetic operation resulted in an overflow.
```

Mer om overflow finns på [Heltal](integers.md).

## Myten om Nuclear Gandhi

Det här är en rolig spelmyt om strategispelet *Civilization* från 1991. Enligt legenden hade alla ledare en aggressionsnivå på en skala från 1 till 10. Gandhi hade lägst möjliga, 1. När han bytte till demokrati, vilket passar fredliga nationer, sänktes aggressionen med 2 och blev alltså -1. Aggressionen lagrades som ett osignerat 8-bitars heltal, 0 till 255, så -1 slog runt till 255. Plötsligt var världens fredligaste ledare den mest krigslystna, och när Indien fick kärnvapen använde han dem.

I C# kan vi göra om hela buggen på tre rader med en `byte`:

```csharp
byte aggression = 1;
aggression -= 2;               // 1 - 2 = -1, men en byte kan inte vara negativ
Console.WriteLine($"Gandhis aggression: {aggression}");
```

```text
Gandhis aggression: 255
```

Matten bakom: `1 - 2 = -1`, och `-1 + 256 = 255` (256 eftersom 0 också räknas ;) ).

Men: det är troligen just en **myt**. Buggen ska aldrig ha funnits i verkligheten, utan har blivit en spridd internetmeme och ett populärt exempel på heltalsöverflöde. Läs mer i artikeln [Nuclear Gandhi](https://en.wikipedia.org/wiki/Nuclear_Gandhi). Och exemplet är bra ändå: det visar vad som händer när en osignerad typ går under noll.

## Termer

| Term | Förklaring |
| --- | --- |
| `byte` | Osignerat 8-bitars heltal, 0–255. |
| `sbyte` | Signerat 8-bitars heltal, -128–127. |
| `short` | Signerat 16-bitars heltal. |
| Overflow | Värdet blir för stort (eller litet) för typen och slår runt. |
| `checked` | Block som kastar `OverflowException` i stället för att slå runt. |

La du märke till vad som händer när man går över gränsen? Det slår runt, tyst och stilla. Fråga Gandhi.

## Slutsats

`byte` och `short` sparar minne, men de kostar casts och overflow-risk. Välj dem när du vet att talen är små, eller när du hanterar binärdata. Annars är `int` det enklaste valet.

## Obligatorisk dad joke

Varför kan inte `byte` se skräckfilmer på bio? För att de är för små... naaaaaw :'(
