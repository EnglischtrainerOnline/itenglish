#!/usr/bin/env python3
"""Baut aus den Themenpool-Daten eine eigene Seite pro Thema, eine Übersicht pro Lernfeld, thema/index.html und sitemap.xml.

Aufruf:  python3 tools/build_topics.py          schreibt die Seiten
         python3 tools/build_topics.py --check  schreibt nichts, meldet nur, ob etwas veraltet ist (für tools/check_site.py)

Quellen (nie die fertigen Seiten in thema/ von Hand ändern):
  gateway/topics.json, gateway/q-*.json, gateway/lexicon.json, Titel der Lernfelder aus gateway/index.html, Menü aus kurse/index.html
  Clipkurse: clipkurse/kurse/*.json (tools/clip_pages.py baut daraus clipkurse/, clipkurse/<name>/ und clipkurse/alle.json)
  Blog: blog/posts/*.json (tools/blog_pages.py baut daraus blog/, blog/<name>/, blog/alle.json und blog/feed.json)
Das Datum "Zuletzt aktualisiert" einer Seite ändert sich nur, wenn sich ihr Inhalt ändert.
Umzug auf eine eigene Adresse: SITE unten ändern und neu bauen."""
import json, re, sys, math, html, datetime, pathlib, collections, unicodedata
from urllib.parse import quote_plus
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://englischtraineronline.github.io/itenglish/"
CHECK = "--check" in sys.argv
TODAY = datetime.date.today()
MON = "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split()
NIVEAU = set(json.loads((pathlib.Path(__file__).resolve().parent.parent/"gateway/niveau/index.json").read_text(encoding="utf-8"))["lfs"])   # Fragen auf A1 und C1–C2: tools/build_niveau.py
NQ, NT = 5, 12                       # Übungsfragen und Fachbegriffe pro Seite
e = lambda s: html.escape(str(s), quote=True)
NOTE = {"ZQ-ITIL": "ITIL (Version 5) ist Anfang 2026 erschienen und baut auf ITIL 4 auf. Die sieben Grundprinzipien und die vier Dimensionen gelten weiter, du lernst hier also nichts Falsches. Neue Prüfungen zu ITIL 4 soll es nach aktuellem Plan bis Ende 2027 geben (Stand: Dezember 2026). Frag deinen Bildungsträger, welche Version du ablegst."}
def cq(h):     # Frage mit Programmcode: erste Zeile = Frage, Rest = Codeblock (wie GWCQ in gwlook.js)
    a, n, b = h.partition("\n"); return h if not n else a+'<code class="gwcq">'+b+"</code>" if re.search(r"[(=:{;]", b) else h.replace("\n", "<br>")
read = lambda p: (ROOT/p).read_text(encoding="utf-8")
load = lambda p: json.loads(read(p))

main = read("gateway/index.html")
def const(n):
    m = re.search(r"^const %s = ([\[{].*?[\]}]);" % n, main, re.M); return json.JSONDecoder().raw_decode(m.group(1))[0]
META, LFS, GRP, DE, ALIAS, FEAT = const("META")["titles"], const("LFS"), const("GRP"), const("DE"), const("ALIAS"), const("LFFEATS")
TOPICS = load("gateway/topics.json")
SUB = {"core": "Kernthema", "extra": "Zusatzthema", "history": "Computergeschichte"}
SUBS = {"core": "Kernthemen", "extra": "Verwandte Zusatzthemen", "history": "Computergeschichte"}
SHELF = [("BASIS","Basismodule"),("ALL","Lernfelder"),("FIAE","3. Jahr: Anwendungsentwicklung"),("FISI","3. Jahr: Systemintegration"),("ITSM","IT-Systemmanagement"),("BUERO","Büromanagement"),("ZQ","Zusatzqualifikationen")]
def path(lf): return GRP.get(lf) or ("FIAE" if lf in("LF10a","LF11a","LF12a") else "FISI" if lf in("LF10b","LF11b","LF12b") else "ALL")

def slug(s):
    s = unicodedata.normalize("NFKD", s.replace("&"," and ").replace("C#","c sharp").replace("C++","c plus plus").replace("ß","ss")).encode("ascii","ignore").decode().lower()
    s = re.sub(r"[^a-z0-9]+","-",s).strip("-")
    if len(s) > 70: s = s[:71].rsplit("-",1)[0]
    return s
USED = set()
for t in TOPICS:
    b = s = f"thema/{t['lf'].lower()}/{slug(t['t'])}/"; i = 2
    while s in USED: s = b[:-1]+f"-{i}/"; i += 1
    USED.add(s); t["url"] = s
BY = collections.OrderedDict((lf, [t for t in TOPICS if t["lf"] == lf]) for lf in LFS if lf not in ALIAS)
BY = collections.OrderedDict((k, v) for k, v in BY.items() if v)
assert sum(map(len, BY.values())) == len(TOPICS), "Thema mit unbekanntem Lernfeld"

# ---------- Fragen ----------
Q = {}
for lf in BY:
    p = ROOT/f"gateway/q-{lf}.json"
    if p.exists():
        for x in json.loads(p.read_text(encoding="utf-8"))["topics"]: Q[(lf, x["s"], x["n"])] = x["q"]
def questions(t): return Q.get((t["lf"], t["s"], t["n"]), [])

