---
title: Radera
description: "Man kan radera cookien när användaren loggar ut eller när användaren har varit inaktiv under en viss tid."
parent: Cookies
nav_order: 20
---
# Radera

Man kan radera cookien när användaren loggar ut eller när användaren har varit inaktiv under en viss tid.

## TL;DR

För att radera en cookie i ASP.NET Core kan vi använda `Response.Cookies.Delete("CookieName");`-metoden. Detta är användbart när användaren loggar ut eller vid inaktivitet under en viss tid.

## Beskrivning

För att radera en cookie kan vi använda `Response.Cookies.Delete("CookieName");`-metoden. Här tar vi bort cookien genom att ange dess namn.

När en användare loggar ut från en applikation kan det vara önskvärt att radera eventuella cookies som har använts för att lagra användarspecifik information. Genom att använda `Response.Cookies.Delete()` kan vi säkerställa att cookien tas bort och inte längre är tillgänglig på användarens dator.

## Exempel

```csharp
public ActionResult LogOut()
{
    Response.Cookies.Delete("CookieName");
    return RedirectToAction("Index", "Home");
}
```

I exemplet ovan har vi en `LogOut()`-metod som anropas när användaren loggar ut från applikationen. Genom att använda `Response.Cookies.Delete("CookieName")` raderas cookien med namnet "CookieName". Efter att cookien har tagits bort omdirigeras användaren till startsidan.

Det är viktigt att vara noggrann med att ange rätt namn på den cookie som ska tas bort för att säkerställa att endast rätt cookie raderas.

La du märke till att vi inte kan sträcka oss in och slänga kakan? Vi säger till webbläsaren att den gått ut, och den sköter resten.

## Obligatorisk Dad-joke

Varför ville cookien inte bli raderad?

För att den inte ville bli "kaklöst" i världen! 😄
