---
title: Bra tester och testtäckning
description: "Testtäckning mäter vad som kördes, inte vad som kontrollerades. Här lär du dig skilja ett test som håller från ett som bara ser ut att göra det, och hur du hittar hålen med mutationer."
parent: Testa din kod
nav_order: 35
---

# Bra tester och testtäckning

Ett test som aldrig kan bli rött är värre än inget test alls, för det ger en falsk trygghet. Den här sidan handlar om hur du ser skillnad på ett test som håller och ett som bara ser ut att göra det.

Exemplet är en kundvagn i webbshopen för begagnade gummiankor. Reglerna: högst 5 av samma anka, och totalsumman är pris gånger antal.

## När du läst detta ska du kunna

- Förklara vad testtäckning mäter, och vad den inte mäter.
- Skriva ett test som kontrollerar ett beteende i stället för en implementation.
- Hitta hål i dina tester genom att ändra koden med flit.
- Använda testpyramiden för att avgöra var testerna ska ligga.

## TL;DR

- Testtäckning visar vad som **kördes**, inte vad som **kontrollerades**.
- Ett beteende per test. Testa gränserna.
- Testa beteende, inte implementation.
- Fråga: *"vilket test hade upptäckt om jag ändrade den här raden?"*

---

## Koden

```csharp
namespace Shop;

public record Product(string Name, decimal Price, int WeightGrams);

public record CartItem(Product Product, int Quantity);

public class Cart
{
    private const int MaxPerProduct = 5;
    private readonly List<CartItem> items = [];

    public IReadOnlyList<CartItem> Items => items;

    public decimal Subtotal => items.Sum(i => i.Product.Price * i.Quantity);

    public void Add(Product product, int quantity = 1)
    {
        if (quantity < 1)
            throw new ArgumentOutOfRangeException(nameof(quantity), quantity, "Antalet måste vara minst 1.");

        int index = items.FindIndex(i => i.Product == product);
        int newQuantity = (index >= 0 ? items[index].Quantity : 0) + quantity;

        if (newQuantity > MaxPerProduct)
            throw new InvalidOperationException($"Högst {MaxPerProduct} av samma produkt.");

        if (index >= 0)
            items[index] = new CartItem(product, newQuantity);
        else
            items.Add(new CartItem(product, newQuantity));
    }

    public void Remove(Product product) => items.RemoveAll(i => i.Product == product);
}
```

Och sortimentet vi testar mot. Att samla testdata på ett ställe är en vana värd att skaffa. Då behöver inte varje test uppfinna sin egen anka, och när ett pris ändras ändrar du på ett ställe:

```csharp
internal static class Ducks
{
    public static readonly Product Classic = new("Klassisk gul anka", 49m, 120);
    public static readonly Product Giant = new("Gigantanka (lätt skadad)", 349m, 1800);
}
```

## Testtäckningens lögn

**Code coverage** (testtäckning) visar hur stor del av koden som kördes när testerna gick. Här är ett enda test. Läs det noga:

```csharp
[Fact]
public void RunsEverythingAndChecksNothing()
{
    var cart = new Cart();
    cart.Add(Ducks.Classic, 2);
    cart.Add(Ducks.Classic);
    cart.Add(Ducks.Giant);
    cart.Remove(Ducks.Giant);
    _ = cart.Subtotal;
    try { cart.Add(Ducks.Classic, 0); } catch (ArgumentOutOfRangeException) { }
    try { cart.Add(Ducks.Classic, 9); } catch (InvalidOperationException) { }
}
```

Det finns inte en enda `Assert`. Det kan aldrig bli rött, om inte koden kraschar på ett oväntat sätt. Kör det med täckning (xUnit-mallen innehåller redan insamlaren `coverlet.collector`):

```bash
dotnet test --filter "FullyQualifiedName~RunsEverything" --collect:"XPlat Code Coverage"
```

Resultatet hamnar i en `coverage.cobertura.xml` under `TestResults`. För klassen `Cart` står det:

```text
line-rate="0.9333" branch-rate="1"
```

93 procent av raderna och 100 procent av grenarna, från ett test som inte kontrollerar något. Täckning mäter **vad som kördes**, inte **vad som kontrollerades**.

Det betyder inte att täckning är värdelös. Den är en karta över det du *aldrig* testat: står en metod på 0 procent vet du att ingen tittar på den. Men en hög siffra är aldrig ett bevis på att koden fungerar.

Det vanligaste misstaget är att jaga siffran. Den vanligaste frågan från den som just börjat jobba är "hur mycket täckning ska vi ha?", och svaret är att siffran är fel fråga. Projekt med 95 procent där ingen vågar ändra något finns. Det finns också projekt med 60 procent där alla sover gott. Skillnaden är om testerna *kontrollerar* något. Det är som att räkna hur många gånger vaktmästaren gick förbi dörren, i stället för om den var låst.

## Ett beteende per test

Ett bra test svarar på en fråga:

```csharp
[Fact]
public void Add_SameDuckTwice_MergesIntoOneLine()
{
    var cart = new Cart();

    cart.Add(Ducks.Classic);
    cart.Add(Ducks.Classic);

    CartItem line = Assert.Single(cart.Items);
    Assert.Equal(2, line.Quantity);
}
```