# ---------- Fachbegriffe: Einträge aus dem Vokabeltrainer, die in den Fragen dieses Themas vorkommen ----------
# Alltagswörter heißen im Satz oft etwas anderes als im Lexikon (current = Strom, mean = Mittelwert, which = Linux-Befehl).
# Einzeln stehend werden sie deshalb nicht übernommen; Wortgruppen wie "power supply" schon. Liste einmal aus Worthäufigkeiten erzeugt.
SKIP = set(read("tools/everyday_words.txt").split())
CMD = re.compile(r"command|befehl|keyword|sql|bash|powershell|cmdlet|cli\b", re.I)
LEX = {x["id"]: [tuple(p[:2]) for c in x["cats"] for p in c["t"] if " " in p[0] or (p[0].lower() not in SKIP and not CMD.search(c["c"]))] for x in load("gateway/lexicon.json")["lfs"]}
def pool(lf): return LEX.get(lf) or LEX.get(lf.split("-")[0]) or sum(LEX.values(), [])
def words(x): return re.findall(r"[a-z0-9+#/.&'-]*[a-z0-9+#]", x.lower())
def grams(t):
    """Häufigkeit aller Wortfolgen (1 bis 5 Wörter) in Titel (zählt dreifach), Fragen, richtigen Antworten und Erklärungen"""
    c = collections.Counter()
    for part in [t["t"]]*3+[x for q in questions(t) for x in (q["q"], q["o"][q["a"]], q.get("e",""))]:
        w = words(part)
        for x in re.findall(r"[A-Z0-9][A-Z0-9/.-]+", part): c["^"+x] += 1
        for n in range(1, 6):
            for i in range(len(w)-n+1): c[" ".join(w[i:i+n])] += 1
    return c
GR = {id(t): grams(t) for t in TOPICS}
def hits(term, g):
    k = " ".join(words(term)); n = g[k]+g[k+"s"]+g[k+"es"] if k else 0
    if term.isupper(): n = min(n, g["^"+term])          # Abkürzungen nur in Großbuchstaben: "SET" ist nicht "set"
    return n if " " in term or n > 1 else 0               # ein einzelnes Wort muss mehrfach vorkommen
TERMS = {}
for lf, ts in BY.items():
    P = [p for p in dict.fromkeys(pool(lf)) if len(p[0]) > 2 and p[0].lower() != p[1].lower()]
    H = {id(t): {p: n for p in P if (n := hits(p[0], GR[id(t)]))} for t in ts}
    df = collections.Counter(p for h in H.values() for p in h)
    for t in ts:
        seen, out = set(), []
        for p, n in sorted(H[id(t)].items(), key=lambda x: (-x[1]*math.log(1+len(ts)/df[x[0]])*(1.3 if " " in x[0][0] else 1), x[0][0])):
            key = re.sub(r"(es|s)$","",p[0].lower())
            if key in seen: continue
            seen.add(key); out.append(p)
        TERMS[id(t)] = out[:NT] if len(out) >= 4 else []

# ---------- Seitenbau ----------
YT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>'
GK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="2"/><path d="M9 14l2 2 4-4"/></svg>'
ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230A0F14'/%3E%3Ctext x='16' y='22' font-family='Arial' font-weight='700' font-size='15' text-anchor='middle' fill='%2300B2CA'%3EIT%3C/text%3E%3C/svg%3E"
def youtube(s): return "https://www.youtube.com/results?hl=en&gl=US&search_query="+quote_plus(re.sub(r"\s+"," ",s).strip()+(" explained" if re.search(r"\bIT\b",s) else " IT explained"))

