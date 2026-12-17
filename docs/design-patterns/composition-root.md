---
title: "Composition root — vem sätter ihop allt?"
description: "Någon måste skriva new. Composition root är det enda stället där objektgrafen sätts ihop, för hand eller med en DI-container."
parent: Designmönster
nav_order: 26
---

# Composition root — vem sätter ihop allt?

## När du läst detta ska du kunna

- Peka ut var ett program sätter ihop sina objekt
- Sätta ihop en objektgraf för hand ("pure DI") och med en container
- Förklara varför reglernas ordning aldrig ska gömmas i registreringsordningen

## Någon måste skriva `new`

När en klass får sina beroenden i konstruktorn skapar den inte längre sina egna. Det är dependency injection. Men någon måste fortfarande skriva `new`. Frågan är bara var.

Svaret är **composition root**: ett enda ställe, så nära programmets start som möjligt, där alla objekt skapas och kopplas ihop. I en [ASP.NET Core](../web/index.md)-app är det `Program.cs`. Resten av koden skriver aldrig `new` för sina beroenden.

Skillnaden mellan princip, teknik och verktyg är värd att hålla isär:

| | Vad | Nivå |
|---|---|---|
| Dependency Inversion | Bero på abstraktioner | En designprincip |
| Dependency Injection | Ge en klass dess beroenden utifrån | En teknik |
| DI-container | Ett bibliotek som skapar objekten åt dig | Ett verktyg |

Du kan följa principen utan container. Du kan använda en container och ändå bryta mot principen, till exempel genom att skicka runt containern och be den om saker överallt. Principen finns på [Repository och Dependency Inversion](repository-dependency-inversion.md) och på [SOLID: ISP och DIP](solid/isp-dip.md).

## Exemplet: en order med två rabatter

Typerna är små. Rabatterna delar ett interface:

**`IPriceRule.cs`**

```csharp
public interface IPriceRule
{
    decimal Apply(decimal total);
}
```

**`PercentDiscountRule.cs`**

```csharp
public sealed class PercentDiscountRule(decimal percent) : IPriceRule
{
    public decimal Apply(decimal total) => total * (1 - percent / 100m);
}
```

**`FixedDiscountRule.cs`**

```csharp
public sealed class FixedDiscountRule(decimal amount) : IPriceRule
{
    public decimal Apply(decimal total) => total - amount;
}
```

Räknaren kör reglerna i den ordning de kommer in:

**`PriceCalculator.cs`**

```csharp
public sealed class PriceCalculator(IEnumerable<IPriceRule> rules)
{
    // Reglerna körs i den ordning de kommer in. Ordningen är affärslogik.
    public decimal Calculate(decimal total) => rules.Aggregate(total, (sum, rule) => rule.Apply(sum));
}
```

Och en tjänst som tar emot en order, med ett register bakom ett interface:

**`IOrderRegister.cs`**

```csharp
public interface IOrderRegister
{
    void Add(string order);
}
```

**`InMemoryOrderRegister.cs`**

```csharp
public sealed class InMemoryOrderRegister : IOrderRegister
{
    public List<string> Orders { get; } = [];

    public void Add(string order) => Orders.Add(order);
}
```

**`OrderService.cs`**

```csharp
public sealed class OrderService(PriceCalculator calculator, IOrderRegister register)
{
    public decimal Place(string customer, decimal total)
    {
        decimal price = calculator.Calculate(total);
        register.Add($"{customer}: {price}");
        return price;
    }
}
```

## Pure DI: för hand

`Program.cs` är composition root. Det här exemplet är ett kort program med top-level statements, så det är det enda stället där inga typer ligger i en egen fil:

```csharp
var register = new InMemoryOrderRegister();
var calculator = new PriceCalculator([new PercentDiscountRule(10), new FixedDiscountRule(150)]);
var service = new OrderService(calculator, register);
Console.WriteLine($"Pure DI: {service.Place("Kalle", 1000m)}");   // Pure DI: 750.0
```

Det kallas ibland *pure DI*. Ingen magi, och kompilatorn säger till om något saknas. För ett litet program är det helt okej.

## Med en container

När grafen växer blir handskriven ihopsättning jobbig. .NET har en container i paketet `Microsoft.Extensions.DependencyInjection`, samma som ASP.NET Core använder. Du berättar vilka typer som finns, och containern ser vad varje konstruktor vill ha:

```csharp
using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();
services.AddSingleton<IPriceRule>(new PercentDiscountRule(10));
services.AddSingleton<IPriceRule>(new FixedDiscountRule(150));
services.AddSingleton<PriceCalculator>();
services.AddSingleton<IOrderRegister, InMemoryOrderRegister>();
services.AddSingleton<OrderService>();

using var provider = services.BuildServiceProvider();
Console.WriteLine($"Container: {provider.GetRequiredService<OrderService>().Place("Pelle", 1000m)}");   // Container: 750.0
```

`GetRequiredService<OrderService>()` ersätter `new OrderService(...)`. Containern ser att konstruktorn vill ha en `PriceCalculator` och en `IOrderRegister`, skapar dem, och skickar in dem. Vad `AddSingleton`, `AddScoped` och `AddTransient` betyder står i [Dependency Injection i ASP.NET Core](../web/dependency-injection.md) och i [Livstider och captive dependency](di-lifetimes.md).

## Fällan: ordningen är affärslogik

Flera registreringar av samma interface ger en `IEnumerable<IPriceRule>` i **registreringsordning**. Det är bekvämt, och farligt, för reglernas ordning ändrar priset:

```csharp
var swapped = new PriceCalculator([new FixedDiscountRule(150), new PercentDiscountRule(10)]);
Console.WriteLine($"Omkastad ordning: {swapped.Calculate(1000m)}");   // Omkastad ordning: 765.0
```

Tio procent av 1 000 och sedan 150 kr av ger 750. 150 kr av och sedan tio procent ger 765. En kollega som sorterar registreringarna i bokstavsordning "för att det ser snyggare ut" har just ändrat priserna.

Det finns två vanliga sätt att hantera det. Antingen skapar du räknaren för hand i composition root, så att ordningen står synlig på ett ställe. Eller så låter du varje regel ha en uttrycklig ordning (en egenskap) som räknaren sorterar på. Gör aldrig affärsbeslut beroende på radordningen i en registreringsfil.

## Prova själv

Lägg till en tredje regel, `PercentDiscountRule(5)`, sist i båda varianterna. Vad blir priset på 1 000 kr? Räkna först för hand, kör sedan.

## TL;DR

Composition root är det enda stället där objekten skapas och kopplas ihop, vanligen `Program.cs`. Du kan göra det för hand eller med en container, och principen är densamma. Låt aldrig något viktigt, som ordningen på prisregler, bero på i vilken ordning raderna råkar stå.
