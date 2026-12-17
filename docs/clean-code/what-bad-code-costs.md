---
title: Vad dålig kod kostar
description: "Dålig kod är inget estetiskt problem utan ett ekonomiskt. Teknisk skuld, ett riktigt haveri och en bokningsmetod där du ska lägga till en rabatt."
parent: Ren kod
nav_order: 10
---

# Vad dålig kod kostar

Dålig kod är inget estetiskt problem. Det är ett ekonomiskt problem, och ibland ett väldigt dyrt sådant. Vi börjar med koden och räknar på fakturan efteråt.

## När du läst detta ska du kunna

- Skilja på teknisk skuld och röra
- Förklara varför dålig kod kostar pengar även när den fungerar
- Hitta och motivera de dyraste problemen i en metod du ska ändra

## Fjällstugans bokningssystem

Fjällstugan hyr ut stugor. Bokningssystemet skrevs 2014 av Pelle. Det fungerar, kunderna betalar, och ingen har klagat. Pelle har slutat.

Du har fått en uppgift: **lägg till barnrabatt**. Det här är metoden du måste ändra i:

```csharp
namespace Costs;

public class BokningsHanterare
{
    public static List<string> bokningar = new List<string>();

    public decimal Boka(string n, DateTime d, int a, int t, bool f)
    {
        decimal tot = 0;
        for (int i = 0; i < a; i++)
        {
            decimal p = 0;
            if (t == 1) p = 895;
            else if (t == 2) p = 1295;
            else if (t == 3) p = 2450;

            var dag = d.AddDays(i);
            if (dag.DayOfWeek == DayOfWeek.Friday || dag.DayOfWeek == DayOfWeek.Saturday)
                p = p * 1.25m;
            tot += p;
        }
        if (a >= 7) tot = tot * 0.9m; // veckorabatt
        if (f) tot = tot - 150;
        bokningar.Add(n + ";" + d.ToShortDateString() + ";" + a + ";" + tot);
        Console.WriteLine("Bokat: " + n + " " + tot + " kr");
        return tot;
    }
}
```

Koden kompilerar och körs. Tre nätter i typ 2 från fredag 18 december 2026 ger:

```csharp
var hanterare = new BokningsHanterare();
hanterare.Boka("Kalle", new DateTime(2026, 12, 18), 3, 2, false);
```

```text
Bokat: Kalle 4532.50 kr
```

Läs metoden en gång till. Hur lång tid tog det innan du förstod vad `f` betyder? Gissade du rätt? (Pelle menade "stammis". Det står ingenstans.)

## Smell-jakt

För varje problem du hittar i `Boka`, svara på tre frågor:

1. **Vad** är det? Ge det ett namn.
2. **Vad kostar det?** Vilken ändring blir dyrare eller farligare på grund av det?
3. **Fixa nu, senare eller aldrig?** Motivera.

Försök hitta minst fem innan du läser vidare.

<details>
<summary>Lösningsförslag</summary>

Det här är *en* möjlig lista. Har du hittat andra, eller prioriterat annorlunda med ett bra resonemang, är det lika rätt.

| Problem | Vad det kostar | Förslag |
|---|---|---|
| Kryptiska namn: `n`, `d`, `a`, `t`, `f` | Varje läsare måste gissa. Barnrabatten blir en sjätte parameter i samma stil | **Nu.** Billigt och ofarligt med en IDE |
| Typkod som `int` (`t == 1`) | Ingen vet vilka rumstyper som finns. Ett nytt rum kräver ändring mitt i prislogiken | Senare, när rumstyperna ändras |
| Magiska tal: `895`, `1.25m`, `0.9m`, `150`, `7` | Priserna går inte att hitta eller ändra utan att läsa all kod | Nu för de tal barnrabatten påverkar |
| Flagg-argument (`bool f`) | Metoden gör olika saker beroende på en bool. Nästa flagga gör det värre | **Nu**, innan barnrabatten blir flagga nummer två |
| Flera ansvar: pris, lagring och utskrift i samma metod | Du kan inte räkna ut ett pris utan att spara en bokning och skriva till konsolen. Omöjligt att testa rent | Nu, åtminstone att bryta ut prisberäkningen |
| Publik statisk lista | Delat tillstånd. Vem som helst kan ändra den, och tester påverkar varandra | Senare |
| Bokningen sparas som en sträng med semikolon | Datumformatet beror på datorns språkinställning | Dokumentera nu, fixa senare |

