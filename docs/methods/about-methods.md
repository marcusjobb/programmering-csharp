---
title: Om metoder
description: "En metod är ett namngivet block av kod. Du definierar den en gång och anropar den hur många gånger du vill: grunderna om void, returvärden, parametrar, namngivning och static."
parent: Metoder
nav_order: 10
---
# Om metoder

Program upprepar sig. Hälsa användaren. Beräkna summan. Kontrollera om ett tal är jämnt. Utan metoder skriver du samma logik om och om igen, och varje gång du vill ändra något måste du hitta alla kopior och ändra dem en efter en.

En metod löser det. Den är ett **namngivet kodblock** som du definierar en gång och sedan anropar hur många gånger du vill. Det handlar inte bara om att spara rader. Det handlar om att ge koden en tydlig struktur där varje del har ett namn och ett ansvar.

## När du läst detta ska du kunna

- Skriva en metod med och utan returvärde
- Anropa en metod och ta emot svaret
- Förklara skillnaden mellan `void` och ett returvärde
- Skilja på parameter och argument
- Skriva expression-bodied metoder
- Förklara skillnaden mellan `static`-metoder och objektmetoder

## Utan metod, med metod

```csharp
// Utan metod: du upprepar dig
Console.WriteLine("Hej, Anna! Välkommen till kursen.");
Console.WriteLine("Hej, Erik! Välkommen till kursen.");
Console.WriteLine("Hej, Sara! Välkommen till kursen.");

// Med metod: du skriver logiken en gång
PrintGreeting("Anna");
PrintGreeting("Erik");
PrintGreeting("Sara");

void PrintGreeting(string name)
{
    Console.WriteLine($"Hej, {name}! Välkommen till kursen.");
}
```

### Output

```
Hej, Anna! Välkommen till kursen.
Hej, Erik! Välkommen till kursen.
Hej, Sara! Välkommen till kursen.
Hej, Anna! Välkommen till kursen.
Hej, Erik! Välkommen till kursen.
Hej, Sara! Välkommen till kursen.
```

`PrintGreeting` är definierad en gång och anropas tre gånger. Vill du ändra välkomsttexten ändrar du på ett enda ställe.

## Syntax

```csharp
accessModifier returnType Name(parameters)
{
    // kropp
}
```

Delarna i ett metodhuvud, så att du vet vad som är vad:

```
static   void         PrintGreeting   (string name)
  |        |                |               |
Hör till  Returtyp:     Metodens        Parametrar:
klassen   returnerar    namn            indata
          inget
```

## void: gör något, ger inget tillbaka

Ibland vill du att en metod ska **göra** något (skriva ut en rad, rita en linje, logga ett meddelande) men inte ge dig något tillbaka. Då är returtypen `void`, som bokstavligen betyder "inget".

```csharp
void PrintWelcome()
{
    Console.WriteLine("Välkommen!");
}

PrintWelcome(); // anrop
```

### Output

```
Välkommen!
```

Tänk på en void-metod som en **knapp**. Du trycker på den, något händer, men du får inget i handen. Därför sparar du inte heller något när du anropar den.

## Returvärde: du får ett svar

Ibland räcker det inte att metoden bara gör något. Du vill ha ett **svar**. Du ger metoden indata, den beräknar, och du får resultatet i retur. Byt då `void` mot den typ du vill returnera (`int`, `string`, `bool` eller vad som passar) och avsluta med `return`:

```csharp
int Add(int a, int b)
{
    return a + b;
}

int result = Add(8, 3);
Console.WriteLine($"8 + 3 = {result}");
```

### Output

```
8 + 3 = 11
```

`return` skickar tillbaka värdet till den som anropade, och exekveringen lämnar metoden direkt: ingenting efter `return` körs. Returtypen och värdet du returnerar måste matcha. Deklarerar du `int` måste du returnera ett heltal.

Tänk på en **miniräknare**. Du matar in siffror och får ett svar tillbaka. Void-metoden är skrivaren som skriver ut, metoden med returvärde är miniräknaren.

