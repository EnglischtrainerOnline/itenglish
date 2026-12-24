/* Vocab Visualizer (#page-vocabviz, Container #vvApp): spricht englische Wörter vor, die einzeln in der Bildmitte erscheinen und wieder verschwinden.
   Bild und Musik wie im Musik-Bildschirmschoner: Shader, Motive, Farben und Akkorde kommen aus screensaver.js (PSaver.teile).
   Ablauf eines Worts: einblenden, vorsprechen (1- bis 3-mal), Deutsch zeigen, ausblenden, Pause. "Abstand" (set.p) = Sekunden von Wort zu Wort;
   ist die Stimme noch nicht fertig, bleibt das Wort länger stehen. Eigene Wörter: dieselbe Liste wie im Bildschirmschoner (psWords1). */
(function(){
"use strict";
var root=document.getElementById("vvApp"),MV=window.GWMotive,P=window.PSaver&&window.PSaver.teile; if(!root||!P||!MV) return;
var page=document.getElementById("page-vocabviz"),rec=document.getElementById("vvRec"),I=P.I,SCENES=P.SCENES,SCHEMES=P.SCHEMES,MOODS=P.MOODS,WLF=P.WLF;
var CHANGE=40,FADE=4,schaerfe=[],INN=.9,OUT=.9,PMIN=4,PMAX=30;
var calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches);
var TTS=("speechSynthesis" in window)&&typeof window.SpeechSynthesisUtterance==="function";
function $(s){ return root.querySelector(s); }
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
/* w Lernfeld, c Thema, wm eigene Wörter beimischen, o Reihenfolge, p Abstand, r Wiederholungen, d Deutsch, a Akzent, t Sprechtempo, k Musik, m Motiv, f Farben, v Musik-Lautstärke, s stumm */
var KEY="vvSet1",set={w:"alle",c:"",wm:false,o:"mix",p:9,r:2,d:"spaet",a:"us",t:"0.85",k:"traum",m:"auto",f:"gateway",v:25,s:false};
try{ var q=JSON.parse(localStorage.getItem(KEY)||"{}");
  if(q.w==="alle"||q.w==="eigene"||WLF.some(function(x){ return x[0]===q.w; })) set.w=q.w; if(typeof q.c==="string") set.c=q.c; set.wm=q.wm===true; set.s=q.s===true; if(q.o==="reihe") set.o="reihe";
  if(q.p>=PMIN&&q.p<=PMAX) set.p=Math.round(q.p); if(q.r>=1&&q.r<=3) set.r=Math.round(q.r); if(/^(sofort|spaet|aus)$/.test(q.d)) set.d=q.d; if(/^(us|gb)$/.test(q.a)) set.a=q.a; if(/^(0\.65|0\.85|1)$/.test(q.t)) set.t=q.t;
  if(/^(traum|lofi|nacht|ohne)$/.test(q.k)) set.k=q.k; if(MV.gueltig(String(q.m))) set.m=String(q.m); if(q.f==="wechsel"||SCHEMES.some(function(x){ return x[0]===q.f; })) set.f=q.f; if(q.v>=0&&q.v<=100) set.v=+q.v; }catch(e){}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(set)); }catch(e){} }
var SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 108-8c-2.6 0-4.8 1.2-6.3 3M5 3v4.5h4.5"/></svg>',
 PREV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 5l-9 7 9 7zM5 5v14"/></svg>';
