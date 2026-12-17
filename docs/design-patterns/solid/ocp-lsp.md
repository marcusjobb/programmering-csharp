---
title: "OCP och LSP — när en regel ljuger"
description: "Open/Closed: lägg till beteende utan att öppna kod som redan fungerar. Liskov: en subtyp måste hålla bastypens löften, inte bara dess signatur."
parent: SOLID
nav_order: 20
---

# OCP och LSP — när en regel ljuger

## När du läst detta ska du kunna

- Byta en växande `switch` mot regler som kan läggas till utan att något gammalt öppnas
- Förklara skillnaden mellan en typs signatur och dess kontrakt
- Skriva ett kontraktstest som körs mot alla implementationer
- Avgöra när en abstraktion kommer för tidigt

## OCP: öppen för utökning, stängd för ändring

Tomtens verkstad har många nya leksaker, och inslagningen kostar olika mycket beroende på vad gåvan är. `Gift` och `GiftType` är samma typer som på [SRP-sidan](srp.md):

**`WrappingCostSwitch.cs`**

```csharp
public static class WrappingCostSwitch
{
    public static decimal WrappingCost(Gift gift) => gift.Type switch
    {
        GiftType.Doll => 5m,
        GiftType.Train => 12m,
        GiftType.Book => 3m,
        _ => throw new InvalidOperationException($"Ingen inslagningsregel för {gift.Type}.")
    };
}
```

Det fungerar, tills tomten säger: *"Vi ska börja göra raketer. De kräver särskild inslagning."* Då måste någon öppna `WrappingCost`, som redan är testad, och ändra den. Varje ny leksak är en ny chans att råka förstöra de gamla.

Open/Closed Principle (Bertrand Meyer, 1988) säger att du ska kunna **lägga till** beteende utan att **öppna** kod som redan fungerar. Tricket är att lägga det som varierar bakom en abstraktion.

### Reglerna som egna klasser

Varje inslagningsregel svarar på två frågor: gäller jag för den här gåvan, och vad kostar det?

**`IWrappingRule.cs`**

```csharp
public interface IWrappingRule
{
    bool AppliesTo(Gift gift);
    decimal Cost(Gift gift);
}
```

**`DollRule.cs`**

```csharp
public sealed class DollRule : IWrappingRule
{
    public bool AppliesTo(Gift gift) => gift.Type == GiftType.Doll;
    public decimal Cost(Gift gift) => 5m;
}
```

`TrainRule` och `BookRule` ser likadana ut, med 12 respektive 3 kronor. Beräknaren vet inte längre vilka regler som finns:

**`WrappingCalculator.cs`**

```csharp
public sealed class WrappingCalculator(IEnumerable<IWrappingRule> rules)
{
    public decimal CostFor(Gift gift) =>
        rules.FirstOrDefault(rule => rule.AppliesTo(gift))?.Cost(gift)
        ?? throw new InvalidOperationException($"Ingen inslagningsregel för {gift.Type}.");
}
```

Och nu raketerna:

**`RocketRule.cs`**

```csharp
public sealed class RocketRule : IWrappingRule
{
    public bool AppliesTo(Gift gift) => gift.Type == GiftType.Rocket;
    public decimal Cost(Gift gift) => 25m + gift.WeightKg;
}
```

En ny klass, och en rad där reglerna sätts ihop. `WrappingCalculator` och de gamla reglerna är orörda. Det är OCP.

Lägg märke till att något ändå ändras: `GiftType.Rocket` måste finnas i enumen. OCP betyder inte att *ingenting* ändras. Det betyder att det som redan räknar rätt inte öppnas.

```csharp
[Theory]
[InlineData(GiftType.Doll, 1, 5)]
[InlineData(GiftType.Train, 4, 12)]
[InlineData(GiftType.Book, 1, 3)]
[InlineData(GiftType.Rocket, 10, 35)]
public void CostFor_KnownGift_UsesItsRule(GiftType type, double weight, double expected) =>
    Assert.Equal((decimal)expected, Calculator().CostFor(new Gift("X", type, (decimal)weight)));
```

Här är `Calculator()` en hjälpmetod i testklassen som skapar en `WrappingCalculator` med de fyra reglerna.

Mönstret har ett namn: [Strategy](../gof/behavioral/strategy.md). Ett beteende som varierar läggs bakom ett interface, och den som använder det väljer implementation.

## LSP: kontraktet är mer än signaturen

Liskov Substitution Principle (Barbara Liskov, 1987) säger att där koden förväntar sig en bastyp ska vilken subtyp som helst fungera, utan överraskningar. Det räcker inte att koden kompilerar. Kompilatorn kontrollerar redan namn och parametrar. Principen handlar om **beteende**: subtypen måste hålla löftena som basen ger.

