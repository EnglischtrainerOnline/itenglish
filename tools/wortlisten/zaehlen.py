"""Zählt, wie häufig die Wörter aus nomen/verben/adjektive/adverbien.txt sind, und schreibt haeufigkeit.tsv (Wortart, Wort, Treffer IT, Treffer Business, allgemein je Million).
Nur nötig, wenn neue Wörter dazukommen oder die Texte im Gateway stark wachsen. Dauer: etwa 3 Minuten. Danach: python3 tools/build_wortlisten.py
  pip install wordfreq spacy; Sprachmodell en_core_web_sm; Brown-Korpus (nltk_data, brown.zip) auspacken; Aufruf: python3 zaehlen.py <Ordner brown>
IT und Business = englische Texte dieses Gateways. Allgemein = wordfreq, auf Wortarten verteilt nach dem Brown-Korpus."""
import json,glob,re,collections,spacy,sys,pathlib
from wordfreq import top_n_list,word_frequency
GW=str(pathlib.Path(__file__).resolve().parents[2])+'/gateway/'
def qs(f):
    d=json.load(open(f,encoding='utf8'))
    for t in d['topics']:
        for q in t['q']:
            yield q['q']; yield from q['o']; 
            if q.get('e'): yield q['e']
def flat(f):
    d=json.load(open(f,encoding='utf8'))
    for q in d['q']:
        for x in q[1:7]:
            if isinstance(x,str): yield x
def lex(f):
    for v in json.load(open(f,encoding='utf8'))['d'].values(): yield v[0]
IT=[];BU=[]
for f in sorted(glob.glob(GW+'q-*.json')):
    n=f.split('q-')[-1][:-5]
    (BU if n.startswith('BM') or n in('LF1','LF-F1','LF-F2','LF-F3','ITSM8','ITSM10','ITSM11','ITSM12','ITSM13') else IT).extend(qs(f))
for f in glob.glob(GW+'lexplus-*.json'):
    n=f.split('lexplus-')[1][:-5]; (BU if n in('BM','LF1') else IT).extend(lex(f))
for f in('research-quiz.json','tutorial-quiz.json'): IT.extend(flat(GW+f))
for m in json.load(open(GW+'email-models.json',encoding='utf8')): BU.append(m['en'])
nlp=spacy.load('en_core_web_sm',disable=['parser','ner'])
out={}
for name,T in(('it',IT),('bu',BU)):
    T=[x for x in dict.fromkeys(T) if not re.search(r'[äöüßÄÖÜ]|\b(der|die|das|und|ist|eine|einen|ein|nicht|wird|mit|für|von|werden|im|zum|zur|sich|auf|bei|du|es|dem|den|wenn|nur|alle|eines|einer|wird|oder|sind|als|nach|wie)\b',x)]; C=collections.Counter(); n=0
    for d in nlp.pipe(T,batch_size=400,n_process=6):
        for t in d:
            if t.is_alpha: 
                n+=1
                if t.pos_ in('NOUN','PROPN','VERB','ADJ','ADV'):
                    C[(t.lemma_.lower(),{'PROPN':'NOUN'}.get(t.pos_,t.pos_))]+=1
    out[name]=(n,C); print(name,len(T),n,len(C),file=sys.stderr)
d=out
# Brown POS share by word form
B=collections.defaultdict(collections.Counter)
for f in glob.glob(sys.argv[1]+'/c???'):
    for tok in open(f).read().split():
        w,_,t=tok.rpartition('/'); w=w.lower(); t=t.split('-')[0].split('+')[0].replace('*','')
        p='N' if t in('nn','nns') else 'V' if t[:2]=='vb' else 'A' if t[:2]=='jj' else 'D' if t[:2] in('rb','ql') else 'X'
        B[w][p]+=1
# lemma map
import spacy.lookups
lem=nlp.get_pipe('lemmatizer')
T={'N':'noun','V':'verb','A':'adj','D':'adv'}
idx=lem.lookups
def lemma(w,p):
    t=idx.get_table('lemma_exc').get(T[p],{}).get(w)
    if t: return t[0]
    ind=idx.get_table('lemma_index').get(T[p],{})
    if w in ind: return w
    for a,b in idx.get_table('lemma_rules').get(T[p],[]):
        if w.endswith(a) and w[:-len(a)]+b in ind: return w[:-len(a)]+b
    return w
G={p:collections.Counter() for p in'NVAD'}
for w in top_n_list('en',30000):
    if not w.isalpha() or not w.isascii() or len(w)<2: continue
    c=B.get(w); 
    if not c: continue
    n=sum(c.values()); f=word_frequency(w,'en')
    for p in'NVAD':
        if c[p]: 
            l=w if p=='A' or p=='D' else lemma(w,p)
            G[p][l]+=f*c[p]/n
from wordfreq import word_frequency,zipf_frequency as Z
P={'N':'NOUN','V':'VERB','A':'ADJ','D':'ADV'}
VAR={'centre':'center','labour':'labor','theatre':'theater','defence':'defense','offence':'offense','colour':'color','neighbour':'neighbor','honour':'honor','rumour':'rumor','fibre':'fiber','instalment':'installment','fulfil':'fulfill','instal':'install','phishe':'phish','refactore':'refactor','overclocke':'overclock','enquire':'inquire','afterwards':'afterward'}
D=str(pathlib.Path(__file__).parent)+'/'
T={}
for p,n in {'N':'nomen','V':'verben','A':'adjektive','D':'adverbien'}.items():
    for e in open(D+n+'.txt',encoding='utf8'):
        w,_,de=e.strip().partition('=')
        if de: T[p,w.lower()]=(w,de)
REN={('datum','N'):'data',('good','N'):'goods',('saving','N'):'savings',('earning','N'):'earnings',('receivable','N'):'receivables',('logistic','N'):'logistics',('statistic','N'):'statistics'}
S=collections.defaultdict(lambda:[0,0,0.])
def norm(w,p):
    w=REN.get((w,p),w); w=VAR.get(w,w) if (p,w) not in T else w
    if (p,w) in T: return w
    if p=='N':
        for a,b in(('ies','y'),('es',''),('s','')):
            if w.endswith(a) and (p,w[:-len(a)]+b) in T: return w[:-len(a)]+b
    return None
for p in'NVAD':
    for w,f in G[p].items():
        n=norm(w,p)
        if n: S[p,n][2]+=f
    for i,k in enumerate(('it','bu')):
        for (w,q),c in d[k][1].items():
            if q==P[p]:
                n=norm(w,p)
                if n: S[p,n][i]+=c
with open(D+'haeufigkeit.tsv','w') as o:
    tot={k:{p:sum(c for (w,q),c in d[k][1].items() if q==P[p]) for p in P} for k in d}
    gt={p:sum(G[p].values()) for p in P}
    o.write('#\t'+json.dumps({'it':d['it'][0],'bu':d['bu'][0],'tot_it':tot['it'],'tot_bu':tot['bu'],'tot_g':gt})+'\n')
    for (p,w),v in sorted(S.items()): 
        g=v[2] or word_frequency(w,'en')*.3
        o.write(f'{p}\t{w}\t{v[0]}\t{v[1]}\t{g*1e6:.3f}\n')
miss=[k for k in T if k not in S]; print('no count',miss)
