---
title: "SRP — vem ringer?"
description: "Single Responsibility Principle handlar inte om att en klass ska göra en sak. Frågan är vem som ringer när koden måste ändras."
parent: SOLID
nav_order: 10
---

# SRP — vem ringer?

## När du läst detta ska du kunna

- Förklara varför "en klass ska göra en sak" är en dålig definition av SRP
- Hitta de aktörer som har skäl att ändra en metod
- Dela upp en klass efter aktör, och avgöra när uppdelningen går för långt

## Tomtens verkstad

Det är december och tomtens verkstad är på gränsen till sammanbrott. Beställningarna rasar in, nissarna skriver etiketter för hand och släden är redan överlastad. Tomten har satt dig på uppgiften: *"Gör ordersystemet rent innan julafton."* Så här ser det ut när det kommer till dig:

**`GiftOrderProcessor.cs`**

```csharp
public class GiftOrderProcessor
{
    public static List<string> Orders = new();

    public void Process(string child, string gift, double weightKg)
    {
        // Släd-chefen: får släden plats?
        if (weightKg > 20)
        {
            throw new InvalidOperationException("För tungt för släden");
        }

        // Tomtemor: bokföring
        Orders.Add($"{child}: {gift} ({weightKg} kg)");

        // Nissarna: etiketten
        Console.WriteLine($"*** TILL {child.ToUpper()} ***");
        Console.WriteLine($"Innehåll: {gift}");
    }
}
```

Metoden fungerar. Men den har tre skäl att ändras, och alla tre har ett ansikte.

## "En sak" är fel fråga

Den vanligaste förklaringen av SRP är "en klass ska göra en sak". Den är nästan oanvändbar. Att packa ett paket är en sak. Att skriva en etikett är en sak. Att räkna kilon är också en sak.

Robert C. Martin har själv skärpt formuleringen. I *Clean Architecture* (2017) står det: *"A module should be responsible to one, and only one, actor."* En **aktör** är en person eller grupp som kan be om en ändring. Fråga därför inte vad klassen gör. Fråga **vem som ringer när den måste ändras.**

| Del av metoden | Aktör | Typisk ändring |
|---|---|---|
| Viktgränsen | Släd-chefen | "Nya släden tål 25 kg" |
| `Orders.Add` | Tomtemor (registret) | "Vi ska spara i en databas" |
| `Console.WriteLine` | Nissarna (paketeringen) | "Etiketten ska ha en gran på" |

Tre aktörer i en metod. När nissarna vill ha en gran på etiketten måste någon öppna samma metod som bestämmer vad släden tål. Så lyckas man en fredag eftermiddag ändra viktgränsen när man egentligen skulle ändra en etikett.

Det finns också ett praktiskt problem: hur testar du viktgränsen? Du kan inte köra `Process` utan att skriva till konsolen och till en statisk lista som alla tester delar.

## Uppdelningen

Varje aktör får en egen typ, och en fjärde samordnar. Först det som är data:

**`GiftType.cs`**

```csharp
public enum GiftType { Doll, Train, Book, Rocket }
```

**`Gift.cs`**

```csharp
public sealed record Gift(string Child, GiftType Type, decimal WeightKg);
```

Släd-chefens regel får en egen klass:

**`SleighRules.cs`**

```csharp
public sealed class SleighRules
{
    public const decimal MaxGiftWeightKg = 20m;

    public void EnsureFits(Gift gift)
    {
        if (gift.WeightKg > MaxGiftWeightKg)
        {
            throw new InvalidOperationException($"{gift.Type} väger för mycket för släden.");
        }
    }
}
```

Registret och etiketten blir interfaces, eftersom det är dem Tomtemor och nissarna vill byta ut:

**`IOrderRegister.cs`**

```csharp
public interface IOrderRegister
{
    void Add(Gift gift);
}
```

**`ILabelPrinter.cs`**

```csharp
public interface ILabelPrinter
{
    void Print(Gift gift);
}
```

Och till sist flödet, som bara samordnar:

**`GiftOrderService.cs`**

```csharp
public sealed class GiftOrderService(SleighRules sleighRules, IOrderRegister register, ILabelPrinter printer)
{
    public void Process(Gift gift)
    {
        sleighRules.EnsureFits(gift);
        register.Add(gift);
        printer.Print(gift);
    }
}
```

`GiftOrderService` har också en aktör: den som äger *ordningen*. Det ändras bara om själva flödet ändras, till exempel "skicka även ett meddelande till Tomtemor".

## Vinsten: nu går det att testa

Två små klasser i testprojektet samlar det de får i en lista:

**`FakeRegister.cs`**

```csharp
public sealed class FakeRegister : IOrderRegister
{
    public List<Gift> Added { get; } = [];

    public void Add(Gift gift) => Added.Add(gift);
}
```

**`FakePrinter.cs`**

```csharp
public sealed class FakePrinter : ILabelPrinter
{
    public List<Gift> Printed { get; } = [];

    public void Print(Gift gift) => Printed.Add(gift);
}
```

Nu kan viktgränsen provas utan konsol och utan en delad lista:

```csharp
[Fact]
public void Process_TooHeavyGift_IsNeitherRegisteredNorLabelled()
{
    var register = new FakeRegister();
    var printer = new FakePrinter();
    var service = new GiftOrderService(new SleighRules(), register, printer);

    Assert.Throws<InvalidOperationException>(() =>
        service.Process(new Gift("Kalle", GiftType.Train, 25m)));

    Assert.Empty(register.Added);
    Assert.Empty(printer.Printed);
}
```

Att `GiftOrderService` får sina beroenden utifrån är nästa princip, [dependency inversion](isp-dip.md#dip-bero-på-abstraktioner).

## SRP kan överdrivas

Den som delar upp allt får klasser med tre rader och ett flöde som bara går att följa med en debugger: `WeightChecker`, `LabelTextBuilder`, `OrderRegisterAdder`. Tumregel: dela när **två olika aktörer** har skäl att ändra samma kod, inte innan. En klass med tre metoder för *samma* aktör är oftast bra som den är.

Klassen som aldrig slutar växa har ett namn, God Object. Se [Antipatterns](../anti-patterns.md#god-object-god-class).

## Prova själv

Ta en klass du känner igen, från jobbet eller ett eget projekt. Lista dess publika metoder, och skriv för varje metod vem som skulle ringa om den måste ändras. Hittar du fler än en aktör finns det en uppdelning att fundera på.

Tomten kommer med fyra önskemål. Vilken klass ändrar du för vart och ett?

1. Släden tål 25 kg.
2. Beställningarna ska sparas i en fil i stället för i minnet.
3. Etiketten ska skrivas på engelska för barn utomlands.
4. Du ska logga varje order till Tomtemor *också* vid fel.

<details>
<summary>Lösningsförslag</summary>

1. `SleighRules`. Ändra konstanten. Ingen annan klass berörs.
2. Ny klass som implementerar `IOrderRegister`. `GiftOrderService` ändras inte.
3. En ny `ILabelPrinter`, till exempel `EnglishLabelPrinter`. Vilken som används bestäms där `GiftOrderService` skapas.
4. `GiftOrderService`. Det är flödet som ändras, och flödet är dess ansvar. Att ingen av de andra tre klasserna rörs är ett bra tecken.

Har du löst det annorlunda och kan motivera det, så har du inte gjort fel.

</details>

## TL;DR

SRP säger inte "en klass, en sak". Den säger: en modul ska svara inför en aktör, alltså en person eller grupp som kan be om en ändring. Hittar du tre aktörer i en metod, dela efter aktör. Dela inte längre än så.
