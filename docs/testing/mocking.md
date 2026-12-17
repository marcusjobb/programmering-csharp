---
title: Mocka med NSubstitute
description: "Gör kod som går att testa med ett interface och konstruktorinjektion, och bygg sedan låtsasobjekt med NSubstitute: Returns, Received, DidNotReceive och fel på beställning."
parent: Testa din kod
nav_order: 45
---

# Mocka med NSubstitute

Tomten har byggt en chatbox. Barnen skriver ett brev, en AI svarar som Tomten. Det är fint. Men hur testar du den?

Varje gång du kör ett test skulle chatboxen ringa upp en **riktig AI-tjänst** på internet. Det tar sekunder, det kostar pengar, svaret blir olika varje gång, och när nätet ligger nere blir testet rött fast din kod är felfri.

Ett bra enhetstest är **snabbt, gratis och alltid samma sak**. Så hur får vi det? Vi byter ut den riktiga AI-tjänsten mot en **låtsas-AI** i testet. För att kunna byta måste koden vara byggd på ett visst sätt. Resten av sidan handlar om hur.

## När du läst detta ska du kunna

- Känna igen kod som är svår att testa, och göra den testbar med ett interface.
- Ta emot beroenden i konstruktorn (konstruktorinjektion).
- Skriva en fake för hand och med NSubstitute.
- Styra svar med `Returns`, kontrollera anrop med `Received` och `DidNotReceive`, och framkalla fel med `ThrowsAsync`.

## TL;DR

- `new` inne i en klass betyder ofta "svårtestat".
- Ett interface är kontraktet, konstruktorn tar emot det, och `Program.cs` sätter ihop allt.
- `Substitute.For<T>()` ger dig en färdig låtsasversion av ett interface.
- Mocka det som är långsamt, dyrt eller opålitligt. Inte vanliga små klasser.

---

## Steg 1: problemet, kod som bygger sina egna beroenden

```csharp
public class SantaChatService
{
    private readonly RealChatClient _client = new RealChatClient();

    public async Task<string> ReplyAsync(string userText)
    {
        string prompt = $"Du är Tomten, svara snällt på svenska.\n{userText}";
        return await _client.AskAsync(prompt);
    }
}
```

Raden med `new RealChatClient()` är fällan. Klassen har **låst fast** sig vid den riktiga tjänsten. Det finns inget sätt att byta ut den utan att ändra i klassen.

Tänk på en pizzabagare som bara kan baka med sin egen ugn, fastmurad i väggen. Vill du smaka hans pizza utan att tända ugnen? Omöjligt. Låt honom i stället ta emot *vilken ugn som helst* när han börjar jobba, så kan du ge honom en liten testugn.

## Steg 2: interface, ett kontrakt

Ett **interface** säger *vad* som ska gå att göra, inte *hur*: "den som vill vara en chatt-klient måste kunna `AskAsync`".

```csharp
namespace Chat;

public interface IChatClient
{
    Task<string> AskAsync(string prompt);
}

public class RealChatClient : IChatClient
{
    public async Task<string> AskAsync(string prompt)
    {
        // Här ringer den riktiga klienten tjänsten på internet.
        await Task.Delay(1);
        return "svar från tjänsten";
    }
}
```

Nu kan **vem som helst** uppfylla samma kontrakt, även en låtsas-klient i ett test. Namnet börjar på `I` av gammal vana i C#: `IChatClient`, `IEnumerable`, `IDisposable`.

## Steg 3: konstruktorinjektion

Nu ändrar vi klassen så att den **tar emot** sin klient i stället för att bygga den:

```csharp
public class ChatFailedException(string message) : Exception(message);

public class SantaChatService(IChatClient client)
{
    public async Task<string> ReplyAsync(string userText)
    {
        string prompt = $"Du är Tomten, svara snällt på svenska.\n{userText}";
        string answer = await client.AskAsync(prompt);

        if (answer.StartsWith("FAILURE"))
            throw new ChatFailedException(answer);

        return answer;
    }
}
```

Klassen frågar inte längre efter "den riktiga AI-tjänsten". Den frågar efter *något som kan `AskAsync`*. Vem som skickas in bestämmer den som skapar klassen.

Det här kallas **Dependency Injection** (DI, beroendeinjektion): **ta emot det du behöver i konstruktorn, i stället för att bygga det själv.** När det sker i konstruktorn heter det konstruktorinjektion. Se även [beroendeinjektion i webbapplikationer](../web/dependency-injection.md).