function sel(id,l,os,cls){ return '<label class="ps-f'+(cls||"")+'"><span>'+l+'</span><select id="'+id+'">'+os.map(function(o){ return '<option value="'+o[0]+'">'+esc(o[1])+'</option>'; }).join("")+'</select></label>'; }
function stp(l,id,a,b){ return '<div class="ps-f ps-an" role="group" aria-label="'+l+'"><span>'+l+'</span><div class="ps-st"><button type="button" class="ps-b" data-a="'+a+'" aria-label="'+l+': weniger">'+I.minus+'</button><output id="'+id+'"></output><button type="button" class="ps-b" data-a="'+b+'" aria-label="'+l+': mehr">'+I.plus+'</button></div></div>'; }
root.innerHTML=
'<div class="ps-hd"><div class="ps-eq" aria-hidden="true">'+Array(9).join("<i></i>")+'</div><b></b><span></span></div>'+
'<div class="ps-stage"><canvas class="ps-cv" aria-hidden="true"></canvas><div class="vv-dim" aria-hidden="true"></div>'+
'<div class="vv-w"><p class="vv-en" lang="en"></p><p class="vv-de" lang="de"></p></div>'+
'<a class="vv-duck" target="_blank" rel="noopener noreferrer" hidden></a>'+
'<div class="ps-start"><button type="button" class="ps-go" data-a="start">'+I.play+'Starten</button><button type="button" class="ps-go ps-alt" data-a="startfull">'+I.full+'Im Vollbild starten</button></div>'+
'<button type="button" class="ps-x" data-a="exit" aria-label="Vollbild beenden">'+I.x+'<span>Vollbild beenden</span></button><button type="button" class="ps-mu" data-a="mute"></button>'+
'<span class="ps-fl" aria-hidden="true"></span><p class="ps-msg" role="status"></p></div>'+
'<div class="ps-pal ps-own" id="vvOwn" role="group" aria-label="Eigene Wörter" hidden><div class="ps-ph"><b>Eigene Wörter</b><button type="button" class="ps-b" data-a="ownx" aria-label="Eigene Wörter schließen">'+I.x+'</button></div>'+
'<div class="ps-ob"><label for="vvOwnT">Tippe Wörter ein oder füge eine ganze Liste ein: ein Wort pro Zeile oder mit Komma getrennt. Im Bild erscheint immer nur ein Wort. Mit Übersetzung: router = Router</label><textarea id="vvOwnT" rows="5" maxlength="12000" spellcheck="false" placeholder="firewall\nbackup = Datensicherung\nbandwidth"></textarea>'+
'<label class="ps-ck"><input type="checkbox" id="vvSplit"><span>Auch bei Leerzeichen trennen (jedes Wort einzeln)</span></label><label class="ps-ck"><input type="checkbox" id="vvOwnM"><span>Mit den Lernfeld-Wörtern mischen</span></label>'+
'<div class="ps-or"><button type="button" class="ps-b ps-w2" data-a="ownok">Wörter anzeigen</button><button type="button" class="ps-b" data-a="owndel">Alle löschen</button><em role="status"></em></div></div></div>'+
'<div class="ps-bar"><div class="ps-rw ps-tr"><button type="button" class="ps-b" data-a="prev" aria-label="Voriges Wort" title="Voriges Wort">'+PREV+'</button><button type="button" class="ps-b" data-a="toggle" id="vvPlay"></button><button type="button" class="ps-b" data-a="next" aria-label="Nächstes Wort" title="Nächstes Wort">'+I.next+'</button>'+
'<button type="button" class="ps-b vv-again" data-a="again" title="Noch einmal hören (Taste R im Vollbild)">'+SPK+'<span>Noch einmal</span></button><div class="vv-pr" aria-hidden="true"><i></i></div>'+
'<label class="ps-f ps-v"><span>Musik</span><input type="range" id="vvVol" min="0" max="100" step="1" aria-label="Lautstärke der Musik"></label><button type="button" class="ps-b ps-w" data-a="full">'+I.full+'<span>Vollbild</span></button></div>'+
'<div class="ps-rw">'+sel("vvLF","Lernfeld",[["alle","Alle Lernfelder gemischt"]].concat(WLF,[["eigene","Eigene Wörter"]])," ps-fw")+sel("vvCat","Thema",[["","Alle Themen"]]," ps-fw")+
'<button type="button" class="ps-b ps-ow" data-a="own" id="vvOwnB" aria-expanded="false" aria-controls="vvOwn"></button>'+sel("vvOrd","Reihenfolge",[["mix","Gemischt"],["reihe","Der Reihe nach"]])+'</div>'+
'<div class="ps-rw vv-r3">'+stp("Abstand der Wörter","vvP","pless","pmore")+stp("Vorsprechen","vvR","rless","rmore")+sel("vvDe","Deutsch",[["spaet","Nach kurzer Pause"],["sofort","Sofort"],["aus","Nicht zeigen"]])+sel("vvAcc","Aussprache",[["us","Amerikanisch"],["gb","Britisch"]])+sel("vvT","Sprechtempo",[["0.65","Langsam"],["0.85","Normal"],["1","Schnell"]])+'</div>'+
'<div class="ps-rw vv-r4">'+sel("vvK","Musik",[["traum","Traumreise (ruhig)"],["lofi","Lo-fi-Beat"],["nacht","Nachtfahrt (Synthesizer)"],["ohne","Ohne Musik"]])+sel("vvM","Motiv",[]).replace("</select>",MV.optionen()+"</select>")+sel("vvF","Farben",[["wechsel","Automatischer Wechsel"]].concat(SCHEMES))+'</div></div>';
var cv=$("canvas"),stage=$(".ps-stage"),box=$(".vv-w"),en=$(".vv-en"),de=$(".vv-de"),duckA=$(".vv-duck"),msg=$(".ps-msg"),bar=$(".vv-pr i");
var fLF=$("#vvLF"),fC=$("#vvCat"),fO=$("#vvOrd"),fD=$("#vvDe"),fA=$("#vvAcc"),fT=$("#vvT"),fK=$("#vvK"),fM=$("#vvM"),fF=$("#vvF"),vol=$("#vvVol"),ownP=$("#vvOwn"),ownT=$("#vvOwnT"),ownM=$("#vvOwnM"),ownS=$("#vvSplit"),ownB=$("#vvOwnB");

