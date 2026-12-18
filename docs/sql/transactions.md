---
title: Transaktioner och ACID
description: "Vad transaktioner är, varför de behövs och vad ACID-garantierna innebär — med kodexempel i C# och SQLite."
parent: SQL
nav_order: 130
---

# Transaktioner och ACID

## Problemet utan transaktioner

En banköverföring kräver två operationer — dra från konto A, lägg till på konto B. Vad händer om strömmen går ut exakt mellan de två?

Pengarna är dragna från A men aldrig insatta på B. Ingen av kontona stämmer, och ingenting indikerar att något gick fel.

Det är problemet som transaktioner löser.

---

## Vad är en transaktion?

En transaktion grupperar operationer till ett block. Antingen lyckas alla och ändringarna sparas — eller misslyckas någon och allt rullas tillbaka.

```
BEGIN
  dra 100 kr från konto A
  lägg 100 kr på konto B
COMMIT    ← allt lyckades, spara
```

Om något går fel:

```
ROLLBACK  ← ingenting sparas, databasen är oförändrad
```

---

## ACID — fyra garantier

SQLite (och alla seriösa databaser) är ACID-kompatibla.

### A — Atomicity

Allt eller ingenting. Om en operation misslyckas rullas hela transaktionen tillbaka.

### C — Consistency

Databasen förblir i ett giltigt tillstånd. Regler (NOT NULL, UNIQUE, FOREIGN KEY) bryts aldrig — om en regel bryts: automatisk rollback.

### I — Isolation

Transaktioner ser inte varandras halvfärdiga arbete. Medan du håller på ser andra transaktioner gamla värden.

### D — Durability

Committade ändringar överlever allt — strömavbrott, krasch, omstart. SQLite använder en journal-fil som säkerhetskopierar innan den skriver permanent.

---

## Transaktioner i C# med SQLite

```csharp
using var connection = new SqliteConnection("Data Source=shop.db");
connection.Open();

using var transaction = connection.BeginTransaction();
try
{
    var cmd1 = connection.CreateCommand();
    cmd1.CommandText = "UPDATE konton SET saldo = saldo - 100 WHERE id = 1";
    cmd1.ExecuteNonQuery();

    var cmd2 = connection.CreateCommand();
    cmd2.CommandText = "UPDATE konton SET saldo = saldo + 100 WHERE id = 2";
    cmd2.ExecuteNonQuery();

    transaction.Commit();   // båda lyckades — spara
}
catch
{
    transaction.Rollback(); // något gick fel — rulla tillbaka allt
}
```

### Ett helt exempel: när något går fel

Här är samma idé som ett program du kan köra. Tabellen har `CHECK (saldo >= 0)`, så den andra överföringen bryter mot en regel mitt i transaktionen:

```csharp
using Microsoft.Data.Sqlite;

using var connection = new SqliteConnection("Data Source=transfer.db");
connection.Open();

Execute(connection, "DROP TABLE IF EXISTS konton");
Execute(connection, "CREATE TABLE konton (id INTEGER PRIMARY KEY, saldo INTEGER NOT NULL CHECK (saldo >= 0))");
Execute(connection, "INSERT INTO konton VALUES (1, 150), (2, 0)");

Transfer(connection, 100);   // går bra
Transfer(connection, 100);   // konto 1 har bara 50 kvar: CHECK stoppar det

using (var query = connection.CreateCommand())
{
    query.CommandText = "SELECT id, saldo FROM konton ORDER BY id";
    using var reader = query.ExecuteReader();
    while (reader.Read())
        Console.WriteLine($"Konto {reader.GetInt32(0)}: {reader.GetInt32(1)}");
}

static void Transfer(SqliteConnection connection, int amount)
{
    using var transaction = connection.BeginTransaction();   // börja en transaktion
    try
    {
        Execute(connection, $"UPDATE konton SET saldo = saldo - {amount} WHERE id = 1");
        Execute(connection, $"UPDATE konton SET saldo = saldo + {amount} WHERE id = 2");

        transaction.Commit();     // båda lyckades: spara
        Console.WriteLine($"Överföring på {amount} klar");
    }
    catch (SqliteException)
    {
        transaction.Rollback();   // något gick fel: rulla tillbaka allt
        Console.WriteLine($"Överföring på {amount} misslyckades, återställd");
    }
}

static void Execute(SqliteConnection connection, string sql)
{
    using var command = connection.CreateCommand();
    command.CommandText = sql;
    command.ExecuteNonQuery();
}
```

Utskrift:

```text
Överföring på 100 klar
Överföring på 100 misslyckades, återställd
Konto 1: 50
Konto 2: 100
```

Den andra överföringen hann dra 100 från konto 1 innan databasen sa nej. Rollbacken ångrade det, så inga pengar försvann. Kommandona som skapas på anslutningen går automatiskt med i den pågående transaktionen i `Microsoft.Data.Sqlite`. Exemplet är kört med .NET 10.

---

## Sammanfattning

| Bokstav | Egenskap | Garanti |
|---------|----------|---------|
| A | Atomicity | Allt eller ingenting |
| C | Consistency | Regler bryts aldrig |
| I | Isolation | Transaktioner stör inte varandra |
| D | Durability | Committade data överlever krasch |

---

Vad har vi lärt oss? Allt eller inget. Inga pengar som försvinner halvvägs.

## Träna vidare

| Resurs | Vad |
|--------|-----|
| [W3Schools SQL Transactions](https://www.w3schools.com/sql/sql_ref_transactions.asp) | Transaktionssyntax — BEGIN, COMMIT, ROLLBACK |
| [SQLZoo Using NULL](https://sqlzoo.net/wiki/Using_Null) | Träna på data-integritet och NULL-hantering |
| [SQLite WAL-dokumentation](https://www.sqlite.org/wal.html) | Hur SQLite implementerar durability med Write-Ahead Logging |