Felet vi kastar ligger i en egen klass, så att den som anropar kan fånga *just det felet*.

## Steg 4: vem bygger då allt? Composition root

Någon måste ändå skriva `new RealChatClient()` någonstans. Det stället kallas **composition root**: den enda platsen där du sätter ihop programmet, oftast `Program.cs`.

```csharp
IChatClient client = new RealChatClient();
var service = new SantaChatService(client);

Console.WriteLine(await service.ReplyAsync("Hej Tomten!"));
```

Resten av programmet vet inget om `RealChatClient`. I testet bygger vi ihop det på ett annat sätt, med en låtsas-klient. Samma `SantaChatService`, annan klient. I större program sköter ett ramverk uppsättningen, men principen är densamma.

## Steg 5: test med en handskriven fake

```csharp
public class FakeChatClient : IChatClient
{
    public string Answer { get; set; } = "Ho ho ho!";
    public string? LastPrompt { get; private set; }

    public Task<string> AskAsync(string prompt)
    {
        LastPrompt = prompt;
        return Task.FromResult(Answer);
    }
}
```

```csharp
[Fact]
public async Task ReplyAsync_HandWrittenFake_ReturnsTheAnswer()
{
    var fake = new FakeChatClient { Answer = "God jul, vännen!" };
    var service = new SantaChatService(fake);

    string result = await service.ReplyAsync("Hej Tomten!");

    Assert.Equal("God jul, vännen!", result);
    Assert.Contains("Du är Tomten", fake.LastPrompt);
}
```

Testet körs på några millisekunder, kostar ingenting och ger alltid samma svar. Fakens `LastPrompt` låter oss dessutom kontrollera *vad Tomten skickade iväg*.

## Steg 6: NSubstitute, en fake utan att skriva klassen

Att skriva en fake för varje interface blir tjatigt. Därför finns bibliotek som bygger dem åt dig. Vi använder **NSubstitute**:

```bash
dotnet add package NSubstitute
```

```csharp
using NSubstitute;

var client = Substitute.For<IChatClient>();
client.AskAsync(Arg.Any<string>()).Returns("Ho ho ho!");
```

Läs raden högt: *"När någon anropar `AskAsync` med vilken text som helst, returnera `Ho ho ho!`."* Det är allt.

| Du vill | Du skriver |
|---|---|
| skapa en låtsas-klient | `Substitute.For<IChatClient>()` |
| bestämma vad den svarar | `client.AskAsync(Arg.Any<string>()).Returns("svar")` |
| bestämma svaret för en viss text | `client.AskAsync("Hej").Returns("Hej själv")` |
| kontrollera att den anropades | `await client.Received(1).AskAsync(Arg.Any<string>())` |
| kontrollera att den **inte** anropades | `await client.DidNotReceive().AskAsync(Arg.Any<string>())` |
| få den att kasta ett fel | `client.AskAsync(Arg.Any<string>()).ThrowsAsync(new HttpRequestException("nätet är nere"))` |

`ThrowsAsync` kräver `using NSubstitute.ExceptionExtensions;`.

Samma test som ovan, nu utan handskriven klass:

```csharp
[Fact]
public async Task ReplyAsync_NormalAnswer_ReturnsTheAnswer()
{
    var client = Substitute.For<IChatClient>();
    client.AskAsync(Arg.Any<string>()).Returns("God jul, vännen!");
    var service = new SantaChatService(client);

    string result = await service.ReplyAsync("Hej Tomten!");

    Assert.Equal("God jul, vännen!", result);
}
```

## Fel på beställning

Tjänsten kan svara `HTTP 200` (allt ok) men ändå skicka en text som börjar med `FAILURE`. Det är ett fel som ser ut som ett svar. Vi testar att vår kod fångar det:

```csharp
[Fact]
public async Task ReplyAsync_FailureAnswer_ThrowsChatFailedException()
{
    var client = Substitute.For<IChatClient>();
    client.AskAsync(Arg.Any<string>()).Returns("FAILURE: slut på krediter");
    var service = new SantaChatService(client);

    await Assert.ThrowsAsync<ChatFailedException>(() => service.ReplyAsync("Hej!"));
}

[Fact]
public async Task ReplyAsync_NetworkDown_LetsTheExceptionThrough()
{
    var client = Substitute.For<IChatClient>();
    client.AskAsync(Arg.Any<string>()).ThrowsAsync(new HttpRequestException("nätet är nere"));
    var service = new SantaChatService(client);

    await Assert.ThrowsAsync<HttpRequestException>(() => service.ReplyAsync("Hej!"));
}
```

