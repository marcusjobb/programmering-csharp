---
title: Regler för AI i projektet
description: "Skriv reglerna en gång i en fil som AI-verktyget läser själv, i stället för att upprepa dem i varje prompt. Vad som hör hemma i AGENTS.md och vad som inte gör det."
parent: Ren kod
nav_order: 70
---

# Regler för AI i projektet

En bra prompt har fem delar: sammanhang, uppgift, regler, begränsningar och tester (se [Prompta för testbar kod](prompting-for-testable-code.md)). Men vem orkar skriva *"en klass per fil, inga magiska tal, använd `decimal` för pengar"* i varje prompt, varje dag?

Svaret är en fil som AI-verktyget läser **själv** varje gång du startar: `AGENTS.md`. Du skriver reglerna en gång, och de gäller alla prompter i projektet. Tänk på husreglerna på ett kollektiv. Du säger inte till varje ny inneboende att disken ska tas samma dag. Det står på lappen på kylskåpet.

## När du läst detta ska du kunna

- Förklara vad en `AGENTS.md` är och var den ska ligga
- Skriva regler som går att kontrollera med ja eller nej
- Undvika de vanligaste misstagen: för långa filer, önskningar och motsägelser

## Vem läser filen?

`AGENTS.md` är ett öppet format för instruktioner till kodassistenter. Det är en vanlig markdownfil i projektets rotmapp, bredvid `.sln`-filen, som du checkar in i git som all annan kod. Då får alla i gruppen samma regler, och AI:n beter sig likadant hos alla. Du kan också lägga en `AGENTS.md` i en undermapp. Den gäller då bara där.

Vilka verktyg som läser vilken fil ändras ofta, så kontrollera i verktygets egen dokumentation. Några saker vi kontrollerat:

- **Claude Code** läser `CLAUDE.md`. Finns bara en `AGENTS.md` (och ingen `CLAUDE.md`) i projektet läser den `AGENTS.md` direkt, i versioner från 2.1.277 enligt Anthropics dokumentation. Finns båda läser den bara `CLAUDE.md`, och då lägger du raden `@AGENTS.md` överst i `CLAUDE.md` så att reglerna läses in ändå. Allt du skriver under raden gäller bara Claude Code.
- **Andra verktyg** (till exempel Codex och OpenCode) har stöd för `AGENTS.md`. ⚠️ Ej kontrollerat här: läs deras dokumentation för exakta regler om vilken fil som vinner.

```markdown
@AGENTS.md

## Claude Code

Allt här under gäller bara Claude Code.
```

## Ett exempel

Så här kan en kort fil se ut:

```markdown
# Rules

Ask me before coding if something is unclear, never guess

## coding

- avoid magic numbers
- respect DRY, SRP and SOC
- use clean code
- One file per class/interface
- Namespaces and folders per object type (interfaces, models, pocos etc)

## Tests

- All code should be testable
- Always use edge cases in testing
```

Vi tar den rad för rad.

**`Ask me before coding if something is unclear, never guess`** är den viktigaste raden. AI:n gissar självsäkert: valuta, tak, rea, klocka. Med raden blir den i stället en praktikant som kommer och frågar. Du får en fråga i stället för sex gissningar.

**`avoid magic numbers`** och **`respect DRY, SRP and SOC`** är termer du redan kan, och AI:n kan dem också. En kort påminnelse räcker. Se [Code smells](code-smells.md).

**`use clean code`** är för vag. Vad betyder det? För dig är det ett helt avsnitt, för AI:n är det ett ord, och den svarar med något som *ser* städat ut. Byt ut den mot regler du kan kontrollera.

> Tumregel: en regel är bra om du kan titta på koden och svara **ja eller nej**. "Använd clean code" går inte att svara ja eller nej på. "Metoder är högst 20 rader" går.

**`One file per class/interface`** och **`Namespaces and folders per object type`** är konkreta och kontrollerbara: en typ per fil, och mappar och namespace visar vad filen är (`Interfaces/`, `Models/`, `Services/`).

**`All code should be testable`** och **`Always use edge cases in testing`** passar ihop, men "edge cases" tolkar AI:n snällt. Du får oftast `null` och tom sträng och inget mer. Räkna upp vad du menar.

