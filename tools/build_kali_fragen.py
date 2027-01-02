#!/usr/bin/env python3
"""Seite Kali Linux (gateway/#kali): Themen, Werkzeuge und Quizfragen (2.1.2027, Wunsch von Kip, Grundlage https://www.kali.org/tools/).
  tools/kali-fragen/teilNN.txt  ->  gateway/kali-themen.json (Themen, Werkzeuge, Wortschatz, Sprechaufgaben)
                                ->  gateway/kali-quiz.json   (Quiz-Rubrik y, quiz/#y-t<nr>; Format wie history-quiz.json)
Textdateien:  ## Thema | Bereich | Lernfelder      E englische Einführung      D dieselbe auf Deutsch      V english = Deutsch (6)      S Sprechaufgabe (3)
  W Name | Adresse bei kali.org/tools/ | finds … (3. Person Singular) | findet … (beide ohne Punkt)      8 Werkzeuge oder keines
  Q Frage | richtig | falsch | falsch | falsch | Erklärung auf Deutsch      4 Fragen mit Werkzeugen, 20 ohne
Aus jeder W-Zeile werden zwei Fragen: „Which tool finds …?“ und „What does … do?“; zusammen 20 Fragen je Thema.
Inhalt: nur, WOZU ein Werkzeug da ist, Recht, Schutz und Sprache; keine Anleitungen für Angriffe. Werkzeuge nur zum Täuschen, Tarnen, Überlasten oder Fernsteuern fremder Rechner fehlen absichtlich.
Neue Themen nur hinten anhängen: die Nummer eines Themas steht in Links und in den Meilensteinen.
  python3 tools/build_kali_fragen.py [--check] [--len]
Danach: build_topics.py (ruft build_punkte.mjs mit auf), build_search.py."""
import json, sys, pathlib, random, re
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); from optionen import nah, worte
ROOT = pathlib.Path(__file__).resolve().parent.parent
seen, err, T = {}, [], []
for o in ("history", "research", "gaming", "tutorial", "rfc", "original"):
    for q in json.loads((ROOT/f"gateway/{o}-quiz.json").read_text(encoding="utf-8"))["q"]: seen[(q[1].lower(), q[2].lower())] = o
for f in sorted((ROOT/"tools/kali-fragen").glob("*.txt")):
    for n, l in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        l = l.strip(); w = f"{f.name}:{n}"
        if not l: continue
        k, x = l.split(" ", 1); p = [y.strip() for y in x.split(" | ")]
        if k == "##": T.append({"t": p[0], "c": p[1], "lf": p[2], "v": [], "s": [], "w": [], "q": []}); continue
        t = T[-1]
        if k in "ED": t[k.lower()] = x
        elif k == "V":
            if x.count(" = ") != 1: err.append(f"{w}: Wortschatz braucht genau ein „ = “")
            t["v"].append(x)
        elif k == "S": t["s"].append(x)
        elif k == "W":
            if len(p) != 4 or not re.fullmatch(r"[a-z0-9-]+", p[1]): err.append(f"{w}: Name | adresse | english | Deutsch"); continue
            t["w"].append(p)
        elif k == "Q":
            if len(p) != 6 or not all(p): err.append(f"{w}: Zeile braucht 6 Teile (hat {len(p)})"); continue
            if len({y.lower() for y in p[1:5]}) != 4: err.append(f"{w}: Antworten nicht verschieden")
            t["q"].append(p)
        else: err.append(f"{w}: unbekannte Zeile")
Q, names, hand = [], {}, []
for i, t in enumerate(T):
    if (len(t["v"]), len(t["s"])) != (6, 3) or (len(t["w"]), len(t["q"])) not in ((8, 4), (0, 20)) or "e" not in t or "d" not in t: err.append(f"{t['t']}: Anzahl der Zeilen stimmt nicht")
    hand += t["q"]
    for k in t["w"]:
        if k[0] in names: err.append(f"{k[0]} doppelt: {names[k[0]]} / {t['t']}")
        names[k[0]] = t["t"]; hier = {x[1].lower() for x in t["q"]}; o = [y for z in T if z is not t for y in z["w"] if not nah(y[2], k[2]) and y[0].lower() not in hier]  # falsche Antworten nur aus anderen Themen (Regel von Kip, 2.1.2027)
        de = f"{k[0]} {k[3]}."
        a, b = ([y for y in random.Random(f"kali{k[0]}{z}").sample(sorted(o, key=lambda y: abs(len(y[2])-len(k[2])))[:len(o) if z == 1 else 24], 3)] for z in (1, 2))
        t["q"] = t["q"] + [[f"Which tool {k[2]}?", k[0]] + [y[0] for y in a] + [de],
                           [f"What is {k[0]}?" if k[2].startswith("is ") else f"What does {k[0]} do?", "It "+k[2]] + ["It "+y[2] for y in b] + [de]]
    for p in t["q"]:
        s = (p[0].lower(), p[1].lower())
        if s in seen: err.append(f"Frage mit derselben richtigen Antwort gibt es schon ({seen[s]}): {p[0]}")
        seen[s] = t["t"]; Q.append([i] + p)
if err: sys.exit("\n".join(err))
js = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
OUT = {"gateway/kali-themen.json": js({"v": 1, "t": [{y: t[y] for y in ("t", "c", "lf", "e", "d", "w", "v", "s")} for t in T]}),
       "gateway/kali-quiz.json": js({"v": 1, "t": [{"t": t["t"], "c": t["c"]} for t in T], "q": Q})}
print(f"Kali Linux: {len(T)} Themen, {len(names)} Werkzeuge, {len(Q)} Fragen")
if "--len" in sys.argv:
    lang = [p for p in hand if len(p[1]) > max(map(len, p[2:5])) + 5]
    print("richtige Antwort deutlich am längsten:", len(lang), "| am längsten:", sum(len(p[1]) > max(map(len, p[2:5])) for p in hand), "| am kürzesten:", sum(len(p[1]) < min(map(len, p[2:5])) for p in hand), "von", len(hand)); [print(" -", p[0], "|", p[1], "|", max(map(len, p[2:5]))-len(p[1])) for p in lang]
if "--check" in sys.argv:
    bad = [f for f in OUT if not (ROOT/f).exists() or (ROOT/f).read_text(encoding="utf-8") != OUT[f]]
    sys.exit(f"veraltet: {', '.join(bad)} → python3 tools/build_kali_fragen.py" if bad else 0)
for f in OUT: (ROOT/f).write_text(OUT[f], encoding="utf-8")
