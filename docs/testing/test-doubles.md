---
title: Testdubbletter
description: "Dummy, stub, fake, spy och mock: fem sorters låtsasobjekt som ersätter det riktiga i ett test, och skillnaden mellan att kontrollera tillstånd och att kontrollera anrop."
parent: Testa din kod
nav_order: 40
---

# Testdubbletter: dummy, stub, fake, spy och mock

Kassan i en webbshop pratar med fyra saker utanför sig själv: ordrarna, betalningen, klockan och bekräftelsemejlet. I ett test vill vi byta ut dem alla. Vi vill inte debitera riktiga kort eller skicka riktiga mejl varje gång vi kör testerna.

Ersättarna kallas **testdubbletter** (test doubles, som en stuntdubbel i film). De finns i fem sorter, och de skiljer sig i *vad de gör för testet*.

## När du läst detta ska du kunna

- Förklara skillnaden mellan dummy, stub, fake, spy och mock.
- Välja rätt sort för ett givet beroende.
- Förklara varför en fake ofta är bättre än en mock.

## TL;DR

| Sort | Gör | Vi frågar den |
|---|---|---|
| **Dummy** | Finns bara för att koden kräver något. Används aldrig. | Ingenting |
| **Stub** | Ger färdiga svar | Ingenting, den är testets *indata* |
| **Fake** | Riktig men förenklad implementation | Hur ser tillståndet ut? |
| **Spy** | Gör sitt jobb och skriver upp vad som hände | Vad hände? |
| **Mock** | Vet vad som *ska* hända och kontrollerar det | Blev rätt anrop gjort? |

Stub är indata. Mock är utdata. Föredra en fake framför en mock när du kan.

---

## Koden som ska testas

Fyra interface, ett för varje yttre beroende, och en order:

```csharp
namespace Doubles;

public record Order(Guid Id, decimal Total, DateOnly Date);

public interface IOrderRepository
{
    void Add(Order order);
    IReadOnlyList<Order> All();
}

public interface IPaymentGateway
{
    bool Charge(decimal amount);
}

public interface IClock
{
    DateOnly Today { get; }
}

public interface IConfirmationSender
{
    void Send(Order order);
}

public sealed class PaymentDeclinedException() : Exception("Betalningen nekades.");
```

Och klassen vi vill testa. Titta på konstruktorn: alla fyra beroenden kommer utifrån.

```csharp
namespace Doubles;

public sealed class CheckoutService(
    IOrderRepository orders,
    IPaymentGateway payments,
    IClock clock,
    IConfirmationSender confirmations)
{
    public Order Checkout(decimal total)
    {
        if (total <= 0) throw new InvalidOperationException("Kundvagnen är tom.");
        if (!payments.Charge(total)) throw new PaymentDeclinedException();

        var order = new Order(Guid.NewGuid(), total, clock.Today);
        orders.Add(order);
        confirmations.Send(order);
        return order;
    }
}
```

En riktig kassa i produktion och en med låtsasdelar i testet, med samma konstruktor. Det är beroendeinjektion som betalar sig. Se [beroendeinjektion](../web/dependency-injection.md) och [Repository och Dependency Inversion](../design-patterns/repository-dependency-inversion.md) om det är nytt.

## Dummy: skickas med men används aldrig

En dummy finns för att konstruktorn kräver något. Används den ändå ska det smälla:

```csharp
public sealed class DummyPaymentGateway : IPaymentGateway
{
    public bool Charge(decimal amount) => throw new InvalidOperationException("En dummy ska aldrig anropas!");
}
```

Testet: en tom kundvagn ska stoppas innan betalningen rörs.

Alla testerna på sidan ligger i en klass `CheckoutServiceTests` med ett fast datum som fält: `private static readonly DateOnly Today = new(2026, 12, 17);`.

```csharp
[Fact]
public void Checkout_EmptyCart_NeverTouchesThePayment()
{
    var service = new CheckoutService(
        new FakeOrderRepository(), new DummyPaymentGateway(), new StubClock(Today), new SpyConfirmationSender());

    Assert.Throws<InvalidOperationException>(() => service.Checkout(0m));
}
```

Skulle kassan anropa betalningen skulle dummyn kasta fel, och testet få fel sorts undantag.

## Stub: färdiga svar

En stub svarar det du bestämt, så att testet kan gå vidare. Vi väljer själva om betalningen lyckas, och vilken dag det är:

```csharp
public sealed class StubPaymentGateway(bool succeeds) : IPaymentGateway
{
    public bool Charge(decimal amount) => succeeds;
}

public sealed class StubClock(DateOnly today) : IClock
{
    public DateOnly Today => today;
}
```

```csharp
[Fact]
public void Checkout_DeclinedPayment_Throws()
{
    var service = new CheckoutService(
        new FakeOrderRepository(), new StubPaymentGateway(succeeds: false), new StubClock(Today), new SpyConfirmationSender());

    Assert.Throws<PaymentDeclinedException>(() => service.Checkout(500m));
}
```

