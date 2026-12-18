---
title: Testa kod som pratar med internet
description: "Så testar du en klass som anropar ett API utan nätverk och utan API-nyckel: mocka interfacet för din egen logik, och byt ut HttpMessageHandler för att testa själva anropet."
parent: Testa din kod
nav_order: 52
---

# Testa kod som pratar med internet

Du bygger en liten filmtipsare. Användaren skriver "skräck", och appen ska visa de bästa träffarna ur ett film-API.

Det är lockande att skriva testet så här: anropa det riktiga API:et och kontrollera att en viss film finns med. Men då kräver varje test en API-nyckel och internet, det går långsamt, och det blir rött den dag API:et har driftstopp eller någon ändrar ett betyg. Testet visar då att *API:et* ändrats, inte att *din kod* är trasig.

Lösningen är att byta ut API:et mot en låtsasversion. Filmerna och betygen nedan är påhittade, inga riktiga siffror.

## När du läst detta ska du kunna

- Gömma ett API bakom ett interface och testa din egen logik mot en mock.
- Testa själva HTTP-anropet utan nätverk genom att byta ut `HttpMessageHandler`.
- Veta vad en mock inte kan visa.

## TL;DR

- Din logik testas mot en mock av ett interface.
- Klassen som pratar med nätet testas genom att byta ut lagret under den, `HttpMessageHandler`.
- En mock visar bara att *din* kod gör rätt mot det du *tror* att API:et svarar.

---

## Steg 1: göm API:et bakom ett interface

```csharp
namespace Http;

public record Movie(string Title, string? ReleaseDate, double VoteAverage);

public interface IMovieApi
{
    Task<IReadOnlyList<Movie>> SearchAsync(string query);
}
```

Resten av appen vet bara om `IMovieApi`. Att det är ett särskilt API bakom är en detalj.

## Steg 2: koden vi vill testa

Logiken är vår egen: bara filmer med betyg 7 eller mer, bäst först, högst tre stycken.

```csharp
using System.Globalization;

public class MovieTipService(IMovieApi api)
{
    private const double MinimumRating = 7.0;

    public async Task<IReadOnlyList<string>> GetTipsAsync(string query)
    {
        if (string.IsNullOrWhiteSpace(query)) return [];

        var movies = await api.SearchAsync(query);

        return movies
            .Where(m => m.VoteAverage >= MinimumRating)
            .OrderByDescending(m => m.VoteAverage)
            .Take(3)
            .Select(m => $"{m.Title} ({Year(m)}) betyg {m.VoteAverage.ToString("0.0", CultureInfo.InvariantCulture)}")
            .ToList();
    }

    private static string Year(Movie movie) =>
        string.IsNullOrEmpty(movie.ReleaseDate) ? "okänt år" : movie.ReleaseDate[..4];
}
```

Lägg märke till `CultureInfo.InvariantCulture`. Utan den skriver en dator med svenska inställningar `7,9` med komma, och en dator med engelska inställningar `7.9` med punkt (provkört med `sv-SE`: `{7.9:0.0}` blev `7,9`). Ett test som beror på vilken dator det körs på är ett flaky test, så vi bestämmer själva.

## Steg 3: mocka med NSubstitute

```csharp
public class MovieTipServiceTests
{
    private readonly IMovieApi api = Substitute.For<IMovieApi>();

    [Fact]
    public async Task GetTipsAsync_KeepsOnlyGoodMovies_BestFirst()
    {
        api.SearchAsync("skräck").Returns(
        [
            new Movie("Backrooms", "2026-05-29", 7.1),
            new Movie("Dålig uppföljare", "2027-01-01", 5.4),
            new Movie("Obsession", "2026-05-15", 7.9)
        ]);
        var service = new MovieTipService(api);

        var tips = await service.GetTipsAsync("skräck");

        Assert.Equal(["Obsession (2026) betyg 7.9", "Backrooms (2026) betyg 7.1"], tips);
    }

    [Fact]
    public async Task GetTipsAsync_MissingReleaseDate_SaysUnknownYear()
    {
        api.SearchAsync("x").Returns([new Movie("Obsession", null, 9.0)]);
        var service = new MovieTipService(api);

        var tips = await service.GetTipsAsync("x");

        Assert.Equal(["Obsession (okänt år) betyg 9.0"], tips);
    }

    [Fact]
    public async Task GetTipsAsync_EmptyQuery_NeverCallsTheApi()
    {
        var service = new MovieTipService(api);

        var tips = await service.GetTipsAsync("  ");

        Assert.Empty(tips);
        await api.DidNotReceive().SearchAsync(Arg.Any<string>());
    }

    [Fact]
    public async Task GetTipsAsync_AsksTheApiExactlyOnce()
    {
        api.SearchAsync("backrooms").Returns([]);
        var service = new MovieTipService(api);

        await service.GetTipsAsync("backrooms");

        await api.Received(1).SearchAsync("backrooms");
    }
}
```

