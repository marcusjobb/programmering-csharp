---
title: SQL injection
description: "SQL injection är en av de äldsta och farligaste säkerhetsbristerna, och parametriserade frågor är skyddet."
parent: SQL
nav_order: 140
---
# SQL injection

SQL injection är en av de äldsta och farligaste säkerhetsbristerna inom webbutveckling — och en av de enklaste att undvika, om man vet vad man ska se upp med. Den uppstår när användarens input klistras rakt in i en SQL-fråga istället för att skickas som ett separat, ofarligt värde.

## När du läst detta ska du kunna

- Förklara vad SQL injection är och varför det uppstår
- Känna igen sårbar kod som bygger SQL-frågor genom strängkonkatenering
- Skydda dig med parametriserade frågor

## Problemet — att bygga en fråga med strängar

Tänk dig en inloggningsruta som letar upp en användare baserat på det angivna användarnamnet:

```csharp
string username = Console.ReadLine() ?? "";
string sql = "SELECT * FROM Users WHERE Username = '" + username + "'";
```

Så länge `username` är ett vanligt namn fungerar det här utmärkt. Problemet är att `username` kommer direkt från användaren — och SQL-motorn kan inte skilja på "data" och "kod" i den hopklistrade strängen. Om någon skriver in `' OR '1'='1` som användarnamn blir frågan:

```sql
SELECT * FROM Users WHERE Username = '' OR '1'='1'
```

`'1'='1'` är alltid sant, så villkoret matchar **alla** rader i tabellen — inloggningen returnerar plötsligt hela användarlistan istället för noll träffar. Med lite mer avancerad input kan en angripare på samma sätt läsa ut data de inte ska se, ändra data, eller i värsta fall radera hela tabeller:

```sql
SELECT * FROM Users WHERE Username = ''; DROP TABLE Users; --'
```

Det som gör SQL injection farligt är just det här: koden ser oskyldig ut, kompilerar utan varning, och fungerar felfritt i alla vanliga tester — sårbarheten syns först när någon aktivt utnyttjar den.

> Om du undrar varifrån skämtet "Bobby Tables" kommer: [xkcd #327 — Exploits of a Mom](https://xkcd.com/327/) är den klassiska förklaringen av SQL injection, med en son som döpts till `Robert'); DROP TABLE Students;--`. Skolans elevregister raderas när namnet sparas okritiskt i databasen.

## Lösningen — parametriserade frågor

Istället för att klistra in värdet i själva SQL-strängen skickar du det som en **parameter**. Databasmotorn vet då att värdet alltid är data, aldrig kod, oavsett vad det innehåller:

```csharp
string username = Console.ReadLine() ?? "";
string sql = "SELECT * FROM Users WHERE Username = @Username";

using var command = new SqlCommand(sql, connection);
command.Parameters.AddWithValue("@Username", username);
```

Skriver användaren `' OR '1'='1` nu, söks det bokstavligen efter en användare som heter `' OR '1'='1` — ingen match, ingen bugg. Parametern kan aldrig "läcka ut" ur sin roll som värde och bli en del av frågans struktur.

## Entity Framework skyddar dig automatiskt

Använder du Entity Framework (LINQ-frågor mot en `DbContext`) parametriseras frågorna automatiskt bakom kulisserna — du behöver inte tänka på det:

```csharp
var user = context.Users.FirstOrDefault(u => u.Username == username);
```

Det är en av de starkaste anledningarna att föredra en ORM som EF Core framför handskriven SQL med strängkonkatenering: skyddet mot SQL injection kommer på köpet, så länge du inte kringgår det.

## Om du ändå måste bygga SQL dynamiskt

Ibland behöver du bygga en fråga dynamiskt (t.ex. valfria sökfilter). Bygg då strukturen dynamiskt, men **skicka fortfarande värdena som parametrar** — aldrig genom att klistra in dem i strängen:

```csharp
// Rätt: bara SQL-strukturen är dynamisk, värdet är alltid en parameter
string sql = "SELECT * FROM Users WHERE Username = @Username";
if (!string.IsNullOrEmpty(department))
{
    sql += " AND Department = @Department";
    command.Parameters.AddWithValue("@Department", department);
}
```

Lita aldrig på ett textfält. Någon kommer att skriva något klurigt i det, förr eller senare.

## Hela demot

Det här är hela demot, med både den sårbara och den säkra varianten samt en dynamisk fråga. Det kör mot en SQLite-databas i minnet (paketet `Microsoft.Data.Sqlite`), så du kan prova det utan att installera någon databasserver:

```csharp
using Microsoft.Data.Sqlite;

using var connection = new SqliteConnection("Data Source=:memory:");
connection.Open();

using (var setup = connection.CreateCommand())
{
    setup.CommandText = "CREATE TABLE Users (Username TEXT, Department TEXT)";
    setup.ExecuteNonQuery();
    setup.CommandText = "INSERT INTO Users VALUES ('anna', 'IT'), ('bo', 'Ekonomi'), ('cia', 'IT')";
    setup.ExecuteNonQuery();
}

string username = "' OR '1'='1";   // det en angripare skriver in

// Sårbart: strängkonkatenering
string sql = "SELECT * FROM Users WHERE Username = '" + username + "'";
Console.WriteLine(sql);
using (var vulnerable = new SqliteCommand(sql, connection))
{
    Console.WriteLine("Sårbart antal träffar: " + Count(vulnerable));
}

// Säkert: parameter
using (var safe = new SqliteCommand("SELECT * FROM Users WHERE Username = @Username", connection))
{
    safe.Parameters.AddWithValue("@Username", username);
    Console.WriteLine("Parametriserat antal träffar: " + Count(safe));
}

// Dynamisk SQL där bara strukturen är dynamisk
string? department = "IT";
string dynamicSql = "SELECT * FROM Users WHERE Username LIKE @Pattern";
if (!string.IsNullOrEmpty(department))
    dynamicSql += " AND Department = @Department";

using (var dynamicCommand = new SqliteCommand(dynamicSql, connection))
{
    dynamicCommand.Parameters.AddWithValue("@Pattern", "%a%");
    if (!string.IsNullOrEmpty(department))
        dynamicCommand.Parameters.AddWithValue("@Department", department);
    Console.WriteLine("Dynamiskt antal träffar: " + Count(dynamicCommand));
}

static int Count(SqliteCommand command)
{
    using var reader = command.ExecuteReader();
    int n = 0;
    while (reader.Read()) n++;
    return n;
}
```

Utskrift:

```text
SELECT * FROM Users WHERE Username = '' OR '1'='1'
Sårbart antal träffar: 3
Parametriserat antal träffar: 0
Dynamiskt antal träffar: 2
```

Den hopklistrade frågan returnerade **alla tre** användare. Den parametriserade fick noll träffar, för ingen heter `' OR '1'='1`. I den dynamiska varianten är bara strukturen dynamisk (`AND Department = @Department` läggs till om det behövs), värdena är fortfarande parametrar. Exemplet är kört med .NET 10.

## TL;DR

SQL injection uppstår när användarinput klistras in direkt i en SQL-sträng, vilket låter angriparen förvandla data till kod. Lösningen är alltid densamma: skicka användarinput som **parametrar** (`command.Parameters.Add...`), aldrig genom strängkonkatenering — och använder du EF Core får du det skyddet automatiskt via LINQ.
