---
title: Exempel på Pluginsystem med interfaces
description: "Ett pluginsystem för att lägga till nya funktioner till en applikation."
parent: Interfaces
nav_order: 10
---
Har du installerat ett tillägg i webbläsaren eller en mod till ett spel? Då har du redan använt plugins. Nu bygger vi ett eget system.

# Exempel på Pluginsystem med interfaces

Ett pluginsystem för att lägga till nya funktioner till en applikation.


## Introduktion

I denna artikel kommer vi att utforska hur man implementerar ett pluginsystem med hjälp av interfaces i C#. Ett pluginsystem möjliggör enkel tillägg av nya funktioner till en applikation utan att behöva bygga om hela programmet. Genom att använda interfaces kan vi definiera en gemensam uppsättning funktioner som plugins måste implementera, vilket ger en flexibel och modulär arkitektur.

## Vad är ett Pluginsystem?

Ett pluginsystem är en mekanism som tillåter applikationer att dynamiskt ladda och exekvera kod från externa moduler, kända som plugins. Genom att använda ett pluginsystem kan användare eller utvecklare enkelt utöka funktionaliteten i en applikation genom att lägga till eller byta ut plugins utan att behöva ändra källkoden.

## Fördelar med ett Pluginsystem

Att använda ett pluginsystem i en applikation erbjuder flera fördelar:

- **Modularitet**: Pluginsystemet främjar en modulär design där olika delar av funktionaliteten kan isoleras i separata plugins. Detta gör det enkelt att lägga till, ändra eller ta bort specifika funktioner utan att påverka resten av applikationen.

- **Flexibilitet**: Genom att tillåta externa plugins kan applikationen anpassas och utökas för att möta specifika behov och krav. Användare kan välja och installera endast de plugins som de behöver, vilket minskar onödig komplexitet och överbelastning.

- **Återanvändbarhet**: Genom att definiera tydliga gränssnitt (interfaces) för plugins kan samma pluginsystem användas i olika applikationer eller projekt. Detta främjar återanvändning av befintlig funktionalitet och minskar utvecklingstiden.

- **Möjlighet till gemenskapens bidrag**: Ett öppet pluginsystem möjliggör att utvecklare eller användare kan bidra med sina egna plugins till en gemenskap. Detta kan leda till en större tillgänglighet av funktioner och en levande utvecklingsekosystem runt applikationen.

## Begränsningar med ett Pluginsystem

Trots fördelarna med pluginsystem finns det några begränsningar som bör beaktas:

- **Säkerhetsrisker**: Att tillåta extern kod att köras i en applikation kan innebära säkerhetsrisker. Det är viktigt att vidta åtgärder för att säkerställa att de laddade plugins är betrodda och inte utgör något hot mot systemet.

- **Kompatibilitetsproblem**: Ibland kan plugins som är utvecklade för olika versioner av applikationen vara inkompatibla. Det är viktigt att hantera versioner och beroenden på ett sätt som minimerar konflikter och felaktig funktionalitet.

- **Prestandaöverhead**: Att ladda och exekvera extern kod kan innebära en viss prestandaöverhead jämfört med att ha all funktionalitet inbyggd i själva applikationen. Detta bör beaktas vid utformning av ett pluginsystem för prestandakritiska applikationer.

## Användningsområden för Pluginsystem

Pluginsystem kan vara användbara i en mängd olika scenarier och applikationer. Här är några exempel på användningsområden:

- **Textredigerare**: Ett pluginsystem kan användas för att lägga till nya funktioner och redigeringsfunktioner i en textredigerare, som syntaxhighlighting, autokomplettering eller kodformatering.

- **Grafikprogram**: I grafikprogram kan ett pluginsystem användas för att tillåta användare att skapa egna filter, effekter eller verktyg för att utöka programvarans kreativa möjligheter.

- **Webbläsare**: Webbläsare kan dra nytta av pluginsystem för att stödja olika multimediaformat, lägga till webbutökningar eller anpassa användargränssnittet.

- **Spelutveckling**: Pluginsystem kan användas inom spelutveckling för att implementera olika spelfunktionaliteter som AI-algoritmer, fysikmotorer eller mod-support.

- **IDE (Integrated Development Environment)**: IDE kan använda pluginsystem för att ge utvecklare möjlighet att lägga till och anpassa funktioner i sin arbetsmiljö, som kodsyntaxmarkering, debugging-verktyg eller integrerad versionshantering.

## Först: minsta möjliga pluginsystem

