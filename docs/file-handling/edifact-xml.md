---
title: Edifact med XML
description: "Samma affärsmeddelanden som i Edifact grundform, men som XML: skriv, läs och summera fakturor och betalningar med LINQ to XML."
author: Marcus Ackre Medina
parent: Filhantering
nav_order: 150
---
# Edifact med XML

Batman har köpt en Batmobil och vill ha en faktura. Den ska inte se ut som någon somnat på tangentbordet, den ska gå att läsa. Då kläs samma sorts affärsmeddelande i XML: taggar i stället för `+` och `'`. Grundformen finns i [Edifact grundform](edifact-default.md), och XML som format förklaras i [XML](xml.md).

## TL;DR

Vi modellerar fakturor och betalningar som `record`-typer och översätter dem till och från XML med `XDocument` (LINQ to XML). Det ger filer som både människor och system kan läsa.

## När du läst detta ska du kunna

- Beskriva en faktura och en betalning som XML.
- Skriva en `record` till en XML-fil och läsa tillbaka den.
- Läsa fält ur XML och kasta ett tydligt fel när något saknas.
- Summera flera fakturor ur samma fil med LINQ.

## Så ser det ut

En faktura till Jimmy Olsen på tre kameralinser:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<EDIFACT>
  <INVOICE>
    <CUSTOMER>Jimmy Olsen</CUSTOMER>
    <ITEM>CameraLenses</ITEM>
    <QUANTITY>3</QUANTITY>
    <PRICE>300</PRICE>
    <TOTAL>900</TOTAL>
  </INVOICE>
</EDIFACT>
```

Och en betalning till Peter Parker för bilder på Spindelmannen:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<EDIFACT>
  <PAYMENT>
    <PAYEE>Peter Parker</PAYEE>
    <PAYER>Daily Bugle</PAYER>
    <DESCRIPTION>Photos on Spindelmannen</DESCRIPTION>
    <AMOUNT>2000</AMOUNT>
    <CURRENCY>USD</CURRENCY>
    <DATE>2023-08-10</DATE>
  </PAYMENT>
</EDIFACT>
```

| Tag | Beskrivning |
|-----|-------------|
| `AMOUNT` | Beloppet som ska betalas |
| `CURRENCY` | Valutan |
| `CUSTOMER` | Namnet på kunden |
| `DATE` | Datum för betalningen |
| `DESCRIPTION` | Beskrivning av betalningen |
| `ITEM` | Namnet på produkten |
| `PAYEE` | Den som ska få pengarna |
| `PAYER` | Den som betalar |
| `PRICE` | Priset per produkt |
| `QUANTITY` | Antal produkter |
| `TOTAL` | Totala kostnaden |

## Modellen

Fakturans total behöver vi inte lagra, den räknas ut. Datumet är ett `DateOnly`, eftersom klockslag inte hör hemma på en betalning.

```csharp
public sealed record Invoice(string Customer, string Item, int Quantity, decimal Price)
{
    public decimal Total => Quantity * Price;
}

public sealed record Payment(string Payee, string Payer, string Description,
    decimal Amount, string Currency, DateOnly Date);
```

## Skriva XML

`XDocument` bygger trädet i kod. Indragen kod som speglar XML:en är lätt att läsa.

```csharp
using System.Globalization;
using System.Xml.Linq;

public static class EdifactXml
{
    public static XDocument ToXml(Invoice i) => new(
        new XDeclaration("1.0", "UTF-8", null),
        new XElement("EDIFACT",
            new XElement("INVOICE",
                new XElement("CUSTOMER", i.Customer),
                new XElement("ITEM", i.Item),
                new XElement("QUANTITY", i.Quantity),
                new XElement("PRICE", i.Price),
                new XElement("TOTAL", i.Total))));

    public static XDocument ToXml(Payment p) => new(
        new XDeclaration("1.0", "UTF-8", null),
        new XElement("EDIFACT",
            new XElement("PAYMENT",
                new XElement("PAYEE", p.Payee),
                new XElement("PAYER", p.Payer),
                new XElement("DESCRIPTION", p.Description),
                new XElement("AMOUNT", p.Amount),
                new XElement("CURRENCY", p.Currency),
                new XElement("DATE", p.Date.ToString("yyyy-MM-dd")))));
    // ... läsmetoderna kommer nedan
}
```

