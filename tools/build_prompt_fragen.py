#!/usr/bin/env python3
"""Quizfragen zu den Prompt-Seiten „Videospiele“ und „Tutorials“ (Kip, 31.12.2026: 20 Fragen je Thema).

  spiele     tools/spiele-fragen/*.txt     + gateway/gaming-prompts.json    -> gateway/gaming-quiz.json     (Quiz-Rubrik v, quiz/#v-t<nr>)
  tutorials  tools/tutorial-fragen/*.txt   + gateway/tutorial-prompts.json  -> gateway/tutorial-quiz.json   (Quiz-Rubrik w, quiz/#w-t<nr>; eingebaut am 1.1.2027)

Format der Ausgabe wie history-quiz.json: {v,t:[{t,c}],q:[[Themenindex,Frage,richtig,falsch,falsch,falsch,Erklärung]]}.
Textdateien:  "## Thema" (Name genau wie in der Prompt-Liste), dann N Zeilen  Frage | richtig | falsch | falsch | falsch | Erklärung auf Deutsch
Wichtig: Die Themen müssen in der Reihenfolge der Prompt-Liste und ohne Lücke geschrieben werden. In der Quiz-Datei stehen nur die fertigen Themen;
so ist die Nummer eines Themas im Quiz dieselbe wie auf der Prompt-Seite, und es gibt nie ein Thema ohne Fragen.
Geprüft wird auch: dieselbe Frage mit derselben richtigen Antwort darf nirgends zweimal vorkommen (auch nicht im Geschichts- oder Recherchequiz),
weil beide sonst in geloest.js dieselbe Kennung hätten.
  python3 tools/build_prompt_fragen.py spiele [--check | --offen]
Danach: build_topics.py, build_search.py, node tools/build_punkte.mjs (check_site.py meldet, was fehlt).
"""
import json, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SETS = {"spiele": ("tools/spiele-fragen", "gateway/gaming-prompts.json", "gateway/gaming-quiz.json"),
        "tutorials": ("tools/tutorial-fragen", "gateway/tutorial-prompts.json", "gateway/tutorial-quiz.json")}
N = 20
which = [a for a in sys.argv[1:] if not a.startswith("--")]
if len(which) != 1 or which[0] not in SETS: sys.exit("Aufruf: build_prompt_fragen.py spiele|tutorials [--check|--offen]")
src, plist, outf = SETS[which[0]]
T = json.loads((ROOT/plist).read_text(encoding="utf-8"))
order = [x["t"] for x in T]
seen = {}
for other in ("gateway/history-quiz.json", "gateway/research-quiz.json", "gateway/gaming-quiz.json", "gateway/tutorial-quiz.json"):
    p = ROOT/other
    if other == outf or not p.exists(): continue
    for q in json.loads(p.read_text(encoding="utf-8"))["q"]: seen[(q[1].lower(), q[2].lower())] = other
err, topics, cur = [], {}, None
for f in sorted((ROOT/src).glob("*.txt")):
    for n, l in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        l = l.strip(); w = f"{f.name}:{n}"
        if not l or (l.startswith("#") and not l.startswith("## ")): continue
        if l.startswith("## "):
            cur = l[3:].strip()
            if cur not in order: err.append(f"{w}: Thema unbekannt: {cur}")
            if cur in topics: err.append(f"{w}: Thema doppelt: {cur}")
            topics[cur] = []; continue
        p = [x.strip() for x in l.split(" | ")]
        if len(p) != 6 or not all(p) or cur is None: err.append(f"{w}: Zeile braucht 6 Teile (hat {len(p)})"); continue
        if len({x.lower() for x in p[1:5]}) != 4: err.append(f"{w}: Antworten nicht verschieden")
        if not p[0].endswith("?"): err.append(f"{w}: Frage ohne Fragezeichen")
        k = (p[0].lower(), p[1].lower())
        if k in seen: err.append(f"{w}: Frage mit derselben richtigen Antwort gibt es schon ({seen[k]}): {p[0]}")
        seen[k] = w; topics[cur].append(p)
for k, v in topics.items():
    if len(v) != N: err.append(f"{k}: {len(v)} Fragen statt {N}")
done = [t for t in order if t in topics]
if done != order[:len(done)]: err.append("Themen nicht in der Reihenfolge der Prompt-Liste ohne Lücke; als Nächstes fehlt: " + next(t for t in order if t not in topics))
if err: sys.exit("\n".join(err))
if "--offen" in sys.argv:
    rest = order[len(done):]; print(len(rest), "Themen offen:"); print("\n".join(rest)); sys.exit(0)
D = {"v": 1, "t": [{"t": x["t"], "c": x["c"]} for x in T[:len(done)]], "q": [[i] + p for i, t in enumerate(done) for p in topics[t]]}
out = json.dumps(D, ensure_ascii=False, separators=(",", ":"))
print(f"{which[0]}: {len(done)} von {len(order)} Themen mit {N} Fragen, {len(D['q'])} Fragen")
F = ROOT/outf
if "--check" in sys.argv:
    sys.exit(0 if F.exists() and out == F.read_text(encoding="utf-8") else f"{outf} ist veraltet: python3 tools/build_prompt_fragen.py {which[0]}")
F.write_text(out, encoding="utf-8")
