#!/usr/bin/env python3
"""Baut die Daten für die Themen-Dialoge im Dialogtrainer: ein Dialog für jedes Themenpool-Thema und jedes Recherche-Thema.

Aufruf:  python3 tools/build_dialog_topics.py            schreibt gateway/dialogthemen/*.json
         python3 tools/build_dialog_topics.py --check    schreibt nichts, meldet nur, ob etwas veraltet ist (für tools/check_site.py)
         python3 tools/build_dialog_topics.py --stats    zeigt zusätzlich Themen mit wenig Material

Quellen: topics.json, q-*.json, lexicon.json, lexplus-*.json, research-quiz.json, research-info.json. Nichts in gateway/dialogthemen/ von Hand ändern.
Die Rahmensätze (Begrüßung, Reaktionen, Rückmeldungen, Rollen) stehen in gateway/dialogthemen.js.

index.json    {l:[[Kennung, deutscher Name, Gruppe, [[s,n,Titel], …]], …], r:[[Titel, Bereich, Kurzname], …]}
<LF>.json     {w:[[Begriff, Deutsch, Erklärung englisch ("It is …"), Erklärung deutsch, [falsche Begriffe]], …], t:{"core-1":{w:[Nummern in w], q:[[Frage, richtig, [falsch …], Hinweis], …]}}}
research.json ebenso, t nach Kurzname, dazu i:[Erklärung englisch, deutsch]; Hinweise dort auf Deutsch"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
G, OUT = ROOT/"gateway", ROOT/"gateway/dialogthemen"
CHECK, STATS = "--check" in sys.argv, "--stats" in sys.argv
NW, NQ = 8, 12                       # Begriffe und Fragen pro Thema
# Themen, Fragen und die Zuordnung Begriff -> Thema kommen aus build_topics.py (der Teil vor dem Seitenbau, er schreibt nichts)
src = (ROOT/"tools/build_topics.py").read_text(encoding="utf-8").split("# ---------- Seitenbau")[0]
B = {"__file__": str(ROOT/"tools/build_topics.py"), "__name__": "build_topics"}
exec(compile(src.replace("NQ, NT = 5, 12", "NQ, NT = 5, 30"), "build_topics.py", "exec"), B)
load, slug = B["load"], B["slug"]
LEX, CAT = {}, {}
for l in load("gateway/lexicon.json")["lfs"]:
    LEX[l["id"]] = load(f"gateway/lexplus-{l['id']}.json")["d"]
    for c in l["cats"]:
        for t in c["t"]: CAT.setdefault(t[0], set()).add(l["id"]+c["c"])
ALL = {}
for d in LEX.values():
    for k, v in d.items(): ALL.setdefault(k, v)

def first(s): return re.split(r"(?<=[.!?])\s+(?=[A-ZÄÖÜ])", s.strip())[0]
def neutral(name, text):
    """'A LAN is a network …' -> 'It is a network …', damit die Erklärung den Begriff nicht verrät. None, wenn der Satz nicht so gebaut ist."""
    s = first(text); m = re.match(r"^(?:an? |the )?"+re.escape(name)+r"(?: \([^)]*\))? (is|are|means) ", s, re.I)
    if not m: return None
    v = m.group(1).lower(); r = {"is": "It is ", "are": "They are ", "means": "It means "}[v]+s[m.end():]
    return r if 35 <= len(r) <= 190 and name.lower() not in r.lower() and r.endswith(".") else None
# Verbindungswörter und Redewendungen sind keine Fachbegriffe; "A record" steckt auch in "a record of …"
NOTERM = set("for example|in addition|need to know|user need|warning sign|for instance|as well as|in general|on the other hand|as a result|in contrast".split("|"))
def entry(p, lf, title=""):
    if p[0].lower() in NOTERM or p[0] == "A record" and "DNS" not in title: return None
    x = (LEX.get(lf) or LEX.get(lf.split("-")[0]) or {}).get(p[0]) or ALL.get(p[0])
    if not x: return None
    en, de = neutral(p[0], x[0]), first(x[1])
    return [p[0], p[1], en, de] if en and len(de) < 260 and not re.search(r"\b(phrase|expression) (that|for|used)|linking word", en) else None
def distinct(es):
    """fast gleiche Begriffe nur einmal (AI Act / EU AI Act)"""
    out = []
    for x in es:
        if not any(x[1].lower() == y[1].lower() or ((a := bag(x[0])) <= (b := bag(y[0])) or b <= a) and len(bag(x[2]) & bag(y[2])) >= .5*min(len(bag(x[2])), len(bag(y[2]))) for y in out): out.append(x)
    return out
STOP = set("it is are they means a an the of for to in on and or that which with from by as you your can be so its into other more one two not how what when used use uses such has have this their them at between example".split())
def bag(s): return {re.sub(r"(ing|ed|es|s)$", "", w) for w in re.findall(r"[a-z]{3,}", s.lower()) if w not in STOP}
def differs(a, b):
    """b taugt als falsche Erklärung für a: anderes Teilgebiet, kaum gemeinsame Wörter, keine verwandten Namen"""
    if a[1].lower() == b[1].lower() or CAT.get(a[0], set()) & CAT.get(b[0], set()): return False
    if a[0].lower() in b[2].lower() or b[0].lower() in a[2].lower(): return False
    na, nb, x, y = bag(a[0]), bag(b[0]), bag(a[2]), bag(b[2])
    return not (na & nb or na & y or nb & x) and len(x & y) <= 1
def wrong(i, W, near):
    out = []
    for j in near+[(i*7+k*13+5) % len(W) for k in range(len(W))]:
        if j != i and j not in out and differs(W[i], W[j]): out.append(j)
        if len(out) == 3: break
    return out

# Nur Fragen, die auch ein Mensch im Gespräch so stellen kann
NOT = re.compile(r"of these|following|German|sentence|statement|best describes|_{2,}|phrase|Situation|\bnot\b|\n|spell|abbreviat|\bword\b|below|shown|e-?mail (opening|closing)|\btrue\b|\bfits?\b|tense|opening|preposition|\bcorrect\b|expression|translat|polite|\bmore formal", re.I)
def usable(q, right, bad):
    return bool(re.match(r"(What|Which|Why|How|When|Who|Where)\b", q) and q.endswith("?") and q.count("?") == 1 and len(q) <= 125 and not NOT.search(q)
        and all(2 < len(o) <= 105 and re.search(r"[A-Za-z]{2}|\d", o) for o in [right]+bad) and not re.search(r"\b(all|none|both) of\b", " ".join([right]+bad), re.I))
def spread(l, n): return l if len(l) <= n else [l[int(i*len(l)/n)] for i in range(n)]

FILES, thin = {}, []
def pack(name, rows):
    """rows: [(Schlüssel, [Begriff-Einträge], [Fragen], Zusatz)]"""
    W, pos, T = [], {}, {}
    for _, es, _, _ in rows:
        for x in es:
            if x[0] not in pos: pos[x[0]] = len(W); W.append(x)
    near = {i: [] for i in range(len(W))}
    for k, es, qs, more in rows:
        ids = [pos[x[0]] for x in es]; T[k] = {"w": ids, "q": qs, **more}
        for i in ids: near[i] += [j for j in ids if j not in near[i]]
    FILES[name] = {"w": [w+[wrong(i, W, near[i])] for i, w in enumerate(W)], "t": T}

index = {"l": [], "r": []}
SHELF = dict(B["SHELF"])
for lf, ts in B["BY"].items():
    rows = []
    for t in ts:
        es = distinct(x for p in B["TERMS"][id(t)] if (x := entry(p, lf, t["t"])))[:NW]; qs = []
        for q in B["questions"](t):
            r = q["o"][q["a"]]; w = [o for i, o in enumerate(q["o"]) if i != q["a"]]
            if usable(q["q"], r, w): qs.append([q["q"], r, w, q.get("e", "")])
        if len(es) < 3 and len(qs) < 6 or len(qs) < 3: thin.append((lf, t["s"], t["n"], t["t"], len(es), len(qs)))
        rows.append((f"{t['s']}-{t['n']}", es, spread(qs, NQ), {}))
    pack(lf, rows)
    index["l"].append([lf, B["DE"].get(lf) or B["META"][lf], SHELF[B["path"](lf)], [[t["s"], t["n"], t["t"]] for t in ts]])
order = list(SHELF.values()); index["l"].sort(key=lambda x: order.index(x[2]))

rq, info, rows = load("gateway/research-quiz.json"), load("gateway/research-info.json")["d"], []
P = [p for p in dict.fromkeys(sum(B["LEX"].values(), [])) if len(p[0]) > 2 and p[0].lower() != p[1].lower()]
for i, t in enumerate(rq["t"]):
    raw = [r for r in rq["q"] if r[0] == i]
    c = B["grams"]({"t": t["t"], "lf": "", "s": "", "n": 0})
    for r in raw:                                      # Begriffe suchen, die in den Quizfragen des Themas vorkommen
        for part in (r[1], r[2], info[t["t"]][0]):
            w = B["words"](part)
            for x in re.findall(r"[A-Z0-9][A-Z0-9/.-]+", part): c["^"+x] += 1
            for n in range(1, 6):
                for k in range(len(w)-n+1): c[" ".join(w[k:k+n])] += 1
    seen, es = set(), []
    for p in sorted((p for p in P if B["hits"](p[0], c) and (" " in p[0] or p[0].isupper())), key=lambda p: (-B["hits"](p[0], c), p[0])):
        if p[0].lower() not in seen and p[0].lower() != t["t"].lower() and (x := entry(p, "")): seen.add(p[0].lower()); es.append(x)
    qs = [[r[1], r[2], r[3:6], r[6]] for r in raw if usable(r[1], r[2], r[3:6])]
    k = slug(t["t"]); rows.append((k, distinct(es)[:NW], qs, {"i": info[t["t"]][:2]})); index["r"].append([t["t"], t["c"], k])
    if len(qs) < 4: thin.append(("research", t["t"], len(es), len(qs)))
assert len({r[0] for r in rows}) == len(rows), "zwei Recherche-Themen mit demselben Kurznamen"
pack("research", rows); FILES["index"] = index

old, stale = {f.stem for f in OUT.glob("*.json")}, []
for n, d in FILES.items():
    s, f = json.dumps(d, ensure_ascii=False, separators=(",", ":"))+"\n", OUT/f"{n}.json"
    if not f.exists() or f.read_text(encoding="utf-8") != s:
        stale.append(n)
        if not CHECK: OUT.mkdir(exist_ok=True); f.write_text(s, encoding="utf-8")
for n in old-set(FILES):
    stale.append(n)
    if not CHECK: (OUT/f"{n}.json").unlink()
if STATS:
    for x in thin: print("wenig Material:", x)
print(f"{sum(len(l[3]) for l in index['l'])} Themenpool-Themen, {len(index['r'])} Recherche-Themen, {len(stale)} Dateien {'veraltet' if CHECK else 'geschrieben'}")
if CHECK and stale: sys.exit(1)
