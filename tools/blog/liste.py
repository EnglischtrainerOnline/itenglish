#!/usr/bin/env python3
"""Holt die öffentliche Liste der selbst erstellten Blogbeiträge vom Google-Skript (tools/blog/Code.gs) nach blog/gen/liste.json.
Läuft alle 15 Minuten auf GitHub (.github/workflows/blog-liste.yml). Ohne SERVER in blog/gen/gen.js passiert nichts.
Nur Codes, deren Thema es im Gateway gibt, kommen in die Liste; der Text eines Beitrags entsteht immer erst im Browser aus dem Material des Gateways.
Jeder Beitrag nur einmal: ein Eintrag je Thema (der älteste bleibt), und keiner zu einem Thema, das schon einen Beitrag in der Bibliothek hat ("x" in blog/gen/index.json)."""
import json, pathlib, re, sys, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
m = re.search(r'^var SERVER="(https://script\.google\.com/macros/s/[\w-]+/exec)";', (ROOT/"blog/gen/gen.js").read_text(encoding="utf-8"), re.M)
if not m: print("No server set in blog/gen/gen.js: nothing to do."); sys.exit(0)
with urllib.request.urlopen(m.group(1), timeout=60) as r: data = json.loads(r.read().decode("utf-8"))
if not data.get("ok") or not isinstance(data.get("list"), list): sys.exit("Unexpected answer of the server")
D, G = json.loads((ROOT/"gateway/dialogthemen/index.json").read_text(encoding="utf-8")), json.loads((ROOT/"blog/gen/index.json").read_text(encoding="utf-8"))
T = {f"{l[0].lower()}-{x[0][0]}{x[1]}" for l in D["l"] for x in l[3]}; R = {r[2] for r in D["r"]}; U = {str(g[0]) for g in G["g"]}; W = {w[0] for w in G["w"]}
out, seen, X = [], set(), G.get("x", {})
for x in sorted((x for x in data["list"] if isinstance(x, list) and len(x) == 2 and all(isinstance(v, str) for v in x)), key=lambda x: x[1]):
    if not (isinstance(x, list) and len(x) == 2 and all(isinstance(v, str) for v in x)): continue
    c, d = x; k = re.fullmatch(r"([trgw])-(.+)-[a-z0-9]{4}", c)
    topic = c[:-5]
    if not k or not re.fullmatch(r"\d{4}-\d\d-\d\d", d) or topic in seen or topic in X: continue
    if k[2] in {"t": T, "r": R, "g": U, "w": W}[k[1]]: out.append([c, d]); seen.add(topic)
out.sort(key=lambda x: x[1], reverse=True)
f = ROOT/"blog/gen/liste.json"; new = json.dumps(out[:3000], separators=(",", ":"))+"\n"
if f.read_text(encoding="utf-8") != new: f.write_text(new, encoding="utf-8"); print(f"{len(out)} entries written.")
else: print("No change.")
