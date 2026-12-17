---
title: Vad kan gå fel?
description: "En metod som fungerar med vanliga värden är inte färdig. Här är checklistan för null, tomma värden, gränser och dåliga indata, och hur du gör dem till tester."
parent: Testa din kod
nav_order: 25
---

# Vad kan gå fel?

En metod som fungerar med "vanliga" värden är inte färdig. Den är färdig när du vet vad som händer med **de ovanliga**. Tomten lär sig det varje julafton: en spindel dyker upp, och den dyker alltid upp i en bil som ingen hade kollat.

Frågan du ställer till varje metod är alltid densamma:

> **Vad kan jag skicka in som får den att gå sönder?**

Arbetsgången är sedan: metod, vad kan gå fel, rött test, patch, grönt.

## När du läst detta ska du kunna

- Gå igenom en metods parametrar med en checklista.
- Välja testvärden på båda sidor om en gräns.
- Skriva en vakt (guard clause) som stoppar dåliga värden.
- Testa att rätt fel kastas med `Assert.Throws`.

## TL;DR

- Gå igenom varje parameter, en i taget: `null`, tomt, noll, negativt, för stort.
- Testa på båda sidor om varje gräns. Det är där `>` blir `>=` utan att någon märker det.
- Bestäm hur dåliga värden ska besvaras: kasta fel, returnera "nej" eller returnera `null`.
- Testet skriver ner ditt beslut.

---

## Checklistan

| Typ | Testa alltid |
|---|---|
| `string` | `null`, `""`, `"   "` (bara mellanslag), konstig text |
| array eller lista | `null`, tom lista, för kort lista, index `-1` |
| tal | `0`, negativt, väldigt stort, exakt på en gräns |
| text som ska bli tal | bokstäver, decimaler, tom text, för stort tal |

## Gränsvärden: där regeln slår på

Har metoden en regel som "minst 2 tecken" eller "över 40 timmar är övertid" ska du testa **på varje sida om gränsen**:

| Regel | Testa |
|---|---|
| minst 2 tecken | `"X"` (1 tecken) och `"Bo"` (2 tecken) |
| över 40 timmar är övertid | `40` och `41` |
| ålder 0–17 | `-1`, `0`, `17` och `18` |

Ett test mitt i intervallet, som `35` eller `38` timmar, fångar ingenting som `0` och `40` inte redan fångar. Felen bor vid gränsen.

## Vakter (guard clauses)

En **vakt** är en `if` allra först i metoden som stoppar dåliga värden innan de gör skada. Här en metod som avgör om ett barnnamn är giltigt, och testerna för den:

```csharp
public static bool IsValidChildName(string? name)
{
    if (string.IsNullOrWhiteSpace(name))
        return false;

    return name.Trim().Length >= 2;
}
```

```csharp
[Theory]
[InlineData(null, false)]
[InlineData("", false)]
[InlineData("   ", false)]
[InlineData("X", false)]
[InlineData("Bo", true)]
public void IsValidChildName_around_the_rule(string? name, bool expected)
{
    Assert.Equal(expected, ChildNames.IsValidChildName(name));
}
```

Tre saker att lägga märke till:

- `string?` säger ärligt att `null` kan komma in.
- `string.IsNullOrWhiteSpace` fångar `null`, `""` och `"   "` på en gång. `string.IsNullOrEmpty` fångar inte mellanslag.
- Vakten kommer **före** `.Trim()`. Annars kraschar det på `null`.

Fem testfall, en bit kod, och varje rad i `[InlineData]` motsvarar en rad i checklistan.

## Tre sätt att svara på dåliga värden

| Sätt | När | Exempel |
|---|---|---|
| **Kasta ett tydligt fel** | Anroparen har gjort fel och ska få veta det | `ArgumentOutOfRangeException` när antalet renar är `0` |
| **Returnera ett "nej"** | Dåliga värden är en förväntad sak | `false` från `IsValidChildName` |
| **Returnera `null` eller `int?`** | Texten kanske inte går att göra om till ett tal | `null` när texten inte är en ålder |

