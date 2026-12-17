---
title: Namngivning och läsbarhet
description: "Namngivning är det billigaste och kraftfullaste verktyget för läsbar kod. Variabler, booleans, metoder, klasser och kommentarer som berättar varför."
parent: Ren kod
nav_order: 30
---

# Namngivning och läsbarhet

Du öppnar en kollegas kod för att fixa en bugg och ser det här:

```csharp
public static decimal Calc(decimal a, bool b, int c)
{
    decimal x = a;
    if (b) x = x - (x * 0.1m);
    if (c > 5) x = x - (x * 0.05m);
    return x;
}
```

Vad gör den? Du vet att den räknar ut något, att `b` påverkar resultatet och att `5` betyder något speciellt. Men vad? Det går inte att säga utan att gräva i resten av systemet. Det här är koden du möter på ditt första jobb, skriven av någon med bråttom som tänkte "jag förstår ju vad det är". Och det stämde, i tre veckor.

Här är samma beräkning med namn:

```csharp
private const decimal RegularCustomerRate = 0.1m;
private const decimal LoyaltyBonusRate = 0.05m;
private const int MinOrdersForLoyaltyBonus = 5;

public static decimal CalculateFinalPrice(decimal basePrice, bool isRegularCustomer, int previousOrderCount)
{
    decimal price = basePrice;
    if (isRegularCustomer) price -= price * RegularCustomerRate;
    if (previousOrderCount > MinOrdersForLoyaltyBonus) price -= price * LoyaltyBonusRate;
    return price;
}
```

Vi körde båda med 1000 kr, stamkund och sex tidigare beställningar. Båda ger 855. Beräkningen är densamma, men nu går den att läsa.

## När du läst detta ska du kunna

- Namnge variabler, booleans, metoder och klasser så att de berättar vad de är
- Känna igen namn som döljer sidoeffekter eller för stora ansvar
- Avgöra när en kommentar behövs och när namnet borde göra jobbet

## Varför namn spelar roll

Kod läses betydligt oftare än den skrivs. Varje gång kostar dåliga namn tid och risk för feltolkning. Mjukvaruteam talar om *kognitiv belastning*: hur mycket hjärnan måste hålla i luften för att förstå koden. Ett bra namn kostar ingenting att skriva och sparar minuter varje gång någon läser det.

## Variabler

Namnge det du lagrar, inte hur det ser ut:

```csharp
string s = "Kalle"; int n = 0; bool f = false; decimal d = 0;
```

Hjärnan måste nu hålla en mappning: "s är kunden, n är antalet, f är... vad var f?" Det är så buggar uppstår, genom missförstånd snarare än syntaxfel.

```csharp
string customerName = s; int itemCount = n; bool isDiscountApplied = f; decimal orderTotal = d;
```

### Booleans ställer en fråga

Namnge en `bool` så att den låter som en ja/nej-fråga:

```csharp
bool active = true;               // Aktivt i vilken mening? Pågående? Aktiverat?
bool isAccountActive = active;    // Svaret på "är kontot aktivt?" är sant eller falskt
```

Bra mönster: `isActive`, `hasPermission`, `canCheckout`, `wasSuccessful`, `hasPaidInvoice`.

### Magiska tal får namn

Ett tal i logiken ska ha ett namn som säger både vad det är och varför det finns, som `MinOrdersForLoyaltyBonus` ovan. Se även [Code smells](code-smells.md#3-magiska-tal).

## Metoder

### Namnet är ett löfte

När du anropar `SubmitOrder(order)` förväntar du dig att ordern skickas in. Om metoden också skickar ett mejl, loggar och uppdaterar lagret har den brutit sitt löfte. Det är oväntade sidoeffekter, och där gömmer sig de svåraste buggarna.

```csharp
public void Process(Order order) { }                         // Löftet är oklart
public decimal Get() => 0m;
public bool Check(string s) => s.Length > 0;

public void SubmitOrder(Order order) { }                     // Löftet är tydligt
public decimal CalculateFinalPrice(decimal basePrice) => basePrice;
public bool IsValidEmail(string email) => email.Contains('@');
```

Börja med ett verb: `Calculate`, `Validate`, `Send`, `Apply`, `Add`, `Remove`. Undvik `Process`, `Handle` och `Manage`, för de lovar ingenting konkret.

### "And" i namnet är en varningssignal

```csharp
public void ValidateAndSaveAndNotify(Order order) { }   // Gör den två saker? Tre?

public bool ValidateOrder(Order order) => true;         // Tre metoder med ett ansvar var
public void SaveOrder(Order order) { }
public void NotifyCustomer(Order order) { }
```

En metod som är svår att namnge gör troligen för mycket. Hur du delar upp den står i [Refaktorering](refactoring.md).

## Klasser

Klassnamnet berättar vad klassen vet och ansvarar för:

```csharp
class OrderManager { }                // Vad "managar" den? Allt?
class Helper { }
class Utils { }

class OrderPriceCalculator { }        // Avgränsat ansvar
class CustomerEmailValidator { }
class ShoppingCart { }
```

Läs namnet högt. "En `ShoppingCart` håller reda på vad kunden har lagt i sin varukorg" är tydligt. "En `OrderManager` hanterar orders" är det inte: skickar, sparar eller validerar den? Diffusa klassnamn leder till diffusa klasser som gör för mycket.

## Kommentarer: berätta varför

Koden visar *vad* den gör. Då behövs ingen kommentar som säger samma sak:

```csharp
// Kontrollera om e-posten innehåller @
return email.Contains("@");
```

Det är brus. En kommentar behövs för *varför*, för det är ett beslut du tog som koden inte kan berätta själv:

```csharp
const decimal VatRate = 0.25m;
decimal basePrice = 100m;

// Momsen läggs till sist, annars påverkar rabatterna fel belopp
decimal finalPrice = basePrice * (1 + VatRate);
```

Regeln: försök först skriva om koden tills den inte behöver en förklaring. Byt namn, bryt ut en metod, inför en konstant. Är det fortfarande oklart: skriv en kommentar om varför.

## Övningar

1. Hitta tre metoder i ett eget projekt vars namn börjar med `Process`, `Handle` eller `Manage`. Byt namn så att namnet lovar något konkret.
2. Hitta en `bool`-variabel som inte låter som en fråga. Byt namn.
3. Läs igenom dina kommentarer. Hur många förklarar *vad*? Försök ta bort dem genom att byta namn.

## Nästa steg

Bra namn är första steget i [Refaktorering](refactoring.md), där du ändrar strukturen utan att ändra beteendet.
