---
title: APIer
description: "Ett API (Application Programming Interface) är ett gränssnitt som låter din applikation prata med andra applikationer — eller låter andra prata med din."
parent: C# bok
nav_order: 120
has_children: true
---

# APIer

Ett API (Application Programming Interface) är ett gränssnitt som låter din applikation prata med andra applikationer — eller låter andra prata med din.

## Arkitekturstilar — olika sätt att strukturera kommunikationen

1. [REST](rest/) — resurser och HTTP-verb, det vanligaste valet för nya API:er idag
2. [GraphQL](graphql/) — Facebooks frågespråk, klienten väljer exakt vilka fält den vill ha
3. [SOAP](soap/) — äldre, XML-baserat protokoll, vanligt i företagssystem och .NET-arv
4. [Microservices](microservices/) — dela upp systemet i flera oberoende tjänster som pratar via API:er

## Bygga ett REST API i ASP.NET Core

4. [Endpoints](endpoints/)
5. [Cors](cors/)
6. [MVC och API](mvc-and-api.md)

## Dokumentera API:et

7. [Scalar och OpenAPI](scalar/)
8. [Swagger och Swashbuckle](swagger/)
9. [Testa dig själv](test-yourself.md)

## Flytta filer

10. [FTP och SFTP](ftp/index.md) — filöverföring med FluentFTP och SSH.NET

Verkar det mycket? Börja med en enda endpoint som svarar "hej". Resten är varianter på det.
