---
title: FTP-filhantering i C#
description: "Lista, ladda upp, ladda ner och radera filer på en FTP-server från C# med biblioteket FluentFTP."
author: Marcus Ackre Medina
parent: FTP
nav_order: 20
---
# FTP-filhantering i C#

Har du någonsin dragit filer till en server för hand, om och om igen? Då låter vi C# göra det åt dig.

.NET har ingen modern FTP-klient inbyggd (den gamla `FtpWebRequest` är avrådd för nya projekt). Vi använder paketet **FluentFTP** från NuGet:

```bash
dotnet add package FluentFTP
```

## När du läst detta ska du kunna

- Ansluta och logga in på en FTP-server med `AsyncFtpClient`.
- Lista, ladda upp, ladda ner och radera filer.
- Skicka flera filer på en gång.

## Verifierat och inte verifierat

Koden på den här sidan är körd mot en lokal FTP-server i Docker (FluentFTP 55.1.0, .NET 10), alltså inte mot en server ute på internet. Servern startades så här. Port- och lösenordsvalen är bara för test:

```bash
docker run -d --name ftp-test -p 2121:21 -p 21000-21010:21000-21010 \
  -e USERS="anna|hemligt" -e ADDRESS=127.0.0.1 \
  -e MIN_PORT=21000 -e MAX_PORT=21010 delfer/alpine-ftp-server
```

Den här servern lägger Annas filer i `/ftp/anna`. På din riktiga server har du en annan sökväg: fråga webbhotellet.

## Anslut och logga in

`AsyncFtpClient` tar adress, användarnamn, lösenord och port. `AutoConnect` provar sig fram till inställningar som servern accepterar (inklusive kryptering om den finns).

```csharp
using FluentFTP;

var client = new AsyncFtpClient("127.0.0.1", "anna", "hemligt", 2121);
await client.AutoConnect();
```

Lösenord ska aldrig stå i koden. Läs dem från konfiguration eller användarhemligheter (se [appsettings och connection strings](../../sql/configuration.md)).

## Lista filer

```csharp
foreach (FtpListItem item in await client.GetListing("/ftp/anna"))
    Console.WriteLine($"{item.Type}: {item.Name} ({item.Size} byte)");
```

## Ladda upp, ladda ner och kopiera

```csharp
// Lokal fil till servern
await client.UploadFile("lokalt/hej.txt", "/ftp/anna/hej.txt");

// Från servern till lokal fil
await client.DownloadFile("nedladdat.txt", "/ftp/anna/hej.txt");
```

Notera ordningen: vid `UploadFile` kommer den lokala sökvägen först, vid `DownloadFile` också. Lokalt först, servern sist, i båda.

## Skapa en tom fil

```csharp
await client.UploadBytes([], "/ftp/anna/tom.txt");
```

## Radera en fil

```csharp
Console.WriteLine(await client.FileExists("/ftp/anna/tom.txt"));   // True
await client.DeleteFile("/ftp/anna/tom.txt");
Console.WriteLine(await client.FileExists("/ftp/anna/tom.txt"));   // False
```

## Flera filer

```csharp
var results = await client.UploadFiles(
    ["lokalt/a.txt", "lokalt/b.txt", "lokalt/c.txt"],
    "/ftp/anna", FtpRemoteExists.Overwrite);
Console.WriteLine($"Skickade {results.Count} filer");
```

Vill du flytta en hel mapp finns `UploadDirectory` och `DownloadDirectory`. De har jag inte provat här.

## Stäng anslutningen

```csharp
await client.Disconnect();
```

## Utskrift från testkörningen

```plaintext
Upload: Success
Nedladdat: Hej från Annas dator!
Flera filer: 3 st
Finns tom.txt? True
Finns tom.txt efter delete? False
```

## Slutsats

Anslut, logga in, gör jobbet och glöm inte att koppla ner efter dig. Mer om biblioteket finns i [FluentFTP på GitHub](https://github.com/robinrodricks/FluentFTP). Behöver du kryptering? Då är [SFTP](sftp-in-code.md) nästa steg.

## Obligatorisk dad joke

Varför gick FTP:n till doktorn? Den kände sig inte synkroniserad!
