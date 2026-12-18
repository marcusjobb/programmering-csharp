---
title: Promptens grunder
description: "En välskriven prompt är skillnaden mellan ett vagt svar och ett svar du kan använda direkt. Det finns ett tydligt mönster som fungerar konsekvent."
parent: Prompting
nav_order: 10
---
# Promptens grunder

En välskriven prompt är skillnaden mellan ett vagt svar och ett svar du kan använda direkt. Det finns ett tydligt mönster som fungerar konsekvent.

## Anatomin av en bra prompt

```
[Roll] Du är en erfaren C#-arkitekt.
[Kontext] Vi bygger ett REST API med .NET 10 och Clean Architecture.
[Uppgift] Skapa ett generiskt IRepository<T> med en EF Core-implementation.
[Krav] Inkludera: GetById, GetAll, Add, Update, Delete. Inga externa bibliotek.
[Format] Svara med komplett C#-kod och en kort förklaring av designvalet.
```

Varje del är valfri — men ju mer kontext du ger, desto bättre svar.

## Roll — vem är AI:t?

Ge AI en roll som matchar uppgiften:

```
"Du är en senior C#-utvecklare som specialiserar sig på prestandaoptimering."
"Du är en teknisk lärare som förklarar för nybörjare, steg för steg."
"Du är en code reviewer — hitta problem i koden nedan."
```

## Kontext — vad vet AI:t redan?

```
"Vi använder .NET 10, Dapper (inte EF Core), och PostgreSQL."
"Koden ska fungera på Azure Functions (serverless)."
"Vi har redan en BaseEntity med Id, CreatedAt, UpdatedAt."
```

## Uppgiften — vad ska göras?

Var specifik. Undvik vaga formuleringar:

| Vag | Specifik |
|-----|----------|
| "Hjälp mig med kod" | "Skriv en metod som validerar ett personnummer (YYYYMMDD-XXXX)" |
| "Gör det bättre" | "Refaktorera denna metod så att den följer SRP" |
| "Förklara detta" | "Förklara varför vi använder async/await här och vad som händer utan det" |

## Format — hur ska svaret se ut?

```
"Svara bara med kod — inga förklaringar."
"Svara med punktlista — max 5 punkter."
"Börja med TL;DR, sedan detaljer."
"Ge mig tre alternativa lösningar med för- och nackdelar."
```

## Iterera — följdfrågor

En prompt är sällan perfekt. Bygg vidare:

```
"Bra, men gör metoden asynkron."
"Lägg till felhantering för null-input."
"Nu skriv enhetstester för detta."
"Visa samma sak men utan LINQ."
```

Testa att läsa din prompt som om du vore ny på jobbet. Förstår du vad du ska göra?

## Vanliga misstag

| Misstag | Bättre |
|---------|--------|
| "Skriv ett program" | "Skriv ett konsolprogram som läser en CSV och summerar kolumn 3" |
| "Det funkar inte" | "Jag får ArgumentNullException på rad 23 — här är stacktracen: [...]" |
| "Förklara C#" | "Förklara skillnaden mellan interface och abstrakt klass med kodexempel" |
| Klistra in 500 rader | Klistra in den relevanta metoden + beskriv problemet |

## System prompt — styr AI:ts beteende

I API-anrop (och Claude Code) kan du skicka en system prompt som gäller för hela konversationen:

```csharp
var systemPrompt = """
    Du är en C#-lärare vid en YH-skola.
    - Förklara alltid på svenska
    - Visa alltid ett kodexempel
    - Rikta dig till studerande med tre månaders erfarenhet
    - Undvik avancerade mönster om de inte är nödvändiga
    """;
```
