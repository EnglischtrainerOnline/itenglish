#!/usr/bin/env python3
"""Baut zu jeder Lernziel-Karte einen Spickzettel (Markdown, Format des Spickzettel-Generators):
  python3 tools/build_spickzettel.py  ->  lernziele/spickzettel/<stapel>.json = [Text Karte 0, Text Karte 1, ...]
                                      und spickzettel-generator/bibliothek.json (Titel aller Spickzettel für das Rad, siehe index())
Gezeigt werden sie von spickzettel-generator/lernziel.js (Adresse: spickzettel-generator/#lz-lf3.2~1).
Der Inhalt kommt aus dem Gateway: Kurslektionen (kurse/courses), Fragen der Karte (lernziele/fragen, gateway/q-*.json),
Begriffe mit Erklärung (gateway/lexplus-*, lexinfo), Kollokationen (gateway/phrasen), Kurztexte (tools/vorlesen), Grammatikregeln und Merksätze (tools/spickzettel/*.txt).
Neue oder geänderte Fragen, Lektionen und Karten: einfach neu bauen (macht tools/build_topics.py am Ende selbst). Nie die fertigen Dateien von Hand ändern."""
import json, re, pathlib, collections
ROOT = pathlib.Path(__file__).resolve().parent.parent
J = lambda p: json.loads((ROOT/p).read_text(encoding="utf-8"))
SITE = "https://englischtraineronline.github.io/itenglish/"
D = J("lernziele/lernziele.json")
SEC = {"k": "core", "e": "extra", "h": "history"}

# ---- Quellen ----
COURSE = {}; LES = {}; BYT = {}
for f in sorted((ROOT/"kurse/courses").glob("*.json")):
    c = json.loads(f.read_text(encoding="utf-8"))
    if "lessons" not in c: continue
    COURSE[c["id"]] = c
    for l in c["lessons"]:
        LES[c["id"]+"-"+l["id"].lower()] = l
        for t in l.get("topics", []): BYT[(c["lernfeld"], t)] = l
Q = {}
for f in sorted((ROOT/"gateway").glob("q-*.json")):
    c = json.loads(f.read_text(encoding="utf-8"))
    for t in c.get("topics", []): Q[(c["lf"], t["s"], t["n"])] = t
DEF = {k.lower(): v[0] for k, v in J("gateway/lexinfo.json")["d"].items()}
for f in sorted((ROOT/"gateway").glob("lexplus-*.json")):
    for k, v in json.loads(f.read_text(encoding="utf-8"))["d"].items(): DEF[k.lower()] = v[0]
PHR = {f.stem: json.loads(f.read_text(encoding="utf-8")) for f in (ROOT/"gateway/phrasen").glob("*.json")}
EX = {}
for f in sorted((ROOT/"gateway/ex").glob("*.json")):
    for k, v in json.loads(f.read_text(encoding="utf-8")).items(): EX.setdefault(k.lower(), v)
READ = {}
for f in (ROOT/"tools/vorlesen").glob("*.txt"):
    for l in f.read_text(encoding="utf-8").splitlines():
        m = re.match(r"([eh]\d+)\|(.+)", l)
        if m: READ[(f.stem, m[1])] = m[2].split("^")
RULE = {}   # Must-Know: regeln.txt (Grammatik), merksaetze-*.txt (Kommunikation, Prüfung, Lernpfad)
TERM = {}   # Key Concepts für Themen ohne Begriffsliste: [[Begriff, Deutsch, Definition], ...]
for l in (ROOT/"tools/spickzettel/begriffe.txt").read_text(encoding="utf-8").splitlines():
    if "|" in l and l[0] != "#": a = l.split("|"); TERM[a[0].strip()] = [[y.strip() for y in x.split(" = ")] for x in a[1:]]
for p in sorted((ROOT/"tools/spickzettel").glob("*.txt")):
    if p.name == "begriffe.txt": continue
    for l in p.read_text(encoding="utf-8").splitlines():
        if "|" in l and l[0] != "#": a = [x.strip().replace("\x01", "|") for x in l.replace("`|`", "`\x01`").split("|")]; RULE[a[0]] = a[1:]