def page(url, title, desc, img, kick, h1, sub, crumbs, body, ld, h1lang="en"):
    up = "../"*url.count("/")
    qz = '<ol class="qs">' in body and '<ul class="op"' in body and 'class="bq"' not in body     # Fragenliste mit Antworten zur Wahl: wird durch quiz/quiz.js zum Quizspiel mit Punkten (Blog: eigenes Spiel, blog/punkte.js)
    cr = '<span aria-hidden="true">›</span>'.join(f'<a href="{e(u)}">{e(n)}</a>' for n, u in crumbs)
    ldj = json.dumps(ld, ensure_ascii=False, separators=(",",":")).replace("</","<\\/")
    return f'''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<base href="{up}">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}{url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_DE">
<meta property="og:site_name" content="IT English Learning Gateway">
<meta property="og:title" content="{e(title.split(" | ")[0])}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE}{url}">
<meta property="og:image" content="{SITE}vorschau/{img}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{ICON}">
<link rel="stylesheet" href="thema/thema.css">{'\n<link rel="stylesheet" href="quiz/quiz.css">' if qz else ""}
<script src="discord-config.js"></script><script src="discord.js" data-part="thema"></script><script src="suche.js"></script><script src="gateway-color.js"></script><script src="gwlook.js" data-part="gen"></script>
<script type="application/ld+json">{ldj}</script>
</head>
<body>
<a class="skip" href="{url}#inhalt">Zum Inhalt</a>
<nav class="gnav" id="gwNav" aria-label="Hauptnavigation"><div class="in"><a class="brand" href="{SITE}">IT English <span>Learning Gateway</span></a> <a href="gateway/#pool">Themenpool</a></div></nav>
<script src="thema/menu.js"></script>
<header class="page" data-tv="{e(kick.split(" ")[0])}"><div class="w">
<nav class="crumbs" aria-label="Seitenweg">{cr}</nav>
<p class="kick">{e(kick)}</p>
<h1 lang="{h1lang}">{e(h1)}</h1>
<p class="sub">{sub}</p>
<p class="gw-upd">Zuletzt aktualisiert: <b><time datetime="@@ISO@@">@@DATE@@</time></b></p>
</div></header>
<main class="w" id="inhalt" tabindex="-1">
{body}
</main>
<footer><div class="w"><a href="gateway/#pool">Themenpool</a><a href="thema/">Alle Themen nach Lernfeld</a><a href="gateway/#impressum">Impressum</a><a href="gateway/#datenschutz">Datenschutz</a></div></footer>
<script src="thema/thema.js"></script>{'\n<script src="quiz/quiz.js"></script>' if qz else ""}
<script src="lesson-themes.js"></script>
<script src="lesson-timer.js"></script>
</body>
</html>
'''
def crumbs_ld(l): return {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":u if u.startswith("http") else SITE+u} for i,(n,u) in enumerate(l)]}
def lfname(lf): return DE.get(lf) or META[lf]
PAGES = collections.OrderedDict()
WL = load("gateway/wortlisten.json")["f"]   # Wortlisten je Lernfeld und Modul: tools/build_wortlisten.py zuerst
wl = lambda lf: f"gateway/#wortlisten?b=lernfeld&amp;lf={lf}&amp;w=alle&amp;n=50"

def topic(t, prev, nxt):
    lf, qs, tm = t["lf"], questions(t)[:NQ], TERMS[id(t)]
    ext = lambda u, l, tip: f'<a class="btn" href="{e(u)}" target="_blank" rel="noopener" title="{tip}">{l} <span aria-hidden="true">↗</span></a>' if u else ""
    mat = ext(t.get("k"),"Begriffe","100 Fachbegriffe")+ext(t.get("m"),"Lektion","Prompt zum Kopieren")+ext(t.get("q"),"Fragen","100 Gesprächsfragen")+ext(t.get("r"),"Lernplan","Lernpfad (PDF)")
    mat += f'<a class="ico yt" href="{e(youtube(t["t"]))}" target="_blank" rel="noopener" title="YouTube-Videos zum Thema (englisch)" aria-label="YouTube-Videos zum Thema suchen">{YT}</a>'
    if questions(t): mat += f'<a class="ico gk" href="quiz/#t-{lf.lower()}-{t["s"][0]}{t["n"]}" title="Punkte-Quiz zum Thema" aria-label="Punkte-Quiz zum Thema">{GK}</a>'
    b = f'<section><h2 class="sec">Lernmaterial zu diesem Thema</h2><div class="mat">{mat}</div></section>\n'
    if tm:
        b += '<section><h2 class="sec">Wichtige Fachbegriffe</h2><dl class="voc">'+"".join(f'<div><dt lang="en">{e(a)}</dt><dd>{e(d)}</dd></div>' for a, d in tm)+'</dl></section>\n'
    if qs:
        b += f'<section><h2 class="sec">Teste dein Wissen</h2><p class="hint">{len(qs)} von {len(questions(t))} Fragen zu diesem Thema. Wähle eine Antwort und sammle Punkte: 10 je richtige Antwort, ab der dritten richtigen in Folge 5 Punkte Serienbonus. Eigene Übungsfragen, keine offiziellen IHK-Prüfungsfragen.</p><ol class="qs">'
        for q in qs:
            b += f'<li><p class="q" lang="en">{cq(e(q["q"]))}</p><ul class="op" lang="en">'+"".join(f'<li><b>{"ABCDEF"[i]}</b> {e(o)}</li>' for i, o in enumerate(q["o"]))+f'</ul><details><summary>Lösung zeigen</summary><p lang="en"><b>{"ABCDEF"[q["a"]]}</b> {e(q["o"][q["a"]])}'+(f'<br><span>{e(q["e"])}</span>' if q.get("e") else "")+'</p></details></li>'
        b += '</ol></section>\n'
    if lf in NIVEAU:
        qc = f"quiz/#t-{lf.lower()}-{t['s'][0]}{t['n']}"
        b += f'<section><h2 class="sec">Auf deinem Niveau üben</h2><p class="hint">Die Fragen oben sind auf A2–B1. Zu diesem Thema gibt es auch je fünf Fragen für Einsteiger und für Fortgeschrittene, mit Punkten.</p><div class="mat"><a class="btn" href="{qc}a-5">Fragen auf A1</a><a class="btn" href="{qc}c-5">Fragen auf C1–C2</a></div></section>\n'
    b += f'<section><h2 class="sec">Weiter üben im Gateway</h2><div class="mat"><a class="btn key" href="gateway/#{lf.lower()}">{lf} im Themenpool öffnen</a>{f'<a class="btn" href="quiz/#t-{lf.lower()}-{t["s"][0]}{t["n"]}">Quiz zu diesem Thema</a>' if questions(t) else ""}<a class="btn" href="gateway/#tests">Tests</a><a class="btn" href="gateway/#arbeitsblatt">Arbeitsblätter</a>{f'<a class="btn" href="{wl(lf)}">Wortliste {lf}</a>' if lf in WL else ""}<a class="btn" href="gateway/#lexicon">Vokabeltrainer</a><a class="btn" href="gateway/#tipptrainer">Tipptrainer</a></div></section>\n'
    b += '<nav class="pn" aria-label="Weitere Themen dieses Lernfelds">'+(f'<a href="{prev["url"]}" rel="prev"><small>← Vorheriges Thema</small><span lang="en">{e(prev["t"])}</span></a>' if prev else "<i></i>")+(f'<a href="{nxt["url"]}" rel="next"><small>Nächstes Thema →</small><span lang="en">{e(nxt["t"])}</span></a>' if nxt else "")+'</nav>'
    cr = [("Themenpool","gateway/#pool"),(f"{lf}: {META[lf]}",f"thema/{lf.lower()}/")]
    parts = ([f"{len(tm)} Fachbegriffe Englisch–Deutsch"] if tm else [])+([f"{len(qs)} Übungsfragen mit Lösung"] if qs else [])+["Gesprächsfragen und Lernmaterial"]
    desc = f"IT-Englisch zum Thema „{t['t']}“ ({lf}): "+", ".join(parts)+"."
    ld = {"@context":"https://schema.org","@graph":[{"@type":"LearningResource","name":t["t"],"url":SITE+t["url"],"inLanguage":["en","de"],"learningResourceType":"Topic guide","teaches":t["t"],"educationalAlignment":{"@type":"AlignmentObject","alignmentType":"educationalSubject","targetName":f"{lf}: {lfname(lf)}"},"isAccessibleForFree":True,"license":"https://creativecommons.org/licenses/by-nc/4.0/","provider":{"@type":"Organization","name":"Englischtrainer Online","url":"https://www.englischtraineronline.com"}},crumbs_ld(cr+[(t["t"],t["url"])])]}
    PAGES[t["url"]+"index.html"] = page(t["url"], f"{t['t']} ({lf}) | IT English Learning Gateway", desc, lf.lower(), f"{lf} · {SUB[t['s']]} {t['n']}", t["t"], e(lfname(lf)), cr, b, ld)

for lf, ts in BY.items():
    for i, t in enumerate(ts): topic(t, ts[i-1] if i else None, ts[i+1] if i+1 < len(ts) else None)
    b = ""
    if lf in FEAT:
        f = FEAT[lf]["de"]; b += f'<section><h2 class="sec">Darum geht es</h2><p>{e(f["a"])}</p><ul>'+"".join(f"<li>{e(x)}</li>" for x in f["l"])+f'</ul><p class="hint">{e(f["s"])}</p>'+(f'<p class="hint"><b>Hinweis:</b> {e(NOTE[lf])}</p>' if lf in NOTE else "")+'</section>\n'
    if lf in WL:
        w = [WL[lf][r[0]][int(r[1:])].split("|") for r in WL[lf]["X"].split()[:12]]
        b += f'<section><h2 class="sec">Wichtige Wörter in {lf}</h2><dl class="voc">'+"".join(f'<div><dt lang="en">{e(x[0])}</dt><dd>{e(x[-1])}</dd></div>' for x in w)+f'</dl><div class="mat"><a class="btn key" href="{wl(lf)}">Ganze Wortliste mit Quiz</a></div></section>\n'
    for s in SUBS:
        it = [t for t in ts if t["s"] == s]
        if it: b += f'<section><h2 class="sec">{SUBS[s]}</h2><ol class="tl" lang="en">'+"".join(f'<li value="{t["n"]}"><a href="{t["url"]}">{e(t["t"])}</a></li>' for t in it)+'</ol></section>\n'
    b += f'<div class="mat"><a class="btn key" href="gateway/#{lf.lower()}">{lf} im Themenpool öffnen</a></div>'
    u = f"thema/{lf.lower()}/"; cr = [("Themenpool","gateway/#pool"),("Alle Lernfelder","thema/")]
    PAGES[u+"index.html"] = page(u, f"{lf}: {META[lf]} | IT English Learning Gateway", f"{lf} „{lfname(lf)}“ auf Englisch: {len(ts)} Themen mit Fachbegriffen, Übungsfragen und Lernmaterial.", lf.lower(), f"{lf} · {len(ts)} Themen", META[lf], e(lfname(lf)) if lfname(lf) != META[lf] else "IT-Englisch-Themen mit Übungen", cr, b, {"@context":"https://schema.org",**crumbs_ld(cr+[(lf,u)])})
b = ""
for k, n in SHELF:
    l = [lf for lf in BY if path(lf) == k]
    if l: b += f'<section><h2 class="sec">{n}</h2><ul class="lfl">'+"".join(f'<li><a href="thema/{lf.lower()}/"><b>{lf}</b> <span lang="en">{e(META[lf])}</span><small>{e(DE[lf])+" · " if DE.get(lf) else ""}{len(BY[lf])} Themen</small></a></li>' for lf in l)+'</ul></section>\n'
b += '<section><h2 class="sec">Übungen</h2><p>Hörverstehen, Dialoge, Vokabeln, Grammatik und Prüfungstraining.</p><div class="mat"><a class="btn key" href="uebungen/">Alle Übungen ansehen</a></div></section>\n'
PAGES["thema/index.html"] = page("thema/","Alle IT-Englisch-Themen nach Lernfeld | IT English Learning Gateway",f"{len(TOPICS)} IT-Englisch-Themen für Fachinformatiker/innen und Kaufleute, sortiert nach Lernfeld, mit Fachbegriffen und Übungsfragen.","start",f"THEMEN · {len(TOPICS)} Themen","Alle Themen nach Lernfeld",f"{len(BY)} Lernfelder und Module",[("Themenpool","gateway/#pool")],b,{"@context":"https://schema.org",**crumbs_ld([("Alle Themen","thema/")])},"de")

# ---------- Seiten für die wichtigsten Übungen: uebungen/<name>/ (Inhalt in tools/tool_pages.py) ----------
sys.path.insert(0, str(ROOT/"tools"))
sys.dont_write_bytecode = True; import tool_pages
TP = tool_pages.build(load, read); TN = {t["slug"]: t for t in TP}
offcur = '<script src="thema/menu.js"></script><script>document.querySelectorAll("#gwNav [aria-current],.gnav [aria-current]").forEach(function(a){a.removeAttribute("aria-current")})</script>'
def toolpage(*a): return page(*a, "de").replace('<script src="thema/menu.js"></script>', offcur, 1)
HOME = ("Startseite", SITE)
for t in TP:
    u = f"uebungen/{t['slug']}/"; cr = [HOME, ("Übungen","uebungen/")]; go = f'gateway/#{t["route"]}'
    b = f'<div class="mat"><a class="btn key" href="{go}">{e(t["name"])} öffnen</a></div>\n<p class="hint" style="margin-top:12px">Kostenlos und ohne Anmeldung. Dein Fortschritt bleibt in deinem Browser.</p>\n'+t["body"]
    b += f'<section><h2 class="sec">Jetzt üben</h2><div class="mat"><a class="btn key" href="{go}">{e(t["name"])} öffnen</a>'+"".join(f'<a class="btn" href="uebungen/{s}/">{e(TN[s]["name"])}</a>' for s in t["see"])+'<a class="btn" href="uebungen/">Alle Übungen</a></div></section>\n'
    ld = {"@context":"https://schema.org","@graph":[{"@type":"LearningResource","name":t["title"],"description":t["desc"],"url":SITE+u,"inLanguage":["de","en"],"learningResourceType":"Übung","isAccessibleForFree":True,"license":"https://creativecommons.org/licenses/by-nc/4.0/","provider":{"@type":"Organization","name":"Englischtrainer Online","url":"https://www.englischtraineronline.com"}},crumbs_ld(cr+[(t["name"],u)])]}
    PAGES[u+"index.html"] = toolpage(u, t["title"]+" | IT English", t["desc"], "gateway", f"ÜBUNG · {t['name']}", t["title"], e(t["sub"]), cr, b, ld)
b = '<section><h2 class="sec">Alle Übungen</h2><ul class="lfl">'+"".join(f'<li><a href="uebungen/{t["slug"]}/"><b>{e(t["name"])}</b><small>{e(t["sub"])}</small></a></li>' for t in TP)+'</ul></section>\n<section><h2 class="sec">Nach Themen lernen</h2><p>Zu jedem Thema aus deinem Lernfeld gibt es eine eigene Seite mit Fachbegriffen und Fragen.</p><div class="mat"><a class="btn key" href="thema/">Alle Themen nach Lernfeld</a><a class="btn" href="kurse/">Kurse</a><a class="btn" href="lernziele/">Lernziele</a><a class="btn" href="gateway/#heute">Mikrolernen: Plan für 15 Minuten</a></div></section>'
PAGES["uebungen/index.html"] = toolpage("uebungen/", "IT-Englisch üben: kostenlose Übungen für Fachinformatiker/innen | IT English", "Kostenlose Übungen für IT-Englisch: Hörverstehen, Dialoge, Vokabeln, Grammatik, E-Mails, Kommandozeile und Prüfungstraining für Fachinformatiker/innen.", "gateway", f"ÜBUNGEN · {len(TP)} Übungen", "IT-Englisch üben", "Hören, sprechen, schreiben und für die Prüfung trainieren", [HOME], b, {"@context":"https://schema.org",**crumbs_ld([HOME,("Übungen","uebungen/")])})

# ---------- lernziele/fragen/: Fragen zu einer Lernziel-Karte (Inhalt lädt lernziele/fragen/fragen.js, Fragen aus tools/fragen/*.txt und gateway/q-*.json) ----------
PAGES["lernziele/fragen/index.html"] = toolpage("lernziele/fragen/", "Fragen zu deinem Lernziel | IT English Learning Gateway", "Übungsfragen mit Lösungen zu den Lernzielen für IT-Englisch.", "lernziele", "FRAGEN · Lernziele", "Fragen zum Lernziel", "Beantworte die Fragen, sammle Punkte und schätze dich danach auf der Karte ein", [("Lernziele","lernziele/")], '<div id="fr" aria-live="polite"><p>Die Fragen werden geladen …</p></div><noscript><p>Für diese Seite brauchst du JavaScript.</p></noscript>', {"@context":"https://schema.org",**crumbs_ld([("Lernziele","lernziele/"),("Fragen","lernziele/fragen/")])}).replace('<meta property="og:type"','<meta name="robots" content="noindex,follow">\n<meta property="og:type"',1).replace('<link rel="stylesheet" href="thema/thema.css">','<link rel="stylesheet" href="thema/thema.css">\n<link rel="stylesheet" href="quiz/quiz.css">',1).replace('<script src="lesson-themes.js">','<script src="quiz/quiz.js"></script>\n<script src="lernziele/fragen/fragen.js"></script>\n<script src="lesson-themes.js">',1)

# ---------- quiz/: Multiple-Choice-Quiz zu jedem Thema selbst erstellen (quiz/quiz.js, Fragen aus gateway/q-*.json, research-quiz.json, grammar-ws.json, spot-quiz.json, history-quiz.json) ----------
QB = '<section id="qgSetup" class="qg-setup"><h2 class="sec">Quiz erstellen</h2><p class="hint">Wähle Rubrik und Thema: Das Quiz ist sofort fertig. Für jede richtige Antwort gibt es 10 Punkte, ab der dritten richtigen Antwort in Folge 5 Punkte Serienbonus. Kostenlos und ohne Anmeldung.</p><div id="qgForm"><p class="hint">Die Themen werden geladen …</p></div><button type="button" class="btn" id="qgMore">Anderes Quiz erstellen</button></section>\n<div id="qgOut"></div>\n<section id="qgMine"></section>\n<noscript><p>Für diese Seite brauchst du JavaScript.</p></noscript>\n'
QB += '<section><h2 class="sec">Gut zu wissen</h2><ul><li>Fragen gibt es zu jedem Thema im Themenpool, zu den Recherche-Themen, zu jeder Grammatik-Unit, zu häufigen Fehlern, zur Computergeschichte, zu Videospielen, zu den Tutorial-Themen, zum RFC-Index, zu Kali Linux und zu Linux.</li><li>Für Gruppen: Mit „Link kopieren“ bekommen alle genau dieselben Fragen in derselben Reihenfolge.</li><li>Tasten: 1 bis 4 oder A bis D wählen eine Antwort, Enter geht weiter.</li><li>Sofa-Modus: Mit dem Knopf „Sofa-Modus“ laufen die Fragen von selbst, 12 Sekunden Frage und 12 Sekunden Auflösung. Für je 5 Minuten Zuschauen gibt es 10 Punkte. Nach der letzten Frage eines Themas kommt das nächste Thema.</li><li>Die Fragen kommen aus den Fragensammlungen des Gateways, es schreibt keine KI mit. Es sind eigene Übungsfragen, keine offiziellen IHK-Prüfungsfragen.</li></ul><div class="mat"><a class="btn" href="gateway/#tests">Tests</a><a class="btn" href="gateway/#pruefung">Prüfungstrainer</a><a class="btn" href="gateway/#quizzone">Quizshows</a><a class="btn" href="gateway/#pool">Themenpool</a></div></section>\n'
QD = "Multiple-Choice-Quiz für IT-Englisch sofort selbst erstellen: Lernfeld und Thema, Recherche, Grammatik, häufige Fehler oder Computergeschichte wählen und Punkte sammeln."
PAGES["quiz/index.html"] = toolpage("quiz/", "Quiz erstellen: Multiple Choice zu jedem Thema | IT English Learning Gateway", QD, "gateway", "QUIZZE · Selbst erstellen", "Quizze", "Thema wählen, sofort spielen, Punkte sammeln", [HOME], QB, {"@context":"https://schema.org",**crumbs_ld([HOME,("Quizze","quiz/")])}).replace('<link rel="stylesheet" href="thema/thema.css">','<link rel="stylesheet" href="thema/thema.css">\n<link rel="stylesheet" href="quiz/quiz.css">',1).replace('<script src="lesson-themes.js">','<script src="quiz/quiz.js"></script>\n<script src="lesson-themes.js">',1).replace('<header class="page"','<script>(function(){[].forEach.call(document.querySelectorAll(\'.gnav a.sl[href$="quiz/"],.gnav a.nl[href$="#lerntools"]\'),function(a){a.setAttribute("aria-current","page")})})()</script>\n<header class="page"',1)

# ---------- automat/: Jackpot-Automat, Multiple-Choice-Fragen am Spielautomaten (automat/automat.js, 2.1.2027). Nur Lernpunkte, kein Geld und nichts, was danach klingt. Chancen hier = Werte oben in automat.js ----------
AB = '<section id="jk" class="jk" aria-label="Jackpot-Automat" style="min-height:calc(100vh - 60px)"></section>\n<noscript><p>Für diese Seite brauchst du JavaScript.</p></noscript>\n'
AB += '<section><h2 class="sec">So geht es</h2><ol><li>Beantworte die Frage auf dem Bildschirm. Jede richtige Antwort gibt 10 Punkte, ab der dritten in Folge 15.</li><li>Für jede richtige Antwort darfst du einmal drehen. Es zählt die leuchtende Reihe in der Mitte, von links nach rechts.</li><li>Bonuspunkte kommen zu deinen Punkten dazu. Verlieren kannst du nichts: Ohne Treffer bleiben deine Punkte, wie sie sind.</li></ol><p>Tasten: 1 bis 4 oder A bis D für die Antwort, Enter oder Leertaste für den roten Knopf. Jede Frage zählt im Gateway nur einmal, richtig beantwortete Fragen kommen nicht wieder.</p></section>\n'
AB += '<section><h2 class="sec">Bonus und Chancen</h2><p class="hint">Der Zufall entscheidet bei jeder Drehung neu. Die drei Jackpots wachsen mit jeder richtigen Antwort.</p><table class="jk-tab"><thead><tr><th>Mittlere Reihe</th><th>Bonus</th><th>Chance je Drehung</th></tr></thead><tbody>'+"".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>" for a,b,c in [
    ("5 Siebenen: Mega-Jackpot","ab 500 Punkte, +5 je richtiger Antwort","1 von 200"),("5 Sterne: Maxi-Jackpot","ab 150 Punkte, +2 je richtiger Antwort","1 von 60"),("5 Glocken: Mini-Jackpot","ab 50 Punkte, +1 je richtiger Antwort","1 von 20"),
    ("5 gleiche andere Symbole","100 Punkte","2 von 100"),("4 gleiche von links","40 Punkte, bei Sieben, Stern oder Glocke 75","7 von 100"),("3 gleiche von links","15 Punkte, bei Sieben, Stern oder Glocke 30","26 von 100"),("3 Extra-Symbole","3 Drehungen ohne neue Frage","4 von 100")])+'</tbody></table><p>Spätestens bei der 25. Drehung ohne Jackpot kommt der Mini-Jackpot. Für die Rangliste zählen höchstens 5.000 Punkte am Tag.</p></section>\n'
