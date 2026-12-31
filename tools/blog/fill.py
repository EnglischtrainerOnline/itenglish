#!/usr/bin/env python3
"""Bibliothek füllen: baut Blogbeiträge zu zufällig gewählten Themenpool-Themen aus dem geprüften Lernmaterial des Gateways (keine KI).

  python3 tools/blog/fill.py <anzahl> [seed]     schreibt <anzahl> neue Dateien nach blog/posts/ (danach: python3 tools/blog_pages.py)

Material: gateway/dialogthemen/<LF>.json (Begriffe mit englischer und deutscher Erklärung, Quizfragen), gateway/lexplus-*.json (längere Erklärungen
in beiden Sprachen, Beispielsätze), gateway/lexsent-*.json (Beispielsätze).
JEDER BEITRAG NUR EINMAL (Wunsch von Kip, 31.12.2026): nur Themen ohne Beitrag (Feld "ref"), jeder neue Beitrag bekommt sein "ref"; Titel werden
gegen alle vorhandenen geprüft. Die Titelformen hier sind andere als die der selbst erstellten Beiträge (OWN in tools/blog_pages.py).
Aufbau wie tools/blog/RULES.md: html, html_de (gleiche Blöcke), vocab, key, quiz, talk, talk_de, links."""
import glob, html, json, pathlib, random, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT/"tools")); sys.dont_write_bytecode = True
import blog_pages
sys.path.insert(0, str(ROOT/"tools/blog")); import auto
load = lambda p: json.loads((ROOT/p).read_text(encoding="utf-8"))
e = lambda s: html.escape(str(s), quote=False)
en = lambda s: f'<span lang="en">{e(s)}</span>'
def dot(s): s = s.strip(); return s if s[-1:] in ".!?" else s+"."
def cap(s): return s[:1].upper()+s[1:]
ABBR = re.compile(r"(?:\b(?:bzw|ca|etc|usw|ggf|inkl|Nr|engl|vgl|evtl|sog|z|B|d|h|u|a|vs|approx|No|incl)\.)$")
def sents(s):
    out = []
    for x in re.split(r"(?<=[.!?])\s+", s.strip()):
        if out and ABBR.search(out[-1]): out[-1] += " "+x
        elif x: out.append(x)
    return out
WEAK = re.compile(r"^(It|They|This|These|Those|That|Its|Their|He|She|Both|Each|Some|One|Such|Examples|Example|For|People|Many|Most|Old|New|Good|Then|There|Here|Without|With|In|If|When|After|Before|But|And|So|You|Your|We|Our)\b|\b(it|them|they|one|this|these|those|its|their|you|your)\b")
STOP = set("because between during without should usually already another before through several different important example instead however whether together always almost often enough either within against around rather really simply mostly mainly normally typically possible especially therefore although something someone anything everything nothing itself themselves quickly easily clearly directly exactly".split())
BAD = re.compile(r'[()\[\]<>"“”„]|e\.g\.|i\.e\.')
NUM = {4: ("four", "vier"), 5: ("five", "fünf"), 6: ("six", "sechs"), 7: ("seven", "sieben"), 8: ("eight", "acht")}

TITLES = ["{T}: The Words Behind the Topic", "Talking About {T}: Terms and Examples", "{T}: Terms, Example Sentences and a Quiz", "Words at Work: {T}",
          "{T} in Simple English", "The Vocabulary of {T}", "{T}: Say It in English", "{T}: {N} Terms to Know"]
