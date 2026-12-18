---
title: Fler exempel
author: Marcus Ackre Medina
description: "Tester för en Person-klass: konstruktorer, null, datum och ålder. Du lär dig varför DateTime.Now är svårt att testa och hur TimeProvider löser det."
parent: Testa din kod
nav_order: 18
---

# Fler exempel

I den här övningen skriver vi tester för en enkel klass som hanterar information om en person. Vi utforskar konstruktorer, `null` och datum. Datum är mer lömskt än det ser ut.

## När du läst detta ska du kunna

- Skriva tester för en konstruktor och för `null`-värden
- Förklara varför ett test som läser `DateTime.Now` går sönder med tiden
- Styra tiden i ett test med `TimeProvider`
- Testa gränsvärden med `[Theory]`

## TL;DR

- Testa konstruktorn: sätts allt rätt? Vad händer med `null`?
- Ett test som läser klockan ger olika svar olika dagar. Skicka in klockan i stället.
- Datum har gränsfall: födelsedagen idag, imorgon och skottdagen.

## Konstruktorn

Vi börjar med en `Person` som har ett namn och ett födelsedatum. Namnet får vara `null` (`string?`):

```csharp
public class Person
{
    public Person(string? name, DateOnly birthDate)
    {
        Name = name;
        BirthDate = birthDate;
    }

    public string? Name { get; }
    public DateOnly BirthDate { get; }
}
```

Ett grundläggande test: sätts värdena rätt?

```csharp
[Fact]
public void Constructor_SetsNameAndBirthDate()
{
    var person = new Person("Pelle", new DateOnly(2001, 5, 20));

    Assert.Equal("Pelle", person.Name);
    Assert.Equal(new DateOnly(2001, 5, 20), person.BirthDate);
}
```

Och vad händer om namnet saknas?

```csharp
[Fact]
public void Constructor_NullName_IsAllowed()
{
    var person = new Person(null, new DateOnly(1994, 1, 1));

    Assert.Null(person.Name);
}
```

Nu vet vi med säkerhet att en person utan namn går att skapa utan att något kraschar. Vill du i stället förbjuda det är det ett nytt krav, och då skriver du först ett test som väntar sig `ArgumentNullException`.

## Åldern: klockan är ett dolt beroende

Nu ska vi räkna ut åldern. Första försöket läser klockan direkt:

```csharp
public int Age => DateTime.Today.Year - BirthDate.Year;
```

Och testet?

```csharp
var person = new Person("Pelle", new DateOnly(2010, 5, 20));
Assert.Equal(16, person.Age);   // grönt 2026. Rött 2027.
```

Det går bra tills klockan tickar. Dessutom är formeln fel: någon som fyller år i december har inte fyllt år i januari. Testet beror på *när* det körs, och det är ett [dolt beroende](hidden-dependencies.md). Lösningen är att skicka in klockan. Sedan .NET 8 finns `TimeProvider` för just det:

```csharp
public class Person
{
    private readonly TimeProvider _time;

    public Person(string? name, DateOnly birthDate, TimeProvider? time = null)
    {
        Name = name;
        BirthDate = birthDate;
        _time = time ?? TimeProvider.System;
    }

    public string? Name { get; }
    public DateOnly BirthDate { get; }

    public int Age
    {
        get
        {
            var today = DateOnly.FromDateTime(_time.GetLocalNow().DateTime);
            int age = today.Year - BirthDate.Year;
            if (BirthDate > today.AddYears(-age)) age--; // fyller inte år förrän senare i år
            return age;
        }
    }

    public bool CanGetMarried => Age >= 18;
    public bool CanRetireByAge => Age >= 62;
}
```

I produktion skickar du ingen klocka alls, och får `TimeProvider.System`. I testet skickar du in en klocka som alltid visar samma tid:

```csharp
// En klocka som alltid visar samma tid: gör datumtester helt deterministiska.
public class FixedTimeProvider(DateTimeOffset now) : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => now.ToUniversalTime();
    public override TimeZoneInfo LocalTimeZone => TimeZoneInfo.Utc;
}
```

