#!/usr/bin/env python3
"""Fragen auf A1 und C1–C2 zu jedem Themenpool-Thema (2.1.2027): tools/niveau-fragen/<lf>.txt -> gateway/niveau/<LF>.json und gateway/niveau/index.json.
Aufruf: python3 tools/build_niveau.py [--check], danach python3 tools/build_topics.py (Themenseiten, Meilensteine, punkte/).
Format: siehe Kopf von tools/niveau-fragen/lf1.txt. Ein Lernfeld muss vollständig sein: je Thema 5 Fragen A (A1) und 5 Fragen C (C1–C2).
Benutzt von: quiz/quiz.js (Codes t-lf1-c3a und t-lf1-c3c), seitenpunkte.js, gateway/heute.js (Mikrolernen), Themenseiten, meilensteine/. Die Tests und der Prüfungstrainer benutzen diese Fragen nicht."""
import json, sys, pathlib, hashlib
ROOT = pathlib.Path(__file__).resolve().parent.parent; CHECK = "--check" in sys.argv; W = 5
err, out, done, total = [], {}, [], 0
ALL = {}   # Frage + richtige Antwort -> Stelle: keine Frage steht in zwei Lernfeldern, sonst gilt sie beim Lösen doppelt als gelöst (2.1.2027)
LFS = {p.stem[2:].lower(): p for p in (ROOT/"gateway").glob("q-*.json")}
for f in sorted((ROOT/"tools/niveau-fragen").glob("*.txt")):
    p = LFS.get(f.stem)
    if not p: err.append(f"{f.name}: Lernfeld gibt es nicht"); continue
    D = json.loads(p.read_text(encoding="utf-8")); T = {t["s"][0]+str(t["n"]): t for t in D["topics"]}
    old = {q["q"].lower() for t in D["topics"] for q in t["q"]}; R = {}; cur = None; seen = set()
    for no, l in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        if not l.strip() or l[0] == "#": continue
        bad = lambda m: err.append(f"{f.name}:{no} {m}")
        if l[0] == "@":
            if l[1:] not in T or l[1:] in R: bad("Thema gibt es nicht oder steht zweimal da")
            cur = R.setdefault(l[1:], {"a": [], "c": []}); continue
        if l[:2] not in ("A ", "C "): bad("Zeile nicht verstanden"); continue
        x = [y.strip() for y in l[2:].split("|")]
        if len(x) != 6 or not all(x) or len({y.lower() for y in x[1:5]}) != 4: bad("Frage braucht 6 Teile und 4 verschiedene Antworten"); continue
        if x[0].lower() in old or (x[0]+x[1]).lower() in seen: bad("Frage gibt es schon")
        w = ALL.setdefault((x[0].lower(), x[1].lower()), f"{f.name}:{no}")
        if w != f"{f.name}:{no}": bad(f"Frage steht schon in {w}")
        seen.add((x[0]+x[1]).lower()); a = int(hashlib.md5(x[0].encode()).hexdigest(), 16) % 4; o = x[2:5]; o.insert(a, x[1])
        cur[l[0].lower()].append({"q": x[0], "o": o, "a": a, "e": x[5]})
    for k in T:
        for v in "ac":
            n = len(R.get(k, {}).get(v, []))
            if n != W: err.append(f"{f.name}: @{k} braucht {W} Fragen {v.upper()}, hat {n}")
    for k, r in R.items():   # Regel von Kip: Was im Thema (auf diesem Niveau) irgendwo richtig ist, steht dort nie als falsche Antwort
        for v in "ac":
            right = {q["o"][q["a"]].lower() for q in r[v]}
            for q in r[v]:
                for i, o in enumerate(q["o"]):
                    if i != q["a"] and o.lower() in right: err.append(f"{f.name}: @{k} {v.upper()} „{q['q']}“: „{o}“ ist anderswo im Thema richtig")
    for v in "ac":
        N = [q for t in R.values() for q in t[v]]; total += len(N)
        lg = sum(len(q["o"][q["a"]]) > 5+1.15*max(len(o) for i, o in enumerate(q["o"]) if i != q["a"]) for q in N)
        if lg > len(N)*.15: err.append(f"{f.name}: richtige Antwort zu oft deutlich die längste ({v.upper()}: {lg} von {len(N)})")
        print(f"{D['lf']} {v.upper()}: {len(N)} Fragen, richtige Antwort deutlich die längste: {lg}")
    out[f"gateway/niveau/{D['lf']}.json"] = json.dumps({"lf": D["lf"], "topics": [{"s": t["s"], "n": t["n"], "v": v, "t": t["t"], "q": R[k][v]} for k, t in T.items() if k in R for v in "ac"]}, ensure_ascii=False, separators=(",", ":"))+"\n"
    done.append(D["lf"])
if err: print(*err[:25], sep="\n"); sys.exit(1)
out["gateway/niveau/index.json"] = json.dumps({"lfs": sorted(done)}, separators=(",", ":"))+"\n"
stale = [p for p, s in out.items() if not (ROOT/p).exists() or (ROOT/p).read_text(encoding="utf-8") != s]
if not CHECK:
    (ROOT/"gateway/niveau").mkdir(exist_ok=True)
    for p in stale: (ROOT/p).write_text(out[p], encoding="utf-8")
print(f"Niveau-Fragen: {len(done)} Lernfelder, {total} Fragen, {len(stale)} {'veraltet' if CHECK else 'geschrieben'}")
if CHECK and stale: sys.exit(1)
