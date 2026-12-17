---
title: StringJoiner / string.Join
description: "string.Join sätter ihop en lista med en avgränsare mellan varje element, och du slipper det sista kommatecknet."
parent: Variabler
nav_order: 250
---
# StringJoiner / string.Join

Du har en lista med namn och vill skriva ut dem med komma emellan. Skriver du det för hand i en loop hamnar du alltid i samma pyssel: ett kommatecken för mycket, sist. `string.Join` löser det på en rad.

## När du läst detta ska du kunna

- Slå ihop en lista, array eller `IEnumerable` med `string.Join`
- Välja avgränsare och lägga till prefix och suffix
- Hantera en tom lista
- Veta när `string.Join` är rätt och när `StringBuilder` är det

## TL;DR

`string.Join(", ", items)` returnerar en sträng med alla element, avskilda med `", "`. Det fungerar med strängar, tal och allt annat som går att skriva ut. Prefix och suffix lägger du till själv med interpolation.

## Tänk pärlor på ett snöre

`string.Join` binder ihop flera pärlor (element) på en tråd (avgränsaren) till ett smycke av ord.

```csharp
string[] crew = { "Revan", "Basila Shan", "Carth Onasi", "HK-47", "Mission Vao", "Zaalbar", "Darth Traya" };
// Revan: I am Revan reborn, and before me you are nothing!
// HK-47: Query: What is it you wish, meatbag?
// Zaalbar: Rrrraaargh!

string result = string.Join(", ", crew);
Console.WriteLine(result);
```

```text
Revan, Basila Shan, Carth Onasi, HK-47, Mission Vao, Zaalbar, Darth Traya
```

Inget mer pill för att bli av med det sista kommatecknet.

## Vad kan jag skicka in?

Allt som går att loopa över, och även tal. Elementen görs om till text med `ToString()`:

```csharp
var fruits = new List<string> { "Äpple", "Banan", "Apelsin" };
Console.WriteLine(string.Join(", ", fruits));                    // Äpple, Banan, Apelsin
Console.WriteLine(string.Join(" | ", new[] { 3, 1, 4, 1, 5 }));  // 3 | 1 | 4 | 1 | 5
Console.WriteLine(string.Join('-', "a", "b", "c"));              // a-b-c
```

Kombinera gärna med LINQ för att välja ut vilka som ska med:

```csharp
Console.WriteLine(string.Join(", ", fruits.Where(f => f.Contains('n'))));   // Banan, Apelsin
```

`null` i listan blir en tom sträng (`a, , c`), så det kraschar inte.

## Coola användningsområden

Ett vanligt användningsområde är att bygga text av kolumnnamn:

```csharp
string[] columns = { "Name", "Species", "HomePlanet" };
string sql = $"SELECT {string.Join(", ", columns)} FROM Jedi";
Console.WriteLine(sql);
```

```text
SELECT Name, Species, HomePlanet FROM Jedi
```

**Obs:** gör det bara med namn som du själv skrivit i koden. Bygger du SQL av text som användaren skrivit in (till exempel ett namn i en `WHERE`) öppnar du för SQL-injection. Då använder du parametrar, se [SQL](../sql/index.md).

Sökvägar ska du inte skarva ihop med `Join` utan med `Path.Combine`, som sköter snedstrecken åt dig:

```csharp
string user = "Kyp Durron";
string log = "7 BoE"; // 7 år efter slaget om Endor
string path = Path.Combine("/user", user, "documents", "diary", "Log", log + ".txt");
Console.WriteLine(path);
Console.WriteLine("Kära dagbok, idag såg jag Exar Kuns spöke :-O");
```

```text
/user/Kyp Durron/documents/diary/Log/7 BoE.txt
Kära dagbok, idag såg jag Exar Kuns spöke :-O
```

## Prefix och suffix

Det finns ingen inbyggd inställning för text före och efter listan. Du skriver den själv runt anropet:

```csharp
Console.WriteLine($"[{string.Join(", ", fruits)}]");   // [Äpple, Banan, Apelsin]
```

## Tom lista

En tom lista ger en tom sträng. Vill du ha ett eget meddelande kontrollerar du själv:

```csharp
var none = new List<string>();
Console.WriteLine("[" + string.Join(", ", none) + "]");                                // []
Console.WriteLine(none.Count > 0 ? string.Join(", ", none) : "Inga frukter tillgängliga");
```

## Funktioner

| Funktion | Beskrivning | Exempel | Resultat |
| --- | --- | --- | --- |
| `string.Join(string, IEnumerable<string>)` | Sätter ihop en samling | `string.Join(", ", fruits)` | `Äpple, Banan, Apelsin` |
| `string.Join<T>(string, IEnumerable<T>)` | Samma för vilken typ som helst | `string.Join("-", new[] { 1, 2, 3 })` | `1-2-3` |
| `string.Join(char, params string[])` | Ett tecken som avgränsare | `string.Join('-', "a", "b", "c")` | `a-b-c` |
| `.Length` | Längden på resultatet | `string.Join(", ", fruits).Length` | `21` |
| `string.Concat(...)` | Sätter ihop utan avgränsare | `string.Concat("a", "b", "c")` | `abc` |
| `sb.AppendJoin(sep, items)` | Samma som `Join`, rakt in i en `StringBuilder` | `sb.AppendJoin(", ", crew.Take(3))` | `Revan, Basila Shan, Carth Onasi` |

Behöver du bygga text i flera steg, i en loop, tar du [StringBuilder](stringbuilder.md). Har du redan en samling och vill ha den som en rad är `string.Join` kortare och lättare att läsa.

## Slutsats

Så där har ni det. `string.Join` är det enklaste verktyget för att göra en lista till en rad: ett anrop, en avgränsare, inga hängande kommatecken.

## Obligatorisk dad joke

Varför gillar programmerare `string.Join`? För att den alltid vet var man ska sätta kommatecknen!