Testet kontrollerar *en sak*: att samma anka slås ihop till en rad. Båda `Assert` hör ihop (en rad, med antal två). Blir testet rött vet du direkt vad som är fel.

Tumregel: har testet ordet "och" i namnet, eller flera `Act`, är det troligen två tester.

## Gränsvärden med `[Theory]`

Fel bor vid gränsen. Max fem av samma anka, så vi testar fem och sex:

```csharp
[Theory]
[InlineData(5, true)]
[InlineData(6, false)]
public void Add_QuantityAroundTheLimit_ThrowsOnlyAbove(int quantity, bool allowed)
{
    var cart = new Cart();

    if (allowed)
    {
        cart.Add(Ducks.Classic, quantity);
        Assert.Equal(quantity, Assert.Single(cart.Items).Quantity);
    }
    else
    {
        Assert.Throws<InvalidOperationException>(() => cart.Add(Ducks.Classic, quantity));
    }
}
```

En `if` i ett test är en doft av problem: testet har fått en egen logik som kan vara fel. Här är det okej för att få plats i en `Theory`, men finns det bara två fall är två `[Fact]` ofta tydligare. Välj det som läser bäst.

## Testa beteende, inte implementation

Kundvagnen lagrar raderna i en `List<CartItem>`. Byter vi till en `Dictionary<Product, int>` ska **inga tester behöva ändras**. Det är måttet på ett bra test: det vet vad kunden vill, inte hur koden gör.

Ett test som blir rött när du bara flyttat runt inuti koden är ett dåligt test. Det kallas ett *skört* test (brittle), och det är vad som får team att sluta lita på sina tester.

## Mutationer: överlever testerna om koden går sönder?

Här är ett bättre mått än täckning, och du kan göra det för hand. Ändra koden *med flit* och se om något test blir rött. Gör du det systematiskt kallas det **mutationstestning** (mutation testing): verktyg ändrar koden åt dig, till exempel `>` till `>=`, och räknar hur många ändringar som upptäcks.

Tre mutationer i `Cart`, mot testerna ovan:

| Ändring | Upptäcktes? |
|---|---|
| `newQuantity > MaxPerProduct` blir `newQuantity >= MaxPerProduct` | Ja, gränsfallet 5 blir rött |
| `i.Product.Price * i.Quantity` blir `i.Product.Price` | Nej, om du inte har ett test som köper fler än en av samma anka |
| `quantity < 1` blir `quantity < 0` | **Nej, alla tester gröna** |

De två sista är *överlevande mutanter*: koden är fel och ingen märker det. Täckningen hade aldrig visat det, för raderna körs ju. Det enda testet som anropar `Add` med `0` är `RunsEverythingAndChecksNothing`, och det kontrollerar ingenting.

Fixen är ett test per hål:

```csharp
[Fact]
public void Subtotal_ThreeOfTheSameDuck_MultipliesByQuantity()
{
    var cart = new Cart();

    cart.Add(Ducks.Classic, 3);

    Assert.Equal(147m, cart.Subtotal);
}

[Fact]
public void Add_ZeroOfADuck_IsRefused()
{
    var cart = new Cart();

    Assert.Throws<ArgumentOutOfRangeException>(() => cart.Add(Ducks.Classic, 0));
}
```

Kör mutationerna igen och båda blir röda. Det här är en bra vana inför varje inlämning: ändra något i koden och fråga *"vilket test hade upptäckt det?"*. Kan du inte svara saknas ett test.

## Testpyramiden

```mermaid
flowchart TB
    A["Webbläsartest<br/>klicka igenom sidan, få"]
    B["Integrationstest<br/>kundvagn + databas, några"]
    C["Enhetstester<br/>Cart, ShippingCalculator, DiscountCalculator, många"]
    A --- B --- C
```

- **Enhetstester** (många): `Cart`, `ShippingCalculator`, `DiscountCalculator`. Millisekunder, inga beroenden.
- **Integrationstester** (några): beställningen sparas faktiskt i en databas.
- **Webbläsartester** (få): någon klickar sig genom sidan till kassan.

Pyramiden finns för att det är billigt att ha rätt i botten. Har du lagt logiken i vanliga klasser, som här, kan de flesta testerna vara snabba. Hade räknandet legat i en sidkomponent skulle varje test kräva en webbläsare.

## Fyra frågor till ett test

1. Kan jag läsa det? Namnet och Arrange–Act–Assert berättar vad som testas.
2. Går det sönder av rätt skäl? Inte för att ett annat test körts före.
3. Testar det beteende, inte implementation?
4. **Hade det upptäckt att koden är fel?** Det är mutationsfrågan.

## Prova själv

1. 🟢 Ta ett eget projekt med tester. Ändra ett `>` till `>=` någonstans i koden och kör testerna. Blev något rött?
2. 🟡 Kör `dotnet test --collect:"XPlat Code Coverage"` och leta upp en metod på 0 procent. Skriv ett test för den, med en `Assert`.
3. 🔴 Skriv ett test som ger 100 procent täckning av en metod men ändå missar en bugg.

## Vidare

- [Enhetstester från grunden](unit-tests.md)
- [Vad kan gå fel?](edge-cases.md)
- [Testtäckning](code-coverage.md): rapporten på djupet.
