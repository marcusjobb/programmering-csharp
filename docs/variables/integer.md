---
title: Integer (int)
description: "int är C#:s standardtyp för heltal: 32 bitar, ingen decimaldel, och den du ska välja om du inte har en bra anledning att välja något annat."
parent: Variabler
nav_order: 70
---
# Integer (int)

Heltal är grunden: antal produkter i en kundvagn, ålder, index i en lista, ett varvräknarvärde. I C# heter standardtypen för dem `int`.

## När du läst detta ska du kunna

- Förklara vad `int` är och vilka värden den rymmer
- Veta att `int` och `Int32` är samma sak
- Använda `int?` när ett heltal kan saknas
- Undvika fällan med heltalsdivision

## TL;DR

`int` är ett 32-bitars heltal, från -2 147 483 648 till 2 147 483 647. Den har ingen decimaldel, och delar du två `int` får du en `int` tillbaka. För större tal, se [Long](long.md), för mindre, se [Byte och Short](byte-short.md). Hela familjen finns på [Heltal](integers.md).

## Vad är ett heltal?

Ett heltal är ett tal utan decimaler: positivt, negativt eller noll. Det är snabbt och tar lite minne (4 byte), och det blir aldrig några avrundningsfel. Priset är att du inte kan lagra `3,5`, och att det finns en övre och undre gräns.

```csharp
Console.WriteLine(int.MinValue + " " + int.MaxValue);
```

```text
-2147483648 2147483647
```

## Exempel: en kalkylator som adderar

```csharp
int num1 = 10;
int num2 = 5;

int sum = num1 + num2;

Console.WriteLine($"Summan av {num1} och {num2} är: {sum}");
```

```text
Summan av 10 och 5 är: 15
```

Du kan deklarera och tilldela på en gång, eller dela upp det:

```csharp
int age = 25;       // deklarera och tilldela
int quantity;       // deklarera utan värde
quantity = 10;      // tilldela senare
```

## int eller Int32?

Det är samma sak. `int` är C#:s alias för strukturen `System.Int32`, så båda raderna betyder exakt detsamma:

```csharp
Console.WriteLine(typeof(int) == typeof(Int32));   // True
```

Du behöver inte välja mellan en "enkel" typ och en "objekttyp" när du ska lägga heltal i en lista. `List<int>` fungerar rakt av.

```csharp
var scores = new List<int> { 3, 7, 5 };
scores.Add(9);
Console.WriteLine(scores.Sum());   // 24
```

## När heltalet kan saknas: int?

En vanlig `int` har alltid ett värde. Behöver du kunna säga "ingen ålder angiven" gör du den nullable med ett frågetecken:

```csharp
int? maybeAge = null;
Console.WriteLine(maybeAge.HasValue);   // False
Console.WriteLine(maybeAge ?? -1);      // -1, reservvärdet när det saknas
```

Läs mer om detta i [Null och nullable](nullable.md).

## Från text till heltal

```csharp
Console.WriteLine(int.Parse("42") + 1);                // 43
if (int.TryParse("tjugo", out int result)) Console.WriteLine(result);
else Console.WriteLine("tjugo är inget heltal");
```

`int.Parse` kraschar med ett undantag om texten inte är ett heltal. `int.TryParse` returnerar `false` i stället, och är det du vill ha när användaren skriver in något.

## Heltalsdivision och rest

Delar du två `int` med `/` kapas decimalerna bort, de avrundas inte. `%` ger resten:

```csharp
Console.WriteLine(7 / 2);       // 3
Console.WriteLine(7 % 2);       // 1
Console.WriteLine(7 / 2.0);     // 3,5 (ett decimaltal i uträkningen räcker)
```

## Termer

| Term | Förklaring |
| --- | --- |
| Heltal | Tal utan decimaler, positiva, negativa eller noll. |
| `int` | C#:s 32-bitars heltalstyp, alias för `System.Int32`. |
| `int?` | Ett heltal som även kan vara `null`. |
| Heltalsdivision | Division där båda talen är heltal, och resultatet är ett heltal. |
| Rest (`%`) | Det som blir över efter heltalsdivision. |

La du märke till att heltalsdivision slänger bort decimalerna? `7 / 2` blir 3. C# avrundar inte, den kapar.

## Slutsats

Välj `int` till nästan allt som är heltal. Går det över gränserna, byt till `long`, och behöver du spara minne i stora mängder kan `byte` eller `short` räcka.

## Obligatorisk dad joke

Varför älskar programmerare heltal? För att de är "helt" fantastiska för matematiska trick och programmeringsknep!
