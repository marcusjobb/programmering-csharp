---
title: Binära filer
description: "Skapa och läsa binära filer i C# med BinaryWriter och BinaryReader, och varför BinaryFormatter inte längre får användas."
parent: Filhantering
nav_order: 50
---
# Binära filer

Binära filer är filer som består av bytes. I stället för att spara data som text kan vi spara allt möjligt: tal, bilder, ljud eller en hel lista med objekt. Det är faktiskt ganska coolt.

## När du läst detta ska du kunna

- Skriva och läsa tal och strängar med `BinaryWriter` och `BinaryReader`.
- Förklara varför ordningen du skriver i måste vara samma som ordningen du läser i.
- Läsa och skriva rådata med `File.ReadAllBytes` och `File.WriteAllBytes`.
- Förklara varför `BinaryFormatter` är borttagen, och vad du använder i stället.

## Vi bestämmer formatet själva: BinaryWriter och BinaryReader

`BinaryWriter` skriver C#:s grundtyper som bytes. `BinaryReader` läser tillbaka dem. Det finns inga rubriker eller fält i filen, bara bytes. Därför måste du läsa i exakt samma ordning som du skrev.

Vi sparar några skurkar och hjältar från Nakatomi Plaza:

```csharp
var persons = new List<Person>
{
    new("Bruce Willis", 32),
    new("Bonnie Bedelia", 39),
    new("Alan Rickman", 42),
};

// Skriv: först antalet, sedan varje person
using (var writer = new BinaryWriter(File.Open("diehard.bin", FileMode.Create)))
{
    writer.Write(persons.Count);
    foreach (Person p in persons)
    {
        writer.Write(p.Name);
        writer.Write(p.Age);
    }
}

// Läs: exakt samma ordning
using (var reader = new BinaryReader(File.Open("diehard.bin", FileMode.Open)))
{
    int count = reader.ReadInt32();
    for (int i = 0; i < count; i++)
    {
        string name = reader.ReadString();
        int age = reader.ReadInt32();
        Console.WriteLine($"Namn: {name}, Ålder: {age}");
    }
}
Console.WriteLine($"Filstorlek: {new FileInfo("diehard.bin").Length} bytes");

record Person(string Name, int Age);
```

Utskrift:

```text
Namn: Bruce Willis, Ålder: 32
Namn: Bonnie Bedelia, Ålder: 39
Namn: Alan Rickman, Ålder: 42
Filstorlek: 57 bytes
```

Vi skriver antalet först. Utan det vet läsaren inte när det är slut. `using` stänger filen åt oss, även om något går fel. `FileMode.Create` skapar filen, eller ersätter den om den redan finns. Strängar skrivs med sin längd först, så `ReadString` vet hur långt den ska läsa.

## Rådata: bytes in, bytes ut

Ska du bara flytta bytes, till exempel en bild, behöver du varken `BinaryWriter` eller något format. Då räcker två metoder:

```csharp
byte[] bytes = File.ReadAllBytes("diehard.bin");
Console.WriteLine($"Första bytena: {bytes[0]}, {bytes[1]}, {bytes[2]}, {bytes[3]}");   // 3, 0, 0, 0
File.WriteAllBytes("kopia.bin", bytes);
```

De fyra första bytena är antalet personer (3) som ett `int`, med den minst signifikanta byten först.

## Hela objekt: inte med BinaryFormatter

Förr skrev man hela objekt till en binärfil med `BinaryFormatter`. Det fungerar inte längre. Klassen är osäker, eftersom en manipulerad fil kan få ditt program att skapa objekt och köra kod du aldrig tänkt dig. Den blev föråldrad i .NET 5 och är borttagen i .NET 9. Kör du den i .NET 10 får du:

```text
PlatformNotSupportedException: BinaryFormatter serialization and deserialization have been removed.
```

C# har alltså ingen direkt motsvarighet till att "bara spara objektet". Vill du spara hela objekt väljer du ett format som du kan läsa med ögonen och som inte kan köra kod, till exempel JSON ([JSON](json.md)):

```csharp
using System.Text.Json;

byte[] json = JsonSerializer.SerializeToUtf8Bytes(persons);
File.WriteAllBytes("diehard.json", json);

List<Person> fromFile = JsonSerializer.Deserialize<List<Person>>(File.ReadAllBytes("diehard.json"))!;
fromFile.ForEach(Console.WriteLine);
```

Utskrift:

```text
Person { Name = Bruce Willis, Age = 32 }
Person { Name = Bonnie Bedelia, Age = 39 }
Person { Name = Alan Rickman, Age = 42 }
```

## Vilket ska jag välja?

| Behov | Verktyg |
|-------|---------|
| Eget, litet filformat med tal och text | `BinaryWriter` / `BinaryReader` |
| Spara objekt eller utbyta data med andra program | JSON, XML eller CSV |
| Bilder och annan rådata | `File.ReadAllBytes` / `File.WriteAllBytes` |
| Spara objekt med `BinaryFormatter` | Gör det inte, den är borttagen |

## TL;DR

```csharp
// Skriv och läs i samma ordning
writer.Write(42);
writer.Write("Hej");
int tal = reader.ReadInt32();
string text = reader.ReadString();

// Rådata
byte[] bytes = File.ReadAllBytes("bild.png");
```

Exemplen är körda med .NET 10. Öppna `diehard.bin` i Anteckningar efteråt. Ser det ut som om katten gått på tangentbordet? Då har du gjort rätt.

## Obligatorisk Dad-joke

Vet du vad som är binärens favoritdryck?

Byte-kaffe! ☕️
