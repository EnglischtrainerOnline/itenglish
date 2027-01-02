#!/usr/bin/env python3
"""Prüft die ganze Website. Läuft auf GitHub nach jeder Änderung (.github/workflows/check-site.yml) und von Hand:
  python3 tools/check_site.py            schnelle Prüfung der Dateien
  python3 tools/check_site.py --browser  zusätzlich jede Seite im Browser öffnen (braucht playwright)
Meldungen auf Englisch, Ende mit 1, wenn etwas nicht stimmt."""
import re, sys, json, subprocess, pathlib, hashlib, html, threading, http.server, os, collections
from urllib.parse import unquote
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://englischtraineronline.github.io/itenglish/"
BAD = []
def bad(area, msg):
    if (area, msg) not in BAD: BAD.append((area, msg))
rd = lambda p: (ROOT/p).read_text(encoding="utf-8")
PARTS = ["", "gateway/", "kurse/", "live-captioner/", "roadmap-generator/", "spickzettel-generator/", "tech-arcade/", "tech-news/", "tech-term-hoops/", "tech-term-maze/", "tech-term-cards/", "lernziele/"]
files = [f for f in ROOT.rglob("*") if f.is_file() and ".git" not in f.parts and "node_modules" not in f.parts]
main = rd("gateway/index.html")

# 1 Daten und Skripte lesbar
for f in files:
    if f.suffix == ".json":
        try: json.loads(f.read_text(encoding="utf-8"))
        except Exception as x: bad("Broken data file", f"{f.relative_to(ROOT)}: {x}")
    if f.suffix == ".js":
        r = subprocess.run(["node", "--check", str(f)], capture_output=True, text=True)
        if r.returncode: bad("Broken script", f"{f.relative_to(ROOT)}: "+next((l for l in r.stderr.splitlines() if "Error" in l), "syntax error"))

# 1a Keine Bildrisse (2.1.2027): dauerhafte 3D-Ebenen und Glas-Unschärfe führten auf manchen Grafikkarten zu zerrissenen Bildern (Lernziele-Karten).
#    Ersatz: Karte mit scale wenden (lernziele), Räder mit scaleY (blog.js), feste Hintergrundfarbe statt backdrop-filter. 3D-Spiele mit Canvas (WebGL) sind nicht betroffen.
TEAR = re.compile(r"preserve-3d|backface-?visibility\s*:|backdrop-?filter\s*:|perspective\s*[:(]\s*[\d.]+px|rotate[XY]\(|rotate3d\(|translate3d\(|translateZ\(|will-change\s*:", re.I)
for f in files:
    if f.suffix in (".html", ".css", ".js") and "tools" not in f.parts and "fight" not in f.parts and not f.name.endswith(".min.js"):
        m = TEAR.search(re.sub(r"/\*.*?\*/", "", f.read_text(encoding="utf-8", errors="ignore"), flags=re.S))
        if m: bad("Screen tearing risk", f"{f.relative_to(ROOT)}: {m.group(0)}")

# 1b Rückmeldungen in Fallprüfung und Englischtexten: Themenseiten vorhanden, Stichwörter gültig (Format: gateway/feedback.js)
def feedback(name, items):
    for i in items:
        for th in [(i.get("fb") or {}).get("th"), i.get("th")]:
            if th and not (ROOT/"thema"/th[0]/"index.html").exists(): bad("Feedback", f"{name}: topic page thema/{th[0]}/ not found")
        for r in i.get("rub") or []:
            for k in (r.get("k") or [])[1:]:
                if k == "?": continue
                try: re.compile(k)
                except re.error as x: bad("Feedback", f"{name}: pattern {k!r}: {x}")
for f in (ROOT/"gateway/faelle").glob("*.json"):
    if f.name != "index.json": feedback(f.name, [i for t in json.loads(f.read_text(encoding="utf-8"))["tasks"] for i in t["items"]])
for t in json.loads(rd("gateway/englischtexte.json"))["list"]: feedback("englischtexte.json "+t["id"], [t]+t["q"])

