#!/usr/bin/env python3
"""Baut die Phrasen zu jedem Thema des Gateways für die Seite Redemittel (gateway/#phrasen, Bereiche Lernfelder, Recherche, Minikurse).

Aufruf:  python3 tools/build_phrasen.py           schreibt gateway/phrasen/*.json
         python3 tools/build_phrasen.py --check   schreibt nichts, meldet nur, ob etwas veraltet ist (für tools/check_site.py)
         python3 tools/build_phrasen.py --show "LF4-core-3" …   zeigt die Phrasen eines Themas

Quellen (nie gateway/phrasen/ von Hand ändern):
  tools/phrasen/saetze.txt       fertige Sätze zum Sprechen je Lernfeld, Modul und Bereich, von Hand geschrieben: "## Kennung", dann "Englisch | Deutsch"
  tools/phrasen/eigene.txt       von Hand geschriebene Wendungen je Thema, gleiches Format mit Themenkennung ("## r-5g", "## LF4-core-3"); ersetzen dort die automatische Auswahl
  tools/phrasen/weg.txt          Wendungen, die nie erscheinen sollen (eine englische Wendung je Zeile)
  gateway/vocab-topics.json      100 Kollokationen je Thema (LF1, LF2, Anfang von LF3)
  gateway/collos-2026.json, collos.json, vocab.json   Kollokationen aus den Unterrichtsnotizen; sie werden den Themen nach Titel und Fachbegriffen zugeordnet
Neue Themen in topics.json, research-quiz.json und tutorial-prompts.json kommen von selbst dazu.

index.json   {v, n: verschiedene Phrasen, a:[[Kennung, Name, Art, Zahl der Sätze, [[Schlüssel, Titel, Zahl der Wendungen], …]], …]}   Art = l | r | u
<Kennung>.json   {s:[[Englisch, Deutsch], …], t:{Schlüssel:[[Englisch, Deutsch], …]}}"""
import json, re, sys, math, pathlib, collections
ROOT = pathlib.Path(__file__).resolve().parent.parent
G, OUT, SRC = ROOT/"gateway", ROOT/"gateway/phrasen", ROOT/"tools/phrasen"
CHECK = "--check" in sys.argv
MAX, MIN = 30, 6          # Wendungen je Thema: höchstens, mindestens (sonst nur die Sätze des Bereichs)
src = (ROOT/"tools/build_topics.py").read_text(encoding="utf-8").split("# ---------- Seitenbau")[0]
B = {"__file__": str(ROOT/"tools/build_topics.py"), "__name__": "build_topics"}
exec(compile(src.replace("NQ, NT = 5, 12", "NQ, NT = 5, 24"), "build_topics.py", "exec"), B)
load, slug = B["load"], B["slug"]

def blocks(name):
    d, k, p = collections.OrderedDict(), None, SRC/name
    for n, z in enumerate(p.read_text(encoding="utf-8").splitlines() if p.exists() else [], 1):
        z = z.strip()
        if not z or z.startswith("# "): continue
        if z.startswith("## "): k = z[3:].strip(); assert k not in d, f"{name}:{n} doppelt: {k}"; d[k] = []; continue
        x = [y.strip() for y in z.split(" | ")]; assert k and len(x) == 2 and all(x), f"{name}:{n}: {z}"
        d[k].append(x)
    return d
SATZ, OWN = blocks("saetze.txt"), blocks("eigene.txt")
OFF = {z.strip().lower() for z in (SRC/"weg.txt").read_text(encoding="utf-8").splitlines() if z.strip() and z[0] != "#"}

