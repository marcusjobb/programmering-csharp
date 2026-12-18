---
title: Stringhelper
author: Marcus Ackre Medina
description: "Stränghantering är alltid krånglig. Vi bygger en StringHelper med TDD: sex metoder, gränsfall och en lösning du kan jämföra med."
parent: Testa din kod
nav_order: 16
---

# Stringhelper

Stränghantering är alltid krånglig, så vi ska skapa några metoder som förenklar arbetet med strängar. Vi gör det med TDD, och du skriver testerna själv innan du tittar på lösningen.

## När du läst detta ska du kunna

- Skriva en tom metodkropp som kompilerar och sedan testa den
- Täcka både vanliga fall och gränsfall med `[Theory]` och `[InlineData]`
- Förstå varför `string.Replace("", ...)` är en fälla

## TL;DR

- Sex metoder: `GetWord`, `StringToList`, `RemoveWord`, `RemoveWordAt`, `InsertWordAfter`, `SwapWords`.
- Skeletten kastar `NotImplementedException`. Skriv testerna, se dem bli röda, implementera.
- Tänk på gränsfallen: ogiltigt index, tom sträng, ord som inte finns.

## Steg 1: Skapa projekten

```bash
dotnet new classlib -n StringHelperLib
dotnet new xunit -n StringHelperLib.Tests
dotnet add StringHelperLib.Tests reference StringHelperLib
```

Döp om `Class1.cs` till `StringHelper.cs`. Vi bygger metod för metod.

## Steg 2: Skelettet

Här är alla sex metoder, ännu utan innehåll. Parametern `separator` har ett standardvärde (mellanslag), så anroparen slipper ange den:

```csharp
public class StringHelper
{
    /// <summary>Ordet på plats index, eller "" om indexet är ogiltigt.</summary>
    public string GetWord(string text, int index, char separator = ' ')
        => throw new NotImplementedException();

    /// <summary>Delar texten vid separatorn och trimmar varje del.</summary>
    public List<string> StringToList(string text, char separator = ' ')
        => throw new NotImplementedException();

    /// <summary>Tar bort alla förekomster av ett ord.</summary>
    public string RemoveWord(string text, string remove)
        => throw new NotImplementedException();

    /// <summary>Tar bort ordet på en given plats (0-baserat).</summary>
    public string RemoveWordAt(string text, int position)
        => throw new NotImplementedException();

    /// <summary>Lägger ett ord direkt efter ett annat.</summary>
    public string InsertWordAfter(string text, string after, string add)
        => throw new NotImplementedException();

    /// <summary>Byter plats på två ord.</summary>
    public string SwapWords(string text, string word1, string word2)
        => throw new NotImplementedException();
}
```

## Steg 3: Din tur, skriv testerna

Skapa en testklass med en tom testmetod per metod. xUnit skapar en ny instans av klassen för varje test, så ett fält som `_helper` är alltid nytt:

```csharp
public class StringHelperTests
{
    private readonly StringHelper _helper = new();

    [Fact] public void GetWord_ReturnsWordOrEmpty() { }
    [Fact] public void StringToList_SplitsAndTrims() { }
    [Fact] public void RemoveWord_RemovesOnlyTheWord() { }
    [Fact] public void RemoveWordAt_RemovesWordOrLeavesTextAlone() { }
    [Fact] public void InsertWordAfter_Cases() { }
    [Fact] public void SwapWords_Cases() { }
}
```

Tänk först på det vanliga fallet, sedan på det som kan gå fel: index utanför listan, negativt index, ord som saknas, tomma strängar. Skriv testerna, kör dem och se dem bli röda. Först då implementerar du.

Kör dina tester innan du tittar. Är allt grönt behöver du knappt lösningen, snyggt jobbat!

## Lösningsförslag

<details>
<summary>Klicka för att se implementationen</summary>

```csharp
public class StringHelper
{
    /// <summary>Ordet på plats index, eller "" om indexet är ogiltigt.</summary>
    public string GetWord(string text, int index, char separator = ' ')
    {
        string[] words = text.Split(separator);
        return index >= 0 && index < words.Length ? words[index] : "";
    }

    /// <summary>Delar texten vid separatorn och trimmar varje del.</summary>
    public List<string> StringToList(string text, char separator = ' ') =>
        text.Split(separator).Select(word => word.Trim()).ToList();

    /// <summary>Tar bort alla förekomster av ett ord. Mellanslagen runt om lämnas kvar.</summary>
    public string RemoveWord(string text, string remove)
    {
        if (remove.Length == 0) return text;
        return text.Replace(remove, "");
    }

    /// <summary>Tar bort ordet på en given plats (0-baserat). Ogiltigt index lämnar texten orörd.</summary>
    public string RemoveWordAt(string text, int position)
    {
        string[] words = text.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (position < 0 || position >= words.Length) return text;

        return string.Join(' ', words.Where((_, i) => i != position));
    }

    /// <summary>Lägger ett ord direkt efter ett annat.</summary>
    public string InsertWordAfter(string text, string after, string add)
    {
        if (after.Length == 0 || add.Length == 0 || !text.Contains(after)) return text;

        return text.Replace(after, $"{after} {add}");
    }

    /// <summary>Byter plats på två ord. Saknas något av dem lämnas texten orörd.</summary>
    public string SwapWords(string text, string word1, string word2)
    {
        if (word1.Length == 0 || word2.Length == 0) return text;
        if (!text.Contains(word1) || !text.Contains(word2)) return text;

        const string placeholder = "\0";
        return text.Replace(word1, placeholder).Replace(word2, word1).Replace(placeholder, word2);
    }
}
```

