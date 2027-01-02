#!/usr/bin/env python3
"""Seite „Originaltexte“ (gateway/#originale) und Quiz-Rubrik o (quiz/#o-t<nr>), 2.1.2027, Wunsch von Kip:
echte englische IT-Texte (Sicherheitsmeldungen, Befehlshilfen, Fehlermeldungen, Statuscodes, PEP, WCAG, OWASP, NIST-Begriffe, Lizenzen …), und jeder neue Inhalt bringt möglichst viele Fragen mit Punkten.

  python3 tools/build_originale.py                 baut aus den Dateien in tools/original-fragen/ und gateway/originale/{kev,befehle}.json
  python3 tools/build_originale.py --check         prüft nur (Teil von check_site.py)
  python3 tools/build_originale.py --kev [DATEI]   holt zuerst die aktuellen Sicherheitsmeldungen der CISA (jede Woche: .github/workflows/originale.yml) -> jede passende neue Meldung ergibt eine neue Frage
  python3 tools/build_originale.py --tldr ORDNER   liest die Befehlshilfen neu aus einer Kopie von github.com/tldr-pages/tldr
Danach: python3 tools/build_topics.py (macht auch punkte/), python3 tools/build_search.py.

Ergebnis:
  gateway/original-quiz.json         {v,t:[{t,c}],q:[[Thema,Frage,richtig,falsch,falsch,falsch,Erklärung]]} wie history-quiz.json. Die Nummer eines Themas bleibt für immer gleich (neue Themen kommen ans Ende).
  gateway/originale/index.json       Beschreibung, Themen und Nachschlagetabelle je Sammlung für die Seite
Quellen in tools/original-fragen/:
  sammlungen.json  die Sammlungen (Reihenfolge = Reihenfolge auf der Seite)      eigene.txt  von Hand geschriebene Fragen
  statuscodes.txt, fehlermeldungen.txt, wcag.txt, owasp.txt, begriffe.txt        Tabellen: jede Zeile ergibt 2 oder 3 Fragen, die falschen Antworten kommen aus den anderen Zeilen
  befehle.txt      welche Befehle, mit deutscher Kurzerklärung                   schwachstellen.txt  CWE-Nummer -> einfache Erklärung
Neue Fragen: einfach eine Zeile in einer Tabelle ergänzen und neu bauen. Doppelte Fragen (auch mit anderen Sammlungen) werden gemeldet (eigene) oder weggelassen (Tabellen).
Lizenzen: KEV CC0 1.0; tldr-pages CC BY 4.0 (Nennung auf der Seite); OWASP-Namen CC BY-SA 4.0; WCAG: nur Nummern und Namen; alles andere eigene Texte."""
import json, re, sys, pathlib, hashlib, random, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); from optionen import nah, worte
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT, QUIZ = ROOT/"tools/original-fragen", ROOT/"gateway/originale", ROOT/"gateway/original-quiz.json"
KEVURL = "https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json"
AB = "2025-01-01"                 # Meldungen ab diesem Tag
CHECK = "--check" in sys.argv
def arg(n):
    if n not in sys.argv: return None
    i = sys.argv.index(n)+1; return sys.argv[i] if i < len(sys.argv) and not sys.argv[i].startswith("--") else ""
def js(o): return json.dumps(o, ensure_ascii=False, separators=(",", ":"))
def lines(f): return [l.rstrip("\n") for l in (SRC/f).read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("# ")]
def rnd(s): return random.Random(int(hashlib.sha256(s.encode()).hexdigest()[:12], 16))
def up(s): return s[:1].upper()+s[1:]

# ---------- Rohdaten holen ----------
k = arg("--kev")
if k is not None:
    raw = pathlib.Path(k).read_bytes() if k else urllib.request.urlopen(urllib.request.Request(KEVURL, headers={"User-Agent": "itenglish-gateway"}), timeout=120).read()
    d = json.loads(raw)
    E = [[v["cveID"], v["dateAdded"], v["vendorProject"].strip(), v["product"].strip(), " ".join(v["shortDescription"].split()), [int(c[4:]) for c in v.get("cwes", []) if c[4:].isdigit()]] for v in d["vulnerabilities"] if v["dateAdded"] >= AB]
    E.sort(key=lambda e: (e[1], e[0]))
    old = json.loads((OUT/"kev.json").read_text(encoding="utf-8"))["e"] if (OUT/"kev.json").exists() else []
    if len(E) < 600 or len(E) < len(old)*.95: sys.exit(f"Verzeichnis unvollständig: {len(E)} Meldungen, bisher {len(old)}")
    if E != old:
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT/"kev.json").write_text('{"v":1,"d":"'+d["dateReleased"][:10]+'","e":[\n'+",\n".join(js(e) for e in E)+"\n]}", encoding="utf-8")
    print("Sicherheitsmeldungen:", len(E), "davon neu:", len(E)-len(old))