INTRO = [
 ("A new colleague asks: “What does {T} actually mean?” A good answer needs only a few clear words. In {LF}, {LN}, this topic comes up again and again.",
  "Eine neue Kollegin fragt: „Was bedeutet {T} eigentlich?“ Für eine gute Antwort reichen ein paar klare Wörter. In {LF}, {LN}, taucht dieses Thema immer wieder auf."),
 ("In a team meeting, somebody mentions {T}. Half of the room nods, the other half stays quiet. With the {n} terms below, nobody has to stay quiet. The topic belongs to {LF}, {LN}.",
  "In einer Teambesprechung erwähnt jemand {T}. Die eine Hälfte nickt, die andere bleibt still. Mit den {n} Begriffen unten muss niemand still bleiben. Das Thema gehört zu {LF}, {LN}."),
 ("Many texts in {LF}, {LN}, use the words of {T}. Whoever knows these {n} terms reads such texts faster and can ask better questions.",
  "Viele Texte in {LF}, {LN}, verwenden die Wörter aus {T}. Wer diese {n} Begriffe kennt, liest solche Texte schneller und kann bessere Fragen stellen."),
 ("A customer wants a short explanation, not a lecture. For {T}, a topic of {LF}, {LN}, a handful of precise terms does most of the work.",
  "Ein Kunde möchte eine kurze Erklärung, keinen Vortrag. Bei {T}, einem Thema aus {LF}, {LN}, leisten ein paar genaue Begriffe die meiste Arbeit."),
 ("Manuals and practice tests often use the vocabulary of {T}. It is a topic of {LF}, {LN}, and its key terms are easy to explain in simple English.",
  "Handbücher und Übungstests verwenden oft den Wortschatz von {T}. Es ist ein Thema aus {LF}, {LN}, und seine wichtigsten Begriffe lassen sich leicht in einfachem Englisch erklären."),
 ("It is the first week in a new company. People talk about {T} as if everybody knew the words. This topic of {LF}, {LN}, becomes much easier with {n} terms.",
  "Es ist die erste Woche in einer neuen Firma. Die Leute sprechen über {T}, als würden alle die Wörter kennen. Dieses Thema aus {LF}, {LN}, wird mit {n} Begriffen viel leichter."),
 ("Technical English is mostly vocabulary. {T}, a topic of {LF}, {LN}, shows this well: {n} terms carry almost everything people say about it.",
  "Technisches Englisch ist vor allem Wortschatz. {T}, ein Thema aus {LF}, {LN}, zeigt das gut: {n} Begriffe tragen fast alles, was man dazu sagt."),
 ("A trainee has to explain {T} in English to a colleague from another country. There is no time for long sentences. The {n} terms from {LF}, {LN}, are a good start.",
  "Ein Azubi soll einer Kollegin aus einem anderen Land {T} auf Englisch erklären. Für lange Sätze ist keine Zeit. Die {n} Begriffe aus {LF}, {LN}, sind ein guter Anfang."),
]
TEASER = ["{N} Begriffe zu „{T}“ aus {LF}, erklärt in einfachem Englisch und auf Deutsch, mit Beispielsätzen, Lückentext und Quiz.",
          "Kannst du „{T}“ auf Englisch erklären? Hier sind die wichtigsten Begriffe aus {LF}, echte Beispielsätze und ein kurzes Quiz.",
          "„{T}“ ({LF}) in wenigen Minuten: Begriffe mit Erklärung, Sätze zum Nachsprechen und Übungen mit Punkten."]
STARTERS = [("One advantage is that …", "Ein Vorteil ist, dass …"), ("It is used to …", "Man verwendet es, um …"),
            ("The main difference between … and … is that …", "Der Hauptunterschied zwischen … und … ist, dass …"), ("This is important because …", "Das ist wichtig, weil …"),
            ("A typical example is …", "Ein typisches Beispiel ist …"), ("Without it, a company could not …", "Ohne das könnte eine Firma nicht …"),
            ("In simple words, it means that …", "Einfach gesagt bedeutet es, dass …")]
