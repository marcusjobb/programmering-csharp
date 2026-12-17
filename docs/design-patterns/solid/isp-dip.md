---
title: "ISP och DIP — vem beror på vem?"
description: "Interface Segregation: dela interfacet efter vem som använder det. Dependency Inversion: låt både logiken och detaljerna bero på en abstraktion."
parent: SOLID
nav_order: 30
---

# ISP och DIP — vem beror på vem?

## När du läst detta ska du kunna

- Dela ett stort interface efter vem som använder det
- Förklara vem som *äger* ett interface i en inverterad design
- Skriva ett test av en tjänst utan konsol, fil eller delad lista
- Avgöra vilka klasser som inte behöver något interface

## ISP: ingen ska tvingas bero på det den inte använder

Fjällstugan ska få en incheckningskiosk i entrén. Kiosken behöver visa ett pris och skapa en bokning. Det enda interface som finns i systemet ser ut så här:

**`IBookingSystem.cs`**

```csharp
public interface IBookingSystem
{
    decimal CalculatePrice(BookingRequest request);
    Booking Book(string guestName, BookingRequest request);
    void Cancel(Booking booking);
    void PrintReceipt(Booking booking);
    void ExportToAccounting(DateTime month);
    void SendReminderEmail(Booking booking);
    IReadOnlyList<Booking> GetAllBookings();
}
```

Kiosken använder två av sju metoder. Ändå beror den på alla sju. Det märks på tre sätt:

- **Testa kiosken:** din fake måste implementera `ExportToAccounting` och `SendReminderEmail`, med `throw new NotImplementedException()` i varje metod du inte bryr dig om.
- **Ändra bokföringsexporten:** kiosken byggs om, trots att den aldrig rör bokföring.
- **Säkerhet:** kiosken i entrén har nu i princip tillgång till `GetAllBookings`. Alla gästers bokningar.

Den sista punkten brukar väcka folk. ISP handlar inte bara om bekväma tester.

Interface Segregation Principle säger: **dela interfacet efter vem som använder det.**

**`IPriceQuote.cs`**

```csharp
public interface IPriceQuote
{
    decimal CalculatePrice(BookingRequest request);
}
```

**`IBookingCreator.cs`**

```csharp
public interface IBookingCreator
{
    Booking Book(string guestName, BookingRequest request);
}
```

Kiosken får bara de två. Bokföringen får sitt eget interface. En och samma klass kan implementera alla, men ingen användare ser mer än den behöver.

Märker du släktskapet med [SRP](srp.md)? SRP delar *implementationen* efter vem som ändrar den. ISP delar *gränssnittet* efter vem som använder det.

## DIP: bero på abstraktioner

Typerna som bokningen består av är små, och ligger var för sig:

**`RoomType.cs`**

```csharp
public enum RoomType { Standard, Family }
```

**`BookingRequest.cs`**

```csharp
public record BookingRequest(RoomType RoomType, int Nights);
```

**`Booking.cs`**

```csharp
public record Booking(string GuestName, BookingRequest Request, decimal Price);
```

Så här gjorde första versionen av bokningstjänsten. Den räknade, la till i en statisk lista och skrev till konsolen, allt själv:

**`BadBookingService.cs`**

```csharp
public class BadBookingService
{
    private readonly PriceCalculator priceCalculator = new();
    private static readonly List<string> bookings = new();

    public void Book(string guestName, BookingRequest request)
    {
        decimal price = priceCalculator.Calculate(request);
        bookings.Add($"{guestName}: {price}");
        Console.WriteLine($"Bokat: {guestName} {price:N2} kr");
    }
}
```

Det betyder att affärslogiken (bokningen) beror på detaljer (en lista i minnet, en konsol). Vill du byta lagring till en databas måste du ändra bokningslogiken. Vill du testa bokningslogiken får du konsolutskrifter och en lista som växer mellan testerna.

Dependency Inversion Principle säger:

1. Högnivåmoduler ska inte bero på lågnivåmoduler. Båda ska bero på abstraktioner.
2. Abstraktionerna ska inte bero på detaljer. Detaljerna ska bero på abstraktionerna.

"Inversion" syftar på att pilen vänder. Förut pekade bokningen på listan. Nu pekar både bokningen och listan på ett interface, och interfacet **ägs av bokningen**: det beskriver vad bokningen behöver, inte vad listan råkar kunna.

Två abstraktioner, en för varje detalj tjänsten inte ska veta något om:

**`IBookingRepository.cs`**

```csharp
public interface IBookingRepository
{
    void Save(Booking booking);
    IReadOnlyList<Booking> GetAll();
}
```

**`IReceiptPrinter.cs`**

```csharp
public interface IReceiptPrinter
{
    void Print(Booking booking);
}
```

