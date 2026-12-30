/* Fragen zu einer Lernziel-Karte. Adresse: lernziele/fragen/#lf1.1~0 = Stapel lf1.1, Karte 0.
   Themenkarten (Stapel .k .e .h): alle Fragen des Themas aus gateway/q-*.json. Andere Karten: lernziele/fragen/<bereich>.json, Grammatik: je Stapel, z. B. gr.t.json (gebaut von tools/build_fragen.py). */
(function(){
"use strict";
var B=document.getElementById("fr"),N=10,DATA=null,run=0;
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function cd(x){return esc(x).replace(/`([^`]+)`/g,"<code>$1</code>");}
function nl(x){return (window.GWCQ||String)(cd(x)).replace(/\n/g,"<br>");}
function get(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.json();});}
function item(q){return '<li><p class="q" lang="en">'+nl(q[0])+'</p><ul class="op" lang="en">'+q[1].map(function(o,i){return "<li><b>"+"ABCDEF"[i]+"</b> "+cd(o)+"</li>";}).join("")+'</ul><details><summary>Lösung zeigen</summary><p lang="en"><b>'+"ABCDEF"[q[2]]+"</b> "+cd(q[1][q[2]])+(q[3]?"<br><span>"+cd(q[3])+"</span>":"")+"</p></details></li>";}
function conv(x){return [x.q,x.o,x.a,x.e];}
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
      B.innerHTML='<p class="goal" lang="en">'+(S?"<small>I know enough about</small>"+cd(t):cd(one))+'</p><p class="hint">'+esc((g.c||g.t)+" · "+d.t)+" · "+qs.length+' Fragen. Eigene Übungsfragen'+(g.c||m[1]==="pr"?', keine offiziellen IHK-Prüfungsfragen':'')+'.</p><p><a class="btn" href="'+back+'">Zurück zur Karte</a></p><ol class="qs"></ol><p><button type="button" class="btn key" id="frM"></button></p><div class="task"><h2>Und jetzt du</h2>'+task+'</div><section><h2 class="sec">Wie sicher bist du?</h2><p>Geh zurück zur Karte und wähle „Noch nicht“, „Teilweise“ oder „'+(S?"Weiß ich":"Kann ich")+'“.</p><p><a class="btn key" href="'+back+'">Zur Karte und einschätzen</a></p></section>';
      var ol=B.querySelector(".qs"),more=document.getElementById("frM"),n=0;
      function add(f){var from=n;n=Math.min(qs.length,n+N);ol.insertAdjacentHTML("beforeend",qs.slice(from,n).map(item).join(""));
        more.parentNode.hidden=n>=qs.length;more.textContent="Weitere "+Math.min(N,qs.length-n)+" Fragen ("+n+" von "+qs.length+")";
        if(f){var x=ol.children[from].querySelector(".q");x.tabIndex=-1;x.focus();}}
      more.onclick=function(){add(1);};add();
      document.title=(S?t:one).replace(/`/g,"")+" | Fragen zum Lernziel";
    });
  }).catch(function(e){if(me===run)fail(e?"Die Fragen konnten nicht geladen werden. Prüfe deine Verbindung und lade die Seite neu.":"Zu dieser Karte gibt es noch keine Fragen.");});
}
addEventListener("hashchange",function(){if(/~/.test(location.hash)){show();scrollTo(0,0);}});
show();
})();
