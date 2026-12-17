---
title: Kontraktstester för repositories
description: "Att två klasser implementerar samma interface visar bara att signaturerna stämmer. Ett kontraktstest körs mot varje lagring och visar att de beter sig lika."
parent: Designmönster
nav_order: 22
---

# Kontraktstester för repositories

## När du läst detta ska du kunna

- Förklara varför ett interface inte räcker för att två lagringar ska vara utbytbara
- Skriva kontrakttester en gång och köra dem mot flera implementationer
- Se hur en implementation som fuskar åker dit

## Problemet

Webbshopen för begagnade gummiankor sparar ordrar. Idag i minnet, imorgon i en JSON-fil, nästa vecka i en databas. Hur vet vi att bytet inte förstör något?

Att två klasser implementerar samma interface betyder bara att *signaturerna* stämmer. Det säger inget om att de *beter sig* likadant. Svaret är ett **kontraktstest**: kontrollerna skrivs en gång mot interfacet, och körs sedan mot varje lagring. Lagringen får vara hur ful som helst inuti, men den måste hålla kontraktet.

Grunden för Repository står på [Repository och Dependency Inversion](repository-dependency-inversion.md). Idén med ett kontrakt som ett test kontrollerar kommer från [LSP](solid/ocp-lsp.md#lsp-kontraktet-är-mer-än-signaturen).

## Kontraktet

Ordern är en entitet, alltså en `class`:

**`Order.cs`**

```csharp
public class Order
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public decimal Total { get; init; }
}
```

Det här är allt resten av programmet får veta om lagringen:

**`IOrderRepository.cs`**

```csharp
public interface IOrderRepository
{
    void Add(Order order);
    IReadOnlyList<Order> All();
    Order? Find(Guid id);
}
```

Inget i kontraktet nämner filer, listor eller databaser. Det är poängen.

## Två lagringar

Första lagringen är en lista i minnet. Snabb, enkel och bra i tester:

**`InMemoryOrderRepository.cs`**

```csharp
public sealed class InMemoryOrderRepository : IOrderRepository
{
    private readonly List<Order> orders = [];

    public void Add(Order order) => orders.Add(order);
    public IReadOnlyList<Order> All() => orders.ToList();
    public Order? Find(Guid id) => orders.FirstOrDefault(order => order.Id == id);
}
```

Andra lagringen är en JSON-fil. Samma kontrakt, helt annan insida:

**`JsonFileOrderRepository.cs`**

```csharp
using System.Text.Json;

public sealed class JsonFileOrderRepository(string path) : IOrderRepository
{
    public void Add(Order order)
    {
        var orders = All().ToList();
        orders.Add(order);
        File.WriteAllText(path, JsonSerializer.Serialize(orders));
    }

    public IReadOnlyList<Order> All() =>
        File.Exists(path) ? JsonSerializer.Deserialize<List<Order>>(File.ReadAllText(path)) ?? [] : [];

    public Order? Find(Guid id) => All().FirstOrDefault(order => order.Id == id);
}
```

`All()` läser filen varje gång, och `Add` skriver om hela filen. Det är långsamt i en riktig butik, men det räcker för att visa idén.

## Kontraktstesterna

Testerna skrivs i en abstrakt basklass. Den vet inte vilken lagring den testar, bara hur man *skaffar* en:

**`OrderRepositoryContract.cs`**

```csharp
public abstract class OrderRepositoryContract
{
    protected abstract IOrderRepository CreateRepository();

    [Fact]
    public void All_FreshRepository_IsEmpty()
    {
        Assert.Empty(CreateRepository().All());
    }

    [Fact]
    public void Add_ThenFind_ReturnsTheSameOrder()
    {
        IOrderRepository repository = CreateRepository();
        var order = new Order { Total = 1200m };

        repository.Add(order);
        Order? found = repository.Find(order.Id);

        Assert.NotNull(found);
        Assert.Equal(order.Id, found.Id);
        Assert.Equal(order.Total, found.Total);
    }

    [Fact]
    public void Find_UnknownId_ReturnsNull()
    {
        Assert.Null(CreateRepository().Find(Guid.NewGuid()));
    }

    [Fact]
    public void All_KeepsTheOrderTheOrdersWereAdded()
    {
        IOrderRepository repository = CreateRepository();
        var first = new Order { Total = 100m };
        var second = new Order { Total = 200m };

        repository.Add(first);
        repository.Add(second);

        Assert.Equal([first.Id, second.Id], repository.All().Select(order => order.Id));
    }
}
```

Och så en liten klass per lagring som bara säger *hur* ett repository skapas:

**`InMemoryOrderRepositoryTests.cs`**

```csharp
public class InMemoryOrderRepositoryTests : OrderRepositoryContract
{
    protected override IOrderRepository CreateRepository() => new InMemoryOrderRepository();
}
```

**`JsonFileOrderRepositoryTests.cs`**

```csharp
public sealed class JsonFileOrderRepositoryTests : OrderRepositoryContract, IDisposable
{
    private readonly string path = Path.Combine(Path.GetTempPath(), $"orders-{Guid.NewGuid()}.json");

    protected override IOrderRepository CreateRepository() => new JsonFileOrderRepository(path);

    public void Dispose()
    {
        if (File.Exists(path)) File.Delete(path);
    }
}
```

Kör `dotnet test`. Samma fyra tester, två lagringar, åtta tester, alla gröna. Ordrarna sparas nu i en fil i stället för i minnet, och inte ett enda test behövde ändras. Det är vad ett repository lovar.

## Den som fuskar åker dit

Lägg till en tredje lagring som implementerar interfacet, men lämnar tillbaka ordrarna i omvänd ordning:

**`ReversedOrderRepository.cs`**

```csharp
public sealed class ReversedOrderRepository : IOrderRepository
{
    private readonly List<Order> orders = [];

    public void Add(Order order) => orders.Add(order);
    public IReadOnlyList<Order> All() => orders.AsEnumerable().Reverse().ToList();
    public Order? Find(Guid id) => orders.FirstOrDefault(order => order.Id == id);
}
```

**`ReversedOrderRepositoryTests.cs`**

```csharp
public class ReversedOrderRepositoryTests : OrderRepositoryContract
{
    protected override IOrderRepository CreateRepository() => new ReversedOrderRepository();
}
```

Den kompilerar, eftersom signaturerna stämmer. Men `All_KeepsTheOrderTheOrdersWereAdded` blir rött, och de tre andra är gröna. Du behövde inte skriva ett enda nytt test för att hitta felet.

## Fler lagringar utan fler tester

Lägger du till en fjärde variant, till exempel SQLite eller CSV, skriver du en klass på fem rader och får alla kontrollerna gratis. Klarar den dem är den en riktig `IOrderRepository`.

Ett test som skriver till disk, som `JsonFileOrderRepositoryTests`, är ett [integrationstest](../testing/integration-tests.md). Det är okej, men det hör hemma högre upp i [testpyramiden](../testing/test-pyramid.md) och tar längre tid än ett test mot lagringen i minnet.

## Håll kontraktet litet

Det är lockande att lägga till `FindByCustomer`, `Sort` och `Export` i interfacet. Då tvingas alla varianter implementera allt, och du har återskapat en databas. En bokhylla behöver inte kunna laga mat. Har du riktiga frågor i domänspråket, skriv ett *specifikt* repository för dem. Se tabellen på [Unit of Work](unit-of-work.md#du-har-redan-både-repository-och-unit-of-work-i-ef-core).

## Prova själv

Lägg till `Find_AfterAddingTwo_ReturnsTheRightOne` i kontraktet. Behöver du ändra någon av lagringarna?

<details>
<summary>Lösningsförslag</summary>

Nej. Testet läggs till en gång i `OrderRepositoryContract`, och körs direkt mot alla lagringar. Det är hela poängen.

</details>

## TL;DR

Ett interface lovar signaturer, inte beteende. Skriv kontrollerna en gång mot interfacet och kör dem mot varje implementation. Då kan lagringen bytas utan att något test ändras, och en implementation som fuskar åker dit direkt.
