---
title: LINQ
description: "LINQ är ett av C#:s kraftfullaste verktyg. Det låter dig filtrera, transformera och aggregera samlingar med en konsekvent syntax — oavsett om du jobbar…"
parent: Datastrukturer
nav_order: 130
---
# LINQ — Language Integrated Query

LINQ är ett av C#:s kraftfullaste verktyg. Det låter dig filtrera, transformera och aggregera samlingar med en konsekvent syntax — oavsett om du jobbar med listor, arrayer, databaser eller XML.

## När du läst detta ska du kunna

- Använda `Where`, `Select`, `OrderBy`, `GroupBy`, `First`, `Any`, `Count`
- Kedja LINQ-metoder (method chaining)
- Förstå skillnaden mellan lazy evaluation och `ToList()`
- Skriva LINQ mot egna klasser

## Grundläggande metoder

```csharp
var number = new List<int> { 5, 2, 8, 1, 9, 3, 7, 4, 6 };
```

### Where — filtrera

```csharp
var large = number.Where(t => t > 5).ToList();
// [8, 9, 7, 6]
```

### Select — transformera

```csharp
var squares = number.Select(t => t * t).ToList();
// [25, 4, 64, 1, 81, 9, 49, 16, 36]
```

### OrderBy / OrderByDescending

```csharp
var sorted   = number.OrderBy(t => t).ToList();
// [1, 2, 3, 4, 5, 6, 7, 8, 9]

var reverse     = number.OrderByDescending(t => t).ToList();
// [9, 8, 7, 6, 5, 4, 3, 2, 1]
```

### Aggregat

```csharp
Console.WriteLine(number.Sum());      // 45
Console.WriteLine(number.Max());      // 9
Console.WriteLine(number.Min());      // 1
Console.WriteLine(number.Average());  // 5
Console.WriteLine(number.Count());    // 9
```

### First / Last / Single

```csharp
Console.WriteLine(number.First());               // 5
Console.WriteLine(number.First(t => t > 7));     // 8
Console.WriteLine(number.Last());                // 6
Console.WriteLine(number.FirstOrDefault(t => t > 100));  // 0 (default int)
```

### Any / All / Contains

```csharp
Console.WriteLine(number.Any(t => t > 8));    // True
Console.WriteLine(number.All(t => t > 0));    // True
Console.WriteLine(number.Contains(7));         // True
```

## LINQ mot egna klasser

```csharp
public class Student
{
    public string Name  { get; set; }
    public int    Grade { get; set; }
}

var students = new List<Student>
{
    new() { Name = "Anna",  Grade = 5 },
    new() { Name = "Björn", Grade = 3 },
    new() { Name = "Clara", Grade = 5 },
    new() { Name = "David", Grade = 4 },
};

// Alla med betyg 5, sorterade på namn
var topList = students
    .Where(s => s.Grade == 5)
    .OrderBy(s => s.Name)
    .Select(s => s.Name)
    .ToList();

foreach (var name in topList)
    Console.WriteLine(name);
```

### Output

```
Anna
Clara
```

## GroupBy — gruppera

```csharp
var grupperadePerBetyg = students
    .GroupBy(s => s.Grade)
    .OrderByDescending(g => g.Key);

foreach (var group in grupperadePerBetyg)
{
    Console.Write($"Betyg {group.Key}: ");
    Console.WriteLine(string.Join(", ", group.Select(s => s.Name)));
}
```

### Output

```
Betyg 5: Anna, Clara
Betyg 4: David
Betyg 3: Björn
```

## Take och Skip — paginering

```csharp
var page1 = students.OrderBy(s => s.Name).Take(2).Select(s => s.Name).ToList();
// [Anna, Björn]
var page2 = students.OrderBy(s => s.Name).Skip(2).Take(2).Select(s => s.Name).ToList();
// [Clara, David]
```

## Distinct, Union, Intersect och Except

```csharp
var med = new List<int> { 1, 2, 2, 3, 3, 3 };
var unique = med.Distinct().ToList();  // [1, 2, 3]

var a = new List<int> { 1, 2, 3 };
var b = new List<int> { 3, 4, 5 };

a.Union(b);      // [1, 2, 3, 4, 5]  alla, utan dubbletter
a.Intersect(b);  // [3]               bara de som finns i båda
a.Except(b);     // [1, 2]            de i a som inte finns i b
```

Det är mängdlära i tre metodanrop. Vill du ha med dubbletterna använder du `Concat` i stället för `Union`.

## Lazy evaluation — viktigt!

LINQ-frågor körs **inte** förrän du itererar över resultatet. `ToList()` tvingar exekvering direkt.

```csharp
var question = number.Where(t => t > 5);  // ingen beräkning än

number.Add(99);

var result = question.ToList();  // körs nu — 99 är med!
```

Anropa alltid `ToList()` (eller `ToArray()`, `ToDictionary()`) när du vill ha ett fast resultat.

Det syns tydligt om du lägger en utskrift inne i frågan:

```csharp
var question2 = new[] { "a", "b", "c" }
    .Where(s => { Console.WriteLine($"Where {s}"); return true; })
    .Select(s => { Console.WriteLine($"Select {s}"); return s; });

Console.WriteLine("Frågan är skriven, inget har hänt");
Console.WriteLine(question2.First());
```

### Output

```
Frågan är skriven, inget har hänt
Where a
Select a
a
```

