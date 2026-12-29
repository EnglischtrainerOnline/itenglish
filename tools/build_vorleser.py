#!/usr/bin/env python3
"""Baut die Lernfeld-Texte für den Vorleser: gateway/vorlesen/index.json und gateway/vorlesen/<Lernfeld>.json

Aufruf:  python3 tools/build_vorleser.py          schreibt die Dateien
         python3 tools/build_vorleser.py --check  schreibt nichts, meldet nur, ob etwas veraltet ist (für tools/check_site.py)

Quellen (nie die fertigen Dateien von Hand ändern):
  kurse/courses/*.json     Kernthemen: Erklärung, Dialog und Fachbegriffe jeder Lektion (eine Lektion kann mehrere Themen abdecken)
  tools/vorlesen/<LF>.txt  Zusatzthemen (e1, e2 …) und Computergeschichte (h1, h2 …), je Zeile  nummer|Absatz.^Absatz.
  gateway/dialogthemen/    Fachbegriffe dieser Themen
Jedes Thema aus gateway/topics.json braucht einen Text, sonst bricht das Skript ab."""
import json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT/"gateway/vorlesen"
load = lambda p: json.loads((ROOT/p).read_text(encoding="utf-8"))
dump = lambda d: json.dumps(d, ensure_ascii=False, separators=(",",":"))
wc = lambda ps: sum(len(re.findall(r"\w[\w'’-]*", p)) for p in ps)
def cap(s): return s[:1].upper()+s[1:] if re.match(r"[a-zäöü]+\b", s) else s
def dot(s): s = s.strip(); return s if re.search(r"[.!?]$", s) else s+"."

TOPICS = load("gateway/topics.json")
DIA = load("gateway/dialogthemen/index.json")["l"]          # [Lernfeld, Name, Gruppe, Themen] in der Reihenfolge des Menüs
BY = {}
for t in TOPICS: BY.setdefault(t["lf"], []).append(t)
plain = lambda ps: [re.sub(r"\s+", " ", p.replace("`", "")).strip() for p in ps]     # Code-Zeichen nicht mitlesen
files, index = {}, []
for lf, name, group, _ in DIA:
    course, terms, rows, texts = load(f"kurse/courses/{lf.lower()}.json"), load(f"gateway/dialogthemen/{lf}.json"), [], {}
    core = {t["t"]: t for t in BY[lf] if t["s"] == "core"}
    own = {}
    p = ROOT/f"tools/vorlesen/{lf}.txt"
    if p.exists():
        for line in p.read_text(encoding="utf-8").splitlines():
            if line.strip(): k, x = line.split("|", 1); assert k not in own, f"{lf} {k} doppelt"; own[k] = [a.strip() for a in x.split("^")]
    def add(ts, title, e, d, w):
        k = f'{ts[0]["s"]}-{ts[0]["n"]}'
        texts[k] = {a: plain(b) for a, b in (("e", e), ("d", d), ("w", w)) if b}
        names = [t["t"] for t in ts]
        rows.append([k, title, [wc(e), wc(d), wc(w)], [f'{t["s"]}-{t["n"]}' for t in ts[1:]], [] if names == [title] else names])
    for l in course["lessons"]:
        ts = [core.pop(n) for n in l.get("topics") or [l["title"]]]
        dl = l.get("dialogue") or {}
        add(ts, l["title"], l["explanation"],
            [dot(dl["setting"])]+[f'{x["speaker"]}: {x["en"]}' for x in dl["lines"]] if dl.get("lines") else [],
            [f'{dot(cap(x["term"]))} {dot(x["definition"])} {dot(x["example"])}' for x in l["key_terms"]])
    assert not core, f"{lf}: Kernthemen ohne Lektion: {list(core)}"
    for t in BY[lf]:
        if t["s"] == "core": continue
        k = t["s"][0]+str(t["n"]); assert k in own, f'{lf} {k} "{t["t"]}": kein Text in tools/vorlesen/{lf}.txt'
        d = [terms["w"][i] for i in (terms["t"].get(f'{t["s"]}-{t["n"]}') or {}).get("w", [])]
        add([t], t["t"], own.pop(k), [], [f"{dot(cap(x[0]))} {dot(x[2])}" for x in d[:10] if x[2]])
    assert not own, f"{lf}: Texte ohne Thema: {list(own)}"
    files[lf+".json"] = dump(texts); index.append([lf, name, group, rows])
files["index.json"] = dump({"l": index})

old = {f.name: f.read_text(encoding="utf-8") for f in OUT.glob("*.json")}
if "--check" in sys.argv:
    diff = [n for n in set(old) | set(files) if old.get(n) != files.get(n)]
    if diff: print("Outdated: "+", ".join(sorted(diff))); sys.exit(1)
    sys.exit(0)
OUT.mkdir(exist_ok=True)
for n in set(old)-set(files): (OUT/n).unlink()
for n, s in files.items(): (OUT/n).write_text(s, encoding="utf-8")
print(sum(len(b[3]) for b in index), "Texte für", len(TOPICS), "Themen in", len(index), "Lernfeldern,", sum(map(len, files.values()))//1024, "KB, index", len(files["index.json"])//1024, "KB")