AB += '<section><h2 class="sec">Mehr Spiele und Quizze</h2><div class="mat"><a class="btn" href="tech-arcade/">Spielhalle</a><a class="btn" href="quiz/">Quizze</a><a class="btn" href="tech-arcade/#rangliste">Rangliste</a><a class="btn" href="gateway/#quizzone">Quizshows</a></div></section>\n'
PAGES["automat/index.html"] = toolpage("automat/", "Jackpot-Automat: Fragen beantworten und drehen | IT English Learning Gateway", "Lernspiel für IT-Englisch: Multiple-Choice-Fragen am Spielautomaten beantworten, drehen und Bonuspunkte und Jackpots sammeln.", "gateway", "SPIELHALLE · Jackpot-Automat", "Jackpot-Automat", "Frage beantworten, drehen, Bonuspunkte sammeln", [HOME,("Spielhalle","tech-arcade/")], AB, {"@context":"https://schema.org",**crumbs_ld([HOME,("Spielhalle","tech-arcade/"),("Jackpot-Automat","automat/")])}).replace('<link rel="stylesheet" href="thema/thema.css">','<link rel="stylesheet" href="thema/thema.css">\n<link rel="stylesheet" href="quiz/quiz.css">\n<link rel="stylesheet" href="automat/automat.css">',1).replace('<script src="lesson-themes.js">','<script src="quiz/quiz.js"></script>\n<script src="automat/lage.js"></script>\n<script src="automat/automat.js"></script>\n<script src="lesson-themes.js">',1)