### Presentkortet som inte väger något

Släden vill veta vad allt väger:

**`IPresent.cs`**

```csharp
public interface IPresent
{
    string Name { get; }
    decimal WeightKg { get; }
}
```

**`Toy.cs`**

```csharp
public sealed class Toy(string name, decimal weightKg) : IPresent
{
    public string Name => name;
    public decimal WeightKg => weightKg;
}
```

**`Sleigh.cs`**

```csharp
public static class Sleigh
{
    public static decimal TotalWeight(IEnumerable<IPresent> presents) => presents.Sum(p => p.WeightKg);
}
```

Så kommer en nisse med en idé: *"Vi ger bort presentkort också!"* Ett presentkort har ingen vikt, och nissen skriver:

**`GiftCard.cs`**

```csharp
public sealed class GiftCard(string name) : IPresent
{
    public string Name => name;
    public decimal WeightKg => throw new NotSupportedException("Ett presentkort väger inget.");
}
```

Det kompilerar. Men `Sleigh.TotalWeight` kraschar med `NotSupportedException` så fort ett presentkort ligger i listan, och släden kan inte lastas. Subtypen bröt löftet "jag har alltid en vikt". Typsystemet kunde inte se det, eftersom löftet aldrig skrevs ner.

### Två sätt att laga det

**A. Håll kontraktet.** Ett kort väger noll:

```csharp
public decimal WeightKg => 0m;
```

**B. Ändra kontraktet.** Dela upp i `IPresent` (har ett namn) och `IWeighable` (har en vikt). `TotalWeight` tar bara emot det som väger något.

A är enklare och räcker när noll är ett ärligt svar. B är ärligare när det inte finns något rimligt värde. Det här är samma sak som [ISP](isp-dip.md#isp-ingen-ska-tvingas-bero-på-det-den-inte-använder): dela interfacet efter vad användaren behöver.

### Kontraktstestet

Löftet kan göras körbart. Ett kontraktstest körs mot *alla* implementationer:

```csharp
public static TheoryData<IPresent> Presents => new()
{
    new Toy("Docka", 1m),
    new GiftCard("Presentkort")
};

[Theory]
[MemberData(nameof(Presents))]
public void WeightKg_NeverThrowsAndIsNotNegative(IPresent present) =>
    Assert.True(present.WeightKg >= 0m);
```

Med lösning A är testet grönt. Med den första versionen av `GiftCard` kastar `WeightKg` och testet blir rött. När någon lägger till en tredje sorts present körs samma test mot den. Det är LSP som ett test. Samma idé används för lagring i [kontraktstester för repositories](../repository-contract-tests.md).

### Ett LSP-brott i .NET

Du behöver inte leta efter exempel i egen kod. `ReadOnlyCollection<T>` implementerar `ICollection<T>`, som har `Add`:

```csharp
using System.Collections.ObjectModel;

ICollection<int> numbers = new ReadOnlyCollection<int>(new List<int> { 1, 2 });
numbers.Add(3);   // NotSupportedException
```

Kod som tar emot en `ICollection<T>` och lägger till något fungerar med en `List<T>` men kraschar här. Ta därför emot `IReadOnlyCollection<T>` eller `IEnumerable<T>` när du bara ska läsa. Se även [IList och IDictionary — gränssnitt vs konkret typ](../../data-structures/interface-vs-concrete-type.md).

## OCP kan också överdrivas

Varje abstraktion är en gissning om vad som kommer att ändras. Gissar du rätt slipper du öppna gammal kod. Gissar du fel har du byggt en struktur som ingen behöver och som alla måste förstå. En tumregel många team använder: **abstrahera när du ser den tredje varianten**, inte vid den första. Tomten hade tre leksakstyper och en fjärde på väg. Då var det dags.

## Prova själv

Skriv ett kontraktstest som säger att `Cost` aldrig är negativ, för varje regel i `WrappingCalculator`. Vilka krav måste du ställa på `Gift` för att testet ska vara rättvist?

<details>
<summary>Lösningsförslag</summary>

`RocketRule` räknar `25 + vikt`, så en negativ vikt ger fel av en annan orsak än regeln. Kravet är alltså att vikten inte är negativ. Det visar att ett kontrakt ofta beror på vilka värden du släpper *in*. Du kan skärpa `Gift` så att den vägrar negativ vikt, och då slipper varje regel försvara sig själv.

</details>

## TL;DR

OCP: lägg det som varierar bakom ett interface, så att nytt beteende betyder en ny klass och inte en ändrad `switch`. LSP: en subtyp måste hålla bastypens löften. Det som inte står i signaturen skriver du som ett kontraktstest. Abstrahera vid den tredje varianten, inte den första.
