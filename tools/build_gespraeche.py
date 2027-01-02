#!/usr/bin/env python3
"""Seite Gespräche (gateway/#gespraeche, 2.1.2027, Wunsch von Kip): baut gateway/gespraeche.json aus tools/gespraeche/*.txt.
  lernfelder.txt, module.txt   ## Code aus dem Themenpool (LF3, BM-LF7, ZQ-KI …)
  recherche.txt                ## Bereich der Recherche-Themen (wie in gateway/dialogthemen/index.json)
  allgemein.txt                ## Baustein: begriff, thema ({t} = Begriff oder Thema), nachfrage, auftrag, wendung, aufbau, drei, oder, hilfe-<Art>
Zeile:  Art|English|Deutsch    Art: a Alltag · m Meinung · v Vergleich · k Erklären · w Was wäre, wenn · p Problem lösen · s Aussage (Pro & Contra) · e Entweder oder · r Rollenspiel
Kips Regel für Gesprächsfragen: keine IT-Erfahrung und keine IT-Stelle voraussetzen, kein „you“, zum Diskutieren statt nur Fakten abfragen. Das Skript hält an, wenn „you“ vorkommt (außer in den Redehilfen für Rollenspiele).
Die 100 Gesprächsfragen je Themenpool-Thema stehen NICHT hier: die Seite holt sie nach Zustimmung direkt aus Kips Google-Dokumenten (Feld q in topics.json).
  python3 tools/build_gespraeche.py [--check]      danach build_search.py"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent; SRC = ROOT/"tools/gespraeche"; OUT = ROOT/"gateway/gespraeche.json"
IX = json.loads((ROOT/"gateway/dialogthemen/index.json").read_text(encoding="utf-8"))
LF = [g[0] for g in IX["l"]]; AREA = list(dict.fromkeys(x[1] for x in IX["r"])); err, seen = [], {}
def read(name, keys=None):
    o, k = {}, None
    for n, l in enumerate((SRC/name).read_text(encoding="utf-8").splitlines(), 1):
        l = l.strip(); w = f"{name}:{n}"
        if not l: continue
        if l.startswith("## "):
            k = l[3:]; o[k] = []
            if keys and k not in keys: err.append(f"{w}: unbekannt: {k}")
            continue
        p = l.split("|")
        if len(p) != 3 or not p[1] or not p[2]: err.append(f"{w}: Art|English|Deutsch"); continue
        if keys and p[0] not in tuple("amvkwpser"): err.append(f"{w}: Art {p[0]!r}")
        if re.search(r"\b(you|your|yours)\b", p[1], re.I) and k != "hilfe-r": err.append(f"{w}: „you“ vermeiden: {p[1]}")
        if p[0] in tuple("amvkwp") and not p[1].endswith("?"): err.append(f"{w}: Frage ohne Fragezeichen")
        if p[0] == "e" and " or " not in p[1]: err.append(f"{w}: Entweder-oder ohne „or“")
        if not k.startswith("hilfe"):
            if p[1].lower() in seen: err.append(f"{w}: doppelt mit {seen[p[1].lower()]}")
            seen[p[1].lower()] = w
        o[k].append(p if p[0] else p[1:])
    return o
l = read("lernfelder.txt", LF); m = read("module.txt", LF); r = read("recherche.txt", AREA); g = read("allgemein.txt")
for k in LF:
    if k not in l and k not in m: err.append(f"fehlt: {k}")
for k in AREA:
    if k not in r: err.append(f"fehlt: {k}")
if err: print("\n".join(err)); sys.exit(1)
t = json.dumps({"v": 1, "l": {k: (l.get(k) or m[k]) for k in LF}, "r": r, "g": g}, ensure_ascii=False, separators=(",", ":")) + "\n"
n = sum(len(x) for d in (l, m, r) for x in d.values())
if "--check" in sys.argv:
    if not OUT.exists() or OUT.read_text(encoding="utf-8") != t: print("gateway/gespraeche.json nicht aktuell → python3 tools/build_gespraeche.py"); sys.exit(1)
else: OUT.write_text(t, encoding="utf-8")
print(f"Gespräche: {n} Karten in {len(LF)} Lernfeldern und Modulen und {len(AREA)} Recherche-Bereichen")
