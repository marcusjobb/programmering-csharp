---
title: TDD i praktiken
description: "Testlista, fake it, triangulering och buggen först. Verktyg som gör röd–grön–refaktorera snabbare, och en ärlig lista över när TDD inte lönar sig."
parent: Testa din kod
nav_order: 30
---

# TDD i praktiken

[TDD](tdd.md) handlar om rytmen röd, grön, refaktorera. Här är tre verktyg som gör rytmen snabbare, och en fjärde sak som många missar: att TDD är som bäst när du jagar en bugg.

Exemplet är portot i en webbshop för begagnade gummiankor. Kunden beställer:

> *"Under 500 gram kostar frakten 39 kronor. Upp till 2 kilo 69 kronor. Tyngre än så 129. Och köper man för 500 kronor eller mer är det fri frakt."*

Hade du skrivit koden direkt hade det blivit ett gäng `if`. Vi gör det i stället med testerna först.

## När du läst detta ska du kunna

- Skriva en testlista innan första testet.
- Använda *fake it* och triangulering för att låta testerna dra fram koden.
- Börja med ett rött test när någon rapporterar en bugg.
- Avgöra när TDD inte är rätt verktyg.

## TL;DR

- **Testlista** först: se hela uppgiften och välj nästa test.
- **Fake it** och **triangulering**: fusket får leva tills ett test tvingar bort det.
- **Buggen först**: skriv testet som återskapar buggen innan du fixar den.
- **Ping-pong** i par: en skriver testet, en skriver koden, byt.
- TDD passar inte alltid.

---

## Verktyg 1: testlistan

Innan du skriver ett enda test: skriv en **lista** över vad som ska fungera. På papper eller i en kommentar. Inga detaljer, bara scenarier:

- 100 g, litet köp: 39
- 501 g: 69
- 2 001 g: 129
- köp på 500 kr: 0
- noll gram: kastar

Listan gör tre saker. Du ser hela uppgiften. Du kan välja *nästa* test i stället för det som lockar mest. Och du kan lägga till fall när du kommer på dem under vägen. Du behöver inte skriva alla tester på en gång, utan ett i taget, från listan.

## Verktyg 2: fake it och triangulering

🔴 Första testet från listan:

```csharp
[Fact]
public void Calculate_LightParcel_Costs39()
{
    decimal cost = new ShippingCalculator().Calculate(weightGrams: 100, subtotal: 100m);

    Assert.Equal(39m, cost);
}
```

🟢 Det enklaste som kan fungera:

```csharp
public decimal Calculate(int weightGrams, decimal subtotal) => 39m;
```

Det är fusk. Och det är meningen: *fake it*. Koden får låtsas tills ett test tvingar den att bli på riktigt.

🔴 Nästa test: 501 gram ska kosta 69. Nu räcker inte `39m`. Det kallas **triangulering**: ett test till tills fusket inte håller, och först då skriver du den riktiga koden.

🟢

```csharp
public decimal Calculate(int weightGrams, decimal subtotal) =>
    weightGrams <= 500 ? 39m : 69m;
```

Och så vidare ner i listan. Varje test tvingar fram en liten bit till. När listan är avklarad ser klassen ut så här:

```csharp
namespace Shipping;

public class ShippingCalculator
{
    private const decimal FreeShippingFrom = 500m;

    public decimal Calculate(int weightGrams, decimal subtotal)
    {
        if (weightGrams < 1)
        {
            throw new ArgumentOutOfRangeException(nameof(weightGrams), weightGrams, "Vikten måste vara minst 1 gram.");
        }

        if (subtotal >= FreeShippingFrom)
        {
            return 0m;
        }

        return weightGrams switch
        {
            <= 500 => 39m,
            <= 2000 => 69m,
            _ => 129m
        };
    }
}
```

Och testerna för gränserna:

```csharp
[Theory]
[InlineData(500, 39)]
[InlineData(501, 69)]
[InlineData(2000, 69)]
[InlineData(2001, 129)]
public void Calculate_AroundTheWeightLimits(int grams, decimal expected)
{
    Assert.Equal(expected, new ShippingCalculator().Calculate(grams, subtotal: 100m));
}

[Fact]
public void Calculate_FiveHundredKronorOrMore_IsFree()
{
    Assert.Equal(0m, new ShippingCalculator().Calculate(3000, subtotal: 500m));
}

[Fact]
public void Calculate_ZeroGrams_Throws()
{
    Assert.Throws<ArgumentOutOfRangeException>(() => new ShippingCalculator().Calculate(0, 100m));
}
```