STOP = set("""a an the of for to in on and or that which with from by as at is are be it its into your my our their his her you i we they this these those not no do does how what when why who more most other between using use used uses vs versus via
basics basic introduction overview understanding essential essentials key common main simple modern working work new types type history early rise role impact future important explaining describing explain describe concepts concept fundamentals it general tools tool using systems system clear good
programming language framework library platform technique database method principle development integration server-side practice service group course introductory comparison comparing choosing reading writing understanding planning handling day step level combination combining combined people case important control apache amazon aws scientific science serial""".split())
# Alltagswörter und Derbes: allein kein Hinweis auf das Thema
BAD = re.compile(r"\b(bullshit|shit|fuck|damn|hell|ass|suicide|kill|porn|sex\w*|drug|nazi|hitler|trump|putin|god|apple tree|demonized|pretend from|ancest\w*|ancestry|genealogy|technocratic|because of|ego|combustible|spark (curiosity|interest|someone)|geek|nerd|conspiracy|correct\w* with b|with [xX]$)\b")
def stem(w):
    w = w.lower().strip("'’.-")
    if len(w) > 4 and w.endswith("ies"): w = w[:-3]+"y"
    elif len(w) > 4 and re.search(r"(ss|sh|ch|x)es$", w): w = w[:-2]
    elif len(w) > 3 and w.endswith("s") and not w.endswith(("ss", "us", "is")): w = w[:-1]
    if len(w) > 6 and w.endswith("ing"): w = w[:-3]
    elif len(w) > 5 and w.endswith("ed"): w = w[:-2]
    return w[:-1] if len(w) > 4 and w.endswith("e") else w
def toks(s): return [stem(w) for w in re.findall(r"[A-Za-z0-9+#][A-Za-z0-9+#/.'’-]*", s) if stem(w)]
def clean(en, de):
    en, de = re.sub(r"\s+", " ", en).strip(" .;"), re.sub(r"\s+", " ", de).strip(" .;")
    en = re.sub(r"^to (?=[a-z])", "", en)
    if en.lower() in OFF or en.lower() == de.lower() or not 2 <= len(en.split()) <= 7 or len(de) > 90 or not re.match(r"[A-Za-z]", en): return None
    if BAD.search(en.lower()) or re.sub(r"[^a-zäöüß]", "", de.lower()) == re.sub(r"[^a-z]", "", en.lower()): return None
    if re.search(r"[=|<>_{}]|\.\.\.|…|/ |\(", en+de): return None
    return en, de
# Verben am Anfang: Wendungen mit Verb sind zum Sprechen nützlicher als reine Nomen
raw = [x[:2] for x in load("gateway/collos-2026.json")["i"]]+[x[:2] for x in load("gateway/collos.json")]+[x for a in load("gateway/vocab.json")["areas"] for x in a["items"]]
VT = load("gateway/vocab-topics.json")["areas"]
VERB = {m.group(1).lower() for x in raw if (m := re.match(r"to ([a-z]+) ", x[0]))} | {x[0].split()[0].lower() for a in VT for x in a["items"]}
VERB -= set("the a an in on at of for with from by technical digital virtual data network system clean open secure back".split())
POOL, seen = [], set()
for en, de in raw:
    c = clean(en, de)
    if not c or c[0].lower() in seen: continue
    seen.add(c[0].lower()); POOL.append(c)
IDX, CT = collections.defaultdict(list), []
for i, (en, de) in enumerate(POOL):
    t = toks(en); CT.append(" "+" ".join(t)+" ")
    for w in set(t): IDX[w].append(i)
def idf(w): return math.log(len(POOL)/(1+len(IDX[w])))

# Einzelne Wörter sind oft mehrdeutig (order = Bestellung oder Reihenfolge). Sie zählen deshalb nur, wenn sie als Fachbegriff im Vokabeltrainer stehen und dessen deutsche Bedeutung in der deutschen Wendung vorkommt.
# Abkürzungen und Produktnamen (RAM, DNS, Linux, Docker) zählen immer.
def fold(s): return s.lower().replace("ä", "a").replace("ö", "o").replace("ü", "u").replace("ß", "ss")
DEOF = collections.defaultdict(set)
for l in B["LEX"].values():
    for en, de in l:
        if " " not in en: DEOF[stem(en)] |= {fold(w)[:6] for w in re.findall(r"[A-Za-zÄÖÜäöüß]{4,}", de)}