/* ---------- Wörter: {e: Englisch, d: Deutsch, l: Lernfeld, c: Thema} ---------- */
var LEX=null,lexP=null,deck=[],odeck=[],hist=[],hi=-1,OKEY="psWords1",own=[],ownRaw=null;
function parseOwn(s,split){ var seen={},out=[];
  s.split(/[\n,;\t]+/).forEach(function(x){ x=x.replace(/^\s*(?:[-•*·–]|\d+[.)])\s+/,"").replace(/\s+/g," ").trim(); var ps=x.indexOf("=")<0&&(split||x.split(" ").length>6)?x.split(" "):[x];
    ps.forEach(function(y){ y=y.trim(); if(ps.length>1) y=y.replace(/^[^\w\u00C0-\u024F]+|[^\w\u00C0-\u024F+#]+$/g,""); y=y.slice(0,70); var k=y.toLowerCase(); if(y&&!/^=/.test(y)&&!seen[k]){ seen[k]=1; out.push(y); } }); });
  return out.slice(0,500); }
function readOwn(){ var r=""; try{ r=localStorage.getItem(OKEY)||""; }catch(e){ return; } if(r===ownRaw) return; ownRaw=r; own=parseOwn(r,false); odeck=[]; }
function ownItem(s){ var p=s.split(/\s*=\s*/); return {e:p[0],d:p[1]||"",l:"",c:""}; }
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.random()*(i+1)|0,x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
function loadLex(){ if(LEX||lexP) return lexP||Promise.resolve(); lexP=fetch("lexicon.json",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){ LEX={}; d.lfs.forEach(function(l){ LEX[l.id]=l; }); cats(); if(running&&!cur) next(); })
  .catch(function(){ lexP=null; if(set.w!=="eigene") say("Die Lernfeld-Wörter konnten nicht geladen werden. Bitte lade die Seite neu.",7000); }); return lexP; }
function cats(){ var l=LEX&&LEX[set.w]; fC.innerHTML='<option value="">Alle Themen</option>'+(l?l.cats.map(function(c){ return '<option value="'+esc(c.c)+'">'+esc(c.c)+'</option>'; }).join(""):""); fC.disabled=!l; if(l){ fC.value=set.c; if(fC.selectedIndex<0){ set.c=""; fC.value=""; } } }
function lexItems(){ var seen={},out=[]; (set.w==="alle"?WLF.map(function(x){ return x[0]; }):[set.w]).forEach(function(id){ var l=LEX&&LEX[id]; if(l) l.cats.forEach(function(c){ if(set.w!=="alle"&&set.c&&c.c!==set.c) return; c.t.forEach(function(t){ var k=t[0].toLowerCase(); if(!seen[k]){ seen[k]=1; out.push({e:t[0],d:t[1]||"",l:id,c:c.c}); } }); }); }); return out; }
/* Stapel: jedes Wort kommt erst wieder, wenn alle dran waren */
function fill(a){ return set.o==="mix"?shuffle(a):a.reverse(); }
function draw1(){
  if(own.length&&(set.w==="eigene"||(set.wm&&Math.random()<.4))){ if(!odeck.length) odeck=fill(own.map(ownItem)); return odeck.pop(); }
  if(set.w==="eigene") return null; if(!deck.length) deck=fill(lexItems()); return deck.pop()||null; }
function reset(){ deck=[]; odeck=[]; if(cur&&running) next(); }

/* ---------- Duck.ai ---------- */
function duck(w){ var l=WLF.filter(function(x){ return x[0]===w.l; })[0],k=l?(/^LF/.test(l[0])?"Lernfeld ":"Bereich ")+l[1]+(w.c?", Thema „"+w.c+"“":""):"";
  return "https://duck.ai/?q="+encodeURIComponent('Erkläre den englischen Begriff "'+w.e+'"'+(w.d?' (Deutsch: '+w.d+')':'')+' für die Ausbildung zum Fachinformatiker / zur Fachinformatikerin.'+(k?' Kontext: '+k+'.':'')+
  ' Antworte sehr knapp, ohne Einleitung und ohne Schlusssatz, genau in diesem Aufbau: 1. Definition: ein einziger kurzer, einfacher Satz auf Englisch, darunter derselbe Satz auf Deutsch. 2. Example sentences: genau fünf kurze englische Beispielsätze, nummeriert, jeder mit dem Begriff "'+w.e+'". '+
  (k?'Jeder Satz zeigt eine typische Situation aus dem IT-Beruf, die zu diesem Lernfeld oder Bereich passt.':'Jeder Satz zeigt eine typische Situation aus dem IT-Beruf und passt zu einem Lernfeld der Fachinformatiker-Ausbildung (LF1 bis LF12). Nenne das Lernfeld in Klammern hinter dem Satz.')+' Sprachniveau A2–B1, fachlich korrekt.'); }

/* ---------- Stimme ---------- */
var voices=[],speaking=false,tok=0,guard=0;
function getV(){ try{ voices=speechSynthesis.getVoices()||[]; }catch(e){} }
if(TTS){ getV(); if(speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged",getV); }
function voiceFor(){ var re=set.a==="gb"?/^en[-_]GB/i:/^en[-_]US/i,c=voices.filter(function(v){ return re.test(v.lang); }); return c.filter(function(v){ return /natural|google|samantha|aria|daniel|sonia/i.test(v.name); })[0]||c[0]||null; }
/* Zusätze in Klammern und Schrägstriche nicht mitsprechen */
function spoken(s){ return s.replace(/\s*\([^)]*\)/g,"").replace(/\s*\/\s*/g," ").trim()||s; }
function hush(){ tok++; speaking=false; clearTimeout(guard); if(TTS) try{ speechSynthesis.cancel(); }catch(e){} duckMusic(); }
function speak(s){ if(!TTS||set.s) return; hush(); var my=tok,u=new SpeechSynthesisUtterance(spoken(s)),v=voiceFor(); u.lang=set.a==="gb"?"en-GB":"en-US"; if(v) u.voice=v; u.rate=+set.t;
  function done(){ if(my!==tok) return; speaking=false; clearTimeout(guard); duckMusic(); }
  u.onend=done; u.onerror=done; speaking=true; duckMusic(); guard=setTimeout(done,7000); speak.u=u; try{ speechSynthesis.speak(u); }catch(e){ done(); } }

/* ---------- Ablauf ---------- */
/* Aussehen (vv-k-…) und Auftritt (vv-p-…) des Worts passend zum Motiv; Farbe aus dem Farbschema */
var lookC="",lookN=0;
function look(){ var o=MV.LISTE[nx],cs=shown[3].split(" ").map(rgb).filter(function(c){ return Math.max(c[0],c[1],c[2])>.55; }),c=cs.length?cs[lookN++%cs.length]:[0,.7,.8],m=Math.max(c[0],c[1],c[2]);
  box.style.setProperty("--vc",c.map(function(x){ return Math.round(x/m*255); }).join(",")); var k="vv-k-"+o.w+" vv-p-"+(o.p||"treiben"); if(k!==lookC){ if(lookC) lookC.split(" ").forEach(function(x){ root.classList.remove(x); }); k.split(" ").forEach(function(x){ root.classList.add(x); }); lookC=k; } }
var cur=null,age=0,said=0,rest=0,phase="aus",running=false;
function gapLen(){ return Math.max(1.2,set.p*.22); }
function visLen(){ return set.p-gapLen(); }
function show(w){ look(); cur=w; age=0; said=0; phase="an"; hush(); en.textContent=w.e; de.textContent=w.d||"\u00a0"; box.classList.remove("on","de"); fit(); void box.offsetWidth; box.classList.add("on"); if(set.d==="sofort"&&w.d) box.classList.add("de");
  duckA.href=duck(w); duckA.innerHTML='<b lang="en">'+esc(w.e)+'</b><span>Definition + 5 Sätze bei Duck.ai ↗</span>'; duckA.hidden=false; }
function hide(){ phase="aus"; rest=0; box.classList.remove("on"); }
function next(){ if(hi<hist.length-1) show(hist[++hi]); else { var w=draw1(); if(!w){ cur=null; box.classList.remove("on"); if(set.w==="eigene"){ stop(); ownPanel(true); } return; } hist.push(w); if(hist.length>300) hist.shift(); hi=hist.length-1; show(w); list(); } }
function prev(){ if(hi>0) show(hist[--hi]); else if(cur) show(cur); }
function flow(dt){
  if(!cur) return;
  if(phase==="an"){ age+=dt; var v=visLen(),n=TTS&&!set.s?set.r:0;
    if(said<n&&!speaking&&age>=INN*.7+said*Math.max(1.4,(v-1)/set.r)){ said++; speak(cur.e); }
    if(set.d==="spaet"&&cur.d&&age>=Math.max(1.8,v*.45)&&said>0) box.classList.add("de"); else if(set.d==="spaet"&&cur.d&&!n&&age>=v*.45) box.classList.add("de");
    if(age>=v-OUT&&said>=n&&!speaking) hide();
  } else { rest+=dt; if(rest>=OUT+gapLen()) next(); }
  bar.style.transform="scaleX("+(phase==="an"?Math.min(1,age/Math.max(.1,visLen()-OUT)):Math.max(0,1-rest/(OUT+gapLen()))).toFixed(3)+")";
}
/* Schriftgröße: so groß wie möglich, längstes Wort passt in die Zeile */
function fit(){ var w=stage.clientWidth,h=stage.clientHeight; if(!w||!cur) return; var f=Math.min(w*.13,h*.27,190),k=0; box.style.fontSize=f+"px"; while(k++<40&&f>18&&(en.scrollWidth>en.clientWidth+1||de.scrollWidth>de.clientWidth+1||box.offsetHeight>h*.56)){ f*=.93; box.style.fontSize=f+"px"; } }
function list(){ if(!rec) return; var a=hist.slice(-20).reverse(); rec.innerHTML=a.length?'<h2>Zuletzt gezeigt</h2><ul>'+a.map(function(w){ return '<li><p><b lang="en">'+esc(w.e)+'</b>'+(w.d?' = '+esc(w.d):'')+'</p>'+(TTS?'<button type="button" class="btn" data-say="'+esc(w.e)+'" aria-label="'+esc(w.e)+' anhören">Anhören</button>':'')+'<a class="btn" href="'+esc(duck(w))+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(w.e)+': Definition und fünf Beispielsätze bei Duck.ai (neuer Tab)">Duck.ai ↗</a></li>'; }).join("")+'</ul>':""; }
if(rec) rec.addEventListener("click",function(e){ var b=e.target.closest("[data-say]"); if(b){ stop(); var s=set.s; set.s=false; speak(b.getAttribute("data-say")); set.s=s; } else if(e.target.closest("a")) stop(); });

/* ---------- Bild ---------- */
var gl=null,maler=null,stapel=MV.Stapel(),tex,ptex,ztex,ready=false,dead=false,scale=1,spec=new Uint8Array(64),smooth=new Float32Array(64),lev=[.3,.3,.3],pbytes=new Uint8Array(768),pc,pt,pb,ptb,shown,colHeld=0,Q=new Float32Array(48),K=new Float32Array(48);
var t=20+Math.random()*200,hue=Math.random(),sc=MV.wechsel(set.m)?stapel(set.m,-1):+set.m,nx=sc,mix=0,held=0,raf=0,last=0,slow=0,fd=null;
function rgb(h){ return [1,3,5].map(function(i){ return parseInt(h.substr(i,2),16)/255; }); }
function scheme(x,now){ shown=x; pt=P.ramp(x[3].split(" ")); ptb=rgb(x[2]); if(!pc||now){ pc=new Float32Array(pt); pb=ptb.slice(); } colHeld=0; }
function anyS(){ var o=SCHEMES.filter(function(x){ return x!==shown; }); return o[Math.random()*o.length|0]; }
function setup(){
  if(ready||dead) return ready;
  try{ gl=cv.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power"}); }catch(e){}
  if(!gl){ dead=true; root.classList.add("ps-nogl"); return false; }
  try{
    maler=MV.Maler(gl); maler.ok(0);
    var mk=function(wrap){ var x=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,x); [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,wrap],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(o){ gl.texParameteri(gl.TEXTURE_2D,o[0],o[1]); }); return x; };
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1); tex=mk(gl.CLAMP_TO_EDGE); ptex=mk(gl.REPEAT); ztex=mk(gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4)); ready=true;
  }catch(e){ dead=true; root.classList.add("ps-nogl"); console.warn("Vocab Visualizer:",e); }
  return ready;
}
cv.addEventListener("webglcontextlost",function(e){ e.preventDefault(); ready=false; });
cv.addEventListener("webglcontextrestored",function(){ if(setup()) draw(); });
function size(){ var w=cv.clientWidth,h=cv.clientHeight; if(!w||!h) return; var d=Math.min(window.devicePixelRatio||1,1.5),px=w*h*d*d,max=1300000; if(px>max) d*=Math.sqrt(max/px); d*=scale; w=Math.max(2,Math.round(w*d)); h=Math.max(2,Math.round(h*d)); if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; } }
function draw(){
  if(!ready) return; size(); gl.viewport(0,0,cv.width,cv.height); for(var i=0;i<768;i++) pbytes[i]=pc[i]+.5;
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,ptex); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,256,1,0,gl.RGB,gl.UNSIGNED_BYTE,pbytes);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D,ztex);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tex); gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,64,1,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,spec);
  maler.male(sc,nx,mix*mix*(3-2*mix),function(l){ gl.uniform1i(l.S,0); gl.uniform1i(l.P,1); gl.uniform1i(l.Z,2); gl.uniform3f(l.G,pb[0],pb[1],pb[2]); gl.uniform2f(l.R,cv.width,cv.height); gl.uniform1f(l.T,t); gl.uniform1f(l.B,lev[0]); gl.uniform1f(l.M,lev[1]); gl.uniform1f(l.H,lev[2]); gl.uniform1f(l.U,hue);
    gl.uniform1i(l.N,0); gl.uniform1f(l.V,0); gl.uniform4fv(l.Q,Q); gl.uniform4fv(l.K,K); });
}
function listen(dt){ var i,real=an&&set.k!=="ohne"&&running; if(real){ if(!fd) fd=new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(fd); }
  for(i=0;i<64;i++){ var v=real?Math.min(1,fd[Math.floor(1+Math.pow(i/63,2)*(fd.length*.42))]/255*(1+i/90)):.38+.24*Math.sin(t*.9+i*.35)*Math.sin(t*.37+i*.11); smooth[i]+=(v-smooth[i])*Math.min(1,dt*(v>smooth[i]?7:2.6)); spec[i]=Math.max(0,Math.min(255,smooth[i]*255)); }
  [[0,10],[10,34],[34,64]].forEach(function(g,k){ var s=0; for(var j=g[0];j<g[1];j++) s+=smooth[j]; s/=g[1]-g[0]; lev[k]+=(s-lev[k])*Math.min(1,dt*4); }); }
