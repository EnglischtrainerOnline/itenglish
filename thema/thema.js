/* Themenseiten: Kürzel des Lernfelds im Monitor der Gateway-Optik (gwlook.js) */
(function(){
  var h=document.querySelector("header.page"), id=h&&h.getAttribute("data-tv"); if(!h||!window.GWLook) return;
  var s='<svg class="gwl-v" viewBox="0 0 568 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect class="a0" width="568" height="300"/>';
  for(var i=0;i<9;i++) s+='<path class="ln sA" stroke-width="2" opacity=".5" d="M'+(20+i*66)+' 0V'+(26+i%3*16)+'l14 14V'+(74-i%2*12)+'M'+(34+i*66)+' 300V'+(262-i%3*12)+'l-14 -14V'+(232+i%2*10)+'"/><circle class="a4" r="4" cx="'+(34+i*66)+'" cy="'+(74-i%2*12)+'"/>';
  s+='<rect class="a1" x="64" y="92" width="440" height="120" rx="14"/><rect class="ln sA" stroke-width="2" x="64" y="92" width="440" height="120" rx="14"/><text class="a5" x="284" y="172" text-anchor="middle" style="font:700 '+(id.length>6?52:68)+'px Outfit,sans-serif">'+id+'</text><rect class="m3" x="244" y="190" width="80" height="6" rx="3"/></svg>';
  h.insertAdjacentHTML("afterbegin",s); GWLook.tv(h.querySelector("svg.gwl-v"),"pool"); GWLook.head(h,true);
  /* Blog: der Monitor führt auf jeder Blogseite zur Hauptseite des Blogs (Aussehen: .btvl in blog/blog.css) */
  var tv=id==="BLOG"&&h.querySelector(".gwl-tv");
  if(tv){ tv.removeAttribute("aria-hidden"); [].forEach.call(tv.children,function(c){ c.setAttribute("aria-hidden","true"); });
    tv.insertAdjacentHTML("beforeend",'<a class="btvl" href="blog/" title="Zur Blog-Hauptseite" aria-label="Zur Blog-Hauptseite"></a>'); }
})();

/* Kästchen „durchgearbeitet“ auf jeder Themenseite (2.1.2027, Wunsch von Kip): einmal 5 Punkte (GWTick in geloest.js). Es ist dasselbe Häkchen wie in der Liste des Themenpools (itpool-done, Kennung LF-Gruppe-Nummer), also zählt es auch nur einmal. */
(function(){
  function go(){
    var h=document.querySelector("header.page"), pn=document.querySelector("nav.pn"), a=document.querySelector('main a[href*="quiz/#t-"]'), m=a&&/#t-[a-z0-9-]+?-([ceh])(\d+)(?:[ac])?(?:-\d+)?$/.exec(a.getAttribute("href"));
    if(!h||!m||!/^\/?.*thema\/[^\/]+\/[^\/]+\//.test(location.pathname)||!window.GWTick||document.querySelector(".gw-tick")) return;
    var id=h.getAttribute("data-tv")+"-"+{c:"core",e:"extra",h:"history"}[m[1]]+"-"+m[2];
    function get(){ try{ var v=JSON.parse(localStorage.getItem("itpool-done")||"[]"); return Array.isArray(v)?v:[]; }catch(e){ return []; } }
    var box=GWTick.html("tp-"+id,"Ich habe dieses Thema durchgearbeitet","Thema durchgearbeitet",get().indexOf(id)>-1), main=document.querySelector("main");
    if(pn) pn.insertAdjacentHTML("beforebegin",box); else main.insertAdjacentHTML("beforeend",box);
    main.querySelector(".gw-tick input").addEventListener("change",function(){ var l=get().filter(function(x){ return x!==id; }); if(this.checked) l.push(id); try{ localStorage.setItem("itpool-done",JSON.stringify(l)); }catch(e){} });
  }
  if(window.GWTick) go(); else addEventListener("load",go);
})();
