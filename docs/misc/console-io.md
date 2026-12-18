---
title: "Enkla utskrifter"
description: "Skriv ut text och värden med Console, läs inmatning med ReadLine och hantera felaktig inmatning med TryParse."
parent: "Övrigt"
nav_order: 10
---

# Enkla utskrifter

## Syfte

Det här kapitlet är din introduktion till att prata med datorn!  Vi ska lära oss hur man får C-Sharp att
visa text och siffror på skärmen.  Tänk dig det som att lära din dator att prata –  först enkla
meningar, sen mer komplexa konversationer!  Det är grundläggande, men superviktigt för allt framtida
programmerande.

## Koden

```csharp

using System;

public class HelloWorld
{
    public static void Main(string[] args)
    {
        Console.WriteLine("Hej världen!"); // Skriver ut en hälsning
        int age = 25;
        Console.WriteLine("Jag är " + age + " år gammal."); // Skriver ut en mening med ett värde
        string name = "Marcus";
        double price = 99.99;
        Console.WriteLine($"Mitt namn är {name} och priset är {price:C}"); // String interpolation - smidigare sätt!
    }
}

```

## Förklaring

Låt oss bryta ner koden steg för steg.  Det är enklare än du tror!

1. **`using System;`**:  Den här raden importerar `System`-biblioteket.  Tänk på det som att hämta
en verktygslåda med färdiga verktyg (funktioner) för att göra saker som att skriva ut text.  Vi
behöver den för `Console.WriteLine`.

2. **`public class HelloWorld`**: Vi skapar en klass som heter `HelloWorld`.  En klass är som en
ritning för ett hus – den beskriver vad programmet ska göra.  "HelloWorld" är bara ett namn, vi
kunde lika gärna ha kallat den "MittFörstaProgram".

3. **`public static void Main(string[] args)`**:  Detta är huvudfunktionen, där allt börjar.  Tänk
på den som "huvudentrén" till ditt program.  Koden inuti `Main`-funktionen körs först.

4. **`Console.WriteLine("Hej världen!");`**:  Här ser vi den magiska delen! `Console.WriteLine` är
ett av våra verktyg från `System`-biblioteket.  Den tar en textsträng (texten inom citationstecken)
och skriver ut den på konsolen (kommandotolken eller liknande).  "Hej världen!" är en klassisk
första utskrift för alla programmerare.  Känn dig stolt!

5. **`int age = 25;`**:  Vi deklarerar en variabel som heter `age` och tilldelar den värdet 25.  En
variabel är som en behållare för data.  `int` betyder att det är ett heltal (inga decimaler).

6. **`Console.WriteLine("Jag är " + age + " år gammal.");`**:  Här skriver vi ut en mening som
inkluderar värdet av variabeln `age`.  Vi använder plustecknet (`+`) för att "limma ihop" strängar
och tal.

7. **`string name = "Marcus";`  `double price = 99.99;`**: Vi skapar variabler för namn (`string`
för text) och pris (`double` för decimaltal).

8. **`Console.WriteLine($"Mitt namn är {name} och priset är {price:C}");`**:  Det här är "string
interpolation" – ett smartare sätt att lägga in variabler i strängar.  Klammerparenteserna `{}` runt
`name` och `price` säger åt datorn att ersätta dem med värdena från variablerna.  `{price:C}`
formaterar priset som valuta enligt datorns språkinställning: på en svensk dator blir det `99,99 kr`, på en
amerikansk `$99.99`. Vill du ha samma utskrift överallt tar du `{price:F2}` (två decimaler).

```mermaid
graph LR
    A[Main] --> B["Console.WriteLine: Hej världen!"]
    A --> C["int age = 25"]
    A --> D["Console.WriteLine: Jag är + age + år gammal"]
    A --> E["string name = Marcus"]
    A --> F["double price = 99.99"]
    A --> G["Console.WriteLine: Mitt namn och pris"]
    B --> H[Skriver ut text till konsolen]
    D --> H
    G --> H
```

Detta diagram visar flödet av programmet.


**Tänk dig det så här:** `Console.WriteLine` är som en skrivare. Du ger den text eller variabler, och den skriver ut det på skärmen.

**Vanliga misstag:**