var eq=[].map.call(root.querySelectorAll(".ps-eq i"),function(e,i){ var h=[.35,.6,.9,.55,.75,.45,.65,.3][i]; e.style.transform="scaleY("+h+")"; return {e:e,i:i,v:h}; }),hdB=$(".ps-hd b"),hdS=$(".ps-hd span"),hdT="";
function head(){ var o=fLF.options[fLF.selectedIndex],a=(o?o.text:"")+(set.c&&!fC.disabled?" · "+set.c:""),b=SCENES[sc]; if(a+b!==hdT){ hdT=a+b; hdB.textContent=a; hdS.textContent=b; } }
function frame(now){
  raf=requestAnimationFrame(frame); var raw=(now-last)/1000,dt=Math.min(.1,raw); last=now;
  if(raw<.5){ slow=slow*.95+raw*.05; if(slow>.034&&scale>.4){ scale*=.85; slow=.02; } }
  t+=dt*(calm?.25:.8)*(.75+.5*lev[0]); hue+=dt*.004;
  if(nx!==sc){ if(mix>0||maler.da(nx)) mix+=dt/FADE; if(mix>=1){ schaerfe[sc]=scale; sc=nx; mix=0; held=0; scale=schaerfe[sc]||1; slow=.02; } } else if(MV.wechsel(set.m)){ held+=dt; if(held>CHANGE) nx=stapel(set.m,sc); }
  if(set.f==="wechsel"){ colHeld+=dt; if(colHeld>CHANGE*1.3) scheme(anyS()); }
  var k=Math.min(1,dt*2.2),i; for(i=0;i<768;i++) pc[i]+=(pt[i]-pc[i])*k; for(i=0;i<3;i++) pb[i]+=(ptb[i]-pb[i])*k;
  listen(dt); draw(); if(!calm&&!isFull()){ head(); eq.forEach(function(b){ var v=Math.min(1,.16+1.1*(smooth[4+b.i*5]||0)); b.v+=(v-b.v)*.12; b.e.style.transform="scaleY("+b.v.toFixed(3)+")"; }); }
  flow(Math.min(.5,raw));
}