Det här är kärnan i *varför* vi mockar: du kan **framkalla fel på beställning**. Försök få en riktig AI-tjänst att skicka `FAILURE` precis när du vill. Med en låtsas-klient tar det en rad.

## Verktygslådan på ett ställe

Du behöver inte ha en riktig klass för att öva på verktyget. Här en kundlista i en bar på Mos Eisley, där bara kontraktet finns:

```csharp
public interface ICustomerList
{
    int Count { get; }
    IReadOnlyList<string> GetAll();
    bool Contains(string name);
    string NextInQueue();
    void Add(string name);
    void Remove(string name);
}
```

```csharp
[Fact]
public void NextInQueue_GivesTheCustomersInOrder()
{
    var customers = Substitute.For<ICustomerList>();
    customers.NextInQueue().Returns("Luke", "Leia", "Han");

    Assert.Equal("Luke", customers.NextInQueue());
    Assert.Equal("Leia", customers.NextInQueue());
    Assert.Equal("Han", customers.NextInQueue());
}

[Fact]
public void Contains_AnswersDifferentlyDependingOnTheName()
{
    var customers = Substitute.For<ICustomerList>();
    customers.Contains("Han").Returns(true);

    Assert.True(customers.Contains("Han"));
    Assert.False(customers.Contains("Chewbacca"));
}

[Fact]
public void Add_CanBeVerified_AfterTheFact()
{
    var customers = Substitute.For<ICustomerList>();

    customers.Add("Lando");

    customers.Received(1).Add("Lando");
    customers.DidNotReceive().Remove(Arg.Any<string>());
}
```

- `.Returns("Luke", "Leia", "Han")` ger tre olika svar i följd.
- Har du inte sagt något om Chewbacca får du standardvärdet: `false`, `0` eller en tom sträng. En mock du inte ställt in svarar "ingenting".
- Egenskaper går också att styra: `customers.Count.Returns(3)`.

> **En ärlig varning.** Här testar vi mocken själv, och det är precis det du *inte* ska göra i riktiga tester. Vi gör det med flit, för att lära oss verktyget. I alla andra exempel finns ett riktigt system som testas.

## Tumregler

1. **`new` inne i en klass betyder ofta "svårtestat".** Fråga: borde jag ta emot den här i konstruktorn?
2. **Bygg ihop allt på ett ställe**, i composition root.
3. **Mocka bara det som är långsamt, dyrt eller opålitligt:** nätverk, databas, klocka, filer. Mocka inte vanliga små klasser som `List<string>`.
4. **Ett interface är inte gratis.** Skapa det när du *behöver* byta ut något, inte för varje klass i programmet.
5. **Många mockar i ett test är en varningsklocka.** Då gör klassen troligen för mycket.

Ett interface som bara har en enda klass och ingen anledning att någonsin ha två är oftast onödigt. Men en klass som pratar med internet, en databas eller klockan ska nästan alltid ha ett.

## Prova själv

1. 🟢 Skriv ett test som anropar `customers.Remove("Han")` och kontrollerar att `Remove` anropades exakt en gång med `"Han"`, och att `Add` aldrig anropades.
2. 🟡 Skriv ett test som bevisar att `SantaChatService` frågar AI-tjänsten exakt en gång per svar.

<details>
<summary>Lösningsförslag</summary>

1.

```csharp
[Fact]
public void Remove_CanBeVerified_AndNothingWasAdded()
{
    var customers = Substitute.For<ICustomerList>();

    customers.Remove("Han");

    customers.Received(1).Remove("Han");
    customers.DidNotReceive().Add(Arg.Any<string>());
}
```

Huvudsaken är att testet blir rött om du byter `"Han"` mot `"Luke"` i `Received`. Har du löst det på ett annat sätt är det inte fel.

2.

```csharp
[Fact]
public async Task ReplyAsync_AsksTheClientOnce()
{
    var client = Substitute.For<IChatClient>();
    client.AskAsync(Arg.Any<string>()).Returns("Ho ho ho!");
    var service = new SantaChatService(client);

    await service.ReplyAsync("Hej Tomten!");

    await client.Received(1).AskAsync(Arg.Any<string>());
}
```

</details>

## Vidare

- [Testdubbletter](test-doubles.md): vad skillnaden mellan stub, fake och mock egentligen är.
- [Dolda beroenden: tid och slump](hidden-dependencies.md): mocka klockan och tärningen.
- [Testramverk och mock-bibliotek](test-frameworks.md): NSubstitute jämfört med Moq.
