---
title: Factory Method
description: "Simple Factory samlar skapandet på ett ställe, men det stället måste fortfarande veta om alla konkreta klasser via sin switch. Factory Method flyttar…"
parent: "Skapande mönster (Creational)"
nav_order: 30
---

# Factory Method

## Problemet

Simple Factory samlar skapandet på ett ställe, men det stället måste fortfarande veta om *alla* konkreta klasser via sin `switch`. Factory Method flyttar istället beslutet till subklasser — varje subklass ansvarar för att skapa sin egen typ.

## Lösningen

```csharp
public interface IDocument
{
    void Open();
    void Save();
}

public class TextDocument : IDocument
{
    public void Open() => Console.WriteLine("Öppnar text");
    public void Save() => Console.WriteLine("Sparar text");
}

public class PdfDocument : IDocument
{
    public void Open() => Console.WriteLine("Öppnar pdf");
    public void Save() => Console.WriteLine("Sparar pdf");
}

public abstract class DocumentCreator
{
    // Factory method — subklasser bestämmer VAD som skapas
    public abstract IDocument CreateDocument();

    // Gemensam logik som använder resultatet, oberoende av typ
    public void ExportDocument()
    {
        var doc = CreateDocument();
        doc.Open();
        doc.Save();
    }
}

public class TextDocumentCreator : DocumentCreator
{
    public override IDocument CreateDocument() => new TextDocument();
}

public class PdfDocumentCreator : DocumentCreator
{
    public override IDocument CreateDocument() => new PdfDocument();
}
```

```csharp
DocumentCreator creator = new PdfDocumentCreator();
creator.ExportDocument();   // Öppnar pdf, Sparar pdf. Vet inte att det blev en PdfDocument
```

Lägger du till en `WordDocumentCreator` senare ändrar du ingenting i `DocumentCreator` eller befintlig klientkod — bara en ny subklass.

## Skillnad mot Simple Factory

| | Simple Factory | Factory Method |
|---|---|---|
| Nya typer kräver | Ändring i factory-klassens `switch` | En ny subklass, ingen ändring av befintlig kod |
| Flexibilitet | Lägre | Högre — följer Open/Closed-principen |

## TL;DR

Factory Method flyttar objektskapandet till en abstrakt metod som subklasser överskuggar — ny typ betyder ny subklass, inte en ändrad `switch`.
