---
title: SFTP-filhantering i C#
description: "Säker filöverföring över SSH från C# med biblioteket SSH.NET."
author: Marcus Ackre Medina
parent: FTP
nav_order: 30
---
# SFTP-filhantering i C#

Samma sak som FTP, fast nu låser vi dörren efter oss.

SFTP körs över SSH och är krypterat. Det är alltså inte "FTP med lås" utan ett eget protokoll. I C# använder vi paketet **SSH.NET**:

```bash
dotnet add package SSH.NET
```

## När du läst detta ska du kunna

- Ansluta till en SFTP-server med `SftpClient`.
- Lista, ladda upp, ladda ner och radera filer och mappar.
- Stänga anslutningen på rätt sätt.

## Verifierat

Koden är körd mot en lokal SFTP-server i Docker (SSH.NET 2026.0.1, .NET 10), inte mot en server på internet:

```bash
docker run -d --name sftp-test -p 2222:22 atmoz/sftp anna:hemligt:::upload
```

Mappen `upload` är Annas skrivbara mapp på den servern.

## Anslut

```csharp
using Renci.SshNet;

using var sftp = new SftpClient("127.0.0.1", 2222, "anna", "hemligt");
sftp.Connect();
```

`using` ser till att anslutningen städas bort när du är klar. I riktig drift vill du hellre logga in med nyckel än lösenord, och du ska kontrollera serverns fingeravtryck (`HostKeyReceived`) i stället för att lita på vem som helst. Det har jag inte gått igenom här.

## Lista filer

`ListDirectory` tar med `.` och `..`, så filtrera bort dem:

```csharp
foreach (var f in sftp.ListDirectory("upload").Where(f => f.Name is not ("." or "..")))
    Console.WriteLine(f.Name);
```

## Ladda upp och ner

Här jobbar vi med strömmar:

```csharp
using (var fs = File.OpenRead("lokalt/hej.txt"))
    sftp.UploadFile(fs, "upload/hej.txt");

using (var fs = File.Create("nedladdat.txt"))
    sftp.DownloadFile("upload/hej.txt", fs);

Console.WriteLine(File.ReadAllText("nedladdat.txt"));   // Hej från Annas dator!
```

## Mappar och radera

```csharp
sftp.CreateDirectory("upload/ny");
sftp.DeleteFile("upload/hej.txt");
sftp.DeleteDirectory("upload/ny");
```

## Stäng anslutningen

```csharp
sftp.Disconnect();
```

## Slutsats

Inte så farligt, eller hur? Jämför med [FTP i C#](ftp-in-code.md): samma tankesätt, men här hittar du allt på ett och samma objekt.

## Obligatorisk dad joke

Varför var SFTP:n stolt? Eftersom det alltid höll saker låsta och säkra!
