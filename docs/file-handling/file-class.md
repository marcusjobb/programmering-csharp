---
title: File klassen
description: "File-klassen i System.IO skapar, skriver, läser, kopierar, flyttar och tar bort filer."
parent: Filhantering
nav_order: 70
---
# File klassen

File-klassen innehåller metoder för att hantera filer. Den tillhör namespace System.IO och erbjuder olika funktioner för att skapa, skriva, läsa och ta bort filer. Nedan kommer vi att utforska några av de vanligaste metoderna som finns i File-klassen och ge exempel på hur de kan användas.

## TL;DR

File-klassen i C# tillhör namespace System.IO och erbjuder en mängd användbara metoder för filhantering. Du kan använda dessa metoder för att skapa, skriva, läsa och ta bort filer. Exempel på några av de vanligaste metoderna inkluderar AppendAllText, Copy, Delete, Exists och ReadAllText. Genom att använda File-klassen kan du enkelt utföra filrelaterade operationer i dina C#-program.

## Beskrivning

File-klassen innehåller ett brett utbud av användbara metoder för filhantering. Här är några av de vanligaste metoderna och deras funktioner:

- **AppendAllText**: Lägger till text i slutet av en befintlig fil utan att skriva över befintligt innehåll.
- **AppendText**: Öppnar en befintlig fil för skrivning och lägger till text i slutet av filen.
- **Copy**: Kopierar en fil till en ny plats.
- **Create**: Skapar en ny fil på den angivna sökvägen.
- **Delete**: Tar bort en befintlig fil.
- **Exists**: Kontrollerar om en fil existerar.
- **Move**: Flyttar en fil till en ny plats.
- **Open**: Öppnar en fil i en FileStream.
- **OpenRead**: Öppnar en fil för läsning.
- **OpenText**: Öppnar en befintlig textfil för läsning.
- **OpenWrite**: Öppnar en fil för skrivning.
- **ReadAllBytes**: Läser innehållet i en binär fil som en byte-array.
- **ReadAllLines**: Läser innehållet i en textfil och returnerar det som en array av strängar.
- **ReadAllText**: Läser innehållet i en textfil och returnerar det som en sträng.
- **ReadLines**: Läser innehållet i en textfil och returnerar det som en uppräkningsbar sekvens av strängar.
- **WriteAllBytes**: Skriver en byte-array till en fil.
- **WriteAllLines**: Skriver en array av strängar till en textfil, en sträng per rad.
- **WriteAllText**: Skriver en sträng till en textfil.

Dessa metoder ger oss flexibilitet att utföra olika åtgärder på filer, inklusive skapande, läsning, skrivning, flyttning och radering.

## Exempel

Här är några kodexempel som visar hur man använder några av metoderna i File-klassen:

```csharp
public static class Program
{
    public static void Main()
    {
        var file = "C:\\Temp\\test.txt";

        // Skapar en fil
        if (!File.Exists(file))
        {
            File.Create(file).Dispose();
        }

        // Skriver till en fil
        File.WriteAllText(file, "Hello World!");

        // Läser innehållet i en fil
        var text = File.ReadAllText(file);
        Console.WriteLine(text);

        // Tar bort en fil
        File.Delete(file);
    }
}
```

I detta exempel skapar vi en fil på sökvägen "C:\\Temp\\test.txt" om den inte redan finns. Sedan använder vi metoden `File.WriteAllText` för att skriva texten "Hello World!" till filen. Vi använder `File.ReadAllText` för att läsa innehållet i filen och skriva ut det till konsolen. Slutligen tar vi bort filen med `File.Delete`.

Observera `.Dispose()` efter `File.Create`: metoden returnerar en öppen `FileStream`, och lämnar du den öppen får du ett `IOException` ("filen används av en annan process") när nästa rad försöker skriva till samma fil. Egentligen behövs inget `Create` alls här, eftersom `WriteAllText` skapar filen själv om den saknas.

