---
title: SOLID
description: "SOLID är fem designprinciper för objektorienterad kod. Den här avdelningen visar vilket problem varje princip löser, och när den gör mer skada än nytta."
parent: Designmönster
nav_order: 5
has_children: true
---

# SOLID

SOLID är fem designprinciper som Robert C. Martin samlade i början av 2000-talet. Namnet myntades av Michael Feathers. Du har säkert hört dem rabblas på en intervju. Det här är inte den sortens genomgång. Här är frågan **vilket problem** varje princip löser, och när den gör mer skada än nytta.

| Bokstav | Princip | Kort | Sida |
|---|---|---|---|
| S | Single Responsibility | En modul svarar inför en aktör | [SRP](srp.md) |
| O | Open/Closed | Öppen för utökning, stängd för ändring | [OCP och LSP](ocp-lsp.md) |
| L | Liskov Substitution | En subtyp ska gå att använda där bastypen förväntas | [OCP och LSP](ocp-lsp.md) |
| I | Interface Segregation | Ingen ska tvingas bero på metoder den inte använder | [ISP och DIP](isp-dip.md) |
| D | Dependency Inversion | Bero på abstraktioner, inte på konkreta klasser | [ISP och DIP](isp-dip.md) |

Principerna är verktyg, inte lagar. Varje sida här slutar därför med samma fråga: när är det här för mycket?

Alla exempel följer en regel som hör till clean code: **en typ per fil**. Klasser, interfaces, `record`-typer och `enum` får var sin fil, och filen heter som typen. Under varje kodblock står filnamnet. Undantaget är korta program med [top-level statements](../../basics/program-structure.md), där typerna får ligga i `Program.cs`. Det sägs då uttryckligen.

Vill du se hur principerna hänger ihop med mönstren? [Repository och Dependency Inversion](../repository-dependency-inversion.md) tar dependency inversion ett steg längre, och [Factory och Strategy](../factory-strategy.md) visar mönstren som OCP ofta slutar i.
