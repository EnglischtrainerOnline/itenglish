#!/usr/bin/env python3
"""Automatische Blogbeiträge: dreimal täglich (10:15, 12:30, 14:15 Uhr in Österreich) schreibt Claude als geplante Aufgabe einen Beitrag.
Ablauf und Regeln für Claude: tools/blog/AUTO.md. Diese Datei wählt das Thema und veröffentlicht den fertigen Beitrag.

  python3 tools/blog/auto.py pick [1015|1230|1415]      wählt Rubrik und Thema und gibt den Auftrag als JSON aus ({"done": true} = für diese Zeit gibt es heute schon einen)
  python3 tools/blog/auto.py publish <name> <auto> <ref>  prüft blog/posts/<name>.json, baut die Seiten, prüft die Website, schreibt nach GitHub

Abwechslung: vier Themenfamilien (Lernfeld, Recherche, Grammatik, Gateway) wechseln reihum, also jeden Tag drei verschiedene.
Innerhalb einer Familie kommt, was am längsten nicht dran war; kein Thema zweimal (Feld "ref" im Beitrag)."""
import datetime, json, pathlib, random, re, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT/"tools")); sys.dont_write_bytecode = True
import blog_pages
SLOTS = ("1015", "1230", "1415")
KINDS = ("lernfeld", "recherche", "grammatik", "gateway")
def now():
    try:
        import zoneinfo; return datetime.datetime.now(zoneinfo.ZoneInfo("Europe/Vienna"))
    except Exception: return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=1)))
load = lambda p: json.loads((ROOT/p).read_text(encoding="utf-8"))

def pick(slot=None):
    t = now(); day = t.date()
    if slot not in SLOTS: slot = min(SLOTS, key=lambda s: abs(int(s[:2])*60+int(s[2:])-t.hour*60-t.minute))
    auto = f"{day.isoformat()}/{slot}"
    P = [d for _, d in blog_pages.posts()]
    if any(d.get("auto") == auto for d in P): return {"done": True, "auto": auto}
    used = {d.get("ref") for d in P}
    kind = KINDS[(day.toordinal()*3+SLOTS.index(slot)) % 4]
    recent = [d["title"] for d in sorted(P, key=lambda d: d["date"], reverse=True)[:20]]
    b = {"auto": auto, "kind": kind, "level": "A2–B1", "lang": "en", "length": "medium", "extras": ["vocab", "quiz", "talk", "links"], "publish": True, "recent_titles": recent, "icons_available": blog_pages.icons()}
    if kind == "lernfeld":
        L = load("gateway/dialogthemen/index.json")["l"]
        n = {l[0]: sum(1 for d in P if d.get("lf") == l[0]) for l in L}
        free = [(l, [x for x in l[3] if f"t:{l[0]}|{x[0]}|{x[1]}" not in used and x[0] != "history"]) for l in L]
        free = [(l, x) for l, x in free if x]
        core = [f for f in free if f[0][2] in ("Lernfelder", "Basismodule") or f[0][2].startswith("3. Jahr")]      # LF-F1 bis LF12b: zwei von drei Lernfeld-Beiträgen
        if core and len(core) < len(free): free = core if random.random() < 2/3 else [f for f in free if f not in core]
        low = min(n[l[0]] for l, _ in free)
        l, xs = random.choice([f for f in free if n[f[0][0]] == low]); x = random.choice([y for y in xs if y[0] == "core"] or xs)
        gen = load("blog/gen/index.json")["u"]
        b.update(category="lernfeld", lf=l[0], topic=x[2], ref=f"t:{l[0]}|{x[0]}|{x[1]}", notes=f"Themenpool topic {x[2]!r} of {l[0]} ({l[1]}). Its page: {gen[l[0]][x[0][0]+str(x[1])]} (link it). Vetted terms and questions for this topic: gateway/dialogthemen/{l[0]}.json, key t[{x[0]+'-'+str(x[1])!r}]; use them for facts and vocabulary, but write a real article, not a list.")
    elif kind == "recherche":
        R = [r for r in load("gateway/dialogthemen/index.json")["r"] if f"r:{r[2]}" not in used] or load("gateway/dialogthemen/index.json")["r"]
        r = random.choice(R)
        b.update(category="recherche", lf="", topic=r[0], ref=f"r:{r[2]}", level="B1–B2", extras=b["extras"]+["sources"], notes=f"Research topic {r[0]!r} ({r[1]}) from the page gateway/#recherche. Web research with current facts, dates and 2 to 5 real sources is required. Background: gateway/dialogthemen/research.json, key t[{r[2]!r}]. Link gateway/#recherche.")
    elif kind == "grammatik":
        G = [g for g in load("blog/gen/index.json")["g"] if f"g:{g[0]}" not in used and g[0] <= 365]
        g = random.choice(G)
        b.update(category="grammatik", lf="", topic=g[1], ref=f"g:{g[0]}", level=g[2], notes=f"Grammar unit {g[0]}, {g[1]!r}, of the page gateway/#grammar. One point only, every example from IT working life, typical mistakes of German speakers. Example sentences of the unit: gateway/grammar-ws.json, key u[{str(g[0])!r}] (first element 0 or 1 = the second element is the correct sentence). Link gateway/#grammar and a fitting trainer.")
    else:
        W = [w for w in load("blog/gen/index.json")["w"] if f"w:{w[0]}" not in used] or load("blog/gen/index.json")["w"]
        w = random.choice(W)
        b.update(category="gateway", lf="", topic=w[1], ref=f"w:{w[0]}", lang="de", extras=["talk", "links"], notes=f"Gateway page {w[1]!r} at {w[3]} ({w[2]}). Open its code (search gateway/ and the page's folder for it) and describe only what it really does: what a student practices there, how to start, and one concrete 15-minute plan. German text with 'du', English examples where useful. Link the page itself first.")
    return b

