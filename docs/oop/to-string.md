---
title: ToString-override
description: "Alla klasser i C# ärver från object och får en ToString() som bara returnerar typnamnet. Genom att skriva över den styr du hur objektet visas som text."
parent: Objektorienterad programmering (OOP)
nav_order: 70
---
# ToString — override av basobjektets metod

Alla klasser i C# ärver från `object`. Det ger alla objekt en `ToString()`-metod — men standardversionen returnerar bara typnamnet. Genom att overrida den kan du styra hur ditt objekt visas som text.

## När du läst detta ska du kunna

- Förklara varför alla klasser har `ToString()`
- Skriva en `override` av `ToString()` i en klass
- Använda `ToString()` implicit via `Console.WriteLine` och stränginterpolation
- Förklara när `ToString()` är användbart i felsökning
- Skriva `Equals` och `GetHashCode` som hör ihop

## Standardbeteendet

Utan override returnerar `ToString()` klassens fullständiga typnamn.

```csharp
public class Car
{
    public string Brand { get; set; }
    public int    Year    { get; set; }
}

var car = new Car { Brand = "Volvo", Year = 2020 };
Console.WriteLine(car.ToString());  // Car
Console.WriteLine(car);             // Car (anropar ToString() automatiskt)
```

### Output

```
Car
Car
```

Inte speciellt informativt.

## Override av ToString

Lägg till `override ToString()` för att styra utskriften.

```csharp
public class Car
{
    public string Brand { get; set; }
    public int    Year    { get; set; }

    public override string ToString()
    {
        return $"{Brand} ({Year})";
    }
}

var car = new Car { Brand = "Volvo", Year = 2020 };
Console.WriteLine(car);             // Volvo (2020)
Console.WriteLine($"Bilen: {car}"); // Bilen: Volvo (2020)
```

### Output

```
Volvo (2020)
Bilen: Volvo (2020)
```

## Vanliga användningsfall

`ToString()` anropas implicit av:
- `Console.WriteLine(object)`
- Stränginterpolation `$"... {object} ..."`
- Debuggern i Visual Studio / Rider (hover-tooltip visar ToString)
- `string.Format`, `StringBuilder.Append`, m.fl.

Det gör override av `ToString()` till ett enkelt och kraftfullt verktyg för felsökning.

## Exempel: flera klasser

```csharp
public class Product
{
    public string Name  { get; set; }
    public double Price  { get; set; }

    public override string ToString() => $"{Name} — {Price:C}";
}

public class Person
{
    public string FirstName { get; set; }
    public string LastName { get; set; }
    public int    Age { get; set; }

    public override string ToString() => $"{FirstName} {LastName} ({Age} år)";
}

var p = new Product { Name = "Kaffemaskin", Price = 499.0 };
var u = new Person  { FirstName = "Anna", LastName = "Svensson", Age = 32 };

Console.WriteLine(p);   // Kaffemaskin — 499,00 kr
Console.WriteLine(u);   // Anna Svensson (32 år)
```

### Output

```
Kaffemaskin — 499,00 kr
Anna Svensson (32 år)
```

Har du fått `MittProjekt.Person` utskrivet i stället för ett namn? Välkommen i klubben, här är botemedlet.

## Equals och GetHashCode hör ihop

`ToString()` är inte den enda metoden alla klasser ärver från `object`. Två `Car`-objekt med samma innehåll är inte "samma sak" för C#: `==` på en vanlig klass jämför **referenser**, och standardversionen av `Equals` gör det också. Vill du jämföra innehåll skriver du över `Equals`, och då **ska** du skriva över `GetHashCode` också, annars beter sig `HashSet` och `Dictionary` konstigt.

```csharp
public class Car
{
    public string Brand { get; set; } = "";
    public int Year { get; set; }

    public override bool Equals(object? obj) =>
        obj is Car other && Brand == other.Brand && Year == other.Year;

    public override int GetHashCode() => HashCode.Combine(Brand, Year);
}
```

Regeln: två objekt som är `Equals` ska ha samma `GetHashCode`. Då hittar en `HashSet` dubbletterna:

```csharp
var car  = new Car { Brand = "Volvo", Year = 2020 };
var same = new Car { Brand = "Volvo", Year = 2020 };

Console.WriteLine(car == same);        // False — olika objekt i minnet
Console.WriteLine(car.Equals(same));   // True — samma innehåll

var cars = new HashSet<Car> { car, same };
Console.WriteLine(cars.Count);         // 1
```

Utan override av `Equals` och `GetHashCode` hade `cars.Count` blivit 2. Samma sak händer med en klass som aldrig fått dem:

```csharp
var bad = new HashSet<NoEquals> { new NoEquals { Name = "Kalle" }, new NoEquals { Name = "Kalle" } };
Console.WriteLine(bad.Count);          // 2
```

Skriver du bara datahållare behöver du inte göra något av detta för hand: en [record](../data-structures/records.md) får `ToString`, `Equals` och `GetHashCode` baserade på innehållet automatiskt, och skriver ut `CarRecord { Brand = Volvo, Year = 2020 }` utan att du skrivit en rad.

## TL;DR

- Alla klasser ärver `ToString()` från `object`
- Standardversionen returnerar typnamnet — inte så användbart
- Skriv `public override string ToString()` för att styra hur objektet visas
- Anropas automatiskt av `Console.WriteLine`, stränginterpolation och debuggern
- Skriver du över `Equals`, skriv över `GetHashCode` också
- En `record` gör alla tre åt dig
