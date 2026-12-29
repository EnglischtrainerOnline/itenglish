#!/usr/bin/env python3
"""Schlägt vorhandene Fragen für die Karten eines Bereichs vor. Aufruf: python3 tools/fragen/vorschlag.py lf2 "lf2.1~0=1" "lf2.1~1=2 1" ... (Karte=Themen). Immer selbst lesen und aussortieren."""
import json, re, sys, math, collections, pathlib
R = pathlib.Path(__file__).resolve().parent.parent.parent; a = sys.argv[1]
d = json.loads((R/"lernziele/lernziele.json").read_text(encoding="utf-8")); g = next(x for x in d["groups"] if x["id"] == a); D = {x["id"]: x for x in g["d"]}
P = {"core": "", "extra": "e", "history": "h"}; Q = {P[t["s"]]+str(t["n"]): t for t in json.loads((R/f"gateway/q-{g['c']}.json").read_text(encoding="utf-8"))["topics"]}
STOP = set("the a an and or of to in is are what which does mean for with on it that how do you who why when can i my this its their be by from at as one simple explain describe name common say basic".split())
st = lambda w: re.sub(r"(ing|ies|es|ed|s)$", "", w); W = lambda s: [st(w) for w in re.findall(r"[a-z0-9]+", s.lower()) if w not in STOP and len(w) > 1]
df = collections.Counter(w for t in Q.values() for q in t["q"] for w in set(W(q["q"]+" "+q["o"][q["a"]])))
used = collections.Counter()
for arg in sys.argv[2:]:
    k, ts = arg.split("="); did, i = k.split("~"); x = D[did]; ob = set(W(x["cards"][int(i)])); fa = set(W(" ".join(x.get("facts") or []))); L = []
    for t in ts.split():
        for j, q in enumerate(Q[t]["q"]):
            if re.search(r"translation|Translate|English (term|word) means|Complete the sentence|start a short talk|fits a short talk|invites a discussion|starting a short discussion|In the same plan|in this context|term best translates|Which verb fits|German term|Which word means", q["q"]): continue
            w = set(W(q["q"]+" "+q["o"][q["a"]])); s = sum(3/math.log(3+df[z]) for z in w & ob)+sum(1/math.log(3+df[z]) for z in w & fa)
            s += .5*(not re.match(r'What does "to |What is the German|Which word means|Translate', q["q"]))+.4*bool(re.match(r"Why|How|Which|A |Your|You ", q["q"])); s -= 1.2*used[(t, j)]
            L.append((s, t, j, q))
    L.sort(key=lambda z: -z[0]); out = []; seen = []; txt = set()
    for s, t, j, q in L:
        w = set(W(q["q"]+" "+q["o"][q["a"]]))
        if any(len(w & v) >= .7*min(len(w), len(v)) for v in seen if v and w): continue
        if q["q"].lower() in txt: continue
        txt.add(q["q"].lower()); seen.append(w); out.append((t, j, q)); used[(t, j)] += len(out) <= 14
        if len(out) >= 18: break
    print("#", k, x["cards"][int(i)]); print("\n".join(f"{t}.{j} {q['q'][:95]} = {q['o'][q['a']][:48]}" for t, j, q in out))
