---
title: Long
description: "long är ett 64-bitars heltal som tar vid där int tar slut: tidsstämplar, stora id-nummer och allt som kan passera 2,1 miljarder."
parent: Variabler
nav_order: 80
---
# Long

En `int` rymmer drygt 2,1 miljarder. Det låter mycket tills du räknar millisekunder, byte i en stor fil eller jordens befolkning. Då behöver du `long`.

## När du läst detta ska du kunna

- Förklara vad `long` är och när `int` inte räcker
- Veta att `long` är ett alias för `System.Int64`
- Skriva `long`-literaler med `L`
- Undvika fällan där en uträkning blir `int` innan den blir `long`

## TL;DR

`long` är ett 64-bitars heltal, från ungefär -9,2 till 9,2 triljoner. Den tar dubbelt så mycket minne som `int`. Använd den när talen kan bli för stora för en `int`, inte för säkerhets skull.

## Vad är long?

```csharp
Console.WriteLine($"{long.MinValue} {long.MaxValue}");
```

```text
-9223372036854775808 9223372036854775807
```

`long` är C#:s alias för `System.Int64`, på samma sätt som `int` är alias för `Int32`. De två namnen är samma typ, så det är bara en fråga om vilket du föredrar att skriva. De allra flesta skriver `long`.

Du skriver stora tal med understreck för läsbarhet, och en `L` på slutet om du vill vara tydlig med att talet är en `long`:

```csharp
long big = 3_000_000_000;       // för stort för en int, så C# tolkar det som long
long bigWithL = 3000000000L;
```

Skriv alltid **stort** `L`. Ett litet `l` ser ut som en etta, och kompilatorn varnar för det (CS0078).

## Exempel: ett projekts tidslinje

Tid är den klassiska användningen. Datorer räknar ofta tid som antal millisekunder sedan 1 januari 1970 (Unix-tid), och det talet passerar `int` för länge sedan.

```csharp
long projectStart = new DateTimeOffset(2023, 1, 1, 0, 0, 0, TimeSpan.Zero).ToUnixTimeMilliseconds();
long projectEnd = new DateTimeOffset(2023, 7, 1, 0, 0, 0, TimeSpan.Zero).ToUnixTimeMilliseconds();
long projectDuration = projectEnd - projectStart;

Console.WriteLine($"{projectStart} {projectEnd}");
Console.WriteLine($"Projektets totala längd: {projectDuration} millisekunder.");
Console.WriteLine(TimeSpan.FromMilliseconds(projectDuration).TotalDays);
```

```text
1672531200000 1688169600000
Projektets totala längd: 15638400000 millisekunder.
181
```

Det gick åt 181 dagar. Går det andra hållet, från talet till ett datum, gör `DateTimeOffset.FromUnixTimeMilliseconds(1672531200000L)` det åt dig.

## Fällan: int räknar först

Det här är den klassiska long-buggen:

```csharp
int perDay = 2_000_000_000;
long wrong = perDay * 3;        // multiplikationen sker i int, först därefter blir det en long
long right = (long)perDay * 3;  // gör om en av dem till long först
Console.WriteLine($"wrong: {wrong}, right: {right}");
```

```text
wrong: 1705032704, right: 6000000000
```

Variabeln som tar emot svaret är en `long`, men uträkningen `perDay * 3` är mellan två `int` och blir en `int` som svämmar över tyst. Gör om en operand till `long` *innan* du räknar. (Skriver du `2_000_000_000 * 3` med bara konstanter stoppar kompilatorn dig i stället med CS0220.)

Från `int` till `long` går det av sig självt (`long fine = 42;`). Åt andra hållet krävs en explicit cast, och om talet inte får plats får du ett helt annat tal: `(int)3_000_000_000` blir `-1294967296`.

## Fördelar och begränsningar

- **Stora tal.** Tidsstämplar, filstorlekar i byte, stora id-nummer.
- **Dubbelt minne.** 8 byte mot 4. Märks bara i stora mängder data.
- **Lite långsammare på små system.** Sällan ett problem på en vanlig dator.

## Termer

| Term | Förklaring |
| --- | --- |
| `long` | 64-bitars heltalstyp, alias för `System.Int64`. |
| `L` | Suffix som visar att en literal är en `long`. |
| Unix-tid | Antal sekunder (eller millisekunder) sedan 1 januari 1970. |
| Cast | Explicit omvandling mellan typer, `(int)x`. |

Glöm inte `L` på slutet av stora tal. Stort L, för ett litet l ser ut som en etta och då är det kört.

## Slutsats

Börja med `int`. Behöver du mer, ta `long`, och kom ihåg att räkna i `long` från första operanden. Läs mer om gränser och overflow på [Heltal](integers.md).

## Obligatorisk dad joke

Varför älskar programmerare att arbeta med `long`? För att de kan hålla fast vid det största i livet, hela tiden!
