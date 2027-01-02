#!/usr/bin/env python3
"""Seite Linux (gateway/#linux): Überblick, Distributionen, Befehlsbibliothek und Quizfragen (2.1.2027, Wunsch von Kip).
  tools/linux-fragen/befehle.txt    Befehle, die in jeder Familie gelten:   ## English | Deutsch      C Befehl | opens … (3. Person) | öffnet … [| Hinweis]
  tools/linux-fragen/familien.txt   Vergleich (M …, sechs Spalten) und Befehle nur für eine Familie (X deb|rh|suse|arch|alp|gen|ind, dann C-Zeilen)
  tools/linux-fragen/distros.txt    Distributionen (D …, D* = im Quiz)
  tools/linux-fragen/themen.txt     Quiz-Themen:  ## Titel | Bereich | Lernfelder | Quelle (-: 20 Q-Zeilen · distros · cmd: Gruppe mit demselben Titel · deb, rh …)   E D V(6) S(3) Q wie in tools/kali-fragen
  ->  gateway/linux-daten.json, gateway/linux-quiz.json (Quiz-Rubrik i, quiz/#i-t<nr>; Format wie history-quiz.json)
Trennzeichen ist überall „ ¦ “ (mit Leerzeichen), weil „|“ in Befehlen vorkommt. C* = zuerst lernen, C! = Vorsicht, löscht oder verändert viel.
Quiz zu Befehlen: die ersten zehn Zeilen einer Gruppe, je zwei Fragen („Which command …?“, „What does … do?“). Falsche Antworten kommen aus anderen Gruppen (Regel von Kip: antwortoptionen-notes).
Quiz zu Familien: die ersten zehn Zeilen des Vergleichs mit einem Befehl in dieser Familie; falsche Antworten = derselbe Auftrag in anderen Familien.
Neue Themen nur hinten anhängen: die Nummer steht in Links und in den Meilensteinen.
  python3 tools/build_linux.py [--check] [--zeigen]      Danach: build_topics.py (ruft build_punkte.mjs mit auf), build_search.py."""
import json, sys, pathlib, random, re
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); from optionen import nah
ROOT = pathlib.Path(__file__).resolve().parent.parent; SRC = ROOT/"tools/linux-fragen"
FAM = ["deb", "rh", "suse", "arch", "alp", "gen"]
WO = {"deb": "Debian and Ubuntu", "rh": "Fedora and RHEL", "suse": "openSUSE", "arch": "Arch Linux", "alp": "Alpine Linux", "gen": "Gentoo"}
err = []
def zeilen(n):
    for i, l in enumerate((SRC/n).read_text(encoding="utf-8").splitlines(), 1):
        l = l.strip()
        if l and not l.startswith("# "): k, x = l.split(" ", 1); yield f"{n}:{i}", k, [y.strip() for y in x.split(" ¦ ")]
def cmd(w, k, p):
    if len(p) not in (3, 4) or not all(p): err.append(f"{w}: Befehl | English | Deutsch [| Hinweis]")
    return [p[0], p[1], p[2], 1 if "*" in k else 2 if "!" in k else 0] + p[3:4]
G, M, X, D, T = [], [], {}, [], []
for w, k, p in zeilen("befehle.txt"):
    if k == "##": G.append({"t": p[0], "d": p[1], "c": []})
    else: G[-1]["c"].append(cmd(w, k, p))
for w, k, p in zeilen("familien.txt"):
    if k == "X": X[p[0]] = cur = []
    elif k[0] == "M":
        if len(p) != 8: err.append(f"{w}: 8 Teile erwartet, {len(p)} gefunden"); continue
        M.append([p[0], p[1], 1 if "*" in k else 0, p[2:]])
    else: cur.append(cmd(w, k, p))
for w, k, p in zeilen("distros.txt"):
    if len(p) != 9 or p[4] not in ("fest", "lts", "rolling") or p[1] not in FAM+["ind"]: err.append(f"{w}: Distribution unvollständig"); continue
    D.append({"n": p[0], "f": p[1], "u": p[2], "b": p[3], "r": p[4], "l": int(p[5]), "z": p[6], "e": p[7], "d": p[8], "q": "*" in k})
for w, k, p in zeilen("themen.txt"):
    if k == "##": T.append({"t": p[0], "c": p[1], "lf": p[2], "s_": p[3], "v": [], "s": [], "q": []}); continue
    t = T[-1]
    if k in ("E", "D"): t[k.lower()] = p[0]
    elif k == "V": t["v"].append(p[0]); p[0].count(" = ") == 1 or err.append(f"{w}: genau ein „ = “")
    elif k == "S": t["s"].append(p[0])
    elif k == "Q":
        if len(p) != 6 or not all(p): err.append(f"{w}: 6 Teile erwartet"); continue
        t["q"].append(p)
    else: err.append(f"{w}: unbekannte Zeile {k}")
for n, L in [("befehle", [c for g in G for c in g["c"]])] + list(X.items()):
    s = [c[0] for c in L]; [err.append(f"{n}: doppelt: {c}") for c in {c for c in s if s.count(c) > 1}]
