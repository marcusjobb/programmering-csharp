---
title: Nullable typer
description: "I C# skiljer man på typer som kan vara null och typer som aldrig ska vara det. Sedan C# 8 kan du aktivera nullable reference types — kompilatorn hjälper…"
parent: Variabler
nav_order: 280
---
# Nullable typer

I C# skiljer man på typer som **kan** vara `null` och typer som **aldrig** ska vara det. Sedan C# 8 kan du aktivera nullable reference types — kompilatorn hjälper dig fånga null-fel innan de kraschar programmet.

## När du läst detta ska du kunna

- Använda `int?` och andra nullable value types
- Förstå vad nullable reference types (C# 8) innebär
- Använda null-operatorerna `?.`, `??`, `??=`, `!`
- Läsa och skriva kod som hanterar null säkert

## Nullable value types — `int?`

Vanliga värdetyper (`int`, `bool`, `DateTime`) kan aldrig vara `null`. Lägger du till `?` blir de nullable:

```csharp
int  a = null;   // Kompileringsfel!
int? b = null;   // OK

int? age = null;

if (age.HasValue)
    Console.WriteLine($"Ålder: {age.Value}");
else
    Console.WriteLine("Ålder okänd");
```

### Output

```
Age unknown
```

## Nullable reference types — C# 8 ✨

Sedan C# 8 kan du säga att en referenstyp (t.ex. `string`) **inte** får vara null — kompilatorn varnar om du riskerar en `NullReferenceException`.

Aktiveras med `<Nullable>enable</Nullable>` i `.csproj` (standardvärde i nya .NET 6+-projekt).

```csharp
string  a = null;   // ⚠️ Varning — string ska inte vara null
string? b = null;   // OK — explicit nullable

void Greet(string name)        // name får inte vara null
{
    Console.WriteLine($"Hej {name}!");
}

void GreetMaybe(string? name) // name kan vara null
{
    Console.WriteLine($"Hej {name ?? "unknown"}!");
}
```

## Null-operatorer

### `?.` — null-conditional

Anropar bara om objektet inte är null. Returnerar `null` annars.

```csharp
string? text = null;

int? length = text?.Length;    // null — inget NullReferenceException
Console.WriteLine(length);     // (tomt)

text = "Hej";
Console.WriteLine(text?.Length);  // 3
```

### `??` — null-coalescing

Returnerar höger sida om vänster är `null`.

```csharp
string? name = null;
string displayName = name ?? "Gäst";

Console.WriteLine(displayName);  // Gäst
```

### `??=` — null-coalescing assignment (C# 8)

Tilldelar bara om variabeln är `null`.

```csharp
string? cache = null;
cache ??= "standardvärde";

Console.WriteLine(cache);  // standardvärde
```

### `!` — null-forgiving operator

Säger till kompilatorn "jag vet att detta inte är null". Använd sparsamt.

```csharp
string? text = GetText();
int length = text!.Length;  // Du garanterar att text inte är null
```

## Kedja null-operatorer

```csharp
var city = person?.Address?.City ?? "Okänd stad";
```

Läser: hämta `person.Address.City` — om något längs vägen är null, använd `"Okänd stad"`.

`null` är inte noll och inte tom text. Det är en tom hylla där lådan borde stå.

## Kolla inputen först

Operatorerna ovan hanterar `null` som du **förväntar** dig. Ibland är `null` helt enkelt fel, och då är det bättre att stoppa direkt än att låta det krypa vidare. Som när du bakar: titta i skafferiet innan du smälter chokladen.

```csharp
decimal CalculateTotal(Order? order)
{
    // 1. Kolla ingredienserna
    ArgumentNullException.ThrowIfNull(order);
    if (order.Items.Count == 0)
        return 0;

    // 2. Nu kan vi baka
    return order.Items.Sum(i => i.Price);
}
```

`ArgumentNullException.ThrowIfNull(order)` kastar ett undantag med parameterns namn (`order`) om värdet är `null`. Kompilatorn förstår dessutom att `order` inte är `null` på raderna efter, så du får ingen varning och behöver inget `!`. Felet kommer direkt och tydligt, i stället för långt därifrån och svårt att spåra.

## TL;DR

| Syntax | Vad det gör |
|--------|-------------|
| `int?` | Värdetyp som kan vara null |
| `string?` | Referenstyp som explicit tillåts vara null (C# 8) |
| `?.` | Anropa bara om inte null |
| `??` | Defaultvärde om null |
| `??=` | Tilldela bara om null (C# 8) |
| `!` | "Jag lovar att det inte är null" |
