---
title: Testramverk och mock-bibliotek
description: "xUnit, NUnit och MSTest jämförda sida vid sida, tre sätt att skriva assert, och NSubstitute mot Moq. Du behöver inte lära dig alla, bara känna igen dem."
parent: Testa din kod
nav_order: 57
---

# Testramverk och mock-bibliotek: en snabb jämförelse

På jobbet möter du olika verktyg beroende på vad teamet valde för några år sedan. Grundidén är densamma överallt: arrangera, agera, kontrollera. Det är bara namnen som skiljer. Den här boken använder **xUnit** och **NSubstitute**.

## TL;DR

- Tre testramverk i C#: xUnit, NUnit, MSTest. Byt attributen och `Assert`-raderna, så är du över.
- Tre sätt att skriva kontrollen: xUnits egna `Assert`, **Shouldly** och **FluentAssertions**.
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

Parametriserade tester ser olika ut i alla tre. Här samma test, med fyra och fem goda gärningar:

```csharp
// xUnit
[Theory]
[InlineData(4, false)]
[InlineData(5, true)]
public void IsOnNiceList_AroundTheLimit(int deeds, bool expected)
{
    Assert.Equal(expected, Helper.IsOnNiceList(deeds));
}

// NUnit
[TestCase(4, false)]
[TestCase(5, true)]
public void IsOnNiceList_AroundTheLimit(int deeds, bool expected)
{
    Assert.That(Helper.IsOnNiceList(deeds), Is.EqualTo(expected));
}

// MSTest
[TestMethod]
[DataRow(4, false)]
[DataRow(5, true)]
public void IsOnNiceList_AroundTheLimit(int deeds, bool expected)
{
    Assert.AreEqual(expected, Helper.IsOnNiceList(deeds));
}
```

Här skiljer sig bara attributen. xUnit-varianten är den enda som kompilerats och körts här (xUnit 2.9.3), de två andra är skrivna efter tabellen ovan: ej kontrollerade.

**Vilket ska du välja?** För ett nytt .NET-projekt är xUnit ett vanligt val. Kan du ett av dem är steget till de andra litet. Går du in i ett befintligt projekt: använd det som redan finns. Ett team med tre testramverk blandat är värre än vilket som helst av dem.

## Del 2: tre sätt att skriva kontrollen

Testramverket kommer med `Assert.Equal` och några till. Många team lägger till ett bibliotek för läsbarare kontroller och bättre felmeddelanden.

| Det du gör | xUnit | Shouldly | FluentAssertions |
|---|---|---|---|
| kontrollera likhet | `Assert.Equal(26, age)` | `age.ShouldBe(26)` | `age.Should().Be(26)` |
| kontrollera `true` | `Assert.True(x)` | `x.ShouldBeTrue()` | `x.Should().BeTrue()` |
| kontrollera ett fel | `Assert.Throws<T>(() => ...)` | `Should.Throw<T>(() => ...)` | `act.Should().Throw<T>()` |
| beroende | ingår i xUnit | `Shouldly` | `FluentAssertions` |

Skillnaden syns när testet blir rött. Samma fel, `25` mot `26`, i de tre:

```text
// xUnit
Assert.Equal() Failure: Values differ
Expected: 26
Actual:   25

// Shouldly
age
    should be
26
    but was
25

// FluentAssertions
Expected age to be 26, but found 25 (difference of -1).
```

Shouldly och FluentAssertions läser variabelnamnet ur din kod, så meddelandet säger *vad* som var fel och inte bara värdena. Raderna är körda med xUnit 2.9.3, Shouldly 4.3.0 och FluentAssertions 7.0.0. Version 8 och senare av FluentAssertions har en kommersiell licens för vissa användare, så kolla licensen innan du lägger till den i ett nytt projekt.

## Del 3: mock-bibliotek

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

Ett mock-bibliotek bygger i första hand låtsas-objekt av **interface**. Därför gör du först koden testbar med ett interface, och mockar sedan. Se [Mocka med NSubstitute](mocking.md).
