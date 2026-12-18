---
title: Chatbot
description: "En chatbot skickar hela konversationshistoriken med varje anrop. Det gör att AI:t \"minns\" vad som sagts tidigare i samma session."
parent: AI-exempel
nav_order: 10
---
# Chatbot: konversation med minne

En chatbot skickar hela konversationshistoriken med varje anrop. Det gör att AI:t "minns" vad som sagts tidigare i samma session.

## Hur det fungerar

```
Användare: "Hej, jag heter Anna"
AI:        "Hej Anna! Vad kan jag hjälpa dig med?"
Användare: "Vad heter jag?"
AI:        "Du heter Anna."   ← AI:t minns, för vi skickade historiken
```

Utan historiken vet AI:t inte vad du hette.

## Fullständigt exempel

```csharp
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;

public class Chatbot
{
    private record Message(string Role, string Content);

    private const string Model = "claude-haiku-5-5";   // snabb och billig
    private const int MaxHistory = 20;

    private readonly HttpClient _http = new();
    private readonly List<Message> _history = [];
    private readonly string _apiKey;
    private readonly string _apiUrl;
    private readonly string _systemPrompt;

    public Chatbot(string apiKey, string apiUrl, string systemPrompt)
    {
        _apiKey = apiKey;
        _apiUrl = apiUrl;
        _systemPrompt = systemPrompt;
    }

    public int HistorySize => _history.Count;

    public async Task<string> SendAsync(string userText)
    {
        _history.Add(new Message("user", userText));

        var body = new JsonObject
        {
            ["model"] = Model,
            ["max_tokens"] = 1024,
            ["system"] = _systemPrompt,
            ["messages"] = new JsonArray(_history
                .Select(m => (JsonNode)new JsonObject { ["role"] = m.Role, ["content"] = m.Content })
                .ToArray())
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, _apiUrl);
        request.Headers.Add("x-api-key", _apiKey);
        request.Headers.Add("anthropic-version", "2023-06-01");
        request.Content = JsonContent.Create(body);

        using var response = await _http.SendAsync(request);
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(json);
        var answer = doc.RootElement
                        .GetProperty("content")[0]
                        .GetProperty("text")
                        .GetString() ?? "";

        _history.Add(new Message("assistant", answer));
        TrimHistory();
        return answer;
    }

    // Behåll bara de senaste meddelandena, annars kostar samtalet allt mer
    private void TrimHistory()
    {
        if (_history.Count > MaxHistory)
            _history.RemoveRange(0, _history.Count - MaxHistory);
    }
}
```

## Köra den i en loop

```csharp
var apiKey = Environment.GetEnvironmentVariable("ANTHROPIC_API_KEY")
    ?? throw new InvalidOperationException("ANTHROPIC_API_KEY saknas");

var bot = new Chatbot(apiKey, "https://api.anthropic.com/v1/messages",
    "Du är en vänlig C#-tutor. Svara alltid på svenska.");

Console.WriteLine("Chatbot startad. Skriv 'sluta' för att avsluta.\n");

while (true)
{
    Console.Write("Du: ");
    var input = Console.ReadLine() ?? "";

    if (input.Equals("sluta", StringComparison.OrdinalIgnoreCase)) break;

    Console.Write("AI: ");
    Console.WriteLine(await bot.SendAsync(input));
    Console.WriteLine();
}
```

## Exempel på körning

Körd mot en lokal testserver som svarar med färdiga repliker (indata är det du skriver efter `Du:`):

```
Chatbot startad. Skriv 'sluta' för att avsluta.

Du: Hej, jag heter Anna och lär mig C#
AI: Hej Anna! Vad kan jag hjälpa dig med?

Du: Vad heter jag?
AI: Du heter Anna.

Du: Förklara vad en lista är
AI: En List<T> är en dynamisk samling som växer när du lägger till element.

Du: sluta
```

Testservern loggade vad som skickades: vid första frågan gick ett meddelande iväg, vid den andra tre (fråga, svar, ny fråga), och efter två frågor och två svar var `HistorySize` 4.

## Viktiga detaljer

- `_history` byggs upp för varje meddelande
- Hela historiken skickas med varje API-anrop, vilket kostar tokens
- Rensa historiken (eller skapa ett nytt objekt) för en ny konversation
- Claude Haiku är bra för chatbotar: snabb och billig

La du märke till att det inte finns något magiskt minne? Vi skickar om allt, varje gång. Som att återberätta hela filmen före varje ny replik.

## Tokenhantering

Om konversationen blir lång börjar det kosta. Enkel strategi: behåll bara de senaste N meddelandena. Det är vad `TrimHistory()` gör i klassen ovan (`MaxHistory = 20`).