# 2 Gemeinsame Dateien gibt es nur einmal, im Hauptordner (sonst lädt der Browser sie in jedem Teil neu)
for n in ["gateway-color.js", "gwlook.js", "lesson-themes.js", "lesson-timer.js", "merke.js", "adressleiste.js", "melden.js", "geloest.js", "wuerfel.js", "zufallsquiz.js", "reiter.js", "rangliste.js", "weiter.js", "fonts/outfit-latin-500-normal.woff2", "fonts/outfit-latin-600-normal.woff2", "fonts/outfit-latin-700-normal.woff2", "fonts/ibm-plex-mono-latin-500-normal.woff2"]:
    if not (ROOT/n).exists(): bad("Shared file missing", n)
    for p in PARTS[1:]:
        if (ROOT/p/n).exists(): bad("Shared file copied", f"{p}{n}: keep only the one in the main folder and link to ../{n}")
for f in ["sw.js"]+json.loads("["+re.search(r"NEXT=\[(.*?)\]", rd("suche.js")).group(1)+"]"):
    if not (ROOT/f).exists(): bad("Faster loading", f"suche.js names {f}, which does not exist")
# gateway/index.html soll klein bleiben (Listen und Werkzeuge gehören in p-….js oder eigene Dateien)
if len(main.encode()) > 620000: bad("Page too heavy", f"gateway/index.html has {len(main.encode())//1000} KB (limit 620): move page scripts to a file in lazy.js")
if (ROOT/"kurse/progress.js").exists(): bad("Shared file copied", "kurse/progress.js: the page loads ../gateway/progress.js")

# 2aa Jede Lernziel-Karte hat einen Spickzettel, und alle stehen in der Spickzettel-Bibliothek
bib = {d[0]: len(d[2]) for g in json.loads(rd("spickzettel-generator/bibliothek.json"))["g"] for d in g[4]}
if bib != {d["id"]: len(d["cards"]) for g in json.loads(rd("lernziele/lernziele.json"))["groups"] for d in g["d"]}: bad("Spickzettel", "spickzettel-generator/bibliothek.json is outdated → run python3 tools/build_spickzettel.py")
for g in json.loads(rd("lernziele/lernziele.json"))["groups"]:
    for d in g["d"]:
        f = ROOT/"lernziele/spickzettel"/(d["id"]+".json")
        if not f.exists() or len(json.loads(f.read_text(encoding="utf-8"))) != len(d["cards"]): bad("Spickzettel", f"lernziele/spickzettel/{d['id']}.json: missing or not one sheet per card → run python3 tools/build_spickzettel.py")

