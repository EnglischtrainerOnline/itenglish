/* Fragen zu einer Lernziel-Karte. Adresse: lernziele/fragen/#lf1.1~0 = Stapel lf1.1, Karte 0.
   Seit 31.12.2026 als Quizspiel mit Punkten statt „Lösung zeigen“: das Spiel der Quiz-Seite (quiz/quiz.js, GWQuizGen.play), in Runden zu je N Fragen.
   Punkte: wie im Quiz (10 je richtige Antwort plus Serienbonus), gespeichert in qgProg1. Jede Frage gibt nur einmal Punkte und kommt danach nicht wieder (geloest.js); die Rundenknöpfe zeigen, wie viele Fragen gelöst sind.
   Sofa-Modus (31.12.2026, Knopf im Spiel): alle Fragen der Karte laufen von selbst, danach geht die Seite zur nächsten Karte (after) und der Sofa-Modus läuft dort weiter (sessionStorage frSofa).
   Themenkarten (Stapel .k .e .h): alle Fragen des Themas aus gateway/q-*.json. Andere Karten: lernziele/fragen/<bereich>.json, Grammatik: je Stapel, z. B. gr.t.json (gebaut von tools/build_fragen.py). */
(function(){
"use strict";
var B=document.getElementById("fr"),N=10,DATA=null,run=0;
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function cd(x){return esc(x).replace(/`([^`]+)`/g,"<code>$1</code>");}
function nl(x){return (window.GWCQ||String)(cd(x)).replace(/\n/g,"<br>");}
function get(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.json();});}
function item(q){return {q:nl(q[0]),o:q[1].map(cd),a:q[2],e:q[3]?cd(q[3]):"",h:1};}
function conv(x){return [x.q,x.o,x.a,x.e];}
/* Sofa-Modus: Karte nach dieser (nächste Karte im Stapel, dann der nächste Stapel, dann der nächste Bereich; nach der letzten wieder die erste) */
function after(D,g,d,i){
  if(i+1<d.cards.length)return d.id+"~"+(i+1);
  var ds=[];D.groups.forEach(function(x){x.d.forEach(function(y){if(y.cards&&y.cards.length)ds.push(y.id);});});
  var k=ds.indexOf(d.id);return k<0||ds.length<2?(d.cards.length>1?d.id+"~0":""):ds[(k+1)%ds.length]+"~0";
}
function fail(t){B.innerHTML="<p>"+t+'</p><p><a class="btn key" href="lernziele/">Zu den Lernzielen</a></p>';}
function show(){
  var m=/^#([a-z0-9-]+)\.([a-z0-9]+)~(\d+)$/.exec(location.hash),me=++run;
  if(!m){fail("Öffne eine Karte bei den Lernzielen und tippe auf „Fragen“.");return;}
  var id=m[1]+"."+m[2],i=+m[3],S=m[1]==="ko"?"":{k:"core",e:"extra",h:"history"}[m[2]],P={"":"core",e:"extra",h:"history"};
  (DATA?Promise.resolve(DATA):get("lernziele/lernziele.json")).then(function(D){
    DATA=D;var g=D.groups.find(function(g){return g.id===m[1];}),d=g&&g.d.find(function(d){return d.id===id;}),c=d&&d.cards[i];
    if(!c)throw 0;
    return Promise.all([g.c?get("gateway/q-"+g.c+".json"):{topics:[]},S?null:get("lernziele/fragen/"+(g.c?g.id:id)+".json")]).then(function(r){
      if(me!==run)return;
      var T={},qs,task="",t=typeof c==="string"?c:c[0],back="lernziele/#"+id.replace(".","-")+"~"+i;
      r[0].topics.forEach(function(x){T[x.s+x.n]=x.q;});
      if(S){qs=T[S+(i+1)].map(conv);
        var w=(d.cb&&d.cb[i]&&d.cb[i].terms||[]).slice(0,5);
        task='<p>Erklär das Thema laut auf Englisch, in drei bis fünf Sätzen: Was ist es, wofür braucht man es, und wo kommt es in deinem Beruf vor?</p>'+(w.length>2?'<p>Diese Wörter helfen dir: <span lang="en">'+esc(w.map(function(x){return x[0];}).join(", "))+"</span></p>":"");}
      else{var x=r[1][id][i];
        qs=x.p.map(function(p){var a=/^([eh]?)(\d+)\.(\d+)$/.exec(p);return conv(T[P[a[1]]+a[2]][+a[3]]);}).concat(x.n);
        task="<p>"+esc(x.t[0])+'</p><details><summary>Musterantwort zeigen</summary><p lang="en">'+esc(x.t[1])+"</p></details>";}
      var one=/^Ich /.test(t)?t:/^know /.test(t)?"I "+t+".":"I can "+t+".";
      var Q=window.GWQuizGen,R=Math.ceil(qs.length/N),list=qs.map(item),plain=(S?t:one).replace(/`/g,""),key="z-"+id+"~"+i+"-",cur=0;
      if(!Q)throw 1;
      B.innerHTML='<p class="goal" lang="en">'+(S?"<small>I know enough about</small>"+cd(t):cd(one))+'</p><p class="hint">'+esc((g.c||g.t)+" · "+d.t)+" · "+qs.length+" Fragen"+(R>1?" in "+R+" Runden":"")+'. Wähle eine Antwort und sammle Punkte: '+Q.PT+' je richtige Antwort, ab der '+Q.BFROM+'. richtigen in Folge '+Q.BONUS+' Punkte Serienbonus. Eigene Übungsfragen'+(g.c||m[1]==="pr"?', keine offiziellen IHK-Prüfungsfragen':'')+'.</p><p><a class="btn" href="'+back+'">Zurück zur Karte</a></p>'+(R>1?'<div class="qg-rounds" id="frR" role="group" aria-label="Runde wählen"></div>':'')+'<div id="frQ"></div><div class="task"><h2>Und jetzt du</h2>'+task+'</div><section><h2 class="sec">Wie sicher bist du?</h2><p>Geh zurück zur Karte und wähle „Noch nicht“, „Teilweise“ oder „'+(S?"Weiß ich":"Kann ich")+'“.</p><p><a class="btn key" href="'+back+'">Zur Karte und einschätzen</a></p></section>';
      var box=document.getElementById("frQ"),rd=document.getElementById("frR");
      function chips(){if(!rd)return;var h="";for(var r=0;r<R;r++){var to=Math.min(qs.length,r*N+N),dn=Q.solvedN(list.slice(r*N,to));h+='<button type="button" class="btn" data-r="'+r+'" aria-pressed="'+(r===cur)+'">Fragen '+(r*N+1)+"–"+to+(dn?' <small>✓ '+(dn===to-r*N?"gelöst":dn+" von "+(to-r*N))+"</small>":"")+"</button>";}rd.innerHTML=h;}
      function set(r){var from=r*N,part=list.slice(from,from+N),left=qs.length-from-part.length;
        return {title:plain,kick:(g.c||g.t)+" · "+d.t+(R>1?" · Fragen "+(from+1)+"–"+(from+part.length)+" von "+qs.length:""),en:!/^Ich /.test(t),qs:Q.make(part),all:part.length,left:part.length-Q.solvedN(part),id:key+r,fix:true,more:[],
          sofaList:function(){return Q.make(list);},sofaKick:(g.c||g.t)+" · "+d.t+" · alle "+qs.length+" Fragen",sofaNext:function(){var n=after(D,g,d,i);if(!n)return null;try{sessionStorage.setItem("frSofa","1");}catch(e){return null;}location.hash="#"+n;return false;},
          emb:{close:function(){location.href=back;},again:function(){return set(r);},done:chips,next:left>0?["Nächste "+Math.min(N,left)+" Fragen",function(){go(r+1,1);}]:null,back:["Zur Karte und einschätzen",back]}};}
      function go(r,f){cur=r;chips();Q.play(box,set(r));if(f){box.scrollIntoView({block:"start"});try{document.getElementById("qgTitle").focus({preventScroll:true});}catch(e){}}}
      if(rd)rd.onclick=function(e){var b=e.target.closest("[data-r]");if(b)go(+b.getAttribute("data-r"),1);};
      var r0=0;for(var rr=0;rr<R;rr++){if(Q.solvedN(list.slice(rr*N,rr*N+N))<list.slice(rr*N,rr*N+N).length){r0=rr;break;}}   /* mit der ersten Runde beginnen, in der noch Fragen offen sind */
      var auto=0;try{auto=sessionStorage.getItem("frSofa")==="1";sessionStorage.removeItem("frSofa");}catch(e){}
      go(r0);
      if(auto&&Q.sofa){Q.sofa(box,set(r0));setTimeout(function(){box.scrollIntoView({block:"start"});},0);}   /* Sofa-Modus lief auf der Karte davor: hier gleich weiter */
      document.title=(S?t:one).replace(/`/g,"")+" | Fragen zum Lernziel";
    });
  }).catch(function(e){if(me===run)fail(e?"Die Fragen konnten nicht geladen werden. Prüfe deine Verbindung und lade die Seite neu.":"Zu dieser Karte gibt es noch keine Fragen.");});
}
addEventListener("hashchange",function(){if(/~/.test(location.hash)){show();scrollTo(0,0);}});
show();
})();