Bara `a` behandlades. Så fort `First()` hade sitt svar slutade frågan jobba. Och den körs om från början varje gång du itererar över den, så en dyr fråga som används flera gånger ska materialiseras med `ToList()`.

## Snabbreferens

| Metod | Vad den gör |
|-------|-------------|
| `Where(x => ...)` | Filtrera — behåll de som matchar |
| `Select(x => ...)` | Transformera — ny form på varje element |
| `OrderBy` / `OrderByDescending` | Sortera |
| `GroupBy(x => ...)` | Gruppera i nycklar |
| `First` / `Last` / `Single` | Hämta ett element (kastar om inte hittat) |
| `FirstOrDefault` | Hämta ett element eller default |
| `Any` / `All` | Finns något / gäller det alla? |
| `Count` / `Sum` / `Max` / `Min` / `Average` | Aggregera |
| `Take(n)` / `Skip(n)` | Paginering |
| `Distinct()` | Ta bort dubbletter |
| `ToList()` | Materialisera resultatet |

## Join — koppla ihop samlingar

`Join` kombinerar två samlingar baserat på en gemensam nyckel, precis som ett INNER JOIN i SQL. Du anger nyckeln på vardera sidan och en funktion som bygger ihop varje träffpar:

```csharp
var orders = new List<(int CustomerId, string Product)>
{
    (1, "Laptop"),
    (2, "Mus"),
    (1, "Tangentbord")
};

var customers = new List<(int Id, string Name)>
{
    (1, "Anna"),
    (2, "Björn"),
    (3, "Clara")
};

var result = customers.Join(orders,
    customer => customer.Id,
    order    => order.CustomerId,
    (customer, order) => (customer.Name, order.Product));

foreach (var (name, product) in result)
    Console.WriteLine($"{name}: {product}");
```

### Output

```
Anna: Laptop
Anna: Tangentbord
Björn: Mus
```

`Clara` är inte med, eftersom INNER JOIN bara returnerar matchande rader.

## LeftJoin — alla från vänster sida

Vill du ha med Clara trots att hon inte har några ordrar? Då använder du `LeftJoin` (nytt i .NET 10). Saknar ett element en matchning på högersidan skickas `default` in som högerelement:

```csharp
var withAll = customers.LeftJoin(orders,
    customer => customer.Id,
    order    => order.CustomerId,
    (customer, order) => (customer.Name, order.Product));

foreach (var (name, product) in withAll)
    Console.WriteLine($"{name}: {product ?? "(inget köp)"}");
```

### Output

```
Anna: Laptop
Anna: Tangentbord
Björn: Mus
Clara: (inget köp)
```

`RightJoin` är spegelbilden. En `FullJoin` finns inte i LINQ, men du får samma resultat genom att lägga samlingarna i varsin `Dictionary` och gå igenom unionen av nycklarna:

```csharp
var left  = new List<(int Id, string Name)> { (1, "Anna"), (2, "Björn"), (3, "Clara") };
var right = new List<(int Id, string City)> { (2, "Göteborg"), (3, "Stockholm"), (4, "Malmö") };

var l = left.ToDictionary(x => x.Id);
var r = right.ToDictionary(x => x.Id);

foreach (var id in l.Keys.Union(r.Keys).Order())
{
    var name = l.TryGetValue(id, out var n) ? n.Name : "(ingen)";
    var city = r.TryGetValue(id, out var c) ? c.City : "(ingen stad)";
    Console.WriteLine($"{id}: {name} — {city}");
}
```

### Output

```
1: Anna — (ingen stad)
2: Björn — Göteborg
3: Clara — Stockholm
4: (ingen) — Malmö
```

| Join-typ | Så gör du |
|----------|-----------|
| INNER JOIN | `Join` |
| LEFT JOIN | `LeftJoin` (.NET 10) |
| RIGHT JOIN | `RightJoin` (.NET 10) |
| FULL JOIN | Två `Dictionary` och unionen av nycklarna |
| Vänster sida med en grupp träffar per rad | `GroupJoin` |

Behöver du joina stora mängder data är det oftast databasens jobb, inte LINQ:s. Se [kapitlet om SQL](../sql/index.md).

Glöm inte att frågan inte körs förrän du ber om svaret. Lurigt första gången, grymt sen.

## OfType — filtrera på typ

I en lista med en basklass eller ett interface ligger objekt av olika slag. `OfType<T>()` plockar ut dem som är av typen `T`:

```csharp
List<Character> scene = new List<Character>
{
    new Hero("Mira", 100),
    new Monster("Gruff", 60),
    new Wizard("Zelda", 70)     // Wizard implementerar IHealer
};

foreach (Hero h in scene.OfType<Hero>())
    Console.WriteLine($"Hjälte: {h.Name}");

foreach (IHealer healer in scene.OfType<IHealer>())
    healer.Heal(scene[0]);
```

Det fungerar lika bra på en klass som på ett [interface](../oop/inheritance.md). Resultatet är redan rätt typ, så du slipper både `is` och cast.

## TL;DR

LINQ = deklarativt arbete med samlingar. `Where` filtrerar, `Select` transformerar, `OrderBy` sorterar, aggregatmetoderna räknar ihop. Kedja metoderna för läsbar, kompakt kod. Kom ihåg `ToList()` när du vill ha ett fast resultat.
