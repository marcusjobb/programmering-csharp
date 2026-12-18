---
title: Anthropic API (Claude)
description: "Anthropics Messages API låter dig integrera Claude i din applikation. Anropet är ett vanligt HTTP POST med JSON."
parent: AI-API
nav_order: 10
---
# Anthropic API: anropa Claude från C#

Anthropics Messages API låter dig integrera Claude i din applikation. Anropet är ett vanligt HTTP POST med JSON.

## Förutsättningar

1. API-nyckel från console.anthropic.com
2. Nyckeln i en miljövariabel: `ANTHROPIC_API_KEY`

Inga NuGet-paket behövs. `HttpClient` och `System.Text.Json` följer med .NET.

## Grundläggande anrop

```csharp
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;

public class ClaudeClient
{
    private const string Model = "claude-sonnet-5-5";

    private readonly HttpClient _http = new();
    private readonly string _apiKey;
    private readonly string _apiUrl;

    public ClaudeClient(string apiKey, string apiUrl = "https://api.anthropic.com/v1/messages")
    {
        _apiKey = apiKey;
        _apiUrl = apiUrl;   // egen URL gör att vi kan peka klienten mot en testserver
    }

    public async Task<string> AskAsync(string question, string systemPrompt = "")
    {
        var body = new JsonObject
        {
            ["model"] = Model,
            ["max_tokens"] = 1024,
            ["messages"] = new JsonArray(
                new JsonObject { ["role"] = "user", ["content"] = question })
        };
        if (systemPrompt != "")
            body["system"] = systemPrompt;

        using var request = new HttpRequestMessage(HttpMethod.Post, _apiUrl);
        request.Headers.Add("x-api-key", _apiKey);
        request.Headers.Add("anthropic-version", "2023-06-01");
        request.Content = JsonContent.Create(body);

        using var response = await _http.SendAsync(request);
        response.EnsureSuccessStatusCode();   // kastar HttpRequestException vid 4xx/5xx

        var json = await response.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(json);

        return doc.RootElement
                  .GetProperty("content")[0]
                  .GetProperty("text")
                  .GetString() ?? "";
    }
}
```

Konstruktorn tar en egen URL. Den behövs inte i produktion, men gör att du kan testa klienten mot en lokal testserver utan nyckel. Systemprompten läggs bara med när du faktiskt har en.

## Använda klienten

```csharp
var apiKey = Environment.GetEnvironmentVariable("ANTHROPIC_API_KEY")
    ?? throw new InvalidOperationException("ANTHROPIC_API_KEY saknas");

var claude = new ClaudeClient(apiKey);

string answer = await claude.AskAsync(
    question: "Vad är skillnaden mellan List<T> och IEnumerable<T>?",
    systemPrompt: "Du är en C#-lärare. Förklara kortfattat med kodexempel.");

Console.WriteLine(answer);
```

## Request-strukturen

```json
{
  "model": "claude-sonnet-5-5",
  "max_tokens": 1024,
  "system": "Du är en hjälpsam assistent.",
  "messages": [
    { "role": "user",      "content": "Hej!" },
    { "role": "assistant", "content": "Hej! Hur kan jag hjälpa dig?" },
    { "role": "user",      "content": "Förklara async/await" }
  ]
}
```

`messages`-arrayen är hela konversationshistoriken. Skicka den med varje anrop för att bibehålla kontext (se [Chatbot](../examples/chatbot.md)).

## Response-strukturen

```json
{
  "id": "msg_01...",
  "type": "message",
  "role": "assistant",
  "content": [
    { "type": "text", "text": "Svaret från Claude..." }
  ],
  "model": "claude-sonnet-5-5",
  "usage": {
    "input_tokens":  25,
    "output_tokens": 187
  }
}
```

## Felhantering

`EnsureSuccessStatusCode()` kastar ett `HttpRequestException` när svaret inte är 2xx, och undantaget har egenskapen `StatusCode`. Då kan du särskilja felen med `when`:

```csharp
try
{
    Console.WriteLine(await claude.AskAsync(question));
}
catch (HttpRequestException ex) when (ex.StatusCode == System.Net.HttpStatusCode.Unauthorized)
{
    Console.WriteLine("Ogiltig API-nyckel.");
}
catch (HttpRequestException ex) when (ex.StatusCode == System.Net.HttpStatusCode.TooManyRequests)
{
    Console.WriteLine("Rate limit nått, försök igen om en stund.");
}
catch (HttpRequestException ex)
{
    Console.WriteLine($"Anropet misslyckades: {ex.Message}");
}
```

Mot en testserver som svarar 401 blir utskriften `Ogiltig API-nyckel.` (mer om `when` i [Undantagshantering](../../exceptions/index.md)).

## Officiellt C#-SDK

Anthropic har också ett officiellt C#-SDK (repot heter `anthropics/anthropic-sdk-csharp` på GitHub). Koden på den här sidan är inte skriven mot det: vi bygger anropet själva för att du ska se vad som skickas över tråden. Så här ser ett anrop ut enligt SDK:ets dokumentation:

```csharp
using Anthropic;
using Anthropic.Models.Messages;

AnthropicClient client = new();   // läser ANTHROPIC_API_KEY

MessageCreateParams parameters = new()
{
    MaxTokens = 1024,
    Messages = [new UserMessageParam("Hello, Claude")],
    Model = Model.ClaudeSonnet5_5,
};

var message = await client.Messages.Create(parameters);
```

⚠️ Det här SDK-exemplet är hämtat ur dokumentationen och inte körd här. Läs SDK:ets README för paketnamn och aktuell version innan du använder det.

## Aktuella modell-ID:n

Kontrollera aktuella modellnamn på docs.anthropic.com/en/docs/models, de uppdateras regelbundet. I exemplen använder vi `claude-sonnet-5-5`.

## Vad som är kontrollerat

Koden kompilerar och körs med .NET 10. Den är körd mot en lokal testserver som svarar i samma format som API:et. Anrop mot det riktiga API:et är ej körda här.