Innan vi går på riktigt, med DLL-filer och reflection, är det värt att se själva idén i ett enda projekt. Ett plugin är bara en klass som lovar ett kontrakt, och programmet känner bara till kontraktet:

```csharp
interface IPlugin
{
    void Execute();
}

class SupermanPlugin : IPlugin
{
    public void Execute() => Console.WriteLine("Superman flyger genom skyn och räddar dagen!");
}

class BatmanPlugin : IPlugin
{
    public void Execute() => Console.WriteLine("Batman smyger genom natten för att bekämpa brott!");
}
```

```csharp
List<IPlugin> plugins = [new SupermanPlugin(), new BatmanPlugin()];

foreach (var plugin in plugins)
    plugin.Execute();
```

### Output

```
Superman flyger genom skyn och räddar dagen!
Batman smyger genom natten för att bekämpa brott!
```

Loopen vet ingenting om Superman eller Batman, bara om `IPlugin`. Men plugins är "hårdkodade" med `new`, så vill du lägga till ett måste du ändra och bygga om programmet. I exemplet nedan löser vi det: pluginsen ligger i egna DLL-filer som programmet hittar och laddar vid körning.

## Kodexempel

Här är ett kodexempel som visar hur man kan implementera ett pluginsystem med hjälp av interfaces i C#.

För att förstå detta exempel behöver vi tre projekt som ska finnas i samma solution.

### Projekt: PluginTemplate

Skapa ett projekt kallat "PluginTemplate" och lägg till en klass kallad "PluginBase". Detta projekt ska vara ett klassbibliotek och inte en konsolapplikation. Vi skapar ett interface som ska identifiera plugins.

```csharp
namespace PluginTemplate;

public interface PluginBase
{
    string Name { get; }
    string Description { get; }
    string Version { get; }
    void Execute();
}
```

### Projekt: PluginManager

Skapa ett projekt kallat "PluginManager" eller "PluginRunner" (eller något annat passande namn). Detta projekt bör ha en projektreferens till "PluginTemplate". Projektet ska vara en konsolapplikation och fungera som hanteraren för våra plugins.

```csharp
using System.Diagnostics;
using System.Reflection;
using PluginTemplate;

public class PluginManager
{
    private string _folder;

    // Lista av tillgängliga plugins
    public List<PluginBase> Plugins { get; set; }

    // Konstruktor
    public PluginManager(string folder)
    {
        _folder = folder;
        Plugins = new List<PluginBase>();
        LoadPlugins();
    }

    // Rensa listan med plugins för att frigöra minnet
    public void Dispose()
    {
        Plugins.Clear();
    }

    // Kör vald plugin, returnerar true om pluginen exekverades
    public bool Execute(int index)
    {
        if(index >= 0 && index < Plugins.Count)
        {
            Plugins[index].Execute();
            return true;
        }
        else
        {
            return false;
        }
    }

    // Kör alla plugins!
    public void ExecuteAll()
    {
        foreach(var plugin in Plugins)
        {
            plugin.Execute();
        }
    }

    // Ladda alla plugins från angiven mapp
    private void LoadPlugins()
    {
        var folder = Path.GetFullPath(_folder);

        foreach(var file in Directory.GetFiles(folder, "*.dll",SearchOption.AllDirectories))
        {
            try
            {
                // Ladda DLL-filen som ett assembly för att kunna läsa av typinformationen
                var assembly = Assembly.LoadFile(file);

                // Loopa igenom alla typer i assemblyt
                foreach(var type in assembly.GetTypes())
                {
                    // Om typen implementerar PluginBase så är det en plugin
                    if(type.GetInterface("PluginTemplate.PluginBase") != null)
                    {
                        // Skapa en instans av plugin
                        var plugin = (PluginBase)Activator.CreateInstance(type)!;
                        Plugins.Add(plugin);
                        // I vanliga fall skulle man kört break, men vi väljer att fortsätta för att visa att det går att ha flera plugins i samma DLL-fil
                    }
                }
            }
            catch(Exception ex)
            {
                Debug.WriteLine(ex.Message);
            }
        }
    }
}

public static class Program
{
    public static void Main(string[] args)
    {
        // Skriv in mappen där du vill ha dina plugins
        // Kopiera dina plugins till denna mapp
        var pluginManager = new PluginManager(@"C:\Plugins");

        // Visa lista med plugins
        for (int i = 0; i < pluginManager.Plugins.Count; i++)
        {
            var plugin = pluginManager.Plugins[i];
            Console.WriteLine($"{i}: {plugin.Name} - {plugin.Description} - {plugin.Version}");
        }

        Console.WriteLine("Vilken plugin vill du köra?");
        string input = Console.ReadLine();

        if (int.TryParse(input, out int index))
        {
            if (!pluginManager.Execute(index))
            {
                Console.WriteLine("Felaktigt index");
            }
        }
        else
        {
            Console.WriteLine("Felaktigt index");
        }
    }
}
```

