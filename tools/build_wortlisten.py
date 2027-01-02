#!/usr/bin/env python3
"""Baut gateway/wortlisten.json für die Seite „Wortlisten“ (gateway/wortlisten.js, 2.1.2027).
Quellen in tools/wortlisten/: nomen, verben, adjektive, adverbien (Englisch=Deutsch; andere Bedeutung je Bereich: Allgemein|i:IT|b:Business), haeufigkeit.tsv (aus zaehlen.py),
  abk.txt (Kürzel=Englisch=Deutsch), falsche-freunde.txt, unregelmaessige-verben.txt.
Aufruf: python3 tools/build_wortlisten.py   |   --check meldet nur, ob die Datei veraltet ist.
Auswahl: Für IT und Business kommen nur Wörter in die Liste, die dort im Verhältnis zum allgemeinen Englisch oft genug sind (Grenze r je Liste so hoch wie möglich, bis die Liste voll ist).
Reihenfolge immer nach Häufigkeit. Ausgabe: l = {"iN":["server|Server",…],…}, c = Abdeckung in % je Stufe, x = Extra-Listen,
  f = Lernfelder {LF3:{n:Name, N,V,A,K: Listen, X: "N0 V0 K1 …" = alle zusammen in ihrer Reihenfolge}} aus haeufigkeit-lf.tsv (zaehlen_lf.py)."""
import json, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent; D = R/"wortlisten"; OUT = R.parent/"gateway/wortlisten.json"
F = {"N":"nomen","V":"verben","A":"adjektive","D":"adverbien"}
ZIEL = {"N":1000,"V":500,"A":500,"D":250}; STUFEN = (100,250,500,1000)
# Häufig nur durch falsche Wortart-Erkennung oder in Prüfungsfragen: nicht in IT/Business
OHNE = {"N":{"means","will","yesterday","mean","being","self","matter","phrase","sentence","verb"},"V":{"mean","found","account","amount","lie","spell","fire"},"A":{"just","own","apt","well","alone","cross"},"D":{"sort"}}
rows = lambda n: [l.rstrip("\n") for l in open(D/n, encoding="utf-8") if "=" in l]
T = {}
for p, n in F.items():
    for l in rows(n+".txt"):
        w, de = l.split("=", 1); s = de.split("|"); o = {x[0]: x[2:] for x in s[1:]}
        T[p, w.lower()] = (w, {"g": s[0], "i": o.get("i", s[0]), "b": o.get("b", s[0])})
L = open(D/"haeufigkeit.tsv", encoding="utf-8").read().splitlines(); H = json.loads(L[0].split("\t", 1)[1]); C = {}
for l in L[1:]:
    p, w, i, b, g = l.split("\t"); C[p, w] = (int(i), int(b), float(g))
out, cov = {}, {}
for k, ix, n, tot in (("i", 0, H["it"], H["tot_it"]), ("b", 1, H["bu"], H["tot_bu"]), ("g", 2, 1, None)):
    for p in "NVAD":
        W = [(C[p, w][ix], w) for (q, w) in T if q == p and (p, w) in C]
        if k != "g":
            mn = (8 if k == "i" else 3) if p != "D" else (3 if k == "i" else 1); W = [(c, w) for c, w in W if c >= mn and w not in OHNE[p]]
            rel = {w: (c/n*1e6)/max(C[p, w][2], .1) for c, w in W}; r = 1.6
            while r > 0 and sum(rel[w] >= r for _, w in W) < ZIEL[p]: r = round(r-.05, 2)
            W = [(c, w) for c, w in W if rel[w] >= r]
        W = sorted(W, key=lambda x: (-x[0], x[1]))[:ZIEL[p]]
        t = tot[p] if tot else H["tot_g"][p]*1e6
        out[k+p] = [T[p, w][0]+"|"+T[p, w][1][k] for _, w in W]
        cov[k+p] = [round(100*sum(c for c, _ in W[:s])/t) for s in STUFEN if s <= len(W) or s == STUFEN[0]]
        print(k+p, len(W), "Grenze", r if k != "g" else "-", "Abdeckung", cov[k+p], " ".join(w for _, w in W[:14]))
# Alle Wortarten zusammen (X): die 1000 häufigsten Wörter aus den vier Listen, dritter Wert = Wortart
for k, ix, tot in (("i",0,H["tot_it"]),("b",1,H["tot_bu"]),("g",2,None)):
    W = sorted(((C[p, l.split("|")[0].lower()][ix], l, p) for p in "NVAD" for l in out[k+p]), key=lambda x: (-x[0], x[1]))[:1000]
    t = sum(tot.values()) if tot else sum(H["tot_g"].values())*1e6
    out[k+"X"] = [l+"|"+p for _, l, p in W]; cov[k+"X"] = [round(100*sum(c for c, _, _ in W[:s])/t) for s in STUFEN]; print(k+"X", cov[k+"X"], [l for _, l, _ in W[:12]])
