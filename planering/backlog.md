# Backlog: C#-boken, Java-boken (och sen Python-boken) med samma struktur

Underlag: `normalisering.md` (id-nummer som "n17" hänvisar dit). Strukturkarta tagen 2026-10-15 från `programmering-csharp/docs` och `programmering-java/docs`.

## Arbetsregler

1. **En punkt i taget, i ordning.** Nästa punkt påbörjas först när den förra är klar, incheckad och bockad här.
2. **Ordningen före innehållet.** Först ska kapitel och sidor ligga i samma ordning i båda böckerna (fas 1). Innehåll kommer sist (fas 3 och framåt).
   **Målet är att böckerna är lika bra**, inte bara lika långa: ett bra exempel, en bra övning eller en bra förklaring i den ena ska finnas i den andra, åt båda håll (fas 3B).
3. **Ingen import mellan böckerna än.** Fas 1 flyttar, döper om och numrerar om sidor som redan finns. Inga texter kopieras från den ena boken till den andra.
4. **Klart betyder** för varje punkt: `npm run check:links` och bygget går igenom i båda repona, och en commit per bok med en tydlig beskrivning. Bocka sedan punkten här.
5. **Varje flytt eller namnbyte ändrar en URL.** Notera det i commit-meddelandet, och lägg en redirect i `redirects.json` (D3 beslutat: ja). Båda böckerna har nu en `site/redirects.json`.
6. **Engelska namn (beslutat 2026-10-20).** Mappar, filer och bilder heter alltid på engelska, kebab-case, t.ex. `variables/arrays.md`. Menyn visar svenska titlar via frontmatter. Det ersätter den tidigare svenska sluggregeln.
7. **En commit per stor ändring** (omdöpning, flytt, ny struktur), med alla berörda filer i samma commit (även config, layout och redirects).
8. **Python-boken senare:** masterindexet (F1-00) får en Pythonkolumn från början, så att Python bara ansluter till en färdig struktur.

## Beslut som behövs (Marcus)

Rekommendationen är redan inräknad i punkterna nedan, men de är inte bekräftade. Punkter som beror på ett obekräftat beslut är märkta 🔶. D1–D3 är beslutade 2026-10-15. Namnspråket (engelska sluggar) beslutades 2026-10-20 och gäller över D1 och D3 nedan.