Det här är en liten [fake](test-doubles.md) som du skriver själv. Vill du ha en färdig finns `FakeTimeProvider` i NuGet-paketet `Microsoft.Extensions.TimeProvider.Testing`.

## Testerna

Idag är 2026-12-17, i alla tester, alltid:

```csharp
public class PersonTests
{
    private static readonly TimeProvider Today =
        new FixedTimeProvider(new DateTimeOffset(2026, 12, 17, 12, 0, 0, TimeSpan.Zero));

    [Theory]
    [InlineData(2026, 12, 17, 0)]  // född idag
    [InlineData(2010, 12, 17, 16)] // fyller år idag: redan 16
    [InlineData(2010, 12, 18, 15)] // fyller år imorgon: fortfarande 15
    [InlineData(2000, 2, 29, 26)]  // skottdagsbarn
    public void Age_CountsFullYears(int year, int month, int day, int expected)
    {
        var person = new Person("Test", new DateOnly(year, month, day), Today);

        Assert.Equal(expected, person.Age);
    }

    [Theory]
    [InlineData(2008, 12, 18, false)] // 17 år och 364 dagar
    [InlineData(2008, 12, 17, true)]  // exakt 18 idag
    public void CanGetMarried_BoundaryAt18(int year, int month, int day, bool expected)
    {
        var person = new Person("Pelle", new DateOnly(year, month, day), Today);

        Assert.Equal(expected, person.CanGetMarried);
    }

    [Theory]
    [InlineData(1964, 12, 18, false)] // 61 år
    [InlineData(1964, 12, 17, true)]  // 62 idag
    public void CanRetireByAge_BoundaryAt62(int year, int month, int day, bool expected)
    {
        var person = new Person("Johan", new DateOnly(year, month, day), Today);

        Assert.Equal(expected, person.CanRetireByAge);
    }
}
```

Tillsammans med konstruktortesterna ovan (som får klockan som sista argument i den slutliga versionen) blir det tio testfall:

```text
Passed!  - Failed:     0, Passed:    10, Skipped:     0, Total:    10
```

Varför två fall per gräns? Fel hamnar nästan alltid *vid* gränsen. Ett test på 17 år och 364 dagar och ett på exakt 18 fångar `>` mot `>=`.

Ibland måste vi skriva smartare tester, för att dynamisk information inte ska sabba dem. Datum och tid är det klassiska exemplet. Blev ett test rött? Bra! Då gjorde det sitt jobb. Läs vad det säger innan du ändrar något.

## Övningar

1. 🟢 Skriv ett test som kontrollerar att `new Person("Kalle", new DateOnly(2026, 12, 17), Today).Age` är `0`. Förväntat: grönt direkt, eftersom implementationen redan klarar det. Fundera på om det gör testet värdelöst (nej: det dokumenterar gränsen).
2. 🟡 Lägg till `CanVote` (18 år). Skriv testerna först, med gränsfall.
3. 🔴 Lägg till `DaysUntilBirthday` med TDD. Tänk på skottdagsbarn och på födelsedagen idag.

<details>
<summary>Lösningsförslag (övning 2)</summary>

```csharp
[Theory]
[InlineData(2008, 12, 18, false)]
[InlineData(2008, 12, 17, true)]
public void CanVote_BoundaryAt18(int year, int month, int day, bool expected)
{
    var person = new Person("Pelle", new DateOnly(year, month, day), Today);

    Assert.Equal(expected, person.CanVote);
}
```

```csharp
public bool CanVote => Age >= 18;
```

Har du löst det annorlunda är det inte fel.

</details>

## Testa dig själv

1. Varför går ett test som läser `DateTime.Now` sönder med tiden?
2. Vad är `TimeProvider`, och vad är fördelen med att skicka in den?
3. Varför testar vi både dagen före och själva födelsedagen?

## Vidare

- [Dolda beroenden](hidden-dependencies.md): klockan är ett av flera.
- [Testdubbletter](test-doubles.md)
- [Edge cases](edge-cases.md)
- [Röd Grön Blå](red-green-blue.md)
