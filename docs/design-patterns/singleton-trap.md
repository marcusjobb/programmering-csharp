---
title: "Singleton-fällan"
description: "En klassisk Singleton ger dolda beroenden, delat föränderligt tillstånd och tester som ibland är röda. Skilj mönstret från AddSingleton i DI-containern."
parent: Designmönster
nav_order: 14
---

# Singleton-fällan

## När du läst detta ska du kunna

- Visa hur en föränderlig Singleton gör testerna flaky
- Förklara varför en `static` kundvagn delas av alla besökare
- Skilja Singleton-*mönstret* från `AddSingleton` i DI-containern
- Ersätta en global inställning med ett injicerat, oföränderligt objekt

[Singleton](gof/creational/singleton.md) i GoF-katalogen visar hur mönstret skrivs. Den här sidan visar vad det kostar. Först problemet, sedan lösningen.

## Inställningarna som alla delar

Webbshopen för begagnade gummiankor har inställningar: vid vilket belopp är frakten gratis? Någon tänker: det finns ju bara en uppsättning inställningar i hela butiken, då gör vi det till en Singleton.

**`GlobalSettings.cs`**

```csharp
// Klassisk Singleton: exakt en instans, global ingång. Och föränderlig, vilket är det som ställer till det.
public sealed class GlobalSettings
{
    private GlobalSettings() { }

    public static GlobalSettings Instance { get; } = new();

    public decimal FreeShippingFrom { get; set; } = 500m;
}
```

Användningen är frestande enkel:

**`SingletonFreeShippingRule.cs`**

```csharp
// Dolt beroende: konstruktorn avslöjar inte att regeln behöver inställningar.
public sealed class SingletonFreeShippingRule
{
    public bool IsFree(decimal subtotal) => subtotal >= GlobalSettings.Instance.FreeShippingFrom;
}
```

Inget att skicka in, inget att konfigurera. Det är precis det som är problemet.

## Fällan, live

Två tester kör samtidigt. Det första sänker gränsen för fri frakt till 100 kr och sätter tillbaka den. Det andra kontrollerar att en order på 300 kr *inte* får fri frakt. Här är det två `Parallel.Invoke`-grenar i ett konsolprogram (top-level statements), så att du kan se felet utan en testlöpare:

```csharp
const int rounds = 300;
var wrongAnswers = 0;

for (var i = 0; i < rounds; i++)
{
    Parallel.Invoke(
        () => // Test A: sänker gränsen till 100 kr
        {
            GlobalSettings.Instance.FreeShippingFrom = 100m;
            Thread.Sleep(1);
            GlobalSettings.Instance.FreeShippingFrom = 500m;
        },
        () => // Test B: en order på 300 kr ska INTE få fri frakt
        {
            Thread.Sleep(Random.Shared.Next(0, 4));   // "något annat som tar tid", olika långt varje gång
            if (new SingletonFreeShippingRule().IsFree(300m)) Interlocked.Increment(ref wrongAnswers);
        });
}
Console.WriteLine($"Test B fick fel svar {wrongAnswers} av {rounds} gånger.");
```

När vi körde programmet flera gånger blev svaret ibland noll och ibland över hundra, till exempel 102, 92 och 115 av 300. Din siffra blir en annan, och det är en del av buggen. Ingen har ändrat koden mellan körningarna.

I ett riktigt testprojekt är det samma sak. xUnit kör olika testklasser **samtidigt**, och de delar `GlobalSettings.Instance`. Båda testerna är rätt skrivna. Kör du dem ensamma är de gröna. Ett test som ibland är rött utan att koden ändrats kallas **flaky**, se [Flaky tests](../testing/flaky-tests.md).

## Varför är det ett problem?

1. **Dolt beroende.** Konstruktorn säger inte att regeln behöver inställningar. Du måste läsa hela klassen för att veta.
2. **Global föränderlig state.** Vem som helst kan ändra den, när som helst. Ingen vet vem som ändrade sist.
3. **Går inte att byta i test.** Du kan inte ge testet en egen kopia. Du delar med alla.
4. **Bryter DIP.** Klassen beror på en konkret global klass i stället för en abstraktion den fått utifrån. Se [ISP och DIP](solid/isp-dip.md).

## Lösningen: injicera inställningarna

Gör inställningarna till ett vanligt, oföränderligt objekt och ta in det i konstruktorn:

**`ShopSettings.cs`**

```csharp
public sealed record ShopSettings(decimal FreeShippingFrom);
```

**`FreeShippingRule.cs`**

