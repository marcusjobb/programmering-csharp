#!/usr/bin/env python3
"""F1-24: jämför båda böckerna mot masterindexet (struktur.md).

Kontrollerar per bok: att varje sida ligger på sin slug, att nav_order är radens nummer,
sidor som saknas (markerade ✔/↪ men inte på disk), sidor på disk som inte finns i indexet
och sammanslagningar som återstår (flera källor till en rad).
Kör:  python3 -I planering/check-structure.py   (från programmering-csharp, böckerna ligger bredvid varandra)
Skriver bara ut avvikelser, ändrar ingenting. Slutkod 1 om något avviker.
Återanvänds för Python-boken: lägg till en kolumn i BOOKS.
"""
import re, sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
BOOKS = (("C#", "programmering-csharp", 3), ("Java", "programmering-java", 4))  # kolumnindex i tabellen
rows, chap = [], None
for line in (HERE / "struktur.md").read_text(encoding="utf-8").splitlines():
    m = re.match(r"^## .+? \(`([^`]+)/`, nav_order (\d+)\)", line)
    if m:
        chap = m.group(1); continue
    if chap and line.startswith("|") and not line.startswith(("|---", "| Nr")):
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        if len(c) >= 9:
            rows.append((chap, c))
bad = 0
for name, book, col in BOOKS:
    docs = ROOT / book / "docs"
    known, issues = set(), []
    for chap, c in rows:
        nr, slug, cell = c[0], c[2].strip("`"), c[col]
        if cell.startswith("✔"):
            paths = [f"{chap}/{slug}.md"]
        elif cell.startswith("↪"):
            paths = re.findall(r"`([^`]+)`", cell)
        else:
            continue
        # ↪ anger var sidan låg när indexet skrevs; målet är alltid kapitel/slug.md
        target = f"{chap}/{slug}.md"
        known.add(target); known.update(paths)
        if len(paths) > 1:
            left = [x for x in paths if x != target and (docs / x).exists()]
            if left or not (docs / target).exists():
                issues.append(f"sammanslagning återstår: {' + '.join(paths)} -> {target}")
            continue
        p = docs / target
        if not p.exists():
            where = f" (ligger kvar på {paths[0]})" if (docs / paths[0]).exists() else ""
            issues.append(f"saknas på disk: {target}{where}"); continue
        if slug == "index":
            continue
        if nr.isdigit():
            m = re.search(r"^nav_order:\s*(\d+)", p.read_text(encoding="utf-8"), re.M)
            if not m or int(m.group(1)) != int(nr):
                issues.append(f"nav_order {m.group(1) if m else 'saknas'} i {target} (ska vara {nr})")
    ignore = ("lathund/", "glossary/")
    for p in sorted(docs.rglob("*.md")):
        rel = p.relative_to(docs).as_posix()
        if rel not in known and not rel.startswith(ignore) and rel.count("/") > 0 and not rel.endswith("/index.md"):
            issues.append(f"inte i indexet: {rel}")
    print(f"== {name} ({book}): {len(issues)} avvikelser")
    for i in issues: print("  ", i)
    bad += len(issues)
sys.exit(1 if bad else 0)
