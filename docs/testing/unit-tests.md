---
title: Enhetstester från grunden
description: "Ett enhetstest kör en liten bit kod och kontrollerar svaret. Här sätter du upp ett xUnit-projekt, skriver ditt första test och lär dig Arrange–Act–Assert, [Fact] och [Theory]."
parent: Testa din kod
nav_order: 20
---

# Enhetstester från grunden

Tomten har skrivit en kalender som räknar dagar till julafton. Den ser rätt ut. Men "ser rätt ut" är ingen garanti, och Tomten vill inte sitta med fingrarna på kalendern varje december och räkna själv. Han vill ha ett **test**: ett litet program som ställer kalendern en fråga och säger till om svaret är fel.

## När du läst detta ska du kunna

- Sätta upp ett testprojekt med xUnit bredvid din kod.
- Skriva ett test med `[Fact]` och kontrollera svaret med `Assert`.
- Dela upp testet i Arrange, Act och Assert.
- Köra samma test med flera värden med `[Theory]`.
- Namnge ett test så att det berättar vad som gick sönder.

## TL;DR

- Ett enhetstest anropar en liten bit kod och kontrollerar resultatet.
- Testerna ligger i ett eget projekt som refererar till din kod. Pilen går bara åt ett håll.
- Arrange (förbered), Act (kör), Assert (kontrollera).
- `[Fact]` är ett test. `[Theory]` med `[InlineData]` är samma test med flera värden.
- Testnamnet ska vara ett påstående: det är det du läser när testet blir rött.

---

## Koden som ska testas

Kalendern är en enda metod:

```csharp
namespace Calendar;

public static class ChristmasCalendar
{
    public static int DaysUntilChristmasEve(DateOnly today)
    {
        var christmasEve = new DateOnly(today.Year, 12, 24);
        return christmasEve.DayNumber - today.DayNumber;
    }
}
```

`DateOnly` är ett datum utan klockslag. `DayNumber` är dagens löpnummer, så två datum går att subtrahera och ger antal dagar emellan.

## Ett testprojekt bredvid koden

Ett testprojekt är ett eget projekt i samma solution. Det behöver tre saker: xUnit (ramverket som kör testerna), en referens till projektet som ska testas, och ett namn som slutar på `.Tests` så att alla förstår vad det är.

```mermaid
flowchart LR
    Tests["Calendar.Tests<br/>(xUnit)"] -->|referens| App["Calendar<br/>(din kod)"]
```

Pilen går bara åt ett håll. Testerna känner till koden, men koden vet ingenting om testerna.

Med terminalen, från mappen där solution-filen ligger:

```bash
dotnet new sln -n Calendar
dotnet new classlib -n Calendar -f net10.0
dotnet new xunit -n Calendar.Tests -f net10.0
dotnet sln add Calendar Calendar.Tests
dotnet add Calendar.Tests reference Calendar
dotnet test
```

Mallen skapar en tom `Class1.cs` och en `UnitTest1.cs`. Ta bort dem. Samma sak går att göra i Visual Studio, Rider eller VS Code via "New Project" och "Add Project Reference". Det som räknas är resultatet: ett xUnit-projekt som refererar till koden.

Mer om att använda `dotnet test` och TDD-rytmen finns i [TDD](tdd.md).

## Det första testet

```csharp
using Calendar;

namespace Calendar.Tests;

public class DaysUntilChristmasEve
{
    [Fact]
    public void Is_zero_on_Christmas_Eve()
    {
        // Arrange
        var today = new DateOnly(2026, 12, 24);

        // Act
        var days = ChristmasCalendar.DaysUntilChristmasEve(today);

        // Assert
        Assert.Equal(0, days);
    }
}
```

Gissa innan du kör: rött eller grönt? Skriv ner gissningen och kör sedan `dotnet test`. Det är en vana värd att skaffa. Den som gissar rätt förstår koden. Den som gissar fel har just lärt sig något.

Lägg märke till testnamnet. Läser du testrapporten högt låter den som en regel: *"Days until Christmas Eve is zero on Christmas Eve."*

## Arrange, Act, Assert

Alla bra tester har samma tre delar, i samma ordning:

| Del | Vad du gör | I exemplet |
|---|---|---|
| **Arrange** | Förbereder det som behövs | `var today = new DateOnly(2026, 12, 24);` |
| **Act** | Kör det som testas, en gång | `ChristmasCalendar.DaysUntilChristmasEve(today)` |
| **Assert** | Kontrollerar att svaret blev rätt | `Assert.Equal(0, days);` |

Skriv gärna kommentarerna `// Arrange`, `// Act` och `// Assert` tills tredelningen sitter. Efter ett tag ser du den utan.

I `Assert.Equal(förväntat, faktiskt)` står det förväntade värdet först. Byter du plats blir felmeddelandet missvisande: det som koden faktiskt svarade presenteras som det du väntade dig.

## Samma test med många värden: `[Theory]`

Ett test med en dag räcker inte. Men tre nästan likadana tester som bara skiljer på datumet är tråkigt att skriva och tråkigt att läsa. Då använder du `[Theory]`:

```csharp
[Theory]
[InlineData(2026, 12, 23, 1)]
[InlineData(2026, 12, 1, 23)]
[InlineData(2026, 1, 1, 357)]
public void Counts_the_days_left(int year, int month, int day, int expected)
{
    var today = new DateOnly(year, month, day);

    var days = ChristmasCalendar.DaysUntilChristmasEve(today);

    Assert.Equal(expected, days);
}
```

Varje `[InlineData]` är ett eget testfall med egen rad i testrapporten. Att datumet skickas in som tre tal och inte som ett `DateOnly` beror på att attribut i C# bara kan ta konstanter av vissa typer, och `DateOnly` är inte en av dem.

Och efter julafton? Kalendern räknar inte om till nästa år. Det är värt att skriva ner som ett test, så att beteendet är dokumenterat:

```csharp
[Fact]
public void Is_negative_after_Christmas_Eve()
{
    var days = ChristmasCalendar.DaysUntilChristmasEve(new DateOnly(2026, 12, 26));

    Assert.Equal(-2, days);
}
```

Är det rätt att svaret är −2? Det är en fråga för den som äger kalendern. Testet gör att beslutet syns.

## Ett test, ett beteende

Ett test ska svara på **en** fråga. Då vet du direkt vad som är fel när det blir rött. Har testnamnet ordet "och" i sig, eller finns det flera `Act`, är det troligen två tester som delar på en metod.

## Testnamn

Namnge testet efter beteendet, inte efter metoden. Ett vanligt mönster är `Metod_Scenario_FörväntatResultat`, till exempel `Calculate_ZeroGrams_Throws`. Ett annat är att skriva namnet som en mening, som `Is_zero_on_Christmas_Eve`. Välj ett och håll dig till det i projektet. Det viktiga är att någon som bara ser listan med röda tester förstår vad som är trasigt utan att öppna koden.

## När det inte fungerar

| Det här händer | Det betyder oftast |
|---|---|
| `The type or namespace name 'Calendar' could not be found` | Referensen till projektet saknas. Kör `dotnet add ... reference` igen. |
| `No test is available` | Klassen eller metoden är inte `public`, eller `[Fact]` saknas. |
| Testet syns inte i testfönstret | Bygg om solution en gång. |
| `NU1201: Project … is not compatible with net8.0` | Testprojektet har ett äldre framework än koden. Sätt båda till samma. |

## Prova själv

1. 🟢 Skapa ett testprojekt till ett av dina egna gamla projekt. Det räcker att `dotnet test` går grönt med ett enda test.
2. 🟡 Skriv ett test som du *vet* går rött. Kör det och läs felmeddelandet: vad förväntades, vad blev det?

<details>
<summary>Lösningsförslag</summary>

1. Ett minsta test:

   ```csharp
   public class Smoke
   {
       [Fact]
       public void One_plus_one_is_two() => Assert.Equal(2, 1 + 1);
   }
   ```

2. Ändra till `Assert.Equal(3, 1 + 1)`. Felet säger `Expected: 3` och `Actual: 2`. Därför ska det förväntade värdet stå först.

Har du löst det på ett annat sätt är det inte fel. Huvudsaken är att du har sett ett rött test och förstått varför.

</details>

## Vidare

- [Vad kan gå fel?](edge-cases.md): vilka värden du ska testa med, och var buggarna bor.
- [TDD](tdd.md): skriv testet först.
- [Bra tester och testtäckning](test-quality.md): hur du vet att testerna faktiskt kontrollerar något.