# ---------- meilensteine/: Was hast du schon abgeschlossen, was ist noch offen? (meilensteine/meilen.js, Liste aller Quiz und Tests in meilensteine/liste.json) ----------
# Die Liste nennt alles, was man im Gateway bis zur letzten Frage abschließen kann. Kennungen wie in quiz/quiz.js (t-<lernfeld>-<c|e|h><nr>, g-<unit>, r|f|h-t<nr>, s-<Seite>, z-<Stapel>~<Karte>-<Runde>).
def _msz():
    lz, out, per = load("lernziele/lernziele.json"), [], 10          # per = Fragen je Runde (N in lernziele/fragen/fragen.js)
    for g in lz["groups"]:
        dd = []
        for d in g["d"]:
            if g["id"] != "ko" and d["id"].rsplit(".",1)[-1] in ("k","e","h"): continue      # Themenkarten: zählen beim Quiz zum Thema
            f = ROOT/f"lernziele/fragen/{g['id'] if g.get('c') else d['id']}.json"
            x = json.loads(f.read_text(encoding="utf-8")).get(d["id"], {}) if f.exists() else {}
            r = [min(9, math.ceil((len(x[str(i)]["p"])+len(x[str(i)]["n"]))/per)) if str(i) in x else 0 for i in range(len(d["cards"]))]
            if any(r): dd.append([d["id"], d["t"], "".join(map(str, r))])
        if dd: out.append([g["id"], (g.get("c")+": " if g.get("c") else "")+g["t"], dd])
    return out