Inga riktiga pengar är inblandade. Stubben är testets *indata*: den ger kassan något att reagera på.

## Fake: enkel men riktig

En fake är en fungerande, förenklad implementation. Här en orderlista i minnet i stället för en databas:

```csharp
public sealed class FakeOrderRepository : IOrderRepository
{
    private readonly List<Order> orders = [];

    public void Add(Order order) => orders.Add(order);
    public IReadOnlyList<Order> All() => orders.ToList();
}
```

Med en fake frågar testet efter *tillstånd*: finns ordern?

```csharp
[Fact]
public void Checkout_SavesTheOrderWithTodaysDate()
{
    var orders = new FakeOrderRepository();
    var service = new CheckoutService(
        orders, new StubPaymentGateway(succeeds: true), new StubClock(Today), new SpyConfirmationSender());

    var order = service.Checkout(1200m);

    var saved = Assert.Single(orders.All());
    Assert.Equal(order.Id, saved.Id);
    Assert.Equal(Today, saved.Date);
}
```

Här används också klockstubben: datumet på ordern blir det vi bestämt i stället för "idag".

## Spy: skriver upp vad som hände

En spy gör sitt jobb (här: skickar ingenting) men skriver upp vad den fick, så att testet kan titta efteråt:

```csharp
public sealed class SpyConfirmationSender : IConfirmationSender
{
    public List<Order> Sent { get; } = [];

    public void Send(Order order) => Sent.Add(order);
}
```

```csharp
[Fact]
public void Checkout_SendsOneConfirmation()
{
    var spy = new SpyConfirmationSender();
    var service = new CheckoutService(
        new FakeOrderRepository(), new StubPaymentGateway(succeeds: true), new StubClock(Today), spy);

    service.Checkout(300m);

    var sent = Assert.Single(spy.Sent);
    Assert.Equal(300m, sent.Total);
}
```

## Mock: vi förväntar oss ett anrop

En mock vet vad som *ska* hända och kontrollerar det. En handskriven version:

```csharp
public sealed class MockPaymentGateway : IPaymentGateway
{
    private readonly List<decimal> charges = [];

    public bool Charge(decimal amount)
    {
        charges.Add(amount);
        return true;
    }

    public bool ChargedExactlyOnce(decimal amount) => charges.Count == 1 && charges[0] == amount;
    public bool NeverCharged() => charges.Count == 0;
}
```

```csharp
[Fact]
public void Checkout_ChargesExactlyOnce_HandWrittenMock()
{
    var payments = new MockPaymentGateway();
    var service = new CheckoutService(
        new FakeOrderRepository(), payments, new StubClock(Today), new SpyConfirmationSender());

    service.Checkout(1200m);

    Assert.True(payments.ChargedExactlyOnce(1200m));
}
```

I riktiga projekt skriver du sällan en mock för hand. Ett bibliotek gör det åt dig, och [Mocka med NSubstitute](mocking-nsubstitute.md) visar hur. Samma test blir:

```csharp
[Fact]
public void Checkout_ChargesExactlyOnce_NSubstitute()
{
    var payments = Substitute.For<IPaymentGateway>();
    payments.Charge(Arg.Any<decimal>()).Returns(true);
    var service = new CheckoutService(
        new FakeOrderRepository(), payments, new StubClock(Today), new SpyConfirmationSender());

    service.Checkout(1200m);

    payments.Received(1).Charge(1200m);
}
```

## Stub är indata, mock är utdata

Skillnaden mellan stub och mock är *riktningen*. En stub matar testet med värden: "betalningen lyckas", "klockan visar den 17:e". En mock tar emot något från koden och kontrollerar det: "du ringde `Charge` exakt en gång".

Orden används slarvigt, även av proffs. I vardagsprat säger folk "att mocka" om alla fem. Det är okej. Idén är densamma: byt ut det riktiga mot något låtsas, så att testet blir snabbt och förutsägbart.

## Föredra en fake framför en mock

Ett test som kontrollerar *tillstånd* ("finns ordern?") överlever en refaktorering. Ett test som kontrollerar *anrop* ("anropades `Add` exakt en gång?") går sönder så fort du ändrar hur koden är byggd, trots att den gör rätt sak. Använd en mock när anropet *är* poängen, som att betalningen aldrig får ske två gånger. I övrigt: fake.

## Prova själv

1. 🟢 Vilken sorts dubblett är `StubClock`, och varför går det inte att kalla den en mock?
2. 🟡 Skriv ett test som bevisar att en tom kundvagn aldrig skickar någon bekräftelse, med `SpyConfirmationSender`.
3. 🔴 Byt `FakeOrderRepository` mot en mock av `IOrderRepository` i ett test. Vad måste du ändra i testet om kassan senare anropar `Add` två gånger?

## Vidare

- [Mocka med NSubstitute](mocking-nsubstitute.md): bygg dubbletter utan att skriva klasserna.
- [Dolda beroenden: tid och slump](hidden-dependencies.md): klockan som ett beroende.
