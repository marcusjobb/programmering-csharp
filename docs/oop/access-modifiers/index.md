---
title: Åtkomstmoderator
description: "En åtkomstmoderator är en modifierare som används för att definiera åtkomsten till en klassmedlem. Detta innebär att du kan bestämma vilka klassmedlemmar…"
parent: Objektorienterad programmering (OOP)
nav_order: 120
has_children: True
---
# Åtkomstmoderator

En åtkomstmoderator är en modifierare som används för att definiera åtkomsten till en klassmedlem. Detta innebär att du kan bestämma vilka klassmedlemmar som ska vara tillgängliga för andra klasser och vilka som ska vara privata för klassen.

| Modifierare | Beskrivning |
| ----------- | ----------- |
| public | Tillåter åtkomst till en klassmedlem från alla andra klasser. |
| private | Tillåter åtkomst till en klassmedlem endast från den klass där den är deklarerad. |
| protected | Tillåter åtkomst till en klassmedlem endast från den klass där den är deklarerad och alla dess underklasser. |
| internal | Tillåter åtkomst till en klassmedlem endast från den klass där den är deklarerad och alla klasser i samma assembly. |
| protected internal | Tillåter åtkomst till en klassmedlem endast från den klass där den är deklarerad, alla dess underklasser och alla klasser i samma assembly. |

Det finns också `private protected`: bara den egna klassen och underklasser i samma assembly. Och utan modifierare gäller standardvärdet: `private` för medlemmar i en klass, `internal` för själva typerna.

## Vem ser vad?

| Modifierare | Samma klass | Underklass, samma assembly | Annan klass, samma assembly | Underklass, annan assembly | Annan assembly |
|---|---|---|---|---|---|
| `public` | ✔ | ✔ | ✔ | ✔ | ✔ |
| `protected internal` | ✔ | ✔ | ✔ | ✔ | – |
| `protected` | ✔ | ✔ | – | ✔ | – |
| `internal` | ✔ | ✔ | ✔ | – | – |
| `private protected` | ✔ | ✔ | – | – | – |
| `private` | ✔ | – | – | – | – |

Tumregeln: börja med `private` och öppna först när någon faktiskt behöver komma in. Tänk på det som ditt hem: vardagsrummet får gästerna se, dagboken får de inte.
