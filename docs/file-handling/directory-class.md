---
title: Directory-klassen
description: "Directory-klassen skapar, listar, söker bland, flyttar och tar bort mappar."
parent: Filhantering
nav_order: 80
---
# Directory-klassen

Har du någonsin skapat mappar för hand, en efter en, och tänkt att datorn borde kunna göra det själv? Det kan den. Vi tittar på Directory-klassen i C#.


## TL;DR

Directory-klassen i C# tillhandahåller en mängd användbara metoder för att hantera kataloger och filer. Den låter oss skapa, ta bort, flytta och söka efter kataloger och filer på ett enkelt sätt. Genom att använda Directory-klassen kan vi göra våra filhanteringsuppgifter mer effektiva och smidiga.

## När du läst detta ska du kunna

- Förstå vad Directory-klassen är och vad den kan göra.
- Använda Directory-klassen för att skapa, ta bort, flytta och söka efter kataloger och filer.
- Förstå fördelarna och begränsningarna med att använda Directory-klassen.
- Känna till olika användningsområden för Directory-klassen.

## Introduktion

I C# är Directory-klassen en del av System.IO-rymden och ger oss metoder för att utföra olika operationer på kataloger och filer i vårt filsystem. Den erbjuder enkel och smidig hantering av filsystemets struktur och ger oss möjlighet att interagera med kataloger och filer på ett programmatiskt sätt.

## Beskrivning

Directory-klassen tillhandahåller ett brett utbud av metoder för att utföra olika uppgifter relaterade till kataloger och filer. Här är några av de vanligaste metoderna som Directory-klassen erbjuder:

- `CreateDirectory`: Skapar en ny katalog på den angivna sökvägen.
- `Delete`: Tar bort en katalog eller en fil från den angivna sökvägen.
- `Move`: Flyttar en katalog eller en fil från en sökväg till en annan.
- `GetDirectories`: Returnerar en array med sökvägarna till alla underkataloger i en given katalog.
- `GetFiles`: Returnerar en array med sökvägarna till alla filer i en given katalog.
- `Exists`: Kontrollerar om en katalog eller en fil finns på den angivna sökvägen.

Genom att använda dessa metoder kan vi enkelt utföra olika filhanteringsoperationer och navigera genom filsystemet i våra C#-program.

## Fördelar

Användningen av Directory-klassen ger oss flera fördelar när vi arbetar med kataloger och filer i C#:

1. **Enkel hantering av kataloger och filer**: Directory-klassen abstraherar komplexiteten av filsystemet och tillhandahåller enkla metoder för att utföra vanliga filhanteringsuppgifter.
2. **Tidsbesparing**: Genom att använda Directory-klassen kan vi undvika att skriva repetitiv kod för att hantera kataloger och filer. Det sparar vår tid och gör vår kod mer effektiv.
3. **Flexibilitet**: Directory-klassen ger oss möjlighet att utföra olika operationer på kataloger och filer, såsom skapande, borttagning, flyttning och sökning, vilket ger oss en hög grad av flexibilitet i vår filhantering.

## Begränsningar

Trots sina många fördelar finns det några begränsningar att tänka på när man använder Directory-klassen:

1. **Filbehörighet**: Vissa filsystemoperationer kan kräva specifika behörigheter för att utföras. Om behörighet saknas kan det leda till undantag eller misslyckade operationer.
2. **Filnamnsvalidering**: Directory-klassen förlitar sig på att de angivna sökvägarna och filnamnen är giltiga enligt filsystemets regler. Ogiltiga sökvägar eller filnamn kan orsaka fel eller undantag vid användning av Directory-klassen.

Det är viktigt att vara medveten om dessa begränsningar och hantera dem korrekt i vårt program.

## Användningsområden

Directory-klassen kan användas i en mängd olika scenarier där vi behöver interagera med kataloger och filer. Här är några exempel på användningsområden för Directory-klassen:

- Skapa en ny katalogstruktur för att organisera filer.
- Ta bort oönskade filer eller kataloger från filsystemet.
- Flytta filer mellan olika kataloger eller flytta hela kataloger.
- Söka efter specifika filer eller kataloger i en given sökväg.

Dessa exempel representerar bara några av de många sätt som Directory-klassen kan användas för att underlätta vår filhantering i C#.

## Exempelkod

Nu ska vi titta på ett exempel på hur vi kan använda Directory-klassen i C#. I det här exemplet ska vi skapa en ny katalog och flytta en fil till den.

```csharp
using System;
using System.IO;

public class Program
{
    public static void Main(string[] args)
    {
        // Skapa en ny katalog
        Directory.CreateDirectory("MittProjekt");

        // Flytta en fil till den nya katalogen
        string sourceFile = "fil.txt";
        string destinationFile = Path.Combine("MittProjekt", "fil.txt");
        File.Move(sourceFile, destinationFile);

        Console.WriteLine("Filen har flyttats till den nya katalogen.");
    }
}
```

