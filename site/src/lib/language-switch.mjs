// Språkväxlare mellan C#- och Java-boken.
// Ren logik utan DOM, så att den går att testa med `npm test`.
// Samma fil ligger i båda böckerna (programmering-csharp och programmering-java).

/** Gör om en sidas fulla sökväg till en sökväg relativt boken: "/programmering-csharp/sql/mysql/" → "/sql/mysql/" */
export function relativePath(fullPath, base) {
  let p = fullPath.startsWith(base) ? fullPath.slice(base.length) : fullPath;
  if (!p.startsWith('/')) p = '/' + p;
  if (!p.endsWith('/')) p += '/';
  return p;
}

/**
 * Hittar närmaste sida i den andra boken.
 * Samma sökväg om den finns, annars ett steg uppåt i taget, till sist startsidan.
 * `pages` är den andra bokens lista med sökvägar relativt boken (alltid med snedstreck sist).
 */
export function resolveTarget(relPath, pages) {
  const known = new Set(pages);
  let p = relPath;
  while (p !== '/') {
    if (known.has(p)) return p;
    p = p.replace(/[^/]+\/$/, '');
  }
  return '/';
}