/* ---------- Musik (Klänge wie in screensaver.js) ---------- */
var ac=null,an=null,vg=null,bus=null,rev=null,del=null,grp=null,timer=0,step=0,when=0,seed=Math.random()*1e9|0,rs=1,st=0;
function audio(){
  if(ac) return true; var AC=window.AudioContext||window.webkitAudioContext; if(!AC) return false; try{ ac=new AC(); }catch(e){ return false; }
  bus=ac.createGain(); an=ac.createAnalyser(); an.fftSize=1024; an.smoothingTimeConstant=.6; an.minDecibels=-85; an.maxDecibels=-18; vg=ac.createGain(); vg.gain.value=0; var lim=ac.createDynamicsCompressor(); lim.threshold.value=-14; lim.ratio.value=8;
  bus.connect(an); bus.connect(lim); lim.connect(vg); vg.connect(ac.destination);
  rev=ac.createConvolver(); var n=ac.sampleRate*3.2|0,ir=ac.createBuffer(2,n,ac.sampleRate); for(var c=0;c<2;c++){ var d=ir.getChannelData(c),lp=0; for(var i=0;i<n;i++){ lp+=((Math.random()*2-1)-lp)*.35; d[i]=lp*Math.pow(1-i/n,2.6); } } rev.buffer=ir; var rg=ac.createGain(); rg.gain.value=.8; rev.connect(rg); rg.connect(bus);
  del=ac.createDelay(1.5); var fb=ac.createGain(); fb.gain.value=.38; del.connect(fb); fb.connect(del); var dg=ac.createGain(); dg.gain.value=.4; del.connect(dg); dg.connect(bus); dg.connect(rev); return true; }
