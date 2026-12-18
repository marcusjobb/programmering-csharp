---
title: Polymorfism
description: "Polymorfism kommer från grekiskans poly = många och morphe = form. Det är en av de viktigaste egenskaperna i objektorienterad programmering."
parent: Objektorienterad programmering (OOP)
nav_order: 90
has_children: True
---
# Polymorfism

Polymorfism kommer från grekiskans poly = många och morphe = form. Det är en av de viktigaste egenskaperna i objektorienterad programmering.

## Beskrivning

Det är en egenskap som gör att objekt som ärver från samma familj av en klass eller ett interface, kan hanteras som om de vore samma typ. Detta ger oss möjligheten att skapa en lista av olika objekt från samma familj och ändå kunna hantera dem på samma sätt.
Polymorfism ger oss många fördelar
- Att byta ut delar av programmet utan att behöva ändra resten av programmet.
- Att skapa en metod som kan hantera olika typer av objekt utan att behöva skapa en metod för varje typ av objekt.
- Att skapa plugins till programmet utan att behöva ändra i programmet.
med mera..

Se [Tom Coreys](https://www.youtube.com/watch?v=A7qwuFnyIpM) föreläsning om Interfaces i C#.

## När du läst detta ska du kunna

- Förklara vad polymorfism är med egna ord
- Skilja på deklarerad typ och faktisk typ
- Välja mellan arv med `virtual`/`override`, en abstrakt klass och ett interface

## Tre vägar till polymorfism

Kapitlet går igenom tre sätt att få "samma anrop, olika svar":

| Väg | Passar när | Sida |
|-----|------------|------|
| Vanligt arv med `virtual` och `override` | Subklasserna är en särskild sorts av basklassen och delar kod | [Grunderna](basics.md) |
| Abstrakt klass | Basklassen ska ha färdig, delad kod *och* tvinga subklasserna att fylla i resten | [Abstrakta klasser](abstract-classes/index.md) |
| Interface | Helt olika klasser ska kunna lova samma kontrakt, och en klass kan implementera flera | [Interfaces](interfaces/index.md) |

Börja med [Grunderna](basics.md). Resten bygger vidare på det.

## Testa dig själv

1. Du skriver `Animal a = new Dog("Fido"); a.PlaySound();` och `Dog` har skrivit över den virtuella `PlaySound`. Vilken version körs?
2. Varför kompilerar inte `a.Bite()` när `Bite()` bara finns på `Dog`?
3. Vad avgör vilken `PlaySound` som körs: variabelns deklarerade typ eller objektets faktiska typ?

<details>
<summary>Lösningsförslag</summary>

1. `Dog`s version. C# väljer metod efter objektets faktiska typ när programmet körs.
2. Kompilatorn tittar på den deklarerade typen, `Animal`, och `Animal` har ingen `Bite()`. Kolla typen med `a is Dog dog` om du vill åt den.
3. Den faktiska typen avgör vilken *metod* som körs, den deklarerade typen avgör vilka metoder du *får* anropa.

</details>

## referenser

- [Polymorfism](https://www.youtube.com/watch?v=QZ0ZQY1B5WA)
- [Polymorfism på W3Schools](https://www.w3schools.com/cs/cs_polymorphism.asp)
- [Polymorfism på GeeksforGeeks](https://www.geeksforgeeks.org/polymorphism-in-c-sharp/)
- [Polymorfism på TutorialsPoint](https://www.tutorialspoint.com/csharp/csharp_polymorphism.htm)
- [Polymorfism på Tutorialspoint](https://www.tutorialspoint.com/csharp/csharp_polymorphism.htm)
- [Polymorfism på Microsoft](https://docs.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/polymorphism)
