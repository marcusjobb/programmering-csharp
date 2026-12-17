---
title: Skapa
description: "Hur skapar man cookies? Det ska jag visa dig!"
parent: Cookies
nav_order: 10
---
# Skapa

Hur skapar man cookies? Det ska jag visa dig!

## TL;DR

`Response.Cookies.Append` skapar en cookie. `Expires` styr hur länge den lever, utan den försvinner den när webbläsaren stängs.

## Beskrivning

Att skapa cookies är jätteenkelt och användbart! Vi kan använda `Response.Cookies` för att skapa och hantera cookies. De cookies vi skapar kan leva så länge vi vill, beroende på vad vi anger i `Expires`. Om vi inte anger något så kommer cookien att leva så länge som webbläsaren är öppen.

Cookies kan vara riktigt användbara för att spara information som användarens inloggning eller användarens preferenser. Det låter coolt, eller hur?

## Exempel

Låt mig visa dig hur man skapar cookies med hjälp av lite kod:
```csharp
Response.Cookies.Append("CookieName", "CookieValue", new CookieOptions
{
    Expires = DateTimeOffset.Now.AddDays(1)
});
```
I detta exempel skapar vi en cookie med namnet `"CookieName"` och sätter värdet till `"CookieValue"`. Vi har också angett att cookien ska leva i 1 dag genom att använda `DateTime.Now.AddDays(1)`. Det betyder att cookien kommer att finnas där för användaren i hela 24 timmar. Yay!

Det är så enkelt att skapa cookies och använda dem för att göra våra webbapplikationer ännu mer användarvänliga och personliga. Awesome, eller hur?

Öppna webbläsarens utvecklarverktyg och leta reda på din kaka. Hittade du den? Mumsigt!

## Obligatorisk dad-joke

Varför var cookien så ledsen?

För att den inte hade någon till att dela sitt liv med. Men sedan träffade den en mjölkchokladkaka, och de blev ett perfekt par! 😄