def _mst(f):
    d = load(f"gateway/{f}.json"); has = {q[0] for q in d["q"]}
    return [[i, t["t"], t["c"]] for i, t in enumerate(d["t"]) if i in has]
_gi, _gu = load("blog/gen/index.json"), load("gateway/grammar-ws.json")["u"]
MS = {"v": 1,
      "t": [[lf, lfname(lf), [[t["s"][0]+str(t["n"]), t["t"], t["url"].split("/")[2]] for t in ts if questions(t)]] for lf, ts in BY.items() if any(questions(t) for t in ts)],
      "g": [[x[0], x[1]] for x in _gi["g"] if str(x[0]) in _gu], "gk": [[k[0]+" ("+k[1]+")", k[2], k[3]] for k in _gi["gk"]],
      "r": _mst("research-quiz"), "f": _mst("spot-quiz"), "h": _mst("history-quiz"), "v": _mst("gaming-quiz"), "w": _mst("tutorial-quiz"), "x": _mst("rfc-quiz"), "o": _mst("original-quiz"), "y": _mst("kali-quiz"), "i": _mst("linux-quiz"),
      "k": [[c["id"], c.get("title_de") or c["title"], c.get("lernfeld","")] for c in load("kurse/courses/index.json")],
      "u": [[f"uebungen/{t['slug']}/"+(f"~{n}" if n else ""), t["name"]] for t in TP for n, x in enumerate(t["body"].split('<ol class="qs">')[1:]) if '<ul class="op"' in x.split("</ol>")[0] and "<details" in x.split("</ol>")[0]],
      "z": _msz()}
