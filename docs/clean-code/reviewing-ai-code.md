---
title: Granska det AI skriver
description: "En AI-assistent skriver kod på tio sekunder och låter lika säker varje gång. Ett exempel med sex fel som kompilerar, och en checklista för att hitta dem."
parent: Ren kod
nav_order: 50
---

# Granska det AI skriver

Du har aldrig haft så mycket kod att läsa som du kommer att få. En AI-assistent skriver på tio sekunder det som tar dig en kvart, och den låter lika självsäker varje gång. Jobbet har flyttat från att skriva till att granska. Därför hör det här hemma i ett avsnitt om ren kod och inte bara i [AI-avsnittet](../ai/index.md): code smells, testbarhet och gränsfall är precis det du behöver för att veta om svaret är bra.

> Koden på den här sidan är skriven som träningsmaterial, i den stil en AI-assistent ofta svarar i. Din egen AI svarar annorlunda. Poängen är att du inte kan lita på att den svarar rätt, utan måste kunna läsa det den svarar.

## När du läst detta ska du kunna

- Förklara varför kod som kompilerar och ser professionell ut ändå kan vara fel
- Hitta de vanligaste felen i AI-skriven kod: `double` för pengar, dolda beroenden, magiska tal, fel gränser och svalda fel
- Avgöra om AI-skrivna tester faktiskt skyddar något
- Använda en checklista för granskning

## Gummiankshopen får ett mejl

En webbshop säljer begagnade gummiankor. Kunden skriver:

> *"Presentinslagning kostar 25 kronor per anka, men aldrig mer än 100 kronor per beställning. Under julrean (26 december till och med 6 januari) är inslagningen gratis om varorna kostar minst 300 kronor."*

Läs kravet en gång till och leta efter tre siffror och två gränser. De kommer att behövas.

## Historien först: advokaterna som litade på AI:n

Våren 2023 lämnade en advokatbyrå i New York in ett underlag till en domstol. Det hänvisade till sex tidigare domslut som skulle stödja deras sak. Domaren, P. Kevin Castel, kunde inte hitta något av dem, för de fanns inte. Advokaterna hade bett ChatGPT hjälpa till med research. Tjänsten svarade med domslut, ärendenummer och citat, och allt såg korrekt ut. Det var påhittat, rakt igenom.

Den 22 juni 2023 konstaterade domaren att underlaget innehöll domslut som inte fanns, och bötfällde byrån med 5 000 dollar. Fallet heter *Mata v. Avianca*. AI:n lät lika säker när den hittade på som när den hade rätt.

I kod kallas samma sak för en *hallucination*: koden ser rätt ut, och kompilerar kanske till och med, men gör inte det den ska. Skillnaden mot advokaterna är att du har ett verktyg de saknade, nämligen tester.

*Källa: Bloomberg Law, "Phony ChatGPT Brief Leads to $5,000 Fine for NY Lawyers". Namnen på advokaterna har utelämnats.*

## Hallucinationer som kompilatorn fångar

Den enklaste sorten är en metod som inte finns. AI:n tycker att det borde finnas en `SumBy`:

```csharp
var lines = new List<(string Name, decimal Price)> { ("a", 1m) };
var total = lines.SumBy(l => l.Price);
```

Bygget säger:

```text
error CS1061: 'List<(string Name, decimal Price)>' does not contain a definition for 'SumBy' ...
```

Den är snäll. Kompilatorn säger ifrån direkt, och du rättar till `Sum`. Det är de andra felen som kostar: de som kompilerar.

## Uppdraget

Du ber AI:n: *"Skriv en klass som räknar ut priset för presentinslagning i en webbshop."* Svaret kommer snabbt och ser professionellt ut. Projektet består av dessa filer, var och en med en typ:

```csharp
namespace GiftWrap;

public record OrderLine(string Name, decimal UnitPrice, int Quantity);
```