t = arg("--tldr")
def cmd(s, long):
    s = re.sub(r"\{\{\[([^|\]{}]+)\|([^\]{}]+)\]\}\}", lambda m: m.group(2 if long else 1), s)
    return re.sub(r"\{\{(.*?)\}\}", r"\1", s) if "|" not in "".join(re.findall(r"\{\{(.*?)\}\}", s)) else None
if t:
    G = []
    for l in lines("befehle.txt"):
        if l.startswith("## "): G.append([l[3:], []]); continue
        m = re.fullmatch(r"(\w+)/([\w-]+) = (.*?)(?: ~(\w))?", l); f = pathlib.Path(t)/"pages"/m[1]/(m[2]+".md"); ex = []
        for d, c in re.findall(r"^- (.+?):?\n\n`(.+)`$", f.read_text(encoding="utf-8"), re.M):
            a, b = cmd(c, 0), cmd(c, 1); d = re.sub(r"\[(\w+)\]", r"\1", d).replace("`", "").strip()
            if not a or not b or "`" in c or len(a) > 95 or len(b) > 110 or len(d) > 130 or re.search(r"\w/\w+ (the|a) |display help|\bversion\b$", d, re.I) or "{{" in b: continue
            if b.startswith(("#", "<")) or re.match(r"View documentation|Press |\(Interactive\)|\(In ", d): continue   # Tasten und Verweise auf andere Seiten
            ex.append([up(d), a] + ([b] if b != a else []))
        G[-1][1].append([m[2].replace("-", " ") if m[2].split("-")[0] in ("docker",) else m[2].replace("-", " ", 1) if m[2].split("-")[0] in ("git", "kubectl") else m[2], m[3], ex] + ([m[4]] if m[4] else []))
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT/"befehle.json").write_text('{"v":1,"g":'+js(G)+'}', encoding="utf-8")
    print("Befehle:", sum(len(g[1]) for g in G), "Beispiele:", sum(len(c[2]) for g in G for c in g[1]))

# ---------- Fragen sammeln ----------
S = json.loads((SRC/"sammlungen.json").read_text(encoding="utf-8")); NAME = {s["id"]: s["n"] for s in S}
seen, err, T, TAB, drop = {}, [], [], {s["id"]: [] for s in S}, 0
for o in ("history", "research", "gaming", "tutorial", "rfc"):
    for q in json.loads((ROOT/f"gateway/{o}-quiz.json").read_text(encoding="utf-8"))["q"]: seen[(q[1].lower(), q[2].lower())] = o
def topic(c, t): T.append((c, t, [])); return T[-1][2]
def put(L, q, right, wrong, e, own=""):
    global drop
    wrong = list(dict.fromkeys(wrong))[:3]; key = (q.lower(), right.lower())
    if len(wrong) < 3 or len({x if own else x.lower() for x in [right]+wrong}) != 4:
        if own: err.append(own+": Antworten nicht verschieden")
        drop += 1; return
    if key in seen:
        if own: err.append(f"{own}: Frage gibt es schon ({seen[key]}): {q}")
        drop += 1; return
    seen[key] = "originale"; L.append([q, right]+wrong+[e])
