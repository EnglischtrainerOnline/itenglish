/* Praxislabor (#praxislabor, Container #lbApp): Übungs-Kommandozeile und Ticket-Desk (28.12.2026). Erst handeln, dann auf Englisch erklären. Nichts davon läuft auf einem echten System.
   Daten: praxis.json.
   term: Einsatz mit os (win | linux), host, r Regeln [Muster, Ausgabe, {need, not, set}] (die erste passende gilt; Zustände schalten Ausgaben um), fs + cwd kleine Dateiablage (linux), w Beobachter [Befehle, Text im Befehl, Zustand],
         g Ziele [Text, Zustand], h Tipps je Ziel, q Frage [Frage, richtig, falsch, falsch, falsch], s Erklären [Aufgabe, Kriterien, Beispiel].
   desk: Ticket mit f Absender, t Betreff, m Text, p Priorität 0–3, pw Begründung, a Rückfrage [richtig, [falsch, warum], …], c Handlung [Frage, richtig, [falsch, warum], …], s Antwort schreiben [Aufgabe, Kriterien, Beispiel].
   Speicher: plProg1 {t:{id:1|2}, d:{id: Punkte}} (1 = gelöst, 2 = gelöst und erklärt). Texte der Lernenden werden nicht gespeichert.
   Achtung: Muster in r gelten für die ganze Zeile, Groß- und Kleinschreibung ist nur bei Windows egal. */