## Fler regler att välja bland

Välj några. **Tre bra regler slår trettio halvbra**, för AI:n tappar fokus när listan blir lång, precis som du.

### Arbetssätt

- `Ask me before coding if something is unclear, never guess`
- `Write the test list first (names only) and wait for my ok before writing code`
- `Work in small steps: one change at a time, and tell me what you changed`
- `Never change a test to make it pass. If you think the test is wrong, tell me why and ask`
- `Do not touch files outside the task, and do not reformat code you were not asked to change`
- `If you are not sure that a method or package exists, say so instead of guessing`

Den fjärde är guld. Ett rött test betyder att koden är fel eller att testet är fel, och det är *du* som avgör vilket. En AI som ändrar testet tills det blir grönt har bara tagit bort larmet.

### Kod

- `Use .NET 10 and C# 14, nullable reference types enabled`
- `Use decimal for money, never double or float`
- `No DateTime.Now, DateTime.UtcNow or Random in business logic. Inject IClock or similar`
- `Methods are at most 20 lines and have at most 3 parameters`
- `Use guard clauses (early return). No more than 2 levels of nesting`
- `Records for immutable data, classes for entities`
- `Constructor injection only. No static state that changes, no singletons by hand`
- `Never write an empty catch, and never catch Exception unless you rethrow`
- `Identifiers in English, user-facing text in Swedish, comments explain why and not what`

Många av dem kommer från de här sidorna: `decimal` och `IClock` från [Granska det AI skriver](reviewing-ai-code.md), vakterna från [Refaktorering](refactoring.md), och kommentarer som förklarar varför från [Namngivning och läsbarhet](naming-and-readability.md).

### Tester

- `Use xUnit. Name tests Method_Scenario_ExpectedResult`
- `Arrange, Act, Assert, with a blank line between the parts`
- `One logical assertion per test. No if, loop or try in a test`
- `Use Theory with InlineData for the same rule with different values`
- `Edge cases to always cover: null, empty, zero, negative, exactly at the limit, one below, one above, very large values, duplicates`
- `For dates and times: midnight, year change, leap day`
- `Prefer fakes over mocks. Verify state, not calls, unless the call itself is the point`

Där ser du vad "edge cases" kan betyda när du verkligen räknar upp det. Gränsvärden är favoriten: en regel som säger "över 500 kr" ska testas på 499, 500 och 501.

### Säkerhet och git

- `Never put passwords, API keys or personal data in code, tests or examples. Use configuration`
- `Do not commit or push. I do that myself`
- `Do not add a NuGet package without asking me first and telling me why`

Den sista kan spara mycket tid. En AI löser gärna ett litet problem genom att dra in ett paket med tvåhundra beroenden.

## Skriv inte så här

- **Romaner.** Ju längre filen är, desto mer glöms bort. Håll dig under en sida.
- **Önskningar.** "Try to write good code" är en önskan. "Methods are at most 20 lines" är en regel.
- **Motsägelser.** "Keep it simple" och "handle every edge case" drar åt olika håll. Bestäm vilken som vinner.
- **Allt på en gång.** Börja med fem rader. Varje gång AI:n gör något du ogillar: lägg till *en* regel.

Det sista är det viktigaste. En bra `AGENTS.md` är en loggbok över misstag du inte vill se igen.

En regelfil är inte heller ett säkerhetsskydd. Den påverkar vad AI:n *brukar* göra, den garanterar ingenting. Granska fortfarande koden, enligt [checklistan](reviewing-ai-code.md#granskningschecklistan).

## Övning: gör din egen

1. Lägg en `AGENTS.md` med de fem raderna ovan i ett tomt projekt.
2. Be AI:n: *"Skriv en klass som räknar ut priset för presentinslagning i en webbshop."* Notera vad den frågar om.
3. Ta bort filen och kör samma prompt igen. Vad skiljer?
4. Lägg tillbaka filen och lägg till **en** regel som löser det värsta du såg. Kör igen.

Märker du skillnaden mellan körning 2 och 3 har du förstått varför filen finns.

## Se även

- [Claude Code](../ai/models/claude-code.md): ett av verktygen som läser projektets regelfiler
- [Promptens grunder](../ai/prompting/basics.md)
