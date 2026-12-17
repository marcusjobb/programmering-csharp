---
title: Datastrukturer
description: "Olika sätt att lagra en samling av data — och varför valet mellan dem sällan handlar om vad som fungerar, utan om vad som fungerar bäst för just det du gör."
parent: C# bok
nav_order: 70
has_children: True
---
# Datastrukturer

En datastruktur är ett organiserat sätt att lagra flera värden tillsammans. Nästan alla program behöver hantera mer än ett värde av samma sort — en lista med studenter, ett register över priser, en kö av jobb att bearbeta — och vilken struktur du väljer avgör hur enkelt och snabbt det går att söka, sortera, lägga till och ta bort.

## Grunderna — sekventiell lagring

- [Arrays](arrays.md) — fast storlek, indexering, den enklaste formen
- [List\<T\>](list.md) — samma idé som en array, men den kan växa och krympa
- [Tvådimensionella arrayer](two-dimensional-arrays.md), [Tredimensionella arrayer](three-dimensional-arrays.md), [Jagged arrays](jagged-arrays.md) — när en enda rad av värden inte räcker
- [Array övningar](array-exercises/index.md) — träna på det du just läst

## Uppslagning — hämta via nyckel, inte position

- [Dictionary](dictionary.md) — nyckel-värde-par, som en telefonbok i kod
- [Map](map.md) — idén bakom Dictionary, med IDictionary och SortedDictionary
- [HashSet](hash-set.md) — bara unika värden, ingen given ordning
- [IList och IDictionary](interface-vs-concrete-type.md) — gränssnitten bakom List och Dictionary, och varför de spelar roll i metodsignaturer

## Kö-strukturer — ordningen bestämmer vad du får ut

- [Stack och Queue](stack-queue.md) — LIFO och FIFO, senast in/först in

## Länkade strukturer

- [LinkedList](linked-list.md) — noder som pekar på varandra, istället för sammanhängande minne

## Fråga och bearbeta samlingar

- [LINQ](linq-streams.md) — filtrera, transformera och aggregera utan handskrivna loopar
- [Sökalgoritmer](../algorithms/search-algorithms.md) — linjär sökning, binärsökning och skillnaden i hastighet

## Skriv din egen, återanvändbara struktur

- [Generics](generics.md) — samma kod, vilken typ som helst — det som gör `List<T>` möjlig i första taget

## Testa dig själv

- [Testa dig själv](test-yourself.md) — kontrollera att det satt sig innan du går vidare

Du behöver inte välja rätt första gången. Börja med en `List<T>` och byt när det börjar skava.
