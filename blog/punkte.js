/* Blog: Punkte sammeln (30.12.2026, Wunsch von Kip). Die Fragen unter einem Beitrag ("Hast du es verstanden?") werden anklickbar:
   10 Punkte je richtiger Antwort beim ersten Versuch. Es zählt das beste Ergebnis je Beitrag, Wiederholen bringt nur für eine Verbesserung neue Punkte.
   Speicher: blogProg1 {q:{Beitrag: beste Zahl richtiger Antworten}, n:{Beitrag: Zahl der Fragen}}. Reist im Fortschritts-Code mit (gateway/progress.js)
   und zählt für die Rangliste (Zeile blogProg1 in rangliste.js). Beitrag = Name des Ordners; bei selbst erstellten Beiträgen der Code ohne Zufallsteil.
   Aufbau der Seite: <div class="bq" data-id="…"><ol class="qs">…</ol></div> (tools/blog_pages.py und blog/gen/gen.js). Ohne JavaScript bleibt "Lösung zeigen".
   Auf der Übersicht: Punktestand und ein Zeichen an jedem Beitrag mit Fragen (li[data-q]). Alle Klassen beginnen mit "bq-". */
(function(){
"use strict";
var D=document, KEY="blogProg1", PTS=10, ABC="ABCDEF";
function ob(o){ return o&&typeof o==="object"&&!Array.isArray(o)?o:{}; }
function get(){ var o; try{ o=ob(JSON.parse(localStorage.getItem(KEY)||"null")); }catch(e){ o={}; } o.q=ob(o.q); o.n=ob(o.n); return o; }
function put(o){ try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(e){} }
function sum(){ var o=get(), p=0, k=0, f=0; Object.keys(o.n).forEach(function(id){ var b=+o.q[id]||0, n=+o.n[id]||0; if(!n) return; p+=b*PTS; k++; if(b>=n) f++; }); return {p:p,k:k,f:f}; }
function el(tag,cls,html){ var x=D.createElement(tag); if(cls) x.className=cls; if(html!=null) x.innerHTML=html; return x; }

function init(root){
  [].forEach.call((root||D).querySelectorAll(".bq[data-id]"),function(box){
    var ol=box.querySelector("ol.qs"), id=box.getAttribute("data-id"); if(!ol||box.bqOn) return; box.bqOn=true;
    var Q=[].map.call(ol.children,function(li){
      var det=li.querySelector("details"), b=det&&det.querySelector("p b"), a=b?ABC.indexOf(b.textContent.trim()):-1, ex=det&&det.querySelector("p span");
      return {li:li,det:det,a:a,ex:ex,ops:[].slice.call(li.querySelectorAll(".op>li"))};
    });
    if(!Q.length||Q.some(function(q){ return q.a<0||q.a>=q.ops.length||!q.det; })) return;   /* unbekannter Aufbau: alte Ansicht mit "Lösung zeigen" lassen */
    var n=Q.length, run=0, done=0;
    var bar=el("p","bq-bar"), end=el("div","bq-end"); end.hidden=true; end.setAttribute("role","status");
    box.insertBefore(bar,ol); box.appendChild(end);
    function best(){ return Math.min(n,+get().q[id]||0); }
    function paint(){
      bar.innerHTML='<span>'+PTS+' Punkte je richtiger Antwort</span><span>Dieser Beitrag: <b>'+best()*PTS+'</b> von '+n*PTS+'</span><span>Blog gesamt: <b>'+sum().p+'</b></span>';
    }
    Q.forEach(function(q){
      q.det.hidden=true;
      q.fb=el("p","bq-fb"); q.fb.hidden=true; q.fb.setAttribute("role","status"); q.li.appendChild(q.fb);
      q.btn=q.ops.map(function(o,i){
        var b=el("button","bq-o",o.innerHTML); b.type="button"; o.textContent=""; o.appendChild(b);
        b.addEventListener("click",function(){ answer(q,i); });
        return b;
      });
    });
    function answer(q,i){
      if(q.done) return; q.done=true; done++;
      var ok=i===q.a, more=false;
      q.btn.forEach(function(b,k){ b.disabled=true; if(k===q.a) b.classList.add("ok"); else if(k===i) b.classList.add("no"); });
      if(ok){
        run++;
        var o=get(); o.n[id]=n;
        if(run>(+o.q[id]||0)){ o.q[id]=run; more=true; }
        put(o);
      } else { var o2=get(); if(!o2.n[id]){ o2.n[id]=n; o2.q[id]=+o2.q[id]||0; put(o2); } }
      q.fb.className="bq-fb "+(ok?"ok":"no");
      q.fb.innerHTML='<b>'+(ok?"Richtig!"+(more?" +"+PTS+" Punkte":""):"Leider falsch. Richtig ist "+ABC.charAt(q.a)+".")+'</b>';
      if(q.ex){ var s=q.ex.cloneNode(true); q.fb.appendChild(D.createTextNode(" ")); q.fb.appendChild(s); }
      q.fb.hidden=false; paint();
      if(done===n) finish();
    }
    function finish(){
      var b=best(), t='<p><b>'+run+' von '+n+' richtig</b>'+(run===n?" – alles gewusst!":"")+'</p>';
      t+='<p class="hint">'+(b>=n?"Du hast alle "+n*PTS+" Punkte dieses Beitrags gesammelt.":"Dein bestes Ergebnis: "+b*PTS+" von "+n*PTS+" Punkten. Lies den Text noch einmal und versuche es erneut: Für jede Verbesserung gibt es neue Punkte.")+(window.GWRang?" Die Punkte zählen auch für die Rangliste (Pokal unten links).":"")+'</p>';
      end.innerHTML=t;
      var m=el("div","mat"), again=el("button","btn",b>=n?"Noch einmal üben":"Noch einmal versuchen"); again.type="button";
      again.addEventListener("click",reset); m.appendChild(again); m.appendChild(el("a","btn","Mehr Beiträge mit Punkten")).setAttribute("href","blog/");
      end.appendChild(m); end.hidden=false;
    }
    function reset(){
      run=0; done=0; end.hidden=true; end.innerHTML="";
      Q.forEach(function(q){ q.done=false; q.fb.hidden=true; q.fb.innerHTML=""; q.btn.forEach(function(b){ b.disabled=false; b.classList.remove("ok","no"); }); });
      paint(); Q[0].btn[0].focus(); Q[0].li.scrollIntoView({block:"center"});
    }
    paint();
  });
}

/* Übersicht: Punktestand über der Liste, Zeichen an den Beiträgen */
function list(){
  var ul=D.getElementById("bl"); if(!ul) return;
  var o=get(), s=sum(), box=D.getElementById("bqSum");
  if(!box){ box=el("p","bq-sum"); box.id="bqSum"; var nav=D.querySelector(".bf"); (nav||ul).parentNode.insertBefore(box,nav||ul); }
  box.innerHTML='<b>Punkte sammeln:</b> '+(s.k?'<span>Deine Blog-Punkte: <b>'+s.p+'</b></span><span>Beiträge mit Fragen bearbeitet: <b>'+s.k+'</b>, davon alles richtig: <b>'+s.f+'</b></span>':'<span>Unter jedem Beitrag mit Fragen gibt es '+PTS+' Punkte je richtiger Antwort.</span>');
  [].forEach.call(ul.querySelectorAll("li[data-q]"),function(li){
    var a=li.querySelector("a"), m=li.querySelector(".bm"), id=((a&&a.getAttribute("href"))||"").replace(/^blog\//,"").replace(/\/$/,""), n=+li.getAttribute("data-q")||0; if(!m||!n) return;
    var i=m.querySelector(".bq-m")||m.appendChild(el("i","bq-m")), b=Math.min(n,+o.q[id]||0), seen=!!o.n[id];
    i.className="bq-m"+(seen&&b>=n?" ok":""); i.textContent=seen?(b>=n?"✓ ":"")+b*PTS+" von "+n*PTS+" Punkten":"bis zu "+n*PTS+" Punkte";
  });
}
window.GWBlogPunkte={init:init,sum:sum};
function start(){ init(D); list(); }
start();   /* sofort, damit das Beitragsrad (blog/blog.js, wird danach geladen) die Punkte-Zeichen der Liste schon mitnimmt */
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",start);
addEventListener("pageshow",function(e){ if(e.persisted) list(); });
})();
