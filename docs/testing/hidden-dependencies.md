---
title: "Dolda beroenden: tid och slump"
description: "Slumptal, klockan och kod som inte är skriven än är beroenden som gör tester olika från körning till körning. Så tar du ifrån koden tärningarna och klockan."
parent: Testa din kod
nav_order: 50
---

# Dolda beroenden: tid och slump

Ett test ska ge **samma svar varje gång**. Men slumpen ger per definition ett nytt svar varje gång, och klockan visar en ny tid varje sekund. Hur testar man något som styrs av tärningar och kalendrar?

Svaret: man tar ifrån koden dess tärningar och klocka, och ger den egna. Samma knep som i [Mocka med NSubstitute](mocking-nsubstitute.md), men nu för beroenden som man lätt glömmer att de *är* beroenden.

## När du läst detta ska du kunna

- Känna igen slump, tid och `Guid.NewGuid()` som beroenden.
- Göra dem styrbara med ett litet interface.
- Testa kod mot ett beroende som ännu inte är skrivet.

## TL;DR

- Allt som är *slumpat, beroende av tiden eller kommer utifrån* ska in genom konstruktorn.
- Ett test som ibland är rött kallas *flaky*, och är det värsta som finns: till slut litar ingen på något test.
- Skriv ner vilka svar du förväntar dig, så upptäcker du vilka metoder interfacet behöver.

---

## Slumpen: spelet "Gissa talet"

Datorn tänker på ett hemligt tal mellan 1 och 100. Du gissar, och datorn säger "för lågt", "för högt" eller "rätt". Den räknar också dina försök.

Så här ser det ut om spelet slår sitt tal själv, med ett riktigt `Random`:

```csharp
var game = new GuessingGame();
Assert.Equal(GuessResult.TooLow, game.Guess(50));
```

Är det hemliga talet 73 är testet grönt. Är det 12 är det rött. Du kör det lokalt och det går bra. Du kör det på servern och det går dåligt. Det är ett **flaky test**, ett test som ibland ljuger. Efter ett tag slutar alla lita på *alla* testerna.

### Ett kontrakt för "ge mig ett slumptal"

Spelet ska inte *slå* tärningen. Det ska *be om* ett tal:

```csharp
public interface IRandomNumber
{
    /// <summary>Ett slumptal från min (med) till max (utan).</summary>
    int Next(int minInclusive, int maxExclusive);
}

public class SystemRandom : IRandomNumber
{
    public int Next(int minInclusive, int maxExclusive) => Random.Shared.Next(minInclusive, maxExclusive);
}
```

Kommentaren spelar roll: `Random.Next(1, 101)` ger tal från 1 till och med 100. Slutvärdet ingår **inte**, och det är en klassisk fälla. Vi kommer att testa just det.

`SystemRandom` behöver inget eget test. Den har ingen logik, bara en rad som skickar vidare. Ett test av den skulle bara visa att .NET fungerar.

### Spelet

```csharp
public enum GuessResult { TooLow, TooHigh, Correct }

public class GuessingGame
{
    private readonly int _secret;

    public int Attempts { get; private set; }

    public GuessingGame(IRandomNumber random)
    {
        _secret = random.Next(1, 101);
    }

    public GuessResult Guess(int number)
    {
        Attempts++;
        if (number < _secret) return GuessResult.TooLow;
        if (number > _secret) return GuessResult.TooHigh;
        return GuessResult.Correct;
    }
}
```

### Testerna

Nu bestämmer **vi** vilket tal slumpen "slår". Hjälpmetoden `GameWithSecret` ger ett spel där det hemliga talet är det vi vill:

