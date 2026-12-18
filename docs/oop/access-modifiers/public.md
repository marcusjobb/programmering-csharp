---
title: Public
description: "Public är en åtkomstmoderator som gör att en klass, metod eller egenskap är tillgänglig för alla klasser."
parent: Åtkomstmoderator
nav_order: 40
---
# Public

Public är en åtkomstmoderator som gör att en klass, metod eller egenskap är tillgänglig för alla klasser.

## Beskrivning

Med public kan vi göra en klass, metod eller egenskap tillgänglig för alla klasser. Detta är bra om vi vill dela kod mellan flera klasser i olika projekt.

## Exempel

```csharp
public class Person
{
    public string Name { get; set; }
    public int Age { get; set; }
}
```

## Förklaring

I exemplet ovan är klassen Person tillgänglig för alla klasser i alla projekt. Detta gör att vi kan skapa en ny instans av Person i en annan klass och lägga till ett namn och ålder.

## Public är ett löfte

Det som är `public` är ett löfte till alla som använder din kod. Ändrar du namn eller beteende på en publik metod kan kod du aldrig sett sluta fungera. Gör därför bara publikt det som verkligen ska användas utifrån, och håll fälten privata.

I exemplet ovan går det att skriva `person.Age = -5`, eftersom egenskapen är publik och saknar kontroll. Vill du hindra det gör du setter-delen `private` eller validerar den (se [Properties](../properties.md) och [Inkapsling](../encapsulation.md)).
