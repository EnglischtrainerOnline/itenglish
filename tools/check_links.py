#!/usr/bin/env python3
"""Prüft alle Links zu anderen Websites (Google Docs/Drive, YouTube, Gimkit, Lernhilfen ...). Läuft wöchentlich auf GitHub.
Drive-Dateien: zuerst über das Vorschaubild (Drive selbst sperrt nach etwa 400 Anfragen), erst bei Misserfolg über die Drive-Seite.
Google: Leitet ein Dokument zur Anmeldung um, ist es nicht öffentlich. YouTube-Videos: über die oEmbed-Auskunft.
Gemeldet wird nur, was zweimal eindeutig fehlschlägt. Antworten wie 403 oder 429 heißen "nicht prüfbar", nicht "tot".
Aufruf: python3 tools/check_links.py [--list]   Ende mit 1, wenn tote oder nicht öffentliche Links gefunden wurden."""
import re, sys, json, time, pathlib, html, threading, collections, urllib.request, urllib.error, ssl, socket
from urllib.parse import urlparse, urljoin, quote, parse_qs
from concurrent.futures import ThreadPoolExecutor
ROOT = pathlib.Path(__file__).resolve().parent.parent
UA = "Mozilla/5.0 (compatible; IT-English-Gateway-LinkCheck; +https://englischtraineronline.github.io/itenglish/)"
SKIP = re.compile(r"englischtraineronline\.github\.io|claude\.ai|w3\.org|schemas\.|schema\.org|example\.|localhost|127\.0\.0\.1|duckduckgo\.com|duck\.ai|/search\?|results\?|/oembed|chatgpt\.com|gemini\.google|copilot\.microsoft|cdn\.jsdelivr|cdnjs|discord|secondlife|\.(?:woff2?|ttf)$"
    r"|/d/$|/d/e/$|=$|\}|\.local\b|\.example/|jspdf|phpied|drive\.google\.com/?$|/presentation/?$|/document/create|onedrive\.live\.com|klassenbuch\.gfn\.de")  # Zeile 2: Bruchstücke aus Skripten, Beispieladressen, Seiten nur mit Anmeldung
found = collections.OrderedDict()
def add(u, where):
    u = html.unescape(u).rstrip(".,;:)*").split("#")[0]
    if "${" in u or "%s" in u or "…" in u or "." not in urlparse(u).netloc or SKIP.search(u): return
    found.setdefault(u, []); 
    if where not in found[u]: found[u].append(where)
for t in json.loads((ROOT/"gateway/topics.json").read_text(encoding="utf-8")):
    for k, n in (("k","Begriffe"),("m","Lektion"),("q","Fragen"),("r","Lernplan"),("g","Gimkit")):
        if t.get(k): add(t[k], f"Themenpool {t['lf']}, {t['s']} {t['n']} {t['t']}: {n}")
for c in json.loads((ROOT/"gateway/zusammenfassungen.json").read_text(encoding="utf-8")):
    for t, i in c["d"]: add(f"https://docs.google.com/document/d/{i}/edit", f"Zusammenfassungen, Archiv: {t}")
for f in sorted(ROOT.rglob("*")):
    r = f.relative_to(ROOT)
    if f.suffix not in (".html",".json",".js",".txt") or r.parts[0] in (".git","thema","tools") or f.name in ("topics.json","three.min.js") or "LICENSE" in f.name: continue
    for u in re.findall(r"https?://[^\s\"'<>\\`|]+", f.read_text(encoding="utf-8", errors="ignore").replace("\\/","/")): add(u, str(r))
if "--list" in sys.argv: print(len(found)); print(collections.Counter(urlparse(u).netloc for u in found).most_common(25)); sys.exit()

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(s, *a, **k): return None
OPEN = urllib.request.build_opener(NoRedirect)
GAP = collections.defaultdict(lambda: .25, {"docs.google.com": .18, "drive.google.com": 1, "lh3.googleusercontent.com": .15}); NEXT, LOCK = collections.defaultdict(float), threading.Lock()
def fetch(u):
    h = urlparse(u).netloc
    with LOCK: w = max(0, NEXT[h]-time.time()); NEXT[h] = max(NEXT[h], time.time())+GAP[h]
    time.sleep(w)
    try:
        with OPEN.open(urllib.request.Request(u, headers={"User-Agent": UA, "Accept": "text/html,*/*", "Accept-Language": "en,de"}), timeout=25) as r: return r.status, "", r.read(3000) if "youtube" in h else b""
    except urllib.error.HTTPError as x: return x.code, x.headers.get("Location") or "", b""
def test(u):
    """'' = gut, 'dead'/'private' = Fehler, '?' = nicht prüfbar"""
    try:
        q = urlparse(u); y = None
        if q.netloc.endswith("youtube.com") and q.path == "/watch": y = parse_qs(q.query).get("v", [""])[0]
        elif q.netloc == "youtu.be": y = q.path[1:]
        if y:
            c, _, _ = fetch("https://www.youtube.com/oembed?format=json&url="+quote("https://www.youtube.com/watch?v="+y, safe=""))
            return "" if c in (200, 401) else "dead" if c in (400, 404) else "private" if c == 403 else "?"
        m = re.match(r"https://drive\.google\.com/file/d/([\w-]{20,})", u)
        if m and fetch(f"https://lh3.googleusercontent.com/d/{m.group(1)}=w100")[0] == 200: return ""   # Vorschaubild: gibt es nur bei öffentlichen Dateien und wird nicht gedrosselt
        v = u
        for _ in range(6):
            c, to, _ = fetch(v)
            if c in (404, 410): return "dead"
            if c not in (301, 302, 303, 307, 308): return "" if 200 <= c < 300 else "?"
            v = urljoin(v, to)
            if "accounts.google.com" in v: return "private" if "google.com" in q.netloc else ""
            if "/sorry/" in v: return "?"
            v = quote(v, safe=":/?&=%#+,;@!$'()*[]~-._")
        return "?"
    except (socket.gaierror, urllib.error.URLError) as x:
        return "dead" if isinstance(getattr(x, "reason", x), socket.gaierror) else "?"
    except Exception: return "?"
t0 = time.time(); L = list(found)
with ThreadPoolExecutor(16) as ex: R = dict(zip(L, ex.map(test, L)))
again = [u for u in L if R[u] in ("dead", "private")]
if again:
    time.sleep(20)
    with ThreadPoolExecutor(4) as ex:
        for u, r in zip(again, ex.map(test, again)): R[u] = r if r == R[u] else "?"
n = collections.Counter(R.values())
if L and n["?"] == len(L): print("No website could be reached. This looks like a network problem, not like dead links."); sys.exit(0)
print(f"{len(L)} links to other websites checked in {(time.time()-t0)/60:.0f} minutes: {n['']} fine, {n['dead']} dead, {n['private']} not public, {n['?']} could not be checked (the website blocks automatic requests or was too slow).")
hosts = collections.Counter(urlparse(u).netloc for u in L if R[u] == "?").most_common(6)
if hosts: print("Could not be checked, mostly: "+", ".join(f"{h} ({c})" for h, c in hosts)+".")
for k, title in (("private","Not public (students see a sign-in page or a private video)"),("dead","Dead")):
    l = [u for u in L if R[u] == k]
    if l:
        print(f"\n### {title}: {len(l)}\n")
        for u in l[:150]: print(f"- {u}\n  - in: {'; '.join(found[u][:3])}"+(f" and {len(found[u])-3} more" if len(found[u]) > 3 else ""))
        if len(l) > 150: print(f"- … and {len(l)-150} more")
sys.exit(1 if n["dead"]+n["private"] else 0)
