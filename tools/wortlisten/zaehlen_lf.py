"""Zählt die Wörter je Lernfeld (Fragen q-LF*.json und Erklärungen lexplus-LF*.json) und schreibt haeufigkeit-lf.tsv (Wortart, Wort, Treffer je Lernfeld).
Nur nötig, wenn neue Wörter in nomen/verben/adjektive/adverbien.txt dazukommen oder die Lernfeld-Texte stark wachsen. Dauer: etwa 1 Minute. Danach: python3 tools/build_wortlisten.py
  pip install spacy; Sprachmodell en_core_web_sm.   --offen zeigt häufige Wörter, die noch keine Übersetzung haben."""
import json,re,collections,pathlib,sys,spacy
H=pathlib.Path(__file__).resolve().parent; G=H.parents[1]/"gateway"
LF=["LF1","LF2","LF3","LF4","LF5","LF6","LF7","LF8","LF9","LF10a","LF11a","LF12a","LF10b","LF11b","LF12b"]
LF+=sorted((f.name[2:-5] for f in G.glob("q-*.json") if f.name[2:-5] not in LF),key=lambda x:[int(y) if y.isdigit() else y for y in re.split(r"(\d+)",x)])   # Module: LF-F, ITSM, BM, ZQ (Spalten ab der 16.)
DE=re.compile(r"[äöüßÄÖÜ]|\b(der|die|das|und|ist|eine|einen|ein|nicht|wird|mit|für|von|werden|im|zum|zur|sich|auf|bei|du|es|dem|den|wenn|nur|alle|oder|sind|als|nach|wie)\b")
REN={("datum","N"):"data",("good","N"):"goods",("saving","N"):"savings",("earning","N"):"earnings",("receivable","N"):"receivables",("logistic","N"):"logistics",("statistic","N"):"statistics"}
VAR={"instal":"install","fulfil":"fulfill","phishe":"phish","refactore":"refactor","overclocke":"overclock","fibre":"fiber","colour":"color","centre":"center"}
PO={"NOUN":"N","PROPN":"N","VERB":"V","ADJ":"A","ADV":"D"}
T=set()
for p,n in {"N":"nomen","V":"verben","A":"adjektive","D":"adverbien"}.items():
    for l in open(H/(n+".txt"),encoding="utf-8"):
        if "=" in l: T.add((p,l.split("=")[0].strip().lower()))
AB={l.split("=")[0] for l in open(H/"abk.txt",encoding="utf-8") if "=" in l}   # Abkürzungen: genaue Schreibweise, auch Plural (APIs)
AL={a.lower() for a in AB}
def norm(w,p):
    w=REN.get((w,p),w); w=VAR.get(w,w)
    if (p,w) in T: return w
    if p=="N":
        for a,b in (("ies","y"),("es",""),("s","")):
            if w.endswith(a) and (p,w[:-len(a)]+b) in T: return w[:-len(a)]+b
def texts(k):
    for t in json.load(open(G/f"q-{k}.json",encoding="utf-8"))["topics"]:
        for q in t["q"]: yield q["q"]; yield from q["o"]; yield q.get("e") or ""
    f=G/f"lexplus-{k}.json"
    if f.exists():
        for v in json.load(open(f,encoding="utf-8"))["d"].values(): yield v[0]
nlp=spacy.load("en_core_web_sm",disable=["parser","ner"]); C={}; tot={}; O=collections.Counter(); OL=collections.defaultdict(collections.Counter)
for i,k in enumerate(LF):
    n=0
    for d in nlp.pipe([x for x in dict.fromkeys(texts(k)) if x and not DE.search(x)],batch_size=400,n_process=2):
        for t in d:
            if not t.is_alpha: continue
            n+=1; x=t.text[:-1] if t.text.endswith("s") and t.text[:-1] in AB else t.text
            if x in AB: C.setdefault(("K",x),[0]*len(LF))[i]+=1; continue
            p=PO.get(t.pos_)
            if not p: continue
            w=norm(t.lemma_.lower(),p)
            if w: C.setdefault((p,w),[0]*len(LF))[i]+=1
            else: O[p,t.lemma_.lower()]+=1; OL[p,t.lemma_.lower()][k]+=1
    tot[k]=n; print(k,n,file=sys.stderr)
if "--offen" in sys.argv:
    for (p,w),c in O.most_common(): 
        m=OL[p,w].most_common(1)[0]
        if m[1]>=(12 if m[0] in LF[:15] else 4) and len(w)>2: print(p,w,c,m[0],m[1])
with open(H/"haeufigkeit-lf.tsv","w",encoding="utf-8") as o:
    o.write("#\t"+json.dumps({"lf":LF,"n":tot})+"\n")
    for (p,w),v in sorted(C.items()): o.write(f"{p}\t{w}\t"+"\t".join(map(str,v))+"\n")
