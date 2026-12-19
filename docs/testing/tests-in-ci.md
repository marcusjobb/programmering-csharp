---
title: Tester i CI
description: "Låt en robot köra testerna vid varje push, så att det inte spelar någon roll om du är trött, glömsk eller har bråttom."
parent: Testa din kod
nav_order: 160
---

# Tester i CI

Fredag, 23:58. Nisse Knut har jobbat hela veckan på släde-programmet och är trött. "Bara en liten ändring till i lastningskoden", tänker han, och trycker push. Han testar inte. Det är ju bara en rad.

Måndag, 07:30. Tomten står vid släden. Den startar inte.

"Det funkade på min dator!" säger Knut.

"Din dator står inte i Lappland, Knut", säger Tomten.

Knut gjorde inget ont. Det fanns tester som hade sagt stopp, men ingen körde dem. Hur får du det att inte spela någon roll om Knut är trött? Du låter en robot köra testerna, varje gång. Roboten heter **CI**.

## När du läst detta ska du kunna

- förklara vad CI och CD betyder
- avgöra vilka tester som hör hemma i pipelinen och vilka som inte gör det
- lägga till täckningsmätning i en workflow

## TL;DR

- **CI** (Continuous Integration) bygger och testar koden varje gång någon pushar.
- Roboten kör på en ny, ren maskin varje gång, så "det funkade på min dator" slutar vara en ursäkt.
- Roboten ska vara snabb och pålitlig: unit tests och integrationstester med SQLite i minnet, inga tester som ringer externa tjänster, inga flaky tests.
- Hur du skriver workflow-filen steg för steg: se [GitHub Actions i Git-boken](https://marcusjobb.github.io/git-bok/actions/csharp-ci/).

---

## CI och CD

| Förkortning | Namn | Vad den gör |
|---|---|---|
| **CI** | Continuous Integration | Bygger och testar koden **varje gång** någon laddar upp ändringar |
| **CD** | Continuous Delivery | Förbereder något färdigt att skicka ut, men en människa trycker på knappen |
| **CD** | Continuous Deployment | Skickar ut det helt automatiskt när alla tester är gröna |

Ja, CD kan betyda två saker. Det bråkar folk om. Den här sidan handlar om CI: att roboten bygger och kör testerna. Allt roboten gör, från att hämta koden till att rapportera resultatet, kallas en **pipeline**.

## En workflow som kör testerna

Filen ligger i ditt repo som `.github/workflows/test.yml`:

```yaml
name: Tester

on:
  push:
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    permissions:
      contents: read

    steps:
      - name: Hämta koden
        uses: actions/checkout@v4

      - name: Installera .NET
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '10.0.x'

      - name: Återställ paket
        run: dotnet restore

      - name: Bygg
        run: dotnet build --no-restore

      - name: Kör testerna
        run: dotnet test --no-build --verbosity normal
```

`permissions: contents: read` betyder att roboten bara får *läsa* koden. Det är en bra vana: ge roboten så lite makt som möjligt. Versionsnumren på `actions/...` ändras över tid, så kolla vilka som gäller på GitHub Marketplace när du skriver din egen fil. (Själva YAML-filen är ej körd här, bara kommandona `dotnet restore`, `build` och `test`.)

Resten av förklaringen, rad för rad, står i [GitHub Actions i Git-boken](https://marcusjobb.github.io/git-bok/actions/csharp-ci/).

## Vad ska roboten köra?

| Ska med | Ska inte med |
|---|---|
| Unit tests (snabba) | Tester som ringer en riktig AI eller ett riktigt API |
| [Integrationstester](integration-tests.md) med [SQLite i minnet](testing-with-sqlite.md) | Tester som bara fungerar på en enda dator |
| Bygget | Tester som beror på klockan eller slumpen ([flaky tests](flaky-tests.md)) |

Roboten ska vara snabb och pålitlig. Tar den tio minuter slutar folk vänta på den. Och ett flaky test förstör förtroendet för hela pipelinen: när alla vet att "den där är röd ibland" slutar någon titta på den röda bocken den dag den är röd på riktigt.

## Mät täckning i pipelinen

Samma kommando som du kör lokalt, plus att du sparar resultatet som en artefakt (en fil roboten lämnar efter sig):

```yaml
      - name: Kör testerna med täckning
        run: dotnet test --no-build --collect:"XPlat Code Coverage" --results-directory ./TestResults

      - name: Spara täckningsfilerna
        uses: actions/upload-artifact@v4
        with:
          name: coverage
          path: TestResults/**/coverage.cobertura.xml
```

Läs mer om vad siffrorna betyder (och inte betyder) i [Testtäckning](code-coverage.md).

## Hemligheter hör inte hemma i testerna

En nyckel till en AI-tjänst får aldrig stå i `test.yml`, i koden eller i något annat som pushas. Och tack vare att dina tester använder en låtsasdel i stället för den riktiga tjänsten behöver de ingen nyckel alls: de går att köra överallt.

Behöver roboten ändå en hemlighet till något annat finns **GitHub Secrets**. Du lägger in värdet i repots inställningar och använder det i filen som `${{ secrets.NAMN }}`, utan att själva värdet syns.

## En röd bock är din vän

Rött på fredagskvällen är billigt: du lagar det direkt. Rött på måndag morgon vid släden är dyrt. Och en regel till: **rött fixas först**, före nya funktioner. En pipeline som alltid är röd är lika dålig som ingen pipeline alls.

Grönt är ett löfte, inte en garanti. Det betyder "inget av det vi bestämt oss för att kolla har gått sönder", inte "inga buggar finns".

## Proffsens tips

Lägg upp roboten på dag ett i ett projekt, inte på dag trettio. Det tar tio minuter första dagen. Att lägga till den i ett stort projekt som aldrig körts tar en vecka, för då är allt rött.

Det är som att smaka på kladdkaksmeten *medan* du bakar, inte när gästerna redan tagit andra tuggan.

## Övningar

1. 🟢 Lägg `test.yml` i ett eget repo, pusha och titta på resultatet under fliken Actions.
2. 🟢 Ändra ett test så att det failar, pusha, och läs loggen. Vilket steg blev rött?
3. 🟡 Lägg till steget som sparar täckningsfilen och ladda ner artefakten från körningen.
