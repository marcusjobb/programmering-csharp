---
title: Refaktorering
description: "Refaktorering är att ändra hur koden ser ut utan att ändra vad den gör. Rename, Extract Method, konstanter, vakter och flagg-argument, med utskriften som kontroll."
parent: Ren kod
nav_order: 40
---

# Refaktorering

Refaktorering är att ändra hur koden ser ut utan att ändra vad den gör. Det är den viktigaste regeln på hela sidan. Efter varje steg ska programmet bete sig exakt som innan.

## Verkstaden Hjulet

Verkstaden Hjulet på Hisingen har ett bokningssystem som växt fram under åtta år. Nils, som är mekaniker och skriver snabb kod, räknar ut vad en servicetid kostar i en enda metod. Elin är nyanställd utvecklare och ska få ordning på den. Det här är metoden:

```csharp
namespace Refactor;

public static class Step0Original
{
    public static decimal CalculateEverything(decimal x, decimal p, bool v)
    {
        decimal t = x * 650;
        t = t + p;
        if (v) t = t * 0.9m;
        t = t * 1.25m;
        Console.WriteLine("Att betala: " + t);
        return t;
    }
}
```

Arbetstid kostar 650 kr per timme, delar läggs till, stamkunder får 10 procent och momsen är 25 procent. Det vet Nils. Ingen annan vet.

## När du läst detta ska du kunna

- Förklara skillnaden mellan refaktorering och ändrat beteende
- Använda Rename, konstanter och Extract Method i små steg
- Ersätta djup nästling med vakter och boolean-argument med två metoder
- Kontrollera att beteendet är oförändrat

## Regeln

Om beteendet ändras har du inte refaktorerat. Du har ändrat programmet, och det är ett annat sorts arbete. Därför gör du bara **ett** av två saker åt gången: refaktorerar (beteendet ska vara detsamma) eller ändrar beteende (en bugg eller en ny funktion). Blanda dem inte.

Det är också därför du behöver ett säkerhetsnät. Refaktorering utan tester är som att jonglera med motorsågar: det går, men det rekommenderas inte. Arbetsflödet:

1. Kontrollera att det finns tester eller en annan kontroll, och att de är gröna.
2. Gör **en** liten ändring.
3. Kör kontrollen igen. Fortfarande grön?
4. Upprepa från steg 2. Blir något rött: ångra det steget och gör det mindre.

Har du inga tester än är den billigaste kontrollen att köra före- och efterversionen mot samma indata och jämföra. Det gör vi längst ner på sidan. Hur du skriver riktiga tester står i [TDD](../testing/tdd.md).

## Steg 1: Rename

Byt namn innan du gör något annat. Det är ofarligt och ger mest. Använd editorns Rename-funktion (F2 i Visual Studio, Rider och VS Code), så uppdateras alla ställen där namnet används.

```csharp
public static decimal CalculateEverything(decimal hours, decimal partsCost, bool isRegularCustomer)
{
    decimal total = hours * 650;
    total = total + partsCost;
    if (isRegularCustomer) total = total * 0.9m;
    total = total * 1.25m;
    Console.WriteLine("Att betala: " + total);
    return total;
}
```

`x`, `p`, `v` och `t` har blivit `hours`, `partsCost`, `isRegularCustomer` och `total`. Mer om namn i [Namngivning och läsbarhet](naming-and-readability.md).

## Steg 2: Magiska tal blir konstanter

```csharp
private const decimal HourlyRate = 650m;
private const decimal RegularCustomerFactor = 0.9m;
private const decimal VatFactor = 1.25m;

public static decimal CalculateEverything(decimal hours, decimal partsCost, bool isRegularCustomer)
{
    decimal total = hours * HourlyRate;
    total = total + partsCost;
    if (isRegularCustomer) total = total * RegularCustomerFactor;
    total = total * VatFactor;
    Console.WriteLine("Att betala: " + total);
    return total;
}
```

Nu står timpriset på ett ställe. Ändras det till 700 kr rör du en rad.

## Steg 3: Extract Method

Extract Method betyder att du flyttar en del av en metod till en egen metod med ett namn som säger vad den gör. Så här gör du:

1. Markera en del av metoden som gör en tydlig sak.
2. Flytta den till en ny metod.
3. Ge metoden ett namn som beskriver *vad* den gör, inte *hur*.
4. Anropa den nya metoden där koden satt.
5. Kontrollera beteendet.

I Visual Studio och Rider finns det som kommandot *Extract Method* i snabbmenyn. Resultatet blir:

```csharp
private const decimal HourlyRate = 650m;
private const decimal RegularCustomerFactor = 0.9m;
private const decimal VatFactor = 1.25m;

public static decimal CalculateEverything(decimal hours, decimal partsCost, bool isRegularCustomer)
{
    decimal total = CalculatePriceExcludingVat(hours, partsCost, isRegularCustomer);
    total = AddVat(total);
    PrintTotal(total);
    return total;
}

private static decimal CalculatePriceExcludingVat(decimal hours, decimal partsCost, bool isRegularCustomer)
{
    decimal total = hours * HourlyRate + partsCost;
    return isRegularCustomer ? total * RegularCustomerFactor : total;
}

private static decimal AddVat(decimal amount) => amount * VatFactor;

private static void PrintTotal(decimal total) => Console.WriteLine("Att betala: " + total);
```

Huvudmetoden läser nu som en innehållsförteckning: räkna ut priset, lägg på moms, skriv ut. Nils tittar över axeln och säger: "Det var det jag menade."

Mer om rätt storlek: en metod ska göra en sak, och kan du beskriva den bara med ordet "och" är den för stor. Och en metod ska bara ligga på en abstraktionsnivå: antingen berättar den vad som händer på hög nivå, eller gör detaljerna, inte båda.