### Projekt: My Plugin

Nu kan vi börja skapa våra plugins. Skapa ett nytt projekt kallat "MyPlugin" (eller valfritt namn) och lägg till en projektreferens till "PluginTemplate". Detta projekt bör vara ett klassbibliotek och inte en konsolapplikation.

```csharp
using PluginTemplate;

public class MyPlugin : PluginBase
{
    public string Name { get => "My cool plugin"; }
    public string Description { get => "This is a cool plugin"; }
    public string Version { get => "Version 1.0.0"; }

    public void Execute()
    {
        Console.WriteLine("Hello Plugin world!");
    }
}
```

### Så ser en körning ut

Bygg `MyPlugin` och kopiera `MyPlugin.dll` till plugin-mappen som `PluginManager` letar i. Starta sedan `PluginManager` och välj plugin 0:

```
0: My cool plugin - This is a cool plugin - Version 1.0.0
Vilken plugin vill du köra?
0
Hello Plugin world!
```

Väljer du ett index som inte finns skriver programmet `Felaktigt index`. Ta bort DLL-filen och starta om: pluginen är borta, utan att `PluginManager` ändrats eller byggts om.

Detta är ett grundläggande exempel på hur man kan implementera ett pluginsystem med hjälp av interfaces i C#. Genom att följa den här strukturen kan du lägga till fler plugins genom att skapa nya projekt och referera till PluginTemplate-projektet. När du kör PluginManager-applikationen kommer den att ladda och exekvera de tillgängliga plugins som finns i mappen du har angett.

Coolt va? Programmet kan lära sig nya trick utan att du öppnar det och skriver om.

## Sammanfattning

I denna artikel har vi utforskat hur man kan implementera ett pluginsystem med hjälp av interfaces i C#. Vi har diskuterat fördelar och begränsningar med pluginsystem och gett exempel på användningsområden. Vi har också sett ett kodexempel som visar hur man kan bygga ett pluginsystem med en PluginTemplate och PluginManager. Genom att använda interfaces kan vi skapa en modulär och flexibel applikationsarkitektur som enkelt kan utökas med nya plugins.

## Termer

Innan vi avslutar denna artikel, låt oss gå igenom några termer som används i sammanhanget:

| Term              | Beskrivning                                                                                                                                                                                                                                          |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DLL               | DLL (Dynamic Link Library) är en filtyp i Windows som innehåller kod och data som flera program kan använda samtidigt. DLL-filer låter program dela gemensamma funktioner utan att behöva duplicera kod, vilket gör dem användbara för pluginsystem. |
| Assembly          | I .NET-miljön är en assembly en logisk enhet som innehåller MSIL (Microsoft Intermediate Language) kod, metadata och resurser. Assemblyn kan vara en DLL eller en EXE-fil.                                                                           |
| Typ               | I programmering refererar typ till den abstrakta beskrivningen av en datatyp. Till exempel kan en int vara av typen heltal, och en string kan vara av typen sträng.                                                                                  |
| Interface         | Ett interface är en kontraktuell samling av metoder och egenskaper som en klass implementerar. Genom att använda interfaces kan du definiera gemensamma beteenden som flera klasser kan dela.                                                        |
| Konsolapplikation | En konsolapplikation är en typ av program som körs i en kommandorad eller terminal där användaren interagerar med programmet genom att mata in kommandon och få textbaserade utdata.                                                                 |

## Obligatorisk Dad-joke

Innan vi säger adjö, låt oss avsluta med en obligatorisk Dad-joke:

Varför älskar programmerare att arbeta i C#?

För att det är deras C-omfort zone!

## Källor

Här är några källor som du kan utforska för att få mer information om ämnet:

- [Creating a Plugin System in C#](https://www.c-sharpcorner.com/article/creating-a-plugin-system-in-c-sharp/)
- [Creating a Plugin System in C# - CodeProject](https://www.codeproject.com/Articles/11805/Creating-a-Plugin-System-in-C)

Nu är det din tur: skriv ett eget litet plugin och se om programmet hittar det. Dyker det upp? Då får du se riktigt nöjd ut.