/* beim Vorsprechen wird die Musik leiser */
function duckMusic(){ if(!ac) return; var v=set.v/100; vg.gain.cancelScheduledValues(ac.currentTime); vg.gain.setTargetAtTime(running&&!set.s&&set.k!=="ohne"?v*v*1.1*(speaking?.3:1):0,ac.currentTime,speaking?.08:.35); }
function hz(m){ return 440*Math.pow(2,(m-69)/12); }
function voice(f,at,len,type,g,o){
  o=o||{}; var a=o.a||.01,r=o.r||.3,e=ac.createGain(),fl=ac.createBiquadFilter(),end=at+len+r;
  fl.type="lowpass"; fl.frequency.setValueAtTime(o.cut||2000,at); if(o.cut2) fl.frequency.linearRampToValueAtTime(o.cut2,at+len);
  e.gain.setValueAtTime(0,at); e.gain.linearRampToValueAtTime(g,at+a); if(o.pluck) e.gain.exponentialRampToValueAtTime(.0008,end); else { e.gain.setValueAtTime(g,at+Math.max(a,len)); e.gain.linearRampToValueAtTime(0,end); }
  (o.det||[0]).forEach(function(d){ var s=ac.createOscillator(); s.type=type; s.frequency.value=f; s.detune.value=d; s.connect(fl); s.start(at); s.stop(end+.05); });
  fl.connect(e); e.connect(grp.dry); if(o.rev){ e.connect(grp.rev); } if(o.del){ e.connect(grp.del); }
}
var nb=null;
function noise(at,len,g,type,f){ if(!nb){ nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); var d=nb.getChannelData(0); for(var i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
  var s=ac.createBufferSource(),fl=ac.createBiquadFilter(),e=ac.createGain(); s.buffer=nb; fl.type=type; fl.frequency.value=f; e.gain.setValueAtTime(g,at); e.gain.exponentialRampToValueAtTime(.0005,at+len); s.connect(fl); fl.connect(e); e.connect(grp.dry); s.start(at,Math.random()*.5,len+.05); }
function kick(at,g){ var s=ac.createOscillator(),e=ac.createGain(); s.frequency.setValueAtTime(110,at); s.frequency.exponentialRampToValueAtTime(42,at+.13); e.gain.setValueAtTime(g,at); e.gain.exponentialRampToValueAtTime(.001,at+.38); s.connect(e); e.connect(grp.dry); s.start(at); s.stop(at+.42); }
function rnd(){ rs=rs+0x6D2B79F5|0; var x=Math.imul(rs^rs>>>15,1|rs); x=x+Math.imul(x^x>>>7,61|x)^x; return ((x^x>>>14)>>>0)/4294967296; }
function rpick(a){ return a[rnd()*a.length|0]; }
function tick(k,n,at,d){
  rs=seed+Math.imul(n+1,2654435761)|0;
  var m=MOODS[k],span=16*m.bars,q=n%16,c=m.c[Math.floor(n/span)%m.c.length],len=span*d,first=n%span===0;
  if(k==="traum"){
    if(first){ c.slice(1).forEach(function(x){ voice(hz(x),at,len*.8,"sawtooth",.028,{a:2.4,r:3,cut:420,cut2:1150,det:[-7,6],rev:1}); }); voice(hz(c[0]-12),at,len*.85,"sine",.2,{a:1.2,r:2}); }
    if(q%4===0&&rnd()<.5) voice(hz(rpick(m.s)),at,.1,"sine",.1,{r:2.4,pluck:1,cut:4000,rev:1,del:1});
    if(q%8===6&&rnd()<.35) voice(hz(rpick(m.s)+12),at,.1,"triangle",.035,{r:2,pluck:1,rev:1,del:1});
  }else if(k==="lofi"){
    var sw=q%2?d*.28:0; at+=sw;
    if(first||(q===10&&rnd()<.6)) c.slice(1).forEach(function(x,i){ voice(hz(x),at+i*.012,.2,"triangle",first?.075:.045,{r:2.2,pluck:1,cut:1500,det:[-4,4],rev:1}); });
    if(q===0||q===7||q===10) voice(hz(c[0]-12),at,d*2.4,"triangle",.24,{a:.015,r:.15,cut:380});
    if(q===0||q===10) kick(at,.5); if(q===4||q===12){ noise(at,.17,.13,"bandpass",1700); }
    if(q%2===0) noise(at,.04,q%4===2?.055:.03,"highpass",7500);
    if(q%4===2&&rnd()<.4) voice(hz(rpick(m.s)),at,.1,"sine",.085,{r:1.1,pluck:1,rev:1,del:1});
  }else{
    if(first) c.slice(1).forEach(function(x){ voice(hz(x),at,len*.9,"sawtooth",.022,{a:1,r:1.2,cut:600,cut2:1700,det:[-9,8],rev:1}); });
    if(q%2===0) voice(hz(c[0]-12),at,d*1.3,"sawtooth",.11,{r:.1,cut:q%8===0?620:360});
    var ar=[1,2,3,4,3,2]; voice(hz(c[ar[n%6]]+12),at,.05,"square",.022,{r:.35,pluck:1,cut:1300+900*Math.sin(n/40),del:1,rev:1});
    if(q%8===0) kick(at,.42); if(q===4||q===12) noise(at,.22,.07,"bandpass",1500);
    if(q===0&&rnd()<.55) voice(hz(rpick(m.s)),at,d*5,"sawtooth",.035,{a:.08,r:1.4,cut:1600,det:[-5,5],rev:1,del:1});
  }
}

function endG(){ clearInterval(timer); timer=0; if(!grp) return; var g=grp; grp=null; [g.dry,g.rev,g.del].forEach(function(x){ x.gain.setTargetAtTime(0,ac.currentTime,.25); }); setTimeout(function(){ [g.dry,g.rev,g.del].forEach(function(x){ x.disconnect(); }); },1600); }
function sound(){
  clearTimeout(st);
  if(set.k==="ohne"||!running){ if(ac){ duckMusic(); endG(); st=setTimeout(function(){ if(!running||set.k==="ohne") ac.suspend().catch(function(){}); },1800); } return; }
  if(!audio()) return; if(ac.state!=="running") ac.resume().catch(function(){});
  endG(); var k=set.k,m=MOODS[k],d=60/m.bpm/4,sp=16*m.bars; grp={dry:ac.createGain(),rev:ac.createGain(),del:ac.createGain()}; grp.dry.connect(bus); grp.rev.connect(rev); grp.del.connect(del); del.delayTime.setTargetAtTime(Math.min(1.4,d*3),ac.currentTime,.05);
  step=Math.floor(step/sp)*sp; when=ac.currentTime+.12;
  timer=setInterval(function(){ if(ac.state!=="running") return; if(when<ac.currentTime) when=ac.currentTime+.05; while(when<ac.currentTime+.6){ tick(k,step++,when,d); when+=d; } },120); duckMusic();
}

/* ---------- Bedienung ---------- */
var mt=0,it=0,ct=0,fl=$(".ps-fl"),muB=$(".ps-mu");
function say(s,ms){ clearTimeout(mt); msg.textContent=s; msg.classList.toggle("on",!!s); if(s&&ms) mt=setTimeout(function(){ msg.classList.remove("on"); },ms); }
function start(){ if(running) return; readOwn(); if(set.w==="eigene"&&!own.length){ ownPanel(true); return; }
  running=true; root.classList.add("ps-on"); setup(); last=performance.now(); slow=.016; raf=requestAnimationFrame(frame); sound(); ui(); wake();
  if(!TTS) say("Dieser Browser hat keine Sprachausgabe. Die Wörter erscheinen ohne Stimme.",7000);
  if(cur){ if(phase==="an"&&speech0){ said=Math.max(0,said-1); } speech0=false; } else { if(set.w!=="eigene") loadLex(); if(LEX||set.w==="eigene") next(); } }
var speech0=false; /* beim Anhalten war die Stimme mitten im Wort */
function stop(){ if(!running) return; speech0=speaking; running=false; cancelAnimationFrame(raf); hush(); sound(); ui(); }
function toggle(){ if(page.hidden) return; running?stop():start(); fl.innerHTML=running?I.play:I.pause; fl.classList.remove("on"); void fl.offsetWidth; fl.classList.add("on"); }
function ui(){ var b=$("#vvPlay"); b.innerHTML=running?I.pause:I.play; b.setAttribute("aria-label",running?"Pause":"Starten"); b.title=running?"Pause":"Starten"; root.classList.toggle("ps-run",running); if(!running) wake();
  $("#vvP").textContent=set.p+" s"; $("#vvR").textContent=set.r+"×"; [["pless",set.p<=PMIN],["pmore",set.p>=PMAX],["rless",set.r<=1],["rmore",set.r>=3]].forEach(function(x){ $('[data-a="'+x[0]+'"]').setAttribute("aria-disabled",x[1]); });
  var l=set.s?"Ton einschalten":"Ton ausschalten"; muB.innerHTML=set.s?I.stumm:I.ton; muB.setAttribute("aria-label",l); muB.title=l+" (Taste T im Vollbild)"; muB.classList.toggle("off",set.s); vol.disabled=set.k==="ohne";
  ownB.textContent=own.length?"Eigene Wörter ("+own.length+")":"+ Eigene Wörter"; head(); }
function mute(){ set.s=!set.s; save(); if(set.s) hush(); else if(cur&&phase==="an") said=0; duckMusic(); ui(); }
function again(){ if(!cur) return; if(phase!=="an") show(cur); if(running){ said=Math.max(said,1); speak(cur.e); } else { box.classList.add("on"); speak(cur.e); } if(set.s) say("Der Ton ist aus.",2000); }
function move(f){ f(); if(!running&&cur) speak(cur.e); }
function setP(d){ set.p=Math.max(PMIN,Math.min(PMAX,set.p+d)); save(); ui(); if(isFull()) say("Alle "+set.p+" Sekunden ein Wort",1500); }
function isFull(){ return root.classList.contains("ps-full"); }
function wake(){ root.classList.remove("ps-idle"); clearTimeout(it); if(running&&isFull()&&ownP.hidden) it=setTimeout(function(){ root.classList.add("ps-idle"); },3500); }
function fsEl(){ return document.fullscreenElement||document.webkitFullscreenElement||null; }
function refit(){ setTimeout(function(){ fit(); if(!running) draw(); },80); }
function full(on){ if(on===isFull()) return; root.classList.toggle("ps-full",on); document.documentElement.classList.toggle("ps-lock",on);
  try{ if(on){ var rq=root.requestFullscreen||root.webkitRequestFullscreen,p=rq&&rq.call(root); if(p&&p.catch) p.catch(function(){}); say("Klick ins Bild: Pause und weiter. Esc oder „Vollbild beenden“ bringt dich zurück.",5000); }
    else { say(""); if(fsEl()===root){ var x=(document.exitFullscreen||document.webkitExitFullscreen).call(document); if(x&&x.catch) x.catch(function(){}); } } }catch(e){}
  wake(); refit(); }
function fsc(){ if(!fsEl()&&isFull()) full(false); refit(); }
document.addEventListener("fullscreenchange",fsc); document.addEventListener("webkitfullscreenchange",fsc);
root.addEventListener("click",function(e){
  if(e.target.closest(".vv-duck")){ stop(); return; }
  var b=e.target.closest("[data-a]"); if(!b){ if(e.target.closest(".ps-stage")){ clearTimeout(ct); if(!ownP.hidden) ownPanel(false); else if(e.detail<2) ct=setTimeout(toggle,e.pointerType==="touch"?0:230); } return; }
  switch(b.getAttribute("data-a")){ case "start": start(); break; case "startfull": full(true); start(); break; case "toggle": running?stop():start(); break; case "next": cur?move(next):start(); break; case "prev": move(prev); break; case "again": again(); break; case "mute": mute(); if(e.detail) b.blur(); break; case "full": full(!isFull()); break; case "exit": full(false); break;
    case "pless": setP(-1); break; case "pmore": setP(1); break; case "rless": case "rmore": set.r=Math.max(1,Math.min(3,set.r+(b.getAttribute("data-a")==="rmore"?1:-1))); save(); ui(); break;
    case "own": ownPanel(ownP.hidden); break; case "ownx": ownPanel(false); break; case "ownok": ownOk(); break; case "owndel": ownT.value=""; store(); if(set.w==="eigene"){ stop(); setLF("alle"); } ownT.focus(); break; }
});
stage.addEventListener("dblclick",function(e){ if(!e.target.closest("button,a")){ clearTimeout(ct); full(!isFull()); } });
["pointermove","pointerdown","keydown","focusin"].forEach(function(n){ root.addEventListener(n,wake); });
root.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!ownP.hidden){ e.preventDefault(); e.stopPropagation(); ownPanel(false); } });
document.addEventListener("keydown",function(e){
  if(!isFull()) return; wake(); if(e.key==="Escape"){ e.preventDefault(); full(false); return; }
  if(/^(SELECT|INPUT|BUTTON|TEXTAREA|A)$/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey) return; var k=e.key.toLowerCase(),f={" ":toggle,arrowright:function(){ move(next); },arrowleft:function(){ move(prev); },arrowup:function(){ setP(1); },arrowdown:function(){ setP(-1); },r:again,t:mute,d:function(){ if(!duckA.hidden) duckA.click(); }}[k]; if(f&&(cur||k===" "||k==="t")){ e.preventDefault(); if(!e.repeat||k.indexOf("arrow")===0) f(); }
});
function setLF(v){ set.w=v; set.c=""; fLF.value=v; save(); cats(); reset(); ui(); if(!LEX&&v!=="eigene") loadLex(); }
fLF.addEventListener("change",function(){ readOwn(); setLF(fLF.value); if(set.w==="eigene"&&!own.length) ownPanel(true); });
fC.addEventListener("change",function(){ set.c=fC.value; save(); reset(); head(); });
fO.addEventListener("change",function(){ set.o=fO.value; save(); deck=[]; odeck=[]; });
fD.addEventListener("change",function(){ set.d=fD.value; save(); box.classList.toggle("de",set.d==="sofort"&&!!cur&&!!cur.d); });
fA.addEventListener("change",function(){ set.a=fA.value; save(); if(TTS&&voices.length&&!voiceFor()) say("Auf diesem Gerät ist diese Stimme nicht installiert. Es spricht eine andere englische Stimme.",6000); });
fT.addEventListener("change",function(){ set.t=fT.value; save(); });
fK.addEventListener("change",function(){ set.k=fK.value; save(); ui(); sound(); });
fM.addEventListener("change",function(){ set.m=fM.value; held=0; save(); if(!MV.wechsel(set.m)||(set.m!=="auto"&&MV.LISTE[nx].g!==+set.m.slice(1))){ nx=MV.wechsel(set.m)?stapel(set.m,nx):+set.m; mix=0; if(ready) maler.vor(nx); if(!running){ sc=nx; draw(); look(); } } });
fF.addEventListener("change",function(){ set.f=fF.value; save(); scheme(pickS(),!running); if(!running) draw(); });
vol.addEventListener("input",function(){ set.v=+vol.value; save(); duckMusic(); });
function pickS(){ return set.f==="wechsel"?anyS():SCHEMES.filter(function(x){ return x[0]===set.f; })[0]||SCHEMES[0]; }

