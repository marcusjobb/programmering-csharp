---
title: Dynamic
description: "dynamic flyttar typkontrollen från kompileringen till körningen. Bra för JSON med okänd struktur och COM, dyrt allt annat."
parent: Övrigt
nav_order: 110
---
# Dynamic

Det mesta i C# kontrolleras redan när du skriver koden. Kompilatorn vet vilken typ varje variabel har, och den säger till om du gör något som inte passar. `dynamic` är ett undantag. Där kontrolleras typen först när programmet körs.

Det låter som ett sätt att slippa krav, men i själva verket flyttar du felen från tiden du skriver koden till tiden programmet körs. Därför ska du använda det sparsamt.

## När du läst detta ska du kunna

- Förklara vad `dynamic` gör annorlunda än `var` och `object`
- Förklara varför kompilatorn inte hjälper dig med en `dynamic`
- Ge exempel på när `dynamic` är rätt verktyg

## Så fungerar det

```csharp
dynamic value = 5;
value = "hej";           // Kompilerar. Typen ändras.
Console.WriteLine(value.Length);
```

### Output

```
3
```

Kompilatorn tittar inte på `value` och accepterar allt. Först när raden körs får programmet veta att `value` är en sträng och att den har en `Length`.

Jämför med `var`: där bestämmer kompilatorn typen en gång för alla, och `var value = 5;` kan aldrig bli en sträng. Med `dynamic` kan samma variabel peka på olika typer under körningen.

## Det som gör ont

```csharp
dynamic d = 3;
d.Foo();                 // Kompilerar. Kraschar när raden körs.
```

Här finns inga röda streck och inget IntelliSense. Felet syns först när programmet körs, som ett `RuntimeBinderException` (`'int' does not contain a definition for 'Foo'`). Det är därför du ska föredra `var` eller en riktig typ när du kan.

## Samma operator, olika svar

Eftersom typen avgörs vid körning, avgörs också vad `+` betyder då:

```csharp
dynamic a = 10, b = 3;
Console.WriteLine(a + b);    // 13

a = "10"; b = "3";
Console.WriteLine(a + b);    // 103
```

Samma rad kod ger addition första gången och textsammanslagning andra gången. Det är kraftfullt och det är farligt, av exakt samma anledning.

## Dynamiskt objekt utan klass: ExpandoObject

Vill du ha ett objekt där du lägger till egenskaper medan programmet körs kan du använda `ExpandoObject`:

```csharp
using System.Dynamic;

dynamic bag = new ExpandoObject();
bag.Namn = "Ada";
bag.Poäng = 42;
Console.WriteLine($"{bag.Namn}: {bag.Poäng}");   // Ada: 42
```

Egenskaperna finns inte i någon klass. De skapas när du tilldelar dem.

## När det är rätt verktyg

- **JSON med okänd struktur**, där du inte vet vilka fält som kommer.
- **COM-objekt och äldre API:er** som inte har en tydlig typ.
- **Reflection**, när du arbetar med objekt utan att veta deras typ i förväg. Se [Attribut och Reflection](../oop/attributes-reflection.md).

I alla tre fallen finns det en orsak till att typen är okänd. Om orsaken inte finns, använd en riktig typ.

## TL;DR

`dynamic` kontrolleras först i körningen. Det ger inga kompileringsfel, men det kan ge körningsfel. Använd det bara när typen verkligen inte går att veta i förväg.
