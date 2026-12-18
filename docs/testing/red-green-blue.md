---
title: Röd Grön Blå
author: Marcus Ackre Medina
description: "Rött, grönt, blått: skriv ett test som misslyckas, få det grönt med minsta möjliga kod och städa sedan upp medan testerna står vakt."
parent: Testa din kod
nav_order: 12
---

# Röd Grön Blå

Rött, grönt, blått. Låter som en diskokula, är ett arbetssätt.

## När du läst detta ska du kunna

- Förklara vad som händer i varje steg i Röd, Grön, Blå
- Köra ett rött test och läsa vad det säger innan du rör koden
- Förklara varför testet måste vara rött först

## TL;DR

- **Röd:** skriv testet. Det ska misslyckas.
- **Grön:** skriv minsta möjliga kod som får det att passera.
- **Blå:** städa upp utan att ändra beteendet. Testerna står vakt.
- Upprepa. Små steg, hela tiden.

Det här är samma cykel som [TDD](tdd.md) kallar Red-Green-Refactor. Här tar vi den med ett riktigt körbart exempel, där du ser vad det röda testet faktiskt skriver ut.

## De tre stegen

1. **Röd:** vi skriver testet som beskriver den funktion vi vill ha. Funktionen finns inte än, så testet misslyckas. Det är poängen: nu vet vi att testet *kan* säga nej.
2. **Grön:** vi skriver den minsta kod som får testet att passera. Inga gissningar om framtiden.
3. **Blå:** nu när något skyddar oss städar vi: bättre namn, mindre dubbelarbete, tydligare struktur. Beteendet ändras inte. Tester som var gröna ska vara gröna.

Vi tar det enklaste tänkbara exemplet, en adderingsfunktion, så att du kan se cykeln utan att något annat stör.

## Steg 1: Röd

Först testet. Vi har en tom `Calculator` som bara finns för att koden ska kompilera:

```csharp
public class Calculator
{
    public int Add(int a, int b) => throw new NotImplementedException();
}
```

```csharp
public class CalculatorTests
{
    [Fact]
    public void Add_TwoPositiveNumbers_ReturnsSum()
    {
        var calculator = new Calculator();

        int result = calculator.Add(2, 3);

        Assert.Equal(5, result);
    }
}
```

Kör `dotnet test`:

```text
Failed Rgb.CalculatorTests.Add_TwoPositiveNumbers_ReturnsSum [2 ms]
  Error Message:
   System.NotImplementedException : The method or operation is not implemented.
Failed!  - Failed:     1, Passed:     0, Skipped:     0, Total:     1
```

Rött. Bra! Då gjorde testet sitt jobb. Läs vad det säger innan du ändrar något: här säger det att metoden inte finns på riktigt än.

## Steg 2: Grön

Minsta möjliga kod:

```csharp
public class Calculator
{
    public int Add(int a, int b) => a + b;
}
```

```text
Passed!  - Failed:     0, Passed:     1, Skipped:     0, Total:     1
```

Grönt. Vi la inte till `Subtract`, avrundning eller stöd för `decimal`. Ingen har bett om det.

## Steg 3: Blå

Nu städar vi. I ett så litet exempel finns nästan inget att göra, men vi kan ge parametrarna riktiga namn och dokumentera metoden, och sedan lägga till fler fall med `[Theory]`:

```csharp
public class Calculator
{
    /// <summary>Returnerar summan av två heltal.</summary>
    public int Add(int first, int second) => first + second;
}
```

```csharp
[Theory]
[InlineData(-2, -3, -5)]
[InlineData(0, 7, 7)]
[InlineData(int.MaxValue, 1, int.MinValue)] // wrap-around: inget undantag i en vanlig kontext
public void Add_DifferentCombinations_ReturnsExpected(int a, int b, int expected)
{
    Assert.Equal(expected, new Calculator().Add(a, b));
}
```

```text
Passed!  - Failed:     0, Passed:     4, Skipped:     0, Total:     4
```

Det sista fallet är en liten överraskning: `int.MaxValue + 1` blir inte ett undantag utan det största negativa talet. Det är exakt sånt som ett test skriver ner åt dig, så att nästa person slipper gissa.

## Varför?

Jag vet, det låter knäppt att skriva kontrollen före koden. Men tänk på det som att rita måltavlan innan du kastar pilen.

- Du skriver mindre kod, och rätt kod, eftersom varje rad finns för att ett test kräver den.
- Du tänker på kriterierna innan du tänker på implementationen.
- Med tiden skriver du kod som är lätt att testa även när du inte skriver testet först.

Ett grönt test som aldrig varit rött har aldrig bevisat att det kan hitta fel. Hoppa inte över det röda steget.

## Övningar

1. 🟢 Gör hela cykeln för `Subtract(int a, int b)`. Visa det röda testet, den gröna koden och en blå refaktorering (även om den är liten). Förväntat: efter grönt visar `dotnet test` 1 godkänt test till.
2. 🟡 Lägg till `Divide(int a, int b)` med TDD. Skriv först ett test som kräver `DivideByZeroException` vid division med noll. Fundera: ska det vara ett undantag eller ett eget `Result`?
3. 🔴 Välj en egen liten metod, till exempel `IsPalindrome(string text)`. Skriv minst fem tester innan du skriver en rad implementation. Notera hur många gånger du blev tvungen att göra om testerna.

<details>
<summary>Lösningsförslag (övning 1)</summary>

```csharp
[Fact]
public void Subtract_FiveMinusThree_ReturnsTwo()
{
    Assert.Equal(2, new Calculator().Subtract(5, 3));
}
```

```csharp
public int Subtract(int first, int second) => first - second;
```

Har du löst det annorlunda är det inte fel. Huvudsaken är att testet var rött först.

</details>

## Testa dig själv

1. Vad betyder det om ett nyskrivet test är grönt direkt?
2. Varför ska den gröna koden vara *minimal*?
3. Vad får du och inte får göra i det blå steget?

## Vidare

- [TDD](tdd.md): samma cykel med fler testtyper och struktur.
- [TDD i praktiken](tdd-in-practice.md): testlista, fake it och buggen först.
- [Enhetstester från grunden](unit-tests.md)
