/* Seite "Zusammenfassungen": Archiv aller früheren Kurse, nach Jahr gefiltert (28.12.2026).
   Daten: zusammenfassungen.json, neuester Kurs zuerst: {"k":"14.–18. Dez. 2026","y":[2026],"d":[["18. Dez. 2026","<Dokument-ID>"], …]}
   Kurs archivieren: neue Zeile ganz oben in die Datei einfügen, neuester Tag zuerst. Der aktuelle Kurs steht in index.html. */
(function(){
"use strict";
var root=document.getElementById("zsArchiv"); if(!root) return;
var esc=function(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
var tage=function(n){ return n+(n===1?" Tag":" Tage"); };
function card(c){
  return '<details class="course"><summary>Kurs '+esc(c.k)+'<span class="badge">'+tage(c.d.length)+'</span></summary>'+c.d.map(function(d){
    return '<div class="drow"><span class="dl">Tag '+esc(d[0])+'</span><span class="acts"><a class="btn key" href="https://docs.google.com/document/d/'+esc(d[1])+'/edit" target="_blank" rel="noopener" aria-label="Zusammenfassung: '+esc(d[0])+'">Zusammenfassung</a></span></div>';
  }).join("")+'</details>';
}
function load(){
  root.innerHTML='<p class="hint" role="status">Wird geladen …</p>';
  fetch("zusammenfassungen.json").then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(A){
    var years=[]; A.forEach(function(c){ c.y.forEach(function(y){ if(years.indexOf(y)<0) years.push(y); }); }); years.sort(function(a,b){ return b-a; });
    root.innerHTML='<div class="filters" style="margin:0 0 14px"><div class="seg" role="group" aria-label="Jahr wählen">'+years.concat("Alle").map(function(y,i){ return '<button type="button" data-y="'+y+'" aria-pressed="'+(i===0)+'">'+y+'</button>'; }).join("")+'</div><span class="hint" role="status" style="margin:0"></span></div><div></div>';
    var seg=root.querySelector(".seg"), info=root.querySelector(".hint"), list=root.lastChild;
    function show(y){
      var l=A.filter(function(c){ return y==="Alle"||c.y.indexOf(+y)>-1; }), n=l.reduce(function(s,c){ return s+c.d.length; },0);
      info.textContent=l.length+(l.length===1?" Kurs":" Kurse")+" · "+tage(n);
      list.innerHTML=l.map(card).join("");
    }
    seg.addEventListener("click",function(e){
      var b=e.target.closest("button"); if(!b) return;
      [].forEach.call(seg.children,function(x){ x.setAttribute("aria-pressed",x===b); }); show(b.dataset.y);
    });
    show(String(years[0]));
  }).catch(function(){
    root.innerHTML='<p class="empty">Das Archiv konnte nicht geladen werden. <button type="button" class="btn">Nochmal versuchen</button></p>';
    root.querySelector("button").onclick=load;
  });
}
load();
})();
