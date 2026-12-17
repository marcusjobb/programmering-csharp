---
title: Contribution Statistics
description: "En action som skriver en markdown-fil med hur många commits varje person gjort, hur många rader som lagts till och tagits bort, och senaste commit. Skriven som ett C#-program."
author: Marcus Ackre Medina
parent: GitHub Actions, exempel
nav_order: 10
---
# Contribution Statistics

Den här actionen skriver en markdown-fil med statistik över hur många commits varje person har gjort, hur många rader de har lagt till och tagit bort, och vilken commit som var den senaste.

Själva räknandet gör ett litet C#-program, `tools/Stats.cs`, som workflowet kör med `dotnet run`. Det går att skriva i bash, men C# är lättare att läsa och att testa på din egen dator.

## Programmet

Programmet frågar `git log` och går igenom utskriften. Varje commit får en rad som börjar med `@`, följd av en rad per ändrad fil (`numstat`).

```csharp
using System.Diagnostics;

// Kör git och ger tillbaka utskriften som text
static string Git(string arguments)
{
    var psi = new ProcessStartInfo("git", arguments) { RedirectStandardOutput = true };
    using var process = Process.Start(psi)!;
    var output = process.StandardOutput.ReadToEnd();
    process.WaitForExit();
    return output;
}

// En rad per commit: "@Namn, epost, hash", följt av numstat-rader "tillagda<TAB>borttagna<TAB>fil"
var contributors = new Dictionary<string, Contributor>();
Contributor? current = null;

foreach (var line in Git("log --pretty=format:@%aN%x1f%aE%x1f%h --numstat").Split('\n'))
{
    if (line.StartsWith('@'))
    {
        var parts = line[1..].Split('\u001f');
        var key = parts[1];                        // e-posten identifierar personen
        if (!contributors.TryGetValue(key, out current))
            contributors[key] = current = new Contributor(parts[0], parts[1], parts[2]);
        current.Commits++;
    }
    else if (line.Split('\t') is [var added, var deleted, _] && current is not null)
    {
        // binärfiler visar "-" i stället för siffror
        if (int.TryParse(added, out var a)) current.Added += a;
        if (int.TryParse(deleted, out var d)) current.Deleted += d;
    }
}

Console.WriteLine("# Commit statistik");
Console.WriteLine();
Console.WriteLine("| Contributor | Email | Commits | Added | Deleted | Last Commit |");
Console.WriteLine("|-------------|-------|---------|-------|---------|-------------|");
foreach (var c in contributors.Values.OrderByDescending(c => c.Commits))
    Console.WriteLine($"| {c.Name} | {c.Email} | {c.Commits} | {c.Added} | {c.Deleted} | {c.LastCommit} |");

// Den första commiten vi ser i loggen är den senaste, så LastCommit sätts i konstruktorn
class Contributor(string name, string email, string lastCommit)
{
    public string Name { get; } = name;
    public string Email { get; } = email;
    public string LastCommit { get; } = lastCommit;
    public int Commits { get; set; }
    public int Added { get; set; }
    public int Deleted { get; set; }
}
```

Några saker att lägga märke till:

- `line.Split('\t') is [var added, var deleted, _]` är ett *list pattern*: raden ska ha precis tre delar.
- Binärfiler visar `-` i stället för siffror, därför `int.TryParse`.
- Skiljetecknet `\u001f` (`%x1f` i git) valde jag eftersom det aldrig finns i ett namn eller en e-postadress.
- Personen identifieras med e-posten, inte namnet.

Programmet är körd lokalt mot ett testrepo med tre personer. Resultatet:

```plaintext
| Contributor | Email | Commits | Added | Deleted | Last Commit |
|-------------|-------|---------|-------|---------|-------------|
| Batman | batman@cave.org | 2 | 72 | 1 | 38697af |
| GitHub Action | action@github.com | 1 | 0 | 0 | 27d88b2 |
| Robin | robin@batcave.org | 1 | 21 | 0 | c394e81 |
```

## Workflowet

```yaml
name: Generate Contribution Statistics

on:
  push:
    branches:
      - main

env:
  DOTNET_NOLOGO: true

jobs:
  generate-stats:
    runs-on: ubuntu-latest
    permissions:
      contents: write
    if: github.event.pusher.email != 'action@github.com'

    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Set up .NET
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '10.0.x'

      - name: Set up Git user
        run: |
          git config user.name "GitHub Action"
          git config user.email "action@github.com"

      - name: Generate statistics
        run: dotnet run tools/Stats.cs > CONTRIBUTORS.md

      - name: Commit and push
        run: |
          git add CONTRIBUTORS.md
          git commit -m "Update CONTRIBUTORS.md file" || echo "No changes to commit"
          git push

      - name: Yay!
        run: echo Marcus Was Here!
```

Workflowet i sig är inte körd på GitHub.

## Förklaring av workflowet

- **`on: push` till `main`:** körs när någon pushar till main. Man kan också köra vid `pull_request`.
- **`permissions: contents: write`:** actionen får skriva till repot. Utan det kan den inte pusha filen.
- **`if: github.event.pusher.email != 'action@github.com'`:** vi vill inte att actionens egen commit startar actionen igen. (Pushar som görs med det inbyggda `GITHUB_TOKEN` startar normalt inga nya workflows, så det här är ett extra skyddsnät.)
- **`fetch-depth: 0`:** hämtar hela historiken. Utan det får du bara den senaste commiten och statistiken blir fel.
- **`setup-dotnet`:** installerar .NET 10 på maskinen.
- **`dotnet run tools/Stats.cs > CONTRIBUTORS.md`:** programmet skriver markdown till standard ut, och `>` sparar det i filen. Därför får programmet inte skriva något annat till standard ut. `DOTNET_NOLOGO` stänger av välkomsttexten.
- **`git commit ... || echo`:** finns inget nytt att committa ger `git commit` ett fel, och `||` gör att steget ändå går igenom.
- **`git push`:** skickar tillbaka filen till repot.

Tänk på att antal rader inte säger hur bra någon är. Titta på Jokern i tabellen nedan.

## Exempel på resultat

| Contributor | Email | Commits | Added | Deleted | Last Commit |
| ----------- | ----------------------- | ------- | ----- | ------- | ----------- |
| Robin | robin@cave.org | 152 | 1 | 5 | 1234567 |
| Superman | superman@metropolis.org | 25 | 2 | 8 | 1234567 |
| Batman | batman@cave.org | 20 | 2 | 21 | 1234567 |
| Joker | joker@lol.com | 1 | 1 | 9999 | 1234567 |

## Slutsats

Robin har 152 commits och en rad tillagd. Jokern har en commit och 9999 borttagna rader. Siffrorna berättar något, men inte allt.

## Obligatorisk dad joke

Varför fick Jokern aldrig vara med och granska kod? För att han bara ville ta bort allt!
