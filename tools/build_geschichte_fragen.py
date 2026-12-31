#!/usr/bin/env python3
"""Zusätzliche Fragen für das Geschichtsquiz: tools/geschichte-fragen/*.txt -> gateway/history-quiz.json.

Ziel (Kip, 31.12.2026): 20 Fragen je Thema. Die ersten BASE Fragen (3 je Thema) sind die alten und bleiben unverändert an ihrem Platz;
alles dahinter schreibt dieses Skript neu (je Thema N neue Fragen aus den Textdateien). Mehrfaches Ausführen ändert nichts.
Zeile:  Frage | richtig | falsch | falsch | falsch | Erklärung auf Deutsch
  python3 tools/build_geschichte_fragen.py            schreiben
  python3 tools/build_geschichte_fragen.py --check    nur prüfen
  python3 tools/build_geschichte_fragen.py --offen    Themen, die noch keine neuen Fragen haben
Danach: build_topics.py, build_search.py, node tools/build_punkte.mjs (check_site.py meldet, was fehlt).
"""
import json, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE, N = 669, 17
F = ROOT/"gateway/history-quiz.json"
D = json.loads(F.read_text(encoding="utf-8"))
idx = {x["t"]: i for i, x in enumerate(D["t"])}
old = D["q"][:BASE]
have = {(q[0], q[1].lower()) for q in old}
err, topics, cur = [], {}, None
for f in sorted((ROOT/"tools/geschichte-fragen").glob("*.txt")):
    for n, l in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        l = l.strip(); w = f"{f.name}:{n}"
        if not l or (l.startswith("#") and not l.startswith("## ")): continue
        if l.startswith("## "):
            cur = l[3:].strip()
            if cur not in idx: err.append(f"{w}: Thema unbekannt: {cur}")
            if cur in topics: err.append(f"{w}: Thema doppelt: {cur}")
            topics[cur] = []; continue
        p = [x.strip() for x in l.split(" | ")]
        if len(p) != 6 or not all(p) or cur is None: err.append(f"{w}: Zeile braucht 6 Teile (hat {len(p)})"); continue
        if len({x.lower() for x in p[1:5]}) != 4: err.append(f"{w}: Antworten nicht verschieden")
        if not p[0].endswith("?"): err.append(f"{w}: Frage ohne Fragezeichen")
        k = (idx.get(cur, -1), p[0].lower())
        if k in have: err.append(f"{w}: Frage gibt es schon: {p[0]}")
        have.add(k); topics[cur].append(p)
for k, v in topics.items():
    if len(v) != N: err.append(f"{k}: {len(v)} Fragen statt {N}")
if err: sys.exit("\n".join(err))
if "--offen" in sys.argv:
    rest = [t["t"] for t in D["t"] if t["t"] not in topics]; print(len(rest), "Themen offen:"); print("\n".join(rest)); sys.exit(0)
new = [[idx[k]] + p for k, v in topics.items() for p in v]
new.sort(key=lambda q: q[0])
D["q"] = old + new
out = json.dumps(D, ensure_ascii=False, separators=(",", ":"))
print(f"{len(topics)} von {len(D['t'])} Themen mit 20 Fragen, {len(new)} neue Fragen, {len(old)} alte")
if "--check" in sys.argv:
    sys.exit(0 if out == F.read_text(encoding="utf-8") else "history-quiz.json ist veraltet: python3 tools/build_geschichte_fragen.py")
F.write_text(out, encoding="utf-8")
