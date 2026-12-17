---
title: double och float
description: "double och float lagrar decimaltal som binära flyttal. De är snabba, men ger små avrundningsfel som du måste känna till."
parent: Variabler
nav_order: 110
---
# double och float

Hur lagrar en dator 3,14? Och varför ger `0.1 + 0.2` inte riktigt 0,3? C# har två typer för flyttal: `double` och `float`. Det är hjälten och sidekicken i decimalvärlden.

## När du läst detta ska du kunna

- Skilja mellan `double` och `float`
- Välja rätt typ för uppgiften
- Skriva `float`-literaler rätt, med `f` efter talet
- Veta när du i stället ska ta `decimal` (se [Decimal](decimal.md))

## TL;DR

`double` är 64 bitar och standardvalet för decimaltal. `float` är 32 bitar, tar halva minnet och har lägre precision. Båda är binära flyttal och kan ge små avrundningsfel. Gäller det pengar, ta `decimal`.

## double och float: skillnaden

| | `float` | `double` |
| --- | --- | --- |
| Storlek | 32 bitar | 64 bitar |
| Precision | ca 6–9 signifikanta siffror | ca 15–17 signifikanta siffror |
| Literal | `3.14f` | `3.14` |
| .NET-typ | `System.Single` | `System.Double` |
| Används till | grafik, stora datamängder där minnet är knappt | nästan allt annat |

Ett decimaltal som `3.14` utan suffix är alltid en `double`. Vill du ha en `float` måste du skriva `f` efter talet, annars säger kompilatorn ifrån:

```csharp
float ok = 3.14f;
// float fel = 3.14;   // CS0664: en double-literal går inte att stoppa i en float
```

Vill du ha en `decimal` skriver du `m`: `3.14m`.

Tänk på att decimaltecknet i koden alltid är en **punkt**. Vid utskrift används däremot datorns språkinställning, så på en svensk dator skrivs `3.14` ut som `3,14`. Hur du styr det finns under [Formatering och utskrift](formatting.md).

## Exempel: float och double

```csharp
float floatNumber = 3.14f;
double doubleNumber = 3.14;
decimal decimalNumber = 3.14m;
float goat = 13.37f;

Console.WriteLine($"Float number: {floatNumber}");
Console.WriteLine($"Double number: {doubleNumber}");
Console.WriteLine($"Decimal number: {decimalNumber}");
Console.WriteLine($"Goat: {goat}!!!");
```

```text
Float number: 3,14
Double number: 3,14
Decimal number: 3,14
Goat: 13,37!!!
```

## En liten berättelse: månadsbetalningen

Du bygger ett litet program som räknar ut ränta per månad:

```csharp
double loanAmount = 10000;
double interestRate = 0.05;

double monthlyPayment = loanAmount * interestRate / 12;
Console.WriteLine($"Monthly Payment: {monthlyPayment}");
Console.WriteLine($"Monthly Payment: {monthlyPayment:N2} kr");
```

```text
Monthly Payment: 41,666666666666664
Monthly Payment: 41,67 kr
```

Lägg märke till att `double` ger dig alla sina siffror om du inte ber om något annat. `:N2` ger två decimaler och ett pris som ser ut som ett pris.

Det finns ingen separat objekttyp som du behöver välja mellan, som i vissa andra språk: `double` är bara ett alias för `System.Double`, och ska värdet kunna saknas skriver du `double?`.

## Avrundningsfel

Både `double` och `float` lagrar tal binärt, och många decimaltal går inte att skriva exakt i binärt, på samma sätt som 1/3 inte går att skriva exakt som decimaltal. Testa `0.1 + 0.2` och titta noga. Lurigt, eller hur?

```csharp
Console.WriteLine(0.1 + 0.2);        // 0,30000000000000004
Console.WriteLine(0.1f + 0.2f);      // 0,3 (float har färre siffror och döljer felet)
Console.WriteLine(0.1 + 0.2 == 0.3); // False
```

Jämför därför aldrig flyttal med `==`. Kontrollera att skillnaden är tillräckligt liten:

```csharp
Console.WriteLine(Math.Abs((0.1 + 0.2) - 0.3) < 0.0001);   // True
```

Och för pengar: använd `decimal`. Mer om valet finns på [Decimaltal](decimals.md).

## Specialvärden

Delar du ett heltal med noll kraschar programmet. Delar du ett flyttal med noll gör det inte det:

```csharp
Console.WriteLine(1.0 / 0);              // ∞
Console.WriteLine(0.0 / 0);              // NaN
Console.WriteLine(double.IsNaN(0.0 / 0)); // True
```

`NaN` betyder "Not a Number" och sprider sig i alla uträkningar den är med i. Kolla efter den med `double.IsNaN`, aldrig med `==`. Även `float` har gränser: `16_777_217f` lagras som `16777216`, eftersom `float` bara har plats för ungefär sju siffror.

## Fördelar och begränsningar

- **double:** hög precision och stort värdeområde. Dubbelt så mycket minne som `float`.
- **float:** liten och snabb att flytta runt, men avrundningsfelen märks tidigare.
- **Båda:** binära, så inte exakta för decimaltal som `0.1`.

## Termer

| Term | Förklaring |
| --- | --- |
| `double` | 64-bitars flyttal. Standardtypen för decimaltal. |
| `float` | 32-bitars flyttal. Kräver `f` efter literalen. |
| Flyttal | Decimaltal lagrade binärt med mantissa och exponent. |
| Avrundningsfel | Små avvikelser som uppstår när ett tal inte går att lagra exakt. |
| `NaN` | "Inte ett tal", resultatet av till exempel `0.0 / 0`. |

## Slutsats

Till vardags räcker `double`. Välj `float` när minnet är knappt och precisionen inte är viktig, och `decimal` när det gäller pengar.

## Obligatorisk dad joke

Varför programmerar inte programmerare på stranden? För att de inte gillar "sandboxar"!

*Det förklarar varför Anakin Skywalker inte gillade sand...*
