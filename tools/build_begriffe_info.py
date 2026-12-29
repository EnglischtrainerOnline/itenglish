"""Kurze Erklärungen für die Pausenkarte im Spiel Begriffsregen: tech-arcade/begriffe/info/<Lernfeld>.json
Zuerst die fertige Definition aus tech-arcade/w/, sonst die Bausteine des Begriffs (Definitionen aus w/ und tools/begriffe_glossar.txt).
Nach Änderungen an begriffe/, w/ oder am Glossar neu ausführen."""
import json,glob,re,collections,os,pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
R=str(ROOT/'tech-arcade')+'/'
def s1(w): 
    if w in('dns','dhcp','https','aws','ios','sms','gps','css','rss','sas','nas','dos','ids','ips','bios','analysis','basis','process','access','business','status','bus','wireless','series','news','os','tls','has','is','was','this','as','us','gas','plus','always','kubernetes','windows','access','address','class','express','press','cross','loss','less','process','progress','success','virus','focus','axis','lens','canvas','https','rds','vms','pos','dms','erps','cms','devops','sales','jenkins','redis','postgres','diagnosis','hypothesis','synthesis','crisis','emphasis','ellipsis','semis','goods','tos','qos','xss','sos','mios','lss','ts','js','ls','ps','is','ss','cs','ms','analytics','mathematics','physics','electronics','robotics','statistics','logistics','ethics','ergonomics','graphics','diagnostics','basics','metrics','kinetics','semantics','heuristics','macos','rios','nps','sans','saas','paas','iaas','lets','ohms'): return {'metrics':'metric','vms':'vm','basics':'basics'}.get(w,w)
    return w[:-3]+'y' if re.search('[^aeiou]ies$',w) and len(w)>4 else w[:-2] if re.search('(ss|x|ch|sh)es$',w) else w[:-1] if re.search('[^su]s$',w) and len(w)>3 else w
def norm(x): return ' '.join(s1(w) for w in re.sub(r"[’']s\b",'',re.sub(r'[()",:;!?“”„]','',x.lower())).replace('-',' ').replace('–',' ').replace('/',' ').split())
LEX=collections.defaultdict(dict)
for f in glob.glob(R+'w/*.json'):
    if 'index' in f: continue
    l=f.split('/')[-1][:-5]
    for r in json.load(open(f)): LEX[norm(r[0])].setdefault(l,r[3])
idx=json.load(open(R+'begriffe/index.json'))
T=[(b[0],i,j,s.split('=')[0]) for b in idx for i,t in enumerate(json.load(open(R+'begriffe/'+b[0]+'.json'))) for j,s in enumerate(t)]
G={}
for l in open(ROOT/'tools/begriffe_glossar.txt',encoding='utf-8'):
        a,b=l.rstrip('\n').split('|',1);k=norm(a)
        if k in G: continue
        G[k]=b.replace('\\\\','\\')
RANK={k:1 if i<60 or i>827 else 0 for i,k in enumerate(G)}
SKIP={'wi','hyper','raspberry','word','team','web','element','back','rest','ups','cd','story'}
WS=re.compile(r"[\s/–-]+")
def best(d,h): return d.get(h) or next((d[k] for k in sorted(d) if k not in('ZQ','BM')),None) or next(iter(d.values()))
def sg(w):
    a=s1(w.lower());return ''.join(w[i] if i<len(w) and w[i].lower()==c else c for i,c in enumerate(a)) if a!=w.lower() else w
# Eigene Definitionen für ganze Begriffe: tools/begriffe_def/<Lernfeld>.txt, je Zeile begriff|Definition. Sie gehen allem anderen vor.
DEF={}
for f in sorted((ROOT/'tools/begriffe_def').glob('*.txt')):
    DEF[f.stem]={a.strip().lower():b.strip() for a,b in (x.split('|',1) for x in f.read_text(encoding='utf-8').splitlines() if '|' in x)}
ANY={}
for d in DEF.values():
    for k,v in d.items(): ANY.setdefault(k,v)
def parts(l,t):
    q=DEF.get(l,{}).get(t.strip().lower()) or ANY.get(t.strip().lower())  # sonst die Definition desselben Begriffs aus einem anderen Lernfeld
    if q: return [('',q)]
    x=norm(t);home='ZQ' if l.startswith('ZQ') else 'BM' if l.startswith('BM') else l
    d=LEX.get(x)
    if d and not(home in('ZQ','BM') and x in G): return [('',best(d,home))]
    raw=[w for w in re.split(r'[\s/–-]+',re.sub(r'[()",:;!?“”„]','',t)) if w];n=[s1(re.sub(r"[’']s$",'',w.lower())) for w in raw];out=[];i=0
    while i<len(n):
        for L in range(min(5,len(n)-i),0,-1):
            k=' '.join(n[i:i+L]);D=None
            if L>1:
                e=LEX.get(k)
                if e: D=best(e,home)
            elif k in G and not(k in SKIP and raw[i].islower()) and k not in{'wi','hyper','raspberry'}: D=G[k]
            elif LEX.get(k,{}).get(home) and len(k)>3: D=LEX[k][home]
            if D: out.append((' '.join(raw[i:i+L-1]+[sg(raw[i+L-1])]),D,L,i));i+=L;break
        else:i+=1
    if len(out)>3: out=sorted(sorted(out,key=lambda o:(-o[2],RANK.get(norm(o[0]),0) if o[2]==1 else 0))[:3],key=lambda o:o[3])
    return [(a,b) for a,b,_,_ in out]
O=R+'begriffe/info/';os.makedirs(O,exist_ok=True);st=collections.Counter();tot=0;mx=0
for b in idx:
    l=b[0];D=[];pos={};out=[]
    for t in json.load(open(R+'begriffe/'+l+'.json')):
        row=[]
        for s in t:
            p=parts(l,s.split('=')[0]);st['full' if p and p[0][0]=='' else len(p)]+=1;mx=max(mx,sum(len(a)+len(d) for a,d in p));r=[]
            for q in p:
                if q not in pos: pos[q]=len(D);D.append(list(q))
                r.append(pos[q])
            row.append(r)
        out.append(row)
    n=json.dumps({'d':D,'t':out},ensure_ascii=False,separators=(',',':'));tot+=len(n.encode());open(O+l+'.json','w').write(n)
print(st,tot,mx)
for l,d in DEF.items():
    have={s.split('=')[0].strip().lower() for t in json.load(open(R+'begriffe/'+l+'.json')) for s in t};miss=[s.split('=')[0] for t in json.load(open(R+'begriffe/'+l+'.json')) for s in t if not parts(l,s.split('=')[0]) or parts(l,s.split('=')[0])[0][0]];print(l,len(d),'definitions; terms without one:',len(miss),miss[:12],'; not in the game:',[k for k in d if k not in have][:12])
