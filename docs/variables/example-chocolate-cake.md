---
title: "Exempel: Kladdkaka"
description: "Variabler är receptets ingredienslista. Vi bakar en kladdkaka med kod och ändrar antalet kakor genom att ändra ett enda tal."
parent: Variabler
nav_order: 340
---
# Exempel: Kladdkaka

Har du någonsin bakat utan recept och gissat mängderna? Precis. Variabler är receptets ingredienslista.

Vi ska göra en kladdkaka, och gör det genom att skapa en variabel för varje ingrediens.

## Kod

Mängderna kan ha decimaler (1,5 dl), så de blir `double`. Antal ägg och teskedar är hela tal, så de blir `int`.

```csharp
int count = 1; // 1 kladdkaka
// Ingredienser
double cocoa = 1.5 * count;       // 1.5 dl kakao
double sugar = 3 * count;         // 3 dl socker
double flour = 2.5 * count;       // 2.5 dl mjöl
double butter = 150 * count;      // 150 gram smör
int eggs = 2 * count;             // 2 ägg
int vanillaSugar = 1 * count;     // 1 tsk vaniljsocker
int bakingPowder = 2 * count;     // 2 tsk bakpulver
int salt = 1 * count;             // 1 krm salt
int bakingTime = 20;              // 20 minuter i ugnen

// Torra ingredienser i dl (det är bara dl vi kan lägga ihop)
double dryDl = cocoa + sugar + flour;

Console.WriteLine($"Kladdkaka ({count} st)");
Console.WriteLine("Ingredienser:");
Console.WriteLine($"Kakao: {cocoa} dl");
Console.WriteLine($"Socker: {sugar} dl");
Console.WriteLine($"Mjöl: {flour} dl");
Console.WriteLine($"Smör: {butter} gram");
Console.WriteLine($"Ägg: {eggs} st");
Console.WriteLine($"Vaniljsocker: {vanillaSugar} tsk");
Console.WriteLine($"Bakpulver: {bakingPowder} tsk");
Console.WriteLine($"Salt: {salt} krm");
Console.WriteLine($"Torrt, totalt: {dryDl} dl");
Console.WriteLine(); // Tomrad
Console.WriteLine("Blanda alla ingredienser i en bunke");
Console.WriteLine("Häll smeten i en smord form per kladdkaka");
Console.WriteLine($"Grädda i ugnen i {bakingTime} minuter per kladdkaka");
Console.WriteLine("Låt svalna");
Console.WriteLine("Servera med grädde eller glass");
Console.WriteLine("Mumsa vilt!");
```

## Resultat

```text
Kladdkaka (1 st)
Ingredienser:
Kakao: 1,5 dl
Socker: 3 dl
Mjöl: 2,5 dl
Smör: 150 gram
Ägg: 2 st
Vaniljsocker: 1 tsk
Bakpulver: 2 tsk
Salt: 1 krm
Torrt, totalt: 7 dl

Blanda alla ingredienser i en bunke
Häll smeten i en smord form per kladdkaka
Grädda i ugnen i 20 minuter per kladdkaka
Låt svalna
Servera med grädde eller glass
Mumsa vilt!
```

Vi har en variabel för varje ingrediens, en för gräddningstiden och en för summan av de torra ingredienserna. Observera att vi bara lägger ihop sådant som har samma enhet. Att summera deciliter, gram och ägg till ett enda tal vore meningslöst, hur lätt det än är att skriva.

Vi kan också baka flera kakor genom att ändra `count`. Med `count = 3` blir kakaon `4,5 dl` och äggen `6 st`, utan att vi rör en enda rad till. Vill du ha en mindre söt kaka ändrar du `sugar` till 2 dl i stället för 3. Prova själv, och se vad som händer.

## Ett amerikanskt recept

En annan användning: du har ett amerikanskt recept men vill ha deciliter i stället för cups (en amerikansk cup är ungefär 2,4 dl). Då gör du omräkningen i variabeln, utan att ändra hur det skrivs ut:

```csharp
const double DlPerCup = 2.366;   // en amerikansk cup, ungefär
double cupsOfSugar = 1.5;
double sugarDl = cupsOfSugar * DlPerCup;
Console.WriteLine($"{cupsOfSugar} cups socker = {sugarDl:0.0} dl");
```

```text
1,5 cups socker = 3,5 dl
```

## Summan av kardemumman

Variabler är bra för att hålla koll på värden. Vi behöver inte hålla reda på allt i huvudet, utan kan skriva ner det och låta datorn räkna.

Jag ska berätta en hemlighet för dig: du behöver inte vara mattekspert för att vara programmerare. Du behöver bara veta vilka ekvationer som används och hur ;), resten sköter variablerna åt dig.