## Fler tekniker

### Vakter i stället för djup nästling

Djup nästling gömmer regeln. Här ligger `return 0.1m` tre nivåer in:

```csharp
namespace Refactor;

public record Customer(bool IsPremium);
```

```csharp
namespace Refactor;

public record Order(Customer? Customer);
```

```csharp
namespace Refactor;

public static class Discounts
{
    // Före: själva regeln ligger tre nivåer in
    public static decimal GetDiscountNested(Order? order)
    {
        if (order != null)
        {
            if (order.Customer != null)
            {
                if (order.Customer.IsPremium)
                {
                    return 0.1m;
                }
            }
        }
        return 0;
    }

    // Efter: vakter först, regeln sist
    public static decimal GetDiscount(Order? order)
    {
        if (order?.Customer is null) return 0;
        if (!order.Customer.IsPremium) return 0;

        return 0.1m;
    }
}
```

En *vakt* (guard clause) hanterar fel- och gränsfall direkt och lämnar metoden tidigt. Den lyckliga vägen hamnar längst ner utan indragning. Vi körde båda versionerna med `null`, en kund utan premium och en premiumkund, och de gav samma svar i alla tre fallen.

### Boolean-argument blir två metoder

```csharp
namespace Refactor;

public static class Mailer
{
    // Före: vad betyder true?
    public static void SendEmail(string to, bool express)
    {
        if (express)
            Console.WriteLine($"Till {to}: Din beställning är på väg, express!");
        else
            Console.WriteLine($"Till {to}: Vi har tagit emot din beställning.");
    }

    // Efter: anropet berättar vad som händer
    public static void SendExpressConfirmation(string to) =>
        Console.WriteLine($"Till {to}: Din beställning är på väg, express!");

    public static void SendStandardConfirmation(string to) =>
        Console.WriteLine($"Till {to}: Vi har tagit emot din beställning.");
}
```

`SendEmail("a@x.se", true)` kräver att du hoppar till metoden för att förstå vad `true` betyder. Ett boolean-argument betyder ofta att metoden gör två saker.

### Command och query hålls isär

En metod ska antingen ändra något (*command*, returnerar oftast `void`) eller svara på något (*query*, ändrar inget). En metod som heter `GetAndSaveTotal` och gör båda är oförutsägbar och svår att testa. Dela den i `SaveOrder` och `CalculateTotal`, så kan du anropa `CalculateTotal` hur många gånger du vill utan biverkningar.

## Kontrollen: före mot efter

Så här gör Elin för att bevisa att inget ändrats. Hjälpmetoden kör en version och fångar både det som returneras och det som skrivs ut. Sedan jämförs före och efter för ett antal indata:

```csharp
namespace Refactor;

public static class Compare
{
    // Kör en metod och fånga både returvärdet och det som skrevs ut
    public static (decimal Result, string Output) Run(Func<decimal, decimal, bool, decimal> method, decimal hours, decimal parts, bool regular)
    {
        var original = Console.Out;
        var writer = new StringWriter();
        Console.SetOut(writer);
        try
        {
            decimal result = method(hours, parts, regular);
            return (result, writer.ToString());
        }
        finally
        {
            Console.SetOut(original);
        }
    }

    public static bool SameBehavior(Func<decimal, decimal, bool, decimal> before, Func<decimal, decimal, bool, decimal> after)
    {
        decimal[] hoursToTry = [0m, 0.5m, 1m, 2.5m];
        decimal[] partsToTry = [0m, 199.90m, 1000m];

        foreach (var hours in hoursToTry)
        foreach (var parts in partsToTry)
        foreach (var regular in new[] { false, true })
        {
            if (Run(before, hours, parts, regular) != Run(after, hours, parts, regular))
                return false;
        }
        return true;
    }
}
```

Varje steg ligger i en egen statisk klass (`Step0Original`, `Step1Renamed`, `Step2Constants`, `Step3Extracted`), så att före- och efterversionen kan köras sida vid sida. Efter varje steg körs:

```csharp
Console.WriteLine(Compare.SameBehavior(Step0Original.CalculateEverything, Step1Renamed.CalculateEverything));
```

Vi körde jämförelsen för alla tre stegen (`Step1Renamed`, `Step2Constants`, `Step3Extracted`) och fick `True` varje gång. Som negativ kontroll körde vi en version med omvänd stamkundsflagga, `!isRegularCustomer`, och fick `False`. Då vet vi att jämförelsen faktiskt upptäcker en ändring.

Det här är ett nödbehelv. Det täcker bara de indata du provar, och det jämför ingenting om du inte tänkt på ett gränsfall. Riktiga tester är bättre. Men det är mycket bättre än att tro.

## Vanliga misstag

- **Fixa en bugg och refaktorera samtidigt.** Du vet inte längre vad som ändrade beteendet.
- **Byta namn på allt på en gång.** Ett namn i taget, och kontrollera.
- **Lägga till funktionalitet "på vägen".** Det är omskrivning, inte refaktorering.
- **Refaktorera utan någon kontroll alls.** Skriv minst ett test, eller jämförelsen ovan, innan du börjar.
- **Städa mer än du behöver.** Se [Vad dålig kod kostar](what-bad-code-costs.md) för hur du prioriterar.

## Övningar

1. Ta `Boka` från [Vad dålig kod kostar](what-bad-code-costs.md). Gör bara Rename. Jämför före och efter.
2. Bryt ut prisberäkningen i en egen metod som inte skriver till konsolen eller sparar något.
3. Skriv jämförelsen ovan för din egen metod, och bevisa att den upptäcker en medvetet införd ändring.

## Nästa steg

[Granska det AI skriver](reviewing-ai-code.md) använder samma blick: kompilerar och ser rimlig ut räcker inte.
