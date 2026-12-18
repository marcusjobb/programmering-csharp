---
title: REST
description: "REST (Representational State Transfer) är den arkitekturstil de flesta moderna webb-API:er bygger på. Det är inte ett protokoll eller ett bibliotek — det…"
parent: APIer
nav_order: 10
---
# REST

REST (Representational State Transfer) är den arkitekturstil de flesta moderna webb-API:er bygger på. Det är inte ett protokoll eller ett bibliotek — det är en samling principer för hur ett API bör vara strukturerat, byggt ovanpå vanlig HTTP.

## När du läst detta ska du kunna

- Förklara vad som gör ett API "RESTful"
- Använda rätt HTTP-verb för rätt operation
- Läsa och tolka en REST-URL och dess statuskod

## Allt är en resurs

I REST modellerar du API:et kring **resurser** — substantiv, inte handlingar. En "student", en "produkt", en "bokning". Varje resurs har en egen URL:

```
GET /api/students          → alla studenter
GET /api/students/42       → studenten med id 42
POST /api/students         → skapa en ny student
PUT /api/students/42       → uppdatera studenten med id 42
DELETE /api/students/42    → ta bort studenten med id 42
```

Lägg märke till att URL:en aldrig innehåller ett verb som "hämta" eller "skapa" — det är **HTTP-metoden** (GET, POST, PUT, DELETE) som talar om vilken handling som ska utföras på resursen.

## HTTP-verben och vad de betyder

| Verb | Betydelse | Idempotent? |
|------|-----------|-------------|
| `GET` | Hämta data, ändrar ingenting | Ja |
| `POST` | Skapa något nytt | Nej |
| `PUT` | Ersätt en resurs helt | Ja |
| `PATCH` | Uppdatera delar av en resurs | Nej |
| `DELETE` | Ta bort en resurs | Ja |

**Idempotent** betyder att du kan köra samma anrop flera gånger utan att resultatet blir annorlunda efter första gången. Skickar du samma `PUT`-anrop tre gånger blir slutresultatet detsamma som om du skickat det en gång. Skickar du samma `POST`-anrop tre gånger skapar du tre nya resurser.

## Statuskoder — svaret berättar vad som hände

Ett REST-API svarar med en HTTP-statuskod som talar om resultatet utan att du behöver läsa hela svarskroppen:

| Kod | Betyder |
|-----|---------|
| `200 OK` | Lyckades |
| `201 Created` | Ny resurs skapad (svar på POST) |
| `204 No Content` | Lyckades, inget att returnera (vanligt för DELETE) |
| `400 Bad Request` | Förfrågan var felaktigt formad |
| `401 Unauthorized` | Du måste logga in |
| `404 Not Found` | Resursen finns inte |
| `500 Internal Server Error` | Något gick sönder på servern |

## Ett minimalt exempel i ASP.NET Core

```csharp
[ApiController]
[Route("api/[controller]")]
public class StudentsController : ControllerBase
{
    [HttpGet("{id}")]
    public ActionResult<Student> Get(int id)
    {
        var student = _repository.Find(id);
        return student is null ? NotFound() : Ok(student);
    }

    [HttpPost]
    public ActionResult<Student> Create(Student student)
    {
        _repository.Add(student);
        return CreatedAtAction(nameof(Get), new { id = student.Id }, student);
    }
}
```

`[HttpGet]`, `[HttpPost]` osv. kopplar metoden till rätt HTTP-verb. `NotFound()`, `Ok()` och `CreatedAtAction()` returnerar rätt statuskod automatiskt.

## Samma sak utan ramverk

Du behöver inget ramverk för att se principerna. .NET har en inbyggd enkel webbserver, `HttpListener`. Resurserna ligger i en lista, och `Handle` väljer vad som ska hända utifrån HTTP-verb och sökväg:

```csharp
using System.Net;
using System.Text;
using System.Text.Json;

var json = new JsonSerializerOptions(JsonSerializerDefaults.Web);   // camelCase och skiftlägesokänslig
var students = new List<Student> { new(1, "Kim"), new(42, "Alex") };

var listener = new HttpListener();
listener.Prefixes.Add("http://localhost:8080/api/students/");
listener.Start();
Console.WriteLine("Lyssnar på http://localhost:8080/api/students");

while (true)
{
    var context = await listener.GetContextAsync();
    await Handle(context);
}

async Task Handle(HttpListenerContext context)
{
    var request = context.Request;
    var path = request.Url!.AbsolutePath.TrimEnd('/');   // /api/students eller /api/students/42

    if (path == "/api/students")
    {
        if (request.HttpMethod == "GET")
            await Send(context, 200, JsonSerializer.Serialize(students, json));
        else if (request.HttpMethod == "POST")
        {
            var created = await JsonSerializer.DeserializeAsync<Student>(request.InputStream, json);
            students.Add(created!);
            context.Response.Headers.Add("Location", $"/api/students/{created!.Id}");
            await Send(context, 201, JsonSerializer.Serialize(created, json));
        }
        else
            await Send(context, 405, """{"error":"Metoden stöds inte"}""");
        return;
    }

    var id = int.Parse(path["/api/students/".Length..]);
    var found = students.FirstOrDefault(s => s.Id == id);

    if (request.HttpMethod == "GET")
    {
        if (found is not null) await Send(context, 200, JsonSerializer.Serialize(found, json));
        else await Send(context, 404, """{"error":"Studenten finns inte"}""");
    }
    else if (request.HttpMethod == "DELETE")
    {
        if (found is not null) students.Remove(found);
        context.Response.StatusCode = found is not null ? 204 : 404;
        context.Response.Close();
    }
    else
        await Send(context, 405, """{"error":"Metoden stöds inte"}""");
}

static async Task Send(HttpListenerContext context, int status, string json)
{
    var bytes = Encoding.UTF8.GetBytes(json);
    context.Response.StatusCode = status;
    context.Response.ContentType = "application/json; charset=utf-8";
    context.Response.ContentLength64 = bytes.Length;
    await context.Response.OutputStream.WriteAsync(bytes);
    context.Response.Close();
}

record Student(int Id, string Name);
```

Starta det och anropa det med `curl`. Hämta en student som finns:

```
$ curl -i http://localhost:8080/api/students/42
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"id":42,"name":"Alex"}
```

Hämta en som saknas:

```
$ curl -i http://localhost:8080/api/students/7
HTTP/1.1 404 Not Found

{"error":"Studenten finns inte"}
```

Skapa en ny student med `POST`:

```
$ curl -i -X POST -H Content-Type:application/json -d '{"id":7,"name":"Robin"}' http://localhost:8080/api/students
HTTP/1.1 201 Created
Location: /api/students/7

{"id":7,"name":"Robin"}
```

Och ta bort den igen:

```
$ curl -i -X DELETE http://localhost:8080/api/students/7
HTTP/1.1 204 No Content
```

(Utskrifterna är kortade: serverns övriga headers är borttagna.) Lägg märke till hur statuskoden väljs i koden: `404` när studenten saknas, `201` plus en `Location`-header efter `POST`, `204` när det inte finns något att skicka tillbaka. ASP.NET Core gör det här jobbet mindre pratigt, men det är samma HTTP under huven.

## Statslöst (stateless)

Varje REST-anrop ska innehålla all information servern behöver för att förstå det — servern sparar inget "minne" av tidigare anrop från samma klient. Inloggningsstatus, om det behövs, skickas med i varje anrop (t.ex. som en token i en header), inte via en session servern håller reda på mellan anropen. Det gör REST-API:er enkla att skala — vilken server som helst i en pool kan svara på nästa anrop, eftersom ingen server "äger" en specifik klients tillstånd.

Glöm inte att servern har guldfiskminne: den kommer inte ihåg dig, så säg vem du är varje gång.

## TL;DR

REST bygger API:er kring resurser (substantiv) och HTTP-verb (verb) — `GET /students/42` istället för `/getStudent?id=42`. Statuskoder berättar utfallet, och varje anrop är självständigt (statslöst). Se även [GraphQL](graphql.md) och [SOAP](soap.md) för alternativa sätt att strukturera API-kommunikation.