**Buggen som kanske inte är en bugg:** en stammis som bokar 0 nätter får priset −150 kr. Vi körde det: `Bokat: Stammis -150 kr`. Är det en bugg? Antagligen. Men innan du rättar den: finns det någon annan del av systemet, eller en kund, som förlitar sig på beteendet?

</details>

## Prioritera: vad fixar du, och vad låter du vara?

Du har en dag på dig innan barnrabatten ska ut. Du kan inte fixa allt, och du ska inte försöka. Tre frågor brukar hjälpa:

- **Vilka problem måste bort för att du ska våga göra ändringen?** De är en del av uppgiften, inte en extra kostnad.
- **Vilka är fula men ofarliga?** Låt dem vara. Skriv en rad om dem i backloggen.
- **Vilka ligger utanför det du rör?** Scoutregeln säger "lämna koden lite bättre än du hittade den". Lite. Inte hela lägret.

Den som städar allt på en gång utan säkerhetsnät är inte noggrann. Den är farlig. Säkerhetsnätet är tester, och det kommer vi till i [Refaktorering](refactoring.md).

## Teknisk skuld och röra

Begreppet *teknisk skuld* myntades av Ward Cunningham 1992. Idén är att leverera kod som ännu inte speglar hur du egentligen förstår problemet är som att **ta ett lån**. Du får fart nu, och du betalar ränta varje gång någon måste arbeta i den koden, tills du betalar av lånet genom att skriva om den.

Metaforen missbrukas ofta som ursäkt för slarv. Skilj på två saker:

| Teknisk skuld | Röra |
|---|---|
| Ett medvetet beslut: "vi tar genvägen nu och vet varför" | Ingen bestämde något, det bara blev så |
| Någon vet var skulden finns | Ingen vet var minorna ligger |
| Det finns en plan, eller i alla fall en anteckning | "Vi fixar det sen" |

Skuld kan vara ett klokt beslut. Röra är aldrig det. Hör du "det där är teknisk skuld", fråga: *vem tog lånet, och när ska det betalas?*

## När det smäller: Knight Capital

Knight Capital var en av de största aktörerna på den amerikanska aktiemarknaden. Den 1 augusti 2012 skulle ny handelskod ut på åtta servrar. Deployen gjordes för hand, och den nådde sju av dem.

Den nya koden återanvände en gammal flagga. På de sju uppdaterade servrarna betydde flaggan "använd den nya funktionen". På den åttonde servern, som fortfarande hade den gamla koden, slog samma flagga på **Power Peg**, en funktion som inte använts sedan 2003 men aldrig tagits bort. När börsen öppnade började den handla, om och om igen. Det tog 45 minuter att stoppa. Förlusten blev över 460 miljoner dollar, och bolaget räddades av investerare inom en vecka.

| I koden | I processen |
|---|---|
| Död kod som låg kvar i nio år | Manuell deploy, för hand till varje server |
| En flagga med två betydelser | Ingen kontroll att alla servrar hade samma version |
| | Ingen snabb väg att stänga av |

Inget av det här är exotiskt. Död kod, återanvända flaggor och manuella deployer finns på nästan varje arbetsplats. Skillnaden är bara vad som står på spel när det smäller.

*Källa: SEC (U.S. Securities and Exchange Commission), utredningen om Knight Capital Americas LLC, oktober 2013.*

## Frågor att fundera på

- Vilket problem i `Boka` är farligast för barnrabatten? Varför just det?
- Vad är skillnaden mellan teknisk skuld och röra? Ge ett exempel på var och en från ett projekt du känner till.
- Knight Capital hade kod som "inte användes". Hur vet du att kod verkligen är död?
- Hur skulle du veta att du inte har förstört något när du städar i `Boka`?

## Nästa steg

[Code smells](code-smells.md) ger namn åt de vanligaste problemen, så att du hittar dem snabbare.
