---
title: decimal
description: "decimal är C#:s typ för exakta decimaltal. Den är gjord för pengar, där varje öre ska stämma."
parent: Variabler
nav_order: 120
---
# decimal

När du räknar pengar vill du inte att 0,1 + 0,2 blir 0,30000000000000004. Banken blir ledsen över försvunna ören, och kunden ännu ledsnare. För det finns `decimal`.

## När du läst detta ska du kunna

- Förklara skillnaden mellan `float`/`double` och `decimal`
- Skriva `decimal`-literaler med `m` och undvika att blanda typerna
- Avrunda ett belopp på ett sätt du själv har valt
- Veta vad du gör när du behöver ännu större precision än `decimal` ger

## TL;DR

`decimal` lagrar tal i bas 10 med 28–29 signifikanta siffror, så `0.1m + 0.2m` blir exakt `0.3m`. Den är långsammare än `double` och tar 16 byte, men är rätt val för pengar. Typerna går inte att blanda utan en explicit cast.

## Tre typer för decimaltal

```csharp
float floatNumber = 3.14159265358979f;
double doubleNumber = 3.141592653589793;
decimal decimalNumber = 3.1415926535897932384626433833m;

Console.WriteLine("Float: " + floatNumber);
Console.WriteLine("Double: " + doubleNumber);
Console.WriteLine("Decimal: " + decimalNumber);
```

```text
Float: 3,1415927
Double: 3,141592653589793
Decimal: 3,1415926535897932384626433833
```

`float` och `double` är snabba men har bara ett begränsat antal siffror, och de är binära. `decimal` är långsammare och tar mer minne, men den kan lagra decimaltal i bas 10, precis som du skriver dem. Därför blir:

```csharp
Console.WriteLine(0.1m + 0.2m == 0.3m);   // True
Console.WriteLine(1m / 3);                // 0,3333333333333333333333333333
```

Observera att `decimal` inte är obegränsat exakt: `1m / 3` kan heller inte skrivas helt, och efter 28 siffror tar det slut. Behöver du godtyckligt stora **heltal** finns `System.Numerics.BigInteger` (`BigInteger.Pow(2, 100)` ger `1267650600228229401496703205376`). Något motsvarande för godtyckligt exakta decimaltal finns inte inbyggt i C#.

## Skriv m, och blanda inte

En literal utan suffix är en `double`, så pengar skrivs med `m`:

```csharp
decimal price = 199.90m;
```

Och `decimal` och `double` går inte att blanda i samma uträkning, för att kompilatorn vill att du fattar beslutet:

```csharp
double fromDouble = 0.1;
// decimal fel = price + fromDouble;   // CS0019: + fungerar inte mellan decimal och double
decimal converted = (decimal)fromDouble;
```

## Skalan följer med

En `decimal` kommer ihåg hur många decimaler du skrev:

```csharp
Console.WriteLine(1.10m);            // 1,10
Console.WriteLine(1.1m);             // 1,1
Console.WriteLine(1.10m + 1.1m);     // 2,20
Console.WriteLine(2m * 3.50m);       // 7,00
```

Det är praktiskt när du skriver ut belopp: `2,20 kr` står ut snyggare än `2,2 kr`.

## Avrunda pengar

`Math.Round` på en `decimal` avrundar som standard till närmaste *jämna* tal när det ligger precis mitt emellan (bankers avrundning). Vill du ha den avrundning du lärde dig i skolan anger du det:

```csharp
Console.WriteLine(Math.Round(2.5m));                                // 2
Console.WriteLine(Math.Round(3.5m));                                // 4
Console.WriteLine(Math.Round(2.5m, MidpointRounding.AwayFromZero)); // 3
Console.WriteLine(Math.Round(2.345m, 2));                           // 2,34
Console.WriteLine(Math.Round(2.355m, 2));                           // 2,36
```

Ett komplett exempel, 25 % moms på ett pris:

```csharp
var vat = price * 0.25m;
Console.WriteLine($"{price:C} + moms {vat:C} = {price + vat:C}");
```

```text
199,90 kr + moms 49,98 kr = 249,88 kr
```

Momsen blev 49,975 och visas avrundad. Vill du *spara* beloppet avrundat, ta `Math.Round(price * 0.25m, 2)`.

## Gränser

`decimal` rymmer mycket (`79228162514264337593543950335` som mest), men går du över gränsen får du ett fel i stället för att talet slår runt:

```csharp
decimal tooBig = decimal.MaxValue;
tooBig += 1;   // OverflowException
```

## Termer

| Term | Förklaring |
| --- | --- |
| `decimal` | 128-bitars decimaltal i bas 10, 28–29 signifikanta siffror. |
| `m` | Suffix som visar att en literal är en `decimal`. |
| Skala | Antalet decimaler ett decimaltal håller reda på. |
| Bankers avrundning | Avrundning av mittvärden till närmaste jämna tal. |
| `BigInteger` | Heltal utan övre gräns, i `System.Numerics`. |

Räknar du pengar? Tänk efter en gång extra, och skriv `m`.

## Slutsats

`double` för fysik och koordinater, `decimal` för pengar. Du vet nu varför: den ena är snabb och nästan rätt, den andra är exakt i bas 10. Mer jämförelse finns på [Decimaltal](decimals.md) och [double och float](double-float.md).
