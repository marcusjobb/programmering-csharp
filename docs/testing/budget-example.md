---
title: Budgetexempel
author: Marcus Ackre Medina
description: "Vart tog pengarna vägen? Vi bygger en liten budgetklass med TDD: tomma klasser först, sedan testerna, sist implementationen."
parent: Testa din kod
nav_order: 14
---

# Budgetexempel

Vart tog pengarna vägen? Vi bygger något som kan svara, och vi skriver testerna först.

## När du läst detta ska du kunna

- Starta ett TDD-flöde med tomma klasser som bara kompilerar
- Skriva tester för summor, saldo och utskrift innan implementationen finns
- Förklara varför pengar ska vara `decimal` och inte `double`

## TL;DR

- Steg 1: tomma klasser som kastar `NotImplementedException`.
- Steg 2: tester som beskriver vad budgeten ska göra. Alla är röda.
- Steg 3: implementera tills allt är grönt.
- Pengar är `decimal`. Aldrig `double`.

Vi bygger ett program som håller koll på inkomster och utgifter. Vi går igenom processen steg för steg: först skelettet, sedan testerna, sist funktionaliteten.

## Steg 1: Skelettet

Inkomster och utgifter är små, oföränderliga värden. Då passar `record`:

```csharp
public record Income(decimal Amount, string Description, DateOnly Date);
public record Expense(decimal Amount, string Description, DateOnly Date);
```

Själva budgeten får tomma metoder. De kompilerar, men kastar `NotImplementedException` så att inget testar grönt av misstag:

```csharp
public class BudgetBook
{
    public void AddIncome(Income income) => throw new NotImplementedException();
    public void AddExpense(Expense expense) => throw new NotImplementedException();
    public decimal TotalIncome => throw new NotImplementedException();
    public decimal TotalExpense => throw new NotImplementedException();
    public decimal Balance => throw new NotImplementedException();
    public string Print() => throw new NotImplementedException();
}
```

Varför `decimal`? `double` räknar binärt och kan inte lagra till exempel 0,1 exakt. För pengar vill du ha `decimal`, som räknar decimalt.

## Steg 2: Testerna

Nu beskriver vi vad budgeten ska göra. Konstruktorn i testklassen körs före varje test och lägger in en startinsättning, så varje test börjar från samma läge:

```csharp
public class BudgetBookTests
{
    private readonly BudgetBook _budget = new();

    public BudgetBookTests()
    {
        _budget.AddIncome(new Income(1000m, "Startdeposition", new DateOnly(2021, 1, 1)));
    }

    [Fact]
    public void AddIncome_AddsToTotalIncome()
    {
        _budget.AddIncome(new Income(100m, "Swish", new DateOnly(2021, 1, 1)));

        Assert.Equal(1100m, _budget.TotalIncome);
    }

    [Fact]
    public void AddExpense_AddsToTotalExpense()
    {
        _budget.AddExpense(new Expense(100m, "Mat", new DateOnly(2021, 1, 2)));

        Assert.Equal(100m, _budget.TotalExpense);
    }

    [Fact]
    public void Balance_IsIncomeMinusExpense()
    {
        _budget.AddExpense(new Expense(100m, "Mat", new DateOnly(2021, 1, 2)));
        _budget.AddExpense(new Expense(250m, "Kaffe (ja, så mycket)", new DateOnly(2021, 1, 3)));

        Assert.Equal(650m, _budget.Balance);
    }

    [Fact]
    public void Print_ShowsTotalsAndBalance()
    {
        _budget.AddExpense(new Expense(100m, "Mat", new DateOnly(2021, 1, 2)));

        string expected = "Inkomster: 1000.00\nUtgifter: 100.00\nSaldo: 900.00";
        Assert.Equal(expected, _budget.Print());
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-50)]
    public void AddExpense_ZeroOrNegativeAmount_Throws(int amount)
    {
        var expense = new Expense(amount, "Fel", new DateOnly(2021, 1, 2));

        Assert.Throws<ArgumentOutOfRangeException>(() => _budget.AddExpense(expense));
    }
}
```

Kör testerna mot skelettet:

```text
Failed!  - Failed:     6, Passed:     0, Skipped:     0, Total:     6
```

Allt är rött, och inte ens startinsättningen i konstruktorn går igenom. Det är precis rätt läge att börja från.

## Steg 3: Implementationen

Nu skriver vi koden som gör testerna gröna:

```csharp
using System.Globalization;

public class BudgetBook
{
    private readonly List<Income> _incomes = [];
    private readonly List<Expense> _expenses = [];

    public decimal TotalIncome => _incomes.Sum(i => i.Amount);
    public decimal TotalExpense => _expenses.Sum(e => e.Amount);
    public decimal Balance => TotalIncome - TotalExpense;

    public void AddIncome(Income income)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(income.Amount);
        _incomes.Add(income);
    }

    public void AddExpense(Expense expense)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(expense.Amount);
        _expenses.Add(expense);
    }

    public string Print() => string.Join("\n",
        $"Inkomster: {Format(TotalIncome)}",
        $"Utgifter: {Format(TotalExpense)}",
        $"Saldo: {Format(Balance)}");

    private static string Format(decimal amount) =>
        amount.ToString("F2", CultureInfo.InvariantCulture);
}
```

```text
Passed!  - Failed:     0, Passed:     6, Skipped:     0, Total:     6
```

Notera `CultureInfo.InvariantCulture`. Utan den skulle utskriften bli `1000,00` på en svensk dator och `1000.00` på en engelsk, och testet skulle vara rött på någons maskin. Ett test som beror på vem som kör det är ett [flaky test](flaky-tests.md).

## Övningar

1. 🟢 Lägg till ett test och en metod `ExpensesBy(string description)` som returnerar summan av alla utgifter med den beskrivningen. Förväntat: efter att du lagt till "Mat" 100 och "Mat" 50 ger `ExpensesBy("Mat")` 150.
2. 🟡 Skriv ett test för en månadsfilter: `BalanceFor(int year, int month)`. Starta rött.
3. 🔴 Låt `Print()` lista varje post med beskrivning och belopp, och skriv testet för den nya utskriften först.

<details>
<summary>Lösningsförslag (övning 1)</summary>

```csharp
[Fact]
public void ExpensesBy_SumsMatchingDescriptions()
{
    _budget.AddExpense(new Expense(100m, "Mat", new DateOnly(2021, 1, 2)));
    _budget.AddExpense(new Expense(50m, "Mat", new DateOnly(2021, 1, 5)));

    Assert.Equal(150m, _budget.ExpensesBy("Mat"));
}
```

```csharp
public decimal ExpensesBy(string description) =>
    _expenses.Where(e => e.Description == description).Sum(e => e.Amount);
```

Har du löst det på ett annat sätt är det helt okej, så länge testet var rött först.

</details>

## Testa dig själv

1. Varför kastar skelettet `NotImplementedException` i stället för att returnera `0`?
2. Varför kommer `decimal` före `double` för pengar?
3. Varför skickar vi in `CultureInfo.InvariantCulture` i `Print()`?

## Vidare

- [Röd Grön Blå](red-green-blue.md)
- [Edge cases](edge-cases.md): gränsfall som noll och negativa belopp.
- [Enhetstester från grunden](unit-tests.md)