```csharp
namespace GiftWrap;

// "AI-versionen": så här kan ett första svar se ut när man ber om "en klass för presentinslagning".
public class AiGiftWrapService
{
    public double CalculateGiftWrap(List<OrderLine> lines)
    {
        try
        {
            double total = 0;
            double subtotal = 0;
            foreach (var line in lines)
            {
                subtotal += (double)line.UnitPrice * line.Quantity;
            }

            bool isSale = DateTime.Now.Month == 12 && DateTime.Now.Day >= 26;

            foreach (var line in lines)
            {
                double wrap = line.Quantity * 25;
                if (wrap > 100) wrap = 100;
                total += wrap;
            }

            if (isSale && subtotal > 300) return 0;

            return total;
        }
        catch (Exception)
        {
            return 0;
        }
    }
}
```

Den kompilerar. Den har rimliga namn och till och med felhantering. Läs den nu, långsamt, innan du läser vidare. Den har sex problem.

## Sex problem

### 1. `double` för pengar

`double` är ett närmevärde. `0.1 + 0.2 == 0.3` är `False` i C#, medan samma uttryck med `decimal` är `True` (vi körde båda). Pengar ska vara `decimal`. Felet visar sig som en öresdiff i en månadsrapport, när ingen längre minns var den kom ifrån.

### 2. `DateTime.Now` mitt i beräkningen

Klockan är ett **dolt beroende**, och du ser det inte i konstruktorn. Det går inte att testa julrean utan att vänta till den 26 december eller ställa om datorns klocka. Klassen borde få klockan utifrån, till exempel som ett gränssnitt `IClock`. Det är Dependency Inversion, se [Repository och Dependency Inversion](../design-patterns/repository-dependency-inversion.md).

### 3. Magiska tal

`25`, `100`, `300`, `26`. Kundens mejl förklarar dem, men koden gör det inte. Ändras taket till 120 kronor måste någon gissa vilken hundra som menas. Ge dem namn: `PricePerDuck`, `MaxPerOrder`, `FreeFromSubtotal`.

### 4. Taket gäller per rad, inte per beställning

```csharp
foreach (var line in lines)
{
    double wrap = line.Quantity * 25;
    if (wrap > 100) wrap = 100;
    total += wrap;
}
```

Kravet säger "aldrig mer än 100 kronor *per beställning*". Här kapas varje *rad* vid 100. Vi körde den med tre klassiska gula ankor på en rad och tre piratankor på en annan. Det är sex ankor och borde kosta 100 kr, men AI-klassen svarade **150**. Felet syns inte förrän kunden har fler än en sorts anka i varukorgen.

### 5. Reglerna för rean är fel på två ställen

```csharp
bool isSale = DateTime.Now.Month == 12 && DateTime.Now.Day >= 26;
...
if (isSale && subtotal > 300) return 0;
```

- **Januari saknas.** Rean ska gälla till och med 6 januari, men koden tittar bara på december. Den 1 januari kostar inslagningen full pris igen. (Det följer av koden. Vi kan inte köra det utan att ställa om klockan, vilket är problem 2 igen.)
- **`> 300` ska vara `>= 300`.** Kunden skrev "minst 300 kronor". En beställning på exakt 300 kr betalar inslagning.

Båda är **gränsfall**. De hittar du bara om du testar *på* gränsen och inte bredvid.

### 6. `catch (Exception) { return 0; }`

Det här är det värsta, för det ser ut som omsorg. Skickar du in `null` får du 0 kronor i stället för ett felmeddelande (vi körde det). Gratis inslagning på grund av ett bakomliggande fel, och ingen märker något. Låt felet synas, så att den som anropar får veta att något gick snett.

## Och testerna? AI:n skrev dem också

Klassen kom med två tester:

