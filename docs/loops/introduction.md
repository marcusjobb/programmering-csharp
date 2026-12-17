---
title: Introduktion till loopar
description: "En loop upprepar ett kodblock. Här ser du de fyra looptyperna i C# och när du väljer vilken."
parent: Loopar
nav_order: 10
---
# Introduktion till loopar

Skriv "Jag ska inte kopiera kod" hundra gånger. Skojar bara, det är ju precis det vi har loopar till.

## När du läst detta ska du kunna

- Förklara vad en loop är och varför den finns
- Namnge de fyra looptyperna i C# och se skillnaden mellan dem
- Förstå begreppen villkor, iteration och slutvillkor

## TL;DR

En loop kör ett kodblock om och om igen tills ett villkor säger stopp. C# har `for`, `while`, `do-while` och `foreach`. Alla fyra gör samma grundjobb, men passar olika situationer.

## Vad är en loop?

En loop upprepar ett block av kod så länge ett villkor är uppfyllt. Du slipper skriva samma rad hundra gånger, och du slipper ändra på hundra ställen när något ska bytas. Loopen är den som bestämmer *hur många gånger*, och ger dig kontroll över det.

Varje gång blocket körs kallas en **iteration**. Efter varje iteration frågar loopen: ska vi köra en gång till? Svaret är ett **villkor**, alltså en `bool`, och när det blir falskt är loopen klar.

```mermaid
flowchart TD
    A[Start] --> B{Villkor sant?}
    B -->|Ja| C[Kör blocket]
    C --> B
    B -->|Nej| D[Fortsätt efter loopen]
```

## De fyra looptyperna

| Loop | Körs | Passar när |
|---|---|---|
| [`for`](for.md) | ett bestämt antal varv | du vet hur många varv det blir |
| [`while`](while.md) | så länge villkoret är sant | antalet varv är okänt, och kan bli noll |
| [`do-while`](do-while.md) | minst en gång, sedan så länge villkoret är sant | du måste göra något en gång innan du kan kolla |
| [`foreach`](foreach.md) | en gång per element i en samling | du ska gå igenom en lista eller array |

## Exempel: samma sak på fyra sätt

Vi skriver ut talen 1 till 5 med alla fyra loopar:

```csharp
int[] list = { 1, 2, 3, 4, 5 };

for (int i = 0; i < list.Length; i++)
{
    Console.WriteLine(list[i]);
}

foreach (int number in list) Console.Write(number + " ");
Console.WriteLine();

int j = 0;
while (j < list.Length) { Console.Write(list[j] + " "); j++; }
Console.WriteLine();

int k = 0;
do { Console.Write(list[k] + " "); k++; } while (k < list.Length);
Console.WriteLine();
```

```text
1
2
3
4
5
1 2 3 4 5 
1 2 3 4 5 
1 2 3 4 5 
```

Första loopen skrev ett tal per rad, och de tre andra la alla talen på en rad. `foreach` är kortast, eftersom den inte behöver någon räknare, men det är bara `for` och `while` som låter dig välja *hur* du går igenom. För en lista räcker `foreach` i nio fall av tio.

## Fördelar och fallgropar

- **Mindre kod.** En loop ersätter hundra rader.
- **Lättare att ändra.** Ett tal på ett ställe i stället för hundra.
- **Risk för oändliga loopar.** Om villkoret aldrig blir falskt, stannar loopen aldrig. Se [Evig loop](eternal-loop.md).
- **Off-by-one.** `<` eller `<=`? Det är den vanligaste buggen i loopar.

## Termer

| Term | Förklaring |
|---|---|
| Loop | Kod som upprepas så länge ett villkor är uppfyllt. |
| Iteration | Ett varv i loopen. |
| Villkor | Ett uttryck som blir sant eller falskt och avgör om loopen fortsätter. |
| Räknare | En variabel som håller reda på vilket varv vi är på, ofta `i`. |
| Slutvillkor | Det som gör att loopen till sist stannar. |
| Oändlig loop | En loop vars villkor aldrig blir falskt. |

## Slutsats

Vad har vi lärt oss? Slipp skriva samma rad hundra gånger, men se till att loopen har en utgång.

## Obligatorisk dad joke

Varför var looparna så bra på att gå på fest? För att de alltid kunde "loop-a" runt dansgolvet! 😄
