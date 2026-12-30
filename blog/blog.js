/* Blog: auf der Übersicht Beiträge nach Rubrik filtern (blog/#grammatik); auf allen Blog-Seiten, nur auf den Geräten des Trainers, die Leiste zum Blog-Studio zeigen. */
(function(){
"use strict";
var D=document, nav=D.querySelector(".bf"), list=D.getElementById("bl"), none=D.getElementById("bnone");
function show(cat){
  if(!nav||!list) return;
  var btn=nav.querySelector('[data-cat="'+cat+'"]'); if(!btn){ cat=""; btn=nav.querySelector('[data-cat=""]'); }
  [].forEach.call(nav.querySelectorAll("button"),function(b){ var on=b===btn; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
  var n=0; [].forEach.call(list.children,function(li){ var ok=!cat||li.getAttribute("data-cat")===cat; li.hidden=!ok; if(ok) n++; });
  if(none) none.hidden=n>0;
}
if(nav){
  nav.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; var c=b.getAttribute("data-cat"); try{ history.replaceState(null,"",c?"#"+c:location.pathname+location.search); }catch(x){} show(c); });
  addEventListener("hashchange",function(){ show(location.hash.slice(1)); });
  show(location.hash.slice(1));
}
/* Leiste des Trainers: nur mit ?trainer in der Adresse oder auf Geräten, auf denen sein Sprach-Editor eingerichtet ist */
try{ var s=D.getElementById("bown"); if(s&&(/[?&]trainer\b/.test(location.search)||localStorage.getItem("gwEdVault"))) s.hidden=false; }catch(e){}
})();