def rules(k, n=0):
    """Regeln einer Karte; @gr.1~2 übernimmt die Regeln einer anderen"""
    assert n < 5, k; o = []
    for x in RULE.get(k, []): o += rules(x[1:], n+1) if x[0] == "@" else [x]
    return o
FR = {f.stem: json.loads(f.read_text(encoding="utf-8")) for f in (ROOT/"lernziele/fragen").glob("*.json")}

# ---- Helfer ----
STOP = set("""a an the and or of to in on for with from by at as is are be my i how what when where which who it its their them they this that these those can
explain describe name use using give make main between difference understand simple simply basic common important work working different short clear way own about into than then help helps
need needs one two three your you we our some any not do does has have will would could should people person company if say tell""".split())
def toks(s): return {w[:6] for w in re.findall(r"[a-z0-9äöüß]+", s.lower()) if len(w) > 2 and w not in STOP} | {w for w in re.findall(r"\b[a-z0-9]{2}\b", s.lower()) if w in ("ip", "ai", "it", "os", "ui", "ci", "cd") and w != "it"}
def rel(s, T): return len(toks(s) & T)
def up(s): return s[:1].upper()+s[1:] if s else s
def dot(s): s = s.strip(); return s if not s or re.search(r"[.!?…:\"”][*`)]*$", s) else s+"."
def md(s):
    """Text -> Markdown-sicher: Zeichen wie * und _ nur in Code"""
    s = re.sub(r"\s*\n\s*", " / ", str(s)).strip()
    out = []
    for i, part in enumerate(re.split(r"(`[^`]+`)", s)):
        if i % 2: out.append(part); continue
        out.append(re.sub(r"[^\s`\"“”(),;]*[*_][^\s`\"“”(),;]*?(?=[.?!:]*(?:[\s`\"“”(),;]|$))", lambda m: "`"+m[0]+"`" if m[0].strip("_") else m[0], part))
    return "".join(out)
def cell(s): return md(s).replace("|", "¦")
def bracket(s): return re.sub(r"\[(.+?)\]", r"**\1**", s)
def table(head, rows): return ["| "+" | ".join(head)+" |", "|"+"---|"*len(head)]+["| "+" | ".join(cell(c) if not isinstance(c, Raw) else str(c).replace("|", "¦") for c in r)+" |" for r in rows]
class Raw(str): pass
def uniq(xs, key=lambda x: x):
    s = set(); o = []
    for x in xs:
        k = re.sub(r"\W+", " ", str(key(x)).lower()).strip()
        if k and k not in s: s.add(k); o.append(x)
    return o
PRON = re.compile(r"^(It|They|This|That|These|Those|He|She|Its|Their|Both|Here|There|Then|So|But|And|Such|Only|Also|Otherwise|The other|Not|No,|Yes|Because|With it|Without it|All of|Each of|One of them|In this|The first|The second|The correct|The passive|Present|Past)\b")
GERMAN = re.compile(r"[äöüß]|means [\"“]|\bGerman (term|word|translation|name)\b|auf Deutsch|in German\b")
LANG = re.compile(r"correct English|grammatical|collocation|plural|past tense|verb form|preposition|Which (sentence|word|verb|phrase|question|form)\b.*(correct|fits|right|polite)|\"[^\"]*[.?!]\" ?(means|=)", re.I)
def parts(q):
    """Frage -> ('fact'|'case'|'gap'|'wrong'|'state'|None, Frage, Antwort, Warum)"""
    t, o, a, e = (q["q"], q["o"], q["a"], q.get("e", "")) if isinstance(q, dict) else (q[0], q[1], q[2], q[3] if len(q) > 3 else "")
    ans = o[a]; t = t.strip()
    if re.match(r"what is wrong", t, re.I):
        m = re.search(r"[\"“](.+)[\"”]", t)
        return ("wrong", m[1], ans, e) if m and not re.match(r"nothing", ans, re.I) else None
    if re.search(r"_{2,}", t):
        n = len(re.findall(r"_{2,}", t)); f = [ans] if n == 1 else re.split(r"\s*/\s*", ans)
        if len(f) != n or GERMAN.search(ans): return None
        it = iter(f); s = re.sub(r"_{2,}", lambda m: "\x01"+next(it)+"\x02", t)
        return ("gap", s, ans, e)
    if GERMAN.search(t) or re.search(r"[äöüß]", ans): return None
    if re.match(r"which statement\b[^.]*\bcorrect", t, re.I): return ("state", t, ans, e)
    if re.search(r"\b(NOT|not|except|false|incorrect|wrong|least)\b[^.]*\?$", t) and re.match(r"(which|what)\b", t, re.I) and not re.search(r"what (is|goes|went|can go|could go) wrong", t, re.I): return None
    if re.search(r"which of (these|the following)|^complete|^choose|^put\b|^match|best completes|^which (comparison|example|answer|argument|one|pair|order|sequence|option|description|list|set|group)\b|^which .*\b(fits?|is (correct|right|better|best|good|true|clear|clearer|vague|measurable|realistic))\b|^which (is|are) (an?|the)\b", t, re.I): return None
    if re.search(r"(all|both|none|neither) of (them|these|the above)|^(A|B|C|D)( and (A|B|C|D))?$", ans): return None
    if LANG.search(t): return ("lang", t, ans, e)
    if not t.endswith("?"): return None
    if re.search(r"[.!]\s+[A-Z\"]", t) or re.match(r"(A|An|Your|The|Two|Three|You) [a-z]+.*\b(wants?|needs?|asks?|calls?|says?)\b", t): return ("case", t, ans, e)
    return ("fact", t, ans, e)
