#!/usr/bin/env python3
"""Blog des Gateways: blog/ (Übersicht), blog/<name>/ (ein Beitrag), blog/bibliothek/ (alle Beiträge als kleine Symbole), blog/studio/ (Werkzeug des Trainers).
Quelle ist eine Datei pro Beitrag: blog/posts/<name>.json. Die fertigen Seiten nie von Hand ändern.
Wird von tools/build_topics.py aufgerufen. Format und Regeln eines Beitrags: tools/blog/RULES.md.
Beitragsseiten haben KEIN Bild (Wunsch von Kip, 30.12.2026): weder die geschriebenen Beiträge noch die selbst erstellten. blog/bild.js zeichnet nur noch das Bild im Beitragsrad der Übersicht (im Browser); dafür bleibt das Feld "icons".
Jeder Beitrag ist zweisprachiges Lernmaterial (Wunsch von Kip, 30.12.2026): Englisch ist die Zielsprache, Deutsch hilft. Felder dafür: html_de (deutsche Fassung, Absatz für Absatz),
key (wichtige Sätze mit einer [Lücke], englisch und deutsch), talk_de. blog/punkte.js macht daraus Übungen mit Punkten (Wörter zuordnen, Lückentext, Satzbau, Quiz), die für die Rangliste zählen.
blog/neu/ = Beitrag selbst erstellen (blog/gen/gen.js, ohne KI); die Listen für seine Auswahlfelder schreibt diese Datei nach blog/gen/index.json.
Automatische Beiträge (dreimal täglich): tools/blog/AUTO.md und tools/blog/auto.py.
JEDER BEITRAG NUR EINMAL (Wunsch von Kip, 31.12.2026): clash() und dupes() lassen keinen zweiten Beitrag mit demselben Thema (Feld "ref"), demselben Titel, demselben Text
oder derselben automatischen Zeit ("auto") zu, auch nicht als Entwurf. Geprüft bei "check", beim Bau der Seiten, im Blog-Studio (tools/blog/run.py) und bei den automatischen Beiträgen.
Selbst erstellte Beiträge (blog/gen/gen.js): genau einer pro Thema, und keiner zu einem Thema, das schon einen Beitrag in der Bibliothek hat (Liste "x" in blog/gen/index.json).

Von Hand prüfen:  python3 tools/blog_pages.py check [blog/posts/<name>.json ...]   (ohne Datei: alle Beiträge)"""
import hashlib, datetime, html, json, pathlib, re, subprocess, sys
from html.parser import HTMLParser
ROOT = pathlib.Path(__file__).resolve().parent.parent
e = lambda s: html.escape(str(s), quote=True)
MON = "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split()
def datum(d): return f"{d.day}. {MON[d.month-1]} {d.year}"

# Kategorien: Schlüssel -> (Name auf der Seite, Beschreibung für das Studio). Auch in blog/studio/studio.js und blog/quick.js (CATS) ändern.
CATS = {
    "lernfeld": "Lernfeld", "recherche": "Recherche", "anleitung": "Anleitung", "grammatik": "Grammatik", "wortschatz": "Wortschatz",
    "lerntipps": "Lerntipps", "pruefung": "Prüfung", "geschichte": "Computergeschichte", "technik": "Technik & Trends",
    "virtlantis": "Virtlantis", "gateway": "Neues im Gateway", "kurs": "Aus dem Kurs",
}
LEVELS = ("A1–A2", "A2–B1", "B1–B2", "C1–C2")
# Titel der selbst erstellten Beiträge (Vorlagen TT, TR, TG und "Gateway-Tipp" in blog/gen/gen.js): ein geschriebener Beitrag darf nicht so heißen, sonst gäbe es einen Titel zweimal. Mit gen.js zusammen ändern.
OWN = re.compile(r"(: Key Ideas in Plain English| Explained in Five Questions|: What a Beginner Should Know|: A Short Research Briefing|: Facts, Terms and Questions|: Model Sentences and a Quick Test|: Examples, Typical Mistakes and a Test)$|^(A Quick Guide to |Understanding .+ in Five Questions$|Grammar in Action: |Gateway-Tipp: )", re.I)
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
ZBOOK = '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><circle class="r2" cx="60" cy="60" r="54"/><circle class="r1" cx="60" cy="60" r="46"/><ellipse class="gl" cx="60" cy="56" rx="30" ry="26"/><g class="bk"><path class="st pg" d="M60 66C51 58 37 57 26 61v30c11-4 25-3 34 5z"/><path class="st pg" d="M60 66c9-8 23-9 34-5v30c-11-4-25-3-34 5z"/><path class="st" d="M20 66v30c13-4 29-3 40 5 11-8 27-9 40-5V66"/><path class="st ln" d="M33 69c7-1.600 14-.5 20 3M33 77c7-1.600 14-.5 20 3M33 85c7-1.600 14-.5 20 3M87 69c-7-1.600-14-.5-20 3M87 77c-7-1.600-14-.5-20 3M87 85c-7-1.600-14-.5-20 3"/></g><g class="sp"><g transform="translate(60 40)"><path d="M0-9 2.200-2.200 9 0 2.200 2.200 0 9-2.200 2.200-9 0-2.200-2.200z"/></g><g class="c" transform="translate(40 46)"><path d="M0-5 1.300-1.300 5 0 1.300 1.300 0 5-1.300 1.300-5 0-1.300-1.300z"/></g><g transform="translate(81 44)"><path d="M0-6 1.500-1.500 6 0 1.500 1.500 0 6-1.500 1.500-6 0-1.500-1.500z"/></g><g class="c" transform="translate(70 30)"><path d="M0-4 1-1 4 0 1 1 0 4-1 1-4 0-1-1z"/></g><g transform="translate(48 30)"><path d="M0-4 1-1 4 0 1 1 0 4-1 1-4 0-1-1z"/></g><g class="c" transform="translate(92 58)"><path d="M0-3.500.900-.900 3.500 0 .900.900 0 3.500-.900.900-3.500 0-.900-.900z"/></g></g></svg>'
RESERVED = {"studio", "posts", "index", "alle", "neu", "gen", "bibliothek"}
TAGS = {"p", "h2", "h3", "ul", "ol", "li", "b", "strong", "i", "em", "code", "pre", "blockquote", "a", "br", "table", "thead", "tbody", "tr", "th", "td", "span", "mark", "details", "summary"}
VOID = {"br"}
ATTR = {"a": {"href"}, "span": {"lang"}, "p": {"lang"}, "li": {"lang"}, "blockquote": {"lang"}, "td": {"lang"}, "th": {"scope"}, "code": {"lang"}, "pre": {"lang"}}

