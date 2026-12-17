---
title: Testtäckning
description: "Hur mycket av koden körs när testerna går? Mät med coverlet, läs rapporten, och lär dig varför 100 % inte betyder att koden är rätt."
parent: Testa din kod
nav_order: 140
---

# Testtäckning (code coverage)

"Hur mycket av min kod har jag egentligen testat?" Det svarar **testtäckning** på. Men siffran är lättare att missförstå än att läsa, så vi börjar med att mäta och slutar med att försöka lura den.

## När du läst detta ska du kunna

- mäta täckning med `dotnet test` och coverlet
- läsa en rapport och skilja line coverage från branch coverage
- förklara varför ett test utan `Assert` ger hög täckning men inget skydd

## TL;DR

- Täckning = hur stor del av koden som **kördes** under testerna. Inte hur mycket som **kontrollerades**.
- `dotnet test --collect:"XPlat Code Coverage"` ger en `coverage.cobertura.xml`.
- Använd täckning som en ficklampa: den visar var det är mörkt. Den är inget betyg.

---

## Paketen

Täckningen mäts av **coverlet**. Paketen ligger i **testprojektet**, aldrig i projektet du testar:

| Paket | Vad det gör |
|-------|-------------|
| `Microsoft.NET.Test.Sdk` | Gör att `dotnet test` och din IDE hittar testerna |
| `xunit` | Testramverket med `[Fact]` och `[Theory]` |
| `xunit.runner.visualstudio` | Adaptern som låter IDE:n och `dotnet test` köra xUnit |
| `coverlet.collector` | Mäter vilka rader och grenar som körs |

Skapar du projektet med `dotnet new xunit` får du alla fyra redan. Behöver du lägga till dem, stå i **testprojektets** mapp så att de hamnar rätt:

```bash
cd Workshop.Tests
dotnet add package coverlet.collector
```

Hamnar testpaketen även i projektet du testar kan du få felet `Ambiguous reference: Xunit.FactAttribute`: testprojektet refererar din kod, paketen följer med, och då finns `FactAttribute` två gånger. Öppna `.csproj` för projektet som *inte* är ett testprojekt och ta bort testpaketen därifrån.

## Mät

Stå där din solution ligger:

```bash
dotnet test --collect:"XPlat Code Coverage" --results-directory ./TestResults
```

Testerna körs som vanligt, och en fil `coverage.cobertura.xml` hamnar under `TestResults/<långt-id>/`. Överst i filen står summan, till exempel `line-rate="0.9333"` för 93 %.

Vill du ha en rapport du kan läsa i webbläsaren: installera **ReportGenerator** en gång och kör det mot filen.

```bash
dotnet tool install -g dotnet-reportgenerator-globaltool
reportgenerator -reports:"TestResults/**/coverage.cobertura.xml" -targetdir:coveragereport
```

Öppna `coveragereport/index.html`. Lägg `TestResults/` och `coveragereport/` i `.gitignore`.

## Läs rapporten

| Siffra | Betyder |
|--------|---------|
| **Line coverage** | Hur många rader som kördes minst en gång |
| **Branch coverage** | Hur många vägar genom `if`, `?:` och `switch` som kördes |

Under siffrorna finns en tabell med en rad per klass. Klicka på en klass och du ser koden: grön rad kördes, röd rad kördes aldrig. Börja med de röda. Det är ställen där ingen test skulle märka om du gjorde fel.

## Branch coverage säger mer

En klass som sätter etikett efter ålder:

```csharp
public class AgeLabel
{
    public string For(int age) => age >= 18 ? "vuxen" : "barn";
}
```

Och ett enda test:

```csharp
[Fact]
public void For_18_ReturnsAdult()
{
    var sut = new AgeLabel();

    Assert.Equal("vuxen", sut.For(18));
}
```

Mätningen ger `line-rate="1"` men `branch-rate="0.5"`. Raden kördes, men bara en av de två vägarna (`"barn"` aldrig). Line coverage ser grön ut, branch coverage avslöjar luckan.

## Siffran kan ljuga

100 % täckning betyder att alla rader har körts. Det betyder inte att något har kontrollerats. Verktyget räknar bara vilka rader som kördes. Det tittar aldrig på om testet har en `Assert`.

Kolla den här klassen:

```csharp
public class AgeCheck
{
    public bool IsAdult(int age) => age >= 18;
}
```

Och det här testet:

```csharp
[Fact]
public void IsAdult_runs_but_checks_nothing()
{
    var sut = new AgeCheck();

    sut.IsAdult(18);   // ingen Assert
}
```

Det blir grönt, och `AgeCheck` får `line-rate="1"`, trots att testet aldrig frågar vad metoden svarade. Skulle metoden returnera fel värde märker ingen det.

Så här fångar du felet på riktigt: testa gränsvärdena.

```csharp
[Theory]
[InlineData(17, false)]  // strax under gränsen
[InlineData(18, true)]   // exakt på gränsen
[InlineData(19, true)]   // strax över gränsen
public void IsAdult_edge_cases(int age, bool expected)
{
    var sut = new AgeCheck();

    var actual = sut.IsAdult(age);

    Assert.Equal(expected, actual);
}
```

Ändra nu `>=` till `>` i `IsAdult`. Täckningen ändras inte alls (fortfarande `line-rate="1"`), men raden `(18, true)` blir röd i testlistan. Det är gränsvärdet som fångar felet, inte täckningen.

| Täckningen är... | ...betyder |
|---|---|
| **Låg** (till exempel 20 %) | Stora delar av koden har aldrig körts i ett test. En bra varningslampa. |
| **Hög** (till exempel 95 %) | Mycket har körts. Det betyder inte att det är rätt. |
| **100 %** | Alla rader har körts. Gränsvärdena kan fortfarande vara fel. |

## Proffsens tips

Sätt inte "minst 80 % täckning" som mål för teamet utan eftertanke. Då skrivs test utan `Assert` för att komma över strecket, och siffran slutar betyda något. Använd täckningen till att hitta det du glömt, och granska *testerna* i code review: kollar de något?

Liknelsen: täckningen är en ficklampa i ett mörkt förråd. Den visar vilka hyllor du aldrig tittat på, men den säger inget om att sakerna du ser är fina.

## Nästa steg

- Kör täckningen automatiskt i [tester i CI](tests-in-ci.md).
- Ett test som blinkar rött och grönt förstör förtroendet för alla andra: [flaky tests](flaky-tests.md).

## Övningar

1. 🟢 Mät täckningen i ett eget testprojekt. Vilken klass har lägst `line-rate`?
2. 🟢 Skriv ett test för `AgeLabel` som täcker den andra vägen och mät igen. Vad blir `branch-rate`?
3. 🟡 Ändra `>=` till `>` i `IsAdult` och kör bara testet utan `Assert`. Blir det grönt? Vad lär det dig om vad täckning mäter?
