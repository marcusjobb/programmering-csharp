---
title: Talformat
description: "Med egna talformat som #,##0.00 bestämmer du själv hur ett tal ska se ut: antal decimaler, tusentalsavskiljare, procent och text."
parent: Variabler
nav_order: 230
---
# Talformat

Att få siffror att se snygga och välorganiserade ut är inte svårt när du kan mönsterspråket. I [Formatering och utskrift](formatting.md) lärde du dig de färdiga koderna (`N2`, `P1`, `C`). Här tittar vi på de **egna** formaten, där du ritar upp hur talet ska se ut med ett mönster.

## När du läst detta ska du kunna

- Skriva ett eget talformat med `0`, `#`, `,` och `.`
- Lägga till text och procent i formatet
- Ge positiva, negativa tal och noll olika utseende
- Styra språk och avskiljare med `CultureInfo`

## TL;DR

`värde.ToString("#,##0.00")` formaterar efter ett mönster. `0` är en siffra som alltid visas, `#` en siffra som visas om den behövs, `,` en tusentalsavskiljare och `.` decimaltecknet. Vilka tecken som verkligen skrivs ut avgörs av språkinställningen.

## Första exemplet

```csharp
using System.Globalization;

var sv = new CultureInfo("sv-SE");
double price = 55.75;
string formattedPrice = price.ToString("#,##0.00' kr'", sv);
Console.WriteLine("Produktpris: " + formattedPrice);
```

```text
Produktpris: 55,75 kr
```

Mönstret är alltid skrivet med punkt som decimaltecken och komma som tusentalsavskiljare. Vad som kommer ut avgörs av kulturen (`sv`), och på svenska blir det komma och mellanrum. Text i mönstret sätts inom apostrofer (`' kr'`) eller citattecken (`\" kr\"`), så att kompilatorn inte tror att bokstäverna är kod.

Coolt, eller hur? :)

## Mönstertecken

| Tecken | Betyder | Exempel | Resultat (1234,5) |
| --- | --- | --- | --- |
| `0` | en siffra som alltid visas (fylls med nolla) | `0.00` | `1234,50` |
| `#` | en siffra som bara visas om den behövs | `#0.##` | `1234,5` |
| `,` | tusentalsavskiljare | `#,##0.00` | `1 234,50` |
| `.` | decimaltecken | `0.0` | `1234,5` |
| `%` | gånger 100, och ett procenttecken | `0.0%` | `123450,0%` |
| `;` | skiljer positivt, negativt och noll | `0.0;(0.0);noll` | se längre ned |
| `E+0` | exponent | `0.###E+0` | `(1234567.0)` ger `1,235E+6` |

Några vanliga mönster, med samma tal (1234,5) som i tabellen:

- `###,###.00` ger två decimaler och tusentalsavskiljare: `1 234,50`
- `###,###` ger heltal med tusentalsavskiljare, utan decimaler. Observera att talet **avrundas**: `1 235`
- `#0.##` ger upp till två decimaler, men inga om de inte behövs: `1234,5`, och `1234` för talet 1234

Skillnaden på `0` och `#` syns när talet är litet eller jämnt:

```csharp
Console.WriteLine((0.5).ToString("#.##", sv));    // ,5
Console.WriteLine((0.5).ToString("0.##", sv));    // 0,5
Console.WriteLine((12.345).ToString("000.###", sv));   // 012,345
```

## Ett större exempel: Han Solos last

Vi tar en kontrollrunda in i Millennium Falcon och kollar vad Han Solo har i lastrummet. Han har en massa varor han vill sälja, och han behöver hjälp med att formatera priserna. Det är viktigt att fixa fram krediter till Jabba innan han kommer och hälsar på, så vi måste se till att priserna är korrekta. Pengar är `decimal`, och vi använder en lista så att ordningen blir densamma som vi skrev.

```csharp
using System.Globalization;

var sv = new CultureInfo("sv-SE");
var cargo = new (string Name, decimal Value)[]
{
    ("Spice", 5000m),
    ("Stöldgods (juveler)", 10000m),
    ("Arkeologiska artefakter", 15000m),
    ("Replikor av kända konstverk", 20000m),
    ("Olovlig teknologi", 25000m),
    ("Vapen", 30000m),
};
decimal jabbaDebt = 55000m;
decimal totalValue = cargo.Sum(c => c.Value);
const string pattern = "#,##0.00";

Console.WriteLine("Han Solos last och dess värde");
Console.WriteLine("-----------------------------");
foreach (var (name, value) in cargo)
{
    Console.WriteLine($"{name}: {value.ToString(pattern, sv)} krediter");
}
Console.WriteLine("-----------------------------");
Console.WriteLine($"Totalt värde av lasten: {totalValue.ToString(pattern, sv)} krediter");
Console.WriteLine($"Skuld till Jabba: {jabbaDebt.ToString(pattern, sv)} krediter");
Console.WriteLine($"Vinst: {(totalValue - jabbaDebt).ToString(pattern, sv)} krediter");
```

