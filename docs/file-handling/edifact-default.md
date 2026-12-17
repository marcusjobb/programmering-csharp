---
title: Edifact grundform
description: "Edifact är en internationell standard för elektroniskt datautbyte mellan företag. Så läser, skriver och skickar du den i grundform med C#."
author: Marcus Ackre Medina
parent: Filhantering
nav_order: 140
---
# Edifact grundform

Batman vill köpa en katt av Wonder Woman. Inte via en webbshop med kundvagn, utan så som företag har pratat med varandra sedan 1980-talet: ett kort, torrt meddelande som ser ut som om någon somnat på tangentbordet. Det är **Edifact** (Electronic Data Interchange for Administration, Commerce, and Transport), en internationell standard för datautbyte mellan system. Här tittar vi på grundformen, alltså den rena texten utan XML. [Edifact med XML](edifact-xml.md) kommer på nästa sida.

## TL;DR

Ett Edifact-meddelande består av **segment**. Ett segment slutar med `'`, delas i element med `+` och element delas i komponenter med `:`. I C# modellerar vi varje meddelande som en `record`, skriver det med `ToEdifact()` och läser tillbaka det med en `EdifactFactory`.

## När du läst detta ska du kunna

- Läsa ett enkelt Edifact-meddelande och se vad segment, element och komponenter är.
- Modellera Köp, Betalning, Faktura och Kvitto som `record`-typer.
- Skriva och tolka meddelanden med `string.Split` och en fabriksmetod.
- Skicka och ta emot Edifact som text över HTTP med `HttpClient`.

## Så ser det ut

Batman köper en katt:

```plaintext
NAD+BY+BAT123::91++Bruce Wayne+Wayne Manor, Gotham City'
BUY+Cat+1'
```

Läs det så här:

| Del | Betyder |
|-----|---------|
| `NAD` | Segmentets namn: en part (name and address) |
| `BY` | Rollen: köparen (buyer) |
| `BAT123::91` | Partens kod. `:` skiljer komponenterna åt |
| tomt mellan `++` | Ett element som hoppas över men ändå måste finnas med |
| `'` | Segmentet är slut |
| `BUY+Cat+1` | Själva raden: köp av 1 st `Cat` |

Och om Superman betalar en räkning:

```plaintext
NAD+BY+SUP789::91++Clark Kent+Fortress of Solitude, Metropolis'
PAY+50000'
```

## Fördelar och begränsningar

Grundformen är kompakt och snabb att skicka, och båda sidor vet exakt vad som gäller eftersom standarden är gemensam. Priset är att den är svår att läsa för ögat och att varje handelspartner gärna har sin egen tolkning av detaljerna. Skillnaden mot XML är ungefär som mellan ett telegram och ett brev.

Exemplen här är förenklade. Ett riktigt Edifact-meddelande ramas in av rubriksegment (`UNB`, `UNH` och `UNT`) och använder `?` för att skriva ut tecken som annars är skiljetecken. Vill du ta emot riktiga meddelanden från en handelspartner är det en bra idé att använda ett färdigt bibliotek i stället för att tolka texten själv.

## Modellen i C#

Ett meddelande är data som inte ska ändras när det väl är skickat. Det är precis vad en `record` är till för (mer om dem i [Records](../data-structures/records.md)). Först ett gränssnitt som alla meddelanden delar:

```csharp
public interface IEdifactMessage
{
    string ToEdifact();
}
```

Parten Batman, Wonder Woman och alla de andra ska skriva ut sig själva på samma sätt, så den får en egen `record`. Den kan både skriva sitt `NAD`-segment och läsa det:

```csharp
public sealed record Party(string Code, string Name, string Address)
{
    public string ToSegment() => $"NAD+BY+{Code}::91++{Name}+{Address}'";

    public static Party FromSegment(string segment)
    {
        // "NAD+BY+BAT123::91++Bruce Wayne+Wayne Manor, Gotham City"
        var elements = segment.Split('+');
        if (elements[0] != "NAD")
            throw new FormatException($"Väntade NAD, fick {elements[0]}");

        var code = elements[2].Split(':')[0];   // "BAT123::91" -> "BAT123"
        return new Party(code, elements[4], elements[5]);
    }
}
```

Sedan de fyra meddelandena. Belopp är `decimal`, eftersom pengar aldrig ska vara `double`, och de skrivs med `CultureInfo.InvariantCulture` så att det blir `100.5` och inte `100,5` på en svensk dator.

```csharp
using System.Globalization;

public sealed record Purchase(Party Buyer, string Product, int Quantity) : IEdifactMessage
{
    public string ToEdifact() => $"{Buyer.ToSegment()}BUY+{Product}+{Quantity}'";
}

public sealed record Payment(Party Payer, decimal Amount) : IEdifactMessage
{
    public string ToEdifact() =>
        $"{Payer.ToSegment()}PAY+{Amount.ToString(CultureInfo.InvariantCulture)}'";
}

public sealed record Invoice(Party Customer, decimal TotalAmount) : IEdifactMessage
{
    public string ToEdifact() =>
        $"{Customer.ToSegment()}INV+{TotalAmount.ToString(CultureInfo.InvariantCulture)}'";
}

public sealed record Receipt(string TransactionId, decimal AmountPaid) : IEdifactMessage
{
    public string ToEdifact() =>
        $"REC+{TransactionId}+{AmountPaid.ToString(CultureInfo.InvariantCulture)}'";
}
```

## Fabriken som läser meddelanden

När ett meddelande kommer in vet vi inte i förväg vad det är. Fabriken delar upp texten i segment och tittar på namnet på raden efter parten: `BUY`, `PAY` eller `INV`. Ett kvitto har ingen part och känns igen på att det börjar med `REC`.

