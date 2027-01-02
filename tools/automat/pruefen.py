"""Jackpot-Automat prüfen: spielt den Automaten im lokalen Browser (playwright, Chrome). Aufruf: python3 tools/automat/pruefen.py"""
import http.server, threading, pathlib, json, sys
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s, p): q = ROOT/p.split("?")[0].split("#")[0][len("/itenglish/"):]; return str(q/"index.html" if q.is_dir() else q)
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1",0),H); threading.Thread(target=srv.serve_forever,daemon=True).start(); B = f"http://127.0.0.1:{srv.server_address[1]}/itenglish/automat/"; ERR = []
def ok(c, t): print("ok  " if c else "FEHLER", t); c or ERR.append(t)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); cx = b.new_context(reduced_motion="reduce", viewport={"width":1366,"height":768}); pg = cx.new_page(); pg.on("pageerror", lambda e: ERR.append(str(e)))
    st = lambda: pg.evaluate("[GWAutomat.S.st,GWAutomat.P()]"); wait = lambda s: pg.wait_for_function(f"GWAutomat.S.st==='{s}'", timeout=15000)
    pg.goto(B+"#t-lf1-c3"); wait("ask")
    r = pg.evaluate("""()=>{const A=GWAutomat,P=A.P(),K=JSON.stringify(P),N=400000,o={n:N,pts:0,hit:0,mini:0,maxi:0,mega:0,extra:0,gap:0,bad:0};let g=0;
      const val=(r)=>{o.pts+=r.pts;if(r.pts)o.hit++;const m=r.mid;let c=1;while(c<5&&m[c]===m[0])c++;const ex=m.filter(x=>x===8).length;if(r.k==='jack'){o[['mini','maxi','mega'][r.jp]]++;o.gap=Math.max(o.gap,g);g=0;if(c!==5)o.bad++}else{g++;if(r.k==='line'&&c!==r.cnt||r.k===''&&(c>2||ex)||r.k==='extra'&&(ex!==3||c>2&&m[0]!==8))o.bad++}};
      for(let i=0;i<N;i++){P.m=P.m.map(x=>x+1);const r=A.roll(false);val(r);if(r.k==='extra'){o.extra++;for(let k=0;k<3;k++)val(A.roll(true))}}Object.assign(P,JSON.parse(K));return o}""")
    print("    Bonus je richtiger Antwort im Schnitt", round(r["pts"]/r["n"],1), "| Drehungen mit Bonus", round(r["hit"]/(r["n"]+3*r["extra"])*100,1), "% | Mini, Maxi, Mega je 1000 Fragen", [round(r[k]/r["n"]*1000,1) for k in ("mini","maxi","mega")])
    ok(r["bad"] == 0, "Bild der Walzen passt zum Ergebnis"); ok(r["gap"] < 25, "spätestens bei Drehung 25 ein Jackpot")
    # falsche Antwort: keine Punkte, keine Drehung, Frage kommt wieder
    q = pg.evaluate("GWAutomat.S.i.q.q"); pg.evaluate("document.querySelectorAll('.jk-o')[(GWAutomat.S.i.a+1)%4].click()"); s = st(); ok(s[0] == "next" and s[1]["p"] == 0 and not s[1]["o"], "falsch: 0 Punkte, keine Drehung"); ok(pg.evaluate("q=>GWAutomat.S.q.some(x=>x.q===q)", q), "falsch beantwortete Frage kommt wieder")
    pg.keyboard.press("Enter"); wait("ask")
    # richtige Antwort mit Taste, dann Seite neu laden: Drehung bleibt
    pg.keyboard.press(str(pg.evaluate("GWAutomat.S.i.a")+1)); s = st(); ok(s[0] == "spin" and s[1]["p"] == 10, "richtig: 10 Punkte und eine Drehung"); pg.keyboard.press("2"); ok(st()[1]["p"] == 10, "zweite Antwort auf dieselbe Frage zählt nicht")
    pg.wait_for_timeout(100); pg.reload(); wait("ask"); ok(st()[1]["o"] == 1 and pg.is_enabled("#jkBtn"), "offene Drehung nach dem Neuladen noch da"); pg.click("#jkBtn"); pg.wait_for_timeout(300); pg.wait_for_function("GWAutomat.S.st==='ask'", timeout=20000); ok(st()[1]["o"] == 0 and st()[1]["s"] >= 1, "nachgeholt, Frage steht noch")
    # Thema bis zum Ende
    seen = set(); n = 0
    while n < 80:
        pg.wait_for_function("['ask','done'].includes(GWAutomat.S.st)", timeout=20000)
        if st()[0] == "done": break
        q = pg.evaluate("GWAutomat.S.i.q.id"); ok(q not in seen, "Frage doppelt") if q in seen else seen.add(q)
        pg.evaluate("document.querySelectorAll('.jk-o')[GWAutomat.S.i.a].click()"); pg.keyboard.press("Enter"); pg.wait_for_function("GWAutomat.S.st==='next'", timeout=30000); pg.keyboard.press("Enter"); n += 1
    pg.wait_for_timeout(100); s = st(); print("   ", n, "Fragen gespielt, Stand", s[1]); ok(s[0] == "done", "Alles gelöst wird gezeigt"); ok(s[1]["n"] == n+1 and s[1]["s"] >= s[1]["n"], "eine Drehung je richtiger Antwort")
    rg = pg.evaluate("JSON.parse(localStorage.gwRang2).t"); ok(rg.get("jk") == s[1]["p"], f"Rangliste zählt dieselben Punkte {rg}")
    p0 = s[1]["p"]; pg.click("[data-a=free]"); wait("ask"); pg.evaluate("document.querySelectorAll('.jk-o')[GWAutomat.S.i.a].click()"); s = st(); ok(s[0] == "next" and s[1]["p"] == p0, "Wiederholung ohne Punkte und ohne Drehung")
    pg.click("#jkTopic"); pg.select_option("#qgK","g"); pg.click("#qgGo"); pg.wait_for_function("GWAutomat.S.st==='ask'&&GWAutomat.S.T.p.k==='g'", timeout=20000); ok(True, "Themenwahl: Grammatik"); pg.click("#jkDice"); pg.wait_for_function("GWAutomat.S.any&&GWAutomat.S.st==='ask'", timeout=30000); ok(True, "Zufall aus allen Themen")
    # passt jede Frage auf den Bildschirm?
    for w, h in ((1366,768),(390,844),(320,640),(768,1024)):
        pg.set_viewport_size({"width":w,"height":h}); pg.goto("about:blank"); pg.goto(B+"#t-lf9-all"); wait("ask"); bad = pg.evaluate("()=>{const A=GWAutomat;let s=0,n=0,m=99;return fetch('gateway/q-LF9.json').then(r=>r.json()).then(Q=>{const F=document.getElementById('jkFrage');Q.topics.flatMap(t=>t.q).slice(0,400).forEach(q=>{F.querySelector('.jk-q').textContent=q.q;F.querySelectorAll('.jk-o span').forEach((e,i)=>e.textContent=q.o[i]);dispatchEvent(new Event('resize'));n++;if(F.classList.contains('scroll'))s++;m=Math.min(m,parseFloat(getComputedStyle(F).fontSize))});return [s,n,m]})}")
        print(f"    {w}x{h}: {bad[0]} von {bad[1]} Fragen brauchen Scrollen, kleinste Schrift {bad[2]:.1f} px"); ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{w}: kein seitliches Scrollen")
    b.close()
if ERR: print("\n".join(ERR)); sys.exit(1)
