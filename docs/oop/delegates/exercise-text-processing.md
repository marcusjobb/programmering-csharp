---
title: Övning - Textbehandling
description: "Övning i delegater: bygg en textbehandlare där metoden som bearbetar texten skickas in som argument."
grand_parent: Objektorienterad programmering (OOP)
author: Marcus Ackre Medina
parent: Delegater
nav_order: 20
---
# Övning - Textbehandling

I den här övningen skapar du en interaktiv "ordbehandlingsapp" i C# där användaren kan manipulera text på olika sätt. Du använder delegater för att representera de olika manipulationerna, och användaren väljer vilken som ska köras på en given text.

## Instruktioner

1. Skapa ett konsolprogram med en klass som heter `TextManipulator`.
2. Definiera en delegat med namnet `TextManipulation`. Den tar en textsträng som parameter och returnerar en manipulerad textsträng.
3. Skriv metoder i `TextManipulator` för olika manipulationer, till exempel:
   - `ToUpperCase`: gör om hela texten till versaler.
   - `ToLowerCase`: gör om hela texten till gemener.
   - `Reverse`: vänder ordningen på tecknen i texten.
   - `RemoveSpaces`: tar bort alla mellanslag från texten.
4. Skapa en metod `PerformManipulation` som tar en textsträng och en `TextManipulation`-delegat som parametrar. Metoden ska använda delegaten på texten och returnera resultatet.
5. Bygg ett interaktivt gränssnitt där användaren anger en text och väljer en manipulation i en meny. Visa sedan det manipulerade resultatet.

## Exempelkörning

```text
Välkommen till Text Manipulation-appen!

Ange en textsträng: Hello, World!

Välj en textmanipulation:
1. Konvertera till versaler
2. Konvertera till gemener
3. Vänd texten
4. Ta bort mellanslag
5. Avsluta

Ange ditt val (1/2/3/4/5): 2

Resultatet av textmanipulationen är: hello, world!

Vill du göra en annan textmanipulation? (Ja/Nej): Ja

Ange en textsträng: Programming is Fun!

Välj en textmanipulation:
1. Konvertera till versaler
2. Konvertera till gemener
3. Vänd texten
4. Ta bort mellanslag
5. Avsluta

Ange ditt val (1/2/3/4/5): 3

Resultatet av textmanipulationen är: !nuF si gnimmargorP

Vill du göra en annan textmanipulation? (Ja/Nej): Nej

Tack för att du använde Text Manipulation-appen!
```

## Tips

- Anropa delegaten som en vanlig metod: `manipulation(text)`.
- Du kan skicka en metod direkt som argument, utan `new`: `PerformManipulation(text, ToUpperCase)`.
- Använd en loop för att fråga om användaren vill göra fler manipulationer.
- Läs input med `Console.ReadLine()`.

## Utmaning

Vill du göra övningen svårare kan du lägga till fler manipulationer och låta användaren kombinera flera steg i en sekvens. Delegater går att kedja ihop med `+` (multicast), så det kan vara värt att titta på.

Stopp en sekund! Har du testat själv? Din lösning får se annorlunda ut än min, bara den gör jobbet.

## Lösningsförslag

<details markdown="block"><summary>Här är lösningen</summary>

```csharp
TextManipulator.Run();

delegate string TextManipulation(string text);

class TextManipulator
{
    static string ToUpperCase(string text) => text.ToUpper();
    static string ToLowerCase(string text) => text.ToLower();

    static string Reverse(string text)
    {
        char[] tecken = text.ToCharArray();
        Array.Reverse(tecken);
        return new string(tecken);
    }

    static string RemoveSpaces(string text) => text.Replace(" ", "");

    // Använder delegaten på texten och returnerar resultatet
    static string PerformManipulation(string text, TextManipulation manipulation)
        => manipulation(text);

    public static void Run()
    {
        Console.WriteLine("Välkommen till Text Manipulation-appen!\n");

        string svar;
        do
        {
            Console.Write("Ange en textsträng: ");
            string inputText = Console.ReadLine() ?? "";

            Console.WriteLine("\nVälj en textmanipulation:");
            Console.WriteLine("1. Konvertera till versaler");
            Console.WriteLine("2. Konvertera till gemener");
            Console.WriteLine("3. Vänd texten");
            Console.WriteLine("4. Ta bort mellanslag");
            Console.WriteLine("5. Avsluta");

            Console.Write("\nAnge ditt val (1/2/3/4/5): ");
            string val = Console.ReadLine() ?? "";

            if (val == "5")
            {
                Console.WriteLine("\nTack för att du använde Text Manipulation-appen!");
                return;
            }

            // Metoden väljs här och körs först i PerformManipulation
            TextManipulation? manipulation = val switch
            {
                "1" => ToUpperCase,
                "2" => ToLowerCase,
                "3" => Reverse,
                "4" => RemoveSpaces,
                _ => null
            };

            if (manipulation is null)
                Console.WriteLine("\nOgiltigt val. Försök igen.");
            else
                Console.WriteLine("\nResultatet av textmanipulationen är: "
                    + PerformManipulation(inputText, manipulation));

            Console.Write("\nVill du göra en annan textmanipulation? (Ja/Nej): ");
            svar = Console.ReadLine() ?? "";
        } while (svar.Equals("Ja", StringComparison.OrdinalIgnoreCase));

        Console.WriteLine("\nTack för att du använde Text Manipulation-appen!");
    }
}
```

</details>