for k in list(cov):
    if k[0] == "g": del cov[k]   # allgemein: Wortarten nur geschätzt, deshalb keine Angabe
S = {k: {x.split("|")[0] for x in v} for k, v in out.items()}
x = {"abk": ["|".join(l.split("=", 2)) for l in rows("abk.txt")],
     "ff": [l.replace("=", "|", 1) for l in rows("falsche-freunde.txt")], "uv": [l.replace("=", "|", 1) for l in rows("unregelmaessige-verben.txt")]}
# Ein Wort, zwei Bedeutungen: im Alltag anders als in der IT
NICHT = {"different","persistent","curly","return","secure","handle","stop","imperative","fail","manage"}   # gleiche Bedeutung, nur anders übersetzt
def teile(d): return {re.sub(r"\s*\([^)]*\)", "", a).strip().lower() for a in d.split(",")}
def rang(p, w): return -C.get((p, w.lower()), (0,0,0))[0]
ART = {"N":"Nomen","V":"Verb","A":"Adjektiv","D":"Adverb"}
x["zb"] = [f"{T[p,w][0]} ({ART[p]})|{T[p,w][1]['g']}|{T[p,w][1]['i']}" for p, w in sorted((k for k in T if T[k][1]["g"] != T[k][1]["i"] and T[k][0] in S["i"+k[0]]
           and k[1] not in NICHT and not teile(T[k][1]["g"]) & teile(T[k][1]["i"])), key=lambda k: rang(*k))]
x["nv"] = [f"{T['N',w][0]}|{T['N',w][1]['i']}|{T['V',w][1]['i']}" for w in sorted((w for (p, w) in T if p == "N" and ("V", w) in T and w in S["iN"] and w in S["iV"]), key=lambda w: rang("N", w)+rang("V", w))]
x["kern"] = [f"{T[p,w][0]}|{T[p,w][1]['i']}|{p}" for p, w in sorted((k for k in T if all(T[k][0] in S[b+k[0]] for b in "ibg")), key=lambda k: rang(*k))]
# gleiche Wörter mit zwei Wortarten zusammenfassen
seen = {}
for l in x["kern"]: w, de, p = l.split("|"); seen.setdefault(w, []).append((de, p))
x["kern"] = [w+"|"+"; ".join(d for d, _ in v)+"|"+(v[0][1] if len(v) == 1 else "") for w, v in seen.items()]
for k, v in x.items(): print(k, len(v), v[:4])
for k, v in {**out, **x}.items():
    w = [l.split("|")[0]+(l.split("|")[2] if k[-1] == "X" else "") for l in v]; assert len(w) == len(set(w)), (k, [a for a in w if w.count(a) > 1][:5])
# Lernfelder: Wörter, die dort häufig UND typisch sind (Anteil im Lernfeld mindestens 1,2-mal so hoch wie im Durchschnitt aller Lernfelder). Reihenfolge: Treffer mal Verhältnis.
LZ = {"N":250,"V":100,"A":50,"K":60}; LX = 250
LO = {"N":OHNE["N"]|{"word","translation","participle","infinitive","noun","adjective","grammar","bell","lane","apple","spring"},"V":{"mean","translate","lie","found","account","amount"},"A":{"correct","wrong","apt","well","such","german","english","foreign","same","most","enough"},"K":{"ID","HR","CEO"}}
AB = {a[0]: a for a in (l.split("|") for l in x["abk"])}
Z = open(D/"haeufigkeit-lf.tsv", encoding="utf-8").read().splitlines(); HL = json.loads(Z[0].split("\t", 1)[1]); nl = [HL["n"][k] for k in HL["lf"]]; lfd = {}; NLF = 15
# Spalten ab der 16.: Module (LF-F, ITSM, BM, ZQ). Ihre Texte sind kürzer, deshalb kürzere Listen; Vergleich mit allen Lernfeldern und Modulen zusammen.
MZ = {"N":100,"V":50,"A":25,"K":40}; MB = lambda k: k[:2] == "BM" or k in ("LF1","LF-F1","LF-F2","LF-F3","ITSM8","ITSM10","ITSM11","ITSM12","ITSM13","ZQ-SAP")
FEHL = {("N","window"):("LF2","LF10b","ZQ-WIN11","ZQ-SRV","ZQ-WINSRV"), ("V","get"):("ZQ-WINSRV",), ("K","IT"):("ZQ-SQL",)}   # dort nur Produktname, Befehl oder Beispieldaten
ZC = {(a[0], a[1]): [int(v) for v in a[2:]] for a in (l.split("\t") for l in Z[1:])}
NAME = {**json.JSONDecoder().raw_decode((I := open(R.parent/"gateway/index.html", encoding="utf-8").read())[I.index('const META = {"titles": ')+len('const META = {"titles": '):])[0], **{l["id"]: l["name"] for l in json.load(open(R.parent/"gateway/lexicon.json", encoding="utf-8"))["lfs"]}}
for i, k in enumerate(HL["lf"]):
    mod = i >= NLF; cols = slice(None) if mod else slice(NLF); ziel, xz = (MZ, 100) if mod else (LZ, LX)
    W = {q: [] for q in LZ}
    for (q, w), v in ZC.items():
        if q not in W or w in LO[q] or k in FEHL.get((q, w), ()) or v[i] < ((2 if q == "K" else 3) if mod else 4 if q == "K" else 6) or (q == "K" and w not in AB) or (q != "K" and (q, w) not in T): continue
        t = (v[i]/nl[i])/(sum(v[cols])/sum(nl[cols]))
        if t >= 1.2: W[q].append((-v[i]*(min(t, 8) if mod else t), w))
    o = {"n": NAME[k]}; alle = []
    for q in W:
        W[q] = sorted(W[q])[:ziel[q]]; alle += [(c, q+str(j)) for j, (c, _) in enumerate(W[q])]
        o[q] = ["|".join(AB[w]) if q == "K" else T[q, w][0]+"|"+T[q, w][1]["b" if MB(k) else "i"] for _, w in W[q]]
    o["X"] = " ".join(r for _, r in sorted(alle)[:xz]); lfd[k] = o
    print(k, {q: len(o[q]) for q in LZ}, [o[r[0]][int(r[1:])].split("|")[0] for r in o["X"].split()[:45]])
