---
title: Do While
description: "do-while kör blocket först och kontrollerar villkoret efteråt, så koden körs alltid minst en gång. Perfekt för menyer och inmatning."
parent: Loopar
nav_order: 40
---
# Do While

En artikel om `do-while`: loopen som alltid gör något minst en gång och sedan fortsätter så länge ett villkor är sant.

## När du läst detta ska du kunna

- Förklara skillnaden mellan `while` och `do-while`
- Använda `do-while` när något måste ske minst en gång
- Undvika de två vanliga fällorna: glömt semikolon och variabel i fel scope

## Beskrivning

`do-while` liknar [`while`](while.md). Skillnaden är att villkoret kontrolleras **efter** varje varv, så loopen körs alltid minst en gång. Det är användbart när du måste göra något innan du kan avgöra om det ska göras igen.

| Loop | Ordning |
|------|---------|
| `while` | Kontrollera villkor, kör blocket, upprepa |
| `do-while` | Kör blocket, kontrollera villkor, upprepa |

## Exempel

```csharp
int i = 0;
do
{
    Console.WriteLine(i);
    i++;
} while (i < 10);
```

```text
0
1
2
3
4
5
6
7
8
9
```

Här startar `i` på 0, och blocket skriver ut och ökar det. Efter varje varv frågar `while (i < 10)` om vi ska köra igen. När `i` blir 10 är svaret nej, och loopen slutar. Så 10 varv, med värdena 0 till 9.

Är villkoret falskt redan från början körs blocket ändå en gång:

```csharp
int never = 10;
do
{
    Console.WriteLine("Körs en gång trots att 10 < 5 är falskt");
} while (never < 5);
```

```text
Körs en gång trots att 10 < 5 är falskt
```

## En meny

Tänk på en meny: du måste visa den en gång innan någon kan välja "avsluta". Precis där passar `do-while`.

```csharp
int choice;
do
{
    Console.WriteLine("1 - Starta spelet");
    Console.WriteLine("2 - Avsluta");
    Console.Write("Ditt val: ");
} while (!int.TryParse(Console.ReadLine(), out choice) || (choice != 1 && choice != 2));
Console.WriteLine($"Du valde: {choice}");
```

Skriver användaren `9`, sedan `x` och till slut `2`, visas menyn tre gånger och sedan `Du valde: 2`. Villkoret läser av svaret och gör `choice` tillgänglig efteråt, så vi kan använda den både i villkoret och efter loopen.

## Två vanliga fällor

**1. Semikolon efter `while`.** Till skillnad från en vanlig `while` måste en `do-while` avslutas med `;`. Glömmer du det får du `CS1002: ; expected`.

```csharp
do { } while (a < 3)     // fel: saknar ;
do { } while (a < 3);    // rätt
```

**2. Variabler inne i blocket syns inte i villkoret.** En variabel som deklareras *inuti* `do { ... }` finns bara där, och villkoret ligger utanför blocket:

```csharp
do { int inside = 1; } while (inside < 3);   // CS0103: 'inside' finns inte här
```

Deklarera variabeln före loopen, som vi gjorde med `choice` ovan.

## Termer

| Term | Förklaring |
|---|---|
| `do-while` | Loop som kör blocket först och kontrollerar villkoret efteråt. |
| Loop | Kod som upprepas tills ett villkor säger stopp. |
| Iteration | Ett varv i loopen. |
| Villkor | Ett uttryck som avgör om loopen fortsätter. |

## Summan av kardemumman

`do-while` är loopen för "gör först, fråga sen". Använd den för menyer och inmatning, där du måste visa frågan innan du kan veta svaret. Annars är `while` eller `for` oftast enklare.

## Obligatorisk dad joke

Varför älskar programmerare `do-while`-loopen? För att de alltid får ett *bra* resultat, minst en gång! 😄
