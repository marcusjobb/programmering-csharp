---
title: Prompta för testbar kod
description: "En prompt är en specifikation, inte en önskan. Fem delar i en bra prompt, och flödet där du skriver testerna först och låter AI:n skriva koden efteråt."
parent: Ren kod
nav_order: 60
---

# Prompta för testbar kod

[Granska det AI skriver](reviewing-ai-code.md) visade att AI:ns kod måste granskas. Frågan här är: **kan du få bättre kod redan från början?** Ja, men inte genom att be snällare. Genom att ge AI:n det du redan lärt dig att skriva först: testerna.

> Som på förra sidan: koden är skriven som träningsmaterial, i den stil en AI-assistent kan svara i. Din egen AI svarar annorlunda. Kör gärna samma prompt och jämför.

## När du läst detta ska du kunna

- Skriva en prompt med sammanhang, uppgift, regler, begränsningar och tester
- Använda red-green-refactor med en AI som medspelare
- Kontrollera att dina tester faktiskt skyddar koden
- Känna till fällorna: ändrade tester, påhittade paket och data som lämnar datorn

## Prompten är en specifikation

Den här prompten gav oss `AiGiftWrapService` med sex problem:

> *"Skriv en klass som räknar ut priset för presentinslagning i en webbshop."*

Det är en önskan, inte en specifikation. AI:n fyller alla luckor med gissningar: vilken valuta, vilket tak, vilken rea, vilken klocka? Och den gissar självsäkert. Det är som att ge uppdraget till en praktikant som aldrig varit i butiken. Du får det du frågar efter, inte det du menar.

## Fem delar i en bra prompt

| Del | Frågan den svarar på | Exempel |
|---|---|---|
| **Sammanhang** | Var ska koden leva? | "C#, .NET 10, xUnit, en webbshop för begagnade gummiankor" |
| **Uppgift** | Vad ska den göra? | "Räkna ut priset för presentinslagning" |
| **Regler** | Vad gäller, med siffrorna? | Kundens mejl, ordagrant |
| **Begränsningar** | Hur ska den vara byggd? | "`decimal` för pengar, `IClock` i konstruktorn, ingen `DateTime.Now`, inga magiska tal" |
| **Tester** | Hur vet vi att den är klar? | Dina färdiga tester, och "alla ska bli gröna" |

Den sista delen är den viktigaste. Den förvandlar prompten från en önskan till ett **kontrakt**.

## Flödet: test först, även med AI

Det är samma red-green-refactor som i [TDD](../testing/tdd.md), med en ny medspelare:

