---
title: string.Format
description: "string.Format sätter ihop text med platshållare {0}, {1} och formatkoder, så att du slipper rörig sammanslagning med +."
parent: Variabler
nav_order: 210
---
# string.Format

Att slå ihop text och variabler med `+` blir snabbt rörigt. Med `string.Format` (och dess yngre syskon, strängar med `$`) skriver du mallen för sig och fyller i värdena efteråt.

Tänk dig mardrömmen att skriva ut fem personer med namn och ålder:

```csharp
string name = "Anakin";
int age1 = 9;
string name2 = "Padmé";
int age2 = 14;
Console.WriteLine("Namn: " + name + ", Ålder: " + age1);
Console.WriteLine("Namn: " + name2 + ", Ålder: " + age2);
```

Det funkar, men ser rörigt ut. Med `string.Format` blir det snyggare:

```csharp
Console.WriteLine(string.Format("Namn: {0}, Ålder: {1}", name, age1));
Console.WriteLine(string.Format("Namn: {0}, Ålder: {1}", name2, age2));
```

## När du läst detta ska du kunna

- Använda `string.Format` med platshållare `{0}`, `{1}`
- Lägga till formatkoder, bredd och justering i en platshållare
- Välja mellan `string.Format` och stränginterpolation (`$"..."`)
- Skriva ut `{` och `}` och styra språkinställningen

## TL;DR

`string.Format("Hej {0}", name)` byter ut `{0}` mot första värdet efter mallen, `{1}` mot nästa, och så vidare. Efter indexet kan du lägga `:` och en formatkod, till exempel `{0:N2}`. I vardagen använder du oftast interpolation, `$"Hej {name}"`, som gör samma sak.

## Platshållare och index

```csharp
string who = "Alice"; // Who the f*ck is Alice?
string formattedString = string.Format("Hej, mitt namn är {0}.", who);
Console.WriteLine(formattedString);

string luka = "Luka"; // Detta är en hänvisning till en sång av Suzanne Vega :)
string floor = "second";
string song = string.Format("My name is {0}, I live on the {1} floor", luka, floor);
Console.WriteLine(song);
```

```text
Hej, mitt namn är Alice.
My name is Luka, I live on the second floor
```

Siffran i klammern är **index** i listan av värden efter mallen, och börjar på noll. Ordningen på värdena måste stämma med indexen, annars hälsar programmet på Stockholm och bor i Marcus. Skriver du ett index som saknas får du ett `FormatException` (se längst ned).

Med interpolation hoppar du över indexen och skriver variabeln direkt:

```csharp
Console.WriteLine($"Namn: {name}, Ålder: {age1}");
```

Interpolation är ofta det enklaste. `string.Format` behövs främst när mallen är en vanlig sträng som du får från någon annanstans, se [Meddelandemallar](message-format.md).

## Formatkoder

Efter indexet lägger du ett kolon och en formatkod. Du använder samma platshållare oavsett typ, och koden talar bara om *hur* värdet ska visas:

```csharp
int age = 30;
double height = 1.75;
char grade = 'A';
bool isStudent = true;

string formattedInfo = string.Format("Ålder: {0}, Längd: {1:F2} m, Betyg: {2}, Student: {3}",
                                     age, height, grade, isStudent);
Console.WriteLine(formattedInfo);
```

```text
Ålder: 30, Längd: 1,75 m, Betyg: A, Student: True
```

`F2` betyder fast antal decimaler, här två. En `bool` skrivs ut som `True` eller `False`.

## Exempel: belopp och språk

```csharp
double amount = 1000.50;
Console.WriteLine(string.Format("Belopp: {0:N2} kr", amount));
Console.WriteLine(string.Format("Belopp: {0:C}", amount));
```

```text
Belopp: 1 000,50 kr
Belopp: 1 000,50 kr
```

Mellanrummet i 1 000,50 är ett hårt mellanslag. Utskriften följer datorns språkinställning, så samma kod ger `1,000.50` på en amerikansk dator. Vill du bestämma själv anger du en kultur som första argument:

```csharp
using System.Globalization;

Console.WriteLine(string.Format(new CultureInfo("en-US"), "Amount: {0:C}", amount));
Console.WriteLine(string.Format(CultureInfo.InvariantCulture, "Amount: {0:N2}", amount));
```

```text
Amount: $1,000.50
Amount: 1,000.50
```

`InvariantCulture` ger samma utseende oavsett dator, och är det du vill ha när texten ska läsas av ett program och inte av en människa.

## Bredd, justering och specialtecken

`{index,bredd}` ger en kolumn med fast bredd. Positiv bredd högerjusterar, negativ vänsterjusterar:

```csharp
Console.WriteLine("|{0,10}|{1,-10}|", "höger", "vänster");
Console.WriteLine("|{0,10:N2}|", 3.14159);
```

```text
|     höger|vänster   |
|      3,14|
```

Behöver du skriva en klammer i texten fördubblar du den:

```csharp
Console.WriteLine(string.Format("{{0}} skrivs så, och {0} är värdet", 42));
```

```text
{0} skrivs så, och 42 är värdet
```

## Funktioner

| Vill du ... | Skriv | Exempel | Resultat |
| --- | --- | --- | --- |
| sätta in ett värde | `{0}` | `string.Format("Hej, {0}!", "Alice")` | `Hej, Alice!` |
| upprepa ett värde | `{0} {0}` | `string.Format("{0} {0} {0}", "tjo")` | `tjo tjo tjo` |
| ha två decimaler | `{0:F2}` | `string.Format("{0:F2}", 19.99)` | `19,99` |
| tusentalsavskiljare | `{0:N2}` | `string.Format("{0:N2}", 1234.5)` | `1 234,50` |
| procent (gånger 100) | `{0:P0}` | `string.Format("Rabatt: {0:P0}", 0.25)` | `Rabatt: 25 %` |
| minst fem siffror | `{0:D5}` | `string.Format("{0:D5}", 42)` | `00042` |
| hexadecimalt | `{0:X}` | `string.Format("{0:X}", 255)` | `FF` |
| ett datum | `{0:yyyy-MM-dd}` | `string.Format("{0:yyyy-MM-dd}", new DateTime(2026, 12, 17))` | `2026-12-17` |
| ny rad | `Environment.NewLine` | `string.Format("A.{0}B.", Environment.NewLine)` | `A.` och `B.` på var sin rad |
| ett procenttecken | `%` | `string.Format("Rabatt: {0}%", 25)` | `Rabatt: 25%` |
| en klammer | `{{` eller `}}` | `string.Format("{{0}}")` | `{0}` |

Procenttecknet behöver inget särskilt skydd i C#, till skillnad från i många andra språk.

Ett index som inte har något värde ger fel vid körning, inte vid kompilering:

```csharp
string.Format("{0} och {1}", "bara en");
// FormatException: Index (zero based) must be greater than or equal to zero and less than the size of the argument list.
```

## Slutsats

`string.Format` är grunden under all textformatering i C#, och stränginterpolation är samma sak med finare klädsel. Kan du `{0:N2}` kan du `$"{x:N2}"`.

## Obligatorisk dad joke

Varför älskar C#-utvecklare `string.Format` så mycket? För att de vet att "string" och "format" tillsammans kan skapa fantastiska strängar! 😄