_I = []
def icons():
    """Namen der Symbole, die blog/bild.js zeichnen kann"""
    if not _I: _I.extend(x for x in re.findall(r"^([a-z]+):\"M", (ROOT/"blog/bild.js").read_text(encoding="utf-8"), re.M) if x not in ("braces", "prompt", "carets", "tag", "dots", "equals", "hash"))
    return _I
def symbols(items):
    """items: [{slug, text, cat, icons}] -> {slug: SVG-Pfad des Hauptsymbols (24 x 24)}, für die kleinen Kacheln der Bibliothek. Gewählt von blog/bild.js wie im Beitragsrad, deshalb läuft das hier über node."""
    js = "const B=require(process.argv[1]);let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const m={};for(const x of JSON.parse(s))m[x.slug]=B.path(B.pick(x)[0]);process.stdout.write(JSON.stringify(m))})"
    r = subprocess.run(["node", "-e", js, str(ROOT/"blog/bild.js")], input=json.dumps(items), capture_output=True, text=True)
    if r.returncode: sys.exit("Blog: blog/bild.js could not choose the symbols for blog/bibliothek/ (node is needed): "+r.stderr.strip()[-400:])
    return json.loads(r.stdout)

def good_link(u, extern=None):
    """Innerhalb des Gateways: Adresse ab dem Hauptordner (gateway/#grammar, thema/lf3/…/). Andere Websites: https://…"""
    if re.fullmatch(r"https://[^\s\"'<>]+", u or ""): return extern is not False
    if extern: return False
    if not u or re.match(r"[a-z][a-z0-9+.-]*:|//|/|\.\.?/|#", u, re.I) or re.search(r"[\s\"'<>\\]", u): return False
    path = u.split("#")[0].split("?")[0]
    if path.startswith("blog/") and path != "blog/": return bool(re.fullmatch(r"blog/[a-z0-9-]+/", path))   # anderer Beitrag: tools/check_site.py prüft, ob es ihn gibt
    t = ROOT/path
    if path == "gateway/" and "#" in u: return u.split("#")[1].split("?")[0] in routes()
    return (t/"index.html").exists() if t.is_dir() else t.exists()

_R = []
def routes():
    """Seiten des Haupt-Gateways (gateway/#name), wie tools/check_site.py sie prüft"""
    if not _R:
        m = (ROOT/"gateway/index.html").read_text(encoding="utf-8")
        r = set(json.loads("["+re.search(r"var PAGES=\[(.*?)\]", m).group(1)+"]")) | set(re.findall(r'h==="([a-z-]+)"', re.search(r"function routeOf.*", m).group(0)))
        r |= {x.lower() for x in json.loads(re.search(r"^const LFS = (\[.*?\]);", m, re.M).group(1))} | {"prompts", "trainerprompts"}
        _R.append(r)
    return _R[0]

