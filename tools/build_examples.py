#!/usr/bin/env python3
"""Beispielsätze für den Lesetrainer: gateway/ex/00.json bis ff.json, {Wort: [[Englisch, Deutsch, Tatoeba-Nachweis?], …]}, bester Satz zuerst.

Aufruf:  python3 tools/build_examples.py <deu.txt>        (pip install wordfreq)
deu.txt: Satzpaare von Tatoeba in der Fassung von https://www.manythings.org/anki/ (Englisch, Tab, Deutsch, Tab, Nachweis; CC BY 2.0 FR).

Quellen, der Reihe nach: 1 tools/examples_own.tsv (selbst geschrieben), 2 die zweisprachigen Erklärungen aus gateway/lexplus-*.json, 3 Tatoeba.
Niveau B1–B2: 9 bis 20 Wörter, bei weniger als 11 Wörtern mit einem Merkmal ab B1 (Nebensatz, Modalverb, Passiv, Perfekt, Infinitiv mit to, Vergleich …), außer dem Lernwort nur bekannte Wörter (wordfreq).
Der deutsche Satz soll eine Übersetzung aus dem Wörterbuch enthalten; für verschiedene Bedeutungen gibt es verschiedene Sätze. Der Lesetrainer nimmt den Satz zur gewählten Bedeutung.
Nach Änderungen an lexplus-*.json oder am Wörterbuch neu erzeugen."""
import collections, glob, json, os, re, sys
from wordfreq import zipf_frequency
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); G = os.path.join(R, "gateway"); OUT = os.path.join(G, "ex")
MAXS = 5
FEAT = re.compile(r"\b(because|although|though|while|whereas|if|when|whenever|which|who|whose|where|that|so|before|after|until|unless|since|whether|however|therefore|instead|even|can|could|should|must|might|may|would|will|have to|has to|had to|need to|needs to|than|without|by \w+ing|used to|not only|as soon as|in order|to [a-z]{3,}|(?:have|has|had) (?:\w+ )?\w+(?:ed|en|ne|un|lt|nt)|(?:is|are|was|were|be|been|being) (?:\w+ly )?\w+(?:ed|en|wn|ught|pt|lt|nt|ade|uilt))\b", re.I)
ANA = re.compile(r"^(it|this|these|those|they|them|its|their|that|such|he|she|both|one|here|there it|then|in it|with it|without it|also|otherwise|for this|because of this|the (?:first|second|other|result|two|code|opposite|former|latter)\b)", re.I)
BAD = re.compile(r"\b(sex\w*|naked|nude|rap(?:e|ed|ist)|suicide|drunk\w*|hitler|nazis?|terror\w*|hell|damn|idiots?|bastard|bitch\w*|shit\w*|fuck\w*|ass|asshole|whores?|prostitut\w*|abortion|gay|lesbian|trump|obama|bush|clinton|putin|biden|israel\w*|palestin\w*|ukrain\w*|russia\w*|esperanto|tatoeba|kiss\w*|virgin|breasts?|corpse|torture\w*|black (?:man|men|people|woman)|racis\w*|women are|men are|girls are|in bed|tits|satan|toki|pee|poop|piss\w*|crap|cock|pussy|islam\w*|muslims?|jews?|jewish)\b", re.I)
# schwere Themen: nur, wenn es zum Lernwort keinen anderen Satz gibt
SOFT = re.compile(r"\b(kill\w*|murder\w*|dead|death|die[sd]?|dying|drugs?|god|jesus|bible|church|christian\w*|wars?|guns?|sho[ot]t?|bombs?|stupid|fat|ugly|slaves?|beer|wine|whiskey|vodka|cigarettes?|smok\w+|divorc\w*|pregnan\w*|blood\w*|hang(?:ed)?|stab\w*|poison\w*|cancer|hate[sd]?|republicans?|democrats?|immigrants?|race|communis\w*|love you|rob\w*|prison|jail|executed|devil|vomit\w*|toilet)\b", re.I)
NAME = re.compile(r"\b(Tom|Tom's|Mary|Mary's|John|Maria|Jim|Sami|Layla|Bill|Bob|Jack|Alice|Ken|Mike|Yumi|Boston|Australia)\b")
TOK = re.compile(r"[A-Za-z][A-Za-z'-]*[A-Za-z]|[A-Za-z]")

