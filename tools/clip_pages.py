#!/usr/bin/env python3
"""Clipkurse des Gateways (2.1.2027, Wunsch von Kip: Kurse wie auf roadmap.sh und ein Werkzeug, um sie selbst zu erstellen).
clipkurse/ (Übersicht), clipkurse/<name>/ (ein Kurs, Lektionen als #id), clipkurse/studio/ (Kurs-Studio des Trainers), clipkurse/alle.json.
Quelle ist eine Datei pro Kurs: clipkurse/kurse/<name>.json. Die fertigen Seiten nie von Hand ändern. Wird von tools/build_topics.py aufgerufen.
Format und Prüfung: clipkurse/format.js (läuft hier über node). Regeln für den Inhalt: clipkurse/studio/regeln.txt. Ablauf auf GitHub: tools/clip/clip_run.py.
Nicht verwechseln: kurse/ = die fertigen Kurse zu den Lernfeldern; Minikurse (gateway/#tutorials) = KI-Prompts.

Von Hand prüfen:  node clipkurse/format.js clipkurse/kurse/<name>.json"""
import hashlib, html, json, pathlib, re, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
e = lambda s: html.escape(str(s), quote=True)
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
RESERVED = {"studio", "kurse", "index", "alle"}

def courses(): return [(f.stem, json.loads(f.read_text(encoding="utf-8"))) for f in sorted((ROOT/"clipkurse/kurse").glob("*.json"))]
def report(files):
    """Prüfergebnis von clipkurse/format.js: {Datei: {err, warn, secs: je Kapitel die Sekunden der Lektionen}}"""
    if not files: return {}
    r = subprocess.run(["node", str(ROOT/"clipkurse/format.js"), "--json", *map(str, files)], capture_output=True, text=True)
    if r.returncode: sys.exit("Clipkurse: clipkurse/format.js failed (node is needed): "+r.stderr.strip()[-400:])
    return json.loads(r.stdout)
def problems(name, d, rep, lfs=None):
    E = list(rep["err"])
    if not SLUG.fullmatch(name) or len(name) > 70 or name in RESERVED: E.append("file name: lowercase letters, digits and hyphens only")
    if isinstance(d, dict) and d.get("lf") and lfs is not None: E += [f"lf: {x!r} is not a Lernfeld of the Themenpool" for x in str(d["lf"]).split(" + ") if x not in lfs]      # mixed course: "LF4 + LF9"
    return E
def pic(d): return next((s["show"] for k in d["chapters"] for l in k["lessons"] for s in l["scenes"] if re.match(r"\s*(flow|hub)\s*:", s["show"])), "title: "+d["title"])

