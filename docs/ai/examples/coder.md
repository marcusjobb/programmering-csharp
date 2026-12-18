---
title: AI-coder
description: "En enkel applikation som tar en uppgiftsbeskrivning på svenska och returnerar C#-kod. Systemprompten styr att AI:t alltid svarar med kod i rätt format."
parent: AI-exempel
nav_order: 20
---
# AI-coder: generera C#-kod från beskrivning

En enkel applikation som tar en uppgiftsbeskrivning på svenska och returnerar C#-kod. Systemprompten styr att AI:t alltid svarar med kod i rätt format.

## Idén

```
Beskrivning: "Skapa en record Person med Name och Age"
↓
AI genererar C#-kod
↓
Koden visas i konsolen (eller sparas till fil)
```

## Fullständigt exempel

```csharp
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;

public class CodeGenerator
{
    private const string Model = "claude-sonnet-5-5";
    private const string SystemPrompt = """
        Du är en C#-kodgenerator. Dina regler:
        1. Svara ALLTID med komplett kod som går att köra
        2. Koden ska följa Clean Code-principerna
        3. Skriv kommentarer på svenska
        4. Ta med using-direktiv och namespace
        5. Inga förklaringar utanför koden, bara kod och korta kommentarer i den
        6. Använd modern C#-syntax (primary constructors, collection expressions) när det passar
        """;

    private readonly HttpClient _http = new();
    private readonly string _apiKey;
    private readonly string _apiUrl;

    public CodeGenerator(string apiKey, string apiUrl)
    {
        _apiKey = apiKey;
        _apiUrl = apiUrl;
    }

    public async Task<string> GenerateAsync(string description)
    {
        var body = new JsonObject
        {
            ["model"] = Model,
            ["max_tokens"] = 2048,
            ["system"] = SystemPrompt,
            ["messages"] = new JsonArray(new JsonObject
            {
                ["role"] = "user",
                ["content"] = $"Generera C#-kod för: {description}"
            })
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, _apiUrl);
        request.Headers.Add("x-api-key", _apiKey);
        request.Headers.Add("anthropic-version", "2023-06-01");
        request.Content = JsonContent.Create(body);

        using var response = await _http.SendAsync(request);
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(json);
        var text = doc.RootElement
                      .GetProperty("content")[0]
                      .GetProperty("text")
                      .GetString() ?? "";

        return StripCodeFence(text);
    }

    // AI:n brukar lägga koden i ett markdown-block. Vi plockar bort det.
    public static string StripCodeFence(string text)
    {
        var trimmed = text.Trim();
        if (trimmed.StartsWith("```"))
        {
            var firstNewline = trimmed.IndexOf('\n');
            var lastFence = trimmed.LastIndexOf("```");
            if (firstNewline > 0 && lastFence > firstNewline)
                return trimmed[(firstNewline + 1)..lastFence].Trim();
        }
        return trimmed;
    }

    public async Task GenerateAndSaveAsync(string description, string filePath)
    {
        var code = await GenerateAsync(description);
        await File.WriteAllTextAsync(filePath, code);
        Console.WriteLine($"Kod sparad till {filePath}");
    }
}
```

## Använda den

```csharp
var apiKey = Environment.GetEnvironmentVariable("ANTHROPIC_API_KEY")
    ?? throw new InvalidOperationException("ANTHROPIC_API_KEY saknas");

var generator = new CodeGenerator(apiKey, "https://api.anthropic.com/v1/messages");

Console.WriteLine("Beskriv vad du vill ha för C#-kod:");
Console.Write("> ");
var description = Console.ReadLine() ?? "";

Console.WriteLine("\nGenererar kod...\n");
var code = await generator.GenerateAsync(description);
Console.WriteLine(code);

Console.WriteLine("\nVill du spara till fil? (j/n):");
if (Console.ReadLine()?.ToLower() == "j")
{
    Console.Write("Filnamn (utan .cs): ");
    var fileName = Console.ReadLine() ?? "GeneratedCode";
    await File.WriteAllTextAsync($"{fileName}.cs", code);
    Console.WriteLine($"Sparad som {fileName}.cs");
}
```

## Exempel på körning

Körd mot en lokal testserver som svarar med ett kodblock:

```
Beskriv vad du vill ha för C#-kod:
> En record Person med Name och Age

Genererar kod...

namespace Models;

// En person med namn och ålder
public record Person(string Name, int Age);

Vill du spara till fil? (j/n):
j
Filnamn (utan .cs): Person
Sparad som Person.cs
```

Kodblocket i svaret (` ```csharp `) är bortplockat av `StripCodeFence`, så filen blir ren C#.

## Förbättringar att bygga vidare på

- Lägg till konversationshistorik för följdfrågor
- Döp filen efter klassnamnet i koden
- Validera att genererad kod kompilerar (`dotnet build`) innan du sparar den
- Läs koden innan du kör den. AI-genererad kod är din att stå för