/* eigene Wörter */
function store(){ own=parseOwn(ownT.value,ownS.checked); odeck=[]; ownRaw=own.join("\n"); try{ own.length?localStorage.setItem(OKEY,ownRaw):localStorage.removeItem(OKEY); }catch(e){} try{ window.dispatchEvent(new Event("bw:own")); }catch(e){} if(!own.length) set.wm=false; save(); ui(); count(); }
function count(){ $(".ps-or em").textContent=own.length?own.length+(own.length===1?" Wort":" Wörter"):""; }
function ownOk(){ store(); if(!own.length){ $(".ps-or em").textContent="Bitte gib zuerst ein Wort ein."; ownT.focus(); return; } set.wm=ownM.checked; hist=hist.slice(0,hi+1); ownPanel(false); setLF(set.wm?(set.w==="eigene"?"alle":set.w):"eigene"); if(!running) { cur=null; start(); } }
function ownPanel(on){ if(on===!ownP.hidden) return; if(on){ readOwn(); ownT.value=own.join("\n"); ownM.checked=set.wm; count(); root.style.setProperty("--ps-bh",$(".ps-bar").offsetHeight+"px"); } else if(ownP.contains(document.activeElement)) ownB.focus({preventScroll:true}); ownP.hidden=!on; ownB.setAttribute("aria-expanded",on?"true":"false"); root.classList.toggle("ps-po",on); if(on) ownT.focus({preventScroll:true}); wake(); }