def build(c):
    """c: SITE, toolpage, crumbs_ld, lfs (Lernfeld -> Titel), lfurl -> (Seiten, Dateien, veröffentlichte Kurse)"""
    SITE = c["SITE"]; HOME, CK = ("Startseite", SITE), ("Clipkurse", "clipkurse/")
    P = courses(); files = {s: ROOT/f"clipkurse/kurse/{s}.json" for s, _ in P}; rep = report(files.values()); bad = []
    for s, d in P: bad += [f"clipkurse/kurse/{s}.json: {x}" for x in problems(s, d, rep[str(files[s])], c["lfs"])]
    if bad: sys.exit("Clipkurse:\n  "+"\n  ".join(bad[:20]))
    live = sorted((x for x in P if x[1]["status"] == "published"), key=lambda x: (x[1]["date"], x[0]), reverse=True)
    cur = '<script>(function(){[].forEach.call(document.querySelectorAll(\'.gnav a.sl[href$="clipkurse/"],.gnav a.nl[href$="#erstellen"]\'),function(a){a.setAttribute("aria-current","page")})})()</script>\n<header class="page"'
    def shell(s, js, css="", robots=False):
        s = s.replace('<link rel="stylesheet" href="thema/thema.css">', '<link rel="stylesheet" href="thema/thema.css">\n<link rel="stylesheet" href="clipkurse/clip.css">'+css, 1).replace('<header class="page"', cur, 1)
        if robots: s = s.replace('<meta property="og:type"', '<meta name="robots" content="noindex,nofollow">\n<meta property="og:type"', 1)
        return s.replace('<script src="lesson-themes.js">', js+'<script src="lesson-themes.js">', 1)
    JS = '<script src="blog/bild.js"></script>\n<script src="clipkurse/format.js"></script>\n<script src="clipkurse/clip.js"></script>\n'
    pages = {}
    def facts(s, d):
        t = rep[str(files[s])]["secs"]; n = sum(map(len, t)); return n, max(1, round(sum(map(sum, t))/60))
    for s, d in live:
        u = f"clipkurse/{s}/"; t = rep[str(files[s])]["secs"]; n, m = facts(s, d)
        # Kopf des Kurses ohne die Inhalte der Lektionen: die holt clip.js erst, wenn eine Lektion geöffnet wird
        head = {k: d[k] for k in ("title", "title_de", "lf", "level", "learn", "needs", "about", "sources", "topics") if d.get(k)}
        head["pic"] = pic(d)
        head["chapters"] = [{"t": k["t"], "de": k["de"], **({"task": 1} if k.get("task") else {}), "lessons": [{"id": l["id"], "t": l["t"], "de": l["de"], "s": t[i][j], "q": len(l["quiz"])} for j, l in enumerate(k["lessons"])]} for i, k in enumerate(d["chapters"])]
        v = hashlib.sha1(files[s].read_bytes()).hexdigest()[:8]
        data = json.dumps({"id": s, "v": v, "c": head}, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
        b = f'<p class="ck-own" id="ckOwn" hidden><a class="btn key" href="clipkurse/studio/#{s}">Edit this course</a><a class="btn" href="clipkurse/studio/">Course Studio</a><small>Only you see this bar.</small></p>\n'
        b += '<div id="ck"><h2 class="sec">Kursinhalt</h2>'+"".join(f'<h3 lang="en">{e(k["t"])}</h3><ol lang="en">'+"".join(f'<li>{e(l["t"])}</li>' for l in k["lessons"])+'</ol>' for k in d["chapters"])+f'<noscript><p>Für die Clips brauchst du JavaScript.</p></noscript></div>\n<script type="application/json" id="ckData">{data}</script>\n'
        b += '<section><p class="hint">Lerninhalte: CC BY-NC 4.0, Englischtrainer Online. Fehler gefunden oder eine Idee für einen Kurs? Schreib an englischtraineronline@startmail.com.</p></section>'
        ld = {"@context": "https://schema.org", "@graph": [{"@type": "Course", "name": d["title"], "description": d["teaser"], "url": SITE+u, "inLanguage": ["en", "de"], "isAccessibleForFree": True, "license": "https://creativecommons.org/licenses/by-nc/4.0/", "provider": {"@type": "Organization", "name": "Englischtrainer Online", "url": "https://www.englischtraineronline.com"}, "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": f"PT{m}M"}}, c["crumbs_ld"]([HOME, CK, (d["title"], u)])]}
        pages[u+"index.html"] = shell(c["toolpage"](u, d["title"]+" | Clipkurs | IT English", d["teaser"], "gateway", "CLIPKURS"+(f" · {d['lf']}" if d.get("lf") else ""), d["title"], e(d["teaser"]), [HOME, CK], b, ld).replace('<h1 lang="de">', '<h1 lang="en">', 1), JS)
    def card(s, d):
        n, m = facts(s, d)
        return f'<li><a class="ck-c" href="clipkurse/{s}/" data-id="{s}" data-n="{n}"><div class="ck-thumb" data-show="{e(pic(d))}"></div><div><small>{e(d["lf"])+" · " if d.get("lf") else ""}{d["level"]} · {n} Lektionen · {m} Min.</small><b lang="en">{e(d["title"])}</b><small>{e(d["title_de"])}</small><small class="ck-st" hidden></small></div></a></li>'
    b = '<p class="ck-own" id="ckOwn" hidden><a class="btn key" href="clipkurse/studio/#zufall">🎲 Random course</a><a class="btn" href="clipkurse/studio/">+ New course</a><small>Course Studio. Only you see this bar.</small></p>\n'
    b += ('<ul class="ck-cs">'+"".join(card(*x) for x in live)+'</ul>\n') if live else '<p class="hint">Hier erscheinen bald die ersten Kurse.</p>\n'
    b += '<section><h2 class="sec">So lernst du hier</h2><ul class="ck-ul"><li>Jede Lektion ist ein Clip von etwa zwei Minuten: ein Bild, eine englische Stimme und deutsche Untertitel, die du ausblenden kannst.</li><li>Du bestimmst das Tempo: langsamer oder schneller, anhalten, einen Satz noch einmal hören, zurück oder ganz von vorn.</li><li>Nach dem Clip wiederholst du die Wörter und beantwortest ein paar Fragen. Jede richtige Antwort gibt 10 Punkte.</li><li>Am Ende eines Kapitels kann eine Praxisaufgabe warten.</li><li>Hast du alle Lektionen geschafft, bekommst du eine Teilnahmebestätigung zum Herunterladen.</li></ul></section>\n<section><h2 class="sec">Ausführlicher lernen</h2><p class="hint">Zu jedem Lernfeld gibt es auch einen ausführlichen Kurs mit Texten, Dialogen und Übungen.</p><div class="mat"><a class="btn" href="kurse/">Kurse zu den Lernfeldern</a><a class="btn" href="gateway/#heute">Mikrolernen</a></div></section>'
    desc = "Clipkurse für IT-Englisch: kurze Lektionen mit Bildern, englischer Stimme und deutschen Untertiteln, dazu Wörter, Fragen mit Punkten und eine Teilnahmebestätigung."
    pages["clipkurse/index.html"] = shell(c["toolpage"]("clipkurse/", "Clipkurse: IT und Englisch in kurzen Clips | IT English Learning Gateway", desc, "gateway", "CLIPKURSE", "Clipkurse", "Ein IT-Thema in kurzen Clips verstehen und dabei Englisch lernen", [HOME], b, {"@context": "https://schema.org", **c["crumbs_ld"]([HOME, CK])}), JS)
    s = c["toolpage"]("clipkurse/studio/", "Course Studio | IT English Learning Gateway", "Werkzeug des Trainers für Clipkurse.", "gateway", "CLIPKURSE · Studio", "Course Studio", "Create your own courses: outline, clips, questions, preview, publish", [HOME, CK], '<div id="cs" lang="en"><p class="hint">Loading …</p></div><noscript><p>This page needs JavaScript.</p></noscript>', {"@context": "https://schema.org", **c["crumbs_ld"]([HOME, CK, ("Studio", "clipkurse/studio/")])})
    pages["clipkurse/studio/index.html"] = shell(s, JS+'<script src="clipkurse/studio/zufall.js"></script>\n<script src="clipkurse/studio/studio.js"></script>\n', '\n<link rel="stylesheet" href="clipkurse/studio/studio.css">', True)
    alle = [dict(slug=s, n=facts(s, d)[0], **{k: d.get(k, "") for k in ("title", "title_de", "date", "status", "lf", "level")}) for s, d in sorted(P, key=lambda x: (x[1]["date"], x[0]), reverse=True)]
    return pages, {"clipkurse/alle.json": json.dumps(alle, ensure_ascii=False, indent=0)+"\n"}, live
