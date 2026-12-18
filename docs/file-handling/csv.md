---
title: CSV
description: "CSV lagrar data i tabellform som text, och här läser och skriver du den i C#, inklusive fällan med kommatecken i värden."
parent: Filhantering
nav_order: 20
---
# CSV

Filformatet CSV (Comma Separated Values) är ett filformat som används för att lagra data i en tabell. Det är ett vanligt filformat som används för att lagra data i Excel. Det är ett textbaserat filformat som använder kommatecken för att separera värdena i en rad. CSV-filer kan enkelt läsas och skrivas med hjälp av C#-kod.

## Fördelar

CSV-filformatet har flera fördelar när det gäller att lagra och hantera data:

- **Enkelhet**: CSV-filer är lätta att skapa och förstå. Eftersom det är ett textbaserat format kan det enkelt redigeras med hjälp av en textredigerare eller ett kalkylbladsprogram.

- **Kompatibilitet**: CSV-filer kan läsas och skrivas av de flesta programvaror och programmeringsspråk. Detta gör det enkelt att dela och utbyta data mellan olika system.

- **Effektivitet**: CSV-filer är kompakta eftersom de använder en enkel textrepresentation för att lagra data. Detta minimerar filstorleken och gör det snabbt att läsa och skriva data.

- **Tabellstruktur**: CSV-filer behåller tabellstrukturen, vilket gör det enkelt att representera relationella data. Varje rad i filen motsvarar en post i tabellen, och varje kolumn motsvarar en attribut eller en egenskap för posten.

## Begränsningar

Trots sina fördelar har CSV-filer vissa begränsningar att vara medveten om:

- **Ingen standard**: Det finns ingen officiell standard för CSV-filformatet, vilket kan leda till inkompatibiliteter mellan olika implementationer. Det är viktigt att vara medveten om vilka regler och konventioner som används för att skapa och tolka CSV-filer.

- **Begränsad datatypsstöd**: CSV-filer hanterar bara textbaserade data. Om du behöver lagra mer komplexa datatyper som datum, tid eller binära data kan det kräva extra ansträngning för att konvertera och tolka dessa värden korrekt.

- **Brister i struktur**: CSV-filer saknar en inbyggd mekanism för att beskriva datastrukturen. Det innebär att det kan vara svårt att veta vad varje kolumn representerar om det inte finns en tydlig dokumentation eller överenskommelse om filens innehåll.

## Användningsområden

CSV-filer används i olika sammanhang och har många användningsområden:

- **Dataimport och -export**: CSV-filer används ofta för att importera och exportera data från olika program och system. Det kan vara användbart när du behöver överföra data mellan olika databaser, kalkylblad eller applikationer.

- **Dataanalys**: CSV-filer är vanliga inom dataanalys och affärsintelligens. Genom att exportera data från olika källor till CSV-format kan du sammanställa och analysera informationen med hjälp av specialiserade analysverktyg eller skript.

- **Testdata**: CSV-filer kan användas för att skapa testdata för programvarutestning. Genom att generera CSV-filer med olika scenarier och värden kan du testa programmet med olika dataset och se till att det fungerar korrekt i olika situationer.

- **Konfigurationsfiler**: CSV-filer kan användas som en enkel form av konfigurationsfiler. Du kan använda dem för att lagra och läsa in inställningar eller parametrar som behövs för att konfigurera en applikation eller ett system.

## Kodexempel

Här är några kodexempel som visar hur du kan läsa och skriva CSV-filer i C#:

### Läsning av CSV-fil

```csharp
string file = "myfile.csv";
string[] lines = File.ReadAllLines(file);
foreach (string line in lines)
{
    string[] values = line.Split(',');
    foreach (string value in values)
    {
        Console.Write(value + " ");
    }
    Console.WriteLine();
}
```

I det här exemplet används `File.ReadAllLines` för att läsa in alla rader i CSV-filen. Sedan används `string.Split` för att dela upp varje rad i separata värden baserat på kommatecken. Till sist skrivs varje värde ut på konsolen.

### Skrivning till CSV-fil