/* Seite verlassen oder Tab wechseln: anhalten */
function route(){ if(page.hidden){ ownPanel(false); full(false); stop(); hush(); } else { readOwn(); ui(); loadLex(); if(!running&&setup()){ listen(1); draw(); } } }
new MutationObserver(route).observe(page,{attributes:true,attributeFilter:["hidden"]});
document.addEventListener("visibilitychange",function(){ if(document.hidden) stop(); });
if(window.ResizeObserver){ var ro=new ResizeObserver(function(){ fit(); if(!running&&!page.hidden) draw(); }); ro.observe(stage); }
if(document.fonts&&document.fonts.load) document.fonts.load("700 90px Outfit").then(fit).catch(function(){});
fLF.value=set.w; fO.value=set.o; fD.value=set.d; fA.value=set.a; fT.value=set.t; fK.value=set.k; fM.value=set.m; fF.value=set.f; vol.value=set.v; readOwn(); if(set.w==="eigene"&&!own.length){ set.w="alle"; fLF.value="alle"; }
scheme(pickS(),true); cats(); ui(); route();
window.VocabViz={state:function(){ return {run:running,cur:cur,phase:phase,age:age,said:said,speaking:speaking,hist:hist.length,own:own,scale:scale,scene:sc}; },duck:duck,zeige:function(w){ stop(); root.classList.add("ps-on"); show(w); box.classList.add("de"); draw(); }};
})();
