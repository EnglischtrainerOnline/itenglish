#!/usr/bin/env python3
"""Seite RFC-Index (gateway/#rfc): Themen und Quizfragen (2.1.2027, Wunsch von Kip).
  tools/rfc-fragen/teilNN.txt  ->  gateway/rfc-themen.json (Themen, wichtige RFCs, Wortschatz, Sprechaufgaben)
                               ->  gateway/rfc-quiz.json   (Quiz-Rubrik x, quiz/#x-t<nr>; Format wie history-quiz.json)
Textdateien:  ## Thema | Bereich | Lernfelder      E englische Einführung      D dieselbe auf Deutsch      V english = Deutsch (6)      S Sprechaufgabe (3)
  K Nummer | Kurztitel | how/what/why … (Nebensatz) | wie/was/warum … (10 wichtige RFCs)
  W Nummer | Kurztitel (6 aktuelle RFCs, die nur als falsche Antworten dienen; Regel von Kip, 2.1.2027: Was irgendwo richtig ist, ist nie eine falsche Antwort, und veraltete Nummern sind nie Antworten zum Ablenken)
  Q Frage | richtig | falsch | falsch | falsch | Erklärung auf Deutsch (10 Fragen)
Aus jeder K-Zeile wird eine Frage „Which RFC do you open to find out …?“; zusammen 20 Fragen je Thema.
Neue Themen nur hinten anhängen: die Nummer eines Themas steht in Links und in den Meilensteinen.
Geprüft wird auch, ob jedes RFC im Verzeichnis (gateway/rfc-index.json) steht, und es kommt eine Warnung, wenn eines inzwischen ersetzt wurde: dann K-Zeile und Fragen anpassen.
  python3 tools/build_rfc_fragen.py [--check]
Danach: build_topics.py (ruft build_punkte.mjs mit auf), build_search.py."""
import json, sys, pathlib, random, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
IDX = {r[0]: r for r in json.loads((ROOT/"gateway/rfc-index.json").read_text(encoding="utf-8"))["e"]}
# Bewusst noch dabei, obwohl ersetzt (Geschichte oder noch im Einsatz)
ALT = {675, 3, 5246}
MON = "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split()
seen, err, T = {}, [], []
for o in ("history", "research", "gaming", "tutorial"):
    for q in json.loads((ROOT/f"gateway/{o}-quiz.json").read_text(encoding="utf-8"))["q"]: seen[(q[1].lower(), q[2].lower())] = o
for f in sorted((ROOT/"tools/rfc-fragen").glob("*.txt")):
    for n, l in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        l = l.strip(); w = f"{f.name}:{n}"
        if not l: continue
        k, x = l.split(" ", 1); p = [y.strip() for y in x.split(" | ")]
        if k == "##": T.append({"t": p[0], "c": p[1], "lf": p[2], "v": [], "s": [], "k": [], "w": [], "q": []}); continue
        t = T[-1]
        if k in "ED": t[k.lower()] = x
        elif k == "V":
            if x.count(" = ") != 1: err.append(f"{w}: Wortschatz braucht genau ein „ = “")
            t["v"].append(x)
        elif k == "S": t["s"].append(x)
        elif k == "K":
            if len(p) != 4: err.append(f"{w}: 4 Teile"); continue
            z = int(p[0])
            if z not in IDX: err.append(f"{w}: RFC {z} steht nicht im Verzeichnis")
            elif len(IDX[z]) > 4 and IDX[z][4] and z not in ALT: print(f"Achtung {w}: RFC {z} ist ersetzt durch {IDX[z][4]}")
            t["k"].append([z] + p[1:])
        elif k == "W":
            z = int(p[0])
            if len(p) != 2 or z not in IDX: err.append(f"{w}: RFC {z} steht nicht im Verzeichnis oder Zeile falsch")
            elif IDX[z][3] == "H" or len(IDX[z]) > 4 and IDX[z][4]: print(f"Achtung {w}: RFC {z} (falsche Antwort) ist nicht mehr aktuell, bitte ersetzen")
            t["w"].append([z, p[1]])
        elif k == "Q":
            if len(p) != 6 or not all(p): err.append(f"{w}: Zeile braucht 6 Teile (hat {len(p)})"); continue
            if len({y.lower() for y in p[1:5]}) != 4: err.append(f"{w}: Antworten nicht verschieden")
            if not p[0].endswith("?"): err.append(f"{w}: Frage ohne Fragezeichen")
            t["q"].append(p)
        else: err.append(f"{w}: unbekannte Zeile")
Q, nums = [], {}
for i, t in enumerate(T):
    if (len(t["v"]), len(t["s"]), len(t["k"]), len(t["w"]), len(t["q"])) != (6, 3, 10, 6, 10) or "e" not in t or "d" not in t: err.append(f"{t['t']}: Anzahl der Zeilen stimmt nicht")
    name = lambda k: f"RFC {k[0]}: {k[1]}"
    for k in t["k"]:
        if k[0] in nums: err.append(f"RFC {k[0]} doppelt: {nums[k[0]]} / {t['t']}")
        nums[k[0]] = t["t"]
        wrong = random.Random(f"rfc{k[0]}").sample(t["w"], 3); d = IDX[k[0]][2] if k[0] in IDX else 190001
        t["q"].append([f"Which RFC do you open to find out {k[2]}?", name(k)] + [name(y) for y in wrong] + [f"RFC {k[0]} ({MON[d%100-1]} {d//100}) erklärt, {k[3]}."])
    for p in t["q"]:
        s = (p[0].lower(), p[1].lower())
        if s in seen: err.append(f"Frage mit derselben richtigen Antwort gibt es schon ({seen[s]}): {p[0]}")
        seen[s] = t["t"]; Q.append([i] + p)
for t in T:
    for y in t["w"]:
        if y[0] in nums: err.append(f"{t['t']}: RFC {y[0]} ist falsche Antwort, aber bei „{nums[y[0]]}“ eine richtige")
    R = {p[1].lower() for p in t["q"]}
    err += [f"{t['t']}: „{x}“ ist hier falsch, aber bei einer anderen Frage des Themas richtig: {p[0]}" for p in t["q"] for x in p[2:5] if x.lower() in R]
if err: sys.exit("\n".join(err))
js = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
OUT = {"gateway/rfc-themen.json": js({"v": 1, "t": [{y: t[y] for y in ("t", "c", "lf", "e", "d", "k", "v", "s")} for t in T]}),
       "gateway/rfc-quiz.json": js({"v": 1, "t": [{"t": t["t"], "c": t["c"]} for t in T], "q": Q})}
print(f"RFC-Index: {len(T)} Themen, {len(nums)} wichtige RFCs, {len(Q)} Fragen")
if "--len" in sys.argv:
    L = [p for p in Q if not p[1].startswith("Which RFC do you open")]
    lang = [p for p in L if len(p[2]) > max(map(len, p[3:6])) + 5]
    print("richtige Antwort deutlich am längsten:", len(lang), "| am längsten:", sum(len(p[2]) > max(map(len, p[3:6])) for p in L), "von", len(L)); [print(" -", p[1], "|", p[2], "|", max(map(len, p[3:6]))) for p in lang]
if "--check" in sys.argv:
    bad = [f for f in OUT if not (ROOT/f).exists() or (ROOT/f).read_text(encoding="utf-8") != OUT[f]]
    sys.exit(f"veraltet: {', '.join(bad)} → python3 tools/build_rfc_fragen.py" if bad else 0)
for f in OUT: (ROOT/f).write_text(OUT[f], encoding="utf-8")
