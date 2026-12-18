---
title: Testa mot en databas med SQLite i minnet
description: "En riktig databas som är ny och tom för varje test, utan server och utan städning."
parent: Testa din kod
nav_order: 120
---

# Testa mot en databas med SQLite i minnet

Verkstaden tar emot brev. Barnen skriver, chatten svarar, och önskningen ska **sparas** så att nissarna vet vad som ska packas. Sparandet sker i en databas.

Hur testar du att sparandet fungerar? Ett unit test kan inte svara: där byter du databasen mot en låtsasdel och kollar bara att `AddAsync` anropades. Men går raden in på riktigt? Får den ett id? Kommer den ut i rätt ordning? Det vet bara en riktig databas.

## När du läst detta ska du kunna

- förklara varför `DataSource=:memory:` kräver en öppen anslutning
- bygga en `TestDatabase`-hjälpklass som ger varje test en ny, tom databas
- skriva ett integrationstest som kollar både "det sparades" och "ingenting sparades"

## TL;DR

- SQLite i minnet är en riktig databas utan server och utan filer att städa.
- Databasen lever bara så länge anslutningen är öppen: öppna den själv och håll den öppen under testet.
- xUnit skapar en ny testklass per test, så en `IDisposable`-hjälpklass ger varje test sin egen tomma databas.
- Låtsas bara det som lämnar processen (nätverk, AI, e-post). Resten är riktigt.

---

## Tre dåliga sätt att testa mot en databas

1. **Mot den riktiga databasen.** Testerna fyller din produktionsdata med skräp och går sönder när någon annan ändrar den.
2. **Mot en delad testdatabas på en server.** Testerna blir långsamma, och kör två personer samtidigt trampar de på varandras rader.
3. **Mot en databas som aldrig städas.** Test 2 går rött för att test 1 lämnade en rad kvar. Sådant får man leta efter länge.

Du vill ha en databas som är riktig nog (den kör faktiska SQL-frågor) men ny och tom för varje test.

## Koden som ska testas

Ett önskemål, en `DbContext` och ett repository:

```csharp
public class Wish
{
    public int Id { get; set; }
    public string Child { get; set; } = "";
    public string Letter { get; set; } = "";
    public string Reply { get; set; } = "";
}

public class WishDbContext(DbContextOptions<WishDbContext> options) : DbContext(options)
{
    public DbSet<Wish> Wishes => Set<Wish>();
}

public class WishRepository(WishDbContext db) : IWishRepository
{
    public async Task AddAsync(Wish wish)
    {
        db.Wishes.Add(wish);
        await db.SaveChangesAsync();
    }

    public async Task<List<Wish>> GetAllAsync() =>
        await db.Wishes.OrderBy(w => w.Id).ToListAsync();
}
```

Och en tjänst som tar emot brevet, låter chatten svara och sparar resultatet:

```csharp
public class LetterService(IChatClient chat, IWishRepository wishes)
{
    public async Task<string> HandleLetterAsync(string child, string letter)
    {
        if (string.IsNullOrWhiteSpace(child))
            throw new ArgumentException("Barnet måste ha ett namn", nameof(child));

        string reply = await chat.AskAsync(letter);   // kastar ChatFailedException om tjänsten ligger nere

        await wishes.AddAsync(new Wish { Child = child.Trim(), Letter = letter, Reply = reply });
        return reply;
    }
}
```

## SQLite i minnet

**SQLite** är en databas som inte behöver någon server. Den kan dessutom ligga helt i minnet (RAM) och försvinner när anslutningen stängs. Connection string:

```
DataSource=:memory:
```

Haken: databasen lever bara så länge *anslutningen* är öppen. Stänger EF Core anslutningen mellan två anrop är tabellen borta. Därför öppnar du anslutningen själv och håller den öppen under hela testet:

```csharp
public sealed class TestDatabase : IDisposable
{
    private readonly SqliteConnection _connection = new("DataSource=:memory:");

    public WishDbContext Context { get; }

    public TestDatabase()
    {
        _connection.Open();   // databasen lever så länge anslutningen är öppen

        var options = new DbContextOptionsBuilder<WishDbContext>()
            .UseSqlite(_connection)
            .Options;

        Context = new WishDbContext(options);
        Context.Database.EnsureCreated();
    }

    public void Dispose()
    {
        Context.Dispose();
        _connection.Dispose();
    }
}
```

`EnsureCreated()` bygger tabellerna utifrån dina entiteter. `Dispose()` stänger anslutningen, och då försvinner hela databasen.

Paketen: `Microsoft.EntityFrameworkCore.Sqlite` i projektet som äger `DbContext`. Det drar med sig `Microsoft.Data.Sqlite`, som `SqliteConnection` kommer från. Välj en version som matchar din .NET-version (EF Core 10 för .NET 10).

## En ny databas för varje test

xUnit skapar en **ny instans av testklassen för varje test**. Då ger fältet `private readonly TestDatabase _db = new();` varje test sin egen tomma databas, och implementerar klassen `IDisposable` städar xUnit efter varje test:

```csharp
public class LetterIntegrationTests : IDisposable
{
    private readonly TestDatabase _db = new();
    private readonly FakeChatClient _chat = new();   // bara chatten är en låtsasdel: den lämnar processen

    private LetterService CreateService() => new(_chat, new WishRepository(_db.Context));

    public void Dispose() => _db.Dispose();
```

Titta på vad som är riktigt och vad som är låtsas. **Riktigt:** `LetterService`, `WishRepository`, EF Core och SQLite. **Låtsas:** bara chatten, för den är den enda delen som lämnar huset (nätverk, kostnad, slump). Tumregel: *låtsas bara det som lämnar processen.*

Låtsasdelen är en liten hjälpklass:

```csharp
public class FakeChatClient : IChatClient
{
    public string Answer { get; set; } = "Ho ho ho!";
    public bool IsDown { get; set; }

    public Task<string> AskAsync(string prompt)
    {
        if (IsDown)
            throw new ChatFailedException("tjänsten ligger nere");

        return Task.FromResult(Answer);
    }
}
```

## Testerna

Ett brev som får ett bra svar ska hamna i databasen:

```csharp
[Fact]
public async Task HandleLetterAsync_GoodAnswer_IsSavedInTheDatabase()
{
    _chat.Answer = "God jul, Greta!";
    LetterService service = CreateService();

    string reply = await service.HandleLetterAsync("Greta", "Jag vill ha ett tåg");

    Assert.Equal("God jul, Greta!", reply);
    List<Wish> saved = await new WishRepository(_db.Context).GetAllAsync();
    Wish wish = Assert.Single(saved);
    Assert.Equal("Greta", wish.Child);
    Assert.Equal("God jul, Greta!", wish.Reply);
}
```

Minst lika viktigt: när chatten misslyckas ska **ingenting** sparas.

```csharp
[Fact]
public async Task HandleLetterAsync_ChatFails_SavesNothing()
{
    _chat.IsDown = true;
    LetterService service = CreateService();

    await Assert.ThrowsAsync<ChatFailedException>(() => service.HandleLetterAsync("Greta", "Hej"));

    Assert.Empty(await new WishRepository(_db.Context).GetAllAsync());
}
```

Det testet går inte att skriva på något bra sätt med en låtsas-databas. Med en riktig databas kan du *titta efter* vad som faktiskt finns där.

Och ordningen, som ett vanligt test för "flera rader":

```csharp
[Fact]
public async Task HandleLetterAsync_TwoLetters_AreKeptInOrder()
{
    LetterService service = CreateService();

    await service.HandleLetterAsync("Greta", "Första brevet");
    await service.HandleLetterAsync("Olle", "Andra brevet");

    List<Wish> saved = await new WishRepository(_db.Context).GetAllAsync();
    Assert.Equal(["Greta", "Olle"], saved.Select(w => w.Child));
}
```

## Vad får du, och vad kostar det?

| Fördel | Pris |
|---|---|
| Du testar att SQL:en och tabellerna faktiskt fungerar | Långsammare än unit tests (men oftast bråkdelar av en sekund) |
| Ingen server, ingen städning | SQLite beter sig inte exakt som SQL Server eller PostgreSQL |
| Varje test är isolerat | Du måste hålla anslutningen öppen (lätt att glömma) |

SQLite i minnet är ett bra *första* integrationstest. Vill du vara helt säker på att koden fungerar mot just din produktionsdatabas finns **Testcontainers**: en riktig databas i Docker, bara under testet. Det täcks inte här, men det är bra att känna till namnet.

## Proffsens tips

Ge testdatabasen en egen hjälpklass (som `TestDatabase`) så att varje test bara behöver en rad. Och glöm inte kontrollerna åt andra hållet: skriv alltid ett test för "tom databas" och ett för "det gick fel, så ingenting sparades". Det är där riktiga buggar bor.

Liknelsen: en testdatabas i minnet är en snöglob du skakar fram för varje test. Ny snö, ny scen, och när testet är klart ställer du tillbaka den på hyllan.

## Nästa steg

- Grunden finns i [Integrationstester](integration-tests.md).
- Testdatabasen kan köras i [din CI-pipeline](tests-in-ci.md) utan att något extra behöver installeras.

## Övningar

1. 🟢 Ta bort raden `_connection.Open();` och kör testerna. Vad säger felmeddelandet? Sätt tillbaka raden.

   <details>
   <summary>Lösningsförslag</summary>

   Felet är `no such table: Wishes`. EF Core öppnar och stänger anslutningen själv mellan anropen, och när en in-memory-anslutning stängs försvinner hela databasen, tabellerna med.

   </details>
2. 🟢 Skriv ett test: `HandleLetterAsync` med tomt namn ska kasta `ArgumentException` och inte spara något.
3. 🟡 Lägg till `GetByChildAsync(string child)` i repositoryt. Skriv först ett test med tre brev från två barn, och implementera sedan metoden.