TALK = [("Why does a company need people who understand “{T}”?", "Warum braucht eine Firma Menschen, die „{T}“ verstehen?"),
        ("Where could someone meet this topic in everyday life, outside of an IT job?", "Wo könnte jemand diesem Thema im Alltag begegnen, außerhalb eines IT-Berufs?"),
        ("Which of the key terms is the hardest to explain in simple words, and why?", "Welcher der Begriffe ist am schwersten in einfachen Worten zu erklären, und warum?"),
        ("What could go wrong in a company when nobody takes care of this topic?", "Was könnte in einer Firma schiefgehen, wenn sich niemand um dieses Thema kümmert?"),
        ("How could a beginner explain one of the key terms to a friend who knows nothing about IT?", "Wie könnte jemand ohne Vorwissen einen der Begriffe einer Freundin erklären, die nichts über IT weiß?"),
        ("What would a new team member need to learn first before working on this topic?", "Was müsste ein neues Teammitglied zuerst lernen, bevor es an diesem Thema arbeitet?"),
        ("Which part of this topic will probably change the most in the next ten years?", "Welcher Teil dieses Themas wird sich in den nächsten zehn Jahren wahrscheinlich am meisten verändern?"),
        ("Which two of the key terms are easy to mix up, and how can a learner keep them apart?", "Welche zwei der Begriffe verwechselt man leicht, und wie kann man sie auseinanderhalten?"),
        ("How could a class practice the terms of “{T}” in ten minutes without a computer?", "Wie könnte eine Klasse die Begriffe zu „{T}“ in zehn Minuten ohne Computer üben?"),
        ("Which of the example sentences could appear in a real email or support ticket, and who would write it?", "Welcher der Beispielsätze könnte in einer echten E-Mail oder einem Support-Ticket stehen, und wer würde ihn schreiben?")]

def lex():
    P, S = {}, {}
    for f in glob.glob(str(ROOT/"gateway/lexplus-*.json")): P.update(json.loads(open(f, encoding="utf-8").read())["d"])
    for f in glob.glob(str(ROOT/"gateway/lexsent-*.json")): S.update(json.loads(open(f, encoding="utf-8").read())["s"])
    return P, S

def keys(ws, P):
    """Schlüsselsätze: englischer Satz mit einer [Lücke], 4 bis 14 Wörter, dazu der deutsche Satz"""
    out, used = [], set()
    def add(s, gap, de):
        s = dot(" ".join(s.split())); i = s.lower().find(gap.lower())
        if i < 0 or BAD.search(s) or BAD.search(de) or gap.lower() in used or not 4 <= len(s.split()) <= 14 or len(s) > 150: return False
        if not re.fullmatch(r"\W?", s[i-1:i]) or not re.fullmatch(r"\W?", s[i+len(gap):i+len(gap)+1]): return False
        used.add(gap.lower()); out.append({"en": s[:i]+"["+s[i:i+len(gap)]+"]"+s[i+len(gap):], "de": dot(de)}); return True
    late = []
    for w in ws:
        t, d, dd = w[0], w[2], w[3]; p = P.get(t.lower()); ok = False
        if len(t.split()) > 3: continue
        if p and sents(p[0]) and sents(p[1]) and len(sents(p[1])[0].split()) >= 4: ok = add(sents(p[0])[0], t, sents(p[1])[0])
        if not ok:
            m = re.match(r"It is (?!short |used |also |when |where |not |often |usually )|They are ", d)
            if m: ok = add(f"The term {t} describes {d[m.end():]}", t, dd)
            elif d.startswith("It means "): ok = add(f"The term {t} means {d[9:]}", t, dd)
        if p and len(sents(p[0])) == len(sents(p[1])):
            for a, b in list(zip(sents(p[0]), sents(p[1])))[1:]:
                if WEAK.search(a): continue
                g = sorted([x for x in re.findall(r"\b[a-z]{6,}\b", a) if x.lower() not in STOP and not x.lower().endswith("ly")], key=len, reverse=True)
                if g: late.append((a, g[0], b))
    for a, g, b in late:
        if len(out) >= 4: break
        add(a, g, b)
    return out[:5]