Observera var gränsfallen kom ifrån: 500 och 501, 2 000 och 2 001 stod i testlistan, inte i koden. Därför ger TDD bra gränstester nästan gratis. Mer om gränser finns i [Vad kan gå fel?](edge-cases.md).

## Verktyg 3: buggen först

Det här är den bästa användningen av TDD i verkligheten. En kund hör av sig:

> *"Jag hade kupongen JULANKA10 som gäller till 31 december. Jag handlade den 31:a och fick ingen rabatt!"*

Frestelsen är att öppna koden och leta. Gör inte det. **Skriv först ett test som återskapar buggen.**

```csharp
[Fact]
public void Calculate_OnTheLastDay_StillGivesTheDiscount()
{
    var coupon = new Coupon("JULANKA10", 10, 200m, new DateOnly(2026, 12, 31));

    decimal discount = new DiscountCalculator().Calculate(coupon, 400m, new DateOnly(2026, 12, 31));

    Assert.Equal(40m, discount);
}
```

Koden i det här läget har en bugg som ingen ännu hittat:

```csharp
public record Coupon(string Code, int Percent, decimal MinimumOrder, DateOnly ExpiresOn);

public class DiscountCalculator
{
    public decimal Calculate(Coupon coupon, decimal subtotal, DateOnly today)
    {
        if (today >= coupon.ExpiresOn) return 0m;
        if (subtotal < coupon.MinimumOrder) return 0m;

        return Math.Round(subtotal * coupon.Percent / 100m, MidpointRounding.AwayFromZero);
    }
}
```

🔴 Testet blir rött:

```text
Assert.Equal() Failure: Values differ
Expected: 40
Actual:   0
```

Buggen är bekräftad, och du vet att testet fångar den. 🟢 Ändra `>=` till `>` på första raden i metoden, och testet blir grönt. Nu kan buggen aldrig komma tillbaka utan att någon märker det.

Ordningen är viktig. Hade du fixat först och skrivit testet sedan hade du aldrig sett testet rött, och då vet du inte om det hade upptäckt buggen.

## Ping-pong i par

Programmerar ni två och två fungerar ping-pong bra:

1. A skriver ett test (rött).
2. B skriver koden (grönt).
3. Byt. B skriver nästa test, A skriver koden.
4. Städa tillsammans.

Ingen kan hoppa över "rött", och båda är med hela tiden. Ni märker fort om ni tänker olika, och det är det som gör det värt besväret.

## När TDD inte lönar sig

| Läge | Varför |
|---|---|
| Du utforskar och vet inte hur lösningen ser ut | Gränssnittet ändras tre gånger. Skissa först. |
| Rent visuellt, till exempel layouten på en sida | Svårt att uttrycka som test. |
| Engångsskript | Testet kostar mer än skriptet. |
| Mest anrop till tredjepartsbibliotek | Du testar biblioteket. |

## Testerna är specifikationen

När testlistan är klar *är den specifikationen*. Ge testfilen till en kollega, eller till en AI, utan koden, och be om en implementation. Är testerna bra blir koden rätt. Är de dåliga blir koden fel, men på ett sätt som visar vad som saknas.

## Proffstips

Det farligaste steget är mellan rött och grönt, för där vill alla hoppa direkt till den "riktiga" lösningen. Gör inte det. Skriver du femtio rader för att få ett test grönt var testet för stort. Dela det. Det är som att baka: ett lager i taget, inte hela tårtan i ugnen på en gång.

## Övningar

1. 🟢 Skriv en testlista för en rabattkupong: procent av varorna, avrundat till hela kronor (halvor uppåt), ett minsta köp, och sista giltiga dagen gäller fortfarande. Börja med listan, inte med koden.
2. 🟡 Bygg `DiscountCalculator` med fake it och triangulering, ett test i taget från din lista.
3. 🔴 Ta en bugg du har rättat i något eget projekt. Skriv testet som hade fångat den, och bekräfta att det är rött när du backar fixen.

## Vidare

- [TDD](tdd.md): grunden i rytmen.
- [Bra tester och testtäckning](test-quality.md): hur du vet att testerna är värda något.
