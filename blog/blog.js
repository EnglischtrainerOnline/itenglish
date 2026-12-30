/* Blog: auf der Übersicht Beiträge nach Rubrik filtern (blog/#grammatik), lange Listen stückweise zeigen, selbst erstellte Beiträge einsortieren; auf allen Blog-Seiten, nur auf den Geräten des Trainers, die Leiste zum Blog-Studio zeigen. */
(function(){
"use strict";
var D=document, nav=D.querySelector(".bf"), list=D.getElementById("bl"), none=D.getElementById("bnone"), more=D.getElementById("bmore"), lim=30, cur="";
var CATS={lernfeld:"Lernfeld",recherche:"Recherche",grammatik:"Grammatik",gateway:"Neues im Gateway"};
function show(cat){
  if(!nav||!list) return;
  var btn=nav.querySelector('[data-cat="'+cat+'"]'); if(!btn){ cat=""; btn=nav.querySelector('[data-cat=""]'); }
  cur=cat;
  [].forEach.call(nav.querySelectorAll("button"),function(b){ var on=b===btn; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
  var n=0; [].forEach.call(list.children,function(li){ var ok=!cat||li.getAttribute("data-cat")===cat; if(ok) n++; li.hidden=!ok||n>lim; });   /* lange Liste: zuerst die neuesten 30 */
  if(none) none.hidden=n>0;
  if(more) more.hidden=n<=lim;
}
function count(){
  if(!nav||!list) return;
  var c={}, all=0; [].forEach.call(list.children,function(li){ var k=li.getAttribute("data-cat"); c[k]=(c[k]||0)+1; all++; });
  Object.keys(c).forEach(function(k){ if(!nav.querySelector('[data-cat="'+k+'"]')&&CATS[k]){ var b=D.createElement("button"); b.type="button"; b.setAttribute("data-cat",k); b.setAttribute("aria-pressed","false"); b.innerHTML=CATS[k]+" <small></small>"; nav.appendChild(b); } });
  [].forEach.call(nav.querySelectorAll("button"),function(b){ var k=b.getAttribute("data-cat"), s=b.querySelector("small"); if(s) s.textContent=k?c[k]||0:all; });
}
if(nav){
  nav.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; var c=b.getAttribute("data-cat"); lim=30; try{ history.replaceState(null,"",c?"#"+c:location.pathname+location.search); }catch(x){} show(c); });
  addEventListener("hashchange",function(){ show(location.hash.slice(1)); });
  show(location.hash.slice(1));
}
if(more) more.addEventListener("click",function(){ lim+=30; show(cur); });
/* Selbst erstellte, veröffentlichte Beiträge (blog/gen/liste.json, stündlich von .github/workflows/blog-liste.yml geholt) nach Datum in die Liste einsortieren */
var G=window.GWBlogGen;
if(list&&G) fetch("blog/gen/liste.json").then(function(r){ return r.ok?r.json():[]; }).then(function(L){
  if(!L||!L.length) return;
  return G.base().then(function(B){
    L.forEach(function(x){
      var p=G.parse(x[0]), h=p&&G.head(B,p); if(!h||!/^\d{4}-\d\d-\d\d$/.test(x[1])) return;
      var li=D.createElement("li"), e=G.esc; li.className="bp"; li.setAttribute("data-cat",h.cat); li.setAttribute("data-date",x[1]);
      li.innerHTML='<a href="blog/neu/#'+e(x[0])+'"><span class="bm"><time datetime="'+x[1]+'">'+G.datum(x[1])+'</time><b>'+e(G.KIND[p.k][1])+'</b>'+(h.lf?'<i>'+e(h.lf)+'</i>':'')+'<i>'+h.level+'</i><i>selbst erstellt</i></span><strong lang="'+h.lang+'">'+e(h.title)+'</strong><span class="bt">'+e(h.teaser)+'</span></a>';
      var at=null; [].some.call(list.children,function(o){ var t=o.querySelector("time"), d=o.getAttribute("data-date")||(t&&t.getAttribute("datetime"))||""; if(d<x[1]){ at=o; return true; } });
      list.insertBefore(li,at);
    });
    count(); show(location.hash.slice(1));
  });
}).catch(function(){});
/* Leiste des Trainers: nur mit ?trainer in der Adresse oder auf Geräten, auf denen sein Sprach-Editor eingerichtet ist */
try{ var s=D.getElementById("bown"); if(s&&(/[?&]trainer\b/.test(location.search)||localStorage.getItem("gwEdVault"))) s.hidden=false; }catch(e){}
})();
