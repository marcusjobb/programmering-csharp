---
title: var
description: "Med var låter du kompilatorn räkna ut typen åt dig. Variabeln är fortfarande starkt typad, den slipper bara att du skriver typen två gånger."
parent: Variabler
nav_order: 50
---
# var

`var` är ett nyckelord som låter kompilatorn gissa typen på en lokal variabel utifrån värdet du ger den. Det kallas typinferens och finns sedan C# 3.0. Tänk på att den inte alltid gissar det du hade tänkt.

## När du läst detta ska du kunna

- Förklara vad `var` gör, och att typen avgörs när koden kompileras
- Skilja `var` från JavaScripts `var` och från `dynamic`
- Veta när `var` går att använda och när den inte gör det
- Avgöra när `var` gör koden bättre och när den gör den sämre

## TL;DR

`var` byter inte ut typen, den hoppar bara över att du skriver den. Typen bestäms av kompilatorn vid första tilldelningen och står sedan fast. Använd `var` när typen syns på högersidan.

## Vad är var?

```csharp
var cash = 2500;
Console.WriteLine($"{cash} är en {cash.GetType().Name}");
```

```text
2500 är en Int32
```

Eftersom vi skrev ett heltal gissar C# att `cash` är en `int`. När det gäller pengar vill vi nog ha något annat, och då får vi hjälpa kompilatorn på traven med värdet:

```csharp
var cashAsDouble = 2500.0;   // double
var cashAsDecimal = 2500m;   // decimal
Console.WriteLine($"{cashAsDouble.GetType().Name}, {cashAsDecimal.GetType().Name}");
```

```text
Double, Decimal
```

Pengar ska vara `decimal`, se [Decimaltal](decimals.md).

## Exempel

```csharp
var age = 25;
var name = "Alice"; // Who the f*ck is Alice?
var point = new Point(10, 20);
var names = new List<string> { "Anakin", "Padmé" };
```

`age` är en `int`, `name` en `string`, `point` en `Point` (en liten `record Point(int X, int Y);`) och `names` en `List<string>`. Allt kompilatorn behöver veta står redan på högersidan.

C#:s `var` är inte som JavaScripts, där `var` är ett sätt att deklarera en variabel som kan hålla vad som helst. I C# är variabeln lika starkt typad som om du skrivit typen själv:

```csharp
var age = 25;
age = 26;             // går bra, fortfarande en int
// age = "tjugosex";  // kompilerar inte: CS0029, string går inte att göra om till int
```

Vill du ha en variabel som verkligen byter typ finns `dynamic`, men det är en helt annan sak och sällan det du vill ha.

## Det här går inte

```csharp
var x;          // CS0818: kompilatorn har inget värde att gissa utifrån
var n = null;   // CS0815: null har ingen typ
```

`var` fungerar bara på **lokala variabler** med ett startvärde. Fält i en klass och metodparametrar måste ha en skriven typ.

## Måste jag skriva typen två gånger?

I stället för `var` kan du låta typen stå till vänster och korta ner högersidan med *target-typed new*:

```csharp
Point other = new(1, 2);
```

Båda raderna gör nästan samma sak. Välj det som du och ditt team tycker är lättast att läsa.

## Fördelar

- **Kompakt kod.** `var customers = new Dictionary<string, List<Order>>();` är mindre upprepning än typen två gånger.
- **Lättare att ändra.** Byter du returtyp på en metod behöver du inte rätta alla deklarationer.
- **Bra med anonyma typer och LINQ.** Ibland har typen inget namn att skriva, och då är `var` enda vägen.

## Begränsningar

- **Sämre läsbarhet** när typen inte syns: `var result = Calculate();` säger ingenting om vad `result` är.
- **Överanvändning.** `var` överallt gör att läsaren måste gissa lika mycket som kompilatorn.

## Tumregel

- Använd `var` när typen är uppenbar av högersidan: `new ...`, en literal, en cast.
- Använd den skrivna typen när det inte framgår, till exempel `int count = GetCount();`.
- Under de första kapitlen är det bra att skriva ut typerna, så att du själv lär dig vilka de är. Sedan är det fritt fram.

## Slutsats

`var` är bekvämlighet, inte magi. Typen är densamma som om du skrivit den, och kompilatorn kontrollerar den lika noga. Använd den när den gör koden kortare *utan* att göra den svårare att läsa.

Glöm inte att `var` inte betyder "vad som helst". C# bestämmer typen direkt, och sen står den fast.

## Obligatorisk dad joke

Varför delar C#-programmerare ofta sin kod?

Sharing is caring!
