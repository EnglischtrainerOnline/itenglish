#!/usr/bin/env python3
"""Baut die Fragen zu den Lernzielen: tools/fragen/<bereich>.txt -> lernziele/fragen/<bereich>.json, und trägt die fertigen Bereiche in lernziele.json ein ("fr").
Aufruf: python3 tools/build_fragen.py [--check]. Format der Textdateien: siehe Kopf von tools/fragen/lf1.txt."""
import json, re, sys, pathlib, hashlib
ROOT = pathlib.Path(__file__).resolve().parent.parent; CHECK = "--check" in sys.argv
D = json.loads((ROOT/"lernziele/lernziele.json").read_text(encoding="utf-8")); err = []; out = {}; new = 0
for f in sorted((ROOT/"tools/fragen").glob("*.txt")):
    # gr.1 = ein Grammatikstapel ohne Quiz: 10 neue Fragen je Karte. lf1 = ganzer Bereich: 20 je Karte
    sub = "." in f.stem; g = next(x for x in D["groups"] if x["id"] == f.stem.split(".")[0]); W = 10 if sub else 20
    cards = {d["id"]: d["cards"] for d in g["d"] if (d["id"] == f.stem if sub else d.get("k") != "w")}
    Q = {} if sub else {({"core":"","extra":"e","history":"h"}[t["s"]], t["n"]): t["q"] for t in json.loads((ROOT/f"gateway/q-{g['c']}.json").read_text(encoding="utf-8"))["topics"]}
    R = {}; cur = None
    for no, l in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        if not l.strip() or l[0] == "#": continue
        bad = lambda m: err.append(f"{f.name}:{no} {m}")
        if l[0] == "@":
            d, i = l[1:].split("~"); cur = R.setdefault(d, {})[i] = {"p": [], "n": [], "t": []}
            if d not in cards or int(i) >= len(cards[d]): bad("Karte gibt es nicht")
        elif l[:2] == "P ":
            for x in l[2:].split():
                a, b = x.split("."); s = a[0] if a[0] in "eh" else ""; q = Q.get((s, int(a.lstrip("eh"))))
                if not q or int(b) >= len(q): bad(f"Frage {x} gibt es nicht")
                cur["p"].append(x)
            if len(set(cur["p"])) != len(cur["p"]): bad("Frage doppelt")
        elif l[:2] == "N ":
            p = [x.strip() for x in l[2:].split("|")]; p[0] = p[0].replace("↵", "\n")   # ↵ im Text = neue Codezeile, Einrückung mit Leerzeichen
            if len(p) != 6 or len(set(x.lower() for x in p[1:5])) != 4: bad("Frage braucht 6 Teile und 4 verschiedene Antworten"); continue
            a = int(hashlib.md5((p[0]+(p[1] if sub else "")).encode()).hexdigest(), 16) % 4; o = p[2:5]; o.insert(a, p[1]); cur["n"].append([p[0], o, a, p[5]]); new += 1
        elif l[:2] == "A ":
            cur["t"] = [x.strip() for x in l[2:].split("|")]
            if len(cur["t"]) != 2: bad("Aufgabe braucht 2 Teile")
        else: bad("Zeile nicht verstanden")
    for d, c in cards.items():
        for i in range(len(c)):
            x = R.get(d, {}).get(str(i))
            if not x or len(x["p"])+len(x["n"]) != W or not x["t"]: err.append(f"{f.stem}: {d}~{i} braucht genau {W} Fragen und eine Aufgabe, hat {len(x['p'])+len(x['n']) if x else 0}")
    for d, y in R.items():
        for i, x in y.items():
            t = [n[0].lower() for n in x["n"]]
            for a in x["p"]:
                k, b = a.split("."); z = Q.get((k[0] if k[0] in "eh" else "", int(k.lstrip("eh"))))
                if z and int(b) < len(z): t.append(z[int(b)]["q"].lower())
            for u in {u for u in t if t.count(u) > 1 and not re.match(r"which (sentence|collocation|statement) is correct", u)}: err.append(f"{f.stem}: {d}~{i} Frage zweimal: {u}")
    N = [n for y in R.values() for x in y.values() for n in x["n"]]; lg = sum(len(n[1][n[2]]) > 5+1.15*max(len(o) for j, o in enumerate(n[1]) if j != n[2]) for n in N)
    if lg > len(N)*.12: err.append(f"{f.stem}: richtige Antwort zu oft deutlich die längste ({lg} von {len(N)})")
    out[f"lernziele/fragen/{f.stem}.json"] = json.dumps(R, ensure_ascii=False, separators=(",", ":"))+"\n"
if err: print(*err[:20], sep="\n"); sys.exit(1)
fr = sorted(f.stem for f in (ROOT/"tools/fragen").glob("*.txt"))
raw = (ROOT/"lernziele/lernziele.json").read_text(encoding="utf-8")
if D.get("fr") != fr:
    import re; r2 = re.sub(r'^\{"v":1,(?:"fr":\[[^\]]*\],)?', lambda m: '{"v":1,"fr":'+json.dumps(fr, separators=(",", ":"))+",", raw, count=1)
    assert json.loads(r2)["fr"] == fr; out["lernziele/lernziele.json"] = r2
stale = [p for p, s in out.items() if not (ROOT/p).exists() or (ROOT/p).read_text(encoding="utf-8") != s]
if not CHECK:
    (ROOT/"lernziele/fragen").mkdir(exist_ok=True)
    for p in stale: (ROOT/p).write_text(out[p], encoding="utf-8")
print(f"Lernziel-Fragen: {len(fr)} Bereiche, {new} neue Fragen, {len(stale)} {'veraltet' if CHECK else 'geschrieben'}")
if CHECK and stale: print("Bitte 'python3 tools/build_fragen.py' ausführen"); sys.exit(1)
