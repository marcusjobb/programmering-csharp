---
title: Internal
description: "Internal är en åtkomstmoderator som gör att en klass, metod eller egenskap är tillgänglig för alla klasser i samma projekt."
parent: Åtkomstmoderator
nav_order: 10
---
# Internal

Internal är en åtkomstmoderator som gör att en klass, metod eller egenskap är tillgänglig för alla klasser i samma projekt.

## Beskrivning

Vi kan använda internal för att göra en klass, metod eller egenskap tillgänglig för alla klasser i samma projekt. Detta är bra om vi vill dela kod mellan flera klasser i samma projekt men inte med klasser i andra projekt.

## Exempel

Låt oss titta på ett exempel där vi använder internal för att göra en klass tillgänglig för alla klasser i samma projekt:

```csharp
internal class Person
{
    public string Name { get; set; }
    public int Age { get; set; }
}
```

I detta exempel har vi en klass som heter Person. Vi har också två egenskaper, Name och Age. Båda är offentliga, vilket innebär att de är tillgängliga för alla klasser i samma projekt. Även om Name och Age borde vara tillgängliga för alla projekt som länkar sig till denna, kommer de inte att vara tillgängliga för klasser i andra projekt på grund av att Person-klassen är internal.

Internal är "publik" enbart för klasser i samma projekt. Detta innebär att om vi har en annan klass i ett annat projekt som länkar till detta projekt, kommer den inte att kunna använda Person-klassen.

## Prova det med två projekt

Ett projekt i .NET blir en egen assembly. Låt oss ha ett biblioteksprojekt `Lib` med en `internal` klass och en `public` klass som använder den:

```csharp
namespace Lib;

internal class Secret
{
    public string Code { get; } = "1234";
}

public class Vault
{
    public void Open()
    {
        var s = new Secret();            // samma projekt: går bra
        Console.WriteLine($"Koden är {s.Code}");
    }
}
```

Ett andra projekt, `App`, som refererar till `Lib`, kan anropa `Vault` men inte röra `Secret`:

```csharp
using Lib;

new Vault().Open();      // OK: Vault är public
```

```text
Koden är 1234
```

Försöker `App` skriva `Secret s = new();` säger kompilatorn:

```text
error CS0122: 'Secret' is inaccessible due to its protection level
```

Så `Vault` ger andra en kontrollerad väg in, medan detaljerna förblir dolda. Det här är exakt samma tänk som Javas package-private, men avgränsningen är projektet (assemblyn), inte en mapp med paket.
