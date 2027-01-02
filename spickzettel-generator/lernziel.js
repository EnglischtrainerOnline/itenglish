/* Fertige Spickzettel zu den Lernziel-Karten. Adresse: spickzettel-generator/#lz-lf3.2~1 = Stapel lf3.2, Karte 1.
   Texte: ../lernziele/spickzettel/<stapel>.json (gebaut von tools/build_spickzettel.py). Anzeige, PDF, Word und Google Docs macht der Generator selbst (window.GWSheet in index.html). */
(function(){
"use strict";
var DATA=null,run=0,bar=document.getElementById("lzBar");
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function get(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.json();});}
function link(t,h,c){return h?'<a class="btn'+(c||"")+'" href="'+esc(h)+'">'+t+"</a>":'<span class="btn" aria-disabled="true">'+t+"</span>";}
function buttons(id,i,n){
  var k="../lernziele/#"+id.replace(".","-")+"~"+i, z=window.GWSzBack;   /* aus der Bibliothek geöffnet (bibliothek.js): „Schließen“ und Esc nehmen den ersten Knopf und führen dorthin zurück */
  bar.innerHTML=(z?link("Zurück zur Bibliothek",z," primary")+link("Lernziel-Karte",k):link("Zurück zur Karte",k," primary")+link("Bibliothek","#bib"))+link("Fragen","../lernziele/fragen/#"+id+"~"+i)+link("← Voriges Lernziel",i>0?"#lz-"+id+"~"+(i-1):"")+link("Nächstes Lernziel →",i+1<n?"#lz-"+id+"~"+(i+1):"")+'<span class="msg" role="status" id="lzMsg"></span>';
}
function show(h){
  if(typeof h!=="string")h=location.hash;   /* Zufall (bibliothek.js) übergibt den Spickzettel, die Adresse bleibt dann #zufall */
  var m=/^#lz-([a-z0-9-]+\.[a-z0-9]+)~(\d+)$/.exec(h),me=++run;
  if(!/^#lz-/.test(h))return;
  document.body.classList.add("solo","lz");
  if(!m||!window.GWSheet){fail();return;}
  var id=m[1],i=+m[2];if(!bar.innerHTML)bar.innerHTML='<span class="msg" role="status">Der Spickzettel wird geladen …</span>';
  Promise.all([DATA||get("../lernziele/lernziele.json"),get("../lernziele/spickzettel/"+id+".json")]).then(function(r){
    if(me!==run)return;DATA=r[0];
    var g=DATA.groups.find(function(g){return g.d.some(function(d){return d.id===id;});}),d=g.d.find(function(d){return d.id===id;}),t=r[1][i];
    if(!t)throw 0;
    buttons(id,i,r[1].length);
    window.GWSheet(t,{meta:[g.c||g.t,d.t,"Spickzettel zum Lernziel"].join("  ·  "),it:/^(lf|ba|itsm|bm|zq)$/.test(g.a)});
    document.title=t.split("\n")[0].slice(2)+" | Spickzettel";scrollTo(0,0);
  }).catch(function(){if(me===run)fail();});
}
function fail(){document.getElementById("result").hidden=true;bar.innerHTML=link("Zu den Lernzielen","../lernziele/"," primary")+'<span class="msg err" role="status">Dieser Spickzettel konnte nicht geladen werden. Prüfe deine Verbindung und lade die Seite neu.</span>';}
window.GWLzShow=show;
addEventListener("hashchange",show);
if(window.GWSheet)show();else addEventListener("gwsheet",show,{once:true});
})();
