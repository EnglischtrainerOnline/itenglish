"""Vollbild prüfen (gateway/vollbild.css): öffnet Werkzeuge im Vollbild, hochkant 1431x2546 und quer 1920x1080, misst, wie viel gefüllt ist (l r t b in Prozent, over = Überlauf) und legt Bilder ab.
Aufruf: python3 tools/vollbild_pruefen.py <Name> [vquiz,exam,... oder -]; mit ANS=1 davor wird auch eine Antwort angeklickt. Bilder: /tmp/a/<Name>-sheet0.png"""
import sys,json,os
import http.server,threading,pathlib,sys
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p): q=ROOT/p.split("?")[0].split("#")[0][len("/itenglish/"):]; return str(q/"index.html" if q.is_dir() else q)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();B=f"http://127.0.0.1:{srv.server_address[1]}/itenglish/automat/#t-lf1-c3"
R=B.split("automat/")[0]
from concurrent.futures import ThreadPoolExecutor
G='gateway/#'
P={'vquiz':(G+'lexicon','#xVQuiz'),'gx':(G+'lexicon','#gx'),'lquiz':(G+'linking','#xLQuiz'),'pquiz':(G+'phrasal','#xPQuiz'),'rquiz':(G+'recherche','#xRQuiz'),'squiz':(G+'fehler','#xSQuiz'),'hquiz':(G+'computergeschichte','#xHQuiz'),'tense':(G+'tensetrainer','#xTense'),'test':(G+'einstufung','#xTest'),'exam':(G+'pruefung','#xExam'),'tipp':(G+'tipptrainer','#xTipp'),'satzbau':(G+'satzbau','#xSatzbau'),'dialoge':(G+'dialoge','#page-dialoge'),'lese':(G+'lesetrainer','#page-lesetrainer'),'vorl':(G+'vorleser','#page-vorleser'),'hoer':(G+'hoertrainer','#page-hoertrainer'),'jeop':(G+'jeopardy','#page-jeopardy'),'mind':(G+'mindmap','#page-mindmap'),'zeit':(G+'zeitentafel','#page-zeitentafel'),'vviz':(G+'vocabviz','#page-vocabviz'),'chill':(G+'chillzone','#page-chillzone'),'durch':(G+'durchsagen','#page-durchsagen'),'arbeit':(G+'arbeitsblatt','#page-arbeitsblatt'),'tests':(G+'tests','#page-tests'),'kino':(G+'edutainment','#page-edutainment'),'lernz':('lernziele/','body'),'cards':('tech-term-cards/','body'),'clip':('clipkurse/','body'),'hoops':('tech-term-hoops/','body')}
BT=lambda r,t:f"[...document.querySelectorAll('{r} button')].filter(b=>b.offsetParent).find(b=>/{t}/i.test(b.textContent)).click()"
ANS="()=>{const r=document.fullscreenElement||document;const b=[...r.querySelectorAll('button[class*=-opt],button.gx-o,button.tg-o,button.qg-o,.dl-ch button')].filter(e=>e.offsetParent&&!e.disabled);if(b.length)b[0].click();return b.length}"
V={'dialoge':(G+'dialoge',["document.querySelector('#page-dialoge .dl-t').click()",BT('#page-dialoge','Gespräch starten')]),
'lese':(G+'lesetrainer',[BT('#page-lesetrainer','slow compu')]),'vorl':(G+'vorleser',[BT('#page-vorleser','Apprenticeships')]),
'jeop':(G+'jeopardy',[BT('#page-jeopardy','zufällige'),BT('#page-jeopardy','Spiel starten')]),'tb':(G+'tests',[BT('#page-tests','Zufallstest')]),
'gx':(G+'lexicon',["[...document.querySelectorAll('#page-lexicon button,#page-lexicon a')].filter(b=>b.offsetParent).find(b=>/Lückentext/.test(b.textContent)).click()"]),
'mind':(G+'mindmap',[BT('#page-mindmap','Beispiel ansehen')]),'clip':('clipkurse/',["document.querySelector('main a[href*=clipkurse]:not([href*=studio])').click()","[...document.querySelectorAll('main button,main a')].find(b=>/Kurs starten/.test(b.textContent)).click()"]),
'ws':(G+'arbeitsblatt',[BT('#page-arbeitsblatt','zufällige Themen'),BT('#page-arbeitsblatt','LIVE-Arbeitsblatt')]),
'quiz':('quiz/#t-lf1-c3',[])}
for _k in V:P[_k]=(V[_k][0],'body')
for _q in 'bet vault swap tycoon backup root ladder cash sprint reboot'.split(): P['qs-'+_q]=(G+'qs-'+_q,'#qsApp')
sel=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='-' else list(P)
os.makedirs('/tmp/a',exist_ok=True);OUT=sys.argv[1];SZ=((1431,2546),(1920,1080),(1366,768)) if len(sys.argv)>3 else ((1431,2546),(1920,1080))
FULL="""r=>{const v=e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed';const q=document.querySelector(r);if(!q)return 'kein root';const b=[...q.querySelectorAll('button,a')].filter(e=>v(e)&&/vollbild/i.test(e.textContent+(e.getAttribute('aria-label')||'')+(e.title||''))&&!/beenden/i.test(e.textContent));if(!b.length)return 'kein Knopf: '+[...q.querySelectorAll('button')].filter(v).slice(0,12).map(e=>e.textContent.trim().slice(0,22)).join('|');b[0].click();return 'ok '+b[0].textContent.trim().slice(0,30)}"""
START="""()=>{const r=document.fullscreenElement||document;const b=[...r.querySelectorAll('button')].filter(e=>e.offsetParent&&!e.disabled&&/^\\W*(Quiz starten|Test starten|Spiel starten|Übung starten|Starten|Start|Show starten|Los geht|Los|Runde starten|Weitermachen|Training starten|Beispiel)/i.test(e.textContent.trim()));if(b.length){b[0].click();return b[0].textContent.trim().slice(0,30)}return ''}"""
COV="""()=>{const r=document.fullscreenElement||document.querySelector('[class*=-full],.full');if(!r)return null;let t=1e9,b=0,l=1e9,g=0;r.querySelectorAll('button,p,h1,h2,h3,canvas,svg,input,textarea,img,td,li').forEach(e=>{const c=e.getBoundingClientRect(),s=getComputedStyle(e);if(c.width<2||c.height<2||s.visibility=='hidden'||e.closest('[class*=fsexit],[class*=-fx]')||s.position=='fixed')return;t=Math.min(t,c.top);b=Math.max(b,c.bottom);l=Math.min(l,c.left);g=Math.max(g,c.right)});return {el:(r.id||'')+'.'+String(r.className).slice(0,30),l:Math.round(l/innerWidth*100),r:Math.round(g/innerWidth*100),t:Math.round(t/innerHeight*100),b:Math.round(b/innerHeight*100),over:r.scrollHeight-r.clientHeight,ow:r.scrollWidth-r.clientWidth}}"""
def one(k):
    u,root=P[k];o=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for w,h in SZ:
            try:
                pg=b.new_page(viewport={"width":w,"height":h});pg.on("pageerror",lambda e:o.append("ERR "+str(e)[:100]));pg.goto(R+u,wait_until="load");pg.wait_for_timeout(3500)
                
                for st in V.get(k,(0,[]))[1]: pg.evaluate('()=>{'+st+'}');pg.wait_for_timeout(1800)
                f=pg.evaluate(FULL,root)
                if not f.startswith('ok'):
                    s0=pg.evaluate(START);pg.wait_for_timeout(1500);f=s0+' > '+pg.evaluate(FULL,root)
                pg.wait_for_timeout(900);s=pg.evaluate(START) if k not in V or k=='gx' else '';pg.wait_for_timeout(1800)
                if os.environ.get('ANS'): s+=' ans'+str(pg.evaluate(ANS));pg.wait_for_timeout(1800)
                o.append(f"{k} {w}: {f} / {s} {json.dumps(pg.evaluate(COV))}");pg.screenshot(path=f"/tmp/a/{OUT}-{k}-{w}.png");pg.close()
            except Exception as e:o.append(f"{k} {w} EXC {str(e)[:120]}")
        b.close()
    return '\n'.join(o)
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(one,sel):print(r,flush=True)
from PIL import Image,ImageDraw
import os
ks=[k for k in sel if os.path.exists(f'/tmp/a/{OUT}-{k}-1431.png')]
for p in range(0,len(ks),10):
    c=ks[p:p+10];W=Image.new('RGB',(5*420,2*700),'red')
    for n,k in enumerate(c):
        x=n%5*420;y=n//5*700
        for w,(a,z),yy in((1431,(250,445),y),(1920,(412,232),y+452)):
            f=f'/tmp/a/{OUT}-{k}-{w}.png'
            if os.path.exists(f):W.paste(Image.open(f).convert('RGB').resize((a,z)),(x,yy))
        ImageDraw.Draw(W).text((x+260,y+10),k,fill='white',font_size=34)
    W.save(f'/tmp/a/{OUT}-sheet{p//10}.png')