def bold(s): return md(s.replace("\x01", "⟦").replace("\x02", "⟧")).replace("⟦", "**").replace("⟧", "**")
def paras(l): return [x.strip() for x in l["explanation"]] if l else []
def kterm(t, de, d): return f"- **{md(t)}** - {dot(md(d))}"+(f" (DE: {md(de)})" if de and de.lower() != t.lower() else "")
def first2(s):
    x = re.split(r"(?<=[a-z0-9)][.!?]) (?=[A-Z])", s.strip()); return " ".join(x[:2]) if len(x[0]) < 90 else x[0]

class Sheet:
    def __init__(s, title): s.title = title; s.sec = []
    def add(s, name, lines):
        lines = [l for l in lines if l]
        if lines: s.sec.append((name, lines))
    def text(s):
        o = ["# "+re.sub(r"[`*]", "", s.title)]
        for i, (n, l) in enumerate(s.sec, 1): o += ["", f"## {i}. {n}"]+l
        return re.sub(r"\n{3,}", "\n\n", re.sub(r"\n?\x00", "\n", "\n".join(o)))+"\n"

def more(d, i, g, w, course):
    """Weiterlernen: Links ins Gateway und zwei freie Seiten aus dem Kurs"""
    b = {**d, **(d["cb"][i] if d.get("cb") and i < len(d["cb"]) else {})}
    o = [f"- [Fragen zu diesem Lernziel]({SITE}lernziele/fragen/#{d['id']}~{i})"]
    for t, u in b.get("links", []) or []:
        if len(o) < 4: o.append(f"- [{t}]({u if u.startswith('https:') else SITE+u})")
    for l in (course or {}).get("links", [])[:2]: o.append(f"- [{l['title']}]({l['url']}) - {md(l['note'])}")
    return o

def quiz(qs, T, sheet, nf, nc, seen=()):
    """Verteilt die Fragen auf Abschnitte; gibt Sätze zurück, die allein stehen können"""
    P = [p for p in map(parts, qs) if p]
    sc = lambda p: -rel(p[1]+" "+p[2], T)
    st = lambda k: sorted([p for p in P if p[0] == k], key=sc)
    facts = uniq([p for p in st("fact") if len(p[1]) < 130 and len(p[2]) < 110], lambda p: p[1])[:nf]
    facts.sort(key=lambda p: [x[1] for x in P].index(p[1]))
    cases = uniq([p for p in st("case") if len(p[1]) < 260], lambda p: p[1])[:nc]
    gaps = uniq([p for p in st("gap") if len(p[1]) < 150], lambda p: p[1])
    return facts, cases, gaps, [p[2] for p in st("state") if not PRON.match(p[2]) and rel(p[2], T)], uniq(st("wrong"), lambda p: p[1]), st("lang"), P

