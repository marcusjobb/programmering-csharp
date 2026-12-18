---
title: Asynkron
description: "Asynkrona metoder blockerar inte tråden medan de väntar, vilket håller programmet responsivt."
parent: C# bok
nav_order: 140
has_children: True
---
# Asynkron

Asynkrona metoder är metoder som inte blockerar tråden som kör metoden. Detta gör det möjligt för oss att köra flera metoder samtidigt och förbättra applikationens responsivitet.

## TL;DR

Asynkrona metoder gör det möjligt att köra flera metoder samtidigt och förbättra applikationens responsivitet genom att inte blockera tråden.

## När du läst detta ska du kunna

- Förstå vad asynkrona metoder är och hur de fungerar.
- Veta när det är lämpligt att använda asynkrona metoder.
- Kunna använda asynkrona metoder i C#.

## Introduktion

I vissa situationer kan det vara nödvändigt att köra flera metoder samtidigt i en applikation. Det kan handla om att kommunicera med andra system och API:er eller att hantera tunga beräkningar. Traditionellt sett skulle sådana metoder blockera huvudtråden i applikationen och göra den otillgänglig för andra operationer tills den aktuella metoden är klar. Detta kan resultera i en långsam och ineffektiv användarupplevelse.

För att undvika detta och göra applikationen mer responsiv kan man använda sig av asynkrona metoder.

## Beskrivning

Asynkrona metoder i C# gör det möjligt att utföra operationer utan att blockera tråden som kör metoden. Istället för att vänta på att en operation är klar innan man går vidare till nästa, kan man använda nyckelordet `async` tillsammans med `await` för att ange att en metod ska köras asynkront.

Vanligtvis används asynkrona metoder när man inte vet hur lång tid en operation kommer att ta, till exempel vid kommunikation över nätverk eller när man arbetar med stora datamängder. Genom att köra sådana operationer asynkront kan man göra applikationen mer responsiv och tillåta att andra operationer utförs parallellt.

Det är viktigt att notera några viktiga punkter när man använder asynkrona metoder:

- En asynkron metod måste alltid returnera antingen en `Task` eller en `Task<T>`. Detta är för att kunna köra flera metoder samtidigt.
- Asynkrona metoder bör returnera en `Task` om inget värde behövs eller en `Task<T>` om det finns ett returvärde. `async void` går att skriva men är bara till för händelsehanterare (till exempel ett knapptryck), eftersom anroparen varken kan vänta in metoden eller fånga dess undantag.
- Asynkrona metoder kan inte ha `out`- eller `ref`-parametrar.
- Övriga parametrar, även `params`, fungerar som vanligt.

## Fördelar

Användningen av asynkrona metoder kan ge flera fördelar i en applikation:

1. **Responsivitet**: Genom att använda asynkrona metoder kan man undvika att blockera huvudtråden i applikationen och ge en mer responsiv användarupplevelse.

2. **Parallellism**: Genom att köra flera metoder samtidigt kan man utnyttja flera processorkärnor och därmed förbättra prestanda och genomströmning.

3. **Förbättrad skalbarhet**: Asynkrona metoder möjliggör parallell exekvering av operationer, vilket kan förbättra skalbarheten i en applikation och möjliggöra hantering av hög trafik eller arbetsbelastning.

## Begränsningar

Trots de fördelar som asynkrona metoder erbjuder finns det vissa begränsningar och överväganden att tänka på:

1. **Komplexitet**: Asynkron programmering kan vara mer komplext än synkron programmering, särskilt när det gäller att hantera fel och synchronisering mellan olika operationer.

2. **Ökad CPU-användning**: Asynkrona metoder kan resultera i en ökad CPU-användning på grund av överhead för att starta och hantera nya trådar eller arbetsenheter.

3. **Felhantering**: Det kan vara utmanande att hantera fel i asynkrona metoder, särskilt när flera operationer körs samtidigt. Korrekt felhantering och återställning är viktigt för att undvika buggar och felaktigt beteende.

