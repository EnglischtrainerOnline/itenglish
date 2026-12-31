#!/usr/bin/env python3
"""Begriffs-Fragen für das Recherche-Quiz: tools/recherche-begriffe/*.txt -> gateway/research-quiz.json.

Je Thema 8 Fachbegriffe mit Beschreibung. Daraus wird je Begriff eine Frage
  "Which term means: <Beschreibung>?"  richtig = Begriff, falsch = drei andere Begriffe desselben Themas.
Die Fragen stehen am Ende von "q" (die Nummern der älteren Fragen bleiben gleich) und beginnen alle mit MARK.
Das Skript entfernt die alten Begriffs-Fragen und schreibt sie neu; mehrfaches Ausführen ändert nichts.
  python3 tools/build_recherche_begriffe.py            schreiben
  python3 tools/build_recherche_begriffe.py --check    nur prüfen
"""
import json, re, sys, hashlib, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
MARK = "Which term means: "
N = 8
F = ROOT/"gateway/research-quiz.json"
D = json.loads(F.read_text(encoding="utf-8"))
idx = {x["t"]: i for i, x in enumerate(D["t"])}
err, topics, cur = [], {}, None
for f in sorted((ROOT/"tools/recherche-begriffe").glob("*.txt")):
    for n, l in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        l = l.strip(); w = f"{f.name}:{n}"
        if not l or (l.startswith("#") and not l.startswith("## ")): continue
        if l.startswith("## "):
            cur = l[3:].strip()
            if cur not in idx: err.append(f"{w}: Thema unbekannt: {cur}")
            if cur in topics: err.append(f"{w}: Thema doppelt: {cur}")
            topics[cur] = []; continue
        p = [x.strip() for x in l.split("|")]
        if len(p) != 3 or not all(p) or cur is None: err.append(f"{w}: Zeile braucht Begriff | Beschreibung | Deutsch"); continue
        t, d, g = p
        if re.search(r"(?<![A-Za-z])" + re.escape(t.lower()) + r"(?![A-Za-z])", d.lower()): err.append(f"{w}: Begriff steht in der Beschreibung: {t}")
        if d[-1] in ".?!": err.append(f"{w}: Beschreibung ohne Satzzeichen am Ende: {t}")
        if d[0].isupper() and not re.match(r"[A-Z]{2,}|[A-Z][a-z]+ [A-Z]", d): pass
        topics[cur].append((t, d, g))
for k, v in topics.items():
    if len(v) != N: err.append(f"{k}: {len(v)} Begriffe statt {N}")
    names = [t.lower() for t, _, _ in v]
    if len(set(names)) != len(names): err.append(f"{k}: Begriff doppelt")
if err: sys.exit("\n".join(err))
old = [q for q in D["q"] if not q[1].startswith(MARK)]
new = []
for k, v in topics.items():
    for i, (t, d, g) in enumerate(v):
        rest = [x[0] for j, x in enumerate(v) if j != i]
        # feste, aber gemischte Auswahl der drei falschen Begriffe
        rest.sort(key=lambda x: hashlib.md5((k + "|" + t + "|" + x).encode()).hexdigest())
        new.append([idx[k], MARK + d + "?", t] + rest[:3] + [f"{t} = {g}"])
new.sort(key=lambda q: q[0])
D["q"] = old + new
out = json.dumps(D, ensure_ascii=False, separators=(",", ":"))
print(f"{len(topics)} Themen, {len(new)} Begriffs-Fragen, {len(old)} andere Fragen")
if "--check" in sys.argv:
    sys.exit(0 if out == F.read_text(encoding="utf-8") else "research-quiz.json ist veraltet: python3 tools/build_recherche_begriffe.py")
F.write_text(out, encoding="utf-8")