def bucket(w):
    h = 0
    for c in w.encode("utf-16-le")[::2] if w.isascii() else [ord(c) for c in w]: h = (h * 31 + c) & 0xFFFFFFFF
    return "%02x" % ((h ^ (h >> 8) ^ (h >> 16)) & 255)
def norm(s):   # wie norm() in lesetrainer.js
    s = re.sub(r"[’`]", "'", s.lower()); s = re.sub(r"\s*\([^)]*\)\s*$", "", s)
    return re.sub(r"[^a-z0-9+#äöüß]+", " ", s).strip()
def fold(s): return s.lower().translate(str.maketrans("äöü", "aou"))
def stem(d):   # wie exStem() in lesetrainer.js
    d = re.sub(r"\([^)]*\)", " ", fold(d)).strip()
    d = re.sub(r"^(?:(?:sich|etw\.|jdn\.|jdm\.|der|die|das|ein|eine|zu|auf|an|in|von) )+", "", d)
    d = re.split(r"[ ,;/(]", d)[0]
    x = re.sub(r"(ieren|en|ern|eln|n|e|er|es)$", "", d)
    return x if len(x) > 2 else (d if len(d) > 2 else "")
def hit(st, de): return bool(st) and ((" " + st) in de if len(st) < 5 else st in de)
def split(s): return [x.strip() for x in re.split(r'(?<=[.!?])\s+(?=[A-ZÄÖÜ„"0-9])', s) if x.strip()]

WB = {}
for f in glob.glob(os.path.join(G, "wb", "??.json")): WB.update(json.load(open(f, encoding="utf8")))
def forms(w):
    a = {w}
    if "~" + w in WB: a.add(WB["~" + w])
    w = re.sub(r"'s$", "", w); a.add(w)
    if w.endswith("ies"): a.add(w[:-3] + "y")
    if w.endswith("ves"): a |= {w[:-3] + "f", w[:-3] + "fe"}
    if w.endswith("es"): a.add(w[:-2])
    if w.endswith("s") and not w.endswith("ss"): a.add(w[:-1])
    for e in ("ed", "ing", "er", "est"):
        if w.endswith(e) and len(w) - len(e) > 2:
            b = w[:-len(e)]; q = {b, b + "e"}
            if len(b) > 2 and b[-1] == b[-2]: q.add(b[:-1])
            if b.endswith("i"): q.add(b[:-1] + "y")
            if b.endswith("y") and e == "ing": q.add(b[:-1] + "ie")
            a |= {x for x in q if x in WB and any(k[0] in ("v" if e in ("ed", "ing") else "ad") for k in WB[x])}
    return {x for x in a if x in WB}
_f = {}
def lemmas(w):
    if w not in _f: _f[w] = forms(w)
    return _f[w]

LEXWORDS = set()
for l in json.load(open(os.path.join(G, "lexicon.json"), encoding="utf8"))["lfs"]:
    for c in l["cats"]:
        for t in c["t"]: LEXWORDS |= set(norm(t[0]).split())
_z = {}
def z(w):
    if w not in _z: _z[w] = zipf_frequency(w, "en")
    return _z[w]
def level(en, lo=9, hi=20):
    """Punkte (kleiner ist besser) oder None, wenn der Satz nicht zu B1–B2 passt; dazu das seltenste Wort."""
    t = TOK.findall(en); n = len(t)
    if not lo <= n <= hi or not (FEAT.search(en) or n > 10) or not re.search(r'[.!?]["”]?$', en): return None
    p = abs(n - 13) * .35
    if re.match(r"(examples?|for example|an example|other|another|with|use|you|secure|most|some|common|typical|if (?:it|they)|when (?:it|they)|to do)\b", en, re.I): p += 2   # hängt oft am Satz davor
    if re.search(r"\b(it|them|this|these|they|its|their)\b", en, re.I): p += 1.2      # Bezug vielleicht unklar
    return p

