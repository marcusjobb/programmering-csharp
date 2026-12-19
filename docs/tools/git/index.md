---
title: Git
description: "Git i korthet: de fem kommandona du använder varje dag, och var du läser vidare när du vill djupdyka."
author: Marcus Ackre Medina
parent: Verktyg
nav_order: 20
---
# Git

Git spårar ändringar i din kod, så att du slipper mappar fyllda med `Program_final_RIKTIG.cs`. Historiken sparas, och du kan när som helst gå tillbaka till en tidigare version.

Det här är bara smakprovet. Git har en egen bok, och den är gjord för att slå upp i när du kört fast.

## Tre områden, ett flöde

En ändring går genom tre steg: du ändrar filer i **arbetsområdet**, väljer vad som ska med genom att lägga det i **staging-området** (`git add`), och sparar det som en **commit** (`git commit`). Sedan skickar du upp commiten till GitHub med `git push`.

## Det du kör varje dag

```bash
git status                       # hur ser läget ut?
git add Program.cs                  # välj vad som ska med
git commit -m "Lägg till validering av e-post"   # spara
git pull                         # hämta andras ändringar
git push                         # skicka upp dina
```

Ett bra commit-meddelande säger *vad* du gjort, inte *hur*. "Fixa krasch när listan är tom" är bra. "fix" och "asdf" är inte det.

Skapa också en `.gitignore` innan första commit. Där hamnar sådant som aldrig ska med: `bin/` och `obj/` (genereras av bygget), `.env` (hemligheter).

## Vill du djupdyka?

Allt det här finns i [Git-boken](<https://marcusjobb.github.io/git-bok/>):

- [Installera och konfigurera Git](https://marcusjobb.github.io/git-bok/grunder/installera-och-konfigurera/): en gång per dator
- [Grunder](https://marcusjobb.github.io/git-bok/grunder/): de tre områdena, vanliga kommandon, SSH-nyckel och `.gitignore`
- [Merge-konflikter](https://marcusjobb.github.io/git-bok/konflikter/): vad de är och hur du löser dem
- [Branching-strategier](https://marcusjobb.github.io/git-bok/branching-strategier/): Git Flow, GitHub Flow och trunk-based
- [Lathund: Git](https://marcusjobb.github.io/git-bok/lathund/git/): alla vanliga kommandon på en sida
- [Scenarios](https://marcusjobb.github.io/git-bok/scenarios/): "jag pushade fel", "jag committade en hemlighet" och andra katastrofer
- [GitHub Actions](https://marcusjobb.github.io/git-bok/actions/): kör dina tester automatiskt vid varje push. Se också [Tester i CI](../../testing/tests-in-ci.md)