```csharp
private static GuessingGame GameWithSecret(int secret)
{
    var random = Substitute.For<IRandomNumber>();
    random.Next(1, 101).Returns(secret);
    return new GuessingGame(random);
}

[Theory]
[InlineData(10, GuessResult.TooLow)]
[InlineData(99, GuessResult.TooHigh)]
[InlineData(42, GuessResult.Correct)]
public void Guess_ComparesWithTheSecret(int guess, GuessResult expected)
{
    var game = GameWithSecret(42);

    Assert.Equal(expected, game.Guess(guess));
}

[Fact]
public void Attempts_CountsEveryGuess()
{
    var game = GameWithSecret(42);

    game.Guess(1);
    game.Guess(2);
    game.Guess(42);

    Assert.Equal(3, game.Attempts);
}

[Fact]
public void NewGame_AsksForANumberBetween1And100_Once()
{
    var random = Substitute.For<IRandomNumber>();

    _ = new GuessingGame(random);

    random.Received(1).Next(1, 101);
}
```

Det sista testet är ett riktigt jobb för `Received`: att spelet ber om rätt intervall är en regel vi inte kan se på något annat sätt, eftersom slumpen bara ger oss ett tal.

`random.Next(1, 101).Returns(secret)` svarar *bara* när intervallet är exakt 1 och 101. Ber spelet om något annat får det `0` tillbaka, och testerna blir röda. Det är en bra bieffekt.

### Bryt spelet med flit

Ändra `random.Next(1, 101)` till `random.Next(1, 100)` i `GuessingGame`. Spelet ser fortfarande ut att fungera, men det hemliga talet kan aldrig bli 100. Det är exakt den sortens fel som ingen märker förrän en användare klagar. Kör testerna: fyra blir röda. `NewGame_AsksForANumberBetween1And100_Once` ser att spelet bad om fel intervall, och de tre andra (två av gissningsfallen och `TwoGames_CanHaveTwoDifferentSecrets`) misslyckas för att mocken inte svarar på något annat intervall än det den fått veta, så det hemliga talet blir `0`. Ångra ändringen.

Två spel med olika hemliga tal går också:

```csharp
[Fact]
public void TwoGames_CanHaveTwoDifferentSecrets()
{
    var random = Substitute.For<IRandomNumber>();
    random.Next(1, 101).Returns(7, 63);

    var first = new GuessingGame(random);
    var second = new GuessingGame(random);

    Assert.Equal(GuessResult.Correct, first.Guess(7));
    Assert.Equal(GuessResult.Correct, second.Guess(63));
}
```

## Tiden: en ålder som ändras varje dag

En `Person` har ett namn, ett födelsedatum och en ålder. Åldern har en finess: **den ändras varje dag**. Den får därför inte sparas som ett tal när personen skapas. Den ska **räknas ut varje gång någon frågar**, med hjälp av dagens datum.

Läser `Person` själv `DateTime.Now` får du olika svar beroende på när du kör testet. Ett test som är grönt i dag är rött den 24 december, som är Leias födelsedag. Det är en tidsinställd bomb.

Lösningen är den vanliga: klassen *ber om* dagens datum.

```csharp
public interface IClock
{
    DateOnly Today { get; }
}

public class SystemClock : IClock
{
    public DateOnly Today => DateOnly.FromDateTime(DateTime.Now);
}

public class Person
{
    private readonly IClock _clock;

    public string Name { get; }
    public DateOnly Birthday { get; }

    public int Age
    {
        get
        {
            var today = _clock.Today;
            var age = today.Year - Birthday.Year;
            if (today < Birthday.AddYears(age)) age--;
            return age;
        }
    }

    public Person(string name, DateOnly birthday, IClock clock)
    {
        Name = name;
        Birthday = birthday;
        _clock = clock;
    }
}
```

`Age` läser så här:

1. Fråga klockan vilken dag det är.
2. Ta årets skillnad: `2026 - 2000 = 26`.
3. Har personen inte fyllt år *än i år*? Då är hen ett år yngre. `Birthday.AddYears(age)` ger årets födelsedag, och är `today` före den räknar vi ner med ett.

Observera att `Age` inte lagras i något fält. Det är det som gör att den "ändras varje dag".

### Testerna

Leia är född den 24 december 2000, och vi bestämmer vilken dag klockan visar:

