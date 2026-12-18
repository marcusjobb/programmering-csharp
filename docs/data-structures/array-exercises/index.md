---
title: Array övningar
description: "Här finns lite övningar som du kan göra för att träna på att använda arrayer."
parent: Datastrukturer
nav_order: 30
has_children: True
---
# Array övningar

Här finns övningar för att träna på att använda arrayer. Först tio små 🟢 övningar att värma upp med, sedan större övningar på egna sidor.

## 1. Skapa en array

Skapa en array med namnet `numbers` som innehåller följande tal: 1, 2, 3, 4, 5.

<details>
<summary>Lösningsförslag</summary>

```csharp
int[] numbers = { 1, 2, 3, 4, 5 };
```

</details>

## 2. Tilldela värden till en array

Skapa en array med namnet `fruits` som kan hålla 3 fruktnamn. Tilldela värdena "äpple", "banan" och "apelsin" till arrayen, ett i taget.

<details>
<summary>Lösningsförslag</summary>

```csharp
string[] fruits = new string[3];
fruits[0] = "äpple";
fruits[1] = "banan";
fruits[2] = "apelsin";
```

</details>

## 3. Hämta värden från en array

Använd indexering för att hämta det andra värdet från arrayen `numbers` och skriv ut det.

<details>
<summary>Lösningsförslag</summary>

```csharp
int andraTalet = numbers[1];
Console.WriteLine(andraTalet);   // 2
```

Index börjar på 0, så det andra värdet har index 1.

</details>

## 4. Uppdatera värden i en array

Uppdatera det första värdet i arrayen `fruits` till "päron".

<details>
<summary>Lösningsförslag</summary>

```csharp
fruits[0] = "päron";
```

</details>

## 5. Loopa igenom en array

Använd en `for`-loop för att skriva ut varje frukt i arrayen `fruits`.

<details>
<summary>Lösningsförslag</summary>

```csharp
for (int i = 0; i < fruits.Length; i++)
{
    Console.WriteLine(fruits[i]);
}
```

Har du bara intresse av värdena och inte indexet går det lika bra med `foreach (var frukt in fruits)`.

</details>

## 6. Array av objekt

Skapa en array med namnet `characters` som kan hålla objekt av typen `Character`. Skapa två `Character`-objekt med namnen "Iron Man" och "Captain America" och placera dem i arrayen.

<details>
<summary>Lösningsförslag</summary>

```csharp
Character[] characters = new Character[2];
characters[0] = new Character("Iron Man");
characters[1] = new Character("Captain America");

record Character(string Name);
```

</details>

## 7. Tvådimensionell array

Skapa en tvådimensionell array med namnet `matrix` som har 3 rader och 3 kolumner. Fyll den med värdena 1 till 9.

<details>
<summary>Lösningsförslag</summary>

```csharp
int[,] matrix =
{
    { 1, 2, 3 },
    { 4, 5, 6 },
    { 7, 8, 9 }
};
```

Mer om det i [Tvådimensionella arrayer](../two-dimensional-arrays.md).

</details>

## 8. Sök efter ett värde i en array

Skriv en metod `ContainsValue` som tar emot en array av heltal och ett heltal att söka efter. Metoden ska returnera `true` om värdet finns i arrayen, annars `false`.

<details>
<summary>Lösningsförslag</summary>

```csharp
static bool ContainsValue(int[] array, int value)
{
    for (int i = 0; i < array.Length; i++)
    {
        if (array[i] == value)
        {
            return true;
        }
    }
    return false;
}
```

</details>

## 9. Sortera en array

Skriv en metod `SortArray` som tar emot en array av heltal och sorterar den i stigande ordning.

<details>
<summary>Lösningsförslag</summary>

```csharp
static void SortArray(int[] array)
{
    Array.Sort(array);
}
```

`{ 5, 3, 1, 4 }` blir `{ 1, 3, 4, 5 }`. Vill du skriva sorteringen själv, se [Sorteringsalgoritmer](../../algorithms/sorting-algorithms.md).

</details>

## 10. Summera värden i en array

Skriv en metod `SumArray` som tar emot en array av heltal och returnerar summan av alla värden.

<details>
<summary>Lösningsförslag</summary>

```csharp
static int SumArray(int[] array)
{
    int sum = 0;
    for (int i = 0; i < array.Length; i++)
    {
        sum += array[i];
    }
    return sum;
}
```

</details>

## Större övningar


1. [Plocka ut en del av en array och skapa en ny array av det](array-copy.md)
2. [Summera element i en array](exercise-1.md)
3. [Hitta det största elementet i en array](exercise-2.md)
4. [Invertera en array](exercise-3.md)
