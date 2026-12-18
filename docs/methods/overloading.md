---
title: Överlagring
description: "Metodöverlagring innebär flera metoder med samma namn men olika parametrar. C# väljer rätt version utifrån argumenten. Här ingår också konstruktorer, this/base och skillnaden mot override."
parent: Metoder
nav_order: 40
---
# Överlagring (method overloading)

Metodöverlagring innebär att du har flera metoder med samma namn men olika parametrar. C# väljer rätt version baserat på argumenten du skickar. Du har redan använt det: `Console.WriteLine` tar emot både text, tal och sant eller falskt utan att klaga.

## När du läst detta ska du kunna

- Skriva flera versioner av en metod med samma namn
- Förklara vad som skiljer signaturer åt
- Se när överlagring är ett bättre val än default-parametrar
- Skilja på överlagring (*overloading*) och `override`
- Förklara skillnaden mellan `this(...)` och `base(...)`

## Grundexempel

Metoderna ligger här i en klass, eftersom det är där överlagring hör hemma. (Lokala funktioner, alltså metoder som skrivs direkt i `Program.cs` utan klass, kan **inte** överlagras: kompilatorn svarar `CS0128` när du försöker återanvända namnet.)

```csharp
class Printer
{
    public static void Print(string message)
    {
        Console.WriteLine(message);
    }

    public static void Print(string message, int times)
    {
        for (int i = 0; i < times; i++)
            Console.WriteLine(message);
    }

    public static void Print(string message, ConsoleColor color)
    {
        Console.ForegroundColor = color;
        Console.WriteLine(message);
        Console.ResetColor();
    }
}
```

```csharp
Printer.Print("Hej");                          // version 1
Printer.Print("Hej", 3);                       // version 2
Printer.Print("Hej", ConsoleColor.Green);      // version 3
```

### Output

```
Hej
Hej
Hej
Hej
Hej
```

Den sista raden skrivs ut i grönt i en riktig terminal. Samma metodnamn, tre varianter, och C# väljer rätt automatiskt.

## Samma idé i en klass

Överlagring fungerar lika bra på objektmetoder:

```csharp
class Greeting
{
    public string Greet(string name)
    {
        return $"Hej, {name}!";
    }

    public string Greet(string name, string title)
    {
        return $"God dag, {title} {name}!";
    }

    public string Greet()
    {
        return "Hej på dig!";
    }
}

Greeting g = new Greeting();
Console.WriteLine(g.Greet("Alex"));
Console.WriteLine(g.Greet("Medina", "doktor"));
Console.WriteLine(g.Greet());
```

### Output

```
Hej, Alex!
God dag, doktor Medina!
Hej på dig!
```

## Signaturen avgör vilken som väljs

Signaturen = metodnamn + parametertyper. Returtypen räknas **inte**.

```csharp
class Calculator
{
    public static int Add(int a, int b)          => a + b;
    public static double Add(double a, double b) => a + b;
    public static int Add(int a, int b, int c)   => a + b + c;
}
```

```csharp
Console.WriteLine(Calculator.Add(1, 2));        // int-versionen: 3
Console.WriteLine(Calculator.Add(1.5, 2.5));    // double-versionen: 4
Console.WriteLine(Calculator.Add(1, 2, 3));     // tre-parametrar-versionen: 6
```

## Regler

- Signaturer måste skilja sig i antal *eller* typ på parametrar
- Returtypen ensam gör dem **inte** olika, det blir ett kompileringsfel
- Ordningen av olika typer räknas: `M(int, string)` ≠ `M(string, int)`

```csharp
class Broken
{
    // Kompileringsfel: returtyp skiljer inte signaturer
    public int  Compute(int x) => x * 2;
    public void Compute(int x) { }       // ERROR CS0111
}
```

## Vanligt mönster: förenklade versioner

Bygg en "riktig" version och låt de enklare anropa den:

```csharp
class Mailer
{
    public static void SendEmail(string to, string subject, string body, bool html)
    {
        // faktisk implementering
        Console.WriteLine($"Till {to}: {subject} ({(html ? "html" : "text")}) {body}");
    }

    public static void SendEmail(string to, string subject, string body)
        => SendEmail(to, subject, body, html: false);

    public static void SendEmail(string to, string subject)
        => SendEmail(to, subject, body: "");
}
```

Logiken lever på ett ställe. De kortare versionerna är bara bekväma ingångar.

## .NET använder detta överallt

`Console.WriteLine` har en lång rad överlagrade versioner, bland annat en per grundtyp:

```csharp
Console.WriteLine(42);        // WriteLine(int)
Console.WriteLine(3.14);      // WriteLine(double)
Console.WriteLine(true);      // WriteLine(bool)
Console.WriteLine("text");    // WriteLine(string)
```

## Överlagring eller default-värden?