| Id | Fråga | Rekommendation |
|---|---|---|
| D1 | ✅ **Beslutat: ja, mapparna döps likadant om möjligt.** Samma mappnamn (slug) i alla böcker, även för språkspecifika kapitel (`entityframework`, `aspnetcore`) | Neutrala namn: `orm` och `web`. Titeln får vara språkspecifik ("Entity Framework" / "JPA och Spring Data"). En Java-mapp som heter `entityframework` är fel redan idag |
| D2 | ✅ **Beslutat: nej, inga stubbar.** Saknade sidor finns bara i masterindexet | Bara i masterindexet, tills sidan faktiskt är skriven. Stubbar gör boken sämre för läsaren (jämför Choiceformat på två rader). Sidomenyn blir ändå likadan när fas 3 är klar |
| D3 | ✅ **Beslutat: ja.** Redirects när URL:er byter namn (Java: `java`→`basics`, `loop`→`loops` m.fl.; C#: `variabler`→`variables`, `loopar`→`loops` m.fl.) | Ja, om boken redan har läsare. Astro stöder `redirects` i `astro.config.mjs` |
| D4 | Samma sidtitel och mappnamn på alla gemensamma sidor, med språkspecifik skillnad i beskrivningen? | Ja. Det är det som gör att man kan länka direkt mellan böckerna |
| D5 | Ramverkskapitlen (GUI, ASP.NET/Spring, ORM) i fas 4: nu eller senare? | Senare. De är stora och ska inte hålla upp språkets kärna |
| D6 | n73 (Struct i Java), n20 (Choiceformat), n123 (fler verkliga data) | Ändrad rekommendation efter att sidorna lästs: n73 behåll och bestäm i fas 2 (egen sida eller ihopslagen med n106), n20 ta bort (platshållare på en rad), n123 parkera. Väntar på bekräftelse |
| D7 | Hur porteras en sida eller ett exempel i fas 3 (först när fas 1–2 är klara)? | Skriv varje sida för språket med den andra bokens sida som mall, inte som kopia. Beslutas först när vi kommer dit |

---

## Fas 0: Förberedelser (ingen strukturändring)

- [x] **F0-01** Dubblettitlar i C#. *Klar 2026-10-15, ej incheckad.* Sidomenyn kopplar barn via titel, så bara titlar som har barn gav fel träd. Ändrat: `verktyg/installation/Gitinstallation.md` → "Installera Git", `gui/windows-forms/events.md` → "Events i Windows Forms", `aspnetcore/blazor/events.md` → "Events i Blazor". Verifierat: `check:links` 0 trasiga, bygge 350 sidor, Bankkonto-exemplet och Git-barnen ligger nu bara under rätt sida. **ER-diagram-dubbletten rörs inte här**: ingen av sidorna har barn, så det är ingen menybugg, och den löses i F2-16. Exempel, Testa dig själv och Datatyper är bladsidor och harmlösa. *(Källa 3 i "Saker jag hittade" var alltså överdriven.)*
- [x] **F0-02** Java: `aualityassurance` → `testa-din-kod`. *Klar 2026-10-15, incheckad i programmering-java.* Inga andra sidor länkade dit. Gamla sex URL:er redirectar. Redirects ligger i `programmering-java/site/redirects.json` (läses av `astro.config.mjs`) och **ska fyllas på vid varje namnbyte i fas 1** (nyckel = gammal sökväg utan base, värde = ny fullständig sökväg med base). Verifierat: `check:links` 0 trasiga, bygge 143 sidor, redirect-HTML finns på de gamla adresserna.
- [x] **F0-03** Jämför sidomenyerna. *Klar 2026-10-15, ingen ändring behövdes.* `Sidebar.astro`, `SubpageTree.astro` och `[...slug].astro` är identiska i logiken (bara rotnamnet "C# bok" mot "Java" och kommentarer skiljer). Båda sorterar på `nav_order` (99 om den saknas) och kopplar via `parent`-titel. Två följder för fas 1:
  - **Unika `nav_order` bland syskon.** Vid lika nummer styr filsystemets ordning, så masterindexet ger varje syskon ett eget nummer (steg om 10).
  - **Sluggregel (gäller från F1-00; språket ändrat 2026-10-20, se regel 6).** Mapp- och filnamn är engelska, `kebab-case`, gemener, ASCII, utan blanksteg och understreck. 32 C#-filer bryter mot det idag (`Binar.md`, `CSV.md`, `Foreach.md`, `stränghantering.md`, `arrayCopy.md`, hela `ordlista/` m.fl.) och en i Java (`java/Java.md`). **Gjort i F0-04 och F0-05** (alla filer, inte bara dessa). Se till att C# också får en `redirects.json` (görs första gången en C#-sida byter URL).

- [x] **F0-04** C#: alla mappar, filer och bilder till engelska namn. *Klar 2026-10-20, commit a66634d.* 306 sidor och 54 bilder fick nya namn, 464 länkar skrevs om, 306 redirects i `site/redirects.json` (läses av `astro.config.mjs`). D1 tillämpad: `entityframework`→`orm`, `aspnetcore`→`web`, `gui/windows-forms`→`gui/desktop`. Inga sidor flyttades mellan kapitel. `check:links` 0 trasiga, bygget 351 sidor.
- [x] **F0-05** Java: samma omdöpning med C#-bokens kapitelnamn. *Klar 2026-10-21, commit 5121f00.* 172 filer bytte sökväg (inklusive bilderna), 98 länkar skrevs om, 120 redirects (de sex från F0-02 pekar nu på `testing/`). `java/`→`basics/`, `loop/`→`loops/`, `datastructures/`→`data-structures/`. Jekyll-rester i `docs/` (`_config.yml`, `_layouts`, `assets/` m.fl.) är orörda. Bygget 143 sidor.
- [ ] **F0-06** Bilder kopieras inte till publiceringen. `docs/**/*.png` hamnar inte i `site/dist` och `pages.yml` har inget kopieringssteg, så bildlänkar (t.ex. `/sql/images/...png`) pekar troligen på ingenting live. Gäller båda böckerna. **Bekräftat 2026-10-21:** `…/programmering-csharp/sql/bilder/dbdiagram-start.png` och motsvarande i Java ger 404 live (före omdöpningen). Åtgärda: kopieringssteg i bygget eller symlink i `site/public`.

## Fas 1: Struktur och ordning (bara index, ingen import)

*2026-12-17: Marcus godkände masterindexet och rekommendationerna ("bara kör"). Flyttar, namnbyten, nav_order, parent vid kapitelbyte, länkar och redirects gjorda i båda böckerna med skript (0 trasiga länkar, bygge ok). **Sammanslagningar av innehåll är inte gjorda** (else/else-if, double/float, methods, overloading, ER-diagram, microservices): de hör till fas 2. Titlar är inte ändrade (språkspecifika titlar behålls). Slutkontroll: `planering/check-structure.py` (körs från vilken mapp som helst, böckerna ligger bredvid varandra). Utfall 2026-12-17: C# 7 och Java 6 avvikelser, alla väntade: 6 sammanslagningar som hör till fas 2 (er-diagram, methods, overloading; double/float, else, microservices) och sidor som aldrig fanns i indexet (`exception-filter`, `static`, mysql-sidorna, `choice-format`) som beslutas i F2-08/F2-09/F2-15. Kapitelnivån (F1-01) var redan lika i båda böckerna; Java-titlarna på `orm` och `web` är nu JPA och Spring Data / Spring Boot. Marcus granskar.*

Målet är att kapitel och sidor ligger i samma ordning, med samma mappnamn, filnamn och titlar, i båda böckerna. En punkt per kapitel, i bokens ordning. **Namnbytet till engelska är redan gjort (F0-04, F0-05).** Det som återstår i fas 1 är att flytta sidor mellan kapitel, ge dem sluggen från `struktur.md` (som nu är engelsk) och sätta `nav_order`. Varje flytt behöver en redirect i `redirects.json`.

- [x] **F1-00** **Masterindexet. UTKAST KLART 2026-10-15, väntar på Marcus godkännande.** *Uppdaterad 2026-10-21 till engelska sluggar och omräknade ✔/↪ efter F0-04 och F0-05.* Se `struktur.md` (alla 350 + 143 sidor placerade, 0 oplacerade; avsnittet *Beslut kvar* listar 10 saker att titta på). F1-01 och framåt startar först när indexet är godkänt. Skapa `planering/struktur.md`: en tabell per kapitel med alla sidor i beslutad ordning, med kolumnerna *Sidtitel, Slug, C#, Java, Python, Språkspecifik, Paritet* (finns / saknas / stub / "–"). *Paritet* är tom i fas 1 och fylls i vid F3B-00. Ta här beslut om vilket kapitel varje sida hör hemma i (n72, n74, n75, n94 och Java-sidan `github/`). Alla senare punkter bygger på detta, så Marcus godkänner indexet innan F1-01. 🔶 D4
- [x] **F1-01** Kapitelnivån. Samma `nav_order` för kapitlen i båda böckerna. Mappnamnen är redan lika (F0-04, F0-05). Bokens förstasida (`index.md`) listar kapitlen i samma ordning.

Kapitelordningen (lika i båda böckerna) är, med mappnamn: Grunder `basics` 15, Variabler `variables` 20, If `conditionals` 30, Diagram `diagrams` 40, Loopar `loops` 50, Metoder `methods` 60, Undantagshantering `exceptions` 62, Datastrukturer `data-structures` 70, Algoritmer `algorithms` 75, OOP `oop` 80, Designmönster `design-patterns` 85, Filhantering `file-handling` 90, SQL `sql` 100, ORM `orm` 110, Testa din kod `testing` 115, APIer `api` 120, GUI `gui` 125, Webb `web` 130, Asynkron `async` 140, AI `ai` 150, Verktyg `tools` 970, Övrigt `misc` 980, Ordlista `glossary` 985, Andra e-böcker `other-books` 990, Licens `license` 999.

Per kapitel gäller samma sak: sidorna som redan finns får samma ordning, filnamn och titel enligt masterindexet i båda böckerna. Saknade sidor lämnas som "saknas" i masterindexet, och inga stubbar skapas (D2).

- [x] **F1-02** Grunder (n1–6; Java har bara en sida, `Java.md`, som får bli n3)
- [x] **F1-03** Variabler (n7–31; störst skillnad: Java har en sida per typ, C# har samlingssidor)
- [x] **F1-04** If (n32–36) och Diagram (n37–40). ER-diagrammets hemvist beslutas i F1-00 (n39 mot n131)
- [x] **F1-05** Loopar (n41–47)
- [x] **F1-06** Metoder (n48–56)
- [x] **F1-07** Undantagshantering (n57–59)
- [x] **F1-08** Datastrukturer (n60–76). Här flyttar Records (n72) in och Sökalgoritmer/Grafer (n74, n75) ut till Algoritmer
- [x] **F1-09** Algoritmer (n77–80)
- [x] **F1-10** OOP (n81–107). Det största kapitlet, så dela i två commits: sidor på nivå 1, sedan underkapitlen (Åtkomstmoderator, Polymorfism, Delegater, Events). Static flyttas ut ur Åtkomstmoderator (n94)
- [x] **F1-11** Designmönster (n108–112)
- [x] **F1-12** Filhantering (n113–123)
- [x] **F1-13** SQL (n124–133). Java har `sql/kommandon` redan likt C#. Resten ordnas efter masterindexet, och ER-diagram-dubbletten löses
- [x] **F1-14** ORM (n134–137)
- [x] **F1-15** Testa din kod (n138–141)
- [x] **F1-16** APIer (n142–149)
- [x] **F1-17** GUI (n150)
- [x] **F1-18** Webb: ASP.NET Core / Spring (n151–154)
- [x] **F1-19** Asynkron (n155–158)
- [x] **F1-20** AI (n159–160)
- [x] **F1-21** Verktyg: Installation, Git, GitHub Actions, Webbtjänster, Testa dig själv (n161–164). Javas `github/` flyttas in under Verktyg
- [x] **F1-22** Övrigt (n165–169)
- [x] **F1-23** Ordlista (n170–171) samt rotsidorna Om sidan, Andra e-böcker och Licens
- [x] **F1-24** **Slutkontroll av fas 1.** Ett skript jämför mappar, slugs, titlar och `nav_order` i båda böckerna mot masterindexet och listar alla avvikelser. Skriptet dokumenteras och kan återanvändas för Python-boken

## Fas 2: Städa sidstruktur i varje bok (SLÅ, DELA, FLYTTA)

Fortfarande ingen import. Det här är jobb inom en enda bok, så att sidlistan i båda blir densamma. En punkt per åtgärd.

**Java**
- [ ] **F2-01** Index som bara ska vara navigation: flytta innehållet till egna sidor. `variables/index` (n7), `oop/index` (n82), `filhantering/index` med 468 rader (n113–115) och `aualityassurance/index` (n138). *Dela upp i fyra delpunkter, en per index.*
- [x] **F2-02** Slå ihop Else och Else if till "if / else" (n32) *Klar 2026-12-17 (else + else-if i `if-else.md`).*
- [x] **F2-03** Decimaltal: slå ihop Float, Double, Float Double Decimal till "Decimaltal", "double och float", "BigDecimal" (n12) *Klar 2026-12-17 (`double-float.md`, faktafel rättade, exempel kompilerade).*
- [ ] **F2-04** Dela Loop kontroller i Break/Continue och Namngivna loopar (n46)
- [ ] **F2-05** Dela Arraylists och Listor i `List` och `ArrayList` (n64). Gör Map och HashMap till två tydliga sidor (n65)
- [x] **F2-06** Slå ihop Microservices och Api och Microservices (n146) *Klar 2026-12-17.*
- [ ] **F2-07** Databastyper: en jämförelse som täcker alla fyra (n129; gäller båda böckerna, görs i Java först och speglas i C# i F2-14) 🔶
- [x] **F2-08** Ta bort Choiceformat (n20, platshållare) och bestäm Structs framtid (n73: behåll som egen sida eller slå ihop med "class, record eller enum", n106) 🔶 D6 *Choiceformat borttagen 2026-12-17; Struct flyttad till OOP i fas 1.*
- [x] **F2-09** Flytta Static ur Åtkomstmoderator till egen sida (n94) *Klar 2026-12-17: Java flyttades i fas 1, C#-sidan `access-modifiers/static.md` (med faktafel) borttagen, redirect till `static-classes-and-methods`.*
- [ ] **F2-10** Flytta Delegater till "Funktionella gränssnitt" (n95, bara titel och placering. Texten skrivs om i fas 3)
- [ ] **F2-11** Kör slutkontrollen från F1-24 igen för Java, efter F2-01–F2-10

**C#**
- [ ] **F2-12** Dela Loopar-grunderna i for, while och do-while (n41)
- [ ] **F2-13** Dela Heltal: `long` och `byte/short` ut till egna sidor (n11)
- [ ] **F2-14** Slå ihop eller tydliggör Datatyper och Typer (n8). Spegla databastyper (F2-07)
- [ ] **F2-15** Flytta Records (n72), Sökalgoritmer och Grafer (n74, n75) enligt masterindexet. Static (n94)
- [ ] **F2-16** Slå ihop ER-diagram (n39 och n131) om F1-00 beslutade det
- [ ] **F2-17** Överväg att slå ihop Funktionell programmering och Funktionell kodning (n166)
- [ ] **F2-18** Egen sida för Boolean (n9), `var` (n10) och Evig loop (n45). Egna sidor, men bara strukturen: texten skrivs i fas 3

## Fas 3: Innehåll, så att böckerna blir lika bra

Nu börjar innehållet. **Här tas beslutet om hur portering sker** (D7): hänvisa, skriv nytt eller kopiera och anpassa. Varje sida eller exempel är en egen punkt och skrivs med lärarens ton och kodstandard. Jag skapar punkterna per kapitel när fas 2 är klar, eftersom masterindexet då visar exakt vad som saknas.

### 3A: Saknade sidor

Sidor som bara finns i en bok. Underlaget finns i `normalisering.md` (alla +J och +C#-rader).

Ordning: Grunder → Variabler → If → Loopar → Metoder → Undantag → Datastrukturer → Algoritmer → OOP → Designmönster → Filhantering → SQL → Testa din kod → APIer → Verktyg → Övrigt → Ordlista.

Rader som bara finns i Java och ska skrivas i C#: n9, n10, n45, n122, n139, n140, n148, n163.

### 3B: Paritet på sidor som finns i båda

Sidor som redan finns i båda, men där den ena är bättre. Det gäller åt båda håll, och Java har äldre sidor som ofta är tunnare. Radantal räcker inte som mått (n82: 372 mot 141 rader), så varje sida bedöms mot en kort checklista.

- [ ] **F3B-00** **Paritetsmätning.** Skriv checklistan (mål med sidan, TL;DR, kodexempel som körs, övning med förväntad utdata, "Testa dig själv", vanliga fel, länkar vidare). Gå igenom alla sidor som finns i båda böckerna och fyll i kolumnen *Paritet* i `struktur.md`: **lika**, **C# bättre**, **Java bättre**, eller **olika men bra**. Det här är ett eget arbete, ungefär 100 sidor, och görs kapitelvis. Marcus avgör oklara fall.
- [ ] **F3B-01 och framåt** En punkt per kapitel eller sida där paritet saknas. Börja med de som är störst: klasser och objekt (n82), arv (n87), interfaces (n90), arrays och listor (n61–64), JSON/XML/CSV (n116–119), TDD (n138). Java-sidor som är bättre portas till C# (Edifact n122, FTP n148, Budgetexempel och övningar n140, GitHub Actions n163).

## Fas 4: Ramverksmotsvarigheter (MOTSV) 🔶 D5

GUI (Swing eller JavaFX), Spring Boot, JPA/Hibernate, Flyway, springdoc, Java SDK för AI. Det här är stora, självständiga projekt. Varje ramverk är en egen punkt, och de påbörjas först när fas 3 är klar. *Källa: n134–137, n147, n150–154, n160.*

## Fas 5: Python-boken

- [ ] **F5-01** Skapa Python-bokens repo med samma byggkedja (Astro, plugins, `nion-book.css`).
- [ ] **F5-02** Lägg masterindexet som startpunkt. Samma kapitel, samma slugs. Pythonkolumnen i `struktur.md` fylls i.
- [ ] **F5-03** Avgör vad som saknar motsvarighet i Python (t.ex. struct, delegater, Windows Forms).
- [ ] **F5-04** Samma arbetsordning som Java: struktur först (fas 1), innehåll sist.

## Notes från kurserna (egen fas, tillagd 2026-12-17)

Marcus: "uppdatera C# och Java med alla notes från YRGO- och ITHS-kurserna." Gjort 2026-12-17 av parallella agenter (en slice var), allt kompilerat och körts (C#: .NET 10, Java: JDK 21 + Maven, JUnit 5, Mockito, JaCoCo). Marcus granskar.

- [x] **N-01 Testning**, C# och Java: unit-tests, edge-cases, tdd-in-practice, test-quality, test-doubles, mocking, hidden-dependencies, testing-http-clients, characterization-tests, test-frameworks, integration-tests, testing-with-sqlite, test-pyramid, code-coverage, flaky-tests, tests-in-ci.
- [x] **N-02 SOLID, DI, mönster**, C# och Java: `design-patterns/solid/` (srp, ocp-lsp, isp-dip), unit-of-work, repository-contract-tests, composition-root, di-lifetimes, singleton-trap, factory-shotgun-surgery.
- [x] **N-03 Ren kod**, nytt kapitel `clean-code/` (116) i båda: what-bad-code-costs, code-smells, naming-and-readability, refactoring, reviewing-ai-code, prompting-for-testable-code, agents-md.
- [x] **N-04 Luckor i språket**, C#: dynamic, indexers, tillägg i enum, nullable, dictionary, linq-streams, reflection, json (felrättat). Java: motsvarigheter i enum, types (null), map, functional-programming, json, list.
- [ ] **N-05 Java: länkar som togs bort** (13 st) eftersom målsidorna saknas i Java: `repository-dependency-inversion`, `factory-strategy`, `anti-patterns`, GoF-sidor. Länka in när sidorna finns (fas 3A).
- [ ] **N-06 Java: reflection-sida** saknas helt (nämns bara i plugins.md). Ny sida?
- [ ] **N-07 Medvetet utelämnat ur notes:** IDE-installationsguider (VS, Rider, VS Code) som `<details>`, CI/CD-historik och Taylor Swift-skämt, Kanban/Scrum/Trello/estimering (hör till projektmetodik-bok), EF Core/MongoDB-relationer (egen slice), YRGO:s TDD-artikel (överlappar tdd.md), kurs-1-git (finns i tools/git).
- [ ] **N-08 Att kontrollera** (agenterna markerade "ej kontrollerat"): GitHub Actions-versioner (`checkout@v4`, `setup-java`), Knight Capital och Mata v. Avianca (från Marcus anteckningar), Codex/OpenCode läser AGENTS.md, Spring/Guice/CDI-livstider i Java-sidorna, Deep Nesting/guard clauses saknas i anti-patterns.
- [ ] **N-09 Java-testing: nav_order** för befintliga TDD-exempelsidor ändrad till 12/14/16/18 för att inte krocka.

## Fas 3 (2026-12-17/18): status

- [x] **F3A Saknade sidor** åt båda håll: 330+ gemensamma sidor. Kvar som bara-C#: ramverkskapitlen `gui/`, `web/`, `orm/` (fas 4) och språkspecifika sidor utan Java-motsvarighet (dynamic, indexers, required, partial-class, file-scoped-types, span-memory, type-aliases, generic-math, inline-arrays, allows-ref-struct, console-sound, exception-filter, extension-properties/indexers, ref), samt `api/scalar`, `swagger`, `mvc-and-api`, `api/test-yourself` (ramverk). Bara-Java: `files-nio` skrevs aldrig; `testing/budget-example`, `more-examples`, `red-green-blue`, `string-helper` finns nu i båda.
- [x] **F2 sammanslagningar klara:** methods (about-methods, overloading), ER-diagram (`sql/erd.md` borttagen, redirect), else/else-if, double/float, microservices, Choiceformat, static, `loops/for` utan dubbletter.
- [x] **F3B Paritet** (ta det bästa åt båda håll), slutrunda 2026-12-18: alla kapitel genomgångna (OOP, algoritmer, SQL, övrigt, async, filhantering klara). Tidigare noterat: kända fel i källorna rättade (linq-streams, sorting-algorithms, graphs, date-and-time, random, guid, Edifact i Java, GitHub Actions-exempel, C#:s AI-sidor m.fl.). Kvar att skriva om: Javas `access-modifiers/*`, `events/index`, `polymorphism/*` har gammal hype-intro (innehåll tillagt, prosa orörd); C# `access-modifiers/*` saknar mål och TL;DR.
- [x] **Java testing/more-examples, string-helper, budget-example** omskrivna med körbar kod 2026-12-18 (JUnit 5, alla gröna).
- [x] **Beslut Marcus 2026-12-18:** Java `methods/extension-methods.md` behålls och fick ett fjärde alternativ, Lombok `@ExtensionMethod` (körd på JDK 21). struktur.md ska säga ✔ för Java.
- [x] **description:** fyllda i, 52 avklippta (…) skrivna om. Återstår 9 Java-sidor utan description.
- [ ] **Java file-handling/index** är en 477-raders sida som dubblerar undersidorna (struktur).
- [ ] **Ej kontrollerat:** anrop mot riktiga Anthropic/OpenAI-API:er, GitHub Actions-YAML på GitHub, FluentFTP-directory-metoder, NUnit/MSTest/Moq-varianter, JDK 22–25-uppgifter i language-history (från webbkällor).

## Spegling 2026-12-19 (byt boknamn i URL:en)

- [x] **Samma filnamn:** `sql/mysql`, `sql/mysql-handler`, `lathund/sqlite` (ADO.NET/JDBC), `lathund/orm` (EF Core/JPA). Redirects från de gamla adresserna.
- [x] **Samma titel där det är lämpligt:** 27 titlar, de språkspecifika (LINQ ↔ Streams, `out`, "i C#"/"i Java") medvetet kvar. Java `glossary/git` heter "Git Ordlista" som i C# (titeln "Git" är Git-kapitlet).
- [x] **Samma menyträd:** Javas strängsidor platt under Variabler, `static-classes-and-methods` under OOP, GitHub Actions-exemplen under GitHub Actions.
- [x] **Språkväxlare** (gjord 2026-12-19): länk längst ner i sidebaren, "Läs den här sidan i Java/C# ⇄". Varje bok bygger `pages.json`; länken hämtar den andra bokens lista vid körning och går till samma sökväg, annars ett steg uppåt i taget till närmaste kapitel (till sist startsidan). Logiken ligger i `site/src/lib/language-switch.mjs` (samma fil i båda böckerna), test med `npm test`. Exempel: `/sql/mysql/` ger Javas `/sql/mysql/`, `/gui/desktop/controls/` ger Javas `/gui/`. Fungerar inte i `astro dev` (den andra boken saknas där), då pekar länken på startsidan.
- [ ] **Titlar kvar att avgöra:** `loops/break-continue` (C# "Break och Continue", Java "Loop kontroller", F2-04), `data-structures/list`, `sql/database-types` (F2-07), `misc/console-io`, `async/lock`, `api/microservices`.
- [ ] **Sidor bara i C#:** 66 st (ramverk i fas 4, C#-språkfunktioner, 6 ordlistesidor, `about.md`). Ordlistan och `about.md` kan skrivas för Java.

## Parkerat

- **2D-artikel** (`Point`, `Size`, `Rectangle`): vänta tills det finns en samlad 2D-artikel. *(n: Parkerat)*
- **n123, fler exempel på verklig data** (SCB, GTFS, vCard, GPX): 🔶 D6, rekommenderas parkerat.
- **n110, n111 (UI-arkitektur, GoF)**: 23 sidor Java. Tas när fas 3 är klar. 🔶 D5

- [~] **Titlar skiljer sig på ca 72 gemensamma sidor.** Databas→Databaser och Binär→Binära filer gjort i C# (Marcus ok 2026-12-18). Resten kvar (t.ex. plugins). Avgör vilka som ska göras lika (D4) och vilka som är avsiktligt språkspecifika.
- [ ] **NuGet-varning:** Microsoft.Data.Sqlite drar in SQLitePCLRaw 2.1.10 (NU1903): bumpa i exemplen.

## Flytta ut ämnen till de andra böckerna (beslutat 2026-12-19)

Kodböckerna behåller bara kodning. Ämnet presenteras kort i kodboken; vill läsaren djupdyka länkar vi med **absolut URL** till rätt bok. Före flytt: slå ihop det bästa ur båda ("best of both worlds") i målboken. Azure har inget innehåll att flytta.

- [x] **Slice 1, git → git-bok (klar 2026-12-19):** `tools/git/*` (8 sidor inkl. GitHub Actions-exempel), `lathund/git-flow`, `lathund/git-quickguide`, `glossary/git`, `tools/installation/git`. I kodboken blir det en kort presentation + länk. Redirects för gamla adresser.
  - *Inventering 2026-12-19:* git-bok täcker redan grunder, konflikter, git-flow, actions-basics och ordlista. **Saknas i git-bok (flyttas dit):** (1) GitHub Actions-exemplen (daglig hälsning, meme-generator, födelsedag, kör ett program, Contribution Statistics, commit-historik; C# och Java har olika programdelar, slås ihop med båda språken), (2) en lathund-sida (quickguide + git-flow-lathund), (3) avsnittet "Ångra en pull som gick fel" och commit-meddelanden om de inte redan täcks, (4) kontroll av testfrågorna mot git-bokens `testa-dig-sjalv`. **Kodböckerna behåller:** en kort "Git i korthet" (de dagliga kommandona, en bild av de tre områdena) med absolut länk till git-bok, samt `testing/tests-in-ci`.
  - *Observera:* git-bok står på grenen `marcusifiering` med en ocommittad ändring (`docs/andra-ebocker.md`). Rör inte den; jobba på ny gren eller fråga Marcus.
- [ ] **Slice 2, scrum/projekt → projektmetodik-bok:** `lathund/scrum`, C# `glossary/methodology`, `tools/web-services` (kommunikation, Miro m.fl.).
- [ ] **Slice 3, Docker och diagram:** `sql/docker-commands`, `sql/mysql-docker` till azure-studiebok (behåll en kort "starta MySQL"-sida). `diagrams/`: behåll klass- och ER-diagram, flytta resten (Marcus avgör).
- [ ] **Gränsfall:** `testing/tests-in-ci` behålls och länkar till git-bok (actions).
- [x] **Regel (klar):** absoluta URL:er bryter mot "länkar relativa" i `books/CLAUDE.md`. Undantag för länkar mellan böcker; uppdatera CLAUDE.md och `check:links` så att de släpper igenom (och gärna kontrollerar) dem.

- *Slice 1 utfall:* git-bok fick Actions-exemplen (C# och Java), `java-ci`, `pr-gate`, lathundar och "Installera och konfigurera Git" (git-bok-commits 0dbb510, 1b3098f på grenen `marcusifiering`). Kodböckerna har nu en kort `tools/git/index` ("Git i korthet") med länkar. Gamla adresser omdirigeras till git-bok. Regeln för länkar mellan böcker står i `books/CLAUDE.md` och i böckernas CLAUDE.md. **Ej gjort:** git-bok är inte pushad, så länkarna fungerar först när den publicerats. Pusha git-bok FÖRE kodböckerna.
- [ ] **csharp-ci i git-bok** använder .NET 9 (`9.0.x`); kodböckerna är på .NET 10. Uppdatera?

- **Princip (Marcus 2026-12-19):** kodböckerna har minimalt av det en kodare behöver, förklaringar och djup ligger i specialböckerna. Står i CLAUDE.md. Gäller alla kvarvarande slices, och bör användas för att granska fler områden (se nedan).
- [ ] **Granska mot principen:** `sql/` (sql-bok finns; behåll bara det som gäller kod: ADO.NET/JDBC, parametrar, transaktioner i kod), `diagrams/` (UML/ER/flöde vs projektmetodik-bok), `design-patterns/` och `clean-code/` (hör till kod, men kolla djupet), `tools/` (installation av editor). Marcus avgör sida för sida.
- [ ] **Låt `check:links` kontrollera länkar mellan böcker** mot den andra bokens `pages.json` (git-bok behöver då också en `pages.json`).

### SQL i kodböckerna (Marcus 2026-12-19: behåll CRUD och create/drop table/database)

Förslag till klassning, samma i C# och Java (`sql/`). **Ej genomförd, väntar på Marcus ok på gränsfallen.**

- **Behåll:** `index` (kort), `sql-intro`, `commands/select`, `where`, `insert`, `update`, `delete`, `first-database`, `database` (create/drop database), `tables` (create/drop table), `crud-code-examples`, `commands/sql-as-code`, `sqlite`, `sqlite-in-code`, `sqlite-handler` (C#), `mysql`, `mysql-handler`, `mysql-docker` (kort), `configuration`, `database-libraries`, `commands/tables-and-classes`, `load-manifest`, `sql-from-code-space-manga`.
- **Flytta till sql-bok:** `commands/aggregates`, `group-by`, `subquery`, `coalesce`, `exercise-data`, `normalization`, `dbdiagram` (sql-bok har `design/erd`), `why-databases`, `terminology`, `database-types`, `format-comparison`.
- **Flytta till azure-studiebok:** `docker-commands`.
- **Gränsfall, Marcus avgör:** `commands/join`, `order-by`, `constraints`, `transactions`, `sql-injection`, `sqlite-browser`.
- **Saknas i sql-bok och måste skrivas dit före flytt:** subquery, COALESCE, constraints (PK/FK/NOT NULL/UNIQUE/CHECK/DEFAULT), ORDER BY/WHERE-fördjupning, övningsdata. Joins, aggregation, normalisering, ERD, transaktioner och sql-injection finns redan.
- **Observera:** sql-bok står på `marcusifiering` med ocommittade filer (`.github/`, `package-lock.json`) och saknar remote.

- **Prioritet (Marcus 2026-12-19):** det viktiga i datadelen är **ADO.NET och Entity Framework (C#)** samt **JDBC och Spring/JPA (Java)**. SQL-teori flyttas ut, dataåtkomst i kod behålls. Avgjorda gränsfall: `transactions` (i kod) och `sql-injection` (parametriserade frågor) **behålls, korta, länka till sql-bok för ACID/teori**; `constraints` behåller bara PK/FK/required (det EF/JPA använder); `join` behålls som en kort sida (EF `Include`, JPA-relationer). Kvar att avgöra: `sqlite-browser`.
- [ ] **Java `orm/` är tom** (bara en indexsida på 55 ord). JPA och Spring Data motsvarar C#:s `orm/` (11 sidor, ca 7 900 ord, Entity Framework). Egen innehållsslice, hör ihop med fas 4 (ramverk, Spring Boot). Förebild: C#-`orm/`. Marcus styr start.
- [ ] **Ordning:** 1) sql-bok får det som saknas (subquery, COALESCE, constraints, övningsdata) 2) slimma `sql/` i båda kodböckerna med redirects 3) JPA/Spring Data för Java.

- *SQL slice 3a utfall (2026-12-19):* sql-bok fick sektionen **SQL-kommandon** (13 tutorialsidor med övningar och diagram), samt constraints, databaser, tabeller, databastyper, dataformat, ordlista, dbdiagram, och kompletterade normalisering och transaktioner (sql-bok-commits 2d9f83b, ccd0b40, b271289). Från kodböckerna flyttades ut: aggregat, GROUP BY, subquery, COALESCE, normalisering, dbdiagram, varför databaser, ordförklaringar, databastyper, dataformat (redirects till sql-bok). sql-bok hade 19 trasiga länkar sedan tidigare (planerade sidor som aldrig skrevits); raderna togs bort och listas i `sql-bok/BACKLOG.md`. **Pusha sql-bok före kodböckerna.**
- [x] **AVGJORT 2026-12-19 (Marcus): låt vara.** Kodböckernas SQL-sidor rörs inte mer, vi utökar bara sql-bok. `join`, `order-by`, `constraints`, `transactions`, `sql-injection`, CRUD-sidorna och `exercise-data` stannar som de är (dubbleras av sql-bok-spåret, medvetet). Ursprunglig punkt:  `join`, `order-by`, `constraints`, `transactions`, `sql-injection`. Idag fulla sidor; korta ner och länka till sql-bok. `sqlite-browser` behålls. CRUD-sidorna (select, where, insert, update, delete) och `exercise-data` är orörda och dubbleras nu av sql-bok-spåret: ska de kortas?
- [ ] **`docker-commands` till azure-studiebok** (slice 3b).

## Dependabot (2026-12-19)

- [x] Alla sex böcker (programmering-csharp, programmering-java, git-bok, sql-bok, azure-studiebok, projektmetodik-bok) uppdaterade och mergade. vite CRITICAL, astro och semver åtgärdade. sql-bok gick astro 5 → 7. Dependabot-PR:erna csharp#4, java#5, sql-bok#2/#3 stängda.
- [ ] **Blockerat uppströms:** `css-what` (moderate, 4 varningar per bok) via `astro > svgo > css-select`. Ingen patch i astro 7-linjen. Kör inte `npm audit fix --force`, den nedgraderar astro. Kolla igen senare.
- Mönster: fem böcker delar samma scaffold (identiska varningar). Nya böcker bör utgå från en uppdaterad mall.