I det här exemplet använder vi `CreateDirectory`-metoden för att skapa en ny katalog med namnet "MittProjekt". Sedan använder vi `Move`-metoden från `File`-klassen för att flytta en befintlig fil, "fil.txt", till den nyss skapade katalogen.

## Lista, söka och ta bort mappar

`Directory` kan mer än att skapa och flytta. Här bygger vi en liten mappstruktur och går igenom den: lista en nivå eller hela trädet, hitta filer på namn och på innehåll, radera en fil och till sist ta bort hela mappen.

```csharp
string rot = "hemligt";
Directory.CreateDirectory(Path.Combine(rot, "under"));
File.WriteAllText(Path.Combine(rot, "Katt.txt"), "mjau");
File.WriteAllText(Path.Combine(rot, "Hemlighet.txt"), "ingen får se det här");
File.WriteAllText(Path.Combine(rot, "under", "anteckningar.txt"), "Mitt Lösenord är 1234");

// Lista: en nivå respektive hela trädet
foreach (string f in Directory.GetFiles(rot).Order())
    Console.WriteLine("list: " + f);
foreach (string f in Directory.EnumerateFiles(rot, "*", SearchOption.AllDirectories).Order())
    Console.WriteLine("walk: " + f);
foreach (string f in Directory.GetFiles(rot, "*.txt", SearchOption.AllDirectories).Order())
    Console.WriteLine("glob: " + Path.GetFileName(f));

// Filer vars namn innehåller "Katt"
foreach (string f in Directory.EnumerateFiles(rot, "*Katt*", SearchOption.AllDirectories))
    Console.WriteLine("Namn: " + f);

// Filer med texten "Lösenord" i sig
foreach (string f in Directory.EnumerateFiles(rot, "*", SearchOption.AllDirectories))
{
    if (File.ReadLines(f).Any(rad => rad.Contains("Lösenord")))
        Console.WriteLine("Text: " + f);
}

// Hitta och radera filen "Hemlighet"
foreach (string f in Directory.GetFiles(rot, "*Hemlighet*", SearchOption.AllDirectories))
{
    File.Delete(f);
    Console.WriteLine("Raderade: " + f);
}

try { Directory.Delete(rot); }
catch (IOException e) { Console.WriteLine("Delete utan true: " + e.GetType().Name); }
Directory.Delete(rot, recursive: true);
Console.WriteLine("Finns kvar: " + Directory.Exists(rot));
```

Utskrift (på Linux, på Windows blir snedstrecken bakåt):

```text
list: hemligt/Hemlighet.txt
list: hemligt/Katt.txt
walk: hemligt/Hemlighet.txt
walk: hemligt/Katt.txt
walk: hemligt/under/anteckningar.txt
glob: Hemlighet.txt
glob: Katt.txt
glob: anteckningar.txt
Namn: hemligt/Katt.txt
Text: hemligt/under/anteckningar.txt
Raderade: hemligt/Hemlighet.txt
Delete utan true: IOException
Finns kvar: False
```

- `GetFiles` ger en array direkt, `EnumerateFiles` levererar träffarna efter hand och passar bättre i stora mappar.
- `SearchOption.AllDirectories` tar med alla undermappar. Mönstret (`*.txt`, `*Katt*`) matchar bara filnamnet.
- Ordningen från filsystemet är inte garanterad, så vi sorterade med `Order()` för att få samma utskrift varje gång.
- `Directory.Delete(rot)` vägrar ta bort en mapp som inte är tom. Med `recursive: true` försvinner allt i den, utan papperskorg. Dubbelkolla sökvägen innan du kör, särskilt om den kommer från användaren.

Exemplet är kört med .NET 10.

## Slutsats

Directory-klassen i C# är ett kraftfullt verktyg för att hantera kataloger och filer i våra C#-program. Genom att använda dess olika metoder kan vi enkelt skapa, ta bort, flytta och söka efter kataloger och filer. Det ger oss flexibilitet och effektivitet i vår filhantering. Så låt oss börja använda Directory-klassen och utforska de spännande möjligheterna den erbjuder!

## Termtabell

| Term      | Förklaring                                      |
|-----------|-------------------------------------------------|
| Katalog   | En samling av filer och underkataloger i ett filsystem.  |
| Fil       | En samling av data som är lagrad på en lagringsenhet.     |
| Filsystem | En strukturerad metod för att lagra, organisera och komma åt filer och kataloger. |

## Obligatorisk Dad-joke

Varför klagade katalogen över att den var trött?

Den sa att den hade för många filer att sova på!