# Quiz mit Punkten (2.1.2027): nur Niveau B2 bis C1, alle Antworten sind Kollokationen aus 2 bis 4 Wörtern. Quelle: wortlisten/quiz/*.txt
#   Zeile: richtige Antwort = Deutsch | falsch | falsch | falsch | Frage.   Überschrift: ## LF3   oder   ## ITSM8 + BM-LF4 (diese Fragen gelten dort auch)
QZ, QS, teilt = [], {}, {}
for n in ("lernfelder", "zq", "module"):
    for l in (D/"quiz"/(n+".txt")).read_text(encoding="utf-8").splitlines():
        if l.startswith("## "): k, *m = l[3:].replace("+", " ").split(); QS[k] = []; teilt[k] = m; continue
        if not l.strip(): continue
        a = [s.strip() for s in re.split(r" \| (?!character)", l)]; assert len(a) == 5, ("Quiz: 5 Teile", l); r, de = a[0].split(" = "); o = [r]+a[1:4]
        assert len({s.lower() for s in o}) == 4 and all(2 <= len(s.split()) <= 4 for s in o), ("Quiz: 4 verschiedene Antworten aus 2 bis 4 Wörtern", l)
        assert ("____" in a[4] or "?" in a[4]) and not any(s.lower() in a[4].lower() for s in o), ("Quiz: Frage", l)
        QS[k].append(len(QZ)); QZ.append([re.sub(r"\b(a|A)n? ____", r"\1(n) ____", a[4]), *o, de])
assert len({q[1].lower() for q in QZ}) == len(QZ), "Quiz: richtige Antwort doppelt"
for k, m in teilt.items(): QS[k] += [i for s in m for i in QS[s]]
assert set(QS) == set(lfd) and all(len(v) >= 10 for v in QS.values()), ("Quiz: zu wenige Fragen", set(QS) ^ set(lfd), [k for k, v in QS.items() if len(v) < 10])
for k, v in QS.items():   # Regel: eine richtige Antwort ist im selben Lernfeld oder Modul nie eine falsche Option
    qr = {QZ[i][1].lower() for i in v}; qx = [(QZ[i][1], o) for i in v for o in QZ[i][2:5] if o.lower() in qr]; assert not qx, ("Quiz: falsche Option ist dort anderswo richtig", k, qx)
OUTQ = OUT.with_name("wortlisten-quiz.json"); jq = json.dumps({"v":1, "q":QZ, "s":QS}, ensure_ascii=False, separators=(",", ":")); print("Quizfragen", len(QZ), "·", len(jq)//1024, "KB")
assert set(x) == {"abk","ff","uv","zb","nv","kern"} and all(x.values()), "Extra-Listen fehlen"
js = json.dumps({"v":1, "n":{"it":H["it"],"bu":H["bu"]}, "l":out, "c":cov, "x":x, "f":lfd}, ensure_ascii=False, separators=(",", ":"))
if "--check" in sys.argv:
    if not OUT.exists() or OUT.read_text(encoding="utf-8") != js or not OUTQ.exists() or OUTQ.read_text(encoding="utf-8") != jq: print("wortlisten.json nicht aktuell → python3 tools/build_wortlisten.py"); sys.exit(1)
else: OUT.write_text(js, encoding="utf-8"); OUTQ.write_text(jq, encoding="utf-8")
print("Einträge:", sum(len(v) for k, v in out.items() if k[1] != "X"), "·", len({(k[1], l) for k, v in out.items() if k[1] != "X" for l in v}), "verschiedene ·", len(js)//1024, "KB")
