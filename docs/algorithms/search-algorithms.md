---
title: Sökalgoritmer
description: "Hur hittar du ett värde i en samling utan att kontrollera varje element i onödan? Det är frågan sökalgoritmer svarar på."
parent: Algoritmer
nav_order: 20
---

# Sökalgoritmer

Hur hittar du ett värde i en samling utan att kontrollera varje element i onödan? Det är frågan sökalgoritmer svarar på.

## TL;DR

- Linjär sökning: gå ett steg i taget — `O(n)`. Enkel, ingen krav på ordning.
- Binär sökning: halvera möjlighetsrymden varje steg — `O(log n)`. Kräver sorterad lista.
- Välj strategi utifrån hur ofta du söker och om listan är sorterad.

---

## Linjär sökning

Gå igenom varje element tills du hittar rätt.

```csharp
public static int LinearSearching<T>(IEnumerable<T> source, T goal)
    where T : IEquatable<T>
{
    int index = 0;
    foreach (var item in source)
    {
        if (item.Equals(goal))
            return index;
        index++;
    }
    return -1;
}
```

**Komplexitet:** `O(n)` — varje element besöks som mest en gång.

Välj linjär sökning när:
- Listan är kort (under ~50 element).
- Du söker i en ström du inte kan hoppa i (fil rad för rad, nätverkspaket).
- Listan är osorterad och du inte vill sortera.

---

## Binär sökning

Avfärda halva listan i varje steg. Fungerar bara på sorterade listor.

```csharp
public static int BinarySearching<T>(IList<T> source, T goal)
    where T : IComparable<T>
{
    int left = 0;
    int right = source.Count - 1;

    while (left <= right)
    {
        int mitt = left + ((right - left) / 2); // undviker overflow
        int comparison = source[mitt].CompareTo(goal);

        if (comparison == 0) return mitt;
        if (comparison < 0) left = mitt + 1;
        else right = mitt - 1;
    }

    return -1;
}
```

**Komplexitet:** `O(log n)` — 1 miljon element kräver max 20 jämförelser.

Välj binär sökning när:
- Listan är sorterad och förändras sällan.
- Du söker upprepade gånger i samma data.
- Svaret måste komma snabbt.

---

## Prova båda på en sorterad lista

```csharp
var names = new List<string> { "Anna", "Kalle", "Pelle", "Sara" };

Console.WriteLine(LinearSearching(names, "Pelle"));   // 2
Console.WriteLine(BinarySearching(names, "Kalle"));   // 1
Console.WriteLine(BinarySearching(names, "Zorro"));   // -1
```

Linjär sökning går igenom listan från början och hittar `Pelle` på index 2. Binär sökning startar i mitten, avfärdar halva listan och hittar `Kalle` på index 1. `Zorro` finns inte, och då returnerar `BinarySearching` `-1`.

## Gissa talet — binär sökning i praktiken

Du har säkert spelat "jag tänker på ett tal mellan 1 och 100, gissa vilket" — antingen som spelare eller som
programmerare som byggt spelet. Om du gissade slumpmässigt gjorde du en linjär sökning. Men gissade du på
*mitten* av det som var kvar varje gång ("50... för högt... 25... för lågt... 37...") körde du binär sökning
för hand, utan att veta om det.

Vänder vi på spelet — datorn ska gissa **ditt** tal så snabbt som möjligt — blir det uppenbart att det är
exakt samma algoritm som `BinarySearching` ovan:

```csharp
int min = 1;
int max = 100;
int attempts = 0;

while (min <= max)
{
    attempts++;
    int guess = min + (max - min) / 2; // samma halvering som mitt i BinarySearching

    Console.Write($"Försök {attempts}: Är talet {guess}? (h=högre, l=lägre, r=rätt) ");
    string answer = Console.ReadLine();

    if (answer == "r")
    {
        Console.WriteLine($"Hittade det på {attempts} försök.");
        break;
    }
    else if (answer == "h") min = guess + 1;
    else max = guess - 1;
}
```