Två saker att notera. `text.Replace("", "x")` kastar `ArgumentException` i C#, därför kontrollerar vi tom sträng först. Och `SwapWords` byter via en tillfällig markör (`"\0"`) så att andra ordet inte skrivs över av det första.

Testerna:

```csharp
public class StringHelperTests
{
    private readonly StringHelper _helper = new();

    [Theory]
    [InlineData(2, "wise")]
    [InlineData(6, "Wookiee")]
    [InlineData(10, "")]
    [InlineData(-1, "")]
    public void GetWord_ReturnsWordOrEmpty(int index, string expected)
    {
        string text = "It's not wise to upset a Wookiee";

        Assert.Equal(expected, _helper.GetWord(text, index));
    }

    [Fact]
    public void GetWord_CustomSeparator()
    {
        Assert.Equal("Leia", _helper.GetWord("Luke,Leia,Han", 1, ','));
    }

    [Fact]
    public void StringToList_SplitsOnCommaAndTrims()
    {
        var result = _helper.StringToList("Luke, Leia, Han, Chewie", ',');

        Assert.Equal(["Luke", "Leia", "Han", "Chewie"], result);
    }

    [Fact]
    public void StringToList_WrongSeparator_KeepsCommas()
    {
        var result = _helper.StringToList("Luke, Leia, Han, Chewie");

        Assert.Equal(["Luke,", "Leia,", "Han,", "Chewie"], result);
    }

    [Theory]
    [InlineData("always", "May the force be with you ")]
    [InlineData("the", "May  force be with you always")] // dubbla mellanslag: bara ordet försvinner
    [InlineData("C#", "May the force be with you always")]
    [InlineData("", "May the force be with you always")]
    public void RemoveWord_RemovesOnlyTheWord(string remove, string expected)
    {
        Assert.Equal(expected, _helper.RemoveWord("May the force be with you always", remove));
    }

    [Theory]
    [InlineData(2, "The force my ally")]
    [InlineData(3, "The force is ally")]
    [InlineData(10, "The force is my ally")]
    [InlineData(-1, "The force is my ally")]
    public void RemoveWordAt_RemovesWordOrLeavesTextAlone(int position, string expected)
    {
        Assert.Equal(expected, _helper.RemoveWordAt("The force is my ally", position));
    }

    [Theory]
    [InlineData("force is", "really", "The force is really strong with this one")]
    [InlineData("with", "the cat of", "The force is strong with the cat of this one")]
    [InlineData("C#", "rocks", "The force is strong with this one")]
    [InlineData("", "rocks", "The force is strong with this one")]
    [InlineData("is", "", "The force is strong with this one")]
    public void InsertWordAfter_Cases(string after, string add, string expected)
    {
        Assert.Equal(expected, _helper.InsertWordAfter("The force is strong with this one", after, add));
    }

    [Theory]
    [InlineData("Trust", "Force", "Force the Trust")]
    [InlineData("Force", "Trust", "Force the Trust")]
    [InlineData("C#", "Force", "Trust the Force")]
    [InlineData("", "Force", "Trust the Force")]
    public void SwapWords_Cases(string word1, string word2, string expected)
    {
        Assert.Equal(expected, _helper.SwapWords("Trust the Force", word1, word2));
    }
}
```

```text
Passed!  - Failed:     0, Passed:    24, Skipped:     0, Total:    24
```

Sex metoder, 24 testfall, eftersom varje `[InlineData]` räknas som ett eget fall. Har du skrivit andra tester än jag är det inte fel: huvudsaken är att du täckt gränsfallen.

</details>

## Övningar

1. 🟢 Skriv testerna för `GetWord` själv, med minst fyra `[InlineData]`, och se dem bli röda mot skelettet.
2. 🟡 `RemoveWord("the thesis", "the")` tar också bort början av "thesis". Skriv ett test som kräver att bara hela ord tas bort, och ändra implementationen.
3. 🔴 Gör `InsertWordAfter` skiftlägesokänslig och låt den bara infoga efter första träffen. Testerna först.

## Testa dig själv

1. Vad händer om du anropar `"abc".Replace("", "x")`?
2. Varför behöver `SwapWords` en tillfällig markör?
3. Vad är skillnaden mellan ett vanligt fall och ett gränsfall? Ge ett exempel för `RemoveWordAt`.

## Vidare

- [Edge cases](edge-cases.md): systematiken bakom gränsfall.
- [Enhetstester från grunden](unit-tests.md)
- [Röd Grön Blå](red-green-blue.md)

Obligatorisk dad joke: Varför kunde inte astronomen som blev programmerare sluta skriva kod? För att han hittade sig själv i en oändlig loop! 😄