class Body(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.err, self.open, self.out, self.text, self.top = [], [], [], [], 0
    def handle_starttag(self, tag, attrs):
        if tag not in TAGS: self.err.append(f"tag <{tag}> is not allowed"); return
        a = ""
        for k, v in attrs:
            if k not in ATTR.get(tag, ()): self.err.append(f"<{tag} {k}=…> is not allowed"); continue
            if k == "href":
                if not good_link(v): self.err.append(f"link {v!r}: use https://… for other websites, or an existing address inside the Gateway written from the main folder (gateway/#grammar)"); continue
                a += f' href="{e(v)}"'+(' target="_blank" rel="noopener"' if v.startswith("https://") else "")
            elif k == "lang":
                if v not in ("en", "de"): self.err.append(f"lang={v!r}: only en or de"); continue
                a += f' lang="{v}"'
            elif k == "scope" and v in ("col", "row"): a += f' scope="{v}"'
        if not self.open and tag not in VOID: self.top += 1   # Blöcke der obersten Ebene: html und html_de müssen gleich viele haben
        if tag == "table": self.out.append('<div class="tw">')
        self.out.append(f"<{tag}{a}>")
        if tag not in VOID: self.open.append(tag)
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID and self.open and self.open[-1] == tag: self.open.pop(); self.out.append(f"</{tag}>")
    def handle_endtag(self, tag):
        if tag in VOID or tag not in TAGS: return
        if not self.open or self.open[-1] != tag: self.err.append(f"</{tag}> closes nothing or the wrong element"); return
        self.open.pop(); self.out.append(f"</{tag}>"+("</div>" if tag == "table" else ""))
    def handle_data(self, d): self.out.append(e(d).replace("&#x27;", "'").replace("&quot;", '"')); self.text.append(d)
    def handle_comment(self, d): self.err.append("comments are not allowed")

def body(src):
    """Prüft den Text eines Beitrags und gibt ihn sauber zurück: (HTML, Fehler, reiner Text)"""
    p = Body(); p.feed(src or ""); p.close()
    if p.open: p.err.append("not closed: "+", ".join(f"<{t}>" for t in p.open))
    return "".join(p.out), p.err, " ".join("".join(p.text).split())

def tops(src):
    p = Body(); p.feed(src or ""); p.close(); return p.top
GAP = re.compile(r"\[([^\[\]]+)\]")
def key_plain(en): return " ".join(GAP.sub(r"\1", en).split())
def key_html(en): return GAP.sub(r"<b>\1</b>", e(" ".join(en.split())), 1)
def points(d):
    """Mögliche Punkte eines Beitrags; dieselben Regeln wie in blog/punkte.js (PT und die Mindestzahlen dort)"""
    v = len(d.get("vocab") or []); k = d.get("key") or []; b = [x for x in k if 4 <= len(key_plain(x["en"]).split()) <= 14]
    return (v*5 if v >= 3 else 0)+(len(k)*10 if len(k) >= 3 else 0)+(len(b)*10 if len(b) >= 2 else 0)+len(d.get("quiz") or [])*10

def check(name, d, lfs=None):
    """Fehler eines Beitrags als Liste englischer Sätze (leer = in Ordnung)"""
    E = []
    def need(k, typ, lo=0, hi=10**6, opt=False):
        v = d.get(k)
        if v is None and opt: return None
        if not isinstance(v, typ) or isinstance(v, bool): E.append(f"{k}: missing or wrong type"); return None
        if isinstance(v, (str, list)) and not lo <= len(v) <= hi: E.append(f"{k}: length {len(v)} is outside {lo} to {hi}"); return None
        return v
    if not isinstance(d, dict): return ["the file must hold one JSON object"]
    if not SLUG.fullmatch(name) or len(name) > 70 or name in RESERVED: E.append("file name: lowercase letters, digits and hyphens only, at most 70 characters")
    extra = set(d)-{"title", "date", "updated", "status", "category", "lf", "level", "lang", "teaser", "minutes", "tags", "html", "vocab", "quiz", "talk", "links", "sources", "icons", "auto", "ref", "html_de", "key", "talk_de"}
    if extra: E.append("unknown fields: "+", ".join(sorted(extra)))
    need("title", str, 8, 90); need("teaser", str, 40, 230)
    if isinstance(d.get("title"), str) and OWN.search(d["title"].strip()): E.append("title: this wording is reserved for the entries that visitors build themselves on blog/neu/ (blog/gen/gen.js, lists TT, TR, TG), so that no title exists twice. Write a different title.")
    for k in ("date", "updated"):
        v = need(k, str, 10, 10, opt=k == "updated")
        if v:
            try: datetime.date.fromisoformat(v)
            except ValueError: E.append(f"{k}: write the date as 2026-12-31")
    if d.get("status") not in ("draft", "published"): E.append("status: draft or published")
    if d.get("category") not in CATS: E.append("category: one of "+", ".join(CATS))
    if d.get("level") not in LEVELS: E.append("level: one of "+", ".join(LEVELS))
    if d.get("lang") not in ("en", "de"): E.append("lang: en or de")
    lf = need("lf", str, 0, 12, opt=True)
    if lf and lfs is not None and lf not in lfs: E.append(f"lf: {lf!r} is not a Lernfeld of the Themenpool (examples: LF3, LF10a, ZQ-ITIL). Leave it empty if none fits.")
    m = need("minutes", int)
    if m is not None and not 1 <= m <= 30: E.append("minutes: 1 to 30")
    for t in need("icons", list, 0, 6, opt=True) or []:
        if t not in icons(): E.append(f"icons: {t!r} is not a symbol of blog/bild.js. Possible: "+", ".join(icons())); break
    for k in ("auto", "ref"): need(k, str, 3, 80, opt=True)
    if isinstance(d.get("ref"), str) and d["ref"] not in topics(): E.append(f"ref: {d['ref']!r} is no topic of the Gateway. Forms: t:LF3|core|19 (Themenpool topic, see gateway/dialogthemen/index.json), r:<name> (research topic), g:<number> (grammar unit), w:<name> (Gateway page, see \"w\" in blog/gen/index.json). Leave the field out if the entry is not the entry for exactly one such topic.")
    for t in need("tags", list, 0, 6, opt=True) or []:
        if not isinstance(t, str) or not 2 <= len(t) <= 30: E.append("tags: short words")
    src = need("html", str, 300, 30000)
    if src:
        _, err, text = body(src); E += ["html: "+x for x in err[:8]]
        if "<h1" in src: E.append("html: no h1, the title is the heading")
        if len(text.split()) < 120: E.append("html: the text is too short (under 120 words)")
    de = need("html_de", str, 200, 40000, opt=d.get("lang") != "en")
    if d.get("lang") == "en" and d.get("html_de") is None: E.append("html_de: an English entry needs the German version of the text (same blocks in the same order), see tools/blog/RULES.md")
    if de:
        _, err, _ = body(de); E += ["html_de: "+x for x in err[:8]]
        if src and tops(de) != tops(src): E.append(f"html_de: it has {tops(de)} blocks on the top level (p, h2, ul, table …), html has {tops(src)}. Both need the same blocks in the same order, so that each German paragraph can stand under its English one.")
    ks = need("key", list, 3, 6, opt=d.get("lang") != "en")
    if d.get("lang") == "en" and d.get("key") is None: E.append("key: an English entry needs 3 to 6 key sentences, see tools/blog/RULES.md")
    for k in ks or []:
        if not (isinstance(k, dict) and set(k) == {"en", "de"} and all(isinstance(k[x], str) and k[x].strip() for x in k) and len(GAP.findall(k["en"])) == 1 and 4 <= len(key_plain(k["en"]).split()) <= 14 and len(k["en"]) <= 160 and "<" not in k["en"]+k["de"]):
            E.append('key: each entry is {"en": "English sentence of 4 to 14 words with exactly one [gap word] in square brackets", "de": "German translation"}'); break
    if ks and len({GAP.findall(k["en"])[0].lower() for k in ks if isinstance(k, dict) and isinstance(k.get("en"), str) and GAP.findall(k["en"])}) < len(ks): E.append("key: every sentence needs a different gap word")
    td = need("talk_de", list, 0, 8, opt=True)
    if td is not None and (len(td) != len(d.get("talk") or []) or not all(isinstance(x, str) and x.strip() for x in td)): E.append("talk_de: one German translation for each entry of talk, in the same order")
    for p in need("vocab", list, 0, 20, opt=True) or []:
        if not (isinstance(p, list) and len(p) == 2 and all(isinstance(x, str) and x.strip() for x in p)): E.append('vocab: each entry is ["english collocation", "Deutsche Übersetzung"]'); break
    for q in need("quiz", list, 0, 8, opt=True) or []:
        if not (isinstance(q, dict) and isinstance(q.get("q"), str) and isinstance(q.get("o"), list) and 3 <= len(q["o"]) <= 4 and all(isinstance(x, str) and x for x in q["o"]) and isinstance(q.get("a"), int) and not isinstance(q.get("a"), bool) and 0 <= q["a"] < len(q["o"]) and isinstance(q.get("e", ""), str) and len(set(q["o"])) == len(q["o"])):
            E.append('quiz: each entry is {"q": question, "o": [3 or 4 different answers], "a": number of the right one starting at 0, "e": short explanation}'); break
    for t in need("talk", list, 0, 8, opt=True) or []:
        if not isinstance(t, str) or len(t) < 12: E.append("talk: a list of questions"); break
    for k, ext in (("links", False), ("sources", True)):
        for l in need(k, list, 0, 8, opt=True) or []:
            if not (isinstance(l, dict) and isinstance(l.get("t"), str) and l["t"].strip() and isinstance(l.get("u"), str)): E.append(f'{k}: each entry is {{"t": text, "u": address}}'); break
            if not good_link(l["u"], ext): E.append(f"{k}: {l['u']!r} "+("must be a full https:// address" if ext else "must be an existing address inside the Gateway, written from the main folder, like gateway/#grammar or thema/"))
    return E

_T = []
def topics():
    """Alle Themen, zu denen es genau einen Beitrag geben darf, in der Schreibweise des Feldes "ref": {ref: Name des Themas}"""
    if not _T:
        D = json.loads((ROOT/"gateway/dialogthemen/index.json").read_text(encoding="utf-8")); G = json.loads((ROOT/"blog/gen/index.json").read_text(encoding="utf-8"))
        t = {f"t:{l[0]}|{x[0]}|{x[1]}": f"{l[0]}: {x[2]}" for l in D["l"] for x in l[3]}
        t.update({f"r:{r[2]}": r[0] for r in D["r"]}); t.update({f"g:{g[0]}": f"Unit {g[0]}: {g[1]}" for g in G["g"]}); t.update({f"w:{w[0]}": w[1] for w in G["w"]})
        _T.append(t)
    return _T[0]
def code(ref):
    """ref eines Beitrags -> Thema in der Schreibweise der selbst erstellten Beiträge (blog/gen/gen.js): t:LF3|core|19 -> t-lf3-c19, g:12 -> g-12"""
    if ref[0] == "t": lf, k, n = ref[2:].split("|"); return f"t-{lf.lower()}-{k[0]}{n}"
    return ref[0]+"-"+ref[2:]
def same(v): return re.sub(r"[\W_]+", "", str(v).casefold())
_M = {}
def marks(d):
    """Woran ein Beitrag wiedererkannt wird: Thema, automatische Zeit, Titel, Text"""
    m = {"topic (ref)": d.get("ref") or "", "automatic time (auto)": d.get("auto") or "", "title": same(d.get("title") or "")}
    h = d.get("html")
    if isinstance(h, str) and h not in _M: _M[h] = same(body(h)[2])      # gemerkt: bei Hunderten Beiträgen wird sonst jeder Text für jeden Vergleich neu gelesen
    m["text"] = _M[h] if isinstance(h, str) else ""
    return m
def clash(name, d, others=None):
    """Jeder Beitrag nur einmal: Fehler, wenn es Thema, Titel, Text oder automatische Zeit von d schon in einem ANDEREN Beitrag gibt (Entwürfe zählen mit)"""
    E, m = [], marks(d)
    for s, o in (posts() if others is None else others):
        if s == name or not isinstance(o, dict): continue
        mo = marks(o)
        for k in m:
            if m[k] and m[k] == mo[k]:
                E.append(f"not unique: the entry blog/posts/{s}.json ({o.get('title')!r}) already has the same {k}"+(f" {d['ref']!r} = {topics().get(d['ref'], '?')}" if k.startswith("topic") else "")+". Every entry may exist only once: "+("choose another topic, or revise the existing entry." if k.startswith("topic") else "write a different title." if k == "title" else "write a different text." if k == "text" else "this time already has its entry."))
    return E
def dupes(P):
    """Alle Doppelten in der Liste P = [(name, beitrag)]"""
    out = []
    for i, (s, d) in enumerate(P): out += [f"blog/posts/{s}.json: {x}" for x in clash(s, d, P[:i])]
    return out

def posts():
    out = []
    for f in sorted((ROOT/"blog/posts").glob("*.json")):
        out.append((f.stem, json.loads(f.read_text(encoding="utf-8"))))
    return out

def card(s, d, cls="bp", pic=False):
    """pic: Angaben für das Bild im Beitragsrad der Übersicht (blog/blog.js zeichnet es mit blog/bild.js, die Beitragsseiten selbst haben kein Bild)"""
    day = datetime.date.fromisoformat(d["date"])
    px = f' data-seed="{e(s)}" data-pt="{e(d["title"]+" "+" ".join(d.get("tags") or []))}" data-pi="{e(" ".join(d.get("icons") or []))}"' if pic else ""
    return (f'<li class="{cls}" data-cat="{d["category"]}"{px}'+(f' data-p="{points(d)}"' if points(d) else "")+f'><a href="blog/{s}/"><span class="bm"><time datetime="{d["date"]}">{datum(day)}</time><b>{e(CATS[d["category"]])}</b>'
            + (f'<i>{e(d["lf"])}</i>' if d.get("lf") else "") + f'<i>{d["level"]}</i><i>{d["minutes"]} Min.</i></span><strong lang="{d["lang"]}">{e(d["title"])}</strong><span class="bt">{e(d["teaser"])}</span></a></li>')

def build(c):
    """c: SITE, page, toolpage, crumbs_ld, lfs (Lernfeld -> Titel), lfurl (Lernfeld -> Adresse der Übersicht), voc, quiz, sec"""
    SITE, sec = c["SITE"], c["sec"]
    HOME, BLOG = ("Startseite", SITE), ("Blog", "blog/")
    P, bad = [], []
    for s, d in posts():
        err = check(s, d, c["lfs"])
        if err: bad.append(f"blog/posts/{s}.json: "+"; ".join(err)); continue
        P.append((s, d))
    bad += dupes(P)
    if bad: sys.exit("Blog: \n  "+"\n  ".join(bad))
    live = sorted((x for x in P if x[1]["status"] == "published"), key=lambda x: (x[1]["date"], x[0]), reverse=True)
    SIG = hashlib.sha1("\n".join(s+"|"+d["title"]+"|"+d["category"] for s, d in live).encode()).hexdigest()[:10]   # Kennung des Bestands: blog/zahl.json und data-s an der Liste (blog.js hält damit die Zahlen aktuell)
    head = '<link rel="stylesheet" href="blog/blog.css">\n<link rel="alternate" type="application/feed+json" title="Blog des IT English Learning Gateway" href="blog/feed.json">\n<meta property="og:type"'
    cur = '<script>(function(){[].forEach.call(document.querySelectorAll("#gwNav [aria-current],.gnav [aria-current]"),function(x){x.removeAttribute("aria-current")});var a=document.querySelector(\'#gwNav a.nl[href$="blog/"],.gnav a.nl[href$="blog/"]\');if(a)a.setAttribute("aria-current","page")})()</script>\n<header class="page"'
    def shell(s, js=""):
        s = s.replace('<meta property="og:type"', head, 1).replace('<header class="page"', cur, 1)
        return s.replace('<script src="lesson-themes.js">', js+'<script src="lesson-themes.js">', 1) if js else s
    pages = {}
    SYM = symbols([dict(slug=s, text=d["title"]+" "+" ".join(d.get("tags") or []), cat=d["category"], icons=d.get("icons") or []) for s, d in live])
    # ---------- ein Beitrag ----------
    for i, (s, d) in enumerate(live):
        u = f"blog/{s}/"; day = datetime.date.fromisoformat(d["date"]); cat = CATS[d["category"]]
        text, _, plain = body(d["html"])
        meta = f'<p class="bmeta"><time datetime="{d["date"]}">{datum(day)}</time><a href="blog/#{d["category"]}">{e(cat)}</a>'
        if d.get("lf"): meta += f'<a href="{c["lfurl"].get(d["lf"], "gateway/#pool")}">{e(d["lf"])}: {e(c["lfs"][d["lf"]])}</a>'
        meta += f'<span>Niveau {d["level"]}</span><span>{d["minutes"]} Min. Lesezeit</span>'+(f'<span>Text auf Englisch</span>' if d["lang"] == "en" else "")+'</p>\n'
        b = f'<p class="bown" id="bown" hidden><b>Trainer</b><a class="btn key" href="blog/studio/#{s}">Revise this entry</a><a class="btn" href="blog/studio/">+ New blog entry</a></p>\n'+meta+f'<article class="post" lang="{d["lang"]}">{text}</article>\n'
        if d.get("html_de"): b += f'<details class="bde"><summary>Den ganzen Text auf Deutsch lesen</summary><div class="post" lang="de">{body(d["html_de"])[0]}</div></details>\n'
        if d.get("vocab"): b += sec("Wortschatz aus diesem Beitrag", f'<div class="bv" data-id="{s}">'+c["voc"](d["vocab"])+'</div>', "Englisch = Deutsch. Ordne die englischen Wörter ihren deutschen Bedeutungen zu: 5 Punkte für jedes Paar beim ersten Versuch.")
        if d.get("key"): b += sec("Wichtige Sätze", f'<div class="bk" data-id="{s}"><ol class="bks">'+"".join(f'<li><span lang="en">{key_html(k["en"])}</span> <span lang="de">{e(k["de"])}</span></li>' for k in d["key"])+'</ol></div>', "Übe die wichtigsten Sätze aus dem Beitrag, erst mit Lücken, dann Wort für Wort: 10 Punkte für jede richtige Lösung beim ersten Versuch.")
        if d.get("quiz"): b += sec("Hast du es verstanden?", f'<div class="bq" data-id="{s}">'+c["quiz"]([(q["q"], q["o"], q["a"], q.get("e", "")) for q in d["quiz"]])+'</div>', "Tippe auf die richtige Antwort. Für jede richtige Antwort beim ersten Versuch gibt es 10 Punkte.")   # anklickbar mit Punkten: blog/punkte.js
        if d.get("talk"): b += sec("Zum Sprechen im Kurs", '<ol class="talk" lang="en">'+"".join(f'<li{(chr(32)+"data-de="+chr(34)+e(d["talk_de"][i])+chr(34)) if d.get("talk_de") else ""}>{e(t)}</li>' for i, t in enumerate(d["talk"]))+'</ol>', "Fragen für das Gespräch mit einer Partnerin, einem Partner oder in der Gruppe."+(" Der Knopf DE zeigt die Frage auf Deutsch." if d.get("talk_de") else ""))
        if d.get("links"): b += sec("Weiter im Gateway", '<div class="mat">'+"".join(f'<a class="btn" href="{e(l["u"])}">{e(l["t"])}</a>' for l in d["links"])+'</div>')
        if d.get("sources"): b += sec("Quellen und mehr zum Thema", '<ul class="src">'+"".join(f'<li><a href="{e(l["u"])}" target="_blank" rel="noopener" lang="en">{e(l["t"])}</a></li>' for l in d["sources"])+'</ul>')
        nav = ""
        if i+1 < len(live): nav += f'<a class="btn" href="blog/{live[i+1][0]}/">‹ Älterer Beitrag</a>'
        if i > 0: nav += f'<a class="btn" href="blog/{live[i-1][0]}/">Neuerer Beitrag ›</a>'
        same = [x for x in live if x[0] != s and (x[1]["category"] == d["category"] or (d.get("lf") and x[1].get("lf") == d["lf"]))][:3]
        if same: b += sec("Ähnliche Beiträge", '<ul class="bl">'+"".join(card(*x) for x in same)+'</ul>')
        b += f'<section><div class="mat">{nav}<a class="btn key" href="blog/">Alle Beiträge</a><a class="btn" href="blog/bibliothek/">Bibliothek</a></div><p class="hint" style="margin-top:14px">Lerninhalte: CC BY-NC 4.0, Englischtrainer Online. Fehler gefunden oder eine Idee für einen Beitrag? Schreib an englischtraineronline@startmail.com.</p></section>\n'
        cr = [HOME, BLOG]
        ld = {"@context": "https://schema.org", "@graph": [{"@type": "BlogPosting", "headline": d["title"], "description": d["teaser"], "url": SITE+u, "datePublished": d["date"], "dateModified": d.get("updated") or d["date"], "inLanguage": d["lang"], "wordCount": len(plain.split()), "articleSection": cat, "keywords": d.get("tags") or [], "isAccessibleForFree": True, "license": "https://creativecommons.org/licenses/by-nc/4.0/", "author": {"@type": "Organization", "name": "Englischtrainer Online", "url": "https://www.englischtraineronline.com"}, "publisher": {"@type": "Organization", "name": "Englischtrainer Online"}}, c["crumbs_ld"](cr+[(d["title"], u)])]}
        pages[u+"index.html"] = shell(c["page"](u, d["title"]+" | Blog | IT English", d["teaser"], "gateway", f"BLOG · {cat}", d["title"], e(d["teaser"]), cr, b, ld, d["lang"]), '<script src="blog/punkte.js"></script>\n<script src="blog/blog.js"></script>\n').replace('<meta property="og:type" content="website">', '<meta property="og:type" content="article">', 1)
    # ---------- Übersicht ----------
    used = [k for k in CATS if any(d["category"] == k for _, d in live)]
    GEN = '<section class="bgs"><h2 class="sec">Eigenen Beitrag erstellen</h2><p class="hint">Wähle eine Rubrik und ein Thema. Der Beitrag ist sofort fertig, mit Übungen, Punkten und Gesprächsfragen. Kostenlos und ohne Anmeldung. Jeden Beitrag gibt es nur einmal: Steht zu einem Thema schon einer im Blog, kommst du direkt dorthin.</p><div id="bgen"><p class="hint">Die Themen werden geladen …</p></div></section>\n'
    b = '<p class="bown" id="bown" hidden><b>Trainer</b><a class="btn key" href="blog/studio/">+ New blog entry</a><a class="btn" href="blog/studio/#entries">Drafts and all entries</a><small>Only you see this bar, on devices where your voice editor is set up.</small></p>\n'
    mini = lambda s, cls="": f'<svg{cls} viewBox="0 0 24 24" aria-hidden="true"><path d="{SYM[s]}"/></svg>'
    n_ = lambda n: f"{n:,}".replace(",", ".")
    if live:
        b += '<h2 class="sec">Bibliothek</h2>\n'
        b += '<p class="bq-sum" id="bqSum"></p><nav class="bf" aria-label="Beiträge filtern"><button type="button" class="on" data-cat="" aria-pressed="true">Alle <small>'+str(len(live))+'</small></button>'+"".join(f'<button type="button" data-cat="{k}" aria-pressed="false">{e(CATS[k])} <small>{sum(d["category"] == k for _, d in live)}</small></button>' for k in used)+'</nav>\n'
        b += '<ul class="bl" id="bl" data-s="'+SIG+'">'+"".join(card(s, d, "bp first" if i == 0 else "bp", True) for i, (s, d) in enumerate(live))+'</ul>\n<p class="hint" id="bnone" hidden>In dieser Rubrik gibt es noch keinen Beitrag.</p>\n<p id="bmore" hidden><button type="button" class="btn">Ältere Beiträge zeigen</button></p>\n'
        b += f'<a class="blib" href="blog/bibliothek/"><span class="blibi">'+"".join(mini(s) for s, _ in live[:9])+f'</span><span class="blibt"><b>Ganze Bibliothek</b><small>Alle <span id="blibn">{n_(len(live))}</span> Beiträge als kleine Symbole auf einen Blick, der neueste im Rampenlicht</small></span><i aria-hidden="true">›</i></a>\n'
    else: b += '<p class="hint">Hier erscheinen bald die ersten Beiträge.</p>\n'
    b += GEN+'<section id="bmine"></section>\n'   # Beitrag erstellen: unter der Bibliothek (Kips Wunsch, 30.12.2026)
    b += '<section><h2 class="sec">Worum geht es hier?</h2><p class="hint">Im Blog findest du kurze Texte zu den Lernfeldern, zu Grammatik und Wortschatz, Anleitungen, Recherchen, Lerntipps und Neues aus dem Gateway und aus Virtlantis. Die meisten Beiträge sind auf Englisch, damit du beim Lesen gleich übst. Deutsch hilft dir dabei: Zu jedem Absatz kannst du die Übersetzung einblenden. Unter dem Text übst du Wörter und Sätze und sammelst Punkte.</p><div class="mat"><a class="btn" href="gateway/#pool">Themenpool</a><a class="btn" href="tech-news/">IT-Nachrichten</a><a class="btn" href="gateway/#lesetrainer">Lesetrainer</a></div></section>\n'
    desc = "Kurze Texte zum Lesen und Lernen: Lernfelder, Grammatik, Wortschatz, Anleitungen, Recherchen und Neues aus dem IT English Learning Gateway."
    ld = {"@context": "https://schema.org", "@graph": [{"@type": "Blog", "name": "Blog des IT English Learning Gateway", "description": desc, "url": SITE+"blog/", "inLanguage": ["de", "en"], "blogPost": [{"@type": "BlogPosting", "headline": d["title"], "url": f"{SITE}blog/{s}/", "datePublished": d["date"]} for s, d in live[:20]]}, c["crumbs_ld"]([HOME, BLOG])]}
    pages["blog/index.html"] = shell(c["toolpage"]("blog/", "Blog: IT-Englisch lesen und lernen | IT English Learning Gateway", desc, "gateway", f"BLOG · {len(live)} {'Beitrag' if len(live) == 1 else 'Beiträge'}", "Blog", "Lesestoff für IT-Englisch: Lernfelder, Sprache, Anleitungen und Neues aus dem Gateway", [HOME], b, ld), '<script src="blog/punkte.js"></script>\n<script src="blog/bild.js"></script>\n<script src="blog/gen/gen.js"></script>\n<script src="blog/blog.js"></script>\n')
    # ---------- Bibliothek: alle Beiträge als kleine Symbole, nach Rubrik; der neueste groß oben; die Zahl wächst mit jedem Beitrag ----------
    lb = ""
    if live:
        s0, d0 = live[0]; day0 = datetime.date.fromisoformat(d0["date"])
        lb += (f'<section class="lbtop" data-s="{SIG}"><p class="lbnum"><b id="lbn" data-n="{len(live)}">{n_(len(live))}</b><span>{"Beitrag" if len(live) == 1 else "Beiträge"} in der Bibliothek</span><small>zuletzt ergänzt am <time datetime="{d0["date"]}">{datum(day0)}</time></small></p>'
               f'<a class="lbnew" href="blog/{s0}/"><span class="lbpic">{mini(s0)}</span><span class="lbtx"><em>Neu im Blog</em><span class="bm"><time datetime="{d0["date"]}">{datum(day0)}</time><b>{e(CATS[d0["category"]])}</b>'
               + (f'<i>{e(d0["lf"])}</i>' if d0.get("lf") else "") + f'<i>{d0["level"]}</i><i>{d0["minutes"]} Min.</i></span><strong lang="{d0["lang"]}">{e(d0["title"])}</strong><span class="bt">{e(d0["teaser"])}</span></span></a></section>\n')
        # Auswahl per Drop-down (Kips Wunsch, 31.12.2026): Rubrik, Lernfeld, Niveau; blog.js blendet alles andere aus und schreibt die Auswahl in die Adresse (blog/bibliothek/#lf2). Ohne JavaScript bleiben die Sprunglinks darunter.
        nlf = {}; nlv = {}
        for _, d in live:
            if d.get("lf"): nlf[d["lf"]] = nlf.get(d["lf"], 0)+1
            nlv[d["level"]] = nlv.get(d["level"], 0)+1
        lfo = [k for k in c["lfs"] if k in nlf]+sorted(k for k in nlf if k not in c["lfs"])
        lb += ('<div class="lbf" id="lbf" hidden><div class="bgf"><label>Rubrik<select id="lbR"><option value="">Alle Rubriken</option>'
               + "".join(f'<option value="{k}">{e(CATS[k])} ({sum(d["category"] == k for _, d in live)})</option>' for k in used)
               + '</select></label><label>Lernfeld<select id="lbL"><option value="">Alle Lernfelder</option>'
               + "".join(f'<option value="{e(k)}">{e(k)}: {e(c["lfs"].get(k, k))} ({nlf[k]})</option>' for k in lfo)
               + '</select></label><label>Niveau<select id="lbV"><option value="">Alle Niveaus</option>'
               + "".join(f'<option value="{v}">{v} ({nlv[v]})</option>' for v in LEVELS if v in nlv)
               + '</select></label></div><p class="lbfs"><span id="lbS" aria-live="polite"></span><button type="button" class="btn" id="lbX" hidden>Auswahl aufheben</button><button type="button" class="btn" id="lbC" hidden>Link zu dieser Auswahl kopieren</button></p></div>\n')
        lb += '<nav class="bf lbj" aria-label="Zur Rubrik springen">'+"".join(f'<a href="blog/bibliothek/#lb-{k}">{e(CATS[k])} <small>{sum(d["category"] == k for _, d in live)}</small></a>' for k in used)+'</nav>\n'
        for k in used:
            row = [(s, d) for s, d in live if d["category"] == k]
            if k == "lernfeld": order = list(c["lfs"]); row.sort(key=lambda x: order.index(x[1]["lf"]) if x[1].get("lf") in order else len(order))   # Lernfeld-Regal in der Reihenfolge des Themenpools, je Lernfeld das Neueste zuerst
            lb += f'<section id="lb-{k}"><h2 class="sec">{e(CATS[k])} <small class="lbc">{len(row)}</small></h2><ul class="lbg">'
            lb += "".join(f'<li{" class=\"neu\"" if s == s0 else ""} data-lf="{e(d.get("lf") or "")}" data-lv="{d["level"]}"><a href="blog/{s}/">{mini(s)}'+(f'<i>{e(d["lf"])}</i>' if d.get("lf") else "")+("<em>Neu</em>" if s == s0 else "")+f'<span lang="{d["lang"]}">{e(d["title"])}</span></a></li>' for s, d in row)+'</ul></section>\n'
        lb += '<section id="lb-selbst" hidden><h2 class="sec">Selbst erstellt <small class="lbc"></small></h2><ul class="lbg"></ul></section>\n'
        lb += '<p class="hint" id="lbE" hidden>Zu dieser Auswahl gibt es noch keinen Beitrag. Wähle etwas anderes oder hebe die Auswahl auf.</p>\n'
    else: lb += '<p class="hint">Hier erscheinen bald die ersten Beiträge.</p>\n'
    lb += '<section><h2 class="sec">So liest du die Bibliothek</h2><p class="hint">Jedes Symbol ist ein Beitrag. Das Symbol zeigt das Thema, das kleine Schild das Lernfeld. Die Rubrik Lernfeld ist wie der Themenpool geordnet, alle anderen nach Datum. Der neueste Beitrag steht groß oben und ist in seiner Rubrik markiert. Mit jedem neuen Beitrag kommt ein Symbol dazu. Mit den Auswahllisten oben zeigst du nur eine Rubrik, ein Lernfeld oder ein Niveau; die Adresse der Seite merkt sich die Auswahl, du kannst sie also als Link weitergeben.</p><div class="mat"><a class="btn key" href="blog/">Zurück zum Blog</a><a class="btn" href="blog/neu/">Eigenen Beitrag erstellen</a><a class="btn" href="gateway/#pool">Themenpool</a></div></section>\n'
    ldesc = "Alle Beiträge des Blogs auf einen Blick: ein Symbol pro Beitrag, nach Rubrik geordnet, der neueste Beitrag im Rampenlicht."
    pages["blog/bibliothek/index.html"] = shell(c["toolpage"]("blog/bibliothek/", "Blog-Bibliothek: alle Beiträge auf einen Blick | IT English Learning Gateway", ldesc, "gateway", f"BLOG · Bibliothek · {n_(len(live))} {'Beitrag' if len(live) == 1 else 'Beiträge'}", "Blog-Bibliothek", "Alle Beiträge auf einen Blick: ein Symbol pro Beitrag, nach Rubrik geordnet", [HOME, BLOG], lb, {"@context": "https://schema.org", **c["crumbs_ld"]([HOME, BLOG, ("Bibliothek", "blog/bibliothek/")])}), '<script src="blog/blog.js"></script>\n')
    # Seiten-Zauber (Kips Wunsch, 31.12.2026): das schwebende Buch der Startseite neben dem Titel der Bibliothek; Zeichnung und Bewegung in zauber.css, gleich wie in index.html.
    zh = '<h1 lang="de">Blog-Bibliothek</h1>'
    if pages["blog/bibliothek/index.html"].count(zh) != 1: sys.exit("Blog: title of blog/bibliothek/ not found for the book symbol")
    pages["blog/bibliothek/index.html"] = pages["blog/bibliothek/index.html"].replace(zh, '<div class="zt">'+zh+'<span class="bz" aria-hidden="true">'+ZBOOK+'</span></div>', 1).replace('<link rel="stylesheet" href="blog/blog.css">', '<link rel="stylesheet" href="blog/blog.css">\n<link rel="stylesheet" href="zauber.css">', 1)
    # ---------- Beitrag selbst erstellen ----------
    nb = GEN.replace("<section", '<section id="bgs"', 1)+'<div id="bout" aria-live="polite"></div>\n<section id="bmine"></section>\n<noscript><p>Für diese Seite brauchst du JavaScript.</p></noscript>\n<section><h2 class="sec">Gut zu wissen</h2><p class="hint">Diese Beiträge entstehen automatisch aus dem Lernmaterial des Gateways: Fachbegriffe mit Erklärungen, Übungsfragen, Mustersätze. Es schreibt keine KI mit, deshalb sind sie sofort fertig und kosten nichts. Die ausführlichen Beiträge in der <a href="blog/">Blog-Übersicht</a> schreibt der Trainer mit Claude.</p></section>\n'
    ndesc = "Blogbeitrag selbst erstellen: Lernfeld und Thema, Recherche-Thema, Grammatik oder Gateway-Seite wählen und sofort einen Beitrag mit Wortschatz und Quiz lesen."
    pages["blog/neu/index.html"] = shell(c["toolpage"]("blog/neu/", "Blogbeitrag selbst erstellen | IT English Learning Gateway", ndesc, "gateway", "BLOG · Selbst erstellen", "Beitrag erstellen", "Thema wählen und sofort lesen: mit Wortschatz, Quiz und Gesprächsfragen", [HOME, BLOG], nb, {"@context": "https://schema.org", **c["crumbs_ld"]([HOME, BLOG, ("Beitrag erstellen", "blog/neu/")])}), '<script src="blog/punkte.js"></script>\n<script src="blog/gen/gen.js"></script>\n<script src="blog/blog.js"></script>\n')
    # ---------- Studio (nur für den Trainer; ohne seinen GitHub-Schlüssel kann die Seite nichts) ----------
    s = c["toolpage"]("blog/studio/", "Blog-Studio | IT English Learning Gateway", "Werkzeug des Trainers für Blogbeiträge.", "gateway", "BLOG · Studio", "Blog-Studio", "Only for the owner of the Gateway: write, revise and publish blog entries with Claude", [HOME, BLOG], '<div id="studio"><p class="hint">Loading …</p></div><noscript><p>This page needs JavaScript.</p></noscript>', {"@context": "https://schema.org", **c["crumbs_ld"]([HOME, BLOG, ("Studio", "blog/studio/")])})
    pages["blog/studio/index.html"] = shell(s, '<script src="blog/studio/studio.js"></script>\n').replace('<link rel="stylesheet" href="blog/blog.css">', '<meta name="robots" content="noindex,nofollow">\n<link rel="stylesheet" href="blog/blog.css">\n<link rel="stylesheet" href="blog/studio/studio.css">', 1)
    # ---------- Listen ----------
    alle = [dict(slug=s, **{k: d.get(k, "") for k in ("title", "date", "status", "category", "lf", "level", "lang")}) for s, d in sorted(P, key=lambda x: (x[1]["date"], x[0]), reverse=True)]
    feed = {"version": "https://jsonfeed.org/version/1.1", "title": "Blog des IT English Learning Gateway", "home_page_url": SITE+"blog/", "feed_url": SITE+"blog/feed.json", "language": "de", "items": [{"id": f"{SITE}blog/{s}/", "url": f"{SITE}blog/{s}/", "title": d["title"], "summary": d["teaser"], "date_published": d["date"]+"T08:00:00+01:00", "language": d["lang"], "tags": [CATS[d["category"]]]+(d.get("tags") or [])} for s, d in live[:30]]}
    # ---------- Listen für die Auswahlfelder von blog/neu/ (Lernfelder und Recherche-Themen kommen aus gateway/dialogthemen/index.json) ----------
    g = (ROOT/"gateway/p-grammar.js").read_text(encoding="utf-8")
    U = json.loads(re.search(r"var U=(\[\[.*?\]\]);", g, re.S).group(1)); LVC = re.search(r'LVC="(\d+)"', g).group(1); BK = json.loads(re.search(r"var BK=(\[\[.*?\]\]);", g).group(1))
    lv = lambda n: LEVELS[min(3, int(LVC[n-1])//2)] if n <= len(LVC) else "A2–B1"     # LVN im Gateway hat acht Stufen, der Blog vier
    tp = {t["route"]: t for t in c["tp"]}
    def first(h, sec_): m = re.search(r'<h2 class="sec">'+sec_+r'</h2>(?:<p class="hint">.*?</p>)?<(p|ol)>(.*?)</\1>', h, re.S); return m.group(2) if m else ""
    txt = lambda x: html.unescape(re.sub(r"<[^>]+>", "", x)).strip()
    SKIP = {"Blog-Bibliothek", "Neuigkeiten", "Startseite", "Kursinfos", "Willkommen", "Notizen", "Zusammenfassungen", "Durchsagen", "Vom Trainer", "Rangliste", "Impressum", "Blog", "Datenschutz", "Discord", "Alle Übungen"}
    W = []
    for l in re.search(r'PAGES = """(.*?)"""', (ROOT/"tools/build_search.py").read_text(encoding="utf-8"), re.S).group(1).strip().splitlines():
        n, u, dsc, _ = l.split("|")
        if n in SKIP or not u: continue
        t = tp.get(u.split("#")[1]) if u.startswith("gateway/#") else None
        W.append([re.sub(r"[^a-z0-9]+", "-", u.replace("gateway/#", "").lower()).strip("-"), n, dsc, u, txt(first(t["body"], "Was du hier übst")) if t else "", [txt(x) for x in re.findall(r"<li>(.*?)</li>", first(t["body"], "So funktioniert es"))] if t else [], f'uebungen/{t["slug"]}/' if t else ""])
    assert len({w[0] for w in W}) == len(W)
    urls = {lf: {t["s"][0]+str(t["n"]): t["url"] for t in ts} for lf, ts in c["by"].items()}
    # "x": Themen, die schon einen Beitrag in der Bibliothek haben -> sein Name. blog/gen/gen.js erstellt zu diesen Themen keinen selbst gebauten Beitrag mehr, sondern zeigt auf diesen.
    gen = {"g": [[u[0], u[1], lv(u[0]), u[2] or (u[4] if len(u) > 4 else "")] for u in U], "gk": BK, "w": W, "u": urls, "x": {code(d["ref"]): s for s, d in sorted(live, key=lambda x: x[0]) if d.get("ref")}}
    files = {"blog/gen/index.json": json.dumps(gen, ensure_ascii=False, separators=(",", ":"))+"\n", "blog/zahl.json": json.dumps({"n": len(live), "s": SIG})+"\n", "blog/alle.json": json.dumps(alle, ensure_ascii=False, indent=0)+"\n", "blog/feed.json": json.dumps(feed, ensure_ascii=False, indent=1)+"\n"}
    return pages, files, live

if __name__ == "__main__":
    if sys.argv[1:2] != ["check"]: sys.exit(__doc__)
    names = [pathlib.Path(a) for a in sys.argv[2:]] or sorted((ROOT/"blog/posts").glob("*.json"))
    n = 0
    for f in names:
        try: d = json.loads(f.read_text(encoding="utf-8"))
        except Exception as x: print(f"{f}: not valid JSON: {x}"); n += 1; continue
        for x in check(f.stem, d)+(clash(f.stem, d) if isinstance(d, dict) else []): print(f"{f.name}: {x}"); n += 1
    print("Everything is fine." if not n else f"{n} problem(s). Repair them and check again."); sys.exit(1 if n else 0)