code = lambda c: "`"+c+"`"
kopf = lambda c: re.sub(r"^(sudo|doas) ", "", c).split()[0]
def waehl(key, pool, n, lang):     # fest gemischt, Länge ähnlich wie die richtige Antwort
    r, out = random.Random("linux"+key), []
    L = sorted(pool, key=lambda y: abs(len(y)-lang))[:max(14, n)]; r.shuffle(L)
    for y in L:
        if all(y != o and not (nah(y, o) and " " in y and "`" not in y) for o in out): out.append(y)
        if len(out) == n: return out
    err.append(f"zu wenige falsche Antworten: {key}"); return out
hell = lambda c: not c.startswith("(") and c != "–"
for t in T:
    s = t["s_"]
    if len(t["v"]) != 6 or len(t["s"]) != 3 or "e" not in t or "d" not in t: err.append(f"{t['t']}: E, D, 6 V und 3 S nötig")
    if s == "distros":
        Z = [d for d in D if d["q"]]; rest = [d for d in D if not d["q"]]
        for d in Z:
            de = f"{d['n']} {d['d']}."
            andere = [o for o in rest if not nah(o["e"], d["e"]) and not (o["z"].split(", ")[0] == d["z"].split(", ")[0] and d["f"] == o["f"] and d["f"] != "deb")]
            t["q"] += [[f"Which distribution {d['e']}?", d["n"]] + waehl(d["n"], [o["n"] for o in andere], 3, len(d["n"])) + [de],
                       [f"Which sentence about {d['n']} is correct?", "It "+d["e"]] + waehl(d["n"]+"2", ["It "+o["e"] for o in andere], 3, len(d["e"])+3) + [de]]
    elif s == "cmd":
        g = [x for x in G if x["t"] == t["t"]]
        if not g: err.append(f"{t['t']}: keine Befehlsgruppe mit diesem Titel"); continue
        g = g[0]; t["g"] = G.index(g); eigen = {kopf(c[0]) for c in g["c"]}
        pool = [c for h in G if h is not g for c in h["c"][:10] if kopf(c[0]) not in eigen]
        for c in g["c"][:10]:
            P = [o for o in pool if not nah(o[1], c[1]) and not ("administrator rights" in c[1] and o[0].startswith("sudo "))]; de = f"{code(c[0])} {c[2]}."
            t["q"] += [[f"Which command {c[1]}?", code(c[0])] + waehl(c[0], [code(o[0]) for o in P], 3, len(c[0])+2) + [de],
                       [f"What does {code(c[0])} do?", "It "+c[1]] + waehl(c[0]+"2", ["It "+o[1] for o in P], 3, len(c[1])+3) + [de]]
    elif s in FAM:
        i = FAM.index(s); t["f"] = s; R = [m for m in M if hell(m[3][i])][:10]; rechts = {m[3][i] for m in R}
        rest = ["It "+m[0] for m in M if m not in R] + ["It "+c[1] for f in FAM if f != s for c in X[f]]
        for m in R:
            c = m[3][i]; de = f"{code(c)} {m[1]}."
            andere = list(dict.fromkeys(code(x) for j, x in enumerate(m[3]) if j != i and hell(x) and x not in rechts))
            t["q"] += [[f"Which command {m[0]} on {WO[s]}?", code(c)] + random.Random(s+c).sample(andere, 3) + [de],
                       [f"What does {code(c)} do on {WO[s]}?", "It "+m[0]] + waehl(s+c, [o for o in rest if not nah(o, m[0])], 3, len(m[0])+3) + [de]]
    elif s != "-": err.append(f"{t['t']}: Quelle {s} unbekannt")
    if len(t["q"]) != 20: err.append(f"{t['t']}: {len(t['q'])} statt 20 Fragen")
seen = {}
for o in ("history", "research", "gaming", "tutorial", "rfc", "original", "kali"):
    for q in json.loads((ROOT/f"gateway/{o}-quiz.json").read_text(encoding="utf-8"))["q"]: seen[(q[1].lower(), q[2].lower())] = o
Q = []
for i, t in enumerate(T):
    for p in t["q"]:
        k = (p[0].lower(), p[1].lower())
        if k in seen: err.append(f"Frage gibt es schon ({seen[k]}): {p[0]}")
        if len({y.lower() for y in p[1:5]}) != 4: err.append(f"Antworten nicht verschieden: {p[0]}")
        seen[k] = t["t"]; Q.append([i] + p)
if err: sys.exit("\n".join(err))
js = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
for d in D: del d["q"]
OUT = {"gateway/linux-daten.json": js({"v": 1, "g": G, "m": M, "x": X, "d": D, "t": [{y: t[y] for y in ("t", "c", "lf", "e", "d", "v", "s", "g", "f") if y in t} for t in T]}),
       "gateway/linux-quiz.json": js({"v": 1, "t": [{"t": t["t"], "c": t["c"]} for t in T], "q": Q})}
nb = {c[0] for g in G for c in g["c"]} | {c for m in M for c in m[3] if hell(c)} | {c[0] for L in X.values() for c in L}
print(f"Linux: {len(T)} Themen, {len(Q)} Fragen, {len(D)} Distributionen, {len(nb)} verschiedene Befehle")
if "--zeigen" in sys.argv: [print(" | ".join(map(str, q))) for q in Q]
if "--check" in sys.argv:
    bad = [f for f in OUT if not (ROOT/f).exists() or (ROOT/f).read_text(encoding="utf-8") != OUT[f]]
    sys.exit(f"veraltet: {', '.join(bad)} → python3 tools/build_linux.py" if bad else 0)
for f in OUT: (ROOT/f).write_text(OUT[f], encoding="utf-8")