def quiz(qs, ws, r):
    ok = [q for q in qs if "\n" not in q[0] and "___" not in q[0] and not re.search(r"relates to the topic", q[3] if len(q) > 3 else "") and not re.match(r"Which (question|sentence|statement) ", q[0]) and len(q[2]) >= 2]
    r.shuffle(ok); names = [w[0].lower() for w in ws]
    ok.sort(key=lambda q: -sum(1 for n in names if n in (q[0]+" "+q[1]).lower()))
    out = []
    for q in ok[:4]:
        wrong = sorted(q[2], key=lambda x: abs(len(x)-len(q[1])))[:2]; o = [q[1]]+wrong; r.shuffle(o)
        if len(set(o)) == 3: out.append({"q": q[0], "o": o, "a": o.index(q[1]), "e": dot(q[3]) if len(q) > 3 and q[3] else ""})
    return out

def entry(l, x, L, P, S, U, r):
    T, LF = x[2], l[0]; t = L["t"].get(f"{x[0]}-{x[1]}") or {"w": [], "q": []}
    ws = [L["w"][i] for i in t["w"] if len(L["w"][i]) >= 4 and L["w"][i][2] and L["w"][i][3]][:8]
    if len(ws) < 4: return None
    ks = keys(ws, P); qz = quiz(t["q"], ws, r)
    if len(ks) < 3 or len(qz) < 3: return None
    n = len(ws); f = lambda s, de=False: s.replace("{LF}", e(LF)).replace("{LN}", ('<span lang="de">„'+e(l[1])+'“</span>') if not de else "„"+e(l[1])+"“").replace("{n}", NUM[n][de]).replace("{T}", "<b>"+(en(T) if de else e(T))+"</b>", 1).replace("{T}", en(T) if de else e(T))
    a, b = r.choice(INTRO); H = "<p>"+f(a)+"</p>"; D = "<p>"+f(b, True)+"</p>"
    H += "<h2>Key terms</h2><ul>"+"".join(f'<li><b>{e(w[0])}</b> (<span lang="de">{e(w[1])}</span>): {e(dot(w[2]))}</li>' for w in ws)+"</ul>"
    D += "<h2>Wichtige Begriffe</h2><ul>"+"".join(f'<li><b>{en(w[0])}</b> ({e(w[1])}): {e(dot(w[3]))}</li>' for w in ws)+"</ul>"
    deep = [w for w in ws if w[0].lower() in P and len(sents(P[w[0].lower()][0])) >= 2]; r.shuffle(deep)
    if deep:
        H += "<h2>A closer look</h2>"; D += "<h2>Genauer hingeschaut</h2>"
        for w in deep[:2]: p = P[w[0].lower()]; H += "<p>"+e(p[0])+"</p>"; D += "<p>"+e(p[1])+"</p>"
    ex = []
    for w in ws:
        s = (P.get(w[0].lower()) or [0, 0, ""])[2] or S.get(w[0].lower()) or ""
        if s.count("{}") == 1: i = s.index("{}"); ex.append((w, e(s[:i])+"<b>"+e(cap(w[0]) if i == 0 else w[0])+"</b>"+e(s[i+2:])))
    r.shuffle(ex); ex = ex[:4]
    if len(ex) >= 2:
        H += "<h2>In real sentences</h2><ul>"+"".join(f"<li>{s}</li>" for _, s in ex)+"</ul>"
        D += "<h2>In echten Sätzen</h2><ul>"+"".join(f'<li><span lang="en">{s}</span> ({en(w[0])} = {e(w[1])})</li>' for w, s in ex)+"</ul>"
    st = r.sample(STARTERS, 3)
    H += "<h2>Sentence starters for talking about it</h2><ul>"+"".join(f"<li>{e(a)}</li>" for a, _ in st)+"</ul>"
    D += "<h2>Satzanfänge für das Gespräch</h2><ul>"+"".join(f"<li>{en(a)} ({e(b)})</li>" for a, b in st)+"</ul>"
    tk = r.sample(TALK, 3); words = len(re.sub(r"<[^>]+>", " ", H).split())
    url = (U.get(LF) or {}).get(x[0][0]+str(x[1]), "")
    links = ([{"t": "Thema im Themenpool: "+T, "u": url}] if url else [])+[{"t": LF+" im Überblick", "u": "thema/"+LF.lower()+"/"}, {"t": "Dialogtrainer", "u": "gateway/#dialoge"}, {"t": "Vokabeltrainer", "u": "gateway/#lexicon"}]
    return {"title": "", "date": auto.now().date().isoformat(), "status": "published", "category": "lernfeld", "lf": LF, "level": "A2–B1", "lang": "en",
            "teaser": r.choice(TEASER).replace("{N}", cap(NUM[n][1])).replace("{T}", T).replace("{LF}", LF)[:228], "minutes": max(1, round(words/130)),
            "tags": [LF]+[w[0] for w in ws if 2 <= len(w[0]) <= 30][:3], "html": H, "html_de": D, "vocab": [[w[0], w[1]] for w in ws], "key": ks, "quiz": qz,
            "talk": [a.replace("{T}", T) for a, _ in tk], "talk_de": [b.replace("{T}", T) for _, b in tk], "links": [k for k in links if blog_pages.good_link(k["u"])],
            "ref": f"t:{LF}|{x[0]}|{x[1]}"}

