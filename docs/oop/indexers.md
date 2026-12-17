---
title: Indexers
description: "En indexer gör att ett objekt kan slås upp med hakparenteser, precis som en array. Klassen bestämmer själv vad som händer bakom lådan."
parent: Objektorienterad programmering (OOP)
nav_order: 90
---
# Indexers

Med en array skriver du `books[0]`. Med en `List<T>` likadant, och med en `Dictionary` skriver du `ages["Ada"]`. Går det att få samma skrivsätt på en egen klass? Ja, med en **indexer**.

En indexer är registret till din klass. Du slår upp med en nyckel i `[ ]`, och klassen bestämmer vad som händer bakom lådan.

## När du läst detta ska du kunna

- Skriva en indexer med `this[...]` i en klass
- Lägga kontroller i `get` och `set`
- Använda en annan indexartyp än `int`, och flera index
- Veta var siffran på sista platsen kommer ifrån

## Använd objektet som en array

Tänk dig en bokhylla med fem platser:

```csharp
class Shelf
{
    private readonly string[] books = new string[5];

    public string this[int index]
    {
        get => books[index];
        set => books[index] = value;
    }
}

var shelf = new Shelf();
shelf[0] = "Clean Code";
Console.WriteLine(shelf[0]);   // Clean Code
```

`this[int index]` är själva indexern. `get` körs när du läser `shelf[0]` och `set` körs när du skriver `shelf[0] = ...`. Variabeln `value` är det som står till höger om likhetstecknet, precis som i en [property](properties.md).

Koden som använder klassen blir lika kort som om det vore en lista. Men klassen bestämmer själv vad som händer.

## Kontroll i get och set

Utan kontroll kraschar `shelf[7]` med `IndexOutOfRangeException`. Låt klassen sköta det:

```csharp
public string this[int index]
{
    get
    {
        if (index < 0 || index >= books.Length)
            return "Ingen hylla här";
        return books[index];
    }
    set
    {
        if (index < 0 || index >= books.Length)
            Console.WriteLine("Ingen plats med det numret");
        else
            books[index] = value;
    }
}
```

```csharp
var shelf = new Shelf();
shelf[0] = "Clean Code";
shelf[7] = "Pragmatic Programmer";   // utanför hyllan

Console.WriteLine(shelf[0]);         // Clean Code
Console.WriteLine(shelf[7]);         // Ingen hylla här
```

### Output

```
Ingen plats med det numret
Clean Code
Ingen hylla här
```

`books.Length` är 5, och platserna är 0 till 4. Kontrollen sitter i klassen, så ingen kan krascha den, oavsett var i programmet de försöker.

## Index som inte är heltal

En indexer behöver inte ta en `int`. Vilken typ som helst går bra:

```csharp
class Register
{
    private readonly Dictionary<string, int> ages = new();

    public int this[string name]
    {
        get => ages.GetValueOrDefault(name, -1);
        set => ages[name] = value;
    }
}

var reg = new Register();
reg["Ada"] = 36;
Console.WriteLine(reg["Ada"]);   // 36
Console.WriteLine(reg["Bob"]);   // -1
```

Här slår `reg["Bob"]` upp ett namn som saknas och får `-1` tillbaka i stället för ett undantag. Det är klassens regel, inte anroparens.

## Flera index

Du kan ta emot fler än ett index, till exempel för ett rutnät:

```csharp
class Grid
{
    private readonly char[,] cells;

    public Grid(int width, int height) => cells = new char[width, height];

    public char this[int x, int y]
    {
        get => cells[x, y];
        set => cells[x, y] = value;
    }
}

var grid = new Grid(3, 2);
grid[2, 1] = 'X';
Console.WriteLine(grid[2, 1]);   // X
```

## Proffsens tips: sista platsen är Length - 1

En bokhylla med fem hyllplan. De heter 0, 1, 2, 3 och 4. Det finns inget hyllplan 5, fast hyllan har fem platser.

```csharp
books[books.Length - 1]   // sista platsen
books[books.Length]       // IndexOutOfRangeException
```

`Length` är **antalet** platser, inte numret på den sista. Fråga först om platsen finns, använd den sen.

## Se även

Går det att lägga till en indexer på en klass du inte äger? Det går, se [Extension indexers](../methods/extension-indexers.md).

## TL;DR

- En indexer är `this[...]` i en klass.
- Den gör ett objekt indexerbart, precis som en array.
- Indexet kan vara vilken typ som helst, och du kan ha flera.
- Lägg kontroller i klassen, inte i anroparen.