def why(P, T, n):
    """Erklärungen zu den Fragen, die ohne die Frage verständlich sind"""
    c = [p[3] for p in P if p[0] in ("fact", "case", "gap", "state") and 35 < len(p[3]) < 150 and not PRON.match(p[3]) and p[3][-1:] in ".!" and re.search(r"\b(is|are|has|have|can|must|should|shows?|uses?|means?|gives?|makes?|needs?|protects?|helps?|stores?|connects?|runs?|works?|contains?|allows?|lets?|[a-z]{3,}s)\b", p[3]) and not GERMAN.search(p[3]) and "___" not in p[3] and "\"" not in p[3] and not re.search(r"\b(they|them|it|its|their|this|these|those|such|he|she|his|her|you|your|here|both|otherwise)\b", p[3], re.I) and not re.match(r"(The|Tools|Other|Another|Good|Clear|Simple|Correct|Wrong|Short|Most|Many|Some) (?!.*\b(is|are|must|can|has|have)\b)", p[3]) and not re.match(r"The (model|rule|system|other|answer|team|company|customer|reader|order|first|second|third|correct|plan|number|numbers|name|names|law|goal|user|users|process)\b", p[3])]
    c = uniq(c); c = [s for s in c if rel(s, T)]; return sorted(c, key=lambda s: -rel(s, T))[:n]

def ktable(facts): return table(["Question", "Answer", "Good to know"], [[p[1], p[2], p[3]] for p in facts])
def cases_md(cs): return [f"- **Case {n}:** {md(p[1])} **Answer:** {dot(md(p[2]))}"+(f" {dot(md(p[3]))}" if p[3] else "") for n, p in enumerate(cs, 1)]
NOTE = "> Own practice questions of the Gateway, not official IHK exam content."
def selfcheck(items): return ["- I can "+dot(md(x)) for x in items]

def text0(c): return c if isinstance(c, str) else c[0]
def goal(c):
    t = text0(c); return t if t.startswith("Ich ") else ("I "+t if t.startswith("know ") else "I can "+t)

def frq(g, d, i):
    """Fragen und Aufgabe der Karte"""
    x = (FR.get(g["id"]) or {}).get(d["id"]) or (FR.get(d["id"]) or {}).get(d["id"])
    if not x: return [], [], None
    x = x[str(i)]; qs = []; tp = []
    for p in x["p"]:
        m = re.match(r"([eh]?)(\d+)\.(\d+)$", p); k = (g["c"], SEC[m[1] or "k"], int(m[2])); qs.append(Q[k]["q"][int(m[3])]); tp.append(k)
    return x["n"]+qs, tp, x["t"]