```text
Han Solos last och dess värde
-----------------------------
Spice: 5 000,00 krediter
Stöldgods (juveler): 10 000,00 krediter
Arkeologiska artefakter: 15 000,00 krediter
Replikor av kända konstverk: 20 000,00 krediter
Olovlig teknologi: 25 000,00 krediter
Vapen: 30 000,00 krediter
-----------------------------
Totalt värde av lasten: 105 000,00 krediter
Skuld till Jabba: 55 000,00 krediter
Vinst: 50 000,00 krediter
```

Mönstret ligger i en konstant, så att alla rader garanterat ser likadana ut. Vill du byta stil ändrar du på ett ställe.

## Positivt, negativt och noll

Med semikolon får du upp till tre mönster i ett: ett för positiva tal, ett för negativa och ett för noll.

```csharp
string pattern = "#,##0.00;(#,##0.00);noll";
Console.WriteLine((1234.5).ToString(pattern, sv));    // 1 234,50
Console.WriteLine((-1234.5).ToString(pattern, sv));   // (1 234,50)
Console.WriteLine((0.0).ToString(pattern, sv));       // noll
```

Redovisningsfolk älskar det: negativa belopp i parentes.

## Språk och avskiljare

Samma mönster ger olika utskrift beroende på kultur:

```csharp
Console.WriteLine((1234.5).ToString("#,##0.00", CultureInfo.InvariantCulture));  // 1,234.50
Console.WriteLine((1234.5).ToString("#,##0.00", new CultureInfo("de-DE")));      // 1.234,50
```

Vill du ändra något enstaka, till exempel avskiljaren, tar du en kopia av kulturens `NumberFormat` och byter den:

```csharp
var nfi = (NumberFormatInfo)sv.NumberFormat.Clone();
nfi.NumberGroupSeparator = ".";
Console.WriteLine((1234567.891).ToString("N2", nfi));   // 1.234.567,89
```

Åt andra hållet, från text till tal, läser `decimal.Parse` med samma regler, så ange kultur även där:

```csharp
Console.WriteLine(decimal.Parse("1234,56789", sv));                          // 1234,56789
Console.WriteLine(decimal.Parse("1234.56789", CultureInfo.InvariantCulture)); // 1234,56789
```

## Funktioner

I andra språk ställer man in antalet siffror med metoder på ett formateringsobjekt. I C# gör du det med mönstret, eller med en siffra efter en färdig kod.

| Vill du ... | Skriv | Exempel | Resultat |
| --- | --- | --- | --- |
| minst två decimaler | `0.00` | `(1234.5).ToString("0.00")` | `1234,50` |
| minst två, högst fyra decimaler | `0.00##` | `(1234.56789).ToString("0.00##")` | `1234,5679` |
| exakt antal decimaler | `N4` | `(1234.5).ToString("N4")` | `1 234,5000` |
| minst tre siffror före decimaltecknet | `000.###` | `(12.345).ToString("000.###")` | `012,345` |
| stänga av tusentalsavskiljare | `0.00` | `(123456.789).ToString("0.00")` | `123456,79` |
| med tusentalsavskiljare | `#,##0.00` | `(123456.789).ToString("#,##0.00")` | `123 456,79` |
| procent | `0.0%` | `(0.1575).ToString("0.0%")` | `15,8%` |

Det finns inget direkt motsvarande ett högsta antal heltalssiffror. Det löser du genom att kapa talet först, till exempel med `%`.

## Termer

| Term | Förklaring |
| --- | --- |
| Talformat | Ett mönster som beskriver hur ett tal ska visas. |
| `0` / `#` | Siffra som alltid visas / som bara visas vid behov. |
| `CultureInfo` | Språk- och landsinställning som styr tecknen. |
| `NumberFormatInfo` | Inställningarna (avskiljare, symboler) för en kultur. |

## Slutsats

Vad har vi lärt oss? Talet är detsamma, det är bara klädseln vi byter. Ett talformat är garderoben.

Så se till att utforska verktyget och låt dina siffror få en egen stil.
