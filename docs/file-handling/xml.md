---
title: XML
description: "XML (Extensible Markup Language) är ett filformat som används för att lagra data i en strukturerad form."
parent: Filhantering
nav_order: 40
---
# XML

Ser XML ut som HTML:s prydliga kusin? Det är ungefär så det är.

XML (Extensible Markup Language) är ett filformat som används för att lagra data i en strukturerad form.

## När du läst detta ska du kunna

- Läsa XML med `XmlDocument` och hämta text ur taggar.
- Bygga och spara ett XML-dokument från en lista med objekt.
- Förklara vad en XXE-attack och en XML-bomb är, och hur du stänger av DTD:er.

## Beskrivning

XML används för att beskriva en struktur som datan lagrats i. Den har olika taggar som beskriver innehållet. Den kan även innehålla rådata som bilder och Pdf filer.

## Exempel

```xml
<?xml version="1.0" encoding="UTF-8"?>
<people>
    <person>
        <name>Clark Kent</name>
        <alias>Superman</alias>
        <age>32</age>
    </person>
    <person>
        <name>Bruce Wayne</name>
        <alias>Batman</alias>
        <age>35</age>
    </person>
</people>
```

## Hur man läser XML i C#

```csharp
using System.Xml;

string file = "people.xml";
XmlDocument doc = new XmlDocument();
doc.Load(file);
XmlNodeList people = doc.GetElementsByTagName("person");
foreach (XmlNode person in people)
{
    string name = person["name"]!.InnerText;
    string alias = person["alias"]!.InnerText;
    string age = person["age"]!.InnerText;
    Console.WriteLine(name + " " + alias + " " + age);
}
```

Utskrift:

```plaintext
Clark Kent Superman 32
Bruce Wayne Batman 35
```

`person["alias"]` ger `null` om taggen saknas, och då kraschar `.InnerText`. Har du XML som kan sakna fält: kontrollera först, eller använd [LINQ to XML](edifact-xml.md) där `(string?)person.Element("alias")` ger `null` utan krasch.

## Hur man sparar XML i C#

```csharp
class Person
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Alias { get; set; } = "";
    public int Age { get; set; }
}
```

```csharp
List<Person> list =
[
    new Person { Id = 1, Name = "Clark Kent", Alias = "Superman", Age = 35 },
    new Person { Id = 2, Name = "Bruce Wayne", Alias = "Batman", Age = 40 },
    new Person { Id = 3, Name = "Barry Allen", Alias = "Flash", Age = 25 },
];

XmlDocument doc = new XmlDocument();
doc.AppendChild(doc.CreateXmlDeclaration("1.0", "UTF-8", null));
XmlElement peopleElement = doc.CreateElement("people");
doc.AppendChild(peopleElement);

foreach (Person p in list)
{
    XmlElement personElement = doc.CreateElement("person");
    personElement.SetAttribute("id", p.Id.ToString());
    peopleElement.AppendChild(personElement);

    XmlElement nameElement = doc.CreateElement("name");
    nameElement.InnerText = p.Name;
    personElement.AppendChild(nameElement);

    XmlElement aliasElement = doc.CreateElement("alias");
    aliasElement.InnerText = p.Alias;
    personElement.AppendChild(aliasElement);

    XmlElement ageElement = doc.CreateElement("age");
    ageElement.InnerText = p.Age.ToString();
    personElement.AppendChild(ageElement);
}

doc.Save("people.xml");
```

Filen `people.xml` ser ut så här efteråt:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<people>
  <person id="1">
    <name>Clark Kent</name>
    <alias>Superman</alias>
    <age>35</age>
  </person>
  <person id="2">
    <name>Bruce Wayne</name>
    <alias>Batman</alias>
    <age>40</age>
  </person>
  <person id="3">
    <name>Barry Allen</name>
    <alias>Flash</alias>
    <age>25</age>
  </person>
</people>
```

## XML från andra är en främling

XML som kommer utifrån kan innehålla en `DOCTYPE` med knep: en *XXE-attack* (XML External Entity) låter filen be ditt program läsa en lokal fil, och en *XML-bomb* (Billion Laughs) packar upp till gigantiska mängder text.

Jag provade båda mot `XmlDocument` i .NET 10. En extern entitet som pekade på en fil på disken gav en tom text, så filen läcktes inte, och en liten bomb expanderades men inom en gräns. Men DTD:n tolkades ändå. Vill du vara säker stänger du av den helt:

```csharp
var settings = new XmlReaderSettings { DtdProcessing = DtdProcessing.Prohibit };
using var reader = XmlReader.Create("people.xml", settings);
var doc = new XmlDocument();
doc.Load(reader);
```

Innehåller filen en `DOCTYPE` kastas nu ett `XmlException` ("For security reasons DTD is prohibited in this XML document"). Slutsatsen: lita aldrig på XML utifrån, och stäng av det du inte behöver.

## Kodförklaring

### XmlNodeList

XmlNodeList är en lista av noder. Det är en lista av alla noder som har taggen "person".

### XmlNode

XmlNode är en nod i XML dokumentet. Det är en nod som har taggen "person".

### person["name"]

Barnnoden med taggen `name` inuti `person`. Ger `null` om den saknas.

### InnerText

Texten som finns mellan taggarna.

### XmlElement

XmlElement är en nod som har en tagg, till exempel `<person>`.

### XmlDocument

XmlDocument är hela XML dokumentet.

### XmlDeclaration

Det är den första raden i XML-dokumentet. Den innehåller versionen av XML, teckenkodningen och om det är standalone eller inte.

### CreateXmlDeclaration

Skapar en XmlDeclaration.

### CreateElement

Skapar en XmlElement.

### SetAttribute

Lägger till ett attribut, till exempel `id="1"`, på ett element.

### AppendChild

Lägger till en nod som barn till en annan nod.

## Obligatorisk dad joke

Varför blev XML aldrig kär? För att alla relationer krävde en slutgiltig sluttagg!