def lessonSheet(g, d, i):
    t = text0(d["cards"][i]); T = toks(t); s = Sheet(up(t)); qs, tp, task = frq(g, d, i); C = COURSE.get(g["id"])
    m = next((re.search(r"kurse/#(\S+-l\d+)$", u) for _, u in d.get("links", []) if re.search(r"kurse/#\S+-l\d+$", u)), None)
    if m: L = [LES[m[1]]]
    else:   # Überblick: die Lektionen, aus deren Themen die Fragen der Karte stammen
        v = collections.Counter()
        for k in tp:
            l = BYT.get((g["c"], Q[k]["t"]))
            if l: v[l["id"]] += 1
        by = {l["id"]: l for l in C["lessons"]}; L = [by[a] for a, n in v.most_common(2) if n >= 3] or [by[a] for a, _ in v.most_common(1)]
        if not L: L = sorted(C["lessons"], key=lambda l: -rel(l["title"]+" ".join(l["objectives"]), T))[:1]
    facts, cases, gaps, state, wrong, lang, P = quiz(qs, T, s, 9, 3)
    rc = uniq([r for l in L for r in l.get("recap", [])]); rc = sorted(rc, key=lambda r: -rel(r, T))[:5]
    must = uniq([up(x) for x in rc+state[:1]])[:6]
    s.add("Must-Know in 30 Seconds", ["> - "+dot(md(x)) for x in must])
    ps = [(x, n) for l in L for n, x in enumerate(paras(l))]; ex = [x for x, _ in ps if re.match(r"(Example|For example)\b", x)]
    norm = [(x, n) for n, (x, _) in enumerate(ps) if x not in ex]
    best = sorted(sorted(norm, key=lambda a: (-rel(a[0], T)/(6+len(toks(a[0]))**.5), a[1]))[:2], key=lambda a: a[1])
    o = []
    for x, _ in best: o += [md(x), "\x00"]
    s.add("Overview", o)
    kt = uniq([(k["term"], k["de"], k["definition"]) for l in L for k in l["key_terms"]]+[(a, b, first2(DEF[a.lower()])) for a, b in d.get("terms", []) if a.lower() in DEF and rel(a, T)], lambda k: k[0])
    kt = sorted(kt, key=lambda k: -3*rel(k[0], T)-rel(k[2], T))[:8]
    s.add("Key Concepts", [kterm(*k) for k in kt])
    s.add("Key Facts", ([NOTE]+ktable(facts)) if facts else [])
    w = [md(re.sub(r"^(Example|For example|Example from work|Example from practice)[:,]\s*", "", ex[0]))] if ex else []
    s.add("In the Workplace", w+(["\x00"] if w else [])+cases_md(cases))
    co = uniq([(k["en"], k["de"]) for l in L for k in l["collocations"]], lambda k: k[0]); co = sorted(co, key=lambda k: -rel(k[0], T))[:8]
    s.add("Useful Collocations", [f"- {md(a)} = {md(b)}" for a, b in co])
    cm = uniq([(k["wrong"], k["right"], k["note_de"]) for l in L for k in l["common_mistakes"]], lambda k: k[0])[:3]
    s.add("Common Mistakes", table(["Not like this", "Better", "Why"], cm) if cm else [])
    sp = uniq([k["example"] for l in L for k in l["speaking"]["phrases"]]); sp = sorted(sp, key=lambda x: -rel(x, T))[:4]
    s.add("Speak About It", ([f"**Aufgabe:** {md(task[0])}", "\x00", f"**Musterantwort:** {md(task[1])}", "\x00"] if task else [])+["- "+md(x) for x in sp])
    s.add("Quick Self-Check", selfcheck(uniq([t]+[text0(c) for c in d["cards"]])[:4]))
    s.add("Keep Learning", more(d, i, g, False, C))
    return s

