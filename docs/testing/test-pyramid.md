---
title: Testpyramiden
description: "Många snabba unit tests, några integrationstester och få end-to-end-tester. Varför formen ser ut så, och vad som händer när den välter."
parent: Testa din kod
nav_order: 130
---

# Testpyramiden

Om integrationstester hittar sådant som unit tests missar, varför skriver du inte bara integrationstester? Svaret är **kostnad**. De är långsammare, svårare att ställa in och svårare att felsöka: går ett stort test rött vet du bara att *något* i kedjan är fel, inte *vad*.

## När du läst detta ska du kunna

- rita testpyramiden och förklara varför botten är bredast
- avgöra på vilken nivå ett nytt test hör hemma
- känna igen glasstruten och förklara varför den är dyr

## TL;DR

- Många **unit tests** (snabba, billiga, pekar rakt på felet), några **integrationstester** (sömmarna), få **E2E-tester** (hela systemet som en användare).
- När något går sönder: skriv testet så långt ner i pyramiden som möjligt.
- Omvänd pyramid, "glasstruten", är dyr, långsam och blinkar rött av slumpen.

---

## Pyramiden

```
        /\
       /E2E\          få: hela systemet, som en användare
      /------\
     /Integra-\       några: flera delar ihop
    /  tion    \
   /------------\
  /  Unit tests  \    många: små, snabba, billiga
 /________________\
```

Idén brukar tillskrivas Mike Cohn. Nivåerna:

- **Längst ner, många: unit tests.** Snabba, billiga och de pekar rakt på felet. Se [TDD](tdd.md) för hur du skriver dem.
- **I mitten, några: [integrationstester](integration-tests.md).** De kollar sömmarna: kod mot databas, klass mot klass.
- **Överst, få: E2E** (end-to-end, "från ände till ände"). Hela programmet körs som en användare skulle göra det. De är långsamma och sköra, så du har få.

## Var hör testet hemma? Ett exempel

Tomtens släde stod kvar på marken trots gröna unit tests. Där hittades felet på mittnivån, i ett [integrationstest](integration-tests.md) som satte ihop vågen och släden. Men efter lagningen räcker ett litet unit test på gränsvärdet för att *hålla* felet borta:

```csharp
public class SleighLoaderTests
{
    [Fact]
    public void CanLift_ExactlyAtTheLimit_ReturnsTrue()
    {
        var loader = new SleighLoader();

        Assert.True(loader.CanLift([SleighLoader.MaxWeightInGrams]));
    }

    [Fact]
    public void CanLift_OneGramOverTheLimit_ReturnsFalse()
    {
        var loader = new SleighLoader();

        Assert.False(loader.CanLift([SleighLoader.MaxWeightInGrams + 1]));
    }
}
```

Det är tumregeln i praktiken: *upptäck felet högt upp om du måste, men lås fast det så långt ner du kan.* Ett unit test tar millisekunder och säger exakt vilken metod som svek.

## Glasstruten

Den omvända pyramiden kallas ibland **glasstruten**: många E2E-tester och få unit tests. Den ser tilltalande ut ("vi testar ju allt!") men:

- den är långsam, så ingen kör den ofta
- den är dyr att underhålla, för en liten ändring i gränssnittet välter många tester
- den blir lätt [flaky](flaky-tests.md), eftersom många rörliga delar (nätverk, tid, webbläsare) är med varje gång
- när den går rött vet du inte var felet sitter

## Proffsens tips

Pyramiden är en tumregel, inget lagrum. Har du nästan ingen egen logik, bara en tunn koppling mellan ett API och en databas, kan det vara rätt att ha fler integrationstester än unit tests. Fråga dig i stället: *var kostar felet mest, och var fångar jag det billigast?*

Liknelsen: pyramiden är kladdkakan. Du smakar på smeten flera gånger (unit tests), tar en provbit när den kommit ut (integration) och bjuder gästerna på hela kakan bara en gång (E2E).

## Nästa steg

- [Testtäckning](code-coverage.md) visar var i pyramiden det är mörkt.
- [Tester i CI](tests-in-ci.md): vilka nivåer ska roboten köra vid varje push?

## Övningar

1. 🟢 Du har följande tre tester. Placera dem i pyramiden: (a) `IsAdult(17)` returnerar `false`, (b) ett brev sparas i en SQLite-databas i minnet, (c) en webbläsare loggar in och lägger en vara i kundvagnen.

   <details>
   <summary>Lösningsförslag</summary>

   (a) unit, (b) integration, (c) E2E.

   </details>
2. 🟢 Räkna dina egna tester i ett projekt och sortera dem i tre högar. Ser det ut som en pyramid, en rektangel eller en glasstrut?
3. 🟡 Ett integrationstest går rött och du vet bara att "något i kedjan" är fel. Vilket unit test hade kunnat sitta närmare felet, och skulle du skriva det?