NAMES = collections.Counter(stem(w) for en, _ in POOL for w in re.findall(r"\b[A-Z][A-Za-z0-9+#.-]+", en))
PD = [fold(de) for _, de in POOL]
def means(k, i): return NAMES[k] >= .5*len(IDX[k]) or any(d in PD[i] for d in DEOF.get(k, ()))
def pick(title, terms, used):
    """Wendungen zu einem Thema: Treffer für den Titel (Wortgruppen, seltene Wörter) und für die Fachbegriffe des Themas.
    used = schon bei anderen Themen desselben Bereichs gezeigte Wendungen: Sie rücken nach hinten, damit sich die Themen weniger wiederholen."""
    F = {}
    title = re.sub(r"\(([^)]*)\)", r", \1,", title)
    for part in re.split(r"[,:;]| and | & | vs\.? | versus | or | for | in | with | of | to ", title):
        w = [x for x in toks(part) if x not in STOP and stem(x) not in SSTOP]
        if len(w) > 1: F[" ".join(w)] = sum(map(idf, w))*1.5+4
        for x in w:
            if x in EVERY: continue
            if len(IDX[x]) < 400 or len(w) == 1: F[x] = max(F.get(x, 0), idf(x)*(1 if len(w) == 1 else .55))
    for r, (en, _) in enumerate(terms):
        w = toks(en)
        if not w or en.lower() in NOTERM: continue
        k = " ".join(w); v = (sum(map(idf, w)) if len(w) > 1 else idf(w[0])*.8)*(1-.5*r/max(1, len(terms)))
        if len(w) == 1 and len(IDX[w[0]]) > 700: continue
        F[k] = max(F.get(k, 0), v)
    S, W = collections.Counter(), collections.defaultdict(list)
    for k, v in F.items():
        w = k.split(); base = min((IDX[x] for x in w), key=len)
        for i in base:
            if f" {k} " in CT[i] and (len(w) > 1 or means(k, i)): S[i] += v; W[i].append(k)
    def val(i):
        en = POOL[i][0]; n = len(en.split())
        return S[i]-2.5*used[i]+(3 if en.split()[0].lower() in VERB else 0)+(1.2 if 3 <= n <= 5 else 0)
    out, per, bags = [], collections.Counter(), []
    A4 = [i for i in sorted(S, key=lambda i: (-val(i), POOL[i][0])) if S[i] >= 4.2]
    L = [i for i in A4 if S[i] >= .25*max(S.values())]
    if len(L) < 40: L = A4[:max(40, len(L))]
    V = [i for i in L if POOL[i][0].split()[0].lower() in VERB]
    if len(V) >= 12: L = V
    cap = max(7, MAX//max(1, len({max(W[i], key=lambda k: F[k]) for i in L})))
    for i in L:
        k = max(W[i], key=lambda k: F[k]); b = set(CT[i].split())-STOP
        if per[k] >= (4 if " " not in k and len(IDX[k]) > 120 else cap) or any(len(b & c) >= .67*min(len(b), len(c)) and len(b & c) > 1 for c in bags) or any(POOL[i][1].lower() == POOL[j][1].lower() for j in out): continue
        per[k] += 1; bags.append(b); out.append(i)
        if len(out) == MAX: break
    used.update(out)
    return [list(POOL[i]) for i in out]
NOTERM = set("because of|due to|in order to|such as|as well as|instead of|in addition|for example|for instance|however|therefore|according to|in case of|as soon as|first conditional|make sure|as a result|in contrast|on the other hand|lead time|side effect|correlation|share|current state|need to know".split("|"))
SSTOP = {stem(w) for w in STOP}
EVERY = {stem(w) for w in B['SKIP']}

# Minikurse: nur Themen, deren Wendungen durchgesehen sind und passen (viele Titel sind Produktnamen, zu denen es in den Unterrichtsnotizen nichts gibt)
KEEP = set("""tls-security-protocol user-authorization-systems clean-code-principles code-optimization-strategies continuous-delivery-systems debugging-techniques refactoring-techniques scrum-project-framework
serverless-architecture javascript-programming-language data-analysis-techniques generative-ai-tools microsoft-sql-server sharding-in-databases azure-devops ci-cd-pipelines docker-containerization
kubernetes-container-orchestration service-mesh android-development mobile-application-development log4j-logging-framework hdfs-hadoop-distributed-file-system api-gateways ip-addressing load-balancing-systems
data-structures bytecode-and-virtual-machines web-servers css-styling-language css-grid-layout json-data-format web-accessibility xml-dom domain-name-systems-dns""".split())
A, FILES = [], {}
def area(key, name, art, topics):
    """topics: [(Schlüssel, Titel, Kennung in eigene.txt, [Wendungen])]"""
    s, t, L = SATZ.get(key, []), {}, []
    for k, title, full, ph in topics:
        ph = OWN.get(full) or ph          # von Hand geschriebene Wendungen ersetzen die automatische Auswahl
        if len(ph) < MIN: ph = []
        if art == "u" and k not in KEEP: ph = []
        if ph: t[k] = ph
        if ph and k in KEEP or art != "u": L.append([k, title, len(ph)])        # Minikurse ohne passende Wendungen erscheinen nicht; die Sätze des Bereichs gibt es trotzdem
    A.append([key, name, art, len(s), L]); FILES[key] = {"s": s, "t": t}
VTT = {(m.group(1).upper(), m.group(2), int(m.group(3))): a["items"] for a in VT if (m := re.match(r"(lf\d+)-(core|extra|history)-(\d+)$", a["id"]))}
DI = load("gateway/dialogthemen/index.json")
NAME = {x[0]: x[1] for x in DI["l"]}
for lf, ts in B["BY"].items():
    L, used = [], collections.Counter()
    for t in ts:
        k = f"{t['s']}-{t['n']}"; have = VTT.get((lf, t["s"], t["n"]))
        ph = [list(c) for x in have if (c := clean(*x))] if have else pick(t["t"], B["TERMS"][id(t)], used)
        L.append((k, t["t"], f"{lf}-{k}", ph))
    area(lf, B["META"].get(lf, lf) if lf.startswith("ZQ") else NAME.get(lf) or B["DE"].get(lf, lf), "l", L)
def rest(pre, art, items, terms=lambda t: []):
    g, used = collections.OrderedDict(), collections.defaultdict(collections.Counter)
    for t, c in items: g.setdefault(c, []).append((slug(t), t, f"{art}-{slug(t)}", pick(t, terms(t), used[c])))
    for c, L in g.items(): area(f"{pre}-{slug(c)}", c, art, L)
RT, k = {}, None
for p in sorted((ROOT/"tools/recherche-begriffe").glob("teil*.txt")):
    for z in p.read_text(encoding="utf-8").splitlines():
        if z.startswith("## "): k = z[3:].strip(); RT[k] = []
        elif " | " in z and k: RT[k].append((z.split(" | ")[0], ""))
rest("r", "r", [(x[0], x[1]) for x in DI["r"]], lambda t: RT.get(t, []))
KC = {x["c"] for x in load("gateway/tutorial-prompts.json") if slug(x["t"]) in KEEP}
rest("u", "u", [(x["t"], x["c"]) for x in load("gateway/tutorial-prompts.json") if slug(x["t"]) in KEEP or x["c"] not in KC])

KEYS = {a[0] for a in A} ; FULL = {(a[0] if a[2] == "l" else a[2])+"-"+t[0] for a in A for t in a[4]}
assert not set(SATZ)-KEYS, f"saetze.txt: unbekannt {set(SATZ)-KEYS}"
assert all(a[3] for a in A), "Bereich ohne Sätze: "+str([a[0] for a in A if not a[3]])
assert not set(OWN)-FULL, f"eigene.txt: unbekannt {set(OWN)-FULL}"
uniq = {x[0] for f in FILES.values() for l in [f["s"], *f["t"].values()] for x in l}
FILES["index"] = {"v": 1, "n": len(uniq), "a": A}
for q in sys.argv[1:]:
    for a in A:
        for t in a[4]:
            if (a[0] if a[2] == "l" else a[2])+"-"+t[0] == q: print("\n"+q, t[1]); [print("  ", x[0], "=", x[1]) for x in FILES[a[0]]["t"].get(t[0], [])]
old, want = 0, set()
for k, d in FILES.items():
    p = OUT/(k+".json"); want.add(p.name); txt = json.dumps(d, ensure_ascii=False, separators=(",", ":"))
    if p.exists() and p.read_text(encoding="utf-8") == txt: continue
    old += 1
    if not CHECK: OUT.mkdir(exist_ok=True); p.write_text(txt, encoding="utf-8")
for p in OUT.glob("*.json"):
    if p.name not in want:
        old += 1
        if not CHECK: p.unlink()
if CHECK: print(f"gateway/phrasen/ is {'out of date ('+str(old)+' files), run tools/build_phrasen.py' if old else 'up to date'}"); sys.exit(1 if old else 0)
for art in "lru":
    c = [t[2] for a in A if a[2] == art for t in a[4]]; print(art, "Bereiche", sum(a[2] == art for a in A), "Themen", len(c), "ohne", c.count(0), "Mittel", round(sum(c)/max(1, len(c)), 1), "Sätze", sum(a[3] for a in A if a[2] == art))
print("verschiedene Phrasen:", len(uniq))
