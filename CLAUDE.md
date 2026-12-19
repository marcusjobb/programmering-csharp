# programmering-csharp

## Länkar mellan sidor

Skriv interna länkar **relativt till källfilen**, med `.md` — som du skulle göra i VS Code eller på GitHub:

```markdown
[Records](records.md)                          <!-- samma mapp -->
[LINQ](../datastrukturer/linq.md)              <!-- annan avdelning -->
[GoF-mönster](../designmonster/gof/index.md)   <!-- en avdelnings index -->
[Rubrik](records.md#with-uttryck)              <!-- med ankare -->
```

Pluginet `site/src/plugins/doc-links.mjs` gör om dem till rätt absoluta URL:er vid bygget.

Skriv **inte** länkar utifrån den publicerade URL:en (`../records/`, `records/`) — de räknas från fel mapp och blir trasiga.

Kontrollera innan commit: `npm run check:links`. CI kör samma kontroll och stoppar deployen om någon länk är trasig.

## Princip: minimalt i kodböckerna, djupet i specialböckerna

Kodböckerna (C#, Java) har bara det en **kodare behöver** för att komma vidare: en kort presentation och det man använder varje dag. Förklaringar, bakgrund och fördjupning hör hemma i specialböckerna (git-bok, projektmetodik-bok, sql-bok, azure-studiebok), och kodboken länkar dit. Frågan inför varje sida: *behöver en kodare det här för att skriva koden?* Nej: flytta ut. Delvis: behåll det korta, länka resten.

## Länkar till andra böcker

Böckerna har ett ämne var. Kodböckerna presenterar kort (Git, scrum, Docker, Azure) och **länkar till rätt bok** när läsaren vill djupdyka. Länkar mellan böcker är det enda stället där en publicerad, absolut URL är tillåten, och den ska börja med `https://marcusjobb.github.io/<bok>/`, till exempel `https://marcusjobb.github.io/git-bok/grunder/`. `npm run check:links` kontrollerar inte dem, så kolla att sidan finns i den andra bokens bygge (`site/dist`). Adresser skiljer på stora och små bokstäver (`ordlista/Git/`).

## Filnamn på engelska

Alla filnamn i boken ska vara på engelska, i gemener, med bindestreck mellan orden (`linked-list.md`, `do-while.md`, `command-line.md`). Gäller även nya lathund-sidor, kapitel och bilder. Rubriker, titlar och brödtext är fortsatt på svenska.