## Användningsområden

Asynkrona metoder används i olika situationer och applikationsområden:

1. **Webbapplikationer**: Vid kommunikation med webbtjänster och API:er kan asynkrona metoder användas för att göra anrop och hämta data på ett effektivt sätt utan att blockera huvudtråden.

2. **Databashantering**: Asynkrona metoder kan användas vid databashantering för att parallellt hämta och uppdatera data från flera källor samtidigt.

3. **GUI-applikationer**: Vid utveckling av grafiska användargränssnitt kan asynkrona metoder användas för att hålla gränssnittet responsivt och snabbt svara på användarinteraktioner.

4. **Nätverkskommunikation**: Vid kommunikation över nätverk, till exempel vid hämtning eller överföring av filer, kan asynkrona metoder användas för att hantera flera anrop samtidigt och förbättra prestanda.

## Exempelkod - Asynkrona anrop

Här är ett exempel på hur man kan använda asynkrona metoder i C#:

```csharp
public async Task<string> GetAsync(string url)
{
    using (var client = new HttpClient())
    {
        var response = await client.GetAsync(url);
        return await response.Content.ReadAsStringAsync();
    }
}

public static void Main()
{
    var result = GetAsync("https://www.google.com").Result;
    Console.WriteLine(result);
}
```

I exemplet ovan definieras en asynkron metod `GetAsync` som hämtar data från en given URL. Metoden använder `HttpClient` för att göra ett asynkront HTTP-anrop och returnerar innehållet som en sträng.

I `Main`-metoden anropas `GetAsync` och resultatet skrivs ut på konsolen.

Men se upp: `.Result` blockerar tråden tills svaret kommer, och då har vi förlorat hela poängen med `async`. I en GUI- eller webbapplikation kan det till och med låsa programmet helt (en så kallad *deadlock*). Regeln är **async hela vägen**: den som anropar en asynkron metod väntar in den med `await`, och det gäller även `Main`.

## Rätt sätt: async hela vägen

`Main` får också vara `async` och returnera `Task`. Då kan vi vänta in svaret med `await` i stället för att blockera, och en `HttpClient` räcker för hela programmet:

```csharp
using var client = new HttpClient();
string text = await GetAsync(client, "https://www.example.com");
Console.WriteLine(text.Trim());

static async Task<string> GetAsync(HttpClient client, string url)
{
    HttpResponseMessage response = await client.GetAsync(url);
    response.EnsureSuccessStatusCode();
    return await response.Content.ReadAsStringAsync();
}
```

I ett program med top-level statements (som ovan) är `Main` automatiskt asynkron så fort du skriver `await`. `EnsureSuccessStatusCode` kastar ett undantag om servern svarar med en felkod, så att du inte råkar skriva ut en felsida som om den vore svaret. Exemplet är kört med .NET 10, mot en lokal webbserver.

## Slutsats

Asynkrona metoder är ett kraftfullt verktyg för att göra applikationer mer responsiva och effektiva. Genom att köra flera metoder samtidigt kan man förbättra prestanda och användarupplevelse. Det är viktigt att använda asynkrona metoder på rätt sätt och vara medveten om deras begränsningar och överväganden. Med rätt användning kan asynkron programmering vara ett värdefullt verktyg i utvecklingen av moderna applikationer.

## Termtabell

- **Asynkrona metoder**: Metoder som inte blockerar tråden och tillåter körsel av flera metoder samtidigt.
- **Responsivitet**: Förmågan hos en applikation att snabbt svara på användarinteraktioner och andra händelser.
- **Parallellism**: Exekvering av flera operationer samtidigt för att utnyttja flera processorkärnor och förbättra prestanda.
- **Skalbarhet**: Förmågan hos en applikation att hantera en ökad arbetsbelastning och trafik utan att försämra prestanda och responsivitet.

## Obligatorisk Dad-joke

Varför gillar programmerare att arbeta med asynkrona metoder?

För att de älskar att "await" på spänning!