```mermaid
flowchart LR
    A["Anropet Add(8, 3)"] --> B["Add tar emot a=8, b=3"]
    B --> C["Beräknar: 8 + 3 = 11"]
    C --> D["return 11"]
    D --> E["result = 11 hos anroparen"]
```

Används resultatet direkt i ett villkor behöver du inte ens någon variabel:

```csharp
bool IsEven(int number)
{
    return number % 2 == 0;
}

int testNumber = 7;
if (IsEven(testNumber))
    Console.WriteLine($"{testNumber} är ett jämnt tal.");
else
    Console.WriteLine($"{testNumber} är ett udda tal.");
```

### Output

```
7 är ett udda tal.
```

Lägg märke till skillnaden i hur du anropar: en void-metod står som en egen rad, en metod med returvärde används som ett uttryck. Antingen sparar du resultatet i en variabel eller så använder du det på stället, som i `if (IsEven(testNumber))`.

## Parametrar och argument

Parametrar är **indata** till metoden. De gör att samma metod kan fungera med olika värden varje gång den anropas. Du deklarerar dem inuti parenteserna, med typ och namn. Flera parametrar separeras med komma, och en metod kan också ha inga alls:

```csharp
void WriteDate()
{
    Console.WriteLine($"Datum: {DateTime.Now.ToShortDateString()}");
}
```

Parametrarna i metoddefinitionen är platshållare. De värden du skickar med vid anropet kallas **argument**: i `Add(5, 7)` är `5` och `7` argumenten. Argumenten kopplas till parametrarna i den ordning de skrivs. Mer om det på sidan [Parametrar](parameters.md).

## Expression-bodied metoder (=>)

En kortare syntax för enkla metoder som bara är ett uttryck:

```csharp
int Multiply(int a, int b) => a * b;

void Print(string message) => Console.WriteLine(message);

Print($"4 * 5 = {Multiply(4, 5)}");
```

### Output

```
4 * 5 = 20
```

Fungerar för alla returtyper, även `void`.

## Lokala variabler

Variabler som du skapar i en metod existerar bara inuti den:

```csharp
void ShowDouble(int number)
{
    int doubled = number * 2;   // lokal variabel
    Console.WriteLine(doubled);
}

ShowDouble(5);
// doubled är inte tillgänglig här
```

### Output

```
10
```

## Metoder anropar metoder

En metod kan anropa andra metoder. Det är så större program byggs: små delar med tydliga namn som sätts ihop.

```csharp
string Greet(string name) => $"Hej, {name}!";

void PrintGreeting(string name)
{
    string message = Greet(name);
    Console.WriteLine(message);
}

PrintGreeting("Maria");
```

### Output

```
Hej, Maria!
```

## Metodnamn och stil

Metodnamn i C# skrivs med **PascalCase**, alltså varje ord börjar med stor bokstav. Välj **verb-baserade namn** som beskriver vad metoden gör:

| Prefix | Exempel | Förklaring |
|--------|---------|------------|
| `Print` / `Write` | `PrintGreeting` | Skriver ut något |
| `Get` / `Fetch` | `GetDayName` | Hämtar eller beräknar ett värde |
| `Is` / `Has` | `IsEven` | Kontrollerar ett villkor, returnerar `bool` |
| `Calculate` | `CalculateVat` | Räknar ut ett resultat |

Ett bra metodnamn berättar vad metoden gör, inte hur. `GetDayName` är tydligare än `DayLogic` eller `Method1`. Och `GörGrejen()` är roligt i en dag.

## Varför metoder? DRY

Det finns en känd princip som heter **DRY**, *Don't Repeat Yourself*: samma logik ska inte finnas på mer än ett ställe. Se skillnaden.

**Innan metoder:**

```csharp
Console.WriteLine("=== RAPPORT ===");
Console.WriteLine("Projekt: Webbshop");
Console.WriteLine("===============");

// ... 50 rader kod ...

Console.WriteLine("=== RAPPORT ===");
Console.WriteLine("Projekt: Mobilapp");
Console.WriteLine("===============");
```

Nu finns rubriklayouten på två ställen. Vill du byta `===` mot `---` måste du komma ihåg att uppdatera båda, och missar du en får du inkonsekvent kod.

**Med metod:**