```csharp
public sealed class FreeShippingRule(ShopSettings settings)
{
    public bool IsFree(decimal subtotal) => subtotal >= settings.FreeShippingFrom;
}
```

Konstruktorn berättar ärligt vad klassen behöver. Varje test skapar sitt eget objekt:

```csharp
var rule = new FreeShippingRule(new ShopSettings(FreeShippingFrom: 100m));
Console.WriteLine(rule.IsFree(300m));   // True
```

Ett annat test kan ha gränsen 500 samtidigt, utan att de märker varandra. Kör vi samma 300 varv med `new FreeShippingRule(new ShopSettings(...))` i båda grenarna blir antalet felsvar noll, varje gång.

## Men det finns väl `AddSingleton`?

Ja, och det är samma ord för två olika saker:

| | Singleton-**mönstret** | `AddSingleton` (DI) |
|---|---|---|
| Vad är det? | Klassen *själv* ser till att den bara finns en gång, och alla når den globalt. | En **livstid** i containern: containern skapar en instans och ger samma till alla som ber om den. |
| Hur når man den? | `GlobalSettings.Instance`, överallt | Via konstruktorn |
| Kan man byta i test? | Nej | Ja, bygg en egen container eller skicka in en egen instans |
| Delas mellan tester? | Ja, genom att vara `static` | Nej, varje test bygger sin egen |

```csharp
using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();
services.AddSingleton(new ShopSettings(500m));
services.AddSingleton<FreeShippingRule>();
using var provider = services.BuildServiceProvider();

var first = provider.GetRequiredService<FreeShippingRule>();
var second = provider.GetRequiredService<FreeShippingRule>();
Console.WriteLine(ReferenceEquals(first, second));   // True
```

Instansen är fortfarande bara en, men det är **containern** som bestämmer det, inte klassen. Nästa test bygger sin egen container:

```csharp
using var otherProvider = new ServiceCollection()
    .AddSingleton(new ShopSettings(100m))
    .AddSingleton<FreeShippingRule>()
    .BuildServiceProvider();

Console.WriteLine(otherProvider.GetRequiredService<FreeShippingRule>().IsFree(300m));   // True
Console.WriteLine(first.IsFree(300m));                                                    // False
```

Du får det du ville ha, en delad instans i produktion, utan fällan: ingen kan byta den i ett test. Men kom ihåg [tumregeln om livstider](di-lifetimes.md). En singleton som håller i något scoped, som en kundvagn per användare, är en captive dependency. Delad state hör inte hemma i en singleton.

## Och i en webbapp: den delade kundvagnen

Det här är inte bara ett testproblem. I Blazor Server körs alla besökare i *samma* serverprocess, så en `static` instans delas mellan **alla kunder samtidigt**. Föreställ dig att någon, för att slippa skicka runt kundvagnen, skriver en statisk:

**`StaticCart.cs`**

```csharp
// "Så slipper jag skicka runt kundvagnen." I Blazor Server delas den av ALLA besökare.
public static class StaticCart
{
    public static List<string> Items { get; } = [];
}
```

```csharp
StaticCart.Items.Add("Piratanka");   // Anna handlar
Console.WriteLine($"Bo ser i 'sin' kundvagn: {string.Join(", ", StaticCart.Items)}");
// Bo ser i 'sin' kundvagn: Piratanka
```

Anna lägger en piratanka i vagnen, och Bo ser den, och kan betala för den. Fråga därför om all `static` som innehåller data som ändras: **vem delar den här?**

## När är en klassisk Singleton okej?

Nästan aldrig i din egen kod. Det finns ett rimligt undantag: ett objekt som är **oföränderligt och utan beroenden**, till exempel `StringComparer.Ordinal` eller `Array.Empty<T>()`. Där finns inget att dela fel, och inget att byta i testet. Ändras objektet, eller pratar det med omvärlden (fil, nät, klocka), ska det injiceras.

När du ser `.Instance` i en kodgranskning, fråga: *kan jag byta ut den här i ett test?* Är svaret nej, vill du veta varför. Oftast finns det inget bra skäl, det var bara snabbast just då.

## Prova själv

Sök igenom ett projekt du har efter `static` fält som inte är `readonly` eller `const`, och efter `.Instance`. För varje träff: vem delar den, och kan en annan tråd eller en annan besökare ändra den?

## TL;DR

Singleton-mönstret ger en global, ofta föränderlig instans: dolda beroenden, tester som blir flaky och i en webbapp delad data mellan besökare. `AddSingleton` är något annat, en livstid som containern styr och som injiceras i konstruktorn. Injicera oföränderliga inställningar, så skapar varje test sina egna.