```csharp
class Person
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string Alias { get; set; }
    public int Age { get; set; }
}

List<Person> people = new List<Person>();
people.Add(new Person { Id = 1, Name = "Clark Kent", Alias = "Superman", Age = 35 });
people.Add(new Person { Id = 2, Name = "Bruce Wayne", Alias = "Batman", Age = 40 });
people.Add(new Person { Id = 3, Name = "Barry Allen", Alias = "Flash", Age = 25 });

string file = "myfile.csv";
StringBuilder sb = new StringBuilder();

// Lägg till rubriker
sb.AppendLine("Id,Namn,Alias,Ålder");

// Lägg till data
foreach (Person person in people)
{
    sb.AppendLine($"{person.Id},{person.Name},{person.Alias},{person.Age}");
}

// Spara filen
File.WriteAllText(file, sb.ToString());
```

I detta exempel används en lista av `Person`-objekt för att hålla data. Sedan används `StringBuilder` för att bygga upp innehållet i CSV-filen. Till sist skrivs strängen till filen med `File.WriteAllText`.

## Kodförklaringar

### File.ReadAllLines

File.ReadAllLines läser in alla rader i en fil och lägger dem i en array. Varje rad blir ett element i arrayen.

### string.Split

string.Split delar upp en sträng i en array av strängar. Den delar upp strängen vid varje komma.

### StringBuilder

StringBuilder är en klass som används för att bygga upp en sträng. Det är en effektivare metod än att använda strängkonkatenation. Det är en klass som finns i System.Text.

### StringBuilder.AppendLine

StringBuilder.AppendLine lägger till en rad till strängen. Den lägger till en radbrytning efter raden.

### File.WriteAllText

File.WriteAllText skriver en sträng till en fil. Den skriver över allt som finns i filen.

## Fällan: värden som innehåller kommatecken

Koden ovan fungerar så länge ingen sätter ett kommatecken i ett värde. Men vad händer med en hjälte som heter `Wayne, Bruce`? Då delar `Split` upp namnet i två värden, och alla kolumner efter det hamnar fel. CSV har en regel för det: ett värde som innehåller kommatecken, citattecken eller radbrytning **omsluts av citattecken**, och citattecken inuti värdet **dubbleras**. Här är både skrivandet och läsandet med den regeln:

```csharp
using System.Text;

string[] row = { "1", "Wayne, Bruce", "Han kallas \"Batman\"", "40" };
string line = string.Join(",", row.Select(Escape));
Console.WriteLine(line);

Console.WriteLine("Naiv Split ger " + line.Split(',').Length + " värden");
List<string> values = SplitCsvLine(line);
Console.WriteLine("Rätt delning ger " + values.Count + " värden:");
values.ForEach(v => Console.WriteLine("  " + v));

// Omslut med citattecken om värdet innehåller kommatecken, citattecken eller radbrytning
static string Escape(string value) =>
    value.IndexOfAny([',', '"', '\n', '\r']) >= 0
        ? "\"" + value.Replace("\"", "\"\"") + "\""
        : value;

static List<string> SplitCsvLine(string line)
{
    var result = new List<string>();
    var current = new StringBuilder();
    bool inQuotes = false;

    for (int i = 0; i < line.Length; i++)
    {
        char c = line[i];
        if (inQuotes)
        {
            if (c == '"' && i + 1 < line.Length && line[i + 1] == '"') { current.Append('"'); i++; }
            else if (c == '"') inQuotes = false;
            else current.Append(c);
        }
        else if (c == '"') inQuotes = true;
        else if (c == ',') { result.Add(current.ToString()); current.Clear(); }
        else current.Append(c);
    }
    result.Add(current.ToString());
    return result;
}
```

Utskrift:

```text
1,"Wayne, Bruce","Han kallas ""Batman""",40
Naiv Split ger 5 värden
Rätt delning ger 4 värden:
  1
  Wayne, Bruce
  Han kallas "Batman"
  40
```

Den naiva `Split` gav fem värden i stället för fyra. Den hemgjorda delaren klarar citattecken på en rad, men inte värden som innehåller radbrytningar. Kommer filen från någon annan, till exempel från ett kalkylark, använd ett färdigt bibliotek som CsvHelper (ej provat här) i stället för att skriva delaren själv. Exemplet är kört med .NET 10.
## Slutsats

CSV-filformatet är ett enkelt och flexibelt sätt att lagra och hantera tabulära data. Det är vanligt förekommande inom olika områden, inklusive datahantering, analys och testning. Med hjälp av C# kan du enkelt läsa och skriva CSV-filer och manipulera data enligt dina behov. Var medveten om dess begränsningar och regler för att få ut mesta möjliga av detta filformat.

## Termer

