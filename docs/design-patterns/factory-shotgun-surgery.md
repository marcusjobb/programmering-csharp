---
title: "Factory när new sprids"
description: "När kunskapen om hur ett objekt ser ut ligger på flera ställen blir varje ändring en jakt. En factory samlar den på ett ställe, men väntar tills det behövs."
parent: Designmönster
nav_order: 12
---

# Factory när `new` sprids

## När du läst detta ska du kunna

- Känna igen Shotgun Surgery och förklara hur en factory botar den
- Välja mellan `null` och undantag när en factory får en okänd nyckel
- Avgöra när en factory ännu inte behövs

[Factory och Strategy](factory-strategy.md) visar hur en factory ser ut. Den här sidan visar *när* du ska skriva en, och vad den kostar. Först problemet, sedan namnet.

## Tre kunder, tre stavningar

Webbshopen för begagnade gummiankor har rabattkuponger. Kalle skriver `julanka10` med gemener. Pelle skriver `  JulAnka10 ` med mellanslag. Tjalle skriver `FUSKKOD` och hoppas på det bästa. Kassan ska reda ut alltihop utan att krascha.

Kupongen är bara data, så den är en `record`:

**`Coupon.cs`**

```csharp
public record Coupon(string Code, int Percent, decimal MinimumOrder, DateOnly ExpiresOn, bool FreeShipping = false);
```

Kassan skapar kupongen när kunden skriver in koden:

```csharp
var coupon = new Coupon("JULANKA10", Percent: 10, MinimumOrder: 200m, ExpiresOn: new DateOnly(2026, 12, 31));
```

Sedan behöver adminsidan visa samma kupong. Och testet. Och en kampanjsida. En vecka senare har någon ändrat minimiordern till 250 kr på ett av ställena:

```csharp
var checkoutCoupon = new Coupon("JULANKA10", Percent: 10, MinimumOrder: 200m, ExpiresOn: new DateOnly(2026, 12, 31));
var adminCoupon = new Coupon("JULANKA10", Percent: 10, MinimumOrder: 250m, ExpiresOn: new DateOnly(2026, 12, 31)); // någon ändrade bara här
```

Samma kupong, två regler, beroende på var kunden klickar. Problemet har ett namn: **Shotgun Surgery**. En ändring kräver att du öppnar tio filer, och du glömmer en. Orsaken är att kunskapen om *hur en kupong ser ut* ligger utspridd i varje `new`.

## Lösningen: ett ställe

Flytta kunskapen till en factory, ett objekt vars jobb är att skapa andra objekt:

**`CouponFactory.cs`**

```csharp
// All kunskap om hur en kupong ser ut finns här och ingen annanstans.
public sealed class CouponFactory
{
    public Coupon? Create(string code) => code.Trim().ToUpperInvariant() switch
    {
        "JULANKA10" => new Coupon("JULANKA10", Percent: 10, MinimumOrder: 200m, ExpiresOn: new DateOnly(2026, 12, 31)),
        "ANKA20" => new Coupon("ANKA20", Percent: 20, MinimumOrder: 500m, ExpiresOn: new DateOnly(2027, 1, 15)),
        "GRATISFRAKT" => new Coupon("GRATISFRAKT", Percent: 0, MinimumOrder: 0m, ExpiresOn: new DateOnly(2027, 1, 31), FreeShipping: true),
        _ => null
    };
}
```

Tre saker att lägga märke till. `Trim()` och `ToUpperInvariant()` gör att `  JulAnka10 ` räknas som `JULANKA10`. Alla `new Coupon(...)` finns på ett ställe. Och en okänd kod ger `null`, inte ett undantag.

```csharp
[Theory]
[InlineData("JULANKA10")]
[InlineData("julanka10")]
[InlineData("  JulAnka10 ")]
public void Create_KnownCode_IsCaseAndSpaceInsensitive(string code)
{
    Coupon? coupon = new CouponFactory().Create(code);

    Assert.NotNull(coupon);
    Assert.Equal("JULANKA10", coupon.Code);
}

[Fact]
public void Create_UnknownCode_ReturnsNull()
{
    Assert.Null(new CouponFactory().Create("FUSKKOD"));
}
```

Det här är den enklaste formen, *Simple Factory*. Den ingår inte bland GoF:s 23 mönster men är första stationen dit, se [Skapande mönster](gof/creational/index.md#innan-gof--simple-factory). [Abstract Factory](gof/creational/abstract-factory.md), som skapar hela familjer av objekt, är sällan det du behöver i vardagen.

## Avvägningar

**`null` eller undantag?** Här är en okänd kod inget fel. Det händer varje dag när kunder skriver fel, så `null` (eller ett `Try`-mönster) passar bättre. Men då måste den som anropar kontrollera svaret. I [Factory och Strategy](factory-strategy.md) kastar `NotifierFactory` i stället ett undantag, eftersom en okänd kanal där är ett programmeringsfel och inte en inmatning från en människa. Ett undantag ska göra ljud direkt, i stället för att ge `null` som kraschar tre lager längre ner. Välj efter vem som kan ha gjort felet.

**`switch` som växer.** Med tre kuponger är `switch` rätt. Med trettio hör kupongerna hemma i en tabell eller en konfigurationsfil, och factoryn läser därifrån. Att lägga till utan att öppna det som fungerar är [OCP](solid/ocp-lsp.md#ocp-öppen-för-utökning-stängd-för-ändring) igen.

**Behöver factoryn beroenden?** Skapas kuponger utifrån till exempel dagens datum, ta in en klocka i konstruktorn. Factoryn är då en vanlig tjänst som registreras i [DI-containern](composition-root.md).

**Gör den inte för tidigt.** Har du **ett** `new` på **ett** ställe behöver du ingen factory. Skapas objektet på ett ställe och alltid på samma sätt räcker `new`. Factoryn lönar sig först när skapandet har regler (trimma, versaler, okänd kod) eller sprids över flera platser.

## Prova själv

Lägg till en ny kupong, `VINTER15`, 15 procent, minst 300 kr, giltig till 2027-02-28. Hur många filer behöver du öppna? Skriv testet först.

<details>
<summary>Lösningsförslag</summary>

En: `CouponFactory.cs`, plus testfilen. Det är det som är poängen. Utan factory hade du letat upp varje `new Coupon(...)` som gäller kampanjen.

</details>

## TL;DR

En factory samlar kunskapen om hur ett objekt skapas på ett ställe, så att en ändring inte blir en jakt genom tio filer (Shotgun Surgery). Okänd nyckel från en människa: `null`. Okänd nyckel som är ett programmeringsfel: undantag. Skriv inte factoryn förrän `new` verkligen sprids.
