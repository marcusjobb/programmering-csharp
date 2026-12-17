---
title: While
description: "while upprepar ett block så länge ett villkor är sant, och kontrollerar villkoret innan varje varv. Perfekt när du inte vet hur många varv det blir."
parent: Loopar
nav_order: 30
---
# While

Hur många gånger kan du halvera en pizza innan den är för liten att äta? Du vet inte på förhand, och det är precis då `while` är rätt verktyg.

## När du läst detta ska du kunna

- Förklara hur `while` fungerar, och att villkoret kontrolleras *före* varje varv
- Skriva en `while`-loop som uppdaterar sitt villkor
- Använda `while` för att validera användarens inmatning
- Se skillnaden mot `for` och `do-while`

## TL;DR

```csharp
while (villkor)
{
    // körs så länge villkoret är sant
}
```

Är villkoret falskt från början körs blocket aldrig. Något i blocket måste ändra villkoret, annars sitter du där till jul.

## Vad är en while-loop?

En `while`-loop är den enklaste loopen. Innan varje varv utvärderas villkoret. Är det sant körs blocket, och sedan kontrolleras villkoret igen. När det blir falskt avslutas loopen, och programmet går vidare med nästa rad efter blocket.

## Exempel: räkna från 0 till 4

```csharp
int count = 0;
while (count < 5)
{
    Console.WriteLine($"Count: {count}");
    count++;
}
```

```text
Count: 0
Count: 1
Count: 2
Count: 3
Count: 4
```

Räknaren startar på 0. För varje varv skriver vi ut den och ökar den med 1 (`count++`). När den når 5 är `count < 5` falskt, och loopen stannar. Observera att 5 aldrig skrivs ut.

Skillnaden mot [`for`](for.md): där ligger start, villkor och steg på samma rad. Med `while` ligger de på tre ställen, vilket gör `while` bättre när det inte är en räknare som styr.

## När du inte vet hur många varv det blir

Vi halverar en portion på 1000 tills den är mindre än 1 och räknar varven. Hur många det blir vet vi inte i förväg:

```csharp
int portion = 1000;
int halvings = 0;
while (portion >= 1)
{
    portion /= 2;
    halvings++;
}
Console.WriteLine($"Det gick att halvera {halvings} gånger");
```

```text
Det gick att halvera 10 gånger
```

(Heltalsdivision, så 1 / 2 blir 0 och loopen stannar. Läs om det under [Heltal](../variables/integers.md).)

## Validera inmatning

Det klassiska användningsområdet: fråga tills användaren svarar något vettigt.

```csharp
Console.Write("Hur många Jedi finns det? ");
string? input = Console.ReadLine();
int jedi;
while (!int.TryParse(input, out jedi) || jedi < 0)
{
    Console.Write("Det var inget heltal, försök igen: ");
    input = Console.ReadLine();
}
Console.WriteLine($"Då så, {jedi} Jedi.");
```

Skriver användaren `abc`, sedan `-3` och till slut `7`, ser det ut så här:

```text
Hur många Jedi finns det? Det var inget heltal, försök igen: Det var inget heltal, försök igen: Då så, 7 Jedi.
```

(Svaren användaren skriver syns inte här, eftersom de skrivs i terminalen, och därför står frågorna på samma rad.) Lägg märke till att vi läser in värdet *före* loopen och *igen* inuti den. Behöver du fråga minst en gång är [`do-while`](do-while.md) ofta enklare, för då slipper du skriva frågan på två ställen.

## Körs aldrig alls

Är villkoret falskt redan från början, hoppas blocket över helt:

```csharp
int never = 10;
while (never < 5)
{
    Console.WriteLine("Det här skrivs aldrig ut");
}
Console.WriteLine("Loopen hoppades över helt");
```

```text
Loopen hoppades över helt
```

Det är skillnaden mot `do-while`, som alltid kör blocket minst en gång.

## Fördelar och fallgropar

- **Enkel och flexibel.** Villkoret kan vara vad som helst som blir en `bool`.
- **Passar okänt antal varv.** Inmatning, simulering, tills något händer.
- **Risk för oändlig loop.** Glömmer du att uppdatera det som villkoret tittar på stannar loopen aldrig, se [Evig loop](eternal-loop.md).
- **Fel riktning.** `count--` när du menade `count++` ger samma resultat.

Vill du hoppa ur loopen tidigare, eller hoppa över ett varv, finns [Break och Continue](break-continue.md).

## Termer

| Term | Förklaring |
|---|---|
| `while` | Loop som kontrollerar villkoret före varje varv. |
| Villkor | Ett uttryck som blir sant eller falskt. |
| Iteration | Ett varv i loopen. |
| `TryParse` | Metod som försöker göra om text till tal utan att krascha. |

## Summan av kardemumman

Inte så farligt, va? Glöm inte att något inuti loopen måste ändra villkoret, annars sitter du där till jul.

## Obligatorisk dad joke

Varför fastnade programmeraren i duschen? Det stod `while (hair.IsDirty) { shampoo.Apply(); }` på flaskan, och ingen sa något om att skölja.
