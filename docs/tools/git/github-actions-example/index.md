---
title: GitHub Actions, exempel
description: "Fyra små workflows: en daglig hälsning, en meme-generator, födelsedagshälsningar och ett .NET-test på schemat."
author: Marcus Ackre Medina
parent: "GitHub Actions — CI/CD"
nav_order: 40
has_children: true
---
# GitHub Actions, exempel

Du har sett hur ett workflow bygger och testar ett projekt i [GitHub Actions](../github-actions.md). Men en action kan göra vad som helst som går att skriva som ett kommando. Här är några exempel som är lite roligare än `dotnet test`.

## TL;DR

Alla exempel följer samma mönster: först **när** (`on:`), sedan **vad** (`jobs:` och `steps:`). Kan du det mönstret kan du hitta på egna.

## När du läst detta ska du kunna

- Läsa och förstå ett workflow som körs på schema eller vid en pull request.
- Skriva ett eget workflow efter mönstret *när, sedan vad*.
- Köra ett C#-program som ett steg i ett workflow.

Obs: YAML-filerna på de här sidorna är inte körda på GitHub, för det krävs ett repo. De C#-program som workflows anropar är däremot körda lokalt (se de två följande sidorna).

## Exempel 1: en daglig hälsning

```yaml
name: Daily Greeting
on:
  schedule:
    - cron: '0 8 * * *'
jobs:
  greet:
    runs-on: ubuntu-latest
    steps:
      - name: Send greeting
        run: echo "Good morning, team! Have a great day!"
```

`cron: '0 8 * * *'` betyder 08:00 varje dag (UTC, alltså en eller två timmar tidigare än svensk tid).

## Exempel 2: en meme-generator

Aktiveras när någon öppnar en pull request:

```yaml
name: Meme Generator
on:
  pull_request:
    types: [opened]
jobs:
  meme:
    runs-on: ubuntu-latest
    steps:
      - name: Generate meme
        run: echo "Creating a meme for this pull request... Enjoy!"
```

## Exempel 3: födelsedagshälsning

```yaml
name: Birthday Wishes
on:
  schedule:
    - cron: '0 0 * * *'
jobs:
  wish:
    runs-on: ubuntu-latest
    steps:
      - name: Send birthday wishes
        run: echo "Happy birthday to those celebrating today!"
```

## Exempel 4: kör ett C#-program

Det här är det exempel som är specifikt för .NET. Från .NET 10 kan `dotnet run` köra en enda `.cs`-fil utan projektfil, så ett litet C#-program kan vara ett steg i ditt workflow:

```yaml
name: Nightly Hello
on:
  schedule:
    - cron: '0 3 * * *'
jobs:
  hello:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '10.0.x'
      - name: Run C# script
        run: dotnet run tools/Hello.cs
```

Det är precis det som de två följande sidorna gör, fast med statistik ur git-historiken.

Lade du märke till att alla fyra börjar på samma sätt: först *när*, sen *vad*?

## Sidorna i det här avsnittet

- [Contribution Statistics](commits.md)
- [Commit historik](history.md)

## Slutsats

GitHub Actions är inte bara ett verktyg för att automatisera bygge och test, det är också en plats att ha lite roligt på. Tänk utanför boxen.

## Obligatorisk dad joke

Varför tog GitHub Actions aldrig en paus? För att det var programmerat att alltid vara i action!
