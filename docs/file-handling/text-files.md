---
title: Textfiler
description: "Textfiler är en vanlig filtyp som används för att lagra text. Det är ett textbaserat filformat som används för att lagra data rent allmänt."
parent: Filhantering
nav_order: 10
---
# Textfiler

Textfiler är en vanlig filtyp som används för att lagra text. Det är ett textbaserat filformat som används för att lagra data rent allmänt.

Vi börjar lätt: en fil och några rader text.

## När du läst detta ska du kunna

- Skapa, läsa, lägga till i, skriva över och radera en textfil.
- Spara och läsa in en lista med rader.
- Läsa och spara en textfil som ligger på en webbadress.
- Skilja på att lägga till text och att skriva över.

## Skapa en textfil

Hur man skapar en textfil i C#

```csharp
string contents = "Godmorgon, Mr Bond! Jag har ett meddelande till dig.";
string fileName = "Message.txt";
File.WriteAllText(fileName, contents);
```

## Läs in en textfil

```csharp
string contents = File.ReadAllText("Message.txt");
```

## Spara en lista i en textfil

```csharp
List<string> names = new List<string>();
names.Add("Picard");
names.Add("Janeway");
names.Add("Kirk");
names.Add("Sisko");
names.Add("Archer");
File.WriteAllLines("names.txt", names);
```

## Läs in en lista från en textfil

```csharp
List<string> names = File.ReadAllLines("names.txt").ToList();
```

## Lägg till text i en textfil

`File.WriteAllText` skriver över. Vill du behålla det som redan står i filen använder du `File.AppendAllText`:

```csharp
File.AppendAllText("Message.txt", Environment.NewLine + "Uppdraget är enkelt: sök upp den fiktiva elakingen.");
Console.WriteLine(File.ReadAllText("Message.txt"));
```

Utskriften:

```plaintext
Godmorgon, Mr Bond! Jag har ett meddelande till dig.
Uppdraget är enkelt: sök upp den fiktiva elakingen.
```

## Skriv över en textfil

Anropar du `File.WriteAllText` på en fil som redan finns ersätts allt innehåll, utan varning:

```csharp
File.WriteAllText("Message.txt", "Meddelandet har raderats ur minnet.");
Console.WriteLine(File.ReadAllText("Message.txt"));   // Meddelandet har raderats ur minnet.
```

La du märke till skillnaden mellan att lägga till och att skriva över? Det är ett enda ord i metodnamnet. Välj fel och meddelandet är borta.

## Radera en textfil

`File.Delete` ger inget fel om filen saknas, men det är ändå vanligt att kontrollera först:

```csharp
if (File.Exists("Message.txt"))
{
    File.Delete("Message.txt");
    Console.WriteLine("Textfilen har raderats.");
}
```

## Hantera att filen saknas

`File.ReadAllText` kastar ett `FileNotFoundException` om filen inte finns:

```csharp
try
{
    string text = File.ReadAllText("finns-inte.txt");
}
catch (FileNotFoundException)
{
    Console.WriteLine("Textfilen kunde inte hittas.");
}
```

## Läs in en textfil från en URL

En webbadress läser vi med `HttpClient`. Skapa en enda och återanvänd den:

```csharp
using var http = new HttpClient();
string text = await http.GetStringAsync("https://minwebbsida.se/text.txt");
Console.WriteLine(text);
```

## Spara en textfil från en URL

Vill du spara filen hämtar du strömmen och kopierar den till en fil:

```csharp
await using var stream = await http.GetStreamAsync("https://minwebbsida.se/text.txt");
await using var file = File.Create("text.txt");
await stream.CopyToAsync(file);
Console.WriteLine("Textfilen har sparats.");
```

(Adressen är påhittad. Jag körde båda exemplen mot en liten lokal testserver som svarade med två rader text.)

## Kodförklaring

### File.WriteAllText

Skriver en sträng till en fil. Om filen inte finns skapas den. Om filen finns skrivs den över.

### File.ReadAllText

Läser in en fil och returnerar innehållet som en sträng.

### File.WriteAllLines

Skriver en lista till en fil. Varje element i listan hamnar på en egen rad.

### File.ReadAllLines

Läser in en fil och returnerar innehållet som en lista. Varje rad i filen hamnar på en egen plats i listan.

### List<string>

En vanlig generisk lista som innehåller strängar.

### File.AppendAllText

Lägger text sist i en fil. Finns inte filen skapas den.

### File.Delete

Tar bort en fil.

### HttpClient

Hämtar innehåll från en webbadress. `GetStringAsync` ger texten, `GetStreamAsync` ger en ström som du kan kopiera till en fil.

## Termer

| Term | Förklaring |
|------|------------|
| Fil | En samling data som lagras på en enhet |
| Sökväg | En sträng som pekar ut var filen finns |
| Append | Att lägga till sist i en fil i stället för att skriva över |
| Ström (stream) | En följd av data som läses eller skrivs bit för bit |
| Överskrivning | När nytt innehåll ersätter allt som stod i filen |

## Obligatorisk dad joke

Varför gillar textfiler att gå på fester? För att de alltid har något att skriva hem om!
