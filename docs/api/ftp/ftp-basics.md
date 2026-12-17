---
title: FTP filhantering
description: "De vanligaste FTP-kommandona: lista, ladda upp, ladda ner, radera och hantera flera filer."
author: Marcus Ackre Medina
parent: FTP
nav_order: 10
---
# FTP filhantering

När du är ansluten till en FTP-server vill du oftast göra några få saker: lista, skapa, läsa, radera och kopiera filer. Ibland många filer på en gång. Vi testar, ett kommando i taget.

## När du läst detta ska du kunna

- Lista filer på en FTP-server.
- Ladda upp, ladda ner och radera filer.
- Hantera flera filer med `mput` och `mget`.

## Lista filer

```bash
ls
```

## Skapa en ny fil

Med FTP kan du inte skapa en tom fil direkt. Skapa den lokalt och ladda upp den med `put`:

```bash
put local_empty_file.txt
```

## Läsa en fil

FTP är till för filöverföring, så att "läsa" en fil betyder att ladda ner den:

```bash
get file_to_read.txt
```

## Radera en fil

```bash
delete file_to_delete.txt
```

## Kopiera mellan din dator och servern

Till servern:

```bash
put local_file.txt
```

Från servern:

```bash
get server_file.txt
```

## Flera filer

Skicka flera filer till servern:

```bash
mput file1.txt file2.txt file3.txt
mput *.txt
```

Hämta flera filer från servern:

```bash
mget fileA.txt fileB.txt fileC.txt
mget *.txt
```

## Termer

| Term | Förklaring |
|------|------------|
| `ls` | Lista filer och kataloger på servern |
| `put` | Ladda upp en fil |
| `get` | Ladda ner en fil |
| `delete` | Radera en fil på servern |
| `mput` | Ladda upp flera filer |
| `mget` | Ladda ner flera filer |

## Slutsats

Nu kan du flytta filer utan att resa dig från stolen. Tänk på att vanlig FTP skickar allt i klartext, så skicka inga hemligheter den vägen. Hur gör vi det från C#? Det visar [nästa sida](ftp-in-code.md).

## Obligatorisk dad joke

Varför var datorn kall? Den hade för många fönster öppna!