Båda löser liknande problem, men:

| | Överlagring | Default-värden |
|--|-------------|----------------|
| Olika typer | Ja | Nej |
| Helt olika logik | Ja | Svårt |
| Mindre kod | Nej | Ja |
| Tydlig avsikt | Bra för vitt skilda fall | Bra för "nästan samma" |

Se [Parametrar](parameters.md) för default-värden och namngivna argument.

## Konstruktoröverlagring: samma sak för konstruktorer

En klass kan ha **flera konstruktorer** med olika parametrar. Låt den enkla anropa den fullständiga med `this(...)`, så slipper du skriva samma initiering på två ställen:

```csharp
class Car
{
    public string Brand { get; private set; }
    public int Doors { get; private set; }

    public Car(string brand, int doors)   // full konstruktor
    {
        Brand = brand;
        Doors = doors;
    }

    public Car(string brand)              // förenklad: 4 dörrar som standard
        : this(brand, 4) { }
}
```

Mer om det finns på sidan [Konstruktoröverlagring](../oop/constructor-overloading.md).

## `this(...)` och `base(...)`

| | `this(...)` | `base(...)` |
|---|---|---|
| **Anropar** | Konstruktor i **samma klass** | Konstruktor i **basklassen** |
| **Används för** | Konstruktoröverlagring | Arv |

```csharp
class ElectricCar : Car
{
    public ElectricCar(string brand) : base(brand, 4) { }  // base: basklassens konstruktor
}
```

`this` = annan konstruktor i mig själv. `base` = konstruktorn hos min förälder. Arv förklaras på sidan [Arv](../oop/inheritance.md).

## `base.Metod()`: bygg vidare i stället för att ersätta

Ibland vill du inte *ersätta* basklassens metod utan *utöka* den:

```csharp
class Animal
{
    public string Name { get; private set; }

    public Animal(string name) { Name = name; }

    public virtual void Present()
    {
        Console.WriteLine($"Jag heter {Name}.");
    }
}

class Dog : Animal
{
    public Dog(string name) : base(name) { }

    public override void Present()
    {
        base.Present();                            // kör Animals version först
        Console.WriteLine("Och jag är en hund!");  // lägg till mer
    }
}

new Dog("Fido").Present();
```

### Output

```
Jag heter Fido.
Och jag är en hund!
```

Utan `base.Present()` måste du skriva om hela presentationen i varje subklass. Med den ligger logiken på ett ställe och subklassen lägger bara till det som är specifikt. Ändrar du basklassen uppdateras alla subklasser automatiskt.

## Överlagring är inte override

De två förväxlas ofta, men de är olika saker:

| | Överlagring (*overloading*) | Override |
|---|---|---|
| **Vad?** | Samma namn, olika parametrar | Samma signatur, ny implementation |
| **Var?** | Samma klass | Subklass |
| **Nyckelord** | Inget extra | `virtual` + `override` |

Överlagring betyder "metoden kan ta emot olika saker". Override betyder "subklassen gör det annorlunda". Ett vanligt exempel på override är [`ToString()`](../oop/to-string.md), som alla klasser ärver från `object`.

## TL;DR

Samma metodnamn, olika parametrar. C# väljer version baserat på argumenten. Logiken för "det grundliga" bör ligga i en version och övriga anropar den. Returtypen ensam skiljer inte signaturer. Överlagring ≠ override.

## Övning

🟢 Skriv tre överlagrade metoder `Area`: en med en `double side` (kvadrat), en med `double width, double height` (rektangel) och en med `double radius, bool isCircle` (cirkel, med `Math.PI`). Skriv ut `Area(3)`, `Area(2, 5)` och `Area(1, true)` med två decimaler.

<details markdown="block">
<summary>Lösningsförslag</summary>

```csharp
class Shapes
{
    public static double Area(double side) => side * side;
    public static double Area(double width, double height) => width * height;
    public static double Area(double radius, bool isCircle) => Math.PI * radius * radius;
}
```

```csharp
using System.Globalization;

Console.WriteLine(Shapes.Area(3).ToString("F2", CultureInfo.InvariantCulture));
Console.WriteLine(Shapes.Area(2, 5).ToString("F2", CultureInfo.InvariantCulture));
Console.WriteLine(Shapes.Area(1, true).ToString("F2", CultureInfo.InvariantCulture));
```

Utskrift:

```
9.00
10.00
3.14
```

En bättre design är tre metoder med olika namn (`SquareArea`, `RectangleArea`, `CircleArea`). Den där `bool`-parametern är bara där för att tvinga fram en egen signatur, och det är ett tecken på att överlagring inte passade här.

</details>

## Nästa steg

[Parametrar](parameters.md) · [Konstruktoröverlagring](../oop/constructor-overloading.md) · [Testa dig själv](test-yourself.md)
