---
title: "Livstider och captive dependency"
description: "En tjänst får aldrig leva längre än något den beror på. Bryter du mot det får en singleton en varukorg som tillhör alla gäster."
parent: Designmönster
nav_order: 28
---

# Livstider och captive dependency

## När du läst detta ska du kunna

- Förklara vad en captive dependency är och varför den inte syns i ett test
- Slå på containerns validering så att felet upptäcks vid start
- Välja livstid utifrån tumregeln om att aldrig leva längre än det du beror på

Vad `AddSingleton`, `AddScoped` och `AddTransient` betyder står på [Dependency Injection i ASP.NET Core](../web/dependency-injection.md). Den här sidan handlar om vad som händer när två livstider möts.

## Den delade varukorgen

Fjällstugans webbshop får en varukorg. Varje gäst har sin egen, så den registreras som *scoped*, en per förfrågan:

**`BookingCart.cs`**

```csharp
public class BookingCart
{
    public List<string> Items { get; } = new();
}
```

`CheckoutService` lägger saker i varukorgen. Den har inga egna fält förutom varukorgen, så någon tänker: "den har ju inget eget tillstånd, singleton räcker".

**`CheckoutService.cs`**

```csharp
public class CheckoutService
{
    private readonly BookingCart cart;

    public CheckoutService(BookingCart cart)
    {
        this.cart = cart;
    }

    public void Add(string item) => cart.Items.Add(item);

    public IReadOnlyList<string> Items => cart.Items;
}
```

Tre gäster kommer, och varje gäst får ett eget scope. Så här ser `Program.cs` ut (top-level statements, så metoden ligger längst ned i filen):

```csharp
using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();
services.AddScoped<BookingCart>();          // en varukorg per gäst
services.AddSingleton<CheckoutService>();   // "den har ju inget eget tillstånd ..."

using var provider = services.BuildServiceProvider();

foreach (var guest in new[] { "Kalle", "Pelle", "Tjalle" })
{
    using var scope = provider.CreateScope();
    var checkout = scope.ServiceProvider.GetRequiredService<CheckoutService>();
    checkout.Add($"{guest}s stuga");
    Console.WriteLine($"{guest,-7} ser i sin varukorg: {string.Join(", ", checkout.Items)}");
}
```

Kör programmet:

```text
Kalle   ser i sin varukorg: Kalles stuga
Pelle   ser i sin varukorg: Kalles stuga, Pelles stuga
Tjalle  ser i sin varukorg: Kalles stuga, Pelles stuga, Tjalles stuga
```

Pelle ser Kalles stuga. I en riktig webbshop ser Pelle Kalles namn, adress och betalning.

Det här är en **captive dependency**. Singleton-tjänsten skapas *en* gång, och då får den *en* varukorg. Den håller sedan fast i den resten av programmets liv, oavsett hur många scopes som kommer och går. `CheckoutService` hade inget eget tillstånd, men den *höll i* någon annans.

## En rad som räddar dig

Containern kan upptäcka felet, men bara om du ber om det:

```csharp
using var provider = services.BuildServiceProvider(new ServiceProviderOptions
{
    ValidateScopes = true,
    ValidateOnBuild = true
});
```

Nu startar inte programmet. Felet kommer som ett `AggregateException` när containern byggs, och meddelandet slutar:

```text
Cannot consume scoped service 'Lifetimes.BookingCart' from singleton 'Lifetimes.CheckoutService'.
```

Det är exakt vad du vill ha: ett fel vid start på din egen dator, i stället för ett dataläckage i produktion.

ASP.NET Core slår på båda inställningarna automatiskt i utvecklingsmiljön (`Development`), men inte i andra miljöer. Uppstår felet bara i en kodväg som aldrig körs medan du utvecklar, hittar du det först när det är för sent. Slå på valideringen själv i dina tester av composition root.

Rättningen är att ge `CheckoutService` samma livstid som det den håller i:

```csharp
services.AddScoped<CheckoutService>();
```

```text
Kalle   ser i sin varukorg: Kalles stuga
Pelle   ser i sin varukorg: Pelles stuga
Tjalle  ser i sin varukorg: Tjalles stuga
```

## Tumregeln

**En tjänst får aldrig leva längre än något den beror på.**

| Tjänsten är | Får bero på |
|---|---|
| Singleton | Singleton |
| Scoped | Scoped och singleton |
| Transient | Allt, men den lever i praktiken lika länge som den som håller i den |

Två saker värda att lägga på minnet. Validering fångar scoped-i-singleton, men inte en transient med tillstånd som en singleton håller i. Transienten skapas då en gång och blir i praktiken en singleton. Och en delad `DbContext` är samma fel i ny förpackning, se [varför det spelar roll](../web/dependency-injection.md#varför-det-spelar-roll--ett-vanligt-misstag).

Samma logik gäller `static`. En `static` lista som innehåller data som ändras delas av alla, precis som singletonen ovan. Se [Singleton: fällan](singleton-trap.md).

## Prova själv

Vilken livstid skulle du ge en `PriceCalculator` som bara har oföränderliga regler, en repository-klass som använder en `DbContext`, och en kvittoskrivare utan tillstånd? Motivera.

<details>
<summary>Lösningsförslag</summary>

`PriceCalculator`: singleton. Den har inget tillstånd som ändras, och reglerna är desamma för alla. Repositoryt: scoped, eftersom `DbContext` är scoped och repositoryt inte får leva längre än det. Kvittoskrivaren: transient eller singleton, båda fungerar eftersom den inte har något tillstånd. Transient är det säkraste standardvalet.

</details>

## TL;DR

Containern skapar objekt, och varje registrering har en livstid. Låt en tjänst aldrig leva längre än något den beror på: en singleton som tar emot en scoped tjänst blir en captive dependency och delar en gäst-bunden sak mellan alla. Slå på `ValidateScopes` och `ValidateOnBuild`, så får du felet vid start.