def pick(right, pool, q, n=3):
    """falsche Antworten: zufällig, aber in der Länge nah an der richtigen und meistens mindestens eine davon nicht kürzer"""
    r = rnd(q); P = [x for x in dict.fromkeys(pool) if x.lower() != right.lower()]; r.shuffle(P)
    P.sort(key=lambda x: abs(len(x)-len(right))//12)
    W = P[:max(n, min(len(P), 7))]; r.shuffle(W); w = W[:n]
    if w and max(map(len, w)) < len(right) and (len(right) > max(map(len, w))+5 or r.random() < .5):
        L = [x for x in P if len(x) >= len(right) and x not in w]
        if L: w[-1] = L[0]
    return w
def table(f):
    G = []
    for l in lines(f):
        if l.startswith("## "): G.append([l[3:], []])
        else: G[-1][1].append([x.strip() for x in l.split(" | ")])
    return G
def sib(G, i, j): return [r[j] for k, g in enumerate(G) if k == i for r in g[1]] , [r[j] for g in G for r in g[1]]
def near(G, i, j, right, q):
    a, b = sib(G, i, j)
    # Regel von Kip (2.1.2027): falsche Antworten aus anderen Themen, nie aus richtigen Antworten desselben Themas. OWASP hat nur ein Thema, dort bleibt die Liste.
    weit = [x for x in b if x not in a and not nah(x, right)]; return pick(right, weit if len(weit) >= 8 else a if len(a) >= 8 else b, q)
def fremd(G, i, name, text, q):
    """Namen aus anderen Themen, deren Beschreibung nicht ebenfalls passt"""
    here = {name(r) for r in G[i][1]}; return [name(r) for k, g in enumerate(G) if k != i for r in g[1] if name(r) not in here and not nah(r[2], text)]

# 1. Sicherheitsmeldungen
CWE = []
for l in lines("schwachstellen.txt"):
    n, en, de, g = l.split(" | "); CWE.append(({int(x) for x in n.split()}, en, de, g))
EFF = [(r"execut\w+ (of )?(\w+[- ]){0,3}(code|commands?|scripts?|javascript|payloads?)\b|code execution|command execution|run arbitrary", "Run their own programs or commands on the system", "Eigenen Code oder eigene Befehle ausführen"),
       (r"escalat|elevat\w+ (of )?privilege|elevated privilege|gain (root|system|administrat\w+) ", "Get more rights than they had before", "Mehr Rechte bekommen, als man hatte"),
       (r"disclos|obtain (\w+ )?(sensitive|information)|sensitive (information|data|files)|read (arbitrary|sensitive|local)|leak|steal", "See information that should stay secret", "Vertrauliche Informationen lesen"),
       (r"bypass", "Get around a protection of the system", "Einen Schutz umgehen"),
       (r"denial[- ]of[- ]service|\bcrash", "Stop the system or make it crash", "Das System zum Absturz bringen oder lahmlegen"),
       (r"spoof", "Pretend to be somebody or something else", "Sich als jemand oder etwas anderes ausgeben")]
WHO = {"no": ("Anybody who can reach the system, even without a login", "unauthenticated = ohne Anmeldung"), "yes": ("Only somebody who is already logged in", "authenticated = angemeldet"),
       "adm": ("Only somebody with special rights, such as an administrator", "privileged / with administrative privileges = mit besonderen Rechten"), "loc": ("Only somebody who can already use the device itself", "local = direkt auf dem Gerät, nicht nur über das Netz")}
NET = re.compile(r"cisco|fortinet|palo alto|juniper|ivanti|citrix|sonicwall|check point|f5|d-link|tp-link|zyxel|netgear|draytek|asus|mikrotik|watchguard|sophos|tenda|edimax|array|ubiquiti|progress|barracuda|mitel|four-faith|dasan|teltonika|sierra", re.I)
OPEN = re.compile(r"linux|apache|gnu|php|wordpress|redis|sudo|git\b|gogs|roundcube|drupal|joomla|craft|openssh|exim|samba|libxml|kernel|langflow|meta|react|vite|eslint|prettier|nginx|jenkins|grafana|nextjs|vercel|mongodb|elastic|n8n|docker|kubernetes|openplc|debian|red ?hat|qualitia|rails|synacor|zimbra|glpi|webmin|libraesva|laravel|livewire|perl|python", re.I)
def group(v):
    if v == "Microsoft": return 0
    if v in ("Apple", "Google", "Android", "Qualcomm", "Arm", "Samsung", "Mozilla"): return 1
    if NET.search(v): return 2
    return 3 if OPEN.search(v) else 4
KT = [topic("kev", x) for x in ("Meldungen zu Microsoft", "Meldungen zu Apple, Google und Smartphones", "Meldungen zu Netzwerkgeräten", "Meldungen zu Linux und offener Software", "Meldungen zu anderen Herstellern")]
KEV = json.loads((OUT/"kev.json").read_text(encoding="utf-8"))
for cve, day, ven, prod, txt, cw in KEV["e"]:
    s = txt if len(txt) <= 300 else re.split(r"(?<=[a-z\)]\.) (?=[A-Z])", txt)[0]
    if len(s) > 300: continue
    rows = [r for r in CWE if set(cw) & r[0]]; kinds = []
    if cw and len(rows) == 1 and all(any(c in r[0] for r in CWE) for c in cw): kinds += ["w", "w"]
    ef = [e for e in EFF if re.search(e[0], txt, re.I)]
    if len(ef) == 1 and re.search(ef[0][0], s, re.I): kinds += ["e"]   # die Wirkung muss im gezeigten Text stehen
    un, au = re.search(r"unauthenticated|without authentication|pre-auth", s, re.I), re.search(r"(?<!un)\bauthenticated\b(?! remote attackers? without)", s, re.I)
    ad, lo = re.search(r"with (\w+ )?(administrat\w+|admin|high|elevated) (privileges|rights|access)|\bprivileged (attacker|user)|high(ly)?[- ]privileged", s, re.I), re.search(r"\blocal(ly)? (attacker|user|authenticated)|attacker with local", s, re.I)
    wh = "no" if un and not (au or ad or lo) else "adm" if ad and not (un or lo) else "loc" if lo and not (un or au or ad) else "yes" if au and not (un or ad or lo) else ""
    if wh and not (wh == "yes" and not re.search("authenticated (remote )?(attacker|user)", s, re.I)): kinds.append("o")
    if not kinds: continue
    t3 = rnd(cve).choice(kinds); head = f'{cve}: "{s}" '; L = KT[group(ven)]
    if t3 == "w":
        r = rows[0]; q = head+"What is the weakness?"; put(L, q, r[1], pick(r[1], [x[1] for x in CWE if x[3] != r[3]], q), r[2]+".")
    elif t3 == "e":
        q = head+"What can attackers do with it?"; put(L, q, ef[0][1], pick(ef[0][1], [x[1] for x in EFF], q), ef[0][2]+".")
    else:
        q = head+"Who can use this weakness?"; put(L, q, WHO[wh][0], [WHO[x][0] for x in WHO if x != wh], WHO[wh][1]+".")

# 2. Befehle
B = json.loads((OUT/"befehle.json").read_text(encoding="utf-8"))["g"]
for g, cmds in B:
    L = topic("befehle", g); tag = {c[0]: (c[3] if len(c) > 3 else c[0]) for c in cmds}
    for c in cmds:
        own = c[2]; far = [(x, e) for x in cmds if tag[x[0]] != tag[c[0]] for e in x[2]]
        for d, a, *b in own:
            b = b[0] if b else a; de = f"`{c[0]}` = {c[1]}."
            def mixin(right, here, there, q):
                h = pick(right, here, q, 2); return h + pick(right, [x for x in there if x not in h], q, 3-len(h))
            q = f"What does `{a}` do?"; put(L, q, d, mixin(d, [e[0] for e in own if e[1] != a], [e[0] for _, e in far], q), de)
            q = f'Task: "{d}." Which command fits best?'; code = lambda e: "`"+(e[2] if len(e) > 2 else e[1])+"`"
            put(L, q, "`"+b+"`", mixin("`"+b+"`", [code(e) for e in own if e[0] != d], [code(e) for _, e in far], q), de)

# 3. Tabellen
G = table("fehlermeldungen.txt")
for i, (t, R) in enumerate(G):
    L = topic("fehler", t); TAB["fehler"].append([t, [[r[0], r[1], r[3]] for r in R]])
    for m, mean, step, de in R:
        q = f'You see this message: "{m}" What does it mean?'; put(L, q, mean, near(G, i, 1, mean, q), de)
        q = f'You see this message: "{m}" Which first step fits best?'; put(L, q, step, near(G, i, 2, step, q), de)
G = table("statuscodes.txt")
for i, (t, R) in enumerate(G):
    L = topic("status", t); TAB["status"].append([t, [[r[0]+" "+r[1], r[2], r[4]] for r in R]])
    for c, n, mean, case, de in R:
        q = f"A web server answers with status {c}. What does it mean?"; put(L, q, mean, near(G, i, 2, mean, q), f"{c} {n}: {de}")
        q = f"{case} Which status code fits?"; full = fremd(G, i, lambda r: f"{r[0]} {r[1]}", mean, q); put(L, q, f"{c} {n}", pick(f"{c} {n}", full, q), de)
for l in lines("eigene.txt"):
    if l.startswith("## "):
        c, t = l[3:].split(": ", 1); c = {"versionshinweise": "release", "stoerungsberichte": "vorfall", "lizenzen": "lizenz", "datenblaetter": "daten"}.get(c, c)
        L = topic(c, t); continue
    p = [x.strip() for x in l.split(" | ")]
    if len(p) != 6 or not all(p): err.append("eigene.txt: Zeile braucht 6 Teile: "+l[:80]); continue
    put(L, p[0], p[1], p[2:5], p[5], "eigene.txt")
G = table("wcag.txt")
for i, (t, R) in enumerate(G):
    L = topic("wcag", t); TAB["wcag"].append([t, [[r[0]+" "+r[1], r[2], r[4]] for r in R]])
    for c, n, mean, bad, de in R:
        q = f'WCAG {c} is called "{n}". What does it ask for?'; put(L, q, mean, near(G, i, 2, mean, q), de)
        q = f"{bad} Which WCAG rule is broken?"; full = fremd(G, i, lambda r: f"{r[0]} {r[1]}", mean, q); put(L, q, f"{c} {n}", pick(f"{c} {n}", full, q), de)
G = table("owasp.txt")
for i, (t, R) in enumerate(G):
    L = topic("owasp", t); TAB["owasp"].append([t, [[r[0]+":2025 "+r[1], r[2], r[5]] for r in R]])
    for c, n, mean, ex, prot, de in R:
        q = f'What does the OWASP risk "{n}" mean?'; put(L, q, mean, near(G, i, 2, mean, q), de)
        q = f"{ex}. Which OWASP risk is this?"; put(L, q, n, pick(n, [r[1] for r in R], q), de)
        q = f'What helps best against "{n}"?'; put(L, q, prot, near(G, i, 4, prot, q), de)
G = table("begriffe.txt")
for i, (t, R) in enumerate(G):
    L = topic("nist", t); TAB["nist"].append([t, [[r[0], r[1], r[2]] for r in R]])
    for w, mean, de in R:
        q = f'In IT security, what does "{w}" mean?'; put(L, q, mean, near(G, i, 1, mean, q), f"{w} = {de}.")
        q = f'{mean}: Which term fits?'; hier = {r[0] for r in R}; put(L, q, w, pick(w, [r[0] for k, g2 in enumerate(G) if k != i for r in g2[1] if r[0] not in hier and not nah(r[1], mean) and not worte(r[0]) & worte(mean)], q), f"{w} = {de}.")
if err: sys.exit("\n".join(err))

# ---------- Reihenfolge der Themen: bestehende Nummern bleiben, Neues kommt ans Ende ----------
order = [(x["c"], x["t"]) for x in json.loads(QUIZ.read_text(encoding="utf-8"))["t"]] if QUIZ.exists() else []
pos = {s["id"]: i for i, s in enumerate(S)}; new = {(NAME[c], t): q for c, t, q in sorted(T, key=lambda x: pos[x[0]])}
gone = [x for x in order if x not in new]
if gone: sys.exit("Thema verschwunden (Nummern würden sich verschieben): "+str(gone))
order += [x for x in new if x not in order]
D = {"v": 1, "t": [{"t": t, "c": c} for c, t in order], "q": [[i]+q for i, x in enumerate(order) for q in new[x]]}
IX = {"v": 1, "n": len(D["q"]), "d": KEV["d"], "s": [dict(s, t=[[i, t, len(new[(c, t)])] for i, (c, t) in enumerate(order) if c == s["n"]], tab=TAB[s["id"]]) for s in S]}
thin = [f"{t}: {len(new[(c,t)])}" for c, t in order if len(new[(c, t)]) < 10]
if thin: sys.exit("weniger als 10 Fragen: "+", ".join(thin))
res = [(QUIZ, js(D)), (OUT/"index.json", js(IX))]
lon = sum(1 for q in D["q"] if len(q[2]) > max(map(len, q[3:6]))); far5 = sum(1 for q in D["q"] if len(q[2]) > max(map(len, q[3:6]))+5)
print(f"Originaltexte: {len(S)} Sammlungen, {len(order)} Themen, {len(D['q'])} Fragen ({drop} weggelassen); richtige Antwort am längsten: {lon}, deutlich: {far5}")
if CHECK: sys.exit("gateway/original-quiz.json oder gateway/originale/index.json ist veraltet: python3 tools/build_originale.py" if any(not f.exists() or f.read_text(encoding="utf-8") != s for f, s in res) else 0)
for f, s in res: f.write_text(s, encoding="utf-8")