1. **Kravlistan.** Läs kundens mejl. Vilka regler finns, och var går gränserna?
2. **Testlistan.** Skriv ner testerna som *namn* innan du skriver kod.
3. **Testerna.** Skriv dem på riktigt. De är röda, för klassen finns inte än.
4. **Prompten.** Klistra in kraven, begränsningarna och testerna. Be om *bara* klassen.
5. **Granska.** Kör testerna. Gå sedan igenom [checklistan](reviewing-ai-code.md#granskningschecklistan), för gröna tester är nödvändigt men inte tillräckligt.

Du bestämmer vad som är rätt. AI:n skriver rutinkoden.

## Steg 1–2: kravlistan blir testlistan

Från kundens mejl ("25 kr per anka, aldrig mer än 100 kr per beställning. Under julrean gratis om varorna kostar minst 300 kr"):

- 1 anka kostar 25 kr, 2 ankor 50 kr
- 4 ankor kostar 100 kr, och **5 och 10 ankor också** (taket ligger kvar)
- taket gäller **hela beställningen**, inte varje rad
- tom beställning kostar 0 kr
- under rean: 299,99 kr i varor betalar, **300 kr är gratis**
- rean börjar **26 december** och slutar **6 januari**: testa dagen före, första dagen, sista dagen och dagen efter
- `null` ska ge ett fel och inte tyst gratis inslagning

Det är precis gränsfallslistan från problem 4, 5 och 6 på förra sidan. Du hittar dem innan koden finns.

## Steg 3: testerna, röda

Klockan måste kunna bytas ut i testet. Därför finns ett gränssnitt:

```csharp
namespace GiftWrap;

public interface IClock
{
    DateOnly Today { get; }
}
```

Tester (urval). Klockan ersätts med NSubstitute, ett bibliotek för att skapa låtsasobjekt (paketet `NSubstitute`):

```csharp
using GiftWrap;
using NSubstitute;

namespace GiftWrap.Tests;

public class GiftWrapPricerTests
{
    private static readonly DateOnly NormalDay = new(2026, 12, 22);
    private static readonly DateOnly FirstSaleDay = new(2026, 12, 26);

    private static GiftWrapPricer CreatePricer(DateOnly today)
    {
        var clock = Substitute.For<IClock>();
        clock.Today.Returns(today);
        return new GiftWrapPricer(clock, new SalePeriod());
    }

    private static List<OrderLine> Ducks(int quantity, decimal unitPrice = 49m) =>
        [new OrderLine("Klassisk gul anka", unitPrice, quantity)];

    [Theory]
    [InlineData(1, 25)]
    [InlineData(2, 50)]
    [InlineData(4, 100)]    // taket nås
    [InlineData(5, 100)]    // ...och ligger kvar
    [InlineData(10, 100)]
    public void Price_NormalDay_Is25PerDuckButMax100(int ducks, decimal expected)
    {
        var pricer = CreatePricer(NormalDay);

        Assert.Equal(expected, pricer.Price(Ducks(ducks)));
    }

    [Fact]
    public void Price_CapAppliesToTheWholeOrder_NotPerLine()
    {
        var pricer = CreatePricer(NormalDay);
        var lines = new List<OrderLine>
        {
            new("Klassisk gul anka", 49m, 3),
            new("Piratanka", 89m, 3)
        };

        Assert.Equal(100m, pricer.Price(lines));
    }

    [Theory]
    [InlineData(299.99, 100)]   // en hårsmån under: inte gratis
    [InlineData(300, 0)]        // "minst 300": gränsen är gratis
    [InlineData(301, 0)]
    public void Price_DuringSale_FreeFrom300(decimal unitPrice, decimal expected)
    {
        var pricer = CreatePricer(FirstSaleDay);

        Assert.Equal(expected, pricer.Price(Ducks(5, unitPrice / 5)));
    }

    [Fact]
    public void Price_Null_Throws()
    {
        var pricer = CreatePricer(NormalDay);

        Assert.Throws<ArgumentNullException>(() => pricer.Price(null!));
    }
}
```

Klockan är en `IClock` som du ersätter i testet. Det går bara om klassen *tar emot* klockan. Testet tvingar fram designen.

.NET har sedan version 8 en inbyggd `TimeProvider` som gör samma sak, och i ett riktigt projekt kan du lika gärna skicka in den. Vi använder ett eget litet gränssnitt här för att visa hur ett låtsasobjekt fungerar. Se [Dolda beroenden](../testing/hidden-dependencies.md#den-inbyggda-varianten-timeprovider).

## Steg 4: prompten

Så här kan den se ut, med kravet och testerna inklistrade:

```text
Sammanhang: C#, .NET 10, xUnit. Webbshop för begagnade gummiankor.

Uppgift: Skriv klassen GiftWrapPricer med metoden
decimal Price(IReadOnlyList<OrderLine> lines).

Regler (från kunden):
Presentinslagning kostar 25 kr per anka, men aldrig mer än 100 kr per
beställning. Under julrean (26 december till och med 6 januari) är
inslagningen gratis om varorna kostar minst 300 kr.

Begränsningar:
- decimal för pengar, inget double
- klockan ska komma in som IClock i konstruktorn, ingen DateTime.Now
- namngivna konstanter, inga magiska tal
- ingen try/catch som döljer fel
- skriv bara klassen, ändra inte testerna

Här är testerna. Alla ska bli gröna:
<klistra in GiftWrapPricerTests.cs>
```

De två sista raderna under Begränsningar är viktigare än de låter. Mer om det längre ner.

## Steg 5: svaret och granskningen

Så här kan ett svar se ut:

```csharp
namespace GiftWrap;

/// <summary>
/// Priset för presentinslagning. 25 kr per anka, aldrig mer än 100 kr per beställning.
/// Under julrean är inslagningen gratis om varorna kostar minst 300 kr.
/// </summary>
public sealed class GiftWrapPricer(IClock clock, SalePeriod salePeriod)
{
    private const decimal PricePerDuck = 25m;
    private const decimal MaxPerOrder = 100m;
    private const decimal FreeFromSubtotal = 300m;

    public decimal Price(IReadOnlyList<OrderLine> lines)
    {
        ArgumentNullException.ThrowIfNull(lines);

        decimal subtotal = lines.Sum(line => line.UnitPrice * line.Quantity);
        int ducks = lines.Sum(line => line.Quantity);

        if (salePeriod.IsActive(clock.Today) && subtotal >= FreeFromSubtotal)
        {
            return 0m;
        }

        return Math.Min(ducks * PricePerDuck, MaxPerOrder);
    }
}
```

```csharp
namespace GiftWrap;

/// <summary>Julrea: 26 december till och med 6 januari, båda dagarna inkluderade.</summary>
public sealed class SalePeriod
{
    public bool IsActive(DateOnly date)
    {
        bool lateDecember = date.Month == 12 && date.Day >= 26;
        bool earlyJanuary = date.Month == 1 && date.Day <= 6;
        return lateDecember || earlyJanuary;
    }
}
```

Vi körde alla 16 tester i `GiftWrapPricerTests` mot de här klasserna: **alla gröna**. Men det är inte klart bara för att det är grönt. Gå igenom checklistan:

1. Kompilerar den? Ja.
2. `decimal` och `IClock`? Ja.
3. Namngivna konstanter? `PricePerDuck`, `MaxPerOrder`, `FreeFromSubtotal`. Ja.
4. Ett ansvar? Klassen räknar pris. Reglerna för *vilka dagar* ligger i `SalePeriod`.
5. Gränsfall? Täckta, för du skrev dem först.
6. Inga tomma `catch`? Ja. `null` ger `ArgumentNullException`.
7. Skulle testerna reagera om jag förstörde koden? Det kollar vi nu.

## Bevisa att testerna biter

Vi ändrade klassen på fem sätt, ett i taget, och körde testerna. Varje ändring är en bugg som en AI eller en trött människa kunde ha skrivit:

| Ändring | Röda tester av 16 |
|---|---|
| `>=` blev `>` (exakt 300 kr) | 1 |
| Taket borttaget | 6 |
| Taket 101 i stället för 100 | 6 |
| 26 december räknas inte som rea | 3 |
| 6 januari räknas inte som rea | 1 |

Alla fem fångades. Jämför med AI-testet från förra sidan, som var grönt även när priset blev tio gånger för högt. Det är skillnaden mellan ett test som *körs* och ett test som *skyddar*.

## Fällor när du promptar

- **AI:n "fixar" testet i stället för koden.** Får den ett rött test kan den ändra testet så att det blir grönt. Därför står det i prompten: *ändra inte testerna*. Kolla alltid `git diff` på testfilen innan du litar på ett grönt resultat.
- **Påhittade metoder och paket.** Kompilatorn fångar metoden som inte finns. Se upp med *paket* som inte finns, och med kod för en annan version av ramverket än den du kör.
- **Kontext som saknas.** AI:n ser bara det du klistrar in. Den vet inte vad din kodbas redan har, och kan uppfinna en `Money`-klass som du redan har i annan form.
- **För stora steg.** Be om en klass i taget, med tester. Ett helt system i ett svar går inte att granska.
- **Det du klistrar in lämnar datorn.** Se rutan nedan.

> **GDPR och nycklar.** Klistra aldrig in personuppgifter, kunddata, lösenord, API-nycklar eller innehållet i en `.env` i en AI-tjänst. Är du osäker på vad din skola eller arbetsgivare tillåter: fråga innan du klistrar. Behöver du visa hur datan ser ut, hitta på data som liknar den (Kalle, Pelle och Tjalle), aldrig riktiga personer.

## Och vad testade vi inte?

Fråga dig själv innan du är nöjd: **vad glömde vi?** Vad händer med en rad där `Quantity` är `-1`? Vi körde det mot `GiftWrapPricer` en vanlig dag och fick **−25**: negativ inslagning, alltså pengar tillbaka. Vi skrev inget test för det, så AI:n hade rätt att göra vad som helst. En bra vana: när testerna är gröna, be AI:n lista vad de *inte* täcker, och bedöm själv om den har rätt.

## Prompt-mallen

```text
Sammanhang:    <språk, ramverk, vad systemet gör>
Uppgift:       <en klass, en metod>
Regler:        <kundens text, med siffrorna>
Begränsningar: <decimal, IClock, inga magiska tal, inga tomma catch,
                ändra inte testerna>
Tester:        <dina färdiga tester, "alla ska bli gröna">
```

## Trade-offs

- **Bra:** testerna är specifikationen, så AI:n kan inte gissa sig förbi dem. Du ser direkt om svaret håller.
- **Mindre bra:** det tar längre tid att skriva testerna först än att be om kod. Det är en investering som betalar sig första gången någon ändrar en regel.
- **När lönar det sig inte?** För ett engångsskript som du kastar efter lunch. Skriv inte tester till allt, men tänk efter vad som händer när skriptet blir kvar i tre år.

Se en prompt som en beställning till en entreprenör: en bra beställning har mått, material och en besiktning. Receptet ger inte kladdkakan, ugnen gör det, men utan receptet vet du inte vad du ska titta efter när du tar ut den.

## Övningar

1. Skriv en testlista (bara namn) för ett eget krav med två gränser. Hitta minst fem gränsfall.
2. Skriv testerna, ge dem till en AI med prompt-mallen och kör dem. Titta på `git diff` på testfilen.
3. Förstör AI:ns kod på tre sätt, ett i taget. Hur många tester blir röda?
4. Lägg till ett test för `Quantity = -1`. Vad bör metoden göra?

## Nästa steg

Orkar du inte skriva samma begränsningar i varje prompt? Se [Regler för AI i projektet](agents-md.md).
