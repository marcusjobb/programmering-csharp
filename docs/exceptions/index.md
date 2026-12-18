---
title: Undantagshantering
description: "Kod kan misslyckas av skäl du inte kan förutse vid kompilering — en fil finns inte, ett nätverksanrop timeout:ar, en användare skriver in text där du…"
parent: C# bok
nav_order: 62
has_children: true
---

# Undantagshantering

Kod kan misslyckas av skäl du inte kan förutse vid kompilering — en fil finns inte, ett nätverksanrop timeout:ar, en användare skriver in text där du väntade dig ett tal. Undantagshantering (exception handling) är hur C# låter dig fånga sånt och hantera det, istället för att programmet bara kraschar.

## Sidor i detta avsnitt

- [Try, catch och finally](try-catch-finally.md) — fånga fel, städa upp med `finally`
- [Egna exceptions, throw vs throw ex](custom-exceptions.md) — gör fel till egna typer, och kasta vidare utan att förlora stack trace
- [Exception-filter med when](exception-filter.md) — fånga ett undantag bara om ett villkor är uppfyllt

Rött i konsolen? Oh noes! Lugnt, vi löser det. Programmet försöker berätta något för dig.
