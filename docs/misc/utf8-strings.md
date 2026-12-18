---
title: UTF-8 string literals
description: "UTF-8 string literals — u8-suffix för zero-allocation byte-strängar (C# 11, ninja) — C#-boken av Marcus Ackre Medina"
author: Marcus Ackre Medina
author_github: marcusjobb
author_url: "https://www.linkedin.com/in/marcusmedina/"
school: Nion Education
date: "2026-09-30"
updated: "2026-09-30"
parent: Övrigt
nav_order: 100
---
# UTF-8 string literals

> **Ninjastoff** — används vid lågnivåprogrammering, nätverk och prestandakritisk nätverkskommunikation. Sällan nödvändigt i vanlig applikationskod.

Suffixet `u8` på en sträng ger dig en `ReadOnlySpan<byte>` med UTF-8-kodad data — direkt inbakad i assemblyt, noll allocation, noll konvertering vid körning.

## Problemet — strängar är UTF-16 i .NET

.NET lagrar alla strängar (`string`) som UTF-16. HTTP, JSON och de flesta protokoll pratar UTF-8. Varje konvertering kostar tid och heap-utrymme.

```csharp
// Gammal lösning — allokerar en byte-array vid körning
byte[] header = System.Text.Encoding.UTF8.GetBytes("Content-Type: application/json");
```

## u8-suffix — inbakat i assemblyt

```csharp
// Ny lösning — noll runtime-allokering, data är i assemblyt
ReadOnlySpan<byte> header = "Content-Type: application/json"u8;
```

Kompilatorn konverterar strängen till UTF-8 bytes vid kompilering och bäddar in dem i assemblyt. Vid körning peker `span` direkt mot dem — inget new, inget malloc.

## Grundläggande användning

```csharp
ReadOnlySpan<byte> hello  = "Hello, world!"u8;
ReadOnlySpan<byte> crlf   = "\r\n"u8;
ReadOnlySpan<byte> json   = """{"ok":true}"""u8;   // raw string + u8

Console.WriteLine(hello.Length);   // 13 (bytes, inte tecken — samma här)

// Jämföra bytes
bool match = hello.SequenceEqual("Hello, world!"u8);
Console.WriteLine(match);   // True
```

## Nätverkskod — zero-copy HTTP-headers

```csharp
static readonly ReadOnlyMemory<byte> OkResponse =
    "HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\n\r\n"u8.ToArray();

// Kan skickas direkt till Socket.SendAsync utan konvertering
await socket.SendAsync(OkResponse, SocketFlags.None);
```

`u8`-literaler kan konverteras till `ReadOnlyMemory<byte>` för situationer där du behöver spara dem längre.

## Raw string + u8

```csharp
// Kombinera raw strings med u8 för JSON-templates
ReadOnlySpan<byte> template = """
{
  "status": "ok",
  "version": "1.0"
}
"""u8;
```

## Jämförelse med alternativ

| Metod | Allocation | Konvertering | Kan lagras statiskt |
|-------|------------|-------------|---------------------|
| `Encoding.UTF8.GetBytes(s)` | Ja (varje gång) | Ja (runtime) | Nej |
| `static readonly byte[]` | En gång vid start | Ja (startup) | Ja |
| `"..."u8` + `.ToArray()` | En gång (startup via static) | Nej | Ja |
| `"..."u8` direkt | Noll | Noll | Nej (stack only) |

## Begränsningar

- Bara konstanta strängar — ingen interpolering (`$"hej {name}"u8` fungerar inte)
- `ReadOnlySpan<byte>` lever bara på stacken — kan inte lagras i fält
- Konvertera till `ReadOnlyMemory<byte>` om du behöver lagra den längre

## Tecken är inte bytes

`u8` löser ett prestandaproblem. Bakom det ligger en grundfråga som gäller all kod: en `string` är text, men filer och
nätverk pratar bytes. När texten ska ut ur programmet måste den **kodas**, och då väljer du teckenkodning:

```csharp
using System.Text;

string s = "Hej på dig åäö €";
byte[] utf8 = Encoding.UTF8.GetBytes(s);
byte[] latin1 = Encoding.Latin1.GetBytes(s.Replace("€", "E"));

Console.WriteLine("tecken: " + s.Length);
Console.WriteLine("UTF-8-bytes: " + utf8.Length);
Console.WriteLine("Latin-1-bytes: " + latin1.Length);
```

```text
tecken: 16
UTF-8-bytes: 22
Latin-1-bytes: 16
```

I Latin-1 tar varje tecken en byte. I UTF-8 tar `å`, `ä` och `ö` två bytes var och `€` tre. 16 tecken blev 22 bytes.

```csharp
Console.WriteLine(string.Join(", ", Encoding.UTF8.GetBytes("å")));   // 195, 165
Console.WriteLine(string.Join(", ", Encoding.UTF8.GetBytes("€")));   // 226, 130, 172
```

## Tillbaka till text

Samma kodning åt andra hållet, med `GetString`. Läser du med fel kodning blir det mojibake, den klassiska rotsoppan:

```csharp
byte[] b = Encoding.UTF8.GetBytes("åäö");
Console.WriteLine(Encoding.Latin1.GetString(b));   // Ã¥Ã¤Ã¶
Console.WriteLine(Encoding.UTF8.GetString(b));     // åäö
```

Ser du `Ã¥` där det borde stå `å` har någon läst UTF-8 som Latin-1.

## Length räknar inte alltid tecken

`string.Length` räknar UTF-16-enheter (`char`), inte det du ser som tecken. En emoji är en kodpunkt men två `char`:

```csharp
string emoji = "😀";
Console.WriteLine(emoji.Length);                                // 2
Console.WriteLine(emoji.EnumerateRunes().Count());              // 1
Console.WriteLine(new StringInfo(emoji).LengthInTextElements);  // 1
Console.WriteLine(Encoding.UTF8.GetByteCount(emoji));           // 4
```

Fyra sätt att mäta, tre olika tal: 2 UTF-16-enheter, 1 kodpunkt (`Rune`), 1 tecken för ögat (`StringInfo`) och 4 bytes i UTF-8.
Alla är rätt beroende på vad du menar. (`StringInfo` finns i `System.Globalization`.)

Exemplen är körda med .NET 10.

## TL;DR

```csharp
// Konstant UTF-8 data — noll allokering, noll konvertering
ReadOnlySpan<byte> ping = "PING"u8;
ReadOnlySpan<byte> json = """{"ok":true}"""u8;

// Spara i statiskt fält om du behöver den längre
static readonly ReadOnlyMemory<byte> Header =
    "Content-Type: application/json\r\n"u8.ToArray();
```

`u8` är för kod som hanterar rå bytes — parsers, protokoll, binärt I/O. I vanlig applikationskod är `string` rätt val.