Med tal mellan 1 och 100 behöver datorn **aldrig** fler än 7 försök (2⁷ = 128 ≥ 100), oavsett vilket tal du
väljer — samma `O(log n)` som i teorin ovan, fast som ett samtal i stället för en sökning i en array. Vi lät
en testkörning gissa varje tal från 1 till 100: värsta fallet blev 7 försök. Jämför
med en spelare som gissar slumpmässigt: den kan i värsta fall behöva 100 försök.

---

## Snabbguide

| Situation                            | Algoritm         | Kommentar                                        |
|--------------------------------------|------------------|--------------------------------------------------|
| Lista med < 50 element               | Linjär           | Inte värt att sortera för en sökning              |
| Stort sorterat register              | Binär            | Logaritmisk tid, bäst vid återkommande sökningar |
| Data uppdateras ofta                 | Linjär / HashSet | Binär kräver omsortering vid varje ändring        |
| Söker i ström (fil, nätverk)         | Linjär           | Kan inte hoppa i ett flöde                        |
| Behöver alla träffar, inte bara en   | Linjär           | Binär hittar bara en matchning                    |

---

## Använd ramverket

Du behöver sällan rulla eget:

```csharp
var nameList = new List<string> { "Anna", "Kalle", "Pelle", "Sara" };
nameList.Sort(); // Sortera först!

int index = nameList.BinarySearch("Kalle");
// index >= 0 → hittades; annars bitwise complement av insättningspunkten

// För existenskontroll: byt List mot HashSet
var name = new HashSet<string> { "Anna", "Kalle", "Pelle", "Sara" };
bool exists = name.Contains("Kalle"); // O(1)
```

---

### Hittas inte värdet?

`List<T>.BinarySearch` och `Array.BinarySearch` skiljer sig från vår egen version på en punkt: hittas inte värdet får du inte `-1` utan **bitwise complement** (`~`) av den plats där värdet skulle ha stått. Då kan du använda svaret för att sätta in värdet på rätt ställe:

```csharp
var nameList = new List<string> { "Sara", "Anna", "Pelle", "Kalle" };
nameList.Sort();   // Anna, Kalle, Pelle, Sara

Console.WriteLine(nameList.BinarySearch("Kalle"));   // 1

int missing = nameList.BinarySearch("Lisa");
Console.WriteLine(missing);                          // -3
Console.WriteLine(~missing);                         // 2 — "Lisa" ska in på index 2

int[] numbers = { 1, 3, 5, 7, 9 };
Console.WriteLine(Array.BinarySearch(numbers, 7));   // 3
```

Är resultatet negativt: `~resultat` är insättningspunkten. Java gör samma sak fast med formeln `-(insättningspunkt) - 1`.

Har du slagit upp ett ord i en pappersordbok? Du öppnade mitt i och bläddrade åt rätt håll. Binär sökning, utan att du visste om det.

## Vanliga misstag

- **Glömmer att sortera** innan binär sökning — resultatet är odefinierat.
- **Halverar fel**: `(left + right) / 2` kan overflowa för stora int-värden. Använd `left + ((right - left) / 2)`.
- **Upprepar linjär sökning** på stora listor — varje anrop kostar `O(n)`. Sortera en gång och sök binärt, eller använd `Dictionary`/`HashSet`.
- **Rätt jämförelselogik**: typen måste implementera `IComparable<T>`, eller skicka in en `Comparer<T>`.

---

## Vidare

- LINQ-metoderna `FirstOrDefault`, `SingleOrDefault`, `Any` använder linjär logik under huven.
- `Span<T>` och `ReadOnlySpan<T>` minskar allokeringar i prestandakritiska sökningar.
- B-träd och tries är datastrukturer som har sökning inbyggt i sin uppbyggnad — relevanta när samlingar växer till miljoner element.

---

## Övningar

1. Implementera linjär sökning som returnerar **alla** index där ett värde förekommer (inte bara det första).
2. Skriv en binär sökning som tar en `Comparison<T>` som parameter, så att du kan söka i både stigande och fallande listor.
3. Bygg en hjälpklass som automatiskt väljer sökstrategi baserat på listans storlek och om den är sorterad.