Och bokningstjänsten, som nu får det den behöver utifrån:

**`BookingService.cs`**

```csharp
public class BookingService : IBookingCreator
{
    private readonly PriceCalculator priceCalculator;
    private readonly IBookingRepository repository;
    private readonly IReceiptPrinter receiptPrinter;

    public BookingService(PriceCalculator priceCalculator, IBookingRepository repository, IReceiptPrinter receiptPrinter)
    {
        this.priceCalculator = priceCalculator;
        this.repository = repository;
        this.receiptPrinter = receiptPrinter;
    }

    public Booking Book(string guestName, BookingRequest request)
    {
        var booking = new Booking(guestName, request, priceCalculator.Calculate(request));
        repository.Save(booking);
        receiptPrinter.Print(booking);
        return booking;
    }
}
```

`BookingService` vet inte om bokningarna hamnar i en lista, en databas eller en fil. Den vet inte om kvittot skrivs till konsolen, en skrivare eller ett mejl. Den implementerar dessutom bara `IBookingCreator`, så kiosken ser inte mer än `Book`.

Detaljerna, var och en i sin fil:

**`InMemoryBookingRepository.cs`**

```csharp
public class InMemoryBookingRepository : IBookingRepository
{
    private readonly List<Booking> bookings = new();

    public void Save(Booking booking) => bookings.Add(booking);

    public IReadOnlyList<Booking> GetAll() => bookings;
}
```

**`ConsoleReceiptPrinter.cs`**

```csharp
public class ConsoleReceiptPrinter : IReceiptPrinter
{
    public void Print(Booking booking) =>
        Console.WriteLine($"Bokat: {booking.GuestName} {booking.Price:N2} kr");
}
```

`PriceCalculator` är en vanlig klass som räknar pris per natt och rumstyp. Den har inte fått något interface, och det finns en anledning (se nedan).

Skillnaden mot [Dependency Inversion vs Dependency Injection](../repository-dependency-inversion.md#dependency-inversion-vs-dependency-injection--inte-samma-sak) är att DIP är principen du följer här. Att *någon* skapar `InMemoryBookingRepository` och skickar in den är injektionen, och den tas upp i [Composition root](../composition-root.md).

## Testet som tidigare inte gick att skriva

Nu kan bokningslogiken testas utan konsol och utan delad lista. En tyst kvittoskrivare i testprojektet räcker:

**`SilentReceiptPrinter.cs`**

```csharp
public class SilentReceiptPrinter : IReceiptPrinter
{
    public List<Booking> Printed { get; } = new();

    public void Print(Booking booking) => Printed.Add(booking);
}
```

```csharp
[Fact]
public void Book_SavesBookingAndPrintsReceipt_WithoutConsoleOrSharedList()
{
    var repository = new InMemoryBookingRepository();
    var printer = new SilentReceiptPrinter();
    var service = new BookingService(new PriceCalculator(), repository, printer);

    var booking = service.Book("Kalle", new BookingRequest(RoomType.Standard, 2));

    Assert.Equal(1790m, booking.Price);
    Assert.Single(repository.GetAll());
    Assert.Single(printer.Printed);
}
```

Varje test får sin egen lista, så testerna fungerar oavsett i vilken ordning de körs.

## DIP kan också överdrivas

Ett interface per klass, "ifall vi byter implementation", är en av de vanligaste formerna av överdesign i .NET-projekt. Finns det bara en implementation, och inget skäl att testa utan den, kostar interfacet mer än det ger: en fil till, ett hopp till i "Go to definition" och en abstraktion som bara speglar klassen.

Lägg märke till att `PriceCalculator` *inte* har fått något interface. Den har inga sidoeffekter, den pratar inte med disk eller nätverk, och den går att testa som den är. Gränsen drogs där det finns något att skydda sig mot: lagring och utskrift.

> Abstrahera bort det som är långsamt, osäkert eller kan bytas ut. Inte allt.

## Prova själv

Rita beroendena i `BadBookingService` och i `BookingService` som pilar. Åt vilket håll pekar pilen mellan bokningslogiken och listan i varje version?

<details>
<summary>Lösningsförslag</summary>

I första versionen pekar pilen från bokningslogiken till listan och konsolen. I den nya pekar både `BookingService` och `InMemoryBookingRepository` på `IBookingRepository`. Pilen från detaljen (listan) går nu *uppåt*, mot abstraktionen. Det är inversionen.

</details>

## TL;DR

ISP: dela ett interface efter vem som använder det, så att ingen beror på metoder den inte behöver. DIP: låt logiken och detaljerna bero på en abstraktion som *logiken* äger, så att lagring och utskrift går att byta och testa. Abstrahera det som är långsamt, osäkert eller utbytbart, och lämna resten som vanliga klasser.