```csharp
void WriteHeader(string projectName)
{
    Console.WriteLine("=== RAPPORT ===");
    Console.WriteLine($"Projekt: {projectName}");
    Console.WriteLine("===============");
}

WriteHeader("Webbshop");

// ... 50 rader kod ...

WriteHeader("Mobilapp");
```

Layouten finns på ett enda ställe. Ändra den där och den gäller överallt.

```mermaid
flowchart LR
    subgraph Utan metod
        A1[Kod för rubrik] --> B1[... mer kod ...]
        B1 --> C1[Samma kod igen]
    end

    subgraph Med metod
        A2[WriteHeader] --> B2[... mer kod ...]
        B2 --> C2[WriteHeader]
        A2 -.->|definierad en gång| D2[Metoddefinition]
        C2 -.-> D2
    end
```

DRY handlar inte om att spara rader. Det handlar om att ha **ett enda ställe att ändra** när något behöver ändras.

## static och objektmetoder: vad är skillnaden?

En `static`-metod tillhör **klassen**, inte ett specifikt objekt. Du kan anropa den utan att ha skapat något objekt överhuvudtaget. I en klass skriver du `static` framför metoden:

```csharp
class MathTools
{
    public static int Add(int a, int b)
    {
        return a + b;
    }
}
```

```csharp
int result = MathTools.Add(3, 4);   // inget new behövs
Console.WriteLine(result);
```

### Output

```
7
```

En **objektmetod** (icke-statisk) tillhör en instans. Den har automatiskt tillgång till objektets egna data, så du behöver inte skicka in det som parameter:

```csharp
class Counter
{
    private int _value = 0;

    public void Increment(int step)
    {
        _value += step;   // _value tillhör det här specifika objektet
    }

    public int GetValue()
    {
        return _value;
    }
}
```

```csharp
Counter counter = new Counter();
counter.Increment(5);
counter.Increment(3);
Console.WriteLine(counter.GetValue());
```

### Output

```
8
```

Fristående verktygsmetoder som `Add`, `IsEven` och `CalculateTotal` kan vara `static`, för de behöver ingen objektdata för att göra sitt jobb. Metoderna på en `BankAccount` (`Deposit`, `Withdraw`, `Introduce`) är objektmetoder, för de måste veta vilket konto de arbetar med. I de flesta exemplen på den här sidan är metoderna skrivna direkt i `Program.cs` som lokala funktioner, och då behövs inget `static`. Observera att lokala funktioner inte kan överlagras (se [Överlagring](overloading.md)).

## Samma namn, olika parametrar

C# tillåter flera metoder med samma namn om parameterlistorna skiljer sig åt. Det kallas **överlagring** (*overloading*) och du har redan använt det: `Console.WriteLine` fungerar med text, tal och `bool`. Läs mer på [Överlagring](overloading.md).

## TL;DR

| | Syntax |
|--|--------|
| Ingen retur | `void Name() { }` |
| Med retur | `int Name() { return x; }` |
| Kort form | `int Name() => x;` |
| Anrop | `Name();` eller `var r = Name();` |
| Hör till klassen | `static int Name() { ... }` |
| Hör till objektet | `int Name() { ... }` i en klass |

## Övning

🟢 Skriv en metod `IsOdd(int number)` som returnerar `true` för udda tal, och en void-metod `PrintParity(int number)` som anropar den och skriver ut `3 är udda` eller `4 är jämnt`. Anropa `PrintParity` med 3 och 4.

<details markdown="block">
<summary>Lösningsförslag</summary>

```csharp
bool IsOdd(int number) => number % 2 != 0;

void PrintParity(int number)
{
    Console.WriteLine(IsOdd(number) ? $"{number} är udda" : $"{number} är jämnt");
}

PrintParity(3);
PrintParity(4);
```

Utskrift:

```
3 är udda
4 är jämnt
```

Har du löst det annorlunda är det helt okej: huvudsaken är att den ena metoden gör jobbet och den andra bara skriver ut.

</details>

## Nästa steg

[Parametrar](parameters.md), [Överlagring](overloading.md) och [Testa dig själv](test-yourself.md).
