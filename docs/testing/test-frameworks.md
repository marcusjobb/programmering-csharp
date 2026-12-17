---
title: Testramverk och mock-bibliotek
description: "xUnit, NUnit och MSTest jämförda sida vid sida, och NSubstitute mot Moq. Du behöver inte lära dig alla, bara känna igen dem."
parent: Testa din kod
nav_order: 57
---

# Testramverk och mock-bibliotek: en snabb jämförelse

På jobbet möter du olika verktyg beroende på vad teamet valde för några år sedan. Grundidén är densamma överallt: arrangera, agera, kontrollera. Det är bara namnen som skiljer. Den här boken använder **xUnit** och **NSubstitute**.

## TL;DR

- Tre testramverk i C#: xUnit, NUnit, MSTest. Byt attributen och `Assert`-raderna, så är du över.
- Två mock-bibliotek du ofta ser: NSubstitute och Moq.
- Går du in i ett befintligt projekt: använd det som redan finns.

---

## Del 1: testramverk

| Det du gör | xUnit | NUnit | MSTest |
|---|---|---|---|
| markera ett test | `[Fact]` | `[Test]` | `[TestMethod]` |
| test med flera värden | `[Theory]` + `[InlineData(...)]` | `[TestCase(...)]` | `[DataRow(...)]` |
| markera testklassen | behövs inte | `[TestFixture]` (valfri) | `[TestClass]` (krävs) |
| kontrollera likhet | `Assert.Equal(förväntat, faktiskt)` | `Assert.That(faktiskt, Is.EqualTo(förväntat))` | `Assert.AreEqual(förväntat, faktiskt)` |
| kontrollera att fel kastas | `Assert.Throws<T>(...)` | `Assert.Throws<T>(...)` | `Assert.ThrowsExactly<T>(...)` |

Tabellen är kontrollerad mot NUnit 4.3.2 och MSTest 4.0.1. Äldre MSTest-versioner har `Assert.ThrowsException<T>` i stället för `ThrowsExactly<T>`. Utan `[TestClass]` hittar MSTest inga tester alls (`No test is available`).

Samma test i tre dialekter:

```csharp
// xUnit
[Fact]
public void IsOnNiceList_FiveGoodDeeds_ReturnsTrue()
{
    Assert.True(Helper.IsOnNiceList(5));
}

// NUnit
[Test]
public void IsOnNiceList_FiveGoodDeeds_ReturnsTrue()
{
    Assert.That(Helper.IsOnNiceList(5), Is.True);
}

// MSTest
[TestMethod]
public void IsOnNiceList_FiveGoodDeeds_ReturnsTrue()
{
    Assert.IsTrue(Helper.IsOnNiceList(5));
}
```

**Vilket ska du välja?** För ett nytt .NET-projekt är xUnit ett vanligt val. Kan du ett av dem är steget till de andra litet. Går du in i ett befintligt projekt: använd det som redan finns. Ett team med tre testramverk blandat är värre än vilket som helst av dem.

## Del 2: mock-bibliotek

| Det du gör | NSubstitute | Moq |
|---|---|---|
| skapa låtsas-objekt | `var c = Substitute.For<IChatClient>();` | `var mock = new Mock<IChatClient>();` |
| bestämma svaret | `c.AskAsync(Arg.Any<string>()).Returns("Ho ho ho!");` | `mock.Setup(x => x.AskAsync(It.IsAny<string>())).ReturnsAsync("Ho ho ho!");` |
| få objektet att använda | `new SantaChatService(c)` | `new SantaChatService(mock.Object)` |
| kontrollera att det anropades | `await c.Received(1).AskAsync(Arg.Any<string>());` | `mock.Verify(x => x.AskAsync(It.IsAny<string>()), Times.Once);` |

Skillnaden du märker direkt: **NSubstitute läses som vanlig kod** (du anropar metoden och säger vad den ska svara). **Moq använder lambda-uttryck** (`x => x.AskAsync(...)`) och ett extra `.Object`-steg. Det är en smaksak. Exemplen i boken använder NSubstitute för att det är kortare att läsa.

Moq-raderna är kontrollerade mot Moq 4.21.0.

## Så minns du det

| Ord du ser | Betyder |
|---|---|
| `Fact`, `Test`, `TestMethod` | "det här är ett test" |
| `Theory`, `TestCase`, `DataRow` | "kör samma test med flera värden" |
| `Substitute.For<T>()`, `new Mock<T>()` | "gör ett låtsas-objekt av interfacet T" |
| `Returns`, `Setup...Returns` | "säg vad låtsas-objektet ska svara" |
| `Received`, `Verify` | "kontrollera att det blev anropat" |

Ett mock-bibliotek bygger i första hand låtsas-objekt av **interface**. Därför gör du först koden testbar med ett interface, och mockar sedan. Se [Mocka med NSubstitute](mocking-nsubstitute.md).
