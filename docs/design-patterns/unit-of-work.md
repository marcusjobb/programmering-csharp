---
title: Unit of Work
description: "Ett köp ändrar flera saker. Unit of Work samlar ändringarna och genomför dem tillsammans, eller inte alls. I EF Core är DbContext redan ett."
parent: Designmönster
nav_order: 24
---

# Unit of Work

## När du läst detta ska du kunna

- Förklara varför en halv ändring är värre än ingen ändring
- Förklara hur ett Unit of Work samlar ändringar och genomför dem tillsammans
- Peka ut Unit of Work och Repository i EF Core
- Avgöra när ett eget repository-lager bara är ett extra lager

## En halv ändring

En kund köper en piratanka och en sällsynt tomteanka i webbshopen för begagnade gummiankor. Det finns bara en tomteanka. Vad ska hända?

Utan Unit of Work går ändringarna igenom en i taget. Piratankan försvinner ur lagret, tomteankan kraschar, och ordern sparas aldrig. Kunden får ingenting, men lagret har tappat en anka. Det är en **halv ändring**, och de är värst.

Typerna är små, och var och en ligger i sin fil. Produkten är ett värde, ordern är en entitet och därför en `class`:

**`Product.cs`**

```csharp
public record Product(string Name);
```

**`Order.cs`**

```csharp
public class Order
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public decimal Total { get; init; }
}
```

Två lagringar. Ordrarna sparas i en lista, och lagret håller koll på hur många som finns:

**`OrderRepository.cs`**

```csharp
public sealed class OrderRepository
{
    private readonly List<Order> orders = [];

    public void Add(Order order) => orders.Add(order);
    public IReadOnlyList<Order> All() => orders.ToList();
}
```

**`StockRepository.cs`**

```csharp
public sealed class StockRepository(Dictionary<Product, int> stock)
{
    public int Available(Product product) => stock.GetValueOrDefault(product);

    public void Remove(Product product, int quantity)
    {
        if (Available(product) < quantity)
            throw new InvalidOperationException($"Det finns inte nog av {product.Name}.");

        stock[product] -= quantity;
    }
}
```

`Remove` ändrar direkt. Anropar du den två gånger och den andra kastar, är den första ändringen redan gjord:

```csharp
var pirate = new Product("Piratanka");
var santa = new Product("Tomteanka (sällsynt)");
var orders = new OrderRepository();
var stock = new StockRepository(new Dictionary<Product, int> { [pirate] = 2, [santa] = 1 });

try
{
    stock.Remove(pirate, 1);   // går bra
    stock.Remove(santa, 2);    // finns bara 1: kastar
    orders.Add(new Order { Total = 1500m });
}
catch (InvalidOperationException) { }

Console.WriteLine(stock.Available(pirate));   // 1, borde vara 2
```

En piratanka försvann för ett köp som aldrig blev av.

## Lösningen: samla först, genomför sist

Ett **Unit of Work** (arbetsenhet) tar emot ändringarna utan att genomföra dem. Först vid `Commit` kontrolleras allt, och först när allt är i ordning ändras något:

**`UnitOfWork.cs`**

```csharp
// Samlar ändringarna och genomför dem tillsammans, eller inte alls.
public sealed class UnitOfWork(OrderRepository orders, StockRepository stock)
{
    private readonly List<Order> pendingOrders = [];
    private readonly List<(Product Product, int Quantity)> pendingSales = [];

    public void RegisterOrder(Order order) => pendingOrders.Add(order);
    public void RegisterSale(Product product, int quantity) => pendingSales.Add((product, quantity));

    public void Commit()
    {
        // Kontrollera allt först. Går något fel ska ingenting ha ändrats.
        foreach (var sale in pendingSales.GroupBy(s => s.Product))
        {
            if (stock.Available(sale.Key) < sale.Sum(s => s.Quantity))
                throw new InvalidOperationException($"Det finns inte nog av {sale.Key.Name}.");
        }

        foreach (var (product, quantity) in pendingSales) stock.Remove(product, quantity);
        foreach (var order in pendingOrders) orders.Add(order);

        Rollback();
    }

    public void Rollback()
    {
        pendingOrders.Clear();
        pendingSales.Clear();
    }
}
```

Läs `Commit` uppifrån. Först kontrolleras **allt**. Det är först när inget kan gå fel som något ändras. `Rollback` kastar bara bort det som väntade.

Testet som visar poängen:

```csharp
[Fact]
public void Commit_NotEnoughStock_ChangesNothingAtAll()
{
    unitOfWork.RegisterOrder(new Order { Total = 1500m });
    unitOfWork.RegisterSale(Pirate, 1);       // finns
    unitOfWork.RegisterSale(Santa, 2);        // finns bara 1

    Assert.Throws<InvalidOperationException>(() => unitOfWork.Commit());

    Assert.Empty(orders.All());
    Assert.Equal(2, stock.Available(Pirate));   // inte ens den första försäljningen genomfördes
}
```

