#!/usr/bin/env python3
"""Clipkurs aus einer kurzen Textdatei bauen (2.1.2027).   Aufruf:  python3 tools/clip/text2kurs.py Datei.txt …   -> clipkurse/kurse/<slug>.json
Zeilen:  SLUG, TITLE (en = de), LF, LEVEL, TEASER, LEARN (mehrmals), NEEDS (mehrmals), ABOUT, SOURCE (Titel = Adresse), DATE
  # Kapitel = Chapter-Titel auf Deutsch          * Lektion = deutscher Titel
  Bild ~ English text ~ deutscher Text            Szene; \\n im Bild = neue Zeile
  T: english = deutsch ; english = deutsch        Wörter
  ? Frage | richtig | falsch | falsch | Erklärung      die Reihenfolge der Antworten wird gemischt, aber immer gleich
  TASK: Titel   STEP: …   PHRASE: english = deutsch     Praxisaufgabe am Ende des Kapitels
Danach prüfen: node clipkurse/format.js clipkurse/kurse/<slug>.json"""
import datetime, hashlib, json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
def cut(s, sep=" = "):
    a, _, b = s.partition(sep); return [a.strip(), b.strip()]
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower().replace("&", " and ")).strip("-")[:60].strip("-")
def build(f):
    c = dict(title="", title_de="", status="published", date=datetime.date.today().isoformat(), lf="", level="A2–B1", teaser="", learn=[], needs=[], about="", chapters=[]); name = f.stem; ids = set(); src = []; L = None
    for no, z in enumerate(f.read_text(encoding="utf-8").split("\n"), 1):
        z = z.strip()
        if not z: continue
        m = re.match(r"(SLUG|TITLE|LF|LEVEL|DATE|TEASER|LEARN|NEEDS|ABOUT|SOURCE|TASK|STEP|PHRASE|T):\s*(.+)$", z)
        if m:
            k, v = m.groups()
            if k == "SLUG": name = v
            elif k == "TITLE": c["title"], c["title_de"] = cut(v)
            elif k in ("LEARN", "NEEDS"): c[k.lower()].append(v)
            elif k == "SOURCE": t, u = cut(v); src.append({"t": t, "u": u})
            elif k == "T": L["terms"] = [cut(x) for x in v.split(" ; ")]
            elif k == "TASK": c["chapters"][-1]["task"] = {"t": v, "steps": [], "phrases": []}
            elif k == "STEP": c["chapters"][-1]["task"]["steps"].append(v)
            elif k == "PHRASE": c["chapters"][-1]["task"]["phrases"].append(cut(v))
            else: c[k.lower()] = v
        elif z.startswith("# "): t, d = cut(z[2:]); c["chapters"].append({"t": t, "de": d, "lessons": []})
        elif z.startswith("* "):
            t, d = cut(z[2:]); i = slug(t); n = 2
            while i in ids: i = f"{slug(t)}-{n}"; n += 1
            ids.add(i); L = {"id": i, "t": t, "de": d, "scenes": [], "terms": [], "quiz": []}; c["chapters"][-1]["lessons"].append(L)
        elif z.startswith("? "):
            p = [x.strip() for x in z[2:].split(" | ")]
            if len(p) not in (5, 6): sys.exit(f"{f.name}:{no}: question needs 3 or 4 answers and an explanation")
            o = sorted(p[1:-1], key=lambda x: hashlib.md5((p[0]+x).encode()).hexdigest()); L["quiz"].append({"q": p[0], "o": o, "a": o.index(p[1]), "e": p[-1]})
        else:
            p = [x.strip() for x in z.split(" ~ ")]
            if len(p) != 3: sys.exit(f"{f.name}:{no}: not understood: {z[:80]}")
            L["scenes"].append({"show": p[0].replace("\\n", "\n"), "en": p[1], "de": p[2]})
    if src: c["sources"] = src
    (ROOT/f"clipkurse/kurse/{name}.json").write_text(json.dumps(c, ensure_ascii=False, indent=1)+"\n", encoding="utf-8"); print(name, sum(len(k["lessons"]) for k in c["chapters"]), "lessons")
for a in sys.argv[1:]: build(pathlib.Path(a))