## Läsa XML

Ett fält som saknas ska ge ett fel som säger vilket fält det var, inte en `NullReferenceException` långt senare.

```csharp
public static Invoice InvoiceFrom(XDocument doc)
{
    var e = doc.Root?.Element("INVOICE")
            ?? throw new FormatException("Hittar ingen INVOICE");
    string Text(string name) => e.Element(name)?.Value
            ?? throw new FormatException($"Fältet {name} saknas");

    return new Invoice(
        Text("CUSTOMER"), Text("ITEM"),
        int.Parse(Text("QUANTITY"), CultureInfo.InvariantCulture),
        decimal.Parse(Text("PRICE"), CultureInfo.InvariantCulture));
}

public static Payment PaymentFrom(XDocument doc)
{
    var e = doc.Root?.Element("PAYMENT")
            ?? throw new FormatException("Hittar ingen PAYMENT");
    return new Payment(
        (string)e.Element("PAYEE")!, (string)e.Element("PAYER")!,
        (string)e.Element("DESCRIPTION")!, (decimal)e.Element("AMOUNT")!,
        (string)e.Element("CURRENCY")!,
        DateOnly.ParseExact((string)e.Element("DATE")!, "yyyy-MM-dd"));
}
```

Notera att `XElement` kan konverteras direkt med en cast: `(decimal)e.Element("AMOUNT")!`. Det är kortare än `decimal.Parse`, och använder invariant kultur automatiskt.

## Prova

```csharp
var invoices = new[]
{
    new Invoice("Batman", "Batmobil", 1, 1_000_000m),
    new Invoice("Lex Luthor", "Green Kryptonit", 1, 5_000m),
    new Invoice("Jimmy Olsen", "CameraLenses", 3, 300m),
};

foreach (var invoice in invoices)
{
    var path = $"faktura-{invoice.Customer.Replace(' ', '-').ToLower()}.xml";
    EdifactXml.ToXml(invoice).Save(path);
    var back = EdifactXml.InvoiceFrom(XDocument.Load(path));
    Console.WriteLine($"{path}: total={back.Total} lika={invoice == back}");
}
```

Utskrift:

```plaintext
faktura-batman.xml: total=1000000 lika=True
faktura-lex-luthor.xml: total=5000 lika=True
faktura-jimmy-olsen.xml: total=900 lika=True
```

Och med LINQ kan vi summera många fakturor som ligger i samma fil:

```csharp
var all = new XDocument(new XElement("EDIFACT",
    invoices.Select(i => EdifactXml.ToXml(i).Root!.Element("INVOICE"))));

var sum = all.Root!.Elements("INVOICE")
    .Sum(e => (decimal)e.Element("TOTAL")!);
Console.WriteLine($"Summa alla fakturor: {sum}");   // 1005900
```

En faktura utan `ITEM` ger `Fel: Fältet ITEM saknas`.

## Bibliotek

För riktiga Edifact-filer, med rubriksegment och alla regler, finns färdiga NuGet-bibliotek. Här tolkar vi bara vår egen förenklade XML, och det räcker gott för att se principen. Verifiera bibliotek själv mot dokumentationen innan du väljer ett.

## Slutsats

Att kombinera Edifact och XML ger meddelanden som går att läsa. Ser koden lång ut? Ta en klass i taget, det är samma sak som upprepas med olika namn. Byt gärna Batmobilen mot något du själv hade skickat faktura på.

## Obligatorisk dad joke

Varför gillade programmeraren XML så mycket? För att han kunde märka upp allt han ville!