```csharp
private static readonly DateOnly Birthday = new(2000, 12, 24);

[Fact]
public void Age_IsStillTheOldOne_TheDayBeforeTheBirthday()
{
    var clock = Substitute.For<IClock>();
    clock.Today.Returns(new DateOnly(2026, 12, 23));
    var leia = new Person("Leia", Birthday, clock);

    Assert.Equal(25, leia.Age);
}

[Fact]
public void Age_GoesUpByOne_OnTheBirthday()
{
    var clock = Substitute.For<IClock>();
    clock.Today.Returns(new DateOnly(2026, 12, 24));
    var leia = new Person("Leia", Birthday, clock);

    Assert.Equal(26, leia.Age);
}

[Fact]
public void Age_IsCalculatedAgain_WhenTheDayChanges()
{
    var clock = Substitute.For<IClock>();
    clock.Today.Returns(new DateOnly(2026, 12, 23), new DateOnly(2026, 12, 24));
    var leia = new Person("Leia", Birthday, clock);

    var before = leia.Age;
    var after = leia.Age;

    Assert.Equal(25, before);
    Assert.Equal(26, after);
}
```

Det tredje testet är hela poängen. `Returns(a, b)` ger olika datum i följd: första gången någon frågar är det den 23:e, andra gången den 24:e. Åldern *räknas om varje gång*. Och dagen före, dagen på och dagen efter är gränsfallen där tidsbuggar bor.

### Skapa buggen

Det vanligaste misstaget är att räkna ut åldern *en gång* i konstruktorn och spara den:

```csharp
public int Age { get; }

public Person(string name, DateOnly birthday, IClock clock)
{
    Name = name;
    Birthday = birthday;
    _clock = clock;

    var today = clock.Today;
    Age = today.Year - birthday.Year;
    if (today < birthday.AddYears(Age)) Age--;
}
```

Då blir `Age_IsCalculatedAgain_WhenTheDayChanges` rött. Hade vi inte haft det testet hade buggen levt i produktion tills någon firade en födelsedag.

### Den inbyggda varianten: `TimeProvider`

Sedan .NET 8 finns klassen `TimeProvider` inbyggd. Den gör samma sak som vår `IClock`. Paketet `Microsoft.Extensions.TimeProvider.Testing` innehåller en `FakeTimeProvider` som du kan ställa fram:

```bash
dotnet add package Microsoft.Extensions.TimeProvider.Testing
```

```csharp
public class PersonWithTimeProvider(string name, DateOnly birthday, TimeProvider time)
{
    public string Name { get; } = name;

    public int Age
    {
        get
        {
            var today = DateOnly.FromDateTime(time.GetLocalNow().DateTime);
            var age = today.Year - birthday.Year;
            if (today < birthday.AddYears(age)) age--;
            return age;
        }
    }
}
```

```csharp
[Fact]
public void Age_FollowsTheFakeClock()
{
    var time = new Microsoft.Extensions.Time.Testing.FakeTimeProvider(
        new DateTimeOffset(2026, 12, 23, 12, 0, 0, TimeSpan.Zero));
    var leia = new PersonWithTimeProvider("Leia", new DateOnly(2000, 12, 24), time);

    Assert.Equal(25, leia.Age);

    time.Advance(TimeSpan.FromDays(1));

    Assert.Equal(26, leia.Age);
}
```

På ett riktigt jobb är `TimeProvider` ofta det du ska välja. Vi byggde `IClock` själva här för att du ska *se* hur det fungerar, och principen är exakt densamma.

## En klass som inte är skriven än

Du ska bygga `BookingService`, som bokar biljetter. Den behöver veta vad en biljett kostar. Det jobbet har en kollega fått: en klass som slår upp priser. Men kollegan är sjuk och klassen finns inte än.

Man väntar inte. Man **bestämmer vilka svar man förväntar sig**, och bygger sitt eget system mot dem. Att skriva ner svaren avslöjar dessutom vilka metoder interfacet behöver. Testet bestämmer kontraktet, i stället för att du gissar.

| Frågan `BookingService` vill ställa | Svar vi väntar oss | Vilken metod behövs? |
|---|---|---|
| "Går det att boka till Tatooine?" | `true` | något som svarar ja eller nej: `bool` |
| "Går det att boka till Alderaan?" | `false` (av förklarliga skäl) | samma metod, annat svar |
| "Vad kostar en biljett till Tatooine?" | `100` | något som svarar med ett belopp: `decimal` |

