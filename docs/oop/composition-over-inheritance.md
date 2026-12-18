---
title: "Komposition över arv"
description: "Arv modellerar \"är en\". Komposition modellerar \"har en\". När du blandar ihop beteenden som inte hänger ihop hierarkiskt, är komposition ofta den enklare vägen."
parent: "Objektorienterad programmering (OOP)"
nav_order: 110
---

# Komposition över arv

I [Arv](inheritance.md) byggde vi `Enemy` och `Hero` som ärver från `Character`. Det fungerar bra så länge alla karaktärer bara skiljer sig åt i **en** dimension — hur de låter, till exempel. Problemet uppstår när de skiljer sig åt i **flera** dimensioner samtidigt.

## När du läst detta ska du kunna

- Förklara skillnaden mellan "är en" (arv) och "har en" (komposition)
- Känna igen när arv leder till en kombinatorisk explosion av klasser
- Bygga ett objekt av utbytbara komponenter via interfaces
- Avgöra när arv och när komposition är rätt val

## Var arv börjar krångla

Säg att spelet växer. Nu behöver karaktärer flyga *eller* inte, simma *eller* inte, ha vapen *eller* inte — i alla kombinationer.

```csharp
class FlyingSwimmingArmedCharacter : Character { }
class FlyingArmedCharacter : Character { }
class SwimmingArmedCharacter : Character { }
class FlyingCharacter : Character { }
// ... och så vidare, för varje kombination
```

Det här kallas en **kombinatorisk explosion** — en klass per kombination av egenskaper. Fyra oberoende egenskaper ger upp till sexton klasser. Lägg till en femte och det dubblas igen. Arv är fel verktyg när egenskaperna inte bildar en naturlig hierarki, utan bara kan kombineras fritt.

## Lösningen: bygg av delar istället för att ärva ner

Komposition modellerar **"har en"** istället för **"är en"**: en `Character` *har* en förmåga att flyga, snarare än att *vara* en `FlyingCharacter`.

```csharp
interface IMovable
{
    void Move();
}

class Flying : IMovable
{
    public void Move() => Console.WriteLine("Flyger genom luften.");
}

class Swimming : IMovable
{
    public void Move() => Console.WriteLine("Simmar genom vattnet.");
}

class Character
{
    private readonly IMovable _movement;

    public Character(IMovable movement)
    {
        _movement = movement;
    }

    public void Move() => _movement.Move();
}
```

```csharp
var eagle = new Character(new Flying());
var shark = new Character(new Swimming());

eagle.Move();   // Flyger genom luften.
shark.Move();   // Simmar genom vattnet.
```

Ingen klasshierarki att bygga ut. Ny rörelsetyp? Skriv en klass till som implementerar `IMovable` — inga befintliga klasser rörs.

## Flera oberoende egenskaper samtidigt

Samma idé skalar till flera egenskaper genom att sätta ihop flera komponenter, en per ansvarsområde:

```csharp
class Character
{
    private readonly IMovable _movement;
    private readonly IAttacker? _weapon;   // null = obeväpnad

    public Character(IMovable movement, IAttacker? weapon = null)
    {
        _movement = movement;
        _weapon = weapon;
    }

    public void Move() => _movement.Move();
    public void Attack() => _weapon?.Attack();
}
```

Flygande och beväpnad, simmande och obeväpnad, eller någon annan kombination — samma `Character`-klass, olika komponenter skickade in. Ingen ny klass krävs för varje kombination, till skillnad från arvsversionen.

## Så väljer du

| Fråga | Svar pekar mot |
|---|---|
| Är det en tydlig "är en"-relation? (`Dog` är ett `Animal`) | Arv |
| Skiljer sig objekten i flera oberoende dimensioner? | Komposition |
| Behöver beteendet bytas ut vid körning? | Komposition (byt ut komponenten) |
| Är hierarkin högst ett eller två steg djup och stabil? | Arv är okej |

De utesluter inte varandra. `Character` kan fortfarande ärva grundläggande properties som `Name` och `Health` (se [Arv](inheritance.md)) samtidigt som den bygger ihop sitt beteende av utbytbara komponenter. Många robusta designer använder båda — en tunn, stabil arvshierarki för det som verkligen är en "är en"-relation, och komposition för allt som varierar fritt.

Fråga dig: *är* den en sån, eller *har* den en sån? Det svaret räddar dig från många kluriga klassträd.

## Priset för komposition

Komposition är inte gratis. Du får fler små klasser och interfaces att hålla reda på, och objektet måste sättas ihop någonstans (i exemplet av den som anropar `new Character(...)`). Och varje metod som ska synas utåt måste `Character` vidarebefordra själv, som `Move()` ovan, i stället för att få den gratis av en basklass. Det är mer kod att skriva, men koden är enklare att ändra, testa och byta ut delar i. Det priset är oftast värt det när egenskaperna kan kombineras fritt.

## TL;DR

- Arv = "är en", komposition = "har en".
- Flera oberoende egenskaper med arv ger en klass per kombination. Med komposition skickar du in komponenter i stället.
- Komponenterna är interfaces med utbytbara implementationer, vilket gör att beteendet kan bytas även medan programmet körs.
- Använd båda: arv för det som verkligen är en "är en"-relation, komposition för allt som varierar fritt.

## Obligatorisk dad-joke

Varför gick spelkaraktären till IKEA istället för till familjeträdet?

Den ville byggas av delar den kunde byta ut senare.
