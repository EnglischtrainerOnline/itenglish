/* Wörter zum Lernen in allen drei Partys (Chill Zone, Break Time, Quiz Time): Lernfeld-Vokabeln, Grammatik-Beispiele, Phrasen und eigene Wörter
   erscheinen um das Logo herum. Wird von party.js geladen und gezeichnet (window.CZWords); die Auswahl gilt für alle drei.
   Daten: lexicon.json, grammar-words.json, phrases.json. Die Auswahllisten für Lernfeld und Grammatik kommen aus dem Bildschirmschoner
   (#psWort, #psGram), neue Lernfelder und Themen erscheinen also von selbst. Eigene Wörter: dieselbe Liste wie dort (psWords1). */
(function(){
"use strict";
var KEY="bpWords1",OKEY="psWords1",MAX=12,FADE=1.1,calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches);
var set={l:"aus",g:"aus",p:"aus",o:false,d:true,n:0},own=[],host=null,box=null,btn=null,W=0,H=0,S=1,Z={cx:0,cy:0,r:0},L=[],bags={},gap=0,burst=0,held=false,D={},wait={},lastE="";
try{ var o=JSON.parse(localStorage.getItem(KEY)||"{}"); ["l","g","p"].forEach(function(k){ if(typeof o[k]==="string") set[k]=o[k]; }); set.o=o.o===true; set.d=o.d!==false; if(o.n>=1&&o.n<=MAX) set.n=Math.round(o.n); }catch(e){}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(set)); }catch(e){} }
function parse(s){ var seen={}; return s.split(/[\n,;]+/).map(function(x){ return x.replace(/\s+/g," ").trim().slice(0,70); }).filter(function(x){ var k=x.toLowerCase(); if(!x||seen[k]) return false; return seen[k]=true; }).slice(0,500); }
function readOwn(){ try{ own=parse(localStorage.getItem(OKEY)||""); }catch(e){} }
readOwn();
function mix(a){ for(var i=a.length-1;i>0;i--){ var j=Math.random()*(i+1)|0,x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
function $(s){ return box.querySelector(s); }

/* ---------- Daten ---------- */
var FILE={l:"lexicon.json",g:"grammar-words.json",p:"phrases.json"};
function load(k){ if(D[k]||wait[k]) return; wait[k]=true;
  fetch(FILE[k],{cache:"no-cache"}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){ D[k]=d; wait[k]=false; bags[k]=null; if(k==="p") topics(); if(set[k]!=="aus") fresh(); })
  .catch(function(){ wait[k]=false; if(host) host.say("Die Wörter konnten nicht geladen werden. Bitte wähl das Thema noch einmal.",6000); }); }
/* Ein Eintrag: e = Englisch (Grammatik: gesuchte Form in [ ]), d = Deutsch, c = Name des Grammatikthemas */
function fill(k){
  var out=[],seen={}; function add(x){ var q=x.e.toLowerCase(); if(!seen[q]){ seen[q]=1; out.push(x); } }
  if(k==="o") own.forEach(function(x){ var a=x.split(/\s*=\s*/); if(a[0]) add({e:a[0],d:a[1]||"",own:1}); });
  else if(k==="l") D.l.lfs.forEach(function(f){ if(set.l==="alle"||f.id===set.l) f.cats.forEach(function(c){ c.t.forEach(function(x){ add({e:x[0],d:x[1]||""}); }); }); });
  else if(k==="p") D.p.forEach(function(t){ if(set.p==="alle"||t.id===set.p) t.g.forEach(function(g){ g.p.forEach(function(x){ add({e:x[0],d:x[1]||""}); }); }); });
  else { var G=D.g,t=set.g.charAt(0),n=+set.g.slice(2),u={},ks; function th(i){ (G.t[i]||[]).forEach(function(x){ u[x]=1; }); }
    if(set.g==="alle") ks=Object.keys(G.s); else if(t==="c") ks=(G.c[n]||[0,[]])[1]; else { if(t==="u") th(n); else { var b=((window.GWGrammar||{}).BK||[])[n]; if(b) for(var i=b[2];i<=b[3];i++) th(i); } ks=Object.keys(u); }
    ks.forEach(function(s){ G.s[s][1].forEach(function(x){ add({e:x,d:"",c:ks.length>1?G.s[s][0]:"",g:1}); }); }); }
  return mix(out);
}
function active(){ return ["l","g","p","o"].filter(function(k){ return k==="o"?set.o&&own.length:set[k]!=="aus"&&D[k]; }); }
function wanted(){ return set.l!=="aus"||set.g!=="aus"||set.p!=="aus"||(set.o&&own.length>0); }
/* Stapel: ein Wort kommt erst wieder, wenn alle seiner Auswahl dran waren */
function next(){ var a=active(),i; if(!a.length) return null;
  for(i=0;i<9;i++){ var k=a[Math.random()*a.length|0]; if(!bags[k]||!bags[k].length) bags[k]=fill(k); var x=bags[k].pop(); if(x&&x.e!==lastE&&!L.some(function(w){ return w.x.e===x.e; })){ x.k=k; return x; } } return null; }

/* ---------- Bild ---------- */
function many(){ return set.n||2; }
function going(w){ return w.a>=w.l-FADE; }
function bye(w){ if(!going(w)) w.a=w.l-FADE*Math.min(1,w.a/FADE); }
function fresh(){ gap=0; burst=many(); L.forEach(bye); }
function wide(){ return W>H*1.15; }
/* Zeilenumbruch: gleich lange Zeilen, höchstens drei */
function lines(g,t,max){
  if(g.measureText(t).width<=max) return [[0,t.length]];
  var ws=[],re=/\S+/g,m,n,best=null; while((m=re.exec(t))) ws.push([m.index,m.index+m[0].length]);
  function w(a,b){ return g.measureText(t.slice(ws[a][0],ws[b][1])).width; }
  for(n=2;n<=3&&!best;n++){ var lim=1e9; (function go(from,left,acc,mx){ var i; if(left===1){ mx=Math.max(mx,w(from,ws.length-1)); if(mx<lim){ lim=mx; best=acc.concat([[from,ws.length-1]]); } return; } for(i=from;i<=ws.length-left;i++) go(i+1,left-1,acc.concat([[from,i]]),Math.max(mx,w(from,i))); })(0,Math.min(n,ws.length),[],0); if(lim>max&&n<3) best=null; }
  return best.map(function(b){ return [ws[b[0]][0],ws[b[1]][1]]; });
}
/* Wort einmal zeichnen, danach nur noch kopieren */
function ink(x){
  var c=document.createElement("canvas"),g=c.getContext("2d"),room=wide()?W/2-Z.r-W*.035:W*.9,k=Math.max(.66,Math.min(1.25,Math.sqrt(6/many()))),long=x.e.length>26,f=Math.max(17,Math.min(66,Math.min(W*1.15,H)*.058*k*(long?.8:1)));
  var hot=[],t="",on=0,de=set.d&&x.d?x.d:""; if(x.g) x.e.split("").forEach(function(z){ if(z==="[") on=1; else if(z==="]") on=0; else { hot.push(on); t+=z; } }); else t=x.e;
  function fe(){ g.font="700 "+f+"px Outfit,system-ui,sans-serif"; } function fd(s){ g.font="500 "+(f*s)+"px Outfit,system-ui,sans-serif"; }
  function sizes(ls,s){ return Math.max.apply(null,ls.map(function(l){ return g.measureText(s.slice(l[0],l[1])).width; })); }
  var a,b,wa,wb,wc,i; for(i=0;i<4;i++){ fe(); a=lines(g,t,room); wa=sizes(a,t); b=[]; wb=wc=0; if(de){ fd(.66); b=lines(g,de,room); wb=sizes(b,de); } if(x.c){ fd(.46); wc=g.measureText(x.c).width; } var mw=Math.max(wa,wb,wc); if(mw<=room*1.01) break; f*=room/mw*.99; }
  var w=Math.max(wa,wb,wc),pad=f*.55,lh=f*1.12,ld=f*.8,h=a.length*lh+b.length*ld+(b.length?f*.08:0)+(x.c?f*.68:0);
  c.width=Math.ceil((w+2*pad)*S); c.height=Math.ceil((h+2*pad)*S); g.scale(S,S); g.textBaseline="middle"; g.textAlign="left"; g.lineJoin="round";
  function all(paint){ var y=pad; fe();
    a.forEach(function(l){ var s=t.slice(l[0],l[1]),x0=pad+(w-g.measureText(s).width)/2,j=l[0]; while(j<l[1]){ var q=j; while(q<l[1]&&hot[q]===hot[j]) q++; var xx=x0+g.measureText(t.slice(l[0],j)).width; paint(t.slice(j,q),xx,y+lh/2,hot[j]?"#FFC857":"#F4FCFF",hot[j]?g.measureText(t.slice(j,q)).width:0); j=q; } y+=lh; });
    if(b.length){ y+=f*.08; fd(.66); b.forEach(function(l){ var s=de.slice(l[0],l[1]); paint(s,pad+(w-g.measureText(s).width)/2,y+ld/2,window.GWThemes&&!GWThemes.cur().base?GWThemes.css(GWThemes.cur().col[2]):"#7FE9F4",0); y+=ld; }); }
    if(x.c){ fd(.46); paint(x.c,pad+(w-wc)/2,y+f*.36,"#6FE9B2",0); } }
  /* dunkler Saum, damit die Schrift vor Licht und Platte lesbar bleibt */
  g.shadowColor="rgba(3,9,13,.95)"; g.shadowBlur=f*.4*S; g.strokeStyle="rgba(3,9,13,.86)"; g.lineWidth=f*.2; all(function(s,x0,y){ g.strokeText(s,x0,y); }); g.shadowBlur=0; g.shadowColor="transparent";
  all(function(s,x0,y,col,u){ g.fillStyle=col; g.fillText(s,x0,y); if(u) g.fillRect(x0,y+f*.46,u,Math.max(2,f*.065)); });
  return {c:c,w:w+2*pad,h:h+2*pad};
}
/* freier Platz: nicht auf dem Logo, nicht unter den Köpfen des Publikums, nicht auf anderen Wörtern */
function spawn(){
  var x=next(); if(!x) return false; var p=ink(x),top=H*.05,bot=H*(Z.bot||.86),best=null,bs=-1e9,i,r=Z.r;
  for(i=0;i<90;i++){
    var px=W*.012+Math.random()*(W*.976-p.w),py=top+Math.random()*Math.max(0,bot-top-p.h),dx=Math.max(px-Z.cx,Z.cx-px-p.w,0),dy=Math.max(py-Z.cy,Z.cy-py-p.h,0); if(px<0) px=(W-p.w)/2;
    var d=Math.sqrt(dx*dx+dy*dy)-r; if(d<0) continue; d=Math.min(d,40);
    L.forEach(function(w){ if(going(w)&&w.a>w.l-FADE*.4) return; d=Math.min(d,Math.max(px-w.x0-w.p.w,w.x0-px-p.w,py-w.y0-w.p.h,w.y0-py-p.h)); });
    if(d>bs){ bs=d; best=[px,py]; } if(d>=40) break;
  }
  if(!best||bs<-p.h*.12){ bags[x.k].splice(Math.random()*bags[x.k].length|0,0,x); return false; }
  lastE=x.e; L.push({x:x,p:p,x0:best[0],y0:best[1],a:0,l:(x.e.length>26?13:10)*(.85+Math.random()*.4),v:Math.random()*6.3}); return true;
}
function tick(dt){
  /* angehalten: halb ein- oder ausgeblendete Wörter werden noch fertig */
  L.forEach(function(w){ if(!held||w.a<FADE||going(w)) w.a+=dt*GWTempo.rate(Math.max(0,Math.min(1,w.a/FADE,(w.l-w.a)/FADE))); }); L=L.filter(function(w){ return w.a<w.l; }); if(held||!wanted()) return;
  var tv=GWTempo.v(); gap-=dt*(burst>0||L.length<2?Math.max(1,tv):tv); if(gap>0) return; var m=many(),c=L.filter(function(w){ return !going(w); }).length;
  if(c<m&&spawn()){ if(burst>0) burst--; gap=burst>0?.18:c<2?.6:10/m*(.4+Math.random()*.4); } else { gap=.35; if(c>=m) burst=0; }
}
function draw(g){
  g.globalCompositeOperation="source-over"; L.forEach(function(w){ var i=Math.min(1,w.a/FADE),o=Math.min(1,(w.l-w.a)/FADE),al=Math.max(0,Math.min(i,o)); al=al*al*(3-2*al); var z=calm?1:.94+.06*i,dy=calm?0:Math.sin(w.a*.5+w.v)*H*.004; g.globalAlpha=al; g.drawImage(w.p.c,w.x0+w.p.w*(1-z)/2,w.y0+w.p.h*(1-z)/2+dy,w.p.w*z,w.p.h*z); }); g.globalAlpha=1;
}
function resize(w,h,s,z){ if(w===W&&h===H&&s===S&&z.r===Z.r&&z.cy===Z.cy) return; W=w; H=h; S=s; Z=z; L=[]; gap=0; burst=many(); if(box) num(); }

/* ---------- Bedienfeld ---------- */
var css=document.createElement("style"); css.textContent=
'.czp .bw{position:absolute;z-index:5;left:12px;top:12px;bottom:12px;width:min(372px,calc(100% - 24px));height:max-content;max-height:calc(100% - 24px);overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;padding:8px 16px 16px;border-radius:14px;border:1px solid #17486b;background:rgba(10,15,20,.94);color:#e9f6f8;font:400 15px/1.45 var(--body);color-scheme:dark}.czp .bw[hidden]{display:none}'+
'.bw *{box-sizing:border-box}.bw-h{display:flex;align-items:center;justify-content:space-between;font-size:17px;margin-bottom:4px}.bw label.f{display:block;margin:0 0 12px}.bw label.f span{display:block;margin-bottom:4px;color:#b9d3dc}'+
'.bw select,.bw textarea{display:block;width:100%;min-height:44px;padding:8px 10px;border:1px solid #2c5a6c;border-radius:10px;background:#0f1d28;color:#fff;font:400 16px/1.4 var(--body)}.bw textarea{resize:vertical;min-height:76px}.bw textarea::placeholder{color:#9fb8c2}'+
'.bw-b{min-width:44px;min-height:44px;padding:0 14px;border:1px solid #2c5a6c;border-radius:10px;background:#17303f;color:#e9f6f8;font:600 15px var(--body);cursor:pointer}.bw-b:hover{border-color:#00B2CA;color:#6ee4f0}.bw-b.go{background:#00B2CA;border-color:#00B2CA;color:#04222a}.bw-b.go:hover{background:#6ee4f0}.bw-b[aria-disabled=true]{opacity:.45}'+
'.bw-r{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}.bw-r b{min-width:1.6em;text-align:center;font-size:18px}.bw-c{display:flex;align-items:center;gap:10px;min-height:40px;cursor:pointer}.bw-c input{width:20px;height:20px;flex:none;margin:0;accent-color:#00B2CA}'+
'.bw :focus-visible{outline:3px solid #6ee4f0;outline-offset:1px}.czp:not(.czp-bt) .czp-w{display:none}@media(max-width:760px){.czp .bw{top:auto;max-height:58%}}';
document.head.appendChild(css);
function opts(id,first){ var s=document.getElementById(id); if(!s) return '<option value="aus">'+first+'</option>'; return s.innerHTML.replace(/<option value="eigene">[^<]*<\/option>/,""); }
function mount(h,row,before){
  host=h; btn=document.createElement("button"); btn.type="button"; btn.className="czp-x czp-fx czp-w"; btn.setAttribute("aria-expanded","false"); btn.setAttribute("aria-controls","bwPanel"); btn.title="Vokabeln, Phrasen und Grammatik einblenden (Taste W)";
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18 8 6l5 12M4.7 14h6.6"/><circle cx="17.5" cy="15" r="3"/><path d="M20.5 12v6"/></svg>Wörter'; row.insertBefore(btn,before); btn.addEventListener("click",function(){ show(box.hidden); });
  box=document.createElement("div"); box.className="bw"; box.id="bwPanel"; box.hidden=true; box.setAttribute("role","group"); box.setAttribute("aria-label","Wörter zum Lernen");
  box.innerHTML='<div class="bw-h"><b>Wörter zum Lernen</b><button type="button" class="bw-b" data-w="x" aria-label="Wörter schließen">✕</button></div>'+
   '<label class="f"><span>Lernfeld-Wörter</span><select data-s="l">'+opts("psWort","Kein Lernfeld").replace(/(<option value="aus">[^<]*<\/option>)\s*(<option value="alle">[^<]*<\/option>)/,"$2$1")+'</select></label>'+
   '<label class="f"><span>Phrasen</span><select data-s="p"><option value="aus">Keine Phrasen</option><option value="alle">Alle Phrasen gemischt</option></select></label>'+
   '<label class="f"><span>Grammatik</span><select data-s="g">'+opts("psGram","Keine Grammatik")+'</select></label>'+
   '<label class="f" style="margin:0"><span>Eigene Wörter: eins pro Zeile oder mit Komma getrennt, auf Wunsch „english = Deutsch“</span><textarea rows="3" maxlength="12000" spellcheck="false" placeholder="job interview = Vorstellungsgespräch\nwork experience"></textarea></label>'+
   '<label class="bw-c"><input type="checkbox" data-c="o">Eigene Wörter anzeigen</label><label class="bw-c"><input type="checkbox" data-c="d">Deutsche Übersetzung zeigen</label>'+
   '<div class="bw-r"><span>Anzahl im Bild</span><button type="button" class="bw-b" data-w="-" aria-label="Weniger Wörter">−</button><b></b><button type="button" class="bw-b" data-w="+" aria-label="Mehr Wörter">+</button></div>'+
   '<div class="bw-r" id="bwTempo" role="group" aria-label="Tempo der Wörter"><span>Tempo der Wörter</span><button type="button" class="bw-b" data-tempo="-1" aria-label="Wörter langsamer" title="Taste L">−</button><output style="min-width:3em;text-align:center;font-weight:700;font-size:18px"></output><button type="button" class="bw-b" data-tempo="1" aria-label="Wörter schneller" title="Taste S">+</button></div>'+
   '<div class="bw-r"><button type="button" class="bw-b go" data-w="mix">Neu mischen</button><button type="button" class="bw-b" data-w="hold" aria-pressed="false">Anhalten</button><button type="button" class="bw-b" data-w="off">Alle aus</button></div>';
  h.root.appendChild(box); GWTempo.bind($("#bwTempo"));
  ["l","g"].forEach(function(k){ var s=$('[data-s="'+k+'"]'); s.value=set[k]; if(s.selectedIndex<0){ set[k]="aus"; s.value="aus"; } });
  $("textarea").value=own.join("\n"); $('[data-c="o"]').checked=set.o; $('[data-c="d"]').checked=set.d; num();
  box.addEventListener("change",function(e){ var t=e.target,k=t.dataset.s;
    if(k){ set[k]=t.value; bags[k]=null; if(t.value!=="aus") load(k); } else if(t.dataset.c) set[t.dataset.c]=t.checked; else return; save(); hold(false); fresh(); });
  var tm=0; $("textarea").addEventListener("input",function(e){ clearTimeout(tm); var v=e.target.value; tm=setTimeout(function(){ var had=own.length; own=parse(v); bags.o=null; try{ own.length?localStorage.setItem(OKEY,own.join("\n")):localStorage.removeItem(OKEY); }catch(x){} if(own.length&&!had) set.o=true; if(!own.length) set.o=false; $('[data-c="o"]').checked=set.o; save(); fresh(); window.dispatchEvent(new Event("bw:own")); },600); });
  box.addEventListener("click",function(e){ var tp=e.target.closest("[data-tempo]"); if(tp){ host.say(GWTempo.step(+tp.dataset.tempo),1500); return; } var b=e.target.closest("[data-w]"); if(!b) return; var a=b.dataset.w; if(a==="x") show(false); else if(a==="+"||a==="-") count(a==="+"?1:-1); else if(a==="mix") remix(); else if(a==="hold") hold(!held); else off(); });
  /* Tippen im Feld soll keine Effekte auslösen */
  box.addEventListener("keydown",function(e){ if(e.key!=="Escape") e.stopPropagation(); });
}
function topics(){ if(!box) return; var s=$('[data-s="p"]'); if(s.options.length<3) D.p.forEach(function(t){ s.add(new Option(t.t+" · "+t.e,t.id)); }); s.value=set.p; if(s.selectedIndex<0){ set.p="aus"; s.value="aus"; } }
function num(){ var n=many(); $(".bw-r b").textContent=n; $('[data-w="-"]').setAttribute("aria-disabled",n<=1); $('[data-w="+"]').setAttribute("aria-disabled",n>=MAX); }
var HINT="Wähl zuerst Lernfeld-Wörter, Phrasen, Grammatik oder eigene Wörter.";
function count(d){ if(!wanted()) return host.say(HINT,4500); var a=many(),n=Math.max(1,Math.min(MAX,a+d)); if(n===a) return; set.n=n; save(); num(); host.say(n+(n===1?" Wort":" Wörter")+" im Bild",1500);
  var on=L.filter(function(w){ return !going(w); }); if(n>on.length){ gap=0; burst=n-on.length; } else on.sort(function(x,y){ return y.a/y.l-x.a/x.l; }).slice(0,on.length-n).forEach(bye); }
function remix(){ if(!wanted()) return host.say(HINT,4500); hold(false); fresh(); host.say("Neu gemischt",1500); }
function hold(v){ if(v===held) return; held=v; var b=$('[data-w="hold"]'); b.setAttribute("aria-pressed",String(v)); b.textContent=v?"Weiter":"Anhalten"; host.say(v?"Wörter angehalten":"Weiter",1500); }
function off(){ set.l=set.g=set.p="aus"; set.o=false; ["l","g","p"].forEach(function(k){ $('[data-s="'+k+'"]').value="aus"; }); $('[data-c="o"]').checked=false; save(); hold(false); L.forEach(bye); }
/* Vorauswahl: Ist beim Öffnen des Felds noch nichts gewählt, gilt "Alle Lernfelder gemischt" */
function preset(){ if(wanted()) return; set.l="alle"; $('[data-s="l"]').value="alle"; bags.l=null; save(); hold(false); load("l"); fresh(); }
function show(v){ if(!box||v===!box.hidden) return; if(v){ if(window.PSParty) PSParty.show(false); load("p"); var had=own.join(); readOwn(); if(own.join()!==had){ bags.o=null; $("textarea").value=own.join("\n"); } preset(); } else if(box.contains(document.activeElement)) btn.focus({preventScroll:true}); box.hidden=!v; btn.setAttribute("aria-expanded",String(v)); if(v) $("select").focus({preventScroll:true}); host.wake(); }
function key(e){ var k=e.key; if(k==="w"||k==="W") show(box.hidden); else if(k==="m"||k==="M") remix(); else if(k==="ArrowUp"||k==="+") count(1); else if(k==="ArrowDown"||k==="-") count(-1); else if(k===" "&&wanted()&&!e.target.closest("button")) hold(!held); else return false; return true; }
function start(){ L=[]; gap=.6; burst=many(); held=false; if(box){ var b=$('[data-w="hold"]'); b.setAttribute("aria-pressed","false"); b.textContent="Anhalten"; } ["l","g","p"].forEach(function(k){ if(set[k]!=="aus") load(k); }); if(document.fonts&&document.fonts.load) document.fonts.load("700 40px Outfit").catch(function(){}); }
window.CZWords={wanted:wanted,mount:mount,start:start,tick:tick,draw:draw,resize:resize,open:function(){ return !!box&&!box.hidden; },show:show,key:key,list:function(){ return L.map(function(w){ return {e:w.x.e,x:w.x0,y:w.y0,w:w.p.w,h:w.p.h}; }); }};
})();
