---
title: Decision helper
description: "En applikation som samlar in flera inputs från användaren, ber AI analysera dem och presenterar en strukturerad rekommendation."
parent: AI-exempel
nav_order: 30
---
# Decision helper: AI som beslutsrådgivare

En applikation som samlar in flera inputs från användaren, ber AI analysera dem och presenterar en strukturerad rekommendation. Visar hur du kan styra AI:t att returnera strukturerade data.

## Idén

```
Input 1: "Vi överväger att byta databas från MSSQL till PostgreSQL"
Input 2: "Teamet har 5 år MSSQL-erfarenhet, 0 år PostgreSQL"
Input 3: "Systemet hanterar 10 000 transaktioner/dag"
Input 4: "Budget: begränsad, 2 månader för migrering"
↓
AI analyserar alla inputs
↓
Strukturerat svar: bedömning, risker, fördelar, rekommendation, nästa steg
```

## Fullständigt exempel

```csharp
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;

// Modell för det strukturerade svaret
public record DecisionAssessment(
    string Assessment,
    List<string> Risks,
    List<string> Advantages,
    string Recommendation,
    List<string> NextSteps);

public class DecisionHelper
{
    private const string Model = "claude-sonnet-5-5";
    private const string SystemPrompt = """
        Du är en erfaren IT-arkitekt och beslutsrådgivare.
        Analysera givna faktorer och svara ALLTID med JSON i exakt detta format:
        {
          "assessment": "Positiv" | "Neutral" | "Negativ",
          "risks": ["risk 1", "risk 2"],
          "advantages": ["fördel 1", "fördel 2"],
          "recommendation": "En mening med din rekommendation",
          "nextSteps": ["steg 1", "steg 2", "steg 3"]
        }
        Svara BARA med JSON, inga förklaringar utanför.
        """;

    private readonly HttpClient _http = new();
    private readonly string _apiKey;
    private readonly string _apiUrl;

    public DecisionHelper(string apiKey, string apiUrl)
    {
        _apiKey = apiKey;
        _apiUrl = apiUrl;
    }

    public async Task<DecisionAssessment?> AnalyzeAsync(string question, List<string> factors)
    {
        var factorText = string.Join("\n", factors.Select((f, i) => $"- Faktor {i + 1}: {f}"));

        var prompt = $"""
            Beslutsfråga: {question}

            Faktorer att väga in:
            {factorText}

            Analysera och ge din rekommendation som JSON.
            """;

        var body = new JsonObject
        {
            ["model"] = Model,
            ["max_tokens"] = 1024,
            ["system"] = SystemPrompt,
            ["messages"] = new JsonArray(new JsonObject { ["role"] = "user", ["content"] = prompt })
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, _apiUrl);
        request.Headers.Add("x-api-key", _apiKey);
        request.Headers.Add("anthropic-version", "2023-06-01");
        request.Content = JsonContent.Create(body);

        using var response = await _http.SendAsync(request);
        response.EnsureSuccessStatusCode();

        var responseJson = await response.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(responseJson);
        var text = doc.RootElement
                      .GetProperty("content")[0]
                      .GetProperty("text")
                      .GetString() ?? "{}";

        return JsonSerializer.Deserialize<DecisionAssessment>(
            text,
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
    }
}
```

`DecisionAssessment` är en `record`, och `JsonSerializer` kan läsa JSON rakt in i den. Fältnamnen i systemprompten (`assessment`, `risks` och så vidare) måste vara samma som parametrarna i recorden. Det är därför vi sätter `PropertyNameCaseInsensitive = true`: JSON-namnet `assessment` matchar egenskapen `Assessment`. Skriver du svenska fältnamn i prompten (`Bedömning`) hittar serialiseraren ingen egenskap att fylla, och du får tomma värden i stället för ett felmeddelande.

## Presentera resultatet

