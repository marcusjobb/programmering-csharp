---
title: Protected
description: "Protected är en åtkomstmoderator som gör att en klass, metod eller egenskap är tillgänglig för klassen den är deklarerad i och alla klasser som ärver från…"
parent: Åtkomstmoderator
nav_order: 30
---
# Protected

Protected är en åtkomstmoderator som gör att en klass, metod eller egenskap är tillgänglig för klassen den är deklarerad i och alla klasser som ärver från den.

## Beskrivning

När vi arbetar med Polymorfism kan det vara bra att göra en metod eller egenskap tillgänglig för alla klasser som ärver från en klass. Detta gör vi genom att använda protected.
Protected är som private för alla klasser, utom den som ärver. Klasser kan inte ärva private medlemmar, så detta är det bästa alternativet.

## Exempel

```csharp
using System;

class Person
{
    protected string Name { get; set; }

}

class Student : Person
{
    public Student(string name)
    {
        Name = name;
    }

    public void PrintInfo()
    {
        Console.WriteLine("Student Info: " + Name);
    }
}
```

## Förklaring

I exemplet ovan är Namn propertyn i klassen person låst för alla utom för ärvande klasser, detta gör att Student kan lägga till ett namn och skriva ut det, när inga andra klasser kan.

- [Microsoft - Protected (C# Reference)](https://docs.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/protected)

## Utskrift och en fälla

```csharp
var student = new Student("Kalle");
student.PrintInfo();
// student.Name;   // kompilerar inte: Name är protected
```

```text
Student Info: Kalle
```

Utifrån syns `Name` inte alls, trots att `Student` kan använda den. En fälla till: en underklass kommer bara åt den skyddade medlemmen via *sin egen typ*. Skriver du `public bool Same(Person other) => Name == other.Name;` i `Student` får du

```text
error CS1540: Cannot access protected member 'Person.Name' via a qualifier of type 'Person'; the qualifier must be of type 'Student' (or derived from it)
```

Studenten får alltså titta på sin egen hemlighet, men inte på vilken `Person` som helst. Ta emot en `Student` som parameter i stället, så fungerar det.