(function(){
"use strict";
var K=window.GWKit, esc=K.esc, root, D=null, tab="term", M=null, T=null, P=K.get("plProg1",{v:1,t:{},d:{}});
if(!P.t) P.t={}; if(!P.d) P.d={};
var PRI=["Niedrig","Mittel","Hoch","Kritisch"], PRT=["Wunsch, nichts ist kaputt","Störung, es gibt eine Alternative","Wichtig und eilig, wenige betroffen","Großer Schaden, jede Minute zählt"];
function save(){ K.put("plProg1",P); }
/* ---------- Übersicht ---------- */
function list(){
  M=T=null; var tb=function(v,t){ return '<button type="button" class="nk-b" data-a="tab" data-v="'+v+'" aria-pressed="'+(tab===v)+'">'+t+'</button>'; };
  var h='<div class="nk"><div class="nk-row" style="margin:0 0 16px" role="group" aria-label="Bereich">'+tb("term","Kommandozeile")+tb("desk","Ticket-Desk")+'</div>';
  if(tab==="term") h+='<p>Finde den Fehler mit echten Befehlen. Du kannst nichts kaputt machen: Der Computer ist nur nachgebaut. Am Ende erklärst du deine Lösung auf Englisch.</p>'+["win","linux"].map(function(os){ return '<h2>'+(os==="win"?"Windows":"Linux")+'</h2><div class="nk-g">'+D.term.filter(function(x){ return x.os===os; }).map(function(x){ return '<button type="button" class="nk-c" data-a="term" data-id="'+x.id+'"><span><span class="nk-t">'+x.lv+'</span> <span class="nk-t">'+x.lf+'</span></span><b lang="en">'+esc(x.t)+'</b><small>'+esc(x.d)+'</small>'+(P.t[x.id]?'<span class="nk-ok">'+(P.t[x.id]>1?"Gelöst und erklärt":"Gelöst")+'</span>':"")+'</button>'; }).join("")+'</div>'; }).join("");
  else h+='<p>Du arbeitest am Service Desk. Entscheide bei jedem Ticket: Wie dringend ist es? Was fragst du nach? Was tust du? Danach antwortest du auf Englisch.</p><div class="nk-g">'+D.desk.map(function(x){ return '<button type="button" class="nk-c" data-a="desk" data-id="'+x.id+'"><span><span class="nk-t">'+x.lv+'</span> <span class="nk-t">'+x.lf+'</span></span><b lang="en">'+esc(x.t)+'</b><small lang="en">'+esc(x.f)+'</small>'+(P.d[x.id]?'<span class="nk-ok">Bearbeitet: '+P.d[x.id]+' von 3 Punkten</span>':"")+'</button>'; }).join("")+'</div>';
  root.innerHTML=h+'<div data-gwp="pl"></div></div>';
}
/* ---------- Kommandozeile ---------- */
function openTerm(id){ var x=D.term.filter(function(y){ return y.id===id; })[0]; if(!x) return list(); tab="term"; T=null; M={x:x,on:{},log:[],hist:[],hi:0,tip:-1,cwd:x.cwd||"",a:null,o:K.shuffle([1,2,3,4])}; M.log.push([0,x.os==="win"?"Microsoft Windows (practice computer)":"Welcome to "+x.host.split("@")[1]+" (practice server)"]); paintTerm(); K.top(root); focus(); }
function prompt(){ return M.x.os==="win"?"C:\\Users\\"+M.x.host.toLowerCase().replace("pc-","")+">":M.x.host+":"+(M.cwd===M.x.cwd?"~":M.cwd.indexOf(M.x.cwd+"/")===0?"~"+M.cwd.slice(M.x.cwd.length):M.cwd)+"$ "; }
function done(){ return M.x.g.every(function(g){ return M.on[g[1]]; }); }
function abs(p){ if(!p||p==="~") return M.x.cwd; if(p.indexOf("~/")===0) p=M.x.cwd+p.slice(1); if(p.charAt(0)!=="/") p=M.cwd+"/"+p; var o=[]; p.split("/").forEach(function(s){ if(!s||s===".") return; if(s==="..") o.pop(); else o.push(s); }); return "/"+o.join("/"); }
function files(){ return M.x.fs||{}; }
function dir(p){ var o={}; Object.keys(files()).forEach(function(f){ if(f.indexOf(p==="/"?"/":p+"/")===0) o[f.slice(p==="/"?1:p.length+1).split("/")[0]]=1; }); return Object.keys(o).sort(); }
function linux(c){
  var a=(c.match(/"[^"]*"|'[^']*'|\S+/g)||[]).map(function(s){ return s.replace(/^["']|["']$/g,""); }); if(a[0]==="sudo") a.shift(); var n=a.shift(), op=a.filter(function(s){ return s.charAt(0)==="-"; }), ar=a.filter(function(s,i){ return s.charAt(0)!=="-"&&!(/^\d+$/.test(s)&&/^-n$/.test(a[i-1]||"")); });
  var rd=function(p){ var f=files()[abs(p)]; return f!=null?{t:f}:{e:n+": "+p+": "+(dir(abs(p)).length?"Is a directory":"No such file or directory")}; };
  if(n==="pwd") return M.cwd; if(n==="whoami") return "alex"; if(n==="hostname") return M.x.host.split("@")[1]; if(n==="echo") return a.join(" ");
  if(n==="cd"){ var p=abs(ar[0]); if(!dir(p).length) return "bash: cd: "+ar[0]+": "+(files()[p]!=null?"Not a directory":"No such file or directory"); M.cwd=p; return ""; }
  if(n==="ls"){ var q=abs(ar[0]||"."); if(files()[q]!=null) return ar[0]; var l=dir(q); return l.length?l.join("  "):"ls: cannot access '"+(ar[0]||".")+"': No such file or directory"; }
  if(n==="cat"||n==="less"||n==="more"||n==="tail"||n==="head"){ if(!ar[0]) return n+": Which file? Example: "+n+" "+(dir(M.cwd)[0]||"file.txt"); var r=rd(ar[0]); if(r.e) return r.e; var L=r.t.split("\n"), m=/-n?\s*(\d+)/.exec(c), k=m?+m[1]:10; return (n==="tail"?L.slice(-k):n==="head"?L.slice(0,k):L).join("\n"); }
  if(n==="grep"){ if(ar.length<2) return "Usage: grep WORD FILE"; var i=op.join("").indexOf("i")>-1, g=rd(ar[ar.length-1]); if(g.e) return g.e; var w=i?ar[0].toLowerCase():ar[0]; return g.t.split("\n").filter(function(s){ return (i?s.toLowerCase():s).indexOf(w)>-1; }).join("\n"); }
  if(n==="man"||n==="help") return help(); if(n==="ping") return "ping: this server has no access to other networks in this exercise"; if(n==="ip"||n==="ifconfig") return "eth0: inet 192.168.1.80/24";
  return null;
}
function help(){ return M.x.os==="win"?"Useful commands:\n  ipconfig            show the network settings\n  ipconfig /all       show more details\n  ipconfig /release   give the address back\n  ipconfig /renew     request a new address\n  ipconfig /flushdns  empty the DNS cache\n  ping ADDRESS        test a connection\n  tracert ADDRESS     show the way to a computer\n  nslookup NAME       ask the DNS server\n  netsh interface ip  change the network settings\n  cls                 clear the screen":"Useful commands:\n  pwd, ls, ls -l, cd FOLDER      look around\n  cat FILE, tail FILE            read a file\n  grep WORD FILE                 find lines with a word\n  chmod u+x FILE                 let the owner execute a file\n  sudo COMMAND                   run a command as administrator\n  systemctl status SERVICE       show the state of a service\n  systemctl start|stop SERVICE   start or stop a service (with sudo)\n  sudo ss -tlnp                  show open ports\n  curl -I localhost              ask the web server\n  df -h, du -sh FOLDER/*         show used space\n  mv FILE FOLDER                 move a file\n  clear                          clear the screen"; }
function run(c){
  c=c.replace(/[“”„]/g,'"').replace(/[‘’]/g,"'").replace(/\s+/g," ").trim(); M.log.push([1,prompt(),c]); if(!c) return; M.hist.push(c); M.hi=M.hist.length;
  var x=M.x, was=done(), low=x.os==="win"?c.toLowerCase():c, out=null, i, r;
  if(low==="cls"||low==="clear"){ M.log=[]; return; } if(low==="help"||low==="?") out=help();
  for(i=0;out===null&&i<x.r.length;i++){ r=x.r[i]; var f=r[2]||{}; if(!new RegExp("^(?:"+r[0]+")$").test(low)) continue; if(f.need&&!M.on[f.need]||f.not&&M.on[f.not]) continue; out=r[1]; if(f.set) M.on[f.set]=1; }
  if(out===null&&x.os==="win"){
    if(low==="hostname") out=x.host; else if(low==="whoami") out=x.host.toLowerCase()+"\\support"; else if(low==="dir") out="This computer has no files for this exercise.";
    else if(/^ping$|^tracert$/.test(low)) out="Which address? Example: "+low+" 192.168.1.1"; else if(/^(ping|tracert) \d+\.\d+\.\d+\.\d+/.test(low)) out="\nPinging "+low.split(" ").pop()+" with 32 bytes of data:\nRequest timed out.\nRequest timed out.\nRequest timed out.\nRequest timed out.";
    else if(/^(ping|tracert) /.test(low)) out="Ping request could not find host "+c.split(" ").pop()+". Please check the name and try again."; else if(/^nslookup/.test(low)) out="Server:  router.local\nAddress:  192.168.1.1"; else if(/^ipconfig /.test(low)) out="Error: unrecognized or incomplete command line. Try ipconfig /all, /release, /renew or /flushdns.";
    else if(/^netsh/.test(low)) out="The command is not complete or not correct. Examples:\n  netsh interface ip set dns \"Ethernet\" static ADDRESS\n  netsh interface ip set address \"Ethernet\" static ADDRESS MASK GATEWAY";
    else if(/^(ls|cat|pwd|sudo|ifconfig)\b/.test(low)) out="'"+c.split(" ")[0]+"' is a Linux command. This is a Windows computer. Type help.";
    else out="'"+c.split(" ")[0]+"' is not recognized as an internal or external command,\noperable program or batch file. Type help to see useful commands.";
  }
  if(out===null){ out=linux(c); if(out===null) out=/^(ipconfig|dir|cls)\b/.test(low)?low.split(" ")[0]+": this is a Windows command. This is a Linux server. Type help.":"bash: "+c.split(" ")[0]+": command not found. Type help to see useful commands."; }
  (x.w||[]).forEach(function(w){ if(new RegExp("^(sudo )?("+w[0]+")\\b").test(low)&&low.toLowerCase().indexOf(w[1])>-1&&!/No such file|Not a directory|cannot access/.test(out)) M.on[w[2]]=1; });
  if(low==="ls"&&x.id==="l1") M.on.dir=1;
  if((x.w||[]).some(function(w){ return w[2]==="log"; })&&M.on.err&&!M.on.log) M.on.log=1;
  if(out) M.log.push([0,out]);
  /* wer ein späteres Ziel erreicht, hat die früheren Schritte zum Suchen nicht mehr nötig */
  if(!was&&M.on[x.g[x.g.length-1][1]]) x.g.forEach(function(g){ M.on[g[1]]=1; });
  if(!was&&done()){ M.log.push([2,"Geschafft! Beantworte jetzt die Frage unter dem Fenster und erkläre deine Lösung."]); P.t[x.id]=Math.max(P.t[x.id]||0,1); save(); }
}
function logHtml(){ return M.log.map(function(l){ return l[0]===1?'<div><b>'+esc(l[1])+'</b>'+esc(l[2])+'</div>':'<div class="'+(l[0]===2?"lb-ok":"")+'">'+esc(l[1])+'</div>'; }).join(""); }
function goals(){ return '<ol class="lb-goals">'+M.x.g.map(function(g){ return '<li class="'+(M.on[g[1]]?"on":"")+'">'+esc(g[0])+(M.on[g[1]]?' <span class="nk-ok">erledigt</span>':"")+'</li>'; }).join("")+'</ol>'; }
function paintTerm(){
  var x=M.x, ok=done(); root.innerHTML='<div class="nk"><div class="nk-row b" style="margin:0 0 12px"><button type="button" class="nk-b" data-a="list">Alle Einsätze</button><span><span class="nk-t">'+(x.os==="win"?"Windows":"Linux")+'</span> <span class="nk-t">'+x.lv+'</span> <span class="nk-t">'+x.lf+'</span></span></div>'
  +'<div class="nk-p"><h2 lang="en">'+esc(x.t)+'</h2><p>'+esc(x.d)+'</p><div id="lbG">'+goals()+'</div><div class="nk-row"><button type="button" class="nk-b" data-a="tip">Tipp</button><button type="button" class="nk-b" data-a="cmd" data-v="help">Befehle anzeigen</button></div><p class="nk-fb" id="lbTip" role="status" hidden></p></div>'
  +'<div class="lb-term" lang="en"><div class="lb-log" id="lbLog" role="log" aria-live="polite" tabindex="0" aria-label="Ausgabe der Kommandozeile">'+logHtml()+'</div><form id="lbF"><label for="lbIn" id="lbPr">'+esc(prompt())+'</label><input id="lbIn" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Befehl eingeben"><button type="submit" aria-label="Befehl ausführen">Enter</button></form></div><div id="lbAfter">'+(ok?after():"")+'</div></div>'; scroll();
}
function after(){
  var q=M.x.q, a=M.a; return '<div class="nk-p" style="margin-top:18px"><fieldset class="nk-q"><legend lang="en">'+esc(q[0])+'</legend><div class="nk-os" lang="en">'+M.o.map(function(k,j){ return '<button type="button" class="nk-o'+(a==null?"":k===1?" ok":k===a?" no":"")+'" data-a="tq" data-k="'+k+'"'+(a==null?"":" disabled")+'><i>'+K.L[j]+'</i>'+esc(q[k])+'</button>'; }).join("")+'</div></fieldset></div>'+say(M.x.s,"Erklär es auf Englisch");
}
/* ---------- Erklären: schreiben oder sprechen, dann vergleichen ---------- */
function say(s,t){ return '<div class="nk-p"><h2>'+t+'</h2><p lang="en">'+esc(s[0])+'</p><label>Dein Text <small>Oder sprich laut und schreib nur Stichwörter.</small><textarea id="lbTx" rows="5" lang="en"></textarea></label><div class="nk-row" style="margin-top:10px"><button type="button" class="nk-b key" data-a="cmp">Mit Beispiel vergleichen</button></div><div id="lbCmp" hidden></div></div>'; }
function compare(s){
  var box=root.querySelector("#lbCmp"), tx=root.querySelector("#lbTx").value.trim(); box.hidden=false;
  box.innerHTML='<h3>Hast du an alles gedacht?</h3>'+s[1].map(function(p){ return '<label class="nk-ck"><input type="checkbox"><span lang="en">'+esc(p)+'</span></label>'; }).join("")+'<h3>Beispiel</h3><div class="nk-fb" lang="en" style="white-space:pre-line">'+esc(s[2])+'</div><p class="nk-mu" style="margin-top:10px">Dein Text darf anders sein. Wichtig ist, dass der Inhalt stimmt.</p><div class="nk-row">'+(tx?'<a class="nk-b" href="'+esc(K.check(s[0],tx))+'" target="_blank" rel="noopener">Mein Englisch bei Duck.ai prüfen</a>':"")+'<button type="button" class="nk-b key" data-a="next">Weiter</button></div>'+(tx?'<p class="nk-mu">Dein Text geht erst an Duck.ai, wenn du auf den Knopf klickst.</p>':"");
  if(M){ P.t[M.x.id]=2; save(); } box.scrollIntoView({block:"nearest"});
}
function scroll(){ var l=root.querySelector("#lbLog"); if(l) l.scrollTop=l.scrollHeight; }
function focus(){ var i=root.querySelector("#lbIn"); if(i&&window.matchMedia("(pointer:fine)").matches) i.focus({preventScroll:true}); }
function submit(c){ var was=done(); run(c); root.querySelector("#lbLog").innerHTML=logHtml(); root.querySelector("#lbPr").textContent=prompt(); root.querySelector("#lbG").innerHTML=goals(); if(!was&&done()) root.querySelector("#lbAfter").innerHTML=after(); scroll(); }
/* ---------- Ticket-Desk ---------- */
function openDesk(id){ var x=D.desk.filter(function(y){ return y.id===id; })[0]; if(!x) return list(); tab="desk"; M=null; T={x:x,p:null,a:null,c:null,oa:K.shuffle([0,1,2]),oc:K.shuffle([0,1,2])}; paintDesk(); K.top(root); }
function opts(l,o,val,key){ return '<div class="nk-os" lang="en">'+o.map(function(k,j){ var t=k===0?l[0]:l[k][0]; return '<button type="button" class="nk-o'+(val==null?"":k===0?" ok":k===val?" no":"")+'" data-a="'+key+'" data-k="'+k+'"'+(val==null?"":" disabled")+'><i>'+K.L[j]+'</i>'+esc(t)+'</button>'; }).join("")+'</div>'+(val==null?"":'<p class="nk-fb'+(val?" no":"")+'" role="status">'+(val?esc(l[val][1]):"Genau richtig.")+'</p>'); }
function paintDesk(){
  var x=T.x, h='<div class="nk"><div class="nk-row b" style="margin:0 0 12px"><button type="button" class="nk-b" data-a="list">Alle Tickets</button><span><span class="nk-t">'+x.lv+'</span> <span class="nk-t">'+x.lf+'</span></span></div><div class="nk-p hi" lang="en"><p class="nk-mu">From: '+esc(x.f)+'</p><h2>'+esc(x.t)+'</h2><p>'+esc(x.m)+'</p></div>'
  +'<div class="nk-p"><h2>1. Wie dringend ist das Ticket?</h2><div class="nk-os">'+PRI.map(function(p,i){ return '<button type="button" class="nk-o'+(T.p==null?"":i===x.p?" ok":i===T.p?" no":"")+'" data-a="pr" data-k="'+i+'"'+(T.p==null?"":" disabled")+'><span><b>'+p+'</b><br><small>'+PRT[i]+'</small></span></button>'; }).join("")+'</div>'+(T.p==null?"":'<p class="nk-fb'+(T.p===x.p?"":" no")+'" role="status"><b>'+PRI[x.p]+'.</b> '+esc(x.pw)+'</p>')+'</div>';
  if(T.p!=null) h+='<div class="nk-p"><h2>2. Welche Rückfrage hilft dir weiter?</h2>'+opts(x.a,T.oa,T.a,"ask")+'</div>';
  if(T.a!=null) h+='<div class="nk-p"><h2>3. Was tust du?</h2><p lang="en"><b>'+esc(x.c[0])+'</b></p>'+opts(x.c.slice(1),T.oc,T.c,"act")+'</div>';
  if(T.c!=null) h+=say(x.s,"4. Schreib die Antwort auf Englisch");
  root.innerHTML=h+'</div>';
}
function step(k,v){ T[k]=v; if(k==="c"){ P.d[T.x.id]=Math.max(P.d[T.x.id]||0,(T.p===T.x.p?1:0)+(T.a===0?1:0)+(T.c===0?1:0)); save(); } paintDesk(); var l=root.querySelectorAll(".nk-p"), e=l[l.length-1]; e.scrollIntoView({block:"nearest",behavior:"smooth"}); }
function next(){ var L=M?D.term:D.desk, x=(M||T).x, B=M?P.t:P.d, n=L.filter(function(y){ return y!==x&&!B[y.id]; })[0]||L[(L.indexOf(x)+1)%L.length]; if(M) openTerm(n.id); else openDesk(n.id); }
function click(e){
  if(e.target.closest("#lbLog")&&!String(window.getSelection())){ focus(); return; }
  var b=e.target.closest("[data-a]"); if(!b||!root.contains(b)) return; var a=b.dataset.a, k=+b.dataset.k;
  if(a==="tab"){ tab=b.dataset.v; list(); } else if(a==="list"){ list(); K.top(root); } else if(a==="term") openTerm(b.dataset.id); else if(a==="desk") openDesk(b.dataset.id);
  else if(a==="cmd"){ submit(b.dataset.v); focus(); }
  else if(a==="tip"){ var i=M.x.g.map(function(g){ return !!M.on[g[1]]; }).indexOf(false), t=root.querySelector("#lbTip"); t.hidden=false; t.textContent=i<0?"Du hast alle Ziele erreicht.":M.x.h[i]; }
  else if(a==="tq"){ M.a=k; var tx=root.querySelector("#lbTx").value; root.querySelector("#lbAfter").innerHTML=after(); root.querySelector("#lbTx").value=tx; }
  else if(a==="pr") step("p",k); else if(a==="ask") step("a",k); else if(a==="act") step("c",k); else if(a==="cmp") compare((M||T).x.s); else if(a==="next") next();
}
function route(){ var q=location.hash.split("?")[1]||""; if(!q) return false; if(q==="terminal"||q==="tickets"){ tab=q==="terminal"?"term":"desk"; list(); return true; } if(D.term.some(function(x){ return x.id===q; })){ openTerm(q); return true; } if(D.desk.some(function(x){ return x.id===q; })){ openDesk(q); return true; } return false; }
K.start("praxislabor",function(){
  root=document.getElementById("lbApp"); if(!root) return; root.innerHTML="<p>Das Praxislabor wird geladen …</p>";
  var s=document.createElement("style"); s.textContent="#lbApp .lb-term{border:1px solid var(--line);border-radius:12px;background:#0B0F12;color:#E6EDF2;font:500 14.5px/1.5 var(--mono,ui-monospace,monospace);overflow:hidden}#lbApp .lb-log{height:min(46vh,420px);overflow:auto;padding:14px 16px;white-space:pre-wrap;overflow-wrap:anywhere}#lbApp .lb-log div{margin:0 0 8px}#lbApp .lb-log b{font-weight:500;color:#5FE3A1}#lbApp .lb-ok{color:#FFD27A}#lbApp form{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 16px;border-top:1px solid #26323B}#lbApp form label{color:#5FE3A1;font-weight:500;white-space:nowrap}#lbApp form input{flex:1 1 200px;width:auto;min-width:0;margin:0;border:1px solid #33424D;background:#11171C;color:#E6EDF2;font:500 16px var(--mono,ui-monospace,monospace)}#lbApp form button{min-height:44px;padding:0 16px;border:1px solid #33424D;border-radius:10px;background:#1B252D;color:#E6EDF2;font:500 14.5px var(--body);cursor:pointer}#lbApp .lb-goals{margin:0 0 14px;padding-left:24px}#lbApp .lb-goals li{padding:2px 0}#lbApp .lb-goals .on{color:var(--muted)}@media (max-width:640px){#lbApp .lb-term{font-size:13px}}"; document.head.appendChild(s);
  K.json("praxis.json").then(function(d){ D=d; root.addEventListener("click",click);
    root.addEventListener("submit",function(e){ e.preventDefault(); var i=root.querySelector("#lbIn"), v=i.value; i.value=""; submit(v); });
    root.addEventListener("keydown",function(e){ if(e.target.id!=="lbIn"||!M) return; if(e.key==="ArrowUp"||e.key==="ArrowDown"){ e.preventDefault(); M.hi=Math.max(0,Math.min(M.hist.length,M.hi+(e.key==="ArrowUp"?-1:1))); e.target.value=M.hist[M.hi]||""; } });
    if(!route()) list(); }).catch(function(){ root.innerHTML="<p>Das Praxislabor konnte nicht geladen werden. Bitte lade die Seite neu.</p>"; });
},function(){ if(D&&!route()) list(); });
})();
