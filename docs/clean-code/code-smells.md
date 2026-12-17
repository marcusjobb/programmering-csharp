---
title: Code smells
description: "Ett code smell är ett tecken på att koden kan bli bättre. Fem vanliga: lång metod, duplicerad kod, magiska tal, stor klass och lång parameterlista."
parent: Ren kod
nav_order: 20
---

# Code smells

Ett code smell är ett tecken på att koden kan bli bättre. Det betyder inte att koden är trasig. Den fungerar ofta, men den är svår att läsa, ändra och testa. Termen kommer från Kent Beck och Martin Fowler, och Fowlers bok *Refactoring* (1999) har en hel katalog. Du behöver inte kunna katalogen utantill. Du behöver kunna känna lukten och fråga: *vad kostar det här mig?*

Tänk på en bil som går bra men låter konstigt. Den kör fortfarande, men något är fel, och ju längre du väntar, desto dyrare blir det.

## När du läst detta ska du kunna

- Känna igen fem vanliga smells i kod
- Förklara vad vart och ett kostar
- Använda tre enkla tester för att hitta smells i kod du inte skrivit

## Fem vanliga smells

Exemplen använder de här små typerna, var och en i sin egen fil:

```csharp
namespace Smells;

public record OrderRow(string Name, decimal Price, int Quantity);
```

```csharp
namespace Smells;

public record Order(List<OrderRow> Rows);
```

```csharp
namespace Smells;

public record Customer(int Age, bool HasId);
```

### 1. Lång metod

En metod som gör för mycket. Den blir svår att överblicka och svår att testa.

```csharp
namespace Smells;

public static class LongMethod
{
    public static void PrintReceipt(Order order)
    {
        decimal sum = 0;
        foreach (var row in order.Rows)
        {
            sum += row.Price * row.Quantity;
        }
        decimal vat = sum * 0.25m;
        Console.WriteLine($"Summa: {sum}");
        Console.WriteLine($"Moms: {vat}");
        Console.WriteLine($"Att betala: {sum + vat}");
    }
}
```

Med en order på två kedjor à 100 kr och ett däck à 250 kr skriver den:

```text
Summa: 450
Moms: 112.50
Att betala: 562.50
```

Metoden gör tre saker: räknar summan, räknar momsen och skriver ut. Det är tre jobb i en metod. Hur du delar upp den står i [Refaktorering](refactoring.md).

### 2. Duplicerad kod

Samma kod på två ställen. När du ändrar det ena glöms det andra.

```csharp
namespace Smells;

public static class Duplication
{
    public static void Welcome(Customer customer)
    {
        if (customer.Age >= 18 && customer.HasId)
            Console.WriteLine("Välkommen in.");
    }

    public static void Pour(Customer customer)
    {
        if (customer.Age >= 18 && customer.HasId)
            Console.WriteLine("Här är din öl.");
    }
}
```

Åldersgränsen finns på två ställen. Den dag den ändras, eller `HasId` byts mot något annat, finns det två ställen att komma ihåg. Det glömda stället blir en bugg.

Lösningen är att regeln får ett namn och bor på ett ställe:

```csharp
private static bool MayEnter(Customer customer) => customer.Age >= 18 && customer.HasId;

public static void WelcomeFixed(Customer customer)
{
    if (MayEnter(customer))
        Console.WriteLine("Välkommen in.");
}
```

### 3. Magiska tal

Ett tal utan förklaring. Ingen vet vad `0.25m` betyder om de inte vet att det är momssatsen.

```csharp
decimal vat = sum * 0.25m;   // Varför 0.25?
```

Ge talet ett namn:

```csharp
const decimal VatRate = 0.25m;
decimal vat = sum * VatRate;
```

Ändras momsen finns den nu på ett ställe, och den som läser vet vad det är.

### 4. Stor klass

En klass som vet för mycket. Den har många fält och många metoder som inte hör ihop, och den heter ofta `Manager`, `Helper` eller `Utils`. Testet: kan du beskriva klassens ansvar i en mening utan att använda "och"? Om inte är den troligen för bred.

### 5. Lång parameterlista

```csharp
public static void CreateCustomer(string firstName, string lastName, int age, string street, string zipCode, string city, string phone)
```

Sju parametrar är svåra att hålla reda på, och det är lätt att byta plats på `street` och `city` utan att kompilatorn märker något. Samla det som hör ihop i ett objekt, var och en i sin fil:

```csharp
namespace Smells;

public record Person(string FirstName, string LastName, int Age);
```

```csharp
namespace Smells;

public record Address(string Street, string ZipCode, string City);
```

```csharp
public static void CreateCustomerFixed(Person person, Address address, string phone)
```

## Fler smells att känna igen

| Smell | Så ser det ut | Vad du gör |
|---|---|---|
| Flagg-argument | `SendEmail(order, true, false)`: vad betyder true? | Dela upp i två metoder, se [Refaktorering](refactoring.md) |
| Feature envy | En metod som mest läser fält från en *annan* klass | Flytta metoden till klassen som äger datan |
| Switch på typ | Samma `switch` på flera ställen, och ny typ betyder ändring på alla | Ett gränssnitt och en klass per alternativ, se [Factory och Strategy](../design-patterns/factory-strategy.md) |
| Kommentar som förklarar *vad* | `// Kontrollera om e-posten innehåller @` | Byt namn tills kommentaren inte behövs, se [Namngivning](naming-and-readability.md) |
| Död kod | Gamla metoder, utkommenterade block, månader gamla `// TODO` | Ta bort. Git minns historiken |

## Så hittar du dem

- **Läs koden högt.** Om du behöver ta en paus för att förstå en metod är det ett tecken.
- **Leta efter kommentarer.** En kommentar som förklarar *vad* koden gör är ofta ett tecken på att koden borde ha ett bättre namn.
- **Leta efter upprepning.** Om du klistrar in samma kod två gånger har du ett smell.

```mermaid
flowchart TD
    A[Koden fungerar] --> B{Kan du förklara den på 30 sekunder?}
    B -- Ja --> C[Bra, lämna den]
    B -- Nej --> D{Vilket smell är det?}
    D --> E[Lång metod: dela upp]
    D --> F[Duplicerad kod: samla i en metod]
    D --> G[Magiskt tal: ge det ett namn]
    E --> H[Kör testerna]
    F --> H
    G --> H
    H --> A
```

## Varför det spelar roll

Koden kommer att ändras. Den som ändrar den är ofta du själv, om sex månader. Ett smell kostar tid varje gång någon läser koden. Det är därför vi städar, även när det fungerar. Men städa inte allt: se [Vad dålig kod kostar](what-bad-code-costs.md) för hur du väljer.

## Övningar

1. Gå tillbaka till `Boka` i [Vad dålig kod kostar](what-bad-code-costs.md) och sätt ett smell-namn på varje problem du hittar.
2. Ta en klass du skrivit själv för en månad sedan. Hitta två smells och skriv vad de skulle kosta om kraven ändrades.

## Nästa steg

[Namngivning och läsbarhet](naming-and-readability.md) är det billigaste sättet att ta bort smells. Därefter går [Refaktorering](refactoring.md) igenom hur du gör det säkert.