def main(src):
    S = []   # [en, de, Nachweis, Punkte, Tokens klein]
    seen = set()
    def add(en, de, q, p):
        k = en.lower()
        if k in seen: return
        seen.add(k); S.append([en, de, q, p, [x.lower() for x in TOK.findall(en)]])
    own = os.path.join(R, "tools", "examples_own.tsv")
    if os.path.exists(own):
        for l in open(own, encoding="utf8"):
            if l.strip() and not l.startswith("#"):
                en, de = l.rstrip("\n").split("\t"); add(en, de, "", .5)
    DEF = {}
    for f in sorted(glob.glob(os.path.join(G, "lexplus-*.json"))):
        for k, v in json.load(open(f, encoding="utf8"))["d"].items():
            a, b = split(v[0]), split(v[1])
            DEF.setdefault(norm(k), []).append((a, b, v))
            if len(a) != len(b): continue
            for i, (x, y) in enumerate(zip(a, b)):
                if ANA.search(x): continue
                p = level(x)
                if p is not None: add(x, y, "", p + (2.5 if i == 0 else 0))
    n0 = len(S)
    for l in open(src, encoding="utf8"):
        en, de, q = l.rstrip("\n").split("\t")[:3]
        if len(en) < 40 or len(en) > 130 or BAD.search(en) or len(de) > 1.7 * len(en) or not re.search(r"[.!?]$", de) or len(split(en)) > 1: continue
        p = level(en)
        if p is None: continue
        m = re.search(r"#(\d+) \((.*?)\) & #(\d+) \((.*)\)", q)
        if not m: continue
        rare = sorted(z(w) for w in {x.lower() for x in TOK.findall(en)})
        if len(rare) > 1 and rare[1] < 3.4: continue          # höchstens ein seltenes Wort: das Lernwort selbst
        add(en, de, "#%s %s, #%s %s" % m.groups(), p + 2 + (8 if SOFT.search(en) else 0) + (3 if NAME.search(en) else 0) + (1 if re.search(r"^(he|she)\b", en, re.I) else 0) - (1 if set(x.lower() for x in TOK.findall(en)) & {"company", "computer", "office", "work", "meeting", "customer", "project", "software", "internet", "colleagues", "phone", "team"} else 0))
    print("Sätze:", len(S), "davon Gateway", n0)
    IX = collections.defaultdict(list)
    for i, s in enumerate(S):
        for w in set(s[4]):
            for b in lemmas(w) or {w}: IX[b].append(i)
    FO = [" " + fold(s[1]) for s in S]
    res = {}
    def rare_ok(s, w):   # neben dem Lernwort keine weiteren schweren Wörter
        if s[3] == .5: return True   # selbst geschrieben
        me = {t for t in s[4] if w in lemmas(t) or t in w.split() or t == w}
        r = [t for t in set(s[4]) if t not in me and z(t) < 3.3 and t not in LEXWORDS]
        return len(r) == 0
    for w, g in WB.items():
        if w.startswith("~") or w not in IX: continue
        tr = [d for x in g for d in x[1]][:14]; st = [stem(d) for d in tr]
        cand = sorted((i for i in IX[w] if rare_ok(S[i], w)), key=lambda i: S[i][3] + (0 if w in S[i][4] else .4))
        out = []; used = set()
        for n, a in enumerate(st):
            for i in cand:
                if i not in used and hit(a, FO[i]): used.add(i); out.append((n, i)); break
            if len(out) >= MAXS: break
        if not out:                                          # keine Übersetzung wiedergefunden: Satz nur, wenn das Wort selbst darin steht
            for i in cand:
                if w in S[i][4] or any(w in lemmas(t) and t not in WB for t in S[i][4]): out.append((99, i)); break
        if out: res[w] = [S[i][:3] if S[i][2] else S[i][:2] for n, i in out]
    for w in IX:                                             # Wörter, die im Wörterbuch fehlen, aber in Sätzen stehen
        if w in WB or w in res or len(w) < 3: continue
        c = [i for i in IX[w] if rare_ok(S[i], w)]
        if c: i = min(c, key=lambda i: S[i][3]); res[w] = [S[i][:3] if S[i][2] else S[i][:2]]
    # Fachbegriffe (auch aus mehreren Wörtern)
    LEX = collections.defaultdict(list)
    for l in json.load(open(os.path.join(G, "lexicon.json"), encoding="utf8"))["lfs"]:
        for c in l["cats"]:
            for t in c["t"]:
                if t[1] not in LEX[norm(t[0])]: LEX[norm(t[0])].append(t[1])
    NS = [" " + norm(s[0]) + " " for s in S]; WI = collections.defaultdict(set)
    for i, s in enumerate(NS):
        if S[i][2]: continue
        for t in set(s.split()): WI[t].add(i)
    miss = []
    for k, ds in LEX.items():
        if not k: continue
        ts = k.split(); pat = re.compile(r" " + re.escape(k) + r"(?:e?s)? "); sets = [WI[t] for t in ts[:-1]] + [WI[ts[-1]] | WI[ts[-1] + "s"] | WI[ts[-1] + "es"]]
        c = [i for i in set.intersection(*sets) if pat.search(NS[i]) and rare_ok(S[i], k)]
        st = [stem(p) for d in ds for p in re.split(r"[;,/]", d)]; st = [x for x in st if x]
        c = sorted(c, key=lambda i: S[i][3] - (4 if any(hit(a, FO[i]) for a in st) else 0)); good = [i for i in c if any(hit(a, FO[i]) for a in st)]
        out = [S[i][:2] for i in (good or c)[:2]]
        if not good:                                         # Erklärung des Begriffs, kurze Sätze zu zweit
            for a, b, v in DEF.get(k, []):
                if len(a) != len(b): e = [v[0], v[1]]
                else:
                    n = 1
                    while n < len(a) and len(TOK.findall(" ".join(a[:n]))) < 9: n += 1
                    e = [" ".join(a[:n]), " ".join(b[:n])]
                out.insert(0, e); break
        if out:
            old = res.get(k, []); res[k] = out[:2] + [x for x in old if x not in out][:MAXS - 1]
        else: miss.append(k)
    for w in WB:                                             # britische Schreibung: Satz mit der amerikanischen
        if w in res or w.startswith("~"): continue
        for a, b in (("our", "or"), ("is", "iz"), ("ys", "yz"), ("tre", "ter"), ("ence", "ense"), ("ogue", "og"), ("ll", "l")):
            v = w.replace(a, b)
            if v != w and v in WB and v in res and {stem(d) for g in WB[w] for d in g[1]} & {stem(d) for g in WB[v] for d in g[1]} - {""}: res[w] = res[v]; break
    os.makedirs(OUT, exist_ok=True); B = collections.defaultdict(dict)
    for w in sorted(res): B[bucket(w.split(" ")[0])][w] = res[w]
    size = 0
    for i in range(256):
        p = os.path.join(OUT, "%02x.json" % i); s = json.dumps(B["%02x" % i], ensure_ascii=False, separators=(",", ":")); size += len(s.encode()); open(p, "w", encoding="utf8").write(s)
    open(os.path.join(OUT, "LIZENZ.txt"), "w", encoding="utf8").write("Beispielsätze für den Lesetrainer (00.json bis ff.json), erzeugt mit tools/build_examples.py\nSätze ohne Nachweis: IT English Learning Gateway, Lizenz wie die übrigen Lerninhalte.\nSätze mit Nachweis (Nummer und Name): Tatoeba, https://tatoeba.org, CC BY 2.0 FR, https://creativecommons.org/licenses/by/2.0/fr/\nSatzpaare in der Zusammenstellung von https://www.manythings.org/anki/. Die Sätze wurden ausgewählt, aber nicht verändert.\n")
    print("Wörter:", len(res), "Bytes:", size, "Fachbegriffe ohne Satz:", len(miss), miss[:20])
    top = [w for w in WB if not w.startswith("~") and re.fullmatch("[a-z]{2,}", w) and z(w) >= 3.2]
    gap = sorted((w for w in top if w not in res and not any(b in res for b in lemmas(w))), key=lambda w: -z(w)); print("häufige Wörter:", len(top), "ohne Satz:", len(gap)); open("/tmp/gap.txt", "w").write("\n".join("%s\t%.1f\t%s" % (w, z(w), WB[w][0][1][:3]) for w in gap))
if __name__ == "__main__":
    if len(sys.argv) != 2: sys.exit(__doc__)
    main(sys.argv[1])
