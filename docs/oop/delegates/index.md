---
title: Delegater
description: "En delegat är en typ som refererar till metoder med en viss signatur. Det gör det möjligt att skicka en metod som argument till en annan metod."
parent: Objektorienterad programmering (OOP)
nav_order: 140
has_children: True
---
# Delegater

Delegater är en typ av referenstyp som kan användas för att referera till metoder med en viss signatur. Detta gör det möjligt för oss att skapa metoder som kan ta emot andra metoder som argument. Detta är användbart när vi vill skapa metoder som kan användas för att utföra olika uppgifter beroende på vilken metod som skickas in som argument.

Knasigt va! Du kan skicka metoder som argument till andra metoder. Detta är användbart när du vill skapa metoder som kan användas för att utföra olika uppgifter beroende på vilken metod som skickas in som argument. Hur coolt är inte det?

## När du läst detta ska du kunna

- Förklara vad en delegat är och deklarera en egen delegattyp
- Skicka en metod eller ett lambdauttryck som argument till en annan metod
- Välja rätt färdig delegattyp: `Action`, `Func` eller `Predicate`

## Exempel

Låt oss titta på ett exempel där vi använder en delegat för att skicka en metod som argument till en annan metod:

```csharp
using System;

class Program
{
    static void Main(string[] args)
    {
        // Skapa en delegat som tar en sträng som argument.
        // Vi använder nyckelordet delegate för att skapa en delegat.
        PrintDelegate printDelegate = Print;

        // Anropa metoden som tar en delegat som argument.
        printDelegate("Hello World!");
    }

    // Skapa en Delegate som tar en sträng som argument.
    delegate void PrintDelegate(string message);

    // Skapa en metod som tar en delegat som argument.
    static void Print(string message)
    {
        Console.WriteLine(message);
    }
}
```

I detta exempel har vi en delegat som heter PrintDelegate. Vi använder nyckelordet delegate för att skapa en delegat. Vi har också en metod som heter Print. Denna metod tar en sträng som argument och skriver ut den till konsolen.


## Du behöver sällan deklarera egna delegater

`PrintDelegate` ovan är bara ett namn på "en metod som tar en `string` och inte returnerar något". Det finns färdiga delegattyper för det mesta, och i Java heter motsvarigheterna funktionella gränssnitt:

| C# | Betyder | Java |
|----|---------|------|
| `Action<T>` | tar ett `T`, returnerar inget | `Consumer<T>` |
| `Action<T1, T2>` | tar två värden, returnerar inget | `BiConsumer<T1, T2>` |
| `Func<TResult>` | tar inget, returnerar ett `TResult` | `Supplier<T>` |
| `Func<T, TResult>` | tar ett `T`, returnerar ett `TResult` | `Function<T, R>` |
| `Func<T1, T2, TResult>` | tar två värden, returnerar ett | `BiFunction<T1, T2, R>` |
| `Predicate<T>` | tar ett `T`, returnerar `bool` | `Predicate<T>` |

Den sista typparametern i `Func` är alltid returtypen. Med lambdauttryck behöver du inte skriva någon metod alls:

```csharp
Func<string, int> length = s => s.Length;
Action<string> print = Console.WriteLine;
Func<string> greeting = () => "Hej!";
Predicate<int> isEven = n => n % 2 == 0;
Func<int, int, int> add = (a, b) => a + b;

print($"Ordet har {length("delegat")} bokstäver");
print(greeting());
Console.WriteLine(isEven(4));
Console.WriteLine(add(2, 3));
```

### Output

```
Ordet har 7 bokstäver
Hej!
True
5
```

En metod som tar emot en delegat är vardagsmat. Här en metod som kör en handling flera gånger:

```csharp
static void Repeat(int times, Action action)
{
    for (int i = 0; i < times; i++) action();
}

Repeat(2, () => print("Upprepas"));
```

Ett komplett exempel med egen delegattyp, lambda och flera metoder på en gång finns i [Exempel](examples.md), och i [övningen](exercise-text-processing.md) bygger du en textbehandlare. Delegaten är också grunden för [events](../events/index.md).

## Läs mer

- [Delegates](https://docs.microsoft.com/en-us/dotnet/csharp/programming-guide/delegates/)
- [Delegates W3Schools](https://www.w3schools.com/cs/cs_delegates.asp)
- [Jeremybytes Delegates](https://www.youtube.com/watch?v=v6Zb0nD7PHA&list=PLdbkZkVDyKZVvizO94tJNmTfRzXWGDFZ3)

- [Övning: Textbehandling](exercise-text-processing.md)