```csharp
using System.Globalization;

public static class EdifactFactory
{
    public static IEdifactMessage Parse(string edifact)
    {
        // Varje segment slutar med ', så dela där.
        var segments = edifact.Split('\'', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (segments.Length == 0)
            throw new FormatException("Tomt meddelande");

        var first = segments[0].Split('+');
        if (first[0] == "REC")
            return new Receipt(first[1], ParseAmount(first[2]));

        // Alla andra meddelanden börjar med en part (NAD) och fortsätter med själva raden.
        var party = Party.FromSegment(segments[0]);
        var body = segments[1].Split('+');

        return body[0] switch
        {
            "BUY" => new Purchase(party, body[1], int.Parse(body[2], CultureInfo.InvariantCulture)),
            "PAY" => new Payment(party, ParseAmount(body[1])),
            "INV" => new Invoice(party, ParseAmount(body[1])),
            _ => throw new FormatException($"Okänt segment: {body[0]}")
        };
    }

    private static decimal ParseAmount(string text) =>
        decimal.Parse(text, CultureInfo.InvariantCulture);
}
```

`switch`-uttrycket gör att varje meddelandetyp får en egen rad, och `_` fångar allt vi inte känner igen. Att kasta ett `FormatException` är bättre än att gissa. Mer om det i [Undantagshantering](../exceptions/index.md).

Prova hela vägen runt:

```csharp
var bruce = new Party("BAT123", "Bruce Wayne", "Wayne Manor, Gotham City");

var purchase = new Purchase(bruce, "Cat", 1);
Console.WriteLine(purchase.ToEdifact());
Console.WriteLine(EdifactFactory.Parse(purchase.ToEdifact()));

try { EdifactFactory.Parse("NAD+BY+X::91++A+B'ZZZ+1'"); }
catch (FormatException e) { Console.WriteLine($"Fel: {e.Message}"); }
```

Utskriften blir:

```plaintext
NAD+BY+BAT123::91++Bruce Wayne+Wayne Manor, Gotham City'BUY+Cat+1'
Purchase { Buyer = Party { Code = BAT123, Name = Bruce Wayne, Address = Wayne Manor, Gotham City }, Product = Cat, Quantity = 1 }
Fel: Okänt segment: ZZZ
```

Eftersom en `record` jämför sina värden kan du också kontrollera att `EdifactFactory.Parse(msg.ToEdifact()) == msg`. Det blir `true` för alla fyra meddelandena, och är ett billigt sätt att se att skriv och läs verkligen är varandras motsatser.

## Skicka och ta emot över HTTP

Handelspartnern har ett API som tar emot Edifact som ren text och kräver en nyckel i headern `apikey`. Det gör vi med `HttpClient` (mer om den i [REST](../api/rest.md)). Klassen får sin `HttpClient` utifrån, så att du kan byta den mot en testversion.

```csharp
using System.Text;

public sealed class EdifactClient(HttpClient http, string apiKey)
{
    public async Task<string> SendAsync(IEdifactMessage message)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, "gamestore")
        {
            Content = new StringContent(message.ToEdifact(), Encoding.UTF8, "text/plain")
        };
        request.Headers.Add("apikey", apiKey);

        using var response = await http.SendAsync(request);
        response.EnsureSuccessStatusCode();   // kastar vid 4xx/5xx
        return "Edifact sent!";
    }

    public async Task<IEdifactMessage> ReceiveAsync()
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, "gamestore");
        request.Headers.Add("apikey", apiKey);

        using var response = await http.SendAsync(request);
        response.EnsureSuccessStatusCode();
        return EdifactFactory.Parse(await response.Content.ReadAsStringAsync());
    }
}
```

Använd den så här. Adressen och nyckeln hör hemma i konfigurationen, inte i koden (se [appsettings och connection strings](../sql/configuration.md)):

```csharp
var client = new EdifactClient(
    new HttpClient { BaseAddress = new Uri("http://localhost:5099/") }, "123abc");

Console.WriteLine(await client.SendAsync(purchase));
Console.WriteLine(await client.ReceiveAsync());
```

Jag körde den mot en liten lokal testserver som sparar det senaste meddelandet. Med rätt nyckel blev det:

```plaintext
Edifact sent!
Purchase { Buyer = Party { Code = BAT123, Name = Bruce Wayne, Address = Wayne Manor, Gotham City }, Product = Cat, Quantity = 1 }
```

Med fel nyckel svarar servern `401`, och `EnsureSuccessStatusCode` kastar ett `HttpRequestException` med `StatusCode` `Unauthorized`.

## Termer

| Term | Förklaring |
|------|------------|
| Edifact | Internationell standard för elektroniskt datautbyte mellan system |
| Segment | En rad i meddelandet, slutar med `'` |
| Element | En del av ett segment, avgränsad med `+` |
| Komponent | En del av ett element, avgränsad med `:` |
| Köp | Meddelande för att köpa något (`BUY`) |
| Betalning | Meddelande för att betala något (`PAY`) |
| Faktura | Begäran om betalning (`INV`) |
| Kvitto | Bekräftelse på betalning (`REC`) |
| Grundform | Traditionell form utan XML |

## Slutsats

Edifact ser ut som om någon somnat på tangentbordet, men varje tecken har sin plats. Ta ett segment i taget så är det samma sak som upprepas: dela på `'`, dela på `+`, titta på namnet. Till och med Batman måste följa formatet.

## Obligatorisk dad joke

Varför körde Flash aldrig fast i trafiken? För att han alltid hade en snabbfil!
