---
title: For
description: "for är loopen när du vet hur många varv det blir: startvärde, villkor och steg på samma rad. Här lär du dig den, och var de andra looparna bor."
parent: "Loopar"
nav_order: 20
---

# For

Tio rader går bra att skriva. Tusen? Nej tack.

## När du läst detta ska du kunna

- Förklara vad en loop är och varför den behövs
- Skriva en `for`-loop med startvärde, villkor och steg
- Räkna uppåt, nedåt och med större steg
- Välja mellan `for`, `foreach`, `while` och `do-while`

## TL;DR

```csharp
for (int i = 1; i <= 10; i++)
{
    // körs 10 gånger
}
```

Använd `for` när du vet hur många varv det blir. Har du en samling: [`foreach`](foreach.md). Vet du inte antalet i förväg: [`while`](while.md) eller [`do-while`](do-while.md).

## Vad är en loop?

Tänk dig att du ska skriva ut räknetabellen för 3. Du skulle kunna skriva tio separata `Console.WriteLine`-rader. Men vad händer när du behöver 100 rader? Eller 10 000? Att copy-pasta kod är inte programmering — det är ett tecken på att det finns ett bättre sätt.

En loop låter dig köra samma kodblock upprepade gånger, med ett variabelt värde som ändras för varje varv. Det är ett av de kraftfullaste verktygen i programmering, och du kommer använda det i nästan varje program du skriver.

---

## for — för ett exakt antal iterationer

`for` är byggd för situationer när du vet exakt hur många varv du vill köra. Den packar tre saker på en rad: startvärde, villkor och steg.

```csharp
for (int i = 1; i <= 10; i++)
{
    Console.WriteLine("3 × " + i + " = " + (3 * i));
}
```

De tre delarna i parentes:

| Del | Kod | Vad den gör |
|-----|-----|-------------|
| Initiering | `int i = 1` | Skapar och sätter räknarvariabeln |
| Villkor | `i <= 10` | Kontrolleras innan varje varv |
| Steg | `i++` | Körs efter varje varv |

Utskriften blir:

```text
3 × 1 = 3
3 × 2 = 6
3 × 3 = 9
...
3 × 10 = 30
```

`i++` är kortform för `i = i + 1`. Du kan lika gärna skriva `i += 2` om du vill hoppa varannan, eller `i--` om du räknar nedåt.

```csharp
for (int i = 10; i >= 0; i -= 5)
{
    Console.WriteLine(i);   // 10, 5, 0
}
```

<details markdown="block">
<summary>Djupare: variabeln i utanför loopen</summary>

Variabeln `i` skapas inuti `for`-satsen och finns bara där. Den försvinner när loopen är klar. Om du behöver värdet utanför loopen — till exempel för att veta var loopen stannade — måste du deklarera variabeln före `for`:

```csharp
int i;
for (i = 1; i <= 10; i++)
{
    Console.WriteLine(i);
}
Console.WriteLine("Loopen stannade vid: " + i);
```

Det är ovanligt att behöva göra så, men bra att veta.

</details>

---

## foreach — när du har en samling

Har du en array eller lista och vill besöka varje element är `foreach` renare än `for`: inget index att hålla reda på, ingen risk att gå utanför gränserna. Den har en egen sida: [Foreach](foreach.md).

---

## Jämförelsetabell — vilken loop ska du välja?

| Situation | Loop |
|-----------|------|
| Du vet hur många varv i förväg | `for` |
| Du loopar genom en samling | `foreach` |
| Du loopar tills ett villkor uppfylls | `while` |
| Du vill köra blocket minst en gång | `do-while` |

Om du är osäker: börja med `foreach` om du har en samling, annars `for`. `while` är bäst när antalet varv styrs av något som ändras under körning — till exempel användarinput eller en nätverksfråga.

---

**Se även:** [Introduktion till loopar](introduction.md), [While](while.md), [Do While](do-while.md), [Foreach](foreach.md) och [Evig loop](eternal-loop.md), där du också hittar historien om potatisen som aldrig tog slut.