Här är `Pirate` och `Santa` statiska fält i testklassen, och `orders`, `stock` och `unitOfWork` skapas i dess konstruktor.

Det här är en förenklad version, och en ärlig begränsning: `Commit` kontrollerar först och ändrar sedan, men den är inte en riktig transaktion. Kraschar programmet *mitt* i ändringarna finns ingen återställning. Det löser en databas på riktigt, se [På riktigt: en transaktion i databasen](#på-riktigt-en-transaktion-i-databasen).

## På riktigt: en transaktion i databasen

I en databas heter ett Unit of Work **transaktion**. Du säger åt databasen att vänta med att göra ändringarna permanenta, gör dem, och bestämmer sist: `Commit` (behåll alla) eller `Rollback` (släng alla). I ADO.NET gör du det på anslutningen:

- `connection.BeginTransaction()` startar en transaktion. Utan den är varje enskilt SQL-kommando sin egen transaktion, alltså exakt den halva ändringen vi vill undvika.
- `transaction.Commit()` gör alla ändringar permanenta.
- `transaction.Rollback()` ångrar alla ändringar sedan transaktionen startade.

Exemplet kör mot SQLite i minnet, samma databas som i [Testa mot en databas med SQLite i minnet](../testing/testing-with-sqlite.md). Metoden som genomför köpet:

**`AdoShop.cs`** (utdrag, hela klassen finns längst ned)

```csharp
// Ett köp är en enhet: allt eller inget.
public void PlaceOrder(Dictionary<string, int> items, int total)
{
    using var transaction = connection.BeginTransaction();
    try
    {
        foreach (var (product, quantity) in items)
        {
            var changed = Execute(
                "UPDATE Stock SET Quantity = Quantity - $quantity WHERE Product = $product AND Quantity >= $quantity",
                transaction, ("$product", product), ("$quantity", quantity));
            if (changed == 0)
                throw new InvalidOperationException($"Det finns inte nog av {product}.");
        }

        Execute("INSERT INTO Orders VALUES ($id, $total)", transaction,
            ("$id", Guid.NewGuid().ToString()), ("$total", total));
        transaction.Commit();
    }
    catch
    {
        transaction.Rollback();
        throw;
    }
}
```

Läs den som `Commit` ovan. `UPDATE ... AND Quantity >= $quantity` ändrar bara raden om det finns nog, och `ExecuteNonQuery()` svarar med hur många rader som ändrades. Noll rader betyder att lagret inte räckte. Då kastar vi, och `catch`-blocket kör `Rollback()`: piratankan som redan ändrats i den här transaktionen återställs.

Kör vi samma köp som i exemplet ovan (en piratanka och två tomteankor, när det finns två respektive en):

```text
Fel: Det finns inte nog av Tomteanka (sällsynt).
Piratankor kvar: 2
Ordrar: 0
Efter ett lyckat köp: 1 kvar, 1 order
```

Piratankorna är kvar, två stycken, trots att den första uppdateringen redan hade körts. Det är skillnaden mot den halva ändringen i början, och den här gången är det databasen som ser till att det håller, även om programmet skulle krascha mitt i.

**`AdoShop.cs`** (hela klassen)

```csharp
using Microsoft.Data.Sqlite;

public sealed class AdoShop(SqliteConnection connection)
{
    public void CreateSchema()
    {
        Execute("CREATE TABLE Stock (Product TEXT PRIMARY KEY, Quantity INTEGER NOT NULL)");
        Execute("CREATE TABLE Orders (Id TEXT PRIMARY KEY, Total INTEGER NOT NULL)");
    }

    public void AddStock(string product, int quantity) =>
        Execute("INSERT INTO Stock VALUES ($product, $quantity)",
            ("$product", product), ("$quantity", quantity));

    public long Available(string product)
    {
        using var command = connection.CreateCommand();
        command.CommandText = "SELECT Quantity FROM Stock WHERE Product = $product";
        command.Parameters.AddWithValue("$product", product);
        return command.ExecuteScalar() is long quantity ? quantity : 0;
    }

    public long OrderCount()
    {
        using var command = connection.CreateCommand();
        command.CommandText = "SELECT COUNT(*) FROM Orders";
        return (long)command.ExecuteScalar()!;
    }

    // Ett köp är en enhet: allt eller inget.
    public void PlaceOrder(Dictionary<string, int> items, int total)
    {
        using var transaction = connection.BeginTransaction();
        try
        {
            foreach (var (product, quantity) in items)
            {
                var changed = Execute(
                    "UPDATE Stock SET Quantity = Quantity - $quantity WHERE Product = $product AND Quantity >= $quantity",
                    transaction, ("$product", product), ("$quantity", quantity));
                if (changed == 0)
                    throw new InvalidOperationException($"Det finns inte nog av {product}.");
            }

            Execute("INSERT INTO Orders VALUES ($id, $total)", transaction,
                ("$id", Guid.NewGuid().ToString()), ("$total", total));
            transaction.Commit();
        }
        catch
        {
            transaction.Rollback();
            throw;
        }
    }

    private int Execute(string sql, params (string Name, object Value)[] parameters) =>
        Execute(sql, null, parameters);

    private int Execute(string sql, SqliteTransaction? transaction, params (string Name, object Value)[] parameters)
    {
        using var command = connection.CreateCommand();
        command.Transaction = transaction;
        command.CommandText = sql;
        foreach (var (name, value) in parameters) command.Parameters.AddWithValue(name, value);
        return command.ExecuteNonQuery();
    }
}
```

Och programmet som kör det, med anslutningen skapad överst:

**`Program.cs`**

```csharp
using Microsoft.Data.Sqlite;

using var connection = new SqliteConnection("DataSource=:memory:");
connection.Open();

var shop = new AdoShop(connection);
shop.CreateSchema();
shop.AddStock("Piratanka", 2);
shop.AddStock("Tomteanka (sällsynt)", 1);

var items = new Dictionary<string, int>
{
    ["Piratanka"] = 1,
    ["Tomteanka (sällsynt)"] = 2,
};

try
{
    shop.PlaceOrder(items, 1500);
}
catch (InvalidOperationException e)
{
    Console.WriteLine($"Fel: {e.Message}");
}
Console.WriteLine($"Piratankor kvar: {shop.Available("Piratanka")}");
Console.WriteLine($"Ordrar: {shop.OrderCount()}");

shop.PlaceOrder(new() { ["Piratanka"] = 1 }, 750);
Console.WriteLine($"Efter ett lyckat köp: {shop.Available("Piratanka")} kvar, {shop.OrderCount()} order");
```

Programmet behöver paketet `Microsoft.Data.Sqlite` (`dotnet add package Microsoft.Data.Sqlite`). Vi har kört det med version 11.0.1.

## Du har redan både Repository och Unit of Work i EF Core

I [Entity Framework Core](../orm/index.md) är `DbSet<Order>` ett repository och `DbContext` är ett Unit of Work. Du anropar `Add`, `Remove` och ändrar objekt, och ingenting sparas förrän `SaveChanges()`, som körs i en databastransaktion. Du bygger alltså inte det här själv i en riktig app. Syftet med den lilla versionen är att du ska förstå *vad* de gör.

Det leder till en fråga som delar .NET-världen: behövs ett eget repository ovanpå EF Core?

| Läge | Eget repository? |
|---|---|
| Du vill byta lagring, eller ha en enkel fake i testerna | Ja, det är precis vad det är till för. |
| Du använder EF Core och bara vill hämta och spara | Troligen onödigt. `DbSet` är redan ett repository, och ett generiskt `IRepository<T>` ovanpå ger ett lager som mest vidarebefordrar anrop. |
| Du har riktiga frågor i domänspråket (`OrdersForCustomer`, `UnpaidOlderThan(days)`) | Ja, ett *specifikt* repository med metoder som beskriver affären, inte en generell `GetAll().Where(...)`. |
| Du skickar ut `IQueryable<T>` ur repositoryt | Var försiktig. Då läcker databasen ut igen, och testerna beror på hur EF översätter uttrycken. |

Tumregel: skriv ett repository när du har ett skäl (byta lagring, isolera i test, domänfrågor). "Alla gör så" är inget skäl. Ett vanligt mönster på arbetsplatser är tre lager som bara skickar vidare: en controller som anropar en service som anropar ett repository som anropar `DbContext`, och ingen av dem gör något. Fråga alltid vad lagret *lägger till*. Är svaret "ingenting, men det är så vi gör", ta bort det.

Grunderna för Repository finns på [Repository och Dependency Inversion](repository-dependency-inversion.md), och på [Kontraktstester för repositories](repository-contract-tests.md) ser du hur du vet att två lagringar är utbytbara.

## Prova själv

`UnitOfWork.Commit` kontrollerar lagret först. Vad händer om två `RegisterSale` gäller samma produkt (`Pirate`, 2 st vardera) och lagret har 3? Gå igenom raden med `GroupBy` och förklara.

<details>
<summary>Lösningsförslag</summary>

`GroupBy` summerar försäljningarna per produkt innan lagret kontrolleras. Två gånger två är fyra, lagret har tre, så `Commit` kastar. Utan summeringen hade varje försäljning för sig (2 av 3) sett ut att gå bra, och den andra hade kraschat först efter att den första redan ändrat lagret. Det är en halv ändring igen.

</details>

## TL;DR

Ett Unit of Work samlar ändringar och genomför dem tillsammans, eller inte alls, så att du slipper halva ändringar. I EF Core är `DbContext` redan ett, och `DbSet` ett repository. Skriv ett eget lager bara när du har ett skäl, och fråga alltid vad lagret tillför.