MSB = '<div id="msApp" aria-live="polite"><p class="hint">Deine Meilensteine werden geladen …</p></div>\n<noscript><p>Für diese Seite brauchst du JavaScript.</p></noscript>\n'
MSB += '<section><h2 class="sec">Gut zu wissen</h2><ul><li><b>Diese Seite gehört nur dir.</b> Sie ist dein Profil: Spielername, Stufe, Punkte, Stärken und Abzeichen kommen aus deinem Browser. Andere sehen von dir nur, was in der Rangliste steht.</li><li>Sie ist auch deine <b>Checkliste für das ganze Gateway</b>: Unter „Checkliste“ steht alles, was es gibt, mit einem Haken bei allem, was du erledigt hast.</li><li>Als Meilenstein zählt nur, was du <b>bis zur letzten Frage</b> beantwortet hast. Ein angefangenes Quiz oder ein abgebrochener Test zählt nicht.</li><li>Es zählt, dass du fertig geworden bist, nicht wie viele Antworten richtig waren. Dein bestes Ergebnis steht dabei.</li><li>Ein Quiz zu einem Thema ist abgeschlossen, wenn du eine ganze Runde dazu gespielt hast: auf der Seite „Quizze“, auf der Themenseite („Teste dein Wissen“) oder bei den Fragen zu den Lernzielen.</li><li>Die Liste liegt nur in deinem Browser. Auf ein anderes Gerät nimmst du sie mit dem Fortschritts-Code mit (zum Beispiel beim Vokabeltrainer: „Fortschritt sichern“).</li><li>Fehlertraining, „Fehler wiederholen“ und Spiele für Gruppen stehen hier nicht.</li></ul><div class="mat"><a class="btn" href="quiz/">Quizze</a><a class="btn" href="gateway/#einstufung">Einstufungstest</a><a class="btn" href="gateway/#pruefung">Prüfungstrainer</a><a class="btn" href="kurse/">Kurse</a><a class="btn" href="blog/">Blog</a><a class="btn" href="lernziele/">Lernziele</a></div></section>\n'
MSD = "Deine Meilensteine im IT English Learning Gateway: dein Profil mit Stufe, Punkten und Abzeichen und deine Checkliste aller Quiz und Tests."
PAGES["meilensteine/index.html"] = toolpage("meilensteine/", "Meilensteine: dein Profil und deine Checkliste | IT English Learning Gateway", MSD, "gateway", "MEILENSTEINE · Dein Profil", "Meilensteine", "Dein Profil, deine Erfolge und deine Checkliste für das Gateway", [HOME], MSB, {"@context":"https://schema.org",**crumbs_ld([HOME,("Meilensteine","meilensteine/")])}).replace('<meta property="og:type"','<meta name="robots" content="noindex,follow">\n<meta property="og:type"',1).replace('<link rel="stylesheet" href="thema/thema.css">','<link rel="stylesheet" href="thema/thema.css">\n<link rel="stylesheet" href="meilensteine/meilen.css">',1).replace('<script src="lesson-themes.js">','<script src="meilensteine/meilen.js"></script>\n<script src="lesson-themes.js">',1).replace('<header class="page"','<script>(function(){[].forEach.call(document.querySelectorAll(\'.gnav a.sl[href$="meilensteine/"],.gnav a.nl[href$="#sprache"]\'),function(a){a.setAttribute("aria-current","page")})})()</script>\n<header class="page"',1)

# ---------- Blog: blog/, blog/<name>/, blog/studio/ (Inhalt in blog/posts/*.json, Aufbau in tools/blog_pages.py) ----------
import blog_pages
BP, BFILES, BLIVE = blog_pages.build(dict(SITE=SITE, page=page, toolpage=toolpage, crumbs_ld=crumbs_ld, lfs={lf: lfname(lf) for lf in BY}, lfurl={lf: f"thema/{lf.lower()}/" for lf in BY}, voc=tool_pages.voc, quiz=tool_pages.quiz, sec=tool_pages.sec, by=BY, tp=TP))
PAGES.update(BP)