def topicSheet(g, d, i):
    t = text0(d["cards"][i]); T = toks(t); s = Sheet(t); k = d["id"].split(".")[-1]; top = Q[(g["c"], SEC[k], i+1)]; C = COURSE.get(g["id"])
    assert top["t"] == t, (d["id"], i, t, top["t"])
    l = BYT.get((g["c"], t)); cb = d["cb"][i]; terms = [x for x in cb["terms"] if x[0].lower() not in ("for example", "in other words", "because of", "such as", "due to")]
    own = sorted([(x["term"], x["de"], x["definition"]) for x in (l or {}).get("key_terms", [])], key=lambda x: -2*rel(x[0], T)-rel(x[2], T))
    if len(terms) < 3: terms = terms+[x for x in map(list, [o[:2] for o in own]) if x[0] not in [t[0] for t in terms]][:5]
    TT = T | toks(" ".join(a for a, _ in terms))
    facts, cases, gaps, state, wrong, lang, P = quiz(top["q"], TT, s, 12, 4)
    facts = facts or []
    rc = [r for r in (l or {}).get("recap", [])]; rc = sorted(rc, key=lambda r: -rel(r, TT))[:4]
    must = [md(up(x)) for x in uniq(rc+state[:2]+[])[:5]]
    defs = []
    for p in P:   # „What is X?“ als Merksatz, wenn noch Platz ist
        m = re.match(r"What (?:is|are) (?:an? |the )?([^?]{3,45})\?$", p[1]) if p[0] == "fact" else None
        if m and 12 < len(p[2]) < 110 and not re.search(r"\b(your|one|main|typical|example|purpose|goal|advantage|benefit|risk|difference|common|possible|good|important|best|first)\b", m[1]) and rel(m[1], TT) and not re.search(r"\s(to|for|in|on|of|with|from|about|by|at|as|like|used|called|known|needed|important|relevant|responsible|made|done|measured|stored|meant|required|allowed|usually|often|mainly|included|checked|shown|based|useful)$", m[1]) and not re.match(r"(to|by|because|when|if)\b", p[2], re.I): (must if len(must) < 6 else defs).append(f"**{md(m[1].replace(chr(34), str()))}** = {md(p[2])}")
    if len(must) < 4: must += [md(x) for x in why(P, T, 5-len(must))]
    for a, _ in terms:
        if len(must) < 4 and a.lower() in DEF: must.append(md(re.split(r"(?<=[a-z0-9)][.!?]) (?=[A-Z])", DEF[a.lower()])[0]))
    s.add("Must-Know in 30 Seconds", ["> - "+dot(x) for x in uniq(must)])
    if l:
        ps = paras(l); ex = [x for x in ps if re.match(r"(Example|For example)\b", x)]; norm = [(x, n) for n, x in enumerate(ps) if x not in ex]
        best = sorted(sorted(norm, key=lambda a: (-rel(a[0], TT), a[1]))[:2], key=lambda a: a[1]); body = [x for x, _ in best]
    else: body = READ.get((g["c"], k+str(i+1)), []); ex = []
    o = []
    for x in body: o += [md(x), "\x00"]
    s.add("Overview", o)
    kc = [kterm(*x) for x in uniq([(a, b, first2(DEF[a.lower()])) for a, b in terms if a.lower() in DEF][:10]+own, lambda x: x[0])[:10]]
    kc = kc or [kterm(*x) for x in TERM.get(f"{d['id']}~{i}", [])]
    s.add("Key Concepts", kc or ["- "+dot(x.replace("** = ", "** - ", 1)) for x in uniq(defs)[:8]])
    s.add("Key Facts", ([NOTE]+ktable(facts)) if facts else [])
    w = [md(re.sub(r"^(Example|For example|Example from work|Example from practice)[:,]\s*", "", ex[0]))] if ex and rel(ex[0], TT) > 2 else []
    s.add("In the Workplace", w+(["\x00"] if w else [])+cases_md(cases))
    ph = (PHR.get(g["c"]) or {}).get("t", {}).get(SEC[k]+"-"+str(i+1), [])
    ph = sorted(ph, key=lambda a: (-min(rel(a[0], TT), 2), ))[:10]
    s.add("Useful Collocations", [f"- {md(a)} = {md(b)}" for a, b in ph])
    sp = [k2["example"] for k2 in l["speaking"]["phrases"]] if l else []
    sp = [x for x in sorted(sp, key=lambda x: -rel(x, TT)) if rel(x, TT)][:3]
    say = []
    for a, _ in terms:
        for e in EX.get(a.lower(), [])[:1]:
            if 30 < len(e[0]) < 150: say.append(f"- {md(e[0])} = {md(e[1])}")
    s.add("Speak About It", ["**Aufgabe:** Erklär das Thema laut auf Englisch, in drei bis fünf Sätzen: Was ist es, wofür braucht man es, und wo kommt es im Beruf vor?", "\x00"]+["- "+md(x) for x in sp]+uniq(say)[:5])
    s.add("Quick Self-Check", selfcheck(["explain in my own words: "+t]+([f"use these words in a sentence: {', '.join(a for a, _ in terms[:5])}"] if terms else [])))
    s.add("Keep Learning", more(d, i, g, True, C))
    return s

