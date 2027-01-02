"""Falsche Antworten ohne Wiederverwendung (Regel von Kip, 2.1.2027): Was in einem Thema irgendwo die richtige Antwort ist, steht dort nie als falsche Option.
  python3 tools/optionen.py                 zählt je Sammlung die Fragen, die noch dagegen verstoßen
  python3 tools/optionen.py LF5 tutorial    zeigt die betroffenen Fragen dieser Sammlungen (* = anderswo im Thema richtig)
Bewusst ausgenommen (Auswahl aus einer festen, kleinen Liste ist dort die Übung): Originaltexte Sicherheitsmeldungen, Befehlshilfen, OWASP.
Grammatik und Lückensätze: Wo der Unterschied die Übung ist (in/on/at, who/which, is/are), bleiben die echten Alternativen stehen; die Zahl dort ist darum nie 0.
Nach Änderungen an gateway/q-*.json: in gateway/qindex.json eine neue "version" eintragen, sonst zeigen Test-Generator und Prüfungstrainer alte Fragen.
Ebenfalls ausgenommen: Antworten aus einer festen Liste (feste_listen.py: OSI-Schichten, DNS-Einträge, ITIL-Dimensionen ...), dort bleiben die echten Alternativen. Außerdem, siehe fest(): Fragen, die ihre Auswahl selbst nennen, wahr/falsch, ja/nein und das Zählen von Zeilen kleiner SQL-Tabellen.
fern() sucht passende falsche Antworten aus anderen Themen; benutzt von build_recherche_begriffe.py, build_kali_fragen.py und build_originale.py."""
import json, glob, re, sys, collections, hashlib, pathlib
from feste_listen import liste
ROOT = pathlib.Path(__file__).resolve().parent.parent
STOP = set("a an the of to in on for and or is are it its that this with by from as at be can you your they their not no one who which what how does do into than more then when so such all only has have has will must may should used using use uses".split())
def worte(s): return {re.sub(r"(ing|ed|es|s)$", "", w) for w in re.findall(r"[a-z0-9]{3,}", s.lower()) if w not in STOP}
def form(s):
    """grobe Form einer Antwort, damit die Optionen sprachlich zur Frage passen"""
    w = s.split(); a = w[0].lower().strip("\"'`(")
    if a in ("it", "they", "you", "to", "because", "by", "when", "if", "how", "that", "whether"): return a
    if a in ("a", "an", "the", "one"): return "np"
    if re.fullmatch(r"[a-z]{3,}ing", a): return "ing"
    if len(w) <= 2: return "kurz"
    return "x"
def nah(a, b):
    """zu ähnlich: könnte ebenfalls stimmen"""
    x, y = worte(a), worte(b); n = len(x & y); return n >= 3 or n >= 2 and n >= .34*min(len(x), len(y)) or bool(n) and min(len(x), len(y)) <= 2
def fern(frage, richtig, pool, n=3, form_gleich=True):
    """pool: [(Frage, Antwort, Rang)] aus anderen Themen, kleiner Rang = verwandter. Fest gemischt, damit jeder Bau dasselbe ergibt."""
    f, L = form(richtig), []
    for q, a, r in pool:
        if a.lower() == richtig.lower() or form_gleich and form(a) != f or nah(a, richtig) or worte(a) & worte(frage) or len(worte(q) & worte(frage)) >= 2: continue
        L.append((r + abs(len(a)-len(richtig))//(8 if f != "kurz" else 20), hashlib.md5((frage+"|"+a).encode()).hexdigest(), a))
    out = []
    for _, _, a in sorted(L):
        if all(a.lower() != x.lower() and not nah(a, x) for x in out): out.append(a)
        if len(out) == n: break
    if out and max(map(len, out)) < len(richtig):       # meistens nicht die längste Antwort sein lassen
        for _, _, a in sorted(L):
            if len(richtig) <= len(a) <= len(richtig)*1.5+6 and all(a.lower() != x.lower() and not nah(a, x) for x in out): out[-1] = a; break
    return out
def bank():
    B = collections.OrderedDict()
    for f in sorted(glob.glob(str(ROOT/"gateway/q-*.json"))):
        for t in json.load(open(f, encoding="utf-8"))["topics"]:
            B[(pathlib.Path(f).stem[2:], t["s"]+str(t["n"]), t["t"])] = [(q["q"], q["o"][q["a"]], [o for i, o in enumerate(q["o"]) if i != q["a"]]) for q in t["q"]]
    for f in sorted(glob.glob(str(ROOT/"gateway/*-quiz.json"))):
        D = json.load(open(f, encoding="utf-8"))
        if "spot" in f or "t" not in D: continue
        for i, t in enumerate(D["t"]): B[(pathlib.Path(f).stem[:-5], str(i), t["t"])] = [(q[1], q[2], q[3:6]) for q in D["q"] if q[0] == i]
    for t in json.load(open(ROOT/"gateway/exam-pool.json", encoding="utf-8"))["sets"]:
        B[("pruefung", t["id"], t["name"])] = [(q["q"], q["o"][q["a"]], [o for i, o in enumerate(q["o"]) if i != q["a"]]) for q in t["q"]]
    for n, f in (("grammatik", "grammar-ws"), ("lueckensaetze", "grammar-gaps")):
        for u, L in json.load(open(ROOT/f"gateway/{f}.json", encoding="utf-8"))["u"].items():
            B[(n, u, "Unit "+u)] = [(str(x[0]), str(x[1]), [str(o) for o in x[2:5]]) for x in L]
    return B
def fest(q, r, w):
    """Auswahl ist durch die Frage festgelegt: beide Antworten stehen in der Frage, wahr/falsch, ja/nein, 0/1, ein Paar mit both/neither oder Zeilen zählen in einer SQL-Tabelle mit wenigen Zeilen"""
    d = lambda x: bool(re.search(r"(?<!\w)"+re.escape(x.lower())+r"(?!\w)", q.lower()))
    return lambda x: bool(liste(q, r, x)) or d(x) and d(r) or {x.lower(), r.lower()} in ({"true", "false"}, {"0 (low)", "1 (high)"}) or any(re.match(r"(both|neither)\b", o.lower()) for o in w) and re.fullmatch(r"\S+( \S+)?", x) is not None or {x.lower(), r.lower()} == {"yes", "no"} or bool(re.search(r"\bTables? \w+ ?(holds|\(|has)|Tables: ", q)) and x.isdigit() and r.isdigit() and max(int(x), int(r)) <= 12
def treffer(g):
    R = collections.defaultdict(set)
    for i, (q, r, w) in enumerate(g): R[r.lower()].add(i)
    for i, (q, r, w) in enumerate(g):
        z = fest(q, r, w); b = [x for x in w if R.get(x.lower(), set())-{i} and not z(x)]
        if b: yield i, q, r, w, b
if __name__ == "__main__":
    B = bank(); C = collections.Counter()
    for k, g in B.items(): C[k[0]] += sum(1 for _ in treffer(g))
    print({k: v for k, v in C.items() if v}, "zusammen", sum(C.values()))
    for s in sys.argv[1:]:
        for k, g in B.items():
            L = list(treffer(g)) if k[0] == s else []
            if L: print("##", k[1], k[2])
            for i, q, r, w, b in L: print(f"{q} | {r} | "+" | ".join(("*" if x in b else "")+x for x in w))