Tre frågor men bara två sorters svar, så två metoder räcker:

```csharp
public interface ITicketPrices
{
    bool IsOpen(string destination);
    decimal GetPrice(string destination);
}

public class BookingService
{
    private readonly ITicketPrices _prices;

    public BookingService(ITicketPrices prices) => _prices = prices;

    public decimal Book(string destination, int passengers)
    {
        if (!_prices.IsOpen(destination))
            throw new InvalidOperationException($"{destination} är stängd för bokning.");

        return _prices.GetPrice(destination) * passengers;
    }
}
```

```csharp
[Fact]
public void Book_MultipliesThePriceWithThePassengers()
{
    var prices = Substitute.For<ITicketPrices>();
    prices.IsOpen("Tatooine").Returns(true);
    prices.GetPrice("Tatooine").Returns(100m);
    var service = new BookingService(prices);

    var total = service.Book("Tatooine", 3);

    Assert.Equal(300m, total);
}

[Fact]
public void Book_Throws_AndNeverAsksForAPrice_WhenTheDestinationIsClosed()
{
    var prices = Substitute.For<ITicketPrices>();
    prices.IsOpen("Alderaan").Returns(false);
    var service = new BookingService(prices);

    Assert.Throws<InvalidOperationException>(() => service.Book("Alderaan", 2));
    prices.DidNotReceive().GetPrice(Arg.Any<string>());
}
```

Titta på vad som testas, för det är lärdomen. Det första testet bevisar att `BookingService` räknar `100 × 3 = 300`. Mocken är bara en källa till siffran 100: det är *systemet* (multiplikationen) som bevisas. Det andra bevisar två saker om systemet: det kastar felet, och det frågar inte ens efter ett pris när destinationen är stängd. Det är en regel i `BookingService`, inte i mocken.

Testerna är gröna fast ingen har skrivit kollegans klass. När den är klar uppfyller den `ITicketPrices`, och varken `BookingService` eller testerna behöver ändras. Du byter bara vad du skickar in i `new BookingService(...)`. Det kallas ibland *kontrakt först* (contract-first): två team kommer överens om ett litet interface, jobbar var för sig och sätter ihop dem sist. Två metoder är lättare att komma överens om än tjugo.

## Proffstips

Sök efter `DateTime.Now`, `DateTime.UtcNow`, `Random` och `Guid.NewGuid()` i en gammal kodbas och du hittar en lista över allt som är svårt att testa. Alla gör ett test olika från körning till körning. Och glöm aldrig gränsfallen: dagen före, dagen på, dagen efter.

## Prova själv

1. 🟢 Skriv ett test som kontrollerar att en person som är född *samma dag som klockan visar* är 0 år.
2. 🟡 Skriv ett test som bevisar att `BookingService` frågar efter priset exakt en gång när du bokar till Tatooine.

<details>
<summary>Lösningsförslag</summary>

1.

```csharp
[Fact]
public void Age_IsZero_OnTheDayOfBirth()
{
    var clock = Substitute.For<IClock>();
    clock.Today.Returns(Birthday);
    var grogu = new Person("Grogu", Birthday, clock);

    Assert.Equal(0, grogu.Age);
}
```

2.

```csharp
[Fact]
public void Book_AsksForThePriceExactlyOnce()
{
    var prices = Substitute.For<ITicketPrices>();
    prices.IsOpen("Tatooine").Returns(true);
    prices.GetPrice("Tatooine").Returns(100m);
    var service = new BookingService(prices);

    service.Book("Tatooine", 3);

    prices.Received(1).GetPrice("Tatooine");
}
```

Varför är det värt att kontrollera? Skriver någon `GetPrice` i en loop per passagerare skulle varje anrop kunna kosta ett nätverksanrop. Då blir testet rött.

</details>

## Vidare

- [Testa kod som pratar med internet](testing-http-clients.md): byt ut nätverkslagret.
- [Testdubbletter](test-doubles.md): vilken sorts låtsasobjekt är `IClock`-mocken?
