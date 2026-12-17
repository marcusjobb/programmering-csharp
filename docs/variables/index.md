---
title: Variabler
description: "En variabel är en behållare som används för att lagra data. I C# måste alla variabler deklareras innan de kan användas. Detta innebär att du måste ange…"
parent: C# bok
nav_order: 20
has_children: True
---
# Variabler

En variabel är en behållare som används för att lagra data. I C# måste alla variabler deklareras innan de kan användas. Detta innebär att du måste ange vilken typ av data som variabeln kommer att lagra.

![Diagram](diagrams/index-1.png)

<!-- mermaid: diagrams/index_1.mmd -->

Tänk på en låda med en etikett. Etiketten är namnet, innehållet kan du byta.

## Exempel

```csharp
// Deklarera en variabel av typen int.
int number = 1138;

// Deklarera en variabel av typen string.
string name = "Obi Wan Kenobi";

// Deklarera en variabel av typen bool.
bool isJedi = true;

// Deklarera en variabel av typen double.
double pi = 3.14;

// Deklarera en variabel av typen char.
char letter = 'J';
```

I detta exempel har vi deklarerat fem variabler. 

1. Den första är en int, vilket innebär att den kan lagra heltal. 
2. Den andra är en sträng, vilket innebär att den kan lagra text. 
3. Den tredje är en bool, vilket innebär att den kan lagra sant eller falskt. 
4. Den fjärde är en double, vilket innebär att den kan lagra decimaltal. 
5. Den femte är en char, vilket innebär att den kan lagra ett tecken.

## Fördjupning per typfamilj

- [Heltal](integers.md) — `int`, `long`, `byte` och resten av familjen, plus overflow. Djupare: [Integer](integer.md), [Long](long.md), [Byte och Short](byte-short.md)
- [Decimaltal](decimals.md) — `float`, `double`, `decimal` och varför pengar alltid ska vara `decimal`. Djupare: [double och float](double-float.md), [decimal](decimal.md)
- [Tecken och text](characters-and-text.md) — `char`, `string`, och varför strängar är oföränderliga
- [Boolean](boolean.md) och [var](var.md) — sant eller falskt, och att låta kompilatorn välja typ
- [string.Format](string-format.md), [Meddelandemallar](message-format.md), [Talformat](decimal-format.md) och [string.Join](string-joiner.md) — mer om text och utskrift
- [Arbetad tid](example-time-report.md) och [Kladdkaka](example-chocolate-cake.md) — två exempel där variabler gör jobbet