Det finns många fler metoder i File-klassen som kan vara användbara beroende på dina specifika behov. Genom att utforska dokumentationen för File-klassen kan du lära dig mer om var och en av metoderna och hur de kan användas.

### Kopiera, flytta och lägga till

Det här är de tre saker du gör mest efter att filen finns. `File.Move` och `File.Copy` kastar `IOException` om målet redan finns, om du inte skickar med `overwrite: true`:

```csharp
string a = "a.txt";
File.WriteAllText(a, "Hej");
File.AppendAllText(a, " igen");                 // lägg till sist
File.Copy(a, "b.txt", overwrite: true);
File.Move("b.txt", "c.txt", overwrite: true);

Console.WriteLine(File.ReadAllText("c.txt"));
Console.WriteLine(File.Exists("b.txt"));
```

Utskrift:

```text
Hej igen
False
```

`b.txt` finns inte längre, eftersom `Move` flyttade den till `c.txt`. Försöker du flytta eller läsa en fil som inte finns får du `FileNotFoundException`. Exemplen är körda med .NET 10.

## Slutsats

File-klassen i C# erbjuder enkla och kraftfulla metoder för att hantera filer. Oavsett om du behöver skapa, skriva, läsa eller ta bort filer, finns det en metod i File-klassen som kan hjälpa dig. Genom att använda de olika metoderna kan du effektivt arbeta med filsystemet i dina C#-applikationer.

## Termer

- **File**: En klass i System.IO som innehåller metoder för att hantera filer.
- **AppendAllText**: En metod i File-klassen som lägger till text i slutet av en befintlig fil.
- **AppendText**: En metod i File-klassen som öppnar en befintlig fil för skrivning och lägger till text i slutet av filen.
- **Copy**: En metod i File-klassen som kopierar en fil till en ny plats.
- **Create**: En metod i File-klassen som skapar en ny fil.
- **Delete**: En metod i File-klassen som tar bort en befintlig fil.
- **Exists**: En metod i File-klassen som kontrollerar om en fil existerar.
- **Move**: En metod i File-klassen som flyttar en fil till en ny plats.
- **Open**: En metod i File-klassen som öppnar en fil i en FileStream.
- **OpenRead**: En metod i File-klassen som öppnar en fil för läsning.
- **OpenText**: En metod i File-klassen som öppnar en befintlig textfil för läsning.
- **OpenWrite**: En metod i File-klassen som öppnar en fil för skrivning.
- **ReadAllBytes**: En metod i File-klassen som läser innehållet i en binär fil som en byte-array.
- **ReadAllLines**: En metod i File-klassen som läser innehållet i en textfil och returnerar det som en array av strängar.
- **ReadAllText**: En metod i File-klassen som läser innehållet i en textfil och returnerar det som en sträng.
- **ReadLines**: En metod i File-klassen som läser innehållet i en textfil och returnerar det som en uppräkningsbar sekvens av strängar.
- **WriteAllBytes**: En metod i File-klassen som skriver en byte-array till en fil.
- **WriteAllLines**: En metod i File-klassen som skriver en array av strängar till en textfil, en sträng per rad.
- **WriteAllText**: En metod i File-klassen som skriver en sträng till en textfil.

## TL;DR-sammanfattning

File-klassen i C# tillhör namespace System.IO och erbjuder en mängd användbara metoder för filhantering. Du kan använda dessa metoder för att skapa, skriva, läsa och ta bort filer. Exempel på några av de vanligaste metoderna inkluderar AppendAllText, Copy, Delete, Exists och ReadAllText. Genom att använda File-klassen kan du enkelt utföra filrelaterade operationer i dina C#-program.

## Källor

- Microsoft Docs: [File Class (System.IO)](https://docs.microsoft.com/en-us/dotnet/api/system.io.file?view=net-5.0)

Tänk på att `Delete` inte har någon papperskorg. Öva på testfiler, inte på semesterbilderna!

## Obligatorisk Dad-joke

Vad kallar du en fil som alltid berättar skämt?

En "fun"-ktionell fil!
