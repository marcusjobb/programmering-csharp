---
title: Flaky tests
description: "Ett test som ibland är rött och ibland grönt utan att koden ändrats. Varför det händer och hur du skickar in tiden, slumpen och tillståndet utifrån."
parent: Testa din kod
nav_order: 150
---

# Flaky tests

Ett **flaky test** ("skakigt" test) går ibland grönt och ibland rött **utan att koden ändrats**. Det är det värsta ett testprojekt kan ha, för det förstör förtroendet. När ett rött test är "säkert bara den där som blinkar" slutar alla titta på det, och en dag är det en riktig bugg.

## När du läst detta ska du kunna

- räkna upp de vanligaste orsakerna till flaky tests
- ersätta `DateTime.Now` med en klocka som skickas in, och testa mot en fast tid
- förklara varför en föränderlig Singleton gör tester flaky

## TL;DR

- Orsakerna är nästan alltid **tid, slump, ordning (delat tillstånd) eller nätverk**.
- Lösningen är nästan alltid att **skicka in** det som varierar (Dependency Injection).
- Ta aldrig bort ett flaky test och kör om tills det blir grönt. Ta reda på vad som skiljer körningarna åt.

---

## Orsak 1: tiden

Nedräkningen till julafton:

```csharp
public class BadCountdown
{
    public int DaysToChristmasEve()
    {
        DateTime today = DateTime.Now.Date;
        DateTime eve = new(today.Year, 12, 24);
        return (eve - today).Days;
    }
}
```

Hur skriver du ett test för den? `Assert.Equal(3, ...)` är grönt den 21 december och rött alla andra dagar. Klassen frågar själv vad klockan är, och då styr du inte svaret.

Lösningen: klassen ska inte fråga klockan, den ska **få** en klocka. I .NET finns klassen `TimeProvider` för det:

```csharp
public class Countdown(TimeProvider clock)
{
    public int DaysToChristmasEve()
    {
        DateTime today = clock.GetLocalNow().DateTime.Date;
        DateTime eve = new(today.Year, 12, 24);
        return (eve - today).Days;
    }
}
```

I programmet skickar du in den riktiga klockan, `TimeProvider.System`. I testet skickar du in en **fast klocka** som alltid visar den tid du bestämt:

```csharp
public class FixedClock(DateTime now) : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => new(now, TimeSpan.Zero);
    public override TimeZoneInfo LocalTimeZone => TimeZoneInfo.Utc;
}
```

```csharp
[Fact]
public void DaysToChristmasEve_OnThe21st_Returns3()
{
    var countdown = new Countdown(new FixedClock(new DateTime(2026, 12, 21, 10, 0, 0)));

    Assert.Equal(3, countdown.DaysToChristmasEve());
}

[Fact]
public void DaysToChristmasEve_OnThe25th_ReturnsMinus1()
{
    var countdown = new Countdown(new FixedClock(new DateTime(2026, 12, 25, 10, 0, 0)));

    Assert.Equal(-1, countdown.DaysToChristmasEve());
}
```

Testerna är gröna på den 21 december, den 22 december och på midsommarafton. Klockan står stilla, precis som du bestämt.

## Orsak 2: slumpen

Samma trick fungerar för slump. Anropa inte `Random` inne i klassen. Skicka in *hur man väljer*, till exempel en `Func<int, int>`, så kan testet bestämma "välj alltid 2".

## Orsak 3: delat tillstånd

Du vill att alla ska dela samma inställningar, så du gör en Singleton: en enda instans, globalt åtkomlig, enkelt.

```csharp
public sealed class GlobalSettings
{
    private GlobalSettings() { }

    public static GlobalSettings Instance { get; } = new();

    public decimal FreeShippingFrom { get; set; } = 500m;
}
```

Fällan står i `set`. Instansen är en, men värdet kan ändras av vem som helst. Reglen som använder den ser oskyldig ut:

```csharp
public sealed class FreeShippingRule
{
    public bool IsFree(decimal subtotal) => subtotal >= GlobalSettings.Instance.FreeShippingFrom;
}
```

Titta på klassen: ingen konstruktor, så inget avslöjar att den behöver inställningar. Beroendet är **dolt**. Nu kör två "tester" samtidigt, ett som sänker gränsen till 100 kr och ett som kontrollerar att en order på 300 kr *inte* får fri frakt:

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
            Thread.Sleep(Random.Shared.Next(0, 4));
            if (new FreeShippingRule().IsFree(300m)) Interlocked.Increment(ref wrongAnswers);
        });
}
Console.WriteLine($"Singleton: test B fick fel svar {wrongAnswers} av {rounds} gånger.");
```

Vid två körningar gav det 88 respektive 87 fel av 300 (ditt resultat blir ett annat). Siffran ändras mellan körningarna, trots att ingen rört koden. Så ser ett flaky test ut.

Lösningen är att inställningarna blir ett oföränderligt värde som klassen **får**:

```csharp
public sealed record ShopSettings(decimal FreeShippingFrom);

public sealed class InjectedFreeShippingRule(ShopSettings settings)
{
    public bool IsFree(decimal subtotal) => subtotal >= settings.FreeShippingFrom;
}
```

Konstruktorn berättar ärligt vad klassen behöver, och varje test kan ge den sina egna inställningar. Kör du samma övning med den versionen blir felen noll av 300, för varje test har sitt eget objekt.

En liten förvirring: `services.AddSingleton<...>()` i DI-containern är *inte* samma sak som mönstret ovan. Där är det containern som bestämmer att det bara finns en instans, inte klassen själv, och ett test kan bygga sin egen container. Ordet är detsamma, begreppet är ett annat.

Samma sak gäller allt `static` som innehåller data som ändras. Fråga alltid: **vem delar den här?**

## Orsak 4: nätverk och tjänster utifrån

Ett test som ringer en riktig AI-tjänst eller ett riktigt API är grönt när tjänsten är snabb och rött när den inte är det. Byt ut det som lämnar processen mot en låtsasdel (se [SQLite-exemplet](testing-with-sqlite.md) där chatten är en `FakeChatClient`).

## Proffsens tips

När ett test blinkar: ta inte bort det och kör om tills det blir grönt. Fråga i stället *vad skiljer körningen som lyckades från den som misslyckades?* Nästan alltid är svaret tid, slump, ordning eller nätverk, och nästan alltid är lösningen att skicka in det.

Liknelsen: ett flaky test är en våg som visar olika vikt varje gång du ställer dig på den. Du slutar tro på vågen, och då hjälper den inte ens när den har rätt.

## Nästa steg

- Flaky tests är extra giftiga i [CI](tests-in-ci.md), där hela teamet ser den röda bocken.

## Övningar

1. 🟢 Skriv ett test för `Countdown` på julafton själv (24 december). Vad ska svaret vara?
2. 🟢 Leta i ett eget projekt efter `DateTime.Now`, `DateTime.UtcNow` och `Random`. Vilka av dem hindrar dig från att skriva ett stabilt test?
3. 🟡 Skriv om en klass som anropar `Random` så att den får in sitt slumpval utifrån, och skriv ett test som alltid väljer samma tal.
