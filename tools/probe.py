import urllib.request,urllib.error,re,json,time,collections
UA="Mozilla/5.0 (compatible; IT-English-Gateway-LinkCheck; +https://englischtraineronline.github.io/itenglish/)"
def g(u,n=60000):
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA,"Accept":"text/html,*/*","Accept-Language":"en,de"}),timeout=25) as r:
            b=r.read(n).decode("utf-8","ignore"); t=re.search(r"<title[^>]*>(.*?)</title>",b,re.S|re.I); return r.status,r.geturl()[:110],(t.group(1).strip()[:100] if t else "")
    except urllib.error.HTTPError as e: return e.code,u,""
    except Exception as e: return "ERR",u,str(e)[:80]
for u in """https://liner.com/ https://getliner.com/ https://freetubeapp.io/ https://www.topcoder.com/ https://topcoder.com/ https://www.topcoder.com/challenges https://de.libreoffice.org/download/ https://de.libreoffice.org/ https://de.libreoffice.org/download/libreoffice-fresh/ https://www.libreoffice.org/download/download-libreoffice/ https://rufus.ie/en/ https://rufus.ie/ https://www.rufus.ie/ https://easypronunciation.com/ https://easypronunciation.com/en/ https://easypronunciation.com/en/english-phonetic-transcription-converter https://www.webpronews.com/ https://www.studysmarter.co.uk/ https://www.studysmarter.de/ https://www.studysmarter.us/ https://www.vaia.com/en-us/ https://www.englishlanguageapps.com/ https://englishlanguageapps.com/ https://www.computersciencenews.com/ https://computersciencenews.com/ https://www.information-management.com/ https://paperpile.com/ https://paperpile.com/grammar https://paperpile.com/grammar/ https://paperpile.com/g/ https://paperpile.com/tools/ https://www.macmillandictionary.com/ https://www.vmware.com/ https://www.vmware.com/security.html https://www.vmware.com/solutions/security https://www.bbc.co.uk/learningenglish/english/course/business-english https://www.bbc.co.uk/learningenglish/english/business-english https://www.bbc.co.uk/learningenglish/english/features/office-english https://www.bbc.co.uk/learningenglish/english/ https://www.bbc.co.uk/learningenglish/english/course/office-english https://www.bbc.co.uk/learningenglish/english/features/business-english https://play.ht/ https://apps.apple.com/us/app/say-it-english-pronunciation/id919978521
https://www.youtube.com/@steezyasfvck/videos https://www.youtube.com/@birocratic_/videos https://www.youtube.com/@InLoveWithAGhostMusic/videos https://www.youtube.com/@2CELLOSlive/videos https://www.youtube.com/@HAUSERmusic/videos https://www.youtube.com/@musopen-org/videos https://www.youtube.com/@InsightTimerApp/videos https://www.youtube.com/@BrainfmApp/videos""".split(): print(*g(u),"<=",u,flush=True); time.sleep(.3)
T=json.load(open("gateway/topics.json")); I=[]
for t in T:
    m=re.search(r"/d/([\w-]{20,})",t.get("r") or "")
    if m and m.group(1) not in I: I.append(m.group(1))
print(len(I),"drive files")
def run(name,f,ids,gap):
    c=collections.Counter(); first=None; t0=time.time()
    for i,x in enumerate(ids):
        s,u,t=g(f(x),20000); k=(s,"signin" if "accounts.google" in str(u) else "sorry" if "/sorry" in str(u) else "") ; c[k]+=1
        if s!=200 and first is None: first=(i,s,u,t)
        time.sleep(gap)
    print(name,dict(c),"first problem:",first,round(time.time()-t0),"s",flush=True)
run("fake id lh3",lambda x:"https://lh3.googleusercontent.com/d/"+x,["1nRbiZcY7EYHdgXDdFAtGosx4gcHVvjzX"],0)
run("fake id view",lambda x:f"https://drive.google.com/file/d/{x}/view",["1nRbiZcY7EYHdgXDdFAtGosx4gcHVvjzX"],0)
run("lh3",lambda x:"https://lh3.googleusercontent.com/d/"+x+"=w100",I[:500],.1)
run("view 0.2",lambda x:f"https://drive.google.com/file/d/{x}/view",I[:500],.15)
run("view 1.5",lambda x:f"https://drive.google.com/file/d/{x}/view",I[500:620],1.5)
run("oembed-free uc",lambda x:"https://drive.google.com/uc?export=view&id="+x,I[620:720],.3)
