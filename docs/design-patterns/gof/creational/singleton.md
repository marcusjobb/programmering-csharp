---
title: Singleton
description: "Ibland vill du garantera att exakt en instans av en klass finns i hela applikationen — t.ex. en loggningsklass, en konfigurationshanterare."
parent: "Skapande mönster (Creational)"
nav_order: 50
---

# Singleton

## Problemet

Ibland vill du garantera att exakt **en** instans av en klass finns i hela applikationen — t.ex. en loggningsklass, en konfigurationshanterare.

## Lösningen

```csharp
public class Logger
{
    private static Logger? _instance;
    private static readonly object _lock = new();

    private Logger() { }   // Privat konstruktor — ingen utanför kan skapa fler

    public static Logger Instance
    {
        get
        {
            lock (_lock)
            {
                _instance ??= new Logger();
                return _instance;
            }
        }
    }

    public void Log(string message) => Console.WriteLine($"Log: {message}");
}
```

```csharp
Logger.Instance.Log("Applikationen startade.");
```

Den privata konstruktorn stoppar `new Logger()` utanför klassen. `lock` skyddar mot att två trådar skapar varsin instans samtidigt vid första anropet — se [Threading](../../../async/threading.md).

## Enklare och trådsäkert: `Lazy<T>`

Slipper du skriva `lock` själv? `Lazy<T>` skapar objektet första gången någon ber om det, och det är trådsäkert som standard:

```csharp
public sealed class LazyLogger
{
    private static readonly Lazy<LazyLogger> _instance = new(() => new LazyLogger());

    private LazyLogger() { }

    public static LazyLogger Instance => _instance.Value;

    public void Log(string message) => Console.WriteLine($"Log: {message}");
}
```

```csharp
Console.WriteLine(ReferenceEquals(LazyLogger.Instance, LazyLogger.Instance));   // True
LazyLogger.Instance.Log("Samma sak, med Lazy<T>.");                              // Log: Samma sak, med Lazy<T>.
```

Det är samma mönster med mindre kod att göra fel i. I en app med DI registrerar du i stället tjänsten med `AddSingleton`, se [Singleton-fällan](../../singleton-trap.md).

## Varför inte bara en `static class`?

En rimlig fråga — skillnaden:

| | `static class` | Singleton |
|---|---|---|
| Kan implementera interface | Nej | Ja — viktigt för DI och testning |
| Kan ärvas/bytas ut i test | Nej | Ja, via interfacet |
| Kontrollerad skapandetidpunkt | Nej — initieras vid första användning automatiskt | Ja, explicit i `Instance` |

## Varning — Singleton är kontroversiellt

Singleton är det mest kritiserade GoF-mönstret, och med rätta: det introducerar **globalt, delat tillstånd** — vilket gör kod svårare att enhetstesta (du kan inte lätt byta ut singletonen mot en testdubblett) och gör dolda beroenden mellan orelaterade delar av koden. I modern ASP.NET Core-kod löses "en instans för hela appen"-behovet oftast bättre med `AddSingleton` i [Dependency Injection](../../../web/dependency-injection.md) — samma livslängdsgaranti, men via ett interface som går att byta ut vid test, istället för hårdkodad global åtkomst.

Se [Singleton-fällan](../../singleton-trap.md) för hur en föränderlig Singleton gör tester flaky, och för skillnaden mot `AddSingleton`. Tänk efter en gång till innan du gör en. Den är lätt att lägga dit och lurig att bli av med.

## TL;DR

Singleton garanterar exakt en instans via en privat konstruktor och en statisk åtkomstpunkt. Föredra `AddSingleton` i en DI-container framför att skriva mönstret för hand när du kan — samma effekt, mindre globalt tillstånd att felsöka.