Läs första testet som en berättelse. API:et svarar med Backrooms (7,1), en dålig uppföljare (5,4) och Obsession (7,9). Vi förväntar oss att den dåliga filmen sorteras bort och att Obsession hamnar före Backrooms.

Det tredje testet visar den andra halvan av en mock: `DidNotReceive`. Vi bevisar att appen inte ens *ringer* API:et när sökrutan är tom. Det sparar anrop, och i en riktig app pengar.

## Steg 4: den riktiga klassen

Den här klassen är den enda som vet om internet:

```csharp
using System.Text.Json;

public class TmdbMovieApi(HttpClient http) : IMovieApi
{
    public async Task<IReadOnlyList<Movie>> SearchAsync(string query)
    {
        var url = $"search/movie?query={Uri.EscapeDataString(query)}";
        var json = await http.GetStringAsync(url);

        using var doc = JsonDocument.Parse(json);
        return doc.RootElement.GetProperty("results")
            .EnumerateArray()
            .Select(m => new Movie(
                m.GetProperty("title").GetString() ?? "",
                m.GetProperty("release_date").GetString(),
                m.GetProperty("vote_average").GetDouble()))
            .ToList();
    }
}
```

Svaret har en lista som heter `results`, och varje film har bland annat `title`, `release_date` och `vote_average`. `release_date` kan vara `null`, därför är `ReleaseDate` en `string?` i `Movie`, och tipstjänsten skriver "okänt år".

## Steg 5: testa även den, utan internet

Hur testar vi `TmdbMovieApi` utan att ringa det riktiga API:et? Vi byter ut ett lager längre ner, själva HTTP-anropet. `HttpClient` tar en `HttpMessageHandler`, och vi ger den en låtsas:

```csharp
using System.Net;

// En låtsas-webbserver: svarar alltid med samma JSON och pratar aldrig med internet.
public class StubHttpHandler(string json) : HttpMessageHandler
{
    public Uri? LastRequest { get; private set; }

    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
    {
        LastRequest = request.RequestUri;
        return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent(json) });
    }
}
```

```csharp
public class TmdbMovieApiTests
{
    private const string Json = """
        {"page":1,"results":[
          {"title":"Backrooms","release_date":"2026-05-29","vote_average":7.6},
          {"title":"Obsession","release_date":null,"vote_average":0.0}
        ]}
        """;

    [Fact]
    public async Task SearchAsync_ParsesTitleDateAndRating()
    {
        var handler = new StubHttpHandler(Json);
        var api = new TmdbMovieApi(new HttpClient(handler) { BaseAddress = new Uri("https://api.themoviedb.org/3/") });

        var movies = await api.SearchAsync("backrooms");

        Assert.Equal(new Movie("Backrooms", "2026-05-29", 7.6), movies[0]);
        Assert.Null(movies[1].ReleaseDate);
    }

    [Fact]
    public async Task SearchAsync_EscapesTheQuery()
    {
        var handler = new StubHttpHandler(Json);
        var api = new TmdbMovieApi(new HttpClient(handler) { BaseAddress = new Uri("https://api.themoviedb.org/3/") });

        await api.SearchAsync("the backrooms");

        Assert.Equal("https://api.themoviedb.org/3/search/movie?query=the%20backrooms", handler.LastRequest!.AbsoluteUri);
    }
}
```

Nu testas att vi läser JSON rätt (inklusive `null`-datumet) och att sökordet kodas korrekt i adressen. Fortfarande utan nätverk och utan nyckel.

## Stub, fake och mock här

| Typ | Vad den gör | Här |
|---|---|---|
| **Stub** | svarar med färdiga värden | `StubHttpHandler`, och `.Returns(...)` |
| **Mock** | svarar *och* kontrollerar hur den anropades | `DidNotReceive`, `Received(1)` |
| **Fake** | en enklare men fungerande version | ett repository i minnet |

Se [Testdubbletter](test-doubles.md) för hela bilden.

## Trade-offs

- **Bra:** snabba, stabila tester som inte kräver internet eller nyckel.
- **Mindre bra:** en mock visar bara att *din* kod gör rätt mot det du *tror* att API:et svarar. Ändrar API:et formatet märker du det inte. Därför behövs också ett fåtal integrationstester mot det riktiga API:et, till exempel ett per dag i CI.
- **Mocka inte allt.** Mocka det som är långsamt, osäkert eller kostar pengar. Mocka inte din egen enkla logik.

Vill du prova mot det riktiga API:et behöver du en egen nyckel. Lägg den i en miljövariabel och skicka den i `Authorization`-huvudet på din `HttpClient`. **Aldrig i koden, aldrig i git.** Testerna ovan behöver ingen nyckel alls, och det är poängen.

## Vidare

- [Mocka med NSubstitute](mocking.md)
- [Dolda beroenden: tid och slump](hidden-dependencies.md)
