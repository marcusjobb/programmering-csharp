---
title: Exempel
description: "Ett komplett exempel på delegater i C#: en räknare som får veta vad den ska räkna först när den körs."
parent: Delegater
nav_order: 10
---
# Exempel

En räknare som inte vet vad den ska räkna ut. Det låter som ett dåligt köp, men det är precis det delegater gör möjligt: metoden får veta *vad* den ska göra först när den anropas.

## När du läst detta ska du kunna

- Deklarera en egen delegattyp och tilldela den en metod
- Skicka en metod som argument till en annan metod
- Byta ut metoden mot ett lambdauttryck
- Förklara vad `Action<T1, T2>` är för något

## Exemplet

```csharp
var calculator = new Calculator();

// En delegat är en variabel som pekar på en metod
CalcParams addDelegate = calculator.Add;
CalcParams subtractDelegate = calculator.Subtract;

calculator.PerformCalculation(5, 3, addDelegate);
calculator.PerformCalculation(5, 3, subtractDelegate);

// Ingen färdig metod? Skicka ett lambdauttryck i stället
calculator.PerformCalculation(5, 3, (a, b) => Console.WriteLine($"Produkten av {a} och {b} är {a * b}"));

// Mallen: en metod som tar två int och inte returnerar något
delegate void CalcParams(int a, int b);

class Calculator
{
    public void Add(int a, int b) => Console.WriteLine($"Summan av {a} och {b} är {a + b}");
    public void Subtract(int a, int b) => Console.WriteLine($"Skillnaden mellan {a} och {b} är {a - b}");

    // Metoden vet inte vad den ska räkna. Den vet bara att den får en metod
    // med rätt signatur och att den ska skicka in a och b till den.
    public void PerformCalculation(int a, int b, CalcParams calculation) => calculation(a, b);
}
```

### Output

```
Summan av 5 och 3 är 8
Skillnaden mellan 5 och 3 är 2
Produkten av 5 och 3 är 15
```

`PerformCalculation` är samma metod i alla tre anropen. Det som skiljer är vilken metod vi lämnar över. Så skickar du iväg en metod på samma sätt som du skickar iväg en variabel.

## Flera metoder på en gång

En delegat kan peka på flera metoder samtidigt. Med `+=` lägger du till en, och när delegaten anropas körs alla i den ordning de lades till:

```csharp
CalcParams alla = addDelegate;
alla += subtractDelegate;
alla(10, 4);
```

```
Summan av 10 och 4 är 14
Skillnaden mellan 10 och 4 är 6
```

Det är samma mekanism som ligger bakom [events](../events/index.md).

## Du behöver sällan deklarera egna

`CalcParams` ovan är bara ett namn på "en metod som tar två `int` och returnerar `void`". Det finns färdiga delegattyper för det mesta:

```csharp
Action<int, int> action = calculator.Add;
action(1, 2);   // Summan av 1 och 2 är 3
```

## Termer

| Term | Beskrivning |
|------|-------------|
| Delegat | En typ som representerar referenser till metoder med en viss signatur |
| `CalcParams` | Vår egen delegattyp: två `int` in, inget ut |
| `Calculator` | Klassen med metoderna som delegaten kan peka på |
| Lambdauttryck | En metod utan namn, skriven där den behövs: `(a, b) => ...` |
| Multicast | En delegat som pekar på flera metoder och kör dem i tur och ordning |
| `Action<...>` | Färdig delegattyp för metoder som inte returnerar något |

## Testa dig själv

1. Vad händer om du försöker skicka en metod med signaturen `int Add(int a, int b)` till en `CalcParams`?
2. Vad skriver `alla(10, 4)` ut om du lägger till `subtractDelegate` före `addDelegate`?

<details>
<summary>Lösningsförslag</summary>

1. Det kompilerar inte. Signaturen måste stämma: `CalcParams` kräver returtypen `void`, och `Add` returnerar `int`.
2. Skillnaden först, summan sedan. Ordningen är den som metoderna lades till i.

</details>

Verkar det abstrakt? Helt okej. Byt ut en av metoderna mot din egen och kör igen, då brukar polletten trilla ner.

Nästa steg är [övningen om textbehandling](exercise-text-processing.md).