def main(count, seed):
    r = random.Random(seed); D = load("gateway/dialogthemen/index.json"); U = load("blog/gen/index.json")["u"]; P, S = lex()
    old = blog_pages.posts(); used = {d.get("ref") for _, d in old}; titles = {blog_pages.same(d.get("title") or "") for _, d in old}; names = {s for s, _ in old}
    lfs = {l[0] for l in D["l"]}; cache = {}
    pool = [(l, x) for l in D["l"] for x in l[3] if f"t:{l[0]}|{x[0]}|{x[1]}" not in used]; r.shuffle(pool)
    twice = {}
    for l in D["l"]:
        for x in l[3]: twice[blog_pages.same(x[2])] = twice.get(blog_pages.same(x[2]), 0)+1
    done = []
    for l, x in pool:
        if len(done) >= count: break
        L = cache.setdefault(l[0], load(f"gateway/dialogthemen/{l[0]}.json")); d = entry(l, x, L, P, S, U, r)
        if not d: continue
        T = x[2] if twice[blog_pages.same(x[2])] < 2 else f"{x[2]} ({l[0]})"; n = len(d["vocab"])
        for form in r.sample(TITLES, len(TITLES))+["{T} ("+l[0]+", "+x[0]+" "+str(x[1])+")"]:
            title = form.replace("{T}", T).replace("{N}", cap(NUM[n][0]))
            if 8 <= len(title) <= 90 and blog_pages.same(title) not in titles and not blog_pages.OWN.search(title): break
        else: continue
        name = re.sub(r"[^a-z0-9]+", "-", x[2].lower().replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss")).strip("-")
        while len(name) > 48: name = name.rsplit("-", 1)[0]
        name += "-terms"
        if name in names or name in blog_pages.RESERVED or (ROOT/"blog"/name).exists(): name += "-"+l[0].lower()
        if name in names or (ROOT/"blog"/name).exists(): name += "-"+x[0][0]+str(x[1])
        d["title"] = title; err = blog_pages.check(name, d, lfs)
        if err: print("skip", l[0], x[2], err[:2], file=sys.stderr); continue
        titles.add(blog_pages.same(title)); names.add(name); done.append((name, d))
    for name, d in done: (ROOT/"blog/posts"/(name+".json")).write_text(json.dumps(d, ensure_ascii=False, indent=1)+"\n", encoding="utf-8")
    print(len(done), "entries written;", len(pool), "free topics before")

if __name__ == "__main__": main(int(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else "fill")