```csharp
using System.Text.Json;

var apiKey = Environment.GetEnvironmentVariable("ANTHROPIC_API_KEY")
    ?? throw new InvalidOperationException("ANTHROPIC_API_KEY saknas");

var helper = new DecisionHelper(apiKey, "https://api.anthropic.com/v1/messages");
var factors = new List<string>();

Console.WriteLine("=== Decision Helper ===\n");
Console.Write("Vad ska beslutet handla om? ");
var question = Console.ReadLine() ?? "";

Console.WriteLine("\nAnge faktorer (tom rad = klar):");
while (true)
{
    Console.Write($"Faktor {factors.Count + 1}: ");
    var factor = Console.ReadLine() ?? "";
    if (string.IsNullOrWhiteSpace(factor)) break;
    factors.Add(factor);
}

if (factors.Count == 0)
{
    Console.WriteLine("Inga faktorer angivna.");
    return;
}

Console.WriteLine("\nAnalyserar...\n");
DecisionAssessment? assessment;
try
{
    assessment = await helper.AnalyzeAsync(question, factors);
}
catch (JsonException)
{
    // modellen svarade med något som inte är JSON i vårt format
    Console.WriteLine("Kunde inte tolka svaret.");
    return;
}

if (assessment is null)
{
    Console.WriteLine("Kunde inte tolka svaret.");
    return;
}

// Presentera resultatet
var colour = assessment.Assessment switch
{
    "Positiv" => ConsoleColor.Green,
    "Negativ" => ConsoleColor.Red,
    _         => ConsoleColor.Yellow
};

Console.ForegroundColor = colour;
Console.WriteLine($"BEDÖMNING: {assessment.Assessment}");
Console.ResetColor();

Console.WriteLine($"\nREKOMMENDATION:\n  {assessment.Recommendation}");

Console.WriteLine("\nRISKER:");
foreach (var r in assessment.Risks) Console.WriteLine($"  ⚠ {r}");

Console.WriteLine("\nFÖRDELAR:");
foreach (var f in assessment.Advantages) Console.WriteLine($"  ✓ {f}");

Console.WriteLine("\nNÄSTA STEG:");
for (int i = 0; i < assessment.NextSteps.Count; i++)
    Console.WriteLine($"  {i + 1}. {assessment.NextSteps[i]}");
```

## Exempel på körning

Körd mot en lokal testserver som svarar med en färdig bedömning:

```
=== Decision Helper ===

Vad ska beslutet handla om? Byta databas från MSSQL till PostgreSQL

Ange faktorer (tom rad = klar):
Faktor 1: Teamet har 5 års MSSQL-erfarenhet, noll PostgreSQL
Faktor 2: 10 000 transaktioner per dag
Faktor 3: Budget för 2 månaders migrering
Faktor 4: PostgreSQL är gratis, MSSQL kostar 50 000 kr per år
Faktor 5:

Analyserar...

BEDÖMNING: Neutral

REKOMMENDATION:
  Byte är möjligt men kräver en pilot först.

RISKER:
  ⚠ Kunskapsglapp: teamet kan 5 år MSSQL och 0 år PostgreSQL
  ⚠ Två månader är snålt för migrering och test

FÖRDELAR:
  ✓ Sparar 50 000 kr per år
  ✓ PostgreSQL är väldokumenterat

NÄSTA STEG:
  1. Migrera ett icke-kritiskt system som pilot
  2. Boka PostgreSQL-utbildning för teamet
  3. Ta fram en rollback-plan
```

Svaret är testserverns, inte en riktig AI:s. Med en riktig modell varierar texten från gång till gång, men formatet ska vara detsamma.

## Designprinciper i exemplet

- **System prompt styr formatet:** AI:t returnerar JSON i ett exakt format
- **Record för deserialisering:** starkt typat svar
- **ConsoleColor för feedback:** visuell indikation på bedömning
- **Felhantering:** en modell kan svara med något annat än JSON. Då kastar `Deserialize` ett `JsonException`, och det fångar vi i programmet. En `null` från `Deserialize` hanteras också
