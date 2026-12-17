---
title: FTP
description: "FTP och SFTP: protokollen för att flytta filer mellan datorer, och hur du använder dem från C#."
author: Marcus Ackre Medina
parent: APIer
nav_order: 100
has_children: true
---
# FTP

Anna är webbutvecklare och har just gjort klart en ny version av sin webbplats. Nu ska filerna till servern. Hur flyttar man filer över internet? Svaret heter **FTP**, File Transfer Protocol.

## TL;DR

FTP överför filer mellan datorer över ett nätverk. Vanlig FTP skickar allt i klartext, **SFTP** är den krypterade varianten. I det här avsnittet går vi igenom kommandona och sedan hur du gör samma sak från C#.

## När du läst detta ska du kunna

- Förklara vad FTP och SFTP är och skillnaden mellan dem.
- Peka ut vad FTP används till.
- Tolka en enkel FTP-session.

## Vad är FTP?

FTP står för File Transfer Protocol och definierar hur filer flyttas över datornätverk. Protokollet har funnits sedan 1970-talet och används fortfarande, särskilt av webbutvecklare och nätverksadministratörer.

## Fördelar och begränsningar

- **Effektivitet:** FTP klarar stora filer och många filer på en gång.
- **Utbredd:** klienter finns till alla större operativsystem.
- **Klartext:** vanlig FTP krypterar inte, varken lösenord eller innehåll. Det är en risk i osäkra nätverk. Använd SFTP när det är något du vill ha för dig själv.

## Användningsområden

- **Webbplatsadministration:** ladda upp, ändra och ta bort filer på en webbserver.
- **Dataöverföring:** flytta stora datamängder mellan system.
- **Backup:** spara säkerhetskopior på en fjärrserver.

## Annas session

```bash
ftp mittwebbhotell.se
> UserName: AnnaWebb
> Password: [Annas lösenord]
cd public_html
binary
mput *.html
```

Anna loggar in, går till `public_html`, väljer binärt överföringsläge och laddar upp alla sina HTML-filer.

## Sidorna i det här avsnittet

- [FTP filhantering](ftp-basics.md): kommandona, ett i taget
- [FTP-filhantering i C#](ftp-in-code.md): samma sak med `FluentFTP`
- [SFTP-filhantering i C#](sftp-in-code.md): samma sak med `SSH.NET`

## Termer

| Term | Förklaring |
|------|------------|
| FTP | File Transfer Protocol, protokoll för filöverföring |
| SFTP | Filöverföring över SSH, krypterad |
| FTP-klient | Program som ansluter till en FTP-server |

## Slutsats

FTP är gammalt och pålitligt, men pratar lite för högt. Vill du hålla något hemligt, titta på SFTP.

## Obligatorisk dad joke

Varför gillade datorn att gå till stranden? För att den ville surfa på nätet!