```csharp
using GiftWrap;

namespace GiftWrap.Tests;

// Testerna AI:n skrev åt sin egen kod. De är gröna, och de bevisar nästan ingenting.
public class AiGiftWrapServiceTests
{
    [Fact]
    public void CalculateGiftWrap_ReturnsNonNegative()
    {
        var service = new AiGiftWrapService();
        var lines = new List<OrderLine> { new("Klassisk gul anka", 49m, 2) };

        var result = service.CalculateGiftWrap(lines);

        Assert.True(result >= 0);
    }

    [Fact(Skip = "Röd före 26 december: testet beror på klockan.")]
    public void CalculateGiftWrap_DuringSale_IsFreeOver300()
    {
        var service = new AiGiftWrapService();
        var lines = new List<OrderLine> { new("Gigantanka", 349m, 1) };

        var result = service.CalculateGiftWrap(lines);

        Assert.Equal(0, result);
    }
}
```

Det första testet är grönt, och det är problemet. `Assert.True(result >= 0)` säger bara att svaret inte är negativt. Vi ändrade `25` till `250` i AI:ns klass, alltså tio gånger så dyr inslagning, och körde testet. Resultat: **grönt**. Klassen kompilerar, testet går igenom och kunden betalar tio gånger för mycket.

Det andra testet beror på klockan, så det är rött före 26 december. Därför är det avstängt med `Skip`, med en förklaring. Ett skippat test är en lampa som någon har tejpat över.

Testerna kräver paketen `xunit`, `xunit.runner.visualstudio` och `Microsoft.NET.Test.Sdk`. Nästa sida, [Prompta för testbar kod](prompting-for-testable-code.md), använder även `NSubstitute`.

## Granskningschecklistan

Gå igenom den i ordning, varje gång du får kod av en AI:

1. **Kompilerar den, och finns metoderna?** (Hallucinationer.)
2. **Pengar, tid, slump:** `decimal`, `IClock`, ingen `DateTime.Now`, ingen `Random` mitt i logiken.
3. **Magiska tal** har namn och står på ett ställe.
4. **Ett ansvar:** gör klassen en sak? Se [Code smells](code-smells.md).
5. **Gränsfall:** `>` eller `>=`, första och sista dagen, noll, tom lista, `null`.
6. **Felhantering:** inga tomma `catch`. Fel ska synas.
7. **Testerna:** skulle de bli röda om jag förstörde koden? Ändra ett tal och se efter.

## Vad AI är bra på, och var den fuskar

| Bra på | Fuskar med |
|---|---|
| Rutinkod, mappning, boilerplate | Gränsfall och regler som bara finns i *ditt* huvud |
| Förklara okänd kod | Metoder och paket som inte finns |
| Föreslå fler testfall att tänka på | Tester som bara bekräftar sin egen kod |
| Första utkast på en minut | Att veta hur *din* kodbas ser ut |

## Trade-offs

- **Bra:** snabbt första utkast, och en outtröttlig granskare av din egen kod.
- **Mindre bra:** du kan bli bekväm. Det värsta är kod du aldrig riktigt läst, i ett system du ska underhålla i tre år.
- **Tumregel:** läs AI-koden som om en praktikant skrivit den första dagen. Snabb, positiv, och ingen har kollat.

Skriv under bara det du förstår. Det är du som får samtalet när något går fel, inte AI:n. Det går fint att köpa färdig kladdkakssmet, men du ska kunna smaka av den innan gästerna kommer.

## Övningar

1. Be en AI-assistent skriva en klass för ett krav du själv formulerat, med minst två gränser. Gå igenom checklistan och räkna hur många av de sex problemen du hittar.
2. Ta ett test som AI:n skrivit. Ändra ett tal i koden det testar. Blev testet rött? Om inte: vad bevisar det egentligen?
3. Hitta ett `catch` i ett projekt som returnerar ett standardvärde. Vad skulle kunden se om det var fel på riktigt?

## Nästa steg

Du kan också vända på det: skriv testerna först och ge dem till AI:n. Se [Prompta för testbar kod](prompting-for-testable-code.md).
