---
title: Testa din kod
description: "Kod som aldrig testas är kod du hoppas fungerar. Kod som testas är kod du vet fungerar."
parent: C# bok
nav_order: 115
has_children: true
---

# Testa din kod

Kod som aldrig testas är kod du hoppas fungerar. Kod som testas är kod du vet fungerar.

Det här avsnittet handlar om **enhetstester**, **TDD** (testdriven utveckling), **testdubbletter** och **kodgranskning**. Ingen av dem garanterar felfri kod. Tillsammans minskar de risken för att problem hittas av användaren snarare än av dig.

## Vad du hittar här

- [TDD](tdd.md) — skriv testet först, implementera sedan. En metod för att tänka igenom vad koden ska göra innan du skriver den.
- [Röd Grön Blå](red-green-blue.md), [Budgetexempel](budget-example.md), [Fler exempel](more-examples.md) och [Stringhelper](string-helper.md): TDD i flera exempel.
- [Enhetstester från grunden](unit-tests.md): ditt första xUnit-test, Arrange–Act–Assert, `[Fact]` och `[Theory]`.
- [Vad kan gå fel?](edge-cases.md): checklistan för `null`, tomma värden, gränser och dåliga indata.
- [TDD i praktiken](tdd-in-practice.md): testlista, fake it och buggen först.
- [Bra tester och testtäckning](test-quality.md): varför 100 procent täckning inte bevisar något, och hur mutationer hittar hålen.
- [Testdubbletter](test-doubles.md): dummy, stub, fake, spy och mock.
- [Mocka med NSubstitute](mocking.md): interface, konstruktorinjektion och låtsasobjekt.
- [Dolda beroenden: tid och slump](hidden-dependencies.md): klockan och tärningen som går att styra.
- [Testa kod som pratar med internet](testing-http-clients.md): API-anrop utan nätverk.
- [Karaktärstester](characterization-tests.md): skyddsnät runt kod som saknar tester.
- [Testramverk och mock-bibliotek](test-frameworks.md): xUnit, NUnit, MSTest, NSubstitute och Moq.
- [Kodgranskning](code-review.md) — hur du förbereder och genomför en pull request-granskning på ett sätt som faktiskt hittar problem.
- [Integrationstester](integration-tests.md) — testa att riktiga delar fungerar ihop, och [mot en databas med SQLite i minnet](testing-with-sqlite.md).
- [Testpyramiden](test-pyramid.md) — hur många av vilken sorts test?
- [Testtäckning](code-coverage.md) och [flaky tests](flaky-tests.md) — vad siffran säger, och varför tester blinkar.
- [Tester i CI](tests-in-ci.md) — roboten som kör testerna åt dig.

"Det fungerar på min dator" är inget test. Men det är en fin början på en diskussion.