# 2a Oberes Menü: alle Seiten müssen zu tools/build_menu.py (MENU) passen
r = subprocess.run([sys.executable, str(ROOT/"tools/build_menu.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Top menu", (r.stdout+r.stderr).strip().splitlines()[-1] if (r.stdout+r.stderr).strip() else "tools/build_menu.py --check failed")
# 2b Kompakter Kopf (Lupe und Gateways neben dem Namen im Menü; Website, Lebenslauf, LinkedIn nur auf der Startseite): kopfzeile.js muss zur Startseite passen und von suche.js geladen werden
r = subprocess.run([sys.executable, str(ROOT/"tools/build_kopfzeile.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Top row", (r.stdout+r.stderr).strip().splitlines()[-1] if (r.stdout+r.stderr).strip() else "tools/build_kopfzeile.py --check failed")
if 'soon("kopfzeile.js")' not in rd("suche.js"): bad("Top row", "suche.js no longer loads kopfzeile.js, so only the Startseite has the row below the search bar")

# 3 Menü in allen Teilen gleich
def menu(p):
    m = re.search(r'<nav class="(?:gnav|site)".*?</nav>', rd(p+"index.html"), re.S)
    if not m: return None
    out = []
    for u, t in re.findall(r'<a [^>]*?href="([^"]*)"[^>]*>(.*?)</a>', m.group(0), re.S):
        u = html.unescape(u).replace(SITE, ""); u = re.sub(r"^\.\./", "", u); u = "gateway/"+u if u.startswith("#") else u
        if p == "" and u in ("", "#"): u = ""
        out.append((re.sub(r"<[^>]+>|\s+", " ", t).strip(), u or "Startseite"))
    return out
ref = menu("gateway/")
for p in PARTS:
    m = menu(p)
    if m is None: bad("Menu", f"{p or 'Startseite'}: no menu found"); continue
    d = [x for x in ref if x not in m]+[x for x in m if x not in ref]
    if d: bad("Menu", f"{p or 'Startseite'}: differs from the main Gateway: "+", ".join(f"{t} ({u})" for t, u in d[:4]))

# 4 Links innerhalb der Website
PG = set(json.loads("["+re.search(r"var PAGES=\[(.*?)\]", main).group(1)+"]"))
ROUTE = PG | set(re.findall(r'h==="([a-z-]+)"', re.search(r"function routeOf.*", main).group(0))) | {x.lower() for x in json.loads(re.search(r"^const LFS = (\[.*?\]);", main, re.M).group(1))} | {"prompts", "trainerprompts", "home", "lernfelder"}
IDS = set(re.findall(r'\bid="([^"$+]+)"', main))
def link(src, base, u):
    u = html.unescape(u)
    if u.startswith(SITE): u, base = u[len(SITE):], ROOT
    if re.match(r"[a-z][a-z0-9+.-]*:|//|\$|'|\{", u, re.I) or not u or any(c in u for c in "+${}<>'\\"): return
    path, _, frag = u.partition("#"); path = unquote(path.split("?")[0])
    t = (base/path).resolve() if path else None
    if path.startswith("/"): return
    if t is not None and t.is_dir(): t = t/"index.html"
    if t is not None and not t.exists(): bad("Dead link", f"{src}: {u}"); return
    if frag and (t == ROOT/"gateway/index.html" or (t is None and src == "gateway/index.html")):
        f = frag.split("?")[0]
        if f not in ROUTE and f not in IDS and not re.match(r"(ab|tg|qs|folien)-", f): bad("Dead link", f"{src}: #{f} does not exist in the Gateway")
for f in files:
    if f.suffix != ".html" or f.name == "404.html": continue
    s = f.read_text(encoding="utf-8"); n = str(f.relative_to(ROOT)); m = re.search(r'<base href="([^"]*)"', s)
    base = (f.parent/m.group(1)).resolve() if m else f.parent
    s2 = re.sub(r"<script(?![^>]*\bsrc=)[^>]*>.*?</script>", "", s, flags=re.S)
    for u in re.findall(r'<(?:a|link|script|img|source|image)\b[^>]*?\s(?:href|src)="([^"]*)"', s2): link(n, base, u)

# 4a Neuigkeiten (gateway/neues.json): Felder vollständig, neueste zuerst, Ziele vorhanden
nw = json.loads(rd("gateway/neues.json")); nwic = set(re.findall(r"^([a-z]+):'<", rd("gateway/neues.js"), re.M))
if [e["d"] for e in nw] != sorted((e["d"] for e in nw), reverse=True): bad("News page", "gateway/neues.json: newest entries must come first")
if len({e["d"]+e["t"] for e in nw}) != len(nw): bad("News page", "gateway/neues.json: an entry is listed twice")
for e in nw:
    if not re.fullmatch(r"\d{4}-\d\d-\d\d", e["d"]) or e.get("k") not in ("w", "s", "i", "v") or e.get("i") not in nwic or not e.get("x"): bad("News page", f"gateway/neues.json: {e['t']}: date, kind, icon or text is missing or unknown")
    link("gateway/index.html", ROOT/"gateway", e["u"] if e["u"][0] == "#" else "../"+e["u"])

# 5 Angaben für Suchmaschinen und Linkvorschau
for p in PARTS:
    s = rd(p+"index.html"); n = p or "Startseite"
    for k, r in {"description": 'name="description"', "preview image": 'property="og:image"', "canonical address": 'rel="canonical"'}.items():
        if r not in s: bad("Link preview", f"{n}: {k} is missing")
    m = re.search(r'og:image" content="([^"]*)"', s)
    if m and not (ROOT/m.group(1).replace(SITE, "")).exists(): bad("Link preview", f"{n}: image is missing: {m.group(1)}")

# 6 lazy.js: Jede Seite bekommt alle Werkzeuge, die ihre Werkzeuge benutzen
z = rd("gateway/lazy.js")
order = json.loads(re.search(r"ORDER=(\[.*?\])", z).group(1))
r = subprocess.run(["node", "-e", "global.window=global;global.document={addEventListener(){}};global.addEventListener=()=>{};global.location={hash:''};"
    "require(process.argv[1]);console.log(JSON.stringify(Object.fromEntries(Object.keys(GWLazy.PAGES).map(p=>[p,GWLazy.files(p)]))))", str(ROOT/"gateway/lazy.js")], capture_output=True, text=True)
if r.returncode: bad("lazy.js", r.stderr.strip().splitlines()[-1] if r.stderr else "does not start")
else:
    pages, code, owner = json.loads(r.stdout), {}, {}
    for f in order:
        if not (ROOT/"gateway"/f).exists(): bad("lazy.js", f"{f} is missing"); continue
        code[f] = re.sub(r"/\*.*?\*/", "", rd("gateway/"+f), flags=re.S)
    for f, c in code.items():
        for g in re.findall(r"window\.([A-Z]\w+)\s*=(?!=)", c)+re.findall(r"\broot\.([A-Z]\w+)\s*=\s*out", c): owner.setdefault(g, f)
    # Diese Verbindungen werden nur auf den genannten Seiten gebraucht
    ONLY = {("p-aufgaben.js","GWWorksheet"): [], ("lesetrainer.js","GWWorksheet"): [], ("wortlisten.js","GWWorksheet"): [], ("extras.js","GWWorksheet"): ["einstufung"], ("extras.js","GWInfo"): ["lexicon"], ("extras.js","GWScene"): ["fehler","phrasal","linking","recherche","computergeschichte","lexicon","einstufung"], ("tensetrainer.js","GWScene"): ["tensetrainer"]}
    for p, fs in pages.items():
        if p not in PG: bad("lazy.js", f"page {p} does not exist")
        for f in fs:
            for g, o in owner.items():
                if o != f and o not in fs and re.search(r"\b%s\b" % g, code.get(f, "")) and p in ONLY.get((f, g), [p]): bad("lazy.js", f"page {p}: {f} uses {g} from {o}, which is not loaded there")
    used = {f for fs in pages.values() for f in fs}
    for f in order:
        if f not in used: bad("lazy.js", f"{f} belongs to no page")
        if re.search(r'<script src="%s' % re.escape(f), main): bad("lazy.js", f"{f} is also loaded directly in index.html")

# 6a Wortlisten aktuell?
r = subprocess.run([sys.executable, str(ROOT/"tools/build_wortlisten.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Word lists out of date", "run python3 tools/build_wortlisten.py")

# 7 Themenseiten aktuell?
r = subprocess.run([sys.executable, str(ROOT/"tools/build_topics.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Topic pages out of date", (r.stdout+r.stderr).strip().splitlines()[-1]+" → run python3 tools/build_topics.py")

r = subprocess.run([sys.executable, str(ROOT/"tools/build_search.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Search index out of date", "run python3 tools/build_search.py")
for p in PARTS:
    if "suche.js" not in rd(p+"index.html"): bad("Search", f"{p or 'Startseite'}: suche.js is not loaded")

# Dialogtrainer: dialoge.json passt zu den ink-Dateien
d, h = json.loads(rd("gateway/dialoge.json")), hashlib.sha1()
names = [x["id"] for x in d["list"]]
for n in names:
    if (ROOT/f"gateway/dialoge/{n}.ink").exists(): h.update((n+"\n"+rd(f"gateway/dialoge/{n}.ink").replace("\r", "")).encode())
if h.hexdigest() != d["src"] or set(names) != {f.stem for f in (ROOT/"gateway/dialoge").glob("*.ink")}: bad("Dialogues out of date", "run node tools/build_dialogs.mjs (see the top of that file)")

r = subprocess.run([sys.executable, str(ROOT/"tools/build_rfc_fragen.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("RFC topics or questions out of date", (r.stdout+r.stderr).strip().splitlines()[-1]+" → run python3 tools/build_rfc_fragen.py")
r = subprocess.run([sys.executable, str(ROOT/"tools/build_kali_fragen.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Kali Linux topics or questions out of date", (r.stdout+r.stderr).strip().splitlines()[-1]+" → run python3 tools/build_kali_fragen.py")
r = subprocess.run([sys.executable, str(ROOT/"tools/build_linux.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Linux topics or questions out of date", (r.stdout+r.stderr).strip().splitlines()[-1]+" → run python3 tools/build_linux.py")
r = subprocess.run([sys.executable, str(ROOT/"tools/build_niveau.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Level questions (A1, C1-C2) out of date", ((r.stdout+r.stderr).strip().splitlines() or ["?"])[-1]+" → run python3 tools/build_niveau.py")
r = subprocess.run([sys.executable, str(ROOT/"tools/build_fragen.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Lernziele questions out of date", (r.stdout+r.stderr).strip().splitlines()[-1]+" → run python3 tools/build_fragen.py")

r = subprocess.run([sys.executable, str(ROOT/"tools/build_dialog_topics.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Topic dialogues out of date", (r.stdout+r.stderr).strip().splitlines()[-1]+" → run python3 tools/build_dialog_topics.py")
r = subprocess.run([sys.executable, str(ROOT/"tools/build_gespraeche.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Conversation cards out of date", (r.stdout+r.stderr).strip().splitlines()[-1]+" → run python3 tools/build_gespraeche.py")
r = subprocess.run([sys.executable, str(ROOT/"tools/build_phrasen.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Phrases per topic out of date", (r.stdout+r.stderr).strip().splitlines()[-1]+" → run python3 tools/build_phrasen.py")

r = subprocess.run([sys.executable, str(ROOT/"tools/build_originale.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Originaltexte out of date", ((r.stdout+r.stderr).strip().splitlines() or ["?"])[-1]+" → run python3 tools/build_originale.py")

r = subprocess.run([sys.executable, str(ROOT/"tools/build_vorleser.py"), "--check"], capture_output=True, text=True)
if r.returncode: bad("Vorleser texts out of date", (r.stdout+r.stderr).strip().splitlines()[-1]+" → run python3 tools/build_vorleser.py")

# 7c Punkte auf jeder Seite (seitenpunkte.js): punkte/ muss zu den Fragensammlungen passen, suche.js muss die Datei laden
r = subprocess.run(["node", str(ROOT/"tools/build_punkte.mjs"), "--check"], capture_output=True, text=True, cwd=str(ROOT))
if r.returncode: bad("Points on every page out of date", ((r.stdout+r.stderr).strip().splitlines() or ["?"])[-1]+" → run node tools/build_punkte.mjs")
if 'BASE+"seitenpunkte.js"' not in rd("suche.js"): bad("Points on every page", "suche.js no longer loads seitenpunkte.js, so the pages have no row with solved and open questions")

# 7d Name der Plattform (Kips Regel, 2.1.2027): außer auf der Seite Virtlantis heißt es überall „Virtlantis“, nie der Name der Plattform und nie ihr Kürzel
NAME = re.compile(r"(?i:second(?:\s|[_-]|&nbsp;|%20)*life)(?!://)|\bSLurls?\b|\bSL\b(?!\s*[=+,}])")
for f in subprocess.run(["git", "ls-files", "-z"], capture_output=True, text=True, cwd=str(ROOT)).stdout.split("\0"):
    if not f.endswith((".html", ".js", ".json", ".txt", ".md", ".xml")) or f in ("gateway/sl-ziele.txt", "gateway/virtualworld.js", "gateway/reiseziele.txt", "gateway/reiseziele.js") or not (ROOT/f).exists(): continue
    for n, z in enumerate(rd(f).split("\n"), 1):
        if f == "gateway/index.html": z = z.replace('in der virtuellen Welt Second Life, und Prim Man', "")
        m = NAME.search(z)
        y = re.search(r"Virtlantis[^.]{0,120}(?<!late )(?<!Ende )(?<!since )\b2006\b|Virtlantis(?! Lab)[^.\"]{0,60}Linden", z)
        if y and f != "tools/check_site.py" and "betreibt" not in y[0]: bad("Virtlantis", f"{f}:{n}: the community dates from late 2006 and is not the platform: …{y[0]}…")
        if m: bad("Platform name", f"{f}:{n}: write „Virtlantis“: …{z[max(0, m.start()-30):m.end()+30]}…")

# 8 Browser
def browser():
    from playwright.sync_api import sync_playwright
    class H(http.server.SimpleHTTPRequestHandler):
        def translate_path(s, p):
            p = unquote(p.split("?")[0].split("#")[0]); q = ROOT/p[len("/itenglish/"):] if p.startswith("/itenglish/") else ROOT/"_nichts_"
            return str(q/"index.html" if q.is_dir() else q)
        def log_message(s, *a): pass
        def handle_one_request(s):
            try: super().handle_one_request()
            except (BrokenPipeError, ConnectionResetError): s.close_connection = True
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    B = f"http://127.0.0.1:{srv.server_address[1]}/itenglish/"
    th = sorted(str(f.parent.relative_to(ROOT))+"/" for f in (ROOT/"thema").rglob("index.html"))
    direct = PARTS+th[:2]+th[100::250]+sorted(str(f.parent.relative_to(ROOT))+"/" for f in (ROOT/"uebungen").rglob("index.html")); routes = sorted(PG-{"pool", "show"})+["qs-buzz", "break-time", "trainerprompts"]
    with sync_playwright() as p:
        b = p.chromium.launch(); count = 0
        for w in (1280, 390):
            for start in direct+["ROUTEN"]:
                c = b.new_context(viewport={"width": w, "height": 850}, service_workers="block"); c.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
                pg = c.new_page(); at = [start]
                pg.on("pageerror", lambda e: bad("Script error", f"{at[0] or 'Startseite'}: {str(e)[:160]}"))
                pg.on("response", lambda r: bad("File missing", f"{at[0] or 'Startseite'}: {r.url.replace(B,'')}") if r.status >= 400 else None)
                def look():
                    wide = pg.evaluate("document.documentElement.scrollWidth-innerWidth")
                    if wide > 2: bad("Page too wide", f"{at[0] or 'Startseite'}: {wide} pixels at width {w}")
                if start != "ROUTEN": pg.goto(B+start); pg.wait_for_timeout(700); look(); count += 1
                else:
                    pg.goto(B+"gateway/"); pg.wait_for_timeout(700)
                    for r in routes:
                        at[0] = "gateway/#"+r; pg.evaluate("h=>{location.hash=h}", r); pg.wait_for_timeout(700); look(); count += 1
                        v = pg.evaluate("(()=>{const l=[...document.querySelectorAll('section.page')].filter(e=>!e.hidden);return l.length===1?l[0].innerText.trim().length:-1})()")
                        if v < 150: bad("Empty page", at[0])
                c.close()
        b.close()
    print(f"{count} page views checked in the browser (width 1280 and 390)")
if "--browser" in sys.argv: browser()

if BAD:
    print(f"\n{len(BAD)} problem(s) found:\n")
    for a, m in BAD: print(f"- **{a}**: {m}")
    sys.exit(1)
print("Everything is fine.")
