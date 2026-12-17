---
title: Ren kod
description: "Kod läses mycket oftare än den skrivs. Det här avsnittet handlar om vad dålig kod kostar, hur du känner igen den, hur du städar den säkert och hur du granskar kod som en AI har skrivit."
parent: C# bok
nav_order: 116
has_children: true
---

# Ren kod

Kod skrivs en gång och läses hundra gånger. Den som läser är ofta du själv, sex månader senare, med en deadline i nacken. Ren kod handlar inte om att koden ska se fin ut. Det handlar om att nästa person ska kunna ändra den utan att förstöra något.

## Vad du hittar här

- [Vad dålig kod kostar](what-bad-code-costs.md): teknisk skuld, ett riktigt haveri och en liten bokningsmetod som ingen vågar röra.
- [Code smells](code-smells.md): signalerna som säger att koden kommer att bli dyr, och hur du hittar dem.
- [Namngivning och läsbarhet](naming-and-readability.md): variabler, metoder, klasser och kommentarer som berättar varför.
- [Refaktorering](refactoring.md): att ändra hur koden ser ut utan att ändra vad den gör, i små och kontrollerade steg.
- [Granska det AI skriver](reviewing-ai-code.md): en AI-assistent skriver kod som ser rätt ut. Så hittar du felen.
- [Prompta för testbar kod](prompting-for-testable-code.md): ge AI:n testerna först, så får du bättre kod från början.
- [Regler för AI i projektet](agents-md.md): skriv reglerna en gång i en fil som verktyget läser själv.

## Hänger ihop med

- [Testa din kod](../testing/index.md): refaktorering utan tester är gissning. TDD och kodgranskning hör ihop med det här avsnittet.
- [Antipatterns](../design-patterns/anti-patterns.md): när problemet inte ligger i en rad utan i hela designen.
- [Reguljära uttryck](../variables/regex.md): läsbara mönster är också ren kod.
- [AI](../ai/index.md): AI-verktyg och prompting i allmänhet.

Ingen av reglerna här är absolut. Men varje gång du bryter mot en bör du kunna säga varför.