| Term | Förklaring |
| ---- | ---------- |
| CSV | Comma Separated Values |
| Filformat | Ett sätt att lagra data i en fil |
| Textbaserat | Ett filformat som använder text för att representera data |
| Kompatibilitet | Förmågan att fungera tillsammans med andra system |
| Prestanda | Hur snabbt eller effektivt ett system fungerar |
| Datatyp | En typ av data som kan lagras i en variabel |
| Binär | Ett filformat som använder binära tal för att representera data |
| Datastruktur | Ett sätt att organisera data i en fil |
| Dataanalys | Att analysera data för att hitta mönster och trender |
| Affärsintelligens | Att använda data för att fatta beslut och förbättra verksamheten |
| Testning | Att testa ett program för att hitta fel och problem |
| Konfigurationsfil | En fil som innehåller inställningar och parametrar för ett program |
| Inställningar | Parametrar som används för att konfigurera ett program |

Här är ett exempel på hur du kan skapa en kalender i CSV-format och lägga till evenemang från en lista i C#:

```csharp
using System;
using System.Collections.Generic;
using System.IO;
using System.Text;

class Event
{
    public string Name { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public bool IsFullDay { get; set; }
}

class Program
{
    static void Main()
    {
        // Skapa en lista med evenemang
        List<Event> events = new List<Event>();

        // Lägg till Halloween-evenemang
        DateTime halloween = new DateTime(DateTime.Now.Year, 10, 31);
        events.Add(new Event { Name = "Halloween", StartDate = halloween, EndDate = halloween, IsFullDay = true });

        // Lägg till Jul-evenemang
        DateTime christmas = new DateTime(DateTime.Now.Year, 12, 25);
        events.Add(new Event { Name = "Christmas", StartDate = christmas, EndDate = christmas, IsFullDay = true });

        // Skapa en StringBuilder för att bygga upp CSV-innehållet
        StringBuilder sb = new StringBuilder();

        // Lägg till rubriker
        sb.AppendLine("Subject,Start Date,End Date,All Day Event");

        // Lägg till evenemang i CSV-format
        foreach (Event evnt in events)
        {
            sb.AppendLine($"{evnt.Name},{evnt.StartDate},{evnt.EndDate},{evnt.IsFullDay}");
        }

        // Spara CSV-filen
        string file = "calendar.csv";
        File.WriteAllText(file, sb.ToString());

        Console.WriteLine("Kalender skapad och sparad som calendar.csv.");
    }
}
```

I det här exemplet skapar vi en lista av `Event`-objekt som representerar olika evenemang. Vi lägger till Halloween-evenemanget och Jul-evenemanget med hjälp av `DateTime.Now.Year` för att få rätt år för aktuell körning av programmet.

Sedan använder vi en `StringBuilder` för att bygga upp CSV-innehållet. Vi lägger till rubrikerna för varje kolumn och sedan lägger vi till varje evenemang som en rad i CSV-filen.

Till sist sparar vi CSV-filen med `File.WriteAllText`.

När du kör programmet kommer det att skapa en CSV-fil med namnet "calendar.csv" och spara den i samma mapp där programmet körs. Du kan öppna filen i en textredigerare eller ett kalkylbladsprogram för att se evenemangen i tabellformat.

Observera att detta är bara ett enkelt exempel och du kan anpassa det efter dina specifika behov och använda fler fält eller egenskaper för att representera evenemangen.

Hoppas detta hjälper! Låt mig veta om det är något annat jag kan assistera med.

Du kan importera filen till din kalender i Outlook eller Google Kalender.

Glöm inte att ett kommatecken inne i ett värde kan ställa till det. "Kent, Clark" blir lätt två personer.

## TL;DR

CSV-filformatet är ett enkelt och flexibelt sätt att lagra och hantera tabulära data. Det är vanligt förekommande inom olika områden, inklusive datahantering, analys och testning. Med hjälp av C# kan du enkelt läsa och skriva CSV-filer och manipulera data enligt dina behov. Var medveten om dess begränsningar och regler för att få ut mesta möjliga av detta filformat.

## Länkar

- [CSV-filformatet](https://en.wikipedia.org/wiki/Comma-separated_values)
- [CSV-filformatet i C#](https://docs.microsoft.com/en-us/dotnet/api/system.io.file.readalllines?view=net-5.0)
- [Google Kalender](https://calendar.google.com/)
- [Outlook Kalender](https://outlook.live.com/calendar/0/view/month)
- [Google Kalender CSV](
https://support.google.com/calendar/answer/37118?hl=en&co=GENIE.Platform%3DDesktop#zippy=%2Ccreate-or-edit-a-csv-file)