def skillSheet(g, d, i):
    """Grammatik, Kommunikation, Prüfung, Lernpfad"""
    c = d["cards"][i]; t = text0(c); b = {**d, **(d["cb"][i] if d.get("cb") and i < len(d["cb"]) else {})}; T = toks(t)
    s = Sheet(up(re.sub(r"^Ich kann ", "Ich kann ", t))); qs, tp, task = frq(g, d, i); gr = g["id"] == "gr"; r = rules(f"{d['id']}~{i}")
    P = [parts(q) for q in qs]; P = [p for p in P if p]
    if r: s.add("Must-Know in 30 Seconds", ["> - "+dot(x) for x in r])
    o = []
    if b.get("de") and not (g["id"] == "pr" and d["id"] in ("pr.g",)): o.append(md(b["de"]))
    for x in b.get("facts", []): o.append("- **Form:** "+md(x))
    if b.get("sig"): o.append("- **Signalwörter:** "+md(b["sig"]))
    for x in b.get("facts_de", []) or []: o.append("- **Achtung:** "+md(x))
    s.add("Overview", o)
    if b.get("terms"): s.add("Useful Words", [f"- **{md(a)}** = {md(x)}" for a, x in b["terms"]])
    if b.get("pairs"):
        pr = b["pairs"]
        if d["id"] == "pr.g": pr = [pr[i]] if i < len(pr) else pr
        s.add({"pr.g": "The Question in the Interview", "ko.e": "Typical E-Mails"}.get(d["id"], "Useful Phrases"), [f"- {md(a)} = {md(x)}" for a, x in pr])
    if b.get("ex"): s.add("Examples", ["- "+bracket(md(x)) for x in b["ex"]])
    if b.get("rw"): s.add("Say It Like This", table(["Not like this", "Better"], [[x[1], x[0]] for x in b["rw"]]))
    gaps = uniq([p for p in P if p[0] == "gap"], lambda p: p[1])
    s.add("Correct Sentences" if gr or d["id"].startswith(("ko.v", "ko.f", "ko.l")) else "Sentences That Work", table(["Sentence", "Why"], [[Raw(bold(p[1])), p[3]] for p in gaps]) if gaps else [])
    qa = uniq([p for p in map(lambda q: parts2(q), qs) if p], lambda p: p[1])
    s.add("Key Facts", table(["Question", "Answer", "Good to know"], [[p[1], p[2], p[3]] for p in qa]) if qa else [])
    wr = uniq([p for p in P if p[0] == "wrong"], lambda p: p[1])
    s.add("Common Mistakes", table(["Not like this", "Correction", "Why"], [[p[1], fixw(p[2]), p[3]] for p in wr]) if wr else [])
    if task: s.add("Speak About It", [f"**Aufgabe:** {md(task[0])}", "\x00", f"**Musterantwort:** {md(task[1])}"])
    s.add("Quick Self-Check", ["- "+dot(md(goal(c)))]+["- I can say three sentences about my own work with it, without help."]*gr)
    s.add("Keep Learning", more(d, i, g, False, None))
    return s
def fixw(x):
    m = re.match(r"(.+), not (.+)$", x); return f"{m[1]} (not: {m[2]})" if m else x
def parts2(q):
    """Sprachfragen: auch „Which sentence is correct?“ und Übersetzungen; die richtige Antwort ist der Lernstoff"""
    t, o, a, e = q[0], q[1], q[2], q[3] if len(q) > 3 else ""
    if "___" in t or re.match(r"what is wrong", t, re.I) or re.search(r"\b(NOT|not)\b[^.\"]*\?$", t): return None
    return ("q", t, o[a], e)

def build():
    out = {}
    for g in D["groups"]:
        for d in g["d"]:
            kind = topicSheet if d.get("k") == "w" and g.get("c") else lessonSheet if g["a"] in ("lf", "ba", "itsm", "bm", "zq") else skillSheet
            out[d["id"]] = [kind(g, d, i).text() for i in range(len(d["cards"]))]
    return out

def index(out):
    """Verzeichnis für die Spickzettel-Bibliothek (spickzettel-generator/bibliothek.js): a = Bereiche, g = [Bereich, Gruppe, Kürzel, Name, [[Stapel, Name, [Titel je Karte]]]]"""
    title = lambda t: re.sub(r"[`*\\\\]", "", t.split("\n", 1)[0][2:])
    return json.dumps({"a": D["areas"], "g": [[g["a"], g["id"], g["c"], g["te"] if g["a"] == "zq" else g["t"], [[d["id"], d["t"], [title(t) for t in out[d["id"]]]] for d in g["d"]]] for g in D["groups"]]}, ensure_ascii=False, separators=(",", ":"))+"\n"

if __name__ == "__main__":
    O = ROOT/"lernziele/spickzettel"; O.mkdir(exist_ok=True); n = w = 0; names = set(); out = build()
    for k, v in out.items():
        f = O/(k+".json"); s = json.dumps(v, ensure_ascii=False, separators=(",", ":"))+"\n"; names.add(f.name); n += len(v)
        if not f.exists() or f.read_text(encoding="utf-8") != s: f.write_text(s, encoding="utf-8"); w += 1
    for f in O.glob("*.json"):
        if f.name not in names: f.unlink()
    f = ROOT/"spickzettel-generator/bibliothek.json"; s = index(out)
    if not f.exists() or f.read_text(encoding="utf-8") != s: f.write_text(s, encoding="utf-8")
    print(f"Spickzettel: {n} Karten in {len(out)} Dateien, {w} geschrieben")
