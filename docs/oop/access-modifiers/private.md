---
title: Private
description: "Private är en åtkomstmoderator som gör att en klassmedlem endast är tillgänglig för den klass där den är deklarerad."
parent: Åtkomstmoderator
nav_order: 20
---
# Private

Private är en åtkomstmoderator som gör att en klassmedlem endast är tillgänglig för den klass där den är deklarerad.

## Beskrivning

Vi kan använda private för att göra en klassmedlem endast tillgänglig för den klass där den är deklarerad. Detta är bra om vi vill att en klassmedlem endast ska vara tillgänglig för den klass där den är deklarerad och inte för någon annan klass.

## Exempel

Låt oss titta på ett exempel där vi använder private för att göra en klassmedlem endast tillgänglig för den klass där den är deklarerad:

```csharp
public class Person
{
    private string Name { get; set; }
    private int Age { get; set; }
}
```

I detta exempel har vi en klass som heter Person. Vi har också två egenskaper, Name och Age. Båda är privata, vilket innebär att de endast är tillgängliga för klassen Person. Även om Name och Age borde vara tillgängliga för alla klasser som länkar sig till denna, kommer de inte att vara tillgängliga för någon annan klass på grund av att de är privata.

Vilket iofs är lite konstigt, eftersom vi inte kan använda dem i klassen Person heller. Vi kan inte ens använda dem i en konstruktor i Person-klassen. Detta beror på att privata medlemmar endast är tillgängliga för den klass där de är deklarerade.

LOL

Jaja det är ju bara ett exempel.

## Ett exempel som faktiskt går att använda

Det vanliga mönstret är att fältet är privat och att klassen själv bestämmer vad som får hända med det:

```csharp
public class Account
{
    private decimal _balance;

    public decimal Balance => _balance;

    public void Deposit(decimal amount)
    {
        if (amount <= 0)
        {
            Console.WriteLine("Insättningen måste vara positiv");
            return;
        }
        _balance += amount;
    }

    public void Withdraw(decimal amount)
    {
        if (amount > _balance)
            throw new InvalidOperationException("Saldot räcker inte");
        _balance -= amount;
    }
}
```

```csharp
var konto = new Account();
konto.Deposit(500);
konto.Deposit(-50);
Console.WriteLine(konto.Balance);
try { konto.Withdraw(900); }
catch (InvalidOperationException e) { Console.WriteLine(e.Message); }
```

```text
Insättningen måste vara positiv
500
Saldot räcker inte
```

Ingen utifrån kan sätta saldot till vad som helst, eftersom `_balance` bara går att ändra via metoderna. Det är poängen med att vara privat. Mer om det i [Inkapsling](../encapsulation.md).