# ---------- Clipkurse: clipkurse/, clipkurse/<name>/, clipkurse/studio/ (Inhalt in clipkurse/kurse/*.json, Aufbau in tools/clip_pages.py) ----------
import clip_pages
CP, CFILES, CLIVE = clip_pages.build(dict(SITE=SITE, toolpage=toolpage, crumbs_ld=crumbs_ld, lfs={lf: lfname(lf) for lf in BY}))
PAGES.update(CP)

# ---------- Menü und Menü-CSS aus kurse/index.html (dort ändern, dann neu bauen) ----------
k = read("kurse/index.html")
nav = re.search(r'<nav class="gnav".*?</nav>', k, re.S).group(0).replace('href="../','href="').replace('nlwrap on"','nlwrap"').replace(' aria-current="page"','')
nav = nav.replace('href="gateway/#pool" target="_top"','href="gateway/#pool" target="_top" aria-current="page"',1)
js = [x for x in re.findall(r"<script>(.*?)</script>", k[k.index("<!-- GATEWAY-MENU-JS -->"):], re.S)]
js = [x for x in js if "submenu" in x or ".gnav details" in x or "TITLE-RELOAD:BEGIN" in x]
assert len(js) == 3, len(js)
OUT = {"thema/menu.js": "/* Automatisch gebaut von tools/build_topics.py aus kurse/index.html. Nicht von Hand ändern. */\ndocument.getElementById(\"gwNav\").outerHTML="+json.dumps(nav, ensure_ascii=False).replace("</","<\\/")+";\n"+"\n".join(js)+"\n"}
css = re.search(r"/\* GATEWAY-MENU-CSS.*?/\* /GATEWAY-MENU-CSS \*/", k, re.S).group(0)
OUT.update(BFILES); OUT.update(CFILES)
MS["n"] = sorted(NIVEAU)   # Lernfelder mit Fragen auf A1 und C1–C2
OUT["meilensteine/liste.json"] = json.dumps(MS, ensure_ascii=False, separators=(",",":"))+"\n"
OUT["thema/thema.css"] = "/* Automatisch gebaut von tools/build_topics.py: Aussehen aus tools/thema.css, Menü aus kurse/index.html */\n"+read("tools/thema.css")+css+"\n"

# ---------- schreiben, Datum nur bei Änderung ----------
norm = lambda s: re.sub(r'<time datetime="[^"]*">[^<]*</time>', "<time>", s)
stale, dates = [], {}
for p, s in PAGES.items():
    f = ROOT/p; old = f.read_text(encoding="utf-8") if f.exists() else ""
    d = TODAY; m = re.search(r'<time datetime="(\d{4}-\d\d-\d\d)"', old)
    if m and norm(old) == norm(s): d = datetime.date.fromisoformat(m.group(1))
    s = s.replace("@@ISO@@", d.isoformat()).replace("@@DATE@@", f"{d.day}. {MON[d.month-1]} {d.year}"); dates[p] = d; OUT[p] = s
PARTS = ["","gateway/","kurse/","live-captioner/","roadmap-generator/","spickzettel-generator/","tech-arcade/","tech-news/","tech-term-hoops/","tech-term-maze/","tech-term-cards/","lernziele/"]
def partdate(p):
    m = re.findall(r'<time datetime="(\d{4}-\d\d-\d\d)"', read(p+"index.html")); return max(m) if m else None
OUT["sitemap.xml"] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+"".join(f"<url><loc>{SITE}{p}</loc>"+(f"<lastmod>{partdate(p)}</lastmod>" if partdate(p) else "")+"</url>\n" for p in PARTS)+"".join(f"<url><loc>{SITE}{p[:-10]}</loc><lastmod>{d}</lastmod></url>\n" for p, d in dates.items() if not p.startswith(("lernziele/","blog/studio/","clipkurse/studio/","meilensteine/")))+"</urlset>\n"
for p, s in OUT.items():
    f = ROOT/p
    if not f.exists() or f.read_text(encoding="utf-8") != s:
        stale.append(p)
        if not CHECK: f.parent.mkdir(parents=True, exist_ok=True); f.write_text(s, encoding="utf-8")
gone = [str(f.relative_to(ROOT)) for d in ("thema","uebungen","blog","clipkurse") for f in (ROOT/d).rglob("index.html") if str(f.relative_to(ROOT)) not in OUT]
if not CHECK:
    for g in gone: (ROOT/g).unlink()
print(f"{len(PAGES)} Seiten, {len(stale)} {'veraltet' if CHECK else 'geschrieben'}, {len(gone)} überzählig; mit Fachbegriffen: {sum(1 for x in TERMS.values() if x)}, mit Fragen: {sum(1 for t in TOPICS if questions(t))} von {len(TOPICS)}")
if CHECK and (stale or gone):
    print("Bitte 'python3 tools/build_topics.py' ausführen:", *(stale+gone)[:8], sep="\n  "); sys.exit(1)
# Punkte und die Zahl der Quizze auf der Startseite (punkte/) gehören zu jedem Bau dazu, auch bei automatischen Blogbeiträgen
if not CHECK:
    import subprocess
    r = subprocess.run(["node", str(ROOT/"tools/build_punkte.mjs")], cwd=str(ROOT), capture_output=True, text=True)
    if r.returncode: sys.exit("tools/build_punkte.mjs: "+(r.stderr or r.stdout).strip()[-1500:])
    print(r.stdout.strip())
    # Spickzettel zu den Lernziel-Karten: Inhalt kommt aus Fragen, Kursen und Begriffen
    r = subprocess.run([sys.executable, str(ROOT/"tools/build_spickzettel.py")], cwd=str(ROOT), capture_output=True, text=True)
    if r.returncode: sys.exit("tools/build_spickzettel.py: "+(r.stderr or r.stdout).strip()[-1500:])
    print(r.stdout.strip())