Det är du som bestämmer vilket, och testet skriver ner beslutet. Att kasta ett eget fel *är* att hantera felet: du säger vad som är fel, i stället för att låta koden krascha djupare ner. Mer om undantag finns i [kapitlet om exceptions](../exceptions/index.md).

## Testa att det blir ett fel

```csharp
public static int CookiesPerReindeer(int cookies, int reindeer)
{
    if (reindeer < 1)
        throw new ArgumentOutOfRangeException(nameof(reindeer), reindeer, "Det måste finnas minst en ren.");

    return cookies / reindeer;
}
```

```csharp
[Fact]
public void Zero_reindeer_is_refused()
{
    int cookies = 10;
    int reindeer = 0;

    Assert.Throws<ArgumentOutOfRangeException>(
        () => CookieJar.CookiesPerReindeer(cookies, reindeer));
}
```

`Assert.Throws<T>` är grönt bara om **precis den sortens fel** kastas. Får du `DivideByZeroException` i stället är testet rött, och det är exakt tipset du behövde: vakten saknas.

Här blandas Act och Assert i samma rad. Det är det enda tillfället där det är rimligt, eftersom anropet måste ske inne i lambdan för att felet ska kunna fångas.

## Fem fällor värda att känna igen

1. **`null` som ingen tänkt på.** `name.Length` kraschar. Vakten löser det.
2. **Heltalsdivision.** `10 / 3` ger `3`, resten försvinner tyst. Resten får du med `%`.
3. **Index utanför.** `bag[2]` i en säck med två presenter, eller `bag[-1]`.
4. **Text som inte är ett tal.** `int.Parse("sju")` kraschar. `int.TryParse` kraschar aldrig.
5. **Siffror som är rätt men orimliga.** `-5` år eller `-3` renar. Koden räknar glatt, men verkligheten håller inte med.

Fälla 4 i ett test:

```csharp
public static int? TryParseAge(string? text)
{
    if (!int.TryParse(text, out int age) || age < 0)
        return null;

    return age;
}
```

```csharp
[Theory]
[InlineData("sju", null)]
[InlineData("", null)]
[InlineData("-5", null)]
[InlineData("7", 7)]
public void TryParseAge_never_crashes(string text, int? expected)
{
    Assert.Equal(expected, CookieJar.TryParseAge(text));
}
```

## Ett exempel från början till slut

Så ser det ut när du jagar fällor i en liten metod:

```csharp
public static string FirstLetterOfWish(string wish)
{
    return wish[0].ToString().ToUpper();
}
```

1. **Vad kan gå fel?** `null` ger `NullReferenceException`. `""` ger `IndexOutOfRangeException`.
2. **Rött test:** skicka in `null` och `""` och förvänta dig `""`. Det blir rött.
3. **Patch:**

   ```csharp
   public static string FirstLetterOfWish(string? wish)
   {
       if (string.IsNullOrWhiteSpace(wish))
           return "";

       return wish.Trim()[0].ToString().ToUpper();
   }
   ```

4. **Grönt.** Kör alla tester, så att du ser att inget annat gick sönder.

```csharp
[Theory]
[InlineData(null, "")]
[InlineData("", "")]
[InlineData("  cykel", "C")]
public void FirstLetterOfWish_survives_bad_input(string? wish, string expected)
{
    Assert.Equal(expected, ChildNames.FirstLetterOfWish(wish));
}
```

## Prova själv

1. 🟢 Skriv en metod `IsAdult(int age)` och en `[Theory]` som testar `-1`, `0`, `17` och `18`.
2. 🟡 Skriv en metod som tar en lista presenter och returnerar den första. Vad ska hända med en tom lista? Bestäm, och skriv testet som visar beslutet.

## Vidare

- [Enhetstester från grunden](unit-tests.md): grunden för varje test på den här sidan.
- [TDD i praktiken](tdd-in-practice.md): hur du gör gränsvärden till en del av rytmen.