* **Anta att inmatningen är ett tal:** använd `int.TryParse` i stället för `int.Parse` när användaren skriver själv.
* **Anta att `ReadKey` alltid fungerar:** kontrollera `Console.IsInputRedirected`.
* **Glömma semikolon:**  C-Sharp kräver semikolon (`;`) i slutet av varje rad. Glömmer du det, får du ett felmeddelande.
* **Felaktig syntax:** Se upp för stavfel och felaktig användning av parenteser och citationstecken.

**Proffstips:**  Använd alltid meningsfulla namn för dina variabler (som `age`, `name`, `price`), så blir koden lättare att förstå.  String interpolation (`$"..."`) är mycket mer läsbart än att använda "+".


## Läsa inmatning med Console.ReadLine

Ett program som bara pratar är ett föredrag. Med `Console.ReadLine()` lyssnar det också. Metoden läser en hel rad och
ger tillbaka den som en `string?`, där frågetecknet påminner dig om att den blir `null` när inmatningen tar slut.

```csharp
Console.Write("Vad heter du? ");
string? name = Console.ReadLine();
Console.Write("Hur gammal är du? ");
int age = int.Parse(Console.ReadLine()!);
Console.Write("Vad är din favoritfrukt? ");
string? fruit = Console.ReadLine();
Console.WriteLine($"{name} är {age} och gillar {fruit}.");
Console.Error.WriteLine("Så här skriver man ett felmeddelande");
```

Med inmatningen `Anna`, `30` och `Banan` skrivs det ut:

```text
Anna är 30 och gillar Banan.
Så här skriver man ett felmeddelande
```

- `Console.Write` byter inte rad, `Console.WriteLine` gör det. Därför passar `Write` bra till frågor.
- `Console.Error` är en egen kanal för felmeddelanden. Den hamnar oftast i samma fönster, men kan skickas någon annanstans.
- Till skillnad från i vissa andra språk finns ingen fälla med radbrytningar här: `ReadLine` läser alltid en hel rad och
  du gör om texten själv med `int.Parse` eller `int.TryParse`.

## Felsäker inmatning med TryParse

Användare skriver inte alltid ett tal. `int.Parse` kastar `FormatException` när texten inte är ett tal.
`int.TryParse` kastar ingenting, utan svarar med `true` eller `false`:

```csharp
int number;
while (true)
{
    Console.Write("Skriv ett heltal: ");
    string? line = Console.ReadLine();
    if (int.TryParse(line, out number))
        break;
    Console.WriteLine($"\"{line}\" är inget heltal, försök igen.");
}
Console.WriteLine($"Du skrev {number}");
```

Med inmatningen `abc`, en tom rad och `42`:

```text
Skriv ett heltal: "abc" är inget heltal, försök igen.
Skriv ett heltal: "" är inget heltal, försök igen.
Skriv ett heltal: Du skrev 42
```

## Dölja ett lösenord med ReadKey

`Console.ReadKey(intercept: true)` läser en tangent utan att visa den. Den fungerar bara i en riktig terminal. Körs
programmet med omdirigerad inmatning (till exempel från en fil eller en pipe) kraschar `ReadKey`, så kontrollera
`Console.IsInputRedirected` först:

```csharp
if (Console.IsInputRedirected)
{
    Console.WriteLine("Ingen riktig terminal, ReadKey går inte att använda.");
    return;
}
Console.Write("Lösenord: ");
var pw = new System.Text.StringBuilder();
ConsoleKeyInfo key;
while ((key = Console.ReadKey(intercept: true)).Key != ConsoleKey.Enter)
{
    if (key.Key == ConsoleKey.Backspace && pw.Length > 0) pw.Length--;
    else if (!char.IsControl(key.KeyChar)) pw.Append(key.KeyChar);
}
Console.WriteLine();
Console.WriteLine($"Du skrev {pw.Length} tecken");
```

Utskrift när programmet kördes utan terminal:

```text
Ingen riktig terminal, ReadKey går inte att använda.
```

Exemplen är körda med .NET 10.

## Sammanfattning

* Vi lärde oss hur man använder `Console.WriteLine` för att skriva ut text till konsolen.
* Vi lärde oss att använda variabler för att lagra data.
* Vi lärde oss att använda string interpolation för att skriva ut variabler i strängar.

Du har tagit ditt första steg in i C-Sharp-världen!  Snyggt jobbat!

## Obligatoriskt pappaskämt

Vad kallar man en programmerare som inte kan sova?  En stack overflow!

---
Nu har du verktygen. Använd dem, missbruka dem, lär dig av misstagen. Det är vägen.
