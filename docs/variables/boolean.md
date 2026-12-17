---
title: Boolean
description: "En bool har bara två värden, true och false, och det är på dem varje if-sats och varje loop fattar sina beslut."
parent: Variabler
nav_order: 40
---
# Boolean

_Sanning, falskhet och ett skattkistebeslut_

Varje gång ditt program väljer väg, i en `if`, en `while` eller ett `&&`, är det en `bool` som bestämmer. Typen är den minsta du kan tänka dig: två värden, `true` och `false`. Det är ändå den som styr nästan allt.

## När du läst detta ska du kunna

- Förklara vad en `bool` är och varför `if` och loopar bygger på den
- Kombinera villkor med `&&`, `||` och `!`
- Skilja på `bool` och `bool?` (sant, falskt eller okänt)
- Ge booleska variabler namn som går att läsa som en fråga

## TL;DR

`bool` är sant eller falskt. Alla jämförelser (`==`, `<`, `>=` ...) ger en `bool`, och `if`, `while` och `for` vill ha en `bool` som villkor. Vill du även kunna säga "vet inte än" använder du `bool?`.

## Vad är en bool?

En `bool` är en värdetyp som kan vara `true` eller `false`. I koden skrivs de med små bokstäver. Typen är ett alias för `System.Boolean`, precis som `int` är ett alias för `System.Int32`.

En `if`-sats utgår alltid från en `bool`. Är den sann körs `if`-blocket, annars `else`-blocket. Typ "sanning eller konsekvens".

## Alice och skatten

Vi ger Alice två booleska variabler: finns det ett hinder, och har hon hittat skatten?

```csharp
bool obstacle = true;
bool treasure = false;

if (obstacle)
{
    Console.WriteLine("Oh nej! Det finns ett hinder framför Alice.");
}
else
{
    Console.WriteLine("Alice kan fortsätta framåt mot skatten.");
}

if (!treasure)
{
    Console.WriteLine("Tyvärr, skatten är inte här. Alice måste leta vidare.");
}
else
{
    Console.WriteLine("Fantastiskt! Alice har hittat skatten!");
}
```

Utskrift:

```text
Oh nej! Det finns ett hinder framför Alice.
Tyvärr, skatten är inte här. Alice måste leta vidare.
```

`!` vänder på värdet: `!treasure` betyder "inte treasure". Tänk hur lätt det är att skriva ett spel ;) Du ger användaren valen, gör om svaren till sant eller falskt och skriver `if`-satserna.

## Kombinera villkor

Två `bool` blir en ny med `&&` (både och) och `||` (antingen eller). Alice vill öppna en kista, och det kräver nyckel *och* minst 100 guld:

```csharp
int gold = 120;
bool hasKey = true;
bool canOpenChest = hasKey && gold >= 100;   // både och
bool canEscape = hasKey || gold > 1000;      // antingen eller
Console.WriteLine($"canOpenChest: {canOpenChest}, canEscape: {canEscape}, !hasKey: {!hasKey}");
```

```text
canOpenChest: True, canEscape: True, !hasKey: False
```

Lägg märke till att `gold >= 100` i sig är ett uttryck som blir en `bool`. Och att `bool` skrivs ut med stor bokstav, `True` och `False`.

`&&` och `||` slutar utvärdera så fort svaret är klart: är vänstersidan i en `&&` falsk, tittar C# aldrig på högersidan. Det kallas *kortslutning* och är anledningen till att `x != null && x.Length > 3` inte kraschar.

## Sant, falskt eller okänt: bool?

En vanlig `bool` är alltid antingen sann eller falsk. Behöver du ett tredje läge, till exempel "användarens inmatning är inte kontrollerad än", lägger du ett frågetecken på typen:

```csharp
bool? isValid = null;               // inte kontrollerat än
Console.WriteLine($"isValid == true: {isValid == true}");
Console.WriteLine($"isValid is null: {isValid is null}");
Console.WriteLine($"isValid ?? false: {isValid ?? false}");
isValid = true;
if (isValid == true) Console.WriteLine("Nu är den kontrollerad och giltig.");
```

```text
isValid == true: False
isValid is null: True
isValid ?? false: False
Nu är den kontrollerad och giltig.
```

Skriv `if (isValid == true)`, inte `if (isValid)`: en `bool?` går inte att använda direkt som villkor, eftersom `null` varken är sant eller falskt. Mer om frågetecken-typer finns i [Null och nullable](nullable.md).

## Namnge booleska variabler

Ett bra booleskt namn går att läsa som en fråga: `isValid`? `hasTreasure`? `canOpenChest`? Börja med `is`, `has` eller `can`, och undvik att namnge dem efter handlingen (`check`, `flag`) eftersom ingen då vet om `true` är bra eller dåligt.

Ett klassiskt användningsområde är flaggan `IsDirty`: har objektet ändrats sedan det skapades, och måste det alltså sparas?

```csharp
class Person
{
    private string _name;
    private int _age;

    public bool IsDirty { get; private set; }

    public Person(string name, int age)
    {
        _name = name;
        _age = age;
        IsDirty = false; // nytt objekt, inget har ändrats
    }

    public string Name
    {
        get => _name;
        set
        {
            if (_name != value)
            {
                _name = value;
                IsDirty = true;
            }
        }
    }

    public int Age
    {
        get => _age;
        set
        {
            if (_age != value)
            {
                _age = value;
                IsDirty = true;
            }
        }
    }
}
```

`private set` gör att bara klassen själv kan sätta flaggan. Utsidan får läsa, aldrig fuska.

```csharp
var person = new Person("Alice", 30);
Console.WriteLine($"Ny person, IsDirty: {person.IsDirty}");
person.Age = 30;
Console.WriteLine($"Samma ålder igen, IsDirty: {person.IsDirty}");
person.Name = "Alicia";
Console.WriteLine($"Nytt namn, IsDirty: {person.IsDirty}");
```

```text
Ny person, IsDirty: False
Samma ålder igen, IsDirty: False
Nytt namn, IsDirty: True
```

## Termer

| Term | Förklaring |
| --- | --- |
| `bool` | Datatyp med två värden: `true` eller `false`. Alias för `System.Boolean`. |
| `bool?` | En bool som även kan vara `null` (okänt). |
| Logiskt uttryck | Ett uttryck som blir sant eller falskt, till exempel `gold >= 100`. |
| Kortslutning | `&&` och `||` slutar utvärdera när svaret redan är givet. |
| Flagga | En `bool` som håller koll på ett tillstånd, till exempel `IsDirty`. |

## Slutsats

Allt från `if` till `while` vilar på en `bool`. Lär dig kombinera dem med `&&`, `||` och `!`, ge dem namn som läses som frågor, och ta `bool?` när "vet inte" är ett giltigt svar.

## Obligatorisk dad joke

Varför älskar programmerare booleans? För de är alltid ärliga: antingen är de sanna eller så är de falska! ;)