def sh(*a, ok=False):
    r = subprocess.run(a, cwd=ROOT, capture_output=True, text=True)
    if r.returncode and not ok: sys.exit(f"{' '.join(a[:4])} failed:\n{(r.stdout+r.stderr).strip()[-2500:]}")
    return r

def publish(slug, auto, ref):
    f = ROOT/f"blog/posts/{slug}.json"
    if not blog_pages.SLUG.fullmatch(slug) or not f.exists(): sys.exit(f"blog/posts/{slug}.json not found")
    if not re.fullmatch(r"\d{4}-\d\d-\d\d/\d{4}", auto) or not re.fullmatch(r"[trgw]:.{1,70}", ref): sys.exit("auto and ref must be the values from the brief")
    d = json.loads(f.read_text(encoding="utf-8"))
    d.update(date=now().date().isoformat(), status="published", auto=auto, ref=ref); d.pop("updated", None)
    err = blog_pages.check(slug, d)
    if err: sys.exit("The entry has problems, repair them and publish again:\n"+"\n".join(err))
    text = json.dumps(d, ensure_ascii=False, indent=1)+"\n"
    other = [x[3:] for x in sh("git", "status", "--porcelain", "-uall").stdout.splitlines() if x[3:] != f"blog/posts/{slug}.json"]
    if other: sys.exit("Only the new entry may be changed. Undo these changes first: "+", ".join(other[:8]))
    for i in range(3):
        f.write_text(text, encoding="utf-8")
        if any(x.get("auto") == auto for s, x in blog_pages.posts() if s != slug): f.unlink(); sys.exit("Another run has already published an entry for this time. Nothing was published.")
        sh(sys.executable, "tools/build_topics.py"); sh(sys.executable, "tools/build_search.py")
        c = sh(sys.executable, "tools/check_site.py", ok=True)
        if c.returncode: sys.exit("Not published: the website check found a problem.\n"+c.stdout.strip()[-2500:])
        sh("git", "add", "-A"); msg = f"Blog: {d['title']}"
        sh("git", "commit", "-q", "-m", (msg if len(msg) <= 58 else msg[:55]+"...")+" (automatisch)", "-m", f"Automatic entry {auto}, {ref}")
        if sh("git", "push", "origin", "HEAD:main", ok=True).returncode == 0:
            print(f"Published: https://englischtraineronline.github.io/itenglish/blog/{slug}/ (online in one to two minutes)"); return
        # Jemand war schneller: neuesten Stand holen, Beitrag wieder einsetzen, neu bauen (kein Rebase, die Kopie ist flach)
        sh("git", "fetch", "--depth", "1", "origin", "main"); sh("git", "reset", "-q", "--hard", "FETCH_HEAD")
    sys.exit("Not published: pushing to GitHub failed three times.")

if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["pick"]: print(json.dumps(pick(a[1] if len(a) > 1 else None), ensure_ascii=False, indent=1))
    elif a[:1] == ["publish"] and len(a) == 4: publish(*a[1:])
    else: sys.exit(__doc__)
