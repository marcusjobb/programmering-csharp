import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relativePath, resolveTarget } from '../src/lib/language-switch.mjs';

const pages = ['/', '/sql/', '/sql/mysql/', '/variables/', '/variables/strings/'];

test('relativePath tar bort bokens base och normaliserar snedstreck', () => {
  assert.equal(relativePath('/programmering-csharp/sql/mysql/', '/programmering-csharp'), '/sql/mysql/');
  assert.equal(relativePath('/programmering-csharp/sql/mysql', '/programmering-csharp'), '/sql/mysql/');
  assert.equal(relativePath('/programmering-csharp/', '/programmering-csharp'), '/');
  assert.equal(relativePath('/programmering-csharp', '/programmering-csharp'), '/');
});

test('träff: samma sökväg finns i den andra boken', () => {
  assert.equal(resolveTarget('/sql/mysql/', pages), '/sql/mysql/');
});

test('fallback ett steg: sidan saknas, kapitlet finns', () => {
  assert.equal(resolveTarget('/sql/oracle/', pages), '/sql/');
});

test('fallback flera steg', () => {
  assert.equal(resolveTarget('/variables/strings/regex/deep/', pages), '/variables/strings/');
  assert.equal(resolveTarget('/sql/oracle/deep/', pages), '/sql/');
});

test('fallback till startsidan när inget kapitel finns', () => {
  assert.equal(resolveTarget('/frameworks/aspnet/', pages), '/');
});

test('startsidan och tom lista ger startsidan', () => {
  assert.equal(resolveTarget('/', pages), '/');
  assert.equal(resolveTarget('/sql/', []), '/');
});
