/* IT English Learning Gateway – Arbeitsblätter (#arbeitsblatt, root #wsApp)
   Drei Wege zum Arbeitsblatt: LIVE am Bildschirm (mit Prüfung und „Meine Arbeit speichern“), Word-Datei, PDF-Datei.
   Inhalte: Wortschatz (vocab.json, vocab-topics.json, lexicon.json) und Grammatik (alle Units der Grammatik-Seite; Aufgaben in grammar-ws.json,
   wird erst geladen, wenn jemand Grammatik wählt). Beides lässt sich in einem Arbeitsblatt mischen.
   Teilen: der Link endet auf einen einfachen Namen (#ab-…). Nur solche Namen kommen bei claude.ai bis zur Seite durch;
   der frühere Link (#arbeitsblatt?c=…) kam dort nie an. Alte Links werden außerhalb von claude.ai weiter gelesen.
   Dateien: Speichern läuft über claude.use("downloads") (Bestätigungsfenster; erlaubt .docx und .pdf, nicht .doc), PDF über jsPDF 4.2.1 von cdn.jsdelivr.net (wird erst bei Bedarf geladen). */
(function(){
"use strict";
var app=document.getElementById("wsApp"); if(!app) return;
var ESS=null, TOP=null, applied="", DOC=null;
var S={src:{}, types:{match:true,gap:true,de2en:false,en2de:false,tgap:false,gmc:false,ggap:false}, n:10, seed:0, key:true, txt:null, mode:"live"};
var LV=null;            /* LIVE: {name, ans:{"ei:ii":wert}, checked, tries} */
var DL={st:"",msg:""};  /* Status der Download-Box */
var NOTE="";            /* Hinweis über dem Generator (z. B. ungültiger Link) */
var srcHost=null, LKEY="wsLive1";

/* ---------- kleine Helfer ---------- */
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
function rng(seed){ var a=seed>>>0; return function(){ a=(a+0x6D2B79F5)>>>0; var t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
function shuf(a,r){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(r()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function newSeed(){ S.seed=Math.floor(Math.random()*2000000000)+1; }
function L(i){ return String.fromCharCode(65+i); }
function hasText(){ return !!(S.txt&&S.txt.text&&window.TextGen); }
function ensureHost(){
  if(srcHost||!window.SourceUpload) return;
  srcHost=document.createElement("div");
  window.SourceUpload.mount(srcHost,{lang:"de",full:true,onChange:function(r){
    var had=hasText(); S.txt=r; var now=hasText();
    if(now&&!had) S.types.tgap=true; if(!now){ S.types.tgap=false; if(S.n>15) S.n=10; }
    if(DOC) return;
    if(had!==now){ render(false); if(now){ var rb=document.getElementById("wsTxtInfo"); if(rb&&rb.scrollIntoView) rb.scrollIntoView({behavior:"smooth",block:"center"}); } } else { var i=document.getElementById("wsTxtInfo"); if(i) i.innerHTML=txtInfo(); var b=app.querySelector('[data-act="make"]'); if(b) b.disabled=!canMake(); }
  }});
}
function tgapOn(){ return !!(S.types.tgap&&hasText()); }
var GC={k:"",v:[]};
function gapAll(){ if(!hasText()) return []; var t=S.txt.text, k=t.length+"|"+t.slice(0,40)+t.slice(-40)+"|"+(S.seed||1); if(GC.k!==k) GC={k:k,v:window.TextGen.makeGaps(t,1000,S.seed||1)}; return GC.v; }
function tgapItems(){ return tgapOn()?gapAll().slice(0,S.n):[]; }
function txtInfo(){
  var av=gapAll().length, mk=Math.min(av,S.n), nm=(S.txt.names||[]).join(", ");
  return '<b>✓ Deine Datei ist geladen</b> ('+esc(nm)+', '+S.txt.text.length.toLocaleString("de-DE")+' Zeichen). Der Lückentext entsteht aus dem gesamten Inhalt.'
    +'<br>Aus deiner Datei lassen sich bis zu <b>'+av+'</b> Lückensätze bilden'+(S.n>av?'. Mehr als '+av+' sind nicht möglich, du bekommst <b>'+mk+'</b>':'; du erhältst <b>'+mk+'</b>')+'.'+(function(){var x=gapAll().slice(0,mk).filter(function(g){return g.loose;}).length; return x?' <small>('+x+' davon stammen aus kurzen Zeilen ohne ganzen Satz. Prüfe diese Aufgaben besonders.)</small>':'';})()
    +'<ol class="tb-steps"><li>Lass oben „Lückentext aus meinem Text“ angekreuzt (oder wähle weitere Übungen).</li><li>Wähle die Anzahl der Aufgaben (bis 100).</li><li><b>Klicke auf den großen Button direkt darunter.</b></li></ol>';
}
var TYPES=[["match","Zuordnung Englisch – Deutsch"],["gap","Lückentext mit Wortkasten"],["de2en","Übersetzen Deutsch → Englisch"],["en2de","Übersetzen Englisch → Deutsch"]];
var TG=["tgap","Lückentext aus meinem Text"];
var TCODE={match:"m",gap:"g",de2en:"d",en2de:"e",gmc:"c",ggap:"f"};
/* ---------- Grammatik: Units kommen von der Grammatik-Seite (window.GWGrammar aus index.html), Aufgaben aus grammar-ws.json ---------- */
var GWG=window.GWGrammar||null, GR=null, GRP=null, GAC=null, GP="Grammatik · ";
var GTYPES=[["gmc","Grammatik: Multiple Choice (A–D)"],["ggap","Grammatik: Lückensätze"]];
/* Zeitformen: dieselben 22 wie im Zeitformen (window.GWTense aus tensetrainer.js); die Sätze werden erzeugt, nicht geladen */
var GZ=GP+"Zeitformen · alle 22", TC={k:"",v:{}};
function TT(){ return window.GWTense||null; }
function needsGR(){ return gsel().some(function(a){return !a.z;}); }
/* Lernfelder für die Zeitformen-Sätze: die Lernfelder der gewählten Themen, sonst alle */
function tenseLfs(){ var T=TT(), m={}, o=[]; if(!T) return o; vsel().forEach(function(a){ var l=a.lf||a.g; if(T.bank[l]&&!m[l]){ m[l]=1; o.push(l); } }); return o; }
/* 30 Aufgaben je Zeitform, abhängig von der Mischung (S.seed): je 10 positive Sätze, negative Sätze und Fragen */
function tenseItems(tid){
  var T=TT(); if(!T) return [];
  var lfs=tenseLfs(), key=(S.seed||1)+"|"+lfs.join(","); if(TC.k!==key) TC={k:key,v:{}};
  if(TC.v[tid]) return TC.v[tid];
  var t=T.by[tid], r=rng(((S.seed||1)+fnv(tid))>>>0), base=[], out=[], F=["pos","neg","q"];
  (lfs.length?lfs:T.lfs.map(function(l){return l[0];})).forEach(function(l){ (T.bank[l]||[]).forEach(function(it){ base.push(it); }); });
  base=shuf(base,r); var others=T.T.filter(function(x){ return x.v===t.v&&x.id!==tid; });
  function tm(x){ var a=T.times[x.b]; return a[Math.floor(r()*a.length)]; }
  for(var k=0;k<Math.min(30,base.length);k++){
    var it=base[k%base.length], form=F[k%3], g=T.gen(it,tid,form,tm(t)), ws=[], seen={};
    seen[g.text]=1; shuf(others,r).forEach(function(x){ if(ws.length>=3) return; var w=T.gen(it,x.id,form,tm(x)).text; if(!seen[w]){ seen[w]=1; ws.push(w); } });
    if(ws.length<3) continue;
    var o={q:"Which sentence is in the "+t.n+(t.v==="p"?" (passive)":"")+"?",c:g.text,w:ws,gap:null};
    if(form!=="q"){ var subj=t.v==="p"?it[3]:it[0], vg=g.vg.join(" "), pre=subj+" "+vg+" ";
      if(g.plain.indexOf(pre)===0) o.gap={text:subj.charAt(0).toUpperCase()+subj.slice(1)+" @@ "+g.plain.slice(pre.length)+".",ans:vg,hint:it[2]+" – "+t.n+(t.v==="p"?" passive":"")+(form==="neg"?", negative":"")}; }
    out.push(o);
  }
  TC.v[tid]=out; return out;
}
/* Verneinungen dürfen ausgeschrieben oder verkürzt sein (did not / didn't, will not / won't) */
function longForm(s){ return nz(s).replace(/\bwon't\b/g,"will not").replace(/\b(is|are|was|were|has|have|had|does|do|did)n't\b/g,"$1 not"); }
var GQ=["Which sentence is correct?","Which question is correct?"];
function pad3(n){ return ("000"+n).slice(-3); }
function gAreas(){
  if(!GWG||!GWG.U) return [];
  if(GAC) return GAC;
  var o=[]; GWG.U.forEach(function(u){ var n=u[0], b=null; (GWG.BK||[]).forEach(function(x){ if(n>=x[2]&&n<=x[3]) b=x; });
    o.push({id:"g:"+n,k:"g",n:n,name:pad3(n)+" "+u[1],g:GP+(b?b[0]+" · Units "+pad3(b[2])+"–"+pad3(b[3])+" ("+b[1]+")":"Units"),lv:GWG.lv?GWG.lv(n):"",items:GR&&GR[n]||[]}); });
  var T=TT(), z=[]; if(T) T.T.forEach(function(t){ z.push({id:"z:"+t.id,k:"g",z:t.id,name:T.label(t.id),g:GZ,lv:"",items:[]}); });
  o=z.concat(o); if(T) GAC=o; return o;
}
function isGG(g){ return String(g).indexOf(GP)===0; }
function gShort(g){ return g===GZ?"Zeitformen":String(g).slice(GP.length).replace(/ · Units.*$/,""); }
function needGR(){
  if(GR) return Promise.resolve(GR);
  if(!GRP) GRP=fj("grammar-ws.json").then(function(d){ GR=d&&d.u||{}; GAC=null; return GR; },function(e){ GRP=null; throw e; });
  return GRP;
}
/* lädt die Grammatikaufgaben im Hintergrund und zeichnet die Auswahl danach neu */
var KICK=false;
function kickGR(){ if(GR||!GWG||KICK) return; KICK=true; needGR().then(function(){ if(!DOC) render(false); },function(){ KICK=false; NOTE="Die Grammatikaufgaben konnten nicht geladen werden. Bitte lade die Seite neu."; S.src=Object.keys(S.src).reduce(function(o,k){ if(k.indexOf("g:")!==0) o[k]=S.src[k]; return o; },{}); if(!DOC) render(false); }); }
function gOn(){ if(!gnsel()) S.types.gmc=true; if(needsGR()) kickGR(); }
function exLink(n){ var T=TT(); if(typeof n==="string") return T&&T.by[n]?'<a class="wl-i" href="'+esc(T.ex(n))+'" target="_blank" rel="noopener noreferrer" title="Kurze Erklärung zu „'+esc(T.label(n))+'“ auf Englisch und Deutsch bei Duck.ai (kostenlos, ohne Anmeldung)">📖 Erklärung: '+esc(T.label(n))+' ↗</a>':""; var u=null; if(GWG&&GWG.U) GWG.U.forEach(function(x){ if(x[0]===n) u=x; }); if(!u||!GWG.ex) return ""; return '<a class="wl-i" href="'+esc(GWG.ex(u))+'" target="_blank" rel="noopener noreferrer" title="Kurze Erklärung zu „'+esc(u[1])+'“ auf Englisch und Deutsch bei Duck.ai (kostenlos, ohne Anmeldung)">📖 Erklärung: Unit '+pad3(n)+' ↗</a>'; }
var MODES=[["live","LIVE am Bildschirm","LIVE-Arbeitsblatt starten →"],["doc","Word-Datei","Arbeitsblatt als Word-Datei herunterladen ⬇"],["pdf","PDF-Datei","Arbeitsblatt als PDF herunterladen ⬇"]];
var STOP="the a an to of for in on at by with from and or your you its their his her this that these those some any each per as into over under about than then also not no".split(" ");
function allAreas(){ var o=[]; if(ESS) ESS.areas.forEach(function(a){ o.push({id:"e:"+a.id,name:a.name,g:"Basis-Wortschatz",items:a.items}); }); if(TOP) TOP.areas.forEach(function(a){ o.push({id:"t:"+a.id,name:a.name,g:a.g||"Themen",items:a.items,lf:a.lf||""}); }); return o.concat(gAreas()); }
function selected(){ return allAreas().filter(function(a){return S.src[a.id];}); }
function vsel(){ return selected().filter(function(a){return a.k!=="g";}); }
function gsel(){ return selected().filter(function(a){return a.k==="g";}); }
function nsel(){ return TYPES.filter(function(t){return S.types[t[0]];}).length; }
function gnsel(){ return GTYPES.filter(function(t){return S.types[t[0]];}).length; }
function pool(){ var m={},o=[]; vsel().forEach(function(a){ a.items.forEach(function(it){ var k=it[0].toLowerCase(); if(!m[k]){ m[k]=1; o.push(it); } }); }); return o; }
/* Grammatikaufgabe: {u:Unit, i:Nummer in der Unit, q:Frage, c:richtige Antwort, w:[drei falsche]} */
function gpool(){ var o=[]; gsel().forEach(function(a){
  if(a.z) tenseItems(a.z).forEach(function(x,i){ o.push({u:a.z,i:i,q:x.q,c:x.c,w:x.w,gap:x.gap,tn:1}); });
  else a.items.forEach(function(it,i){ o.push({u:a.n,i:i,q:typeof it[0]==="number"?GQ[it[0]]:it[0],c:it[1],w:it.slice(2)}); }); }); return o; }
function canMake(){ var t=tgapOn()&&tgapItems().length>0, v=vsel().length&&nsel()&&pool().length>=Math.min(S.n,15), gl=gsel().length&&gnsel()&&needsGR()&&!GR, g=gsel().length&&gnsel()&&!gl&&gpool().length>0; return !gl&&!!(t||v||g); }
function short(a){ return a.name.replace(/ - .*$/,""); }
function termMeta(){ var m={}; vsel().forEach(function(a){ var lf=a.lf||(a.id.indexOf("t:")===0&&/^LF|^BM|^ZQ/.test(a.g)?a.g:""); a.items.forEach(function(it){ var k=it[0].toLowerCase(); if(!m[k]) m[k]={lf:lf,c:short(a)}; }); }); return m; }

/* ---------- Link zum Teilen: #ab-<Anzahl><Übungen>-<Mischung>-<Thema>-<Thema>… ---------- */
function fnv(s){ var h=0x811c9dc5; s=unescape(encodeURIComponent(s)); for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,0x01000193)>>>0; } return h>>>0; }
function idCode(id){ var c=(fnv(id)%60466176).toString(36); while(c.length<5) c="0"+c; return c; }
function cfgCode(){
  var ids=selected().map(function(a){return idCode(a.id);});
  var t=TYPES.concat(GTYPES).map(function(x){ return S.types[x[0]]?TCODE[x[0]]:""; }).join("");
  return "ab-"+Math.min(S.n,15)+t+(S.key?"k":"")+"-"+(S.seed>>>0).toString(36)+"-"+ids.join("-");
}
function canShare(){ return !!(DOC&&!DOC.some(function(e){return e.tg;})&&selected().length&&(nsel()||gnsel())); }
function baseUrl(){
  var own=location.href.split("#")[0], can=document.querySelector('link[rel="canonical"]'), u=can&&can.getAttribute("href")||"", framed=false;
  try{ framed=window.self!==window.top; }catch(e){ framed=true; }
  if(u&&(framed||/claude/.test(location.hostname))) return u.split("#")[0];
  return own;
}
function cfgLink(){ return baseUrl()+"#"+cfgCode(); }
function readCode(code){
  var m=/^ab-(\d{1,2})([mgdekcf]+)-([0-9a-z]+)((?:-[0-9a-z]{5})+)$/.exec(code); if(!m) return null;
  var want={}, src={}, found=0; m[4].slice(1).split("-").forEach(function(c){ want[c]=1; });
  allAreas().forEach(function(a){ if(want[idCode(a.id)]){ src[a.id]=true; found++; } });
  var types={match:false,gap:false,de2en:false,en2de:false,tgap:false,gmc:false,ggap:false}; TYPES.concat(GTYPES).forEach(function(x){ if(m[2].indexOf(TCODE[x[0]])>-1) types[x[0]]=true; });
  var n=parseInt(m[1],10);
  return {src:src,found:found,asked:Object.keys(want).length,types:types,n:[8,10,12,15].indexOf(n)>=0?n:10,seed:parseInt(m[3],36)>>>0,key:m[2].indexOf("k")>-1};
}
function findCode(text){ var m=/ab-\d{1,2}[mgdekcf]+-[0-9a-z]+(?:-[0-9a-z]{5})+/.exec(String(text||"")); return m?m[0]:""; }
function setHash(h){ try{ if(location.hash.slice(1)!==h) location.hash=h; }catch(e){} }
function openCode(code){
  var o=readCode(code);
  if(!o||!o.found||!o.seed){ NOTE="Dieser Link oder Code passt zu keinem Arbeitsblatt. Bitte prüfe, ob er vollständig kopiert wurde."; DOC=null; render(false); return false; }
  S.src=o.src; S.types=o.types; S.n=o.n; S.seed=o.seed; S.key=o.key; S.mode="live"; S.shareOpen=false; UI.g=""; UI.open=false; UI.f="";
  var note=o.found<o.asked?"Hinweis: Ein Thema aus diesem Link gibt es nicht mehr. Das Arbeitsblatt kann deshalb von dem der anderen abweichen.":"";
  function go(){ NOTE=note; if(selected().length&&(nsel()||gnsel())&&canMake()){ make(false); return !!DOC; } NOTE="Dieser Link oder Code passt zu keinem Arbeitsblatt."; DOC=null; render(false); return false; }
  if(needsGR()&&!GR){   /* Grammatikaufgaben erst laden, dann das Arbeitsblatt bauen */
    NOTE="Das Arbeitsblatt wird geladen …"; DOC=null; render(false);
    needGR().then(go,function(){ NOTE="Die Grammatikaufgaben konnten nicht geladen werden. Bitte lade die Seite neu."; render(false); });
    return true;
  }
  return go();
}

/* ---------- Auswahl ---------- */
var UI={g:"",open:false,f:"",gopen:false,gf:"",ga:""}, BASE="Basis-Wortschatz", LXP="Lexikon · ";
function groups(){ var gs=[], m={}; allAreas().forEach(function(a){ var x=m[a.g]; if(!x){ x=m[a.g]={g:a.g,n:0,on:0}; gs.push(x); } x.n++; if(S.src[a.id]) x.on++; }); return gs; }
function gLabel(g){ return g===BASE?"Basis-Wortschatz (IT-Grundlagen)":(isGG(g)?g.slice(GP.length):(g.indexOf(LXP)===0?g.slice(LXP.length):g+" · Wendungen zu den Themenpool-Themen")); }
function gOpt(x){ return '<option value="'+esc(x.g)+'"'+(x.g===UI.g?' selected':'')+'>'+esc(gLabel(x.g))+' ('+x.n+')'+(x.on?' ✓ '+x.on+' gewählt':'')+'</option>'; }
function savedLive(){ try{ var o=JSON.parse(localStorage.getItem(LKEY)||"null"); if(o&&o.c&&o.ans&&Object.keys(o.ans).length&&readCode(o.c)) return o; }catch(e){} return null; }
function modeBtn(){ var m=MODES.filter(function(x){return x[0]===S.mode;})[0]||MODES[0]; return hasText()&&S.mode==="live"?"LIVE-Arbeitsblatt aus meiner Datei starten →":m[2]; }
function setupView(){
  var all=allAreas(), sel=selected(), p=pool(), gs=groups(), h="";
  if(!gs.some(function(x){return x.g===UI.g&&!isGG(x.g);})){ var fo=gs.filter(function(x){return x.on&&!isGG(x.g);})[0]; UI.g=fo?fo.g:BASE; }
  var cur=all.filter(function(a){return a.g===UI.g;}), con=cur.filter(function(a){return S.src[a.id];}).length;
  var gB=gs.filter(function(x){return x.g===BASE;}), gG=gs.filter(function(x){return isGG(x.g);}), gL=gs.filter(function(x){return x.g.indexOf(LXP)===0;}), gT=gs.filter(function(x){return x.g!==BASE&&x.g.indexOf(LXP)!==0&&!isGG(x.g);});
  var vs=sel.filter(function(a){return a.k!=="g";}), gsl=sel.filter(function(a){return a.k==="g";}), curG=isGG(UI.g), gOk=!!GR||!needsGR(), gp=gOk&&gsl.length?gpool():[], nn=Math.min(S.n,15), gu=gsl.filter(function(a){return !a.z;}).length, gz=gsl.length-gu;
  var ff=String(UI.f||"").toLowerCase().trim();
  if(!gOk) kickGR();
  h+='<div class="ws-gen">';
  if(NOTE) h+='<p class="ws-note" role="status">'+esc(NOTE)+'</p>';
  var sv=savedLive(); if(sv) h+='<div class="tb-ready ws-resume"><b>Du hast ein angefangenes LIVE-Arbeitsblatt.</b> Deine Antworten sind in diesem Browser gespeichert. <span class="vt-row"><button type="button" class="gw" data-act="resume">Weiterarbeiten →</button><button type="button" class="btn" data-act="dropsaved">Verwerfen</button></span></div>';
  h+='<h2 class="sec ws-h">1. Themen und Grammatik wählen</h2>';
  h+='<div class="ws-pick"><label class="ws-f"><span class="vt-lbl">Lernfeld / Bereich</span><select id="wsGrp" aria-label="Lernfeld oder Bereich wählen">'
    +gB.map(gOpt).join("")
    +(gL.length?'<optgroup label="Fachbegriffe aus dem Vokabeltrainer">'+gL.map(gOpt).join("")+'</optgroup>':'')
    +(gT.length?'<optgroup label="Wendungen (3–4 Wörter) zu den Themenpool-Themen">'+gT.map(gOpt).join("")+'</optgroup>':'')
    +'</select></label>';
  h+='<div class="ws-f"><span class="vt-lbl" id="wsDDl">'+(UI.g===GZ?'Zeitformen':curG?'Grammatik-Units':'Themen')+'</span><details class="ws-dd" id="wsDD"'+(UI.open?' open':'')+'><summary aria-labelledby="wsDDl wsDDs"><span id="wsDDs">'+(con?'<b>'+con+'</b> von '+cur.length+' gewählt':(UI.g===GZ?'Zeitformen':curG?'Units':'Themen')+' auswählen ('+cur.length+')')+'</span></summary>'
    +'<div class="ws-panel"><div class="ws-pa"><button type="button" class="btn" data-grpall="'+esc(UI.g)+'">'+(con===cur.length?'Alle abwählen':'Alle auswählen')+'</button><button type="button" class="btn ws-clr" data-act="grpnone"'+(con?'':' disabled')+'>✕ Abwählen'+(con?' ('+con+')':'')+'</button>'+(sel.length>con?'<button type="button" class="btn ws-clr" data-act="none">✕ Gesamte Auswahl leeren ('+sel.length+')</button>':'')+'<button type="button" class="btn ws-done" data-act="ddclose">Fertig ✓</button></div>'
    +(cur.length>24?'<input type="search" class="wl-in ws-filt" id="wsFilt" value="'+esc(UI.f||"")+'" placeholder="'+(curG?'Units filtern, z. B. passive, conditional oder 155':'Themen filtern')+'" aria-label="'+(curG?'Units':'Themen')+' filtern" autocomplete="off" spellcheck="false">':'')
    +'<div class="vt-chips">'+cur.map(function(a){ var on=!!S.src[a.id], tx=short(a).toLowerCase(); return '<label class="vt-chip'+(on?' on':'')+'" data-t="'+esc(tx)+'"'+(cur.length>24&&ff&&tx.indexOf(ff)<0?' hidden':'')+'><input type="checkbox" data-src="'+esc(a.id)+'"'+(on?' checked':'')+'> <span'+(a.k==="g"?' lang="en"':'')+'>'+esc(short(a))+'</span> <small>'+(a.k==="g"?esc(a.lv):a.items.length)+'</small></label>'; }).join("")+'</div></div></details></div></div>';
  /* Grammatik: eine eigene Auswahl mit allen Zeitformen und allen Grammatikthemen einzeln (Suche, Bereiche zum Eingrenzen) */
  if(gG.length){
    var gAll=all.filter(function(a){return a.k==="g";}), gf=String(UI.gf||"").toLowerCase().trim(); if(UI.ga&&!gG.some(function(x){return x.g===UI.ga;})) UI.ga="";
    var gShow=gG.filter(function(x){return !UI.ga||x.g===UI.ga;}), gIn=UI.ga?gAll.filter(function(a){return a.g===UI.ga;}):[], gInOn=gIn.filter(function(a){return S.src[a.id];}).length;
    h+='<div class="ws-pick ws-gpick"><div class="ws-f"><span class="vt-lbl" id="wsGDl">Grammatik: Zeitformen und einzelne Grammatikthemen</span><details class="ws-dd" id="wsGD"'+(UI.gopen?' open':'')+'><summary aria-labelledby="wsGDl wsGDs"><span id="wsGDs">'+(gsl.length?'<b>'+gsl.length+'</b> von '+gAll.length+' gewählt':'Zeitformen und Grammatikthemen einzeln auswählen ('+gAll.length+')')+'</span></summary>'
      +'<div class="ws-panel ws-gpanel"><div class="ws-pa"><input type="search" class="wl-in ws-filt ws-gfilt" id="wsGFilt" value="'+esc(UI.gf||"")+'" placeholder="Suchen, z. B. passive, conditional, past perfect oder 155" aria-label="Zeitformen und Grammatikthemen durchsuchen" autocomplete="off" spellcheck="false">'
      +(UI.ga?'<button type="button" class="btn" data-grpall="'+esc(UI.ga)+'">'+(gInOn===gIn.length?'Bereich abwählen':'Ganzen Bereich auswählen')+'</button>':'')
      +'<button type="button" class="btn ws-clr" data-act="gnone"'+(gsl.length?'':' disabled')+'>✕ Abwählen'+(gsl.length?' ('+gsl.length+')':'')+'</button><button type="button" class="btn ws-done" data-act="gddclose">Fertig ✓</button></div>'
      +'<div class="vt-row ws-gareas" role="group" aria-label="Bereich eingrenzen"><button type="button" class="vt-seg" data-ga="" aria-pressed="'+(!UI.ga)+'">Alle</button>'+gG.map(function(x){ return '<button type="button" class="vt-seg" data-ga="'+esc(x.g)+'" aria-pressed="'+(UI.ga===x.g)+'">'+esc(gShort(x.g))+(x.on?' ✓'+x.on:'')+'</button>'; }).join("")+'</div>'
      +gShow.map(function(x){ var its=gAll.filter(function(a){return a.g===x.g;}), vis=0;
        var chips=its.map(function(a){ var on=!!S.src[a.id], tx=a.name.toLowerCase(), hid=!!gf&&tx.indexOf(gf)<0; if(!hid) vis++; return '<label class="vt-chip'+(on?' on':'')+'" data-t="'+esc(tx)+'"'+(hid?' hidden':'')+'><input type="checkbox" data-src="'+esc(a.id)+'"'+(on?' checked':'')+'> <span lang="en">'+esc(a.name)+'</span> <small>'+esc(a.lv)+'</small></label>'; }).join("");
        return '<div class="ws-ggrp"'+(vis?'':' hidden')+'><h3 class="ws-gt">'+esc(gLabel(x.g))+' <small>('+x.n+')</small></h3><div class="vt-chips">'+chips+'</div></div>'; }).join("")
      +'<p class="hint ws-gnone" id="wsGNone"'+(gf&&!gAll.some(function(a){return (!UI.ga||a.g===UI.ga)&&a.name.toLowerCase().indexOf(gf)>=0;})?'':' hidden')+'>Kein Treffer. Suche mit einem englischen Begriff (z. B. passive) oder mit der Nummer des Themas.</p>'
      +'</div></details></div></div>';
  }
  h+='<div class="ws-sel" aria-label="Gewählte Themen">'+(sel.length?sel.slice(0,8).map(function(a){ return '<button type="button" class="ws-tag" data-rm="'+esc(a.id)+'" title="Entfernen" aria-label="'+esc(short(a))+' entfernen"><span>'+esc(short(a))+'</span> <b aria-hidden="true">×</b></button>'; }).join("")+(sel.length>8?'<span class="ws-more">+ '+(sel.length-8)+' weitere</span>':''):'<span class="ws-more">Noch kein Thema gewählt.</span>')+'</div>';
  h+='<div class="vt-row"><button type="button" class="btn" data-act="rand">🎲 3 zufällige Themen</button>'+(GWG?'<button type="button" class="btn" data-act="grand">🎲 3 zufällige Grammatikthemen</button><button type="button" class="btn" data-act="mix">🎲 Mix: 2 Themen + 2 Grammatikthemen</button>':'')+'<button type="button" class="btn" data-act="ess">Basis-Wortschatz (alle 10)</button>'+(sel.length?'<button type="button" class="btn" data-act="none">Auswahl leeren</button>':'')+'</div>';
  h+='<p class="vt-info"><b>'+vs.length+'</b> '+(vs.length===1?'Thema':'Themen')+' gewählt, <b>'+p.length+'</b> Wendungen zur Auswahl'+(gz?' · <b>'+gz+'</b> '+(gz===1?'Zeitform':'Zeitformen'):'')+(gu?' · <b>'+gu+'</b> '+(gu===1?'Grammatikthema':'Grammatikthemen'):'')+(gsl.length?', '+(gOk?'<b>'+gp.length+'</b> Grammatikaufgaben':'Grammatikaufgaben werden geladen …'):'')+'.</p>';
  if(gz){ var tl=tenseLfs(); h+='<p class="hint ws-gh">Die Sätze zu den Zeitformen kommen '+(tl.length?'aus '+(tl.length===1?'dem Lernfeld':'den Lernfeldern')+' deiner gewählten Themen (<b>'+esc(tl.join(", "))+'</b>).':'aus allen Lernfeldern. Wenn du zusätzlich Lernfeld-Themen wählst, passen die Sätze zu diesen Lernfeldern.')+'</p>'; }
  h+='<h2 class="sec">2. Übungen wählen</h2>'+(GWG?'<p class="vt-lbl">Wortschatz</p>':'')+'<div class="tb-tl ws-tl">'+TYPES.concat(hasText()?[TG]:[]).map(function(t){ return '<label class="chk"><input type="checkbox" data-type="'+t[0]+'"'+(S.types[t[0]]?' checked':'')+'> <span>'+t[1]+'</span></label>'; }).join("")+'</div>';
  if(GWG) h+='<p class="vt-lbl">Grammatik</p><div class="tb-tl ws-tl">'+GTYPES.map(function(t){ return '<label class="chk'+(gsl.length?'':' ws-off')+'"><input type="checkbox" data-type="'+t[0]+'"'+(S.types[t[0]]?' checked':'')+(gsl.length?'':' disabled')+'> <span>'+t[1]+'</span></label>'; }).join("")+'</div>'
    +(gsl.length?'':'<p class="hint ws-gh">Für Grammatik-Übungen wählst du oben im Feld „Grammatik: Zeitformen und einzelne Grammatikthemen“ eine oder mehrere Zeitformen oder Grammatikthemen. Lernfeld-Themen und Grammatik lassen sich in einem Arbeitsblatt mischen.</p>');
  h+='<p class="vt-lbl">Aufgaben pro Übung</p><div class="vt-row">'+(hasText()?[8,10,12,15,25,50,100]:[8,10,12,15]).map(function(c){return '<button type="button" class="vt-seg" data-n="'+c+'" aria-pressed="'+(S.n===c)+'">'+c+'</button>';}).join("")+'</div>';
  h+='<h2 class="sec">3. Wie möchtest du arbeiten?</h2><div class="vt-row" role="group" aria-label="Format wählen">'+MODES.map(function(m){ return '<button type="button" class="vt-seg" data-mode="'+m[0]+'" aria-pressed="'+(S.mode===m[0])+'">'+m[1]+'</button>'; }).join("")+'</div>';
  h+='<p class="hint ws-mh">'+(S.mode==="live"?'Du bearbeitest das Arbeitsblatt direkt hier, bekommst nach jeder Antwort sofort eine Rückmeldung mit der richtigen Lösung und sammelst Punkte. Am Ende speicherst du eine Kopie deiner Arbeit als PDF oder Word-Datei.':'Nach dem Klick auf den Button unten öffnet sich sofort ein Fenster zum Speichern der '+(S.mode==="pdf"?'PDF':'Word')+'-Datei. Bestätige es, dann liegt die Datei in deinem Ordner „Downloads“.')+'</p>';
  if(S.mode!=="live") h+='<div class="vt-row"><label class="chk"><input type="checkbox" data-opt="key"'+(S.key?' checked':'')+'> Lösungsblatt am Ende</label></div>';
  var need=nn*nsel(), ok=canMake();
  if(hasText()) h+='<div class="tb-ready" id="wsTxtInfo">'+txtInfo()+'</div>';
  if(ok&&nsel()&&vs.length&&p.length<need) h+='<p class="hint">Hinweis: Das Thema hat nur '+p.length+' Wendungen, daher wiederholen sich einige zwischen den Übungen. Wähle mehr Themen für mehr Abwechslung.</p>';
  if(gOk&&gsl.length&&gnsel()){
    if(gp.length<nn*gnsel()) h+='<p class="hint">Hinweis: Die gewählten Zeitformen und Grammatikthemen haben zusammen '+gp.length+' Aufgaben. Für '+nn+' Aufgaben pro Übung ohne Wiederholung wähle weitere Themen.</p>';
    if(S.types.ggap){ var gg=0; for(var gi=0;gi<gp.length&&gg<nn;gi++) if(gapOf(gp[gi])) gg++; if(gg<nn) h+='<p class="hint">Hinweis: Für „Lückensätze“ eignen sich bei dieser Auswahl nur '+gg+' Aufgaben'+(gg?'; diese Übung wird entsprechend kürzer':'; diese Übung entfällt')+'. '+(S.types.gmc?'Die übrigen Aufgaben kommen als Multiple Choice.':'Wähle zusätzlich „Multiple Choice“ oder weitere Grammatikthemen.')+'</p>'; }
  }
  h+='<div class="vt-start"><button type="button" class="gw tb-go" data-act="make"'+(ok?'':' disabled')+'>'+esc(modeBtn())+'</button></div>';
  if(!ok) h+='<p class="hint">'+(gsl.length&&gnsel()&&!gOk?'Die Grammatikaufgaben werden geladen …':'Wähle mindestens ein Thema und eine Wortschatz-Übung (mindestens '+S.n+' Wendungen)'+(GWG?' oder mindestens eine Zeitform oder ein Grammatikthema und eine Grammatik-Übung':'')+(hasText()?' oder nutze „Lückentext aus meinem Text“':'')+'.')+'</p>';
  h+='<details class="ws-code"><summary>Du hast einen Link oder Code bekommen?</summary><p class="hint">Normalerweise öffnet der Link das Arbeitsblatt von selbst. Falls nicht, füge den Link oder den Code (beginnt mit „ab-“) hier ein.</p><div class="vt-row"><input class="tb-link" id="wsCodeIn" type="text" autocomplete="off" spellcheck="false" aria-label="Link oder Code einfügen" placeholder="ab-…"><button type="button" class="btn" data-act="opencode">Arbeitsblatt öffnen</button></div></details>';
  h+='</div>';
  return h;
}
var NOTES='<div class="ws-notes"><div data-gwp="ws"></div><h2 class="sec">Gut zu wissen</h2>'
  +'<p class="sub"><b>LIVE mit Sofort-Rückmeldung und Punkten:</b> Nach jeder Antwort siehst du sofort, ob sie richtig oder falsch ist, und die richtige Lösung. Auswahl-Aufgaben werden beim Anklicken gewertet, geschriebene Antworten mit Enter oder „OK“. Für jede richtige Antwort gibt es 100 Punkte, in einer Serie richtiger Antworten mehr, dazu einen Bonus für ein fehlerfreies Arbeitsblatt. Mit den Punkten steigst du im Level, dazu gibt es Sterne und Konfetti. Über „Vollbild“ siehst du nur das Arbeitsblatt (zurück mit Esc), und mit „Ton“ schaltest du Töne ein.</p>'
  +'<p class="sub">Du wählst Themen und Übungsarten, die Seite mischt die Aufgaben. Du kannst das Arbeitsblatt LIVE am Bildschirm ausfüllen und prüfen lassen oder als Word- oder PDF-Datei herunterladen. Die Themen kommen aus dem Basis-Wortschatz, aus den Fachbegriffen aller Lernfelder und aus den Wendungen zu den Themenpool-Themen.</p>'
  +'<p class="sub"><b>Zeitformen:</b> Im Feld „Grammatik: Zeitformen und einzelne Grammatikthemen“ stehen alle 22 Zeitformen der Seite <a href="#tensetrainer">Zeitformen</a> (13 im Aktiv, 9 im Passiv), jede einzeln wählbar. Die Sätze enthalten Lernfeld-Wortschatz. Wählst du zusätzlich Lernfeld-Themen, kommen die Sätze aus genau diesen Lernfeldern. Bei „Lückensätze“ setzt du das Verb in der angegebenen Zeitform ein; Verneinungen darfst du ausschreiben oder verkürzen (did not oder didn’t).</p>'
  +'<p class="sub"><b>Grammatik:</b> Im selben Feld findest du alle Grammatikthemen der Seite <a href="#grammar">Grammatik</a> einzeln, mit Nummer, Titel und Stufe; die Suche findet sie nach Begriff oder Nummer. Zu jedem Thema gibt es Multiple-Choice-Aufgaben mit IT-Wortschatz; viele davon lassen sich auch als Lückensatz mit Auswahl üben. Du kannst nur Grammatik, nur Wortschatz oder beides zusammen in ein Arbeitsblatt nehmen. Nach dem Prüfen führt „Erklärung“ zu einer kurzen Erklärung des jeweiligen Themas.</p>'
  +'<p class="sub"><b>Für Gruppen:</b> Über „Link zum Teilen“ bekommen alle genau dasselbe Arbeitsblatt in der LIVE-Version. Am Ende speichert jede Person mit „Meine Arbeit speichern“ eine eigene Datei mit Namen, Antworten und Ergebnis auf dem eigenen Computer. Es werden keine Daten übertragen.</p>'
  +'<p class="disc"><b>Tipp:</b> Zum Üben mit Punkten und Levels nutze den <a href="#lexicon">Vokabeltrainer</a>. Arbeitsblätter mit Multiple-Choice-Fragen zu IT-Inhalten findest du unter <a href="#tests">Tests</a>.</p>'
  +'<p class="upd">Zuletzt aktualisiert: <b><time datetime="2026-12-31">31. Dezember 2026</time></b></p></div>';

/* ---------- Aufgaben bauen ---------- */
function pickGap(en){
  var ws=en.split(/\s+/), best=-1, bl=0; if(ws.length<2) return null;
  ws.forEach(function(w,i){ var c=w.replace(/[^A-Za-z0-9\-]/g,""); if(c.length>=4&&STOP.indexOf(c.toLowerCase())<0&&c.length>=bl){ bl=c.length; best=i; } });
  if(best<0) return null;
  var w=ws[best], ans=w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9\-\)\(]+$/g,""); if(!ans) return null;
  ws[best]=w.replace(ans,"@@"); return {text:ws.join(" "),ans:ans};
}
/* Lückensatz aus einer Grammatikaufgabe: entweder steht die Lücke schon in der Frage, oder die vier Antwortsätze
   unterscheiden sich nur an einer Stelle (gleicher Anfang, gleiches Ende); dann wird diese Stelle zur Lücke. */
function gapOf(x){
  if(x.tn) return x.gap?{text:x.gap.text,ans:x.gap.ans,opts:null,hint:x.gap.hint}:null;
  var opts=[x.c].concat(x.w), text="", m=x.q.match(/_{3,}/g);
  if(m&&m.length===1) text=x.q.replace(/^(?:Which|What|Choose|Complete|Fill)[^?:_]*[?:]\s+(?=.*_{3,})/i,"");
  else if(!m&&GQ.indexOf(x.q)>-1){
    var pm=opts.map(function(s){ var k=/[.?!]+$/.exec(s); return k?k[0]:""; }); if(pm.some(function(q){return q!==pm[0];})) return null;
    var tk=opts.map(function(s,i){ return s.slice(0,s.length-pm[i].length).split(" "); }), min=Math.min.apply(null,tk.map(function(t){return t.length;})), a=0, b=0;
    while(a<min&&tk.every(function(t){return t[a]===tk[0][a];})) a++;
    while(b<min-a&&tk.every(function(t){return t[t.length-1-b]===tk[0][tk[0].length-1-b];})) b++;
    if(a+b<2) return null;
    var mids=tk.map(function(t){ return t.slice(a,t.length-b).join(" "); });
    if(mids.some(function(z){return !z||z.split(" ").length>4;})) return null;
    var tail=""; while(/[,;:]$/.test(mids[0])&&mids.every(function(z){ return z.length>1&&z.slice(-1)===mids[0].slice(-1); })){ tail=mids[0].slice(-1)+tail; mids=mids.map(function(z){ return z.slice(0,-1); }); }
    text=tk[0].slice(0,a).concat(["______"+tail],b?tk[0].slice(tk[0].length-b):[]).join(" ")+pm[0]; opts=mids;
  } else return null;
  var nzs=opts.map(nz); if(opts.some(function(o,i){ return !nzs[i]||o.length>38||nzs.indexOf(nzs[i])!==i; })) return null;
  return {text:text.replace(/_{3,}/,"@@"),ans:opts[0],opts:opts};
}
function isG(e){ return e.type==="gmc"||e.type==="ggap"; }
function ggHint(x){ return x.opts?x.opts.join(" / "):x.hint; }
function ggTask(e){ var a=e.items.some(function(x){return x.opts;}), b=e.items.some(function(x){return !x.opts;});
  return (a&&b?"Ergänze jede Lücke. In der Klammer stehen entweder die Formen zur Auswahl oder das Verb mit der Zeitform, in die du es setzen sollst.":a?"Ergänze jede Lücke mit der richtigen Form aus der Klammer.":"Setze das Verb aus der Klammer in der angegebenen Zeitform ein.")+(b?" Verneinungen darfst du ausschreiben oder verkürzen (did not oder didn’t).":""); }
function docKind(ex){ var g=ex.some(isG), v=ex.some(function(e){return !isG(e);}); return g&&v?"Wortschatz und Grammatik":(g?"Grammatik":"Wortschatz"); }
function build(){
  var r=rng(S.seed), p=shuf(pool(),r), n=Math.min(S.n,15), pos=0, ex=[];
  function take(k){ var o=[]; for(var i=0;i<k;i++){ o.push(p[pos%p.length]); pos++; } return o; }
  if(tgapOn()){ var ti=tgapItems(); if(ti.length) ex.push({type:"gap",tg:true,title:TG[1],items:ti.map(function(x){return {en:x.sent,de:"",text:x.text,ans:x.ans};}),bank:shuf(ti.map(function(x){return x.ans;}),r)}); }
  if(pool().length) TYPES.forEach(function(t){
    if(!S.types[t[0]]) return;
    if(t[0]==="gap"){ var items=[],tries=0; while(items.length<n&&tries<p.length*2){ var it=p[pos%p.length]; pos++; tries++; var g=pickGap(it[0]); if(g) items.push({en:it[0],de:it[1],text:g.text,ans:g.ans}); }
      ex.push({type:"gap",title:t[1],items:items,bank:shuf(items.map(function(x){return x.ans;}),r)}); }
    else if(t[0]==="match"){ var its=take(n); ex.push({type:"match",title:t[1],items:its,order:shuf(its.map(function(x,i){return i;}),r)}); }
    else ex.push({type:t[0],title:t[1],items:take(n)});
  });
  /* Grammatik kommt nach dem Wortschatz, damit alte Links (nur Wortschatz) dieselben Aufgaben ergeben wie bisher */
  var gp=gnsel()?gpool():[];
  if(gp.length){
    var gq=shuf(gp,r), used={}, gaps=[], mcs=[];
    if(S.types.ggap) gq.forEach(function(x){ if(gaps.length>=n) return; var g=gapOf(x); if(g){ used[x.u+":"+x.i]=1; gaps.push({u:x.u,text:g.text,ans:g.ans,opts:g.opts?shuf(g.opts,r):null,hint:g.hint||"",tn:x.tn?1:0,full:g.text.replace("@@",g.ans)}); } });
    if(S.types.gmc){ var rest=gq.filter(function(x){return !used[x.u+":"+x.i];}); if(rest.length<n) rest=rest.concat(gq.filter(function(x){return used[x.u+":"+x.i];}));
      rest.slice(0,n).forEach(function(x){ var o=shuf([x.c].concat(x.w),r); mcs.push({u:x.u,q:x.q,opts:o,a:o.indexOf(x.c)}); }); }
    if(mcs.length) ex.push({type:"gmc",title:GTYPES[0][1],items:mcs});
    if(gaps.length) ex.push({type:"ggap",title:GTYPES[1][1],items:gaps});
  }
  return ex;
}
function topicNames(ex){ var tn=vsel().map(short), gs=gsel(); if(gs.length&&ex.some(isG)) tn.push("Grammatik: "+gs.map(function(a){return (a.z?"":"Unit ")+a.name;}).join(", ")); if(ex.some(function(e){return e.tg;})) tn.push("Mein Text"+(S.txt&&S.txt.names&&S.txt.names.length?" ("+S.txt.names.join(", ")+")":"")); return tn.join("; "); }
var FOOT="IT English Learning Gateway · www.englischtraineronline.com · Lizenz: CC BY-NC 4.0 (Namensnennung, nicht kommerziell), creativecommons.org/licenses/by-nc/4.0/deed.de";

/* ---------- Dokument als Liste von Blöcken (eine Quelle für Vorschau, Word und PDF) ----------
   Block: {k:"h1"|"h2"|"p"|"line"|"small"|"box"|"two"|"cols"|"pb", r:Teile}; Teil: Text oder {t, b:fett, i:kursiv, c:Farbe} */
function B(t){ return {t:t,b:1}; }
function sheetBlocks(ex){
  var o=[{k:"h1",r:["IT English Arbeitsblatt – "+docKind(ex)]},{k:"p",r:[B("Themen: "),topicNames(ex)]},{k:"two",l:["Name: ______________________"],r:["Datum: ____________"]}];
  ex.forEach(function(e,ei){
    o.push({k:"h2",r:["Übung "+(ei+1)+": "+e.title]});
    if(e.type==="match"){
      o.push({k:"p",r:[{t:"Ordne jedem englischen Ausdruck die passende deutsche Übersetzung zu. Schreibe den Buchstaben in die Lücke.",i:1}]});
      o.push({k:"cols",l:e.items.map(function(it,i){ return [(i+1)+". "+it[0]+"  ",B("____")]; }),r:e.order.map(function(k,i){ return [B(L(i)),"  "+e.items[k][1]]; })});
    } else if(e.type==="gap"){
      o.push({k:"p",r:[{t:e.tg?"Ergänze die fehlenden Wörter aus dem Wortkasten.":"Ergänze die fehlenden Wörter. Die deutsche Übersetzung hilft dir.",i:1}]});
      o.push({k:"box",r:[B("Wortkasten: "),e.bank.join("  ·  ")]});
      e.items.forEach(function(x,i){ o.push({k:"line",r:[(i+1)+". "+x.text.replace("@@","________________")].concat(x.de?[{t:" ("+x.de+")",c:"#555555"}]:[])}); });
    } else if(e.type==="gmc"){
      o.push({k:"p",r:[{t:"Kreuze die richtige Antwort an. Es ist immer genau eine Antwort richtig.",i:1}]});
      e.items.forEach(function(x,i){
        var one=x.opts.join("").length<=52;   /* keep/kn: Frage und Antworten bleiben auf einer Seite */
        o.push({k:"line",r:[(i+1)+". "+x.q.replace(/_{3,}/g,"________")],keep:one?44:92,kn:1});
        if(one) o.push({k:"small",r:["     "+x.opts.map(function(t,j){ return "☐ "+L(j)+") "+t; }).join("       ")]});
        else x.opts.forEach(function(t,j){ o.push({k:"small",r:["     ☐ "+L(j)+") "+t],kn:j<x.opts.length-1?1:0}); });
      });
    } else if(e.type==="ggap"){
      o.push({k:"p",r:[{t:ggTask(e),i:1}]});
      e.items.forEach(function(x,i){ o.push({k:"line",r:[(i+1)+". "+x.text.replace("@@",x.tn?"______________________":"________________"),{t:"   ("+ggHint(x)+")",c:"#555555"}]}); });
    } else {
      var de=e.type==="de2en";
      o.push({k:"p",r:[{t:de?"Schreibe die englische Wendung.":"Schreibe die deutsche Übersetzung.",i:1}]});
      e.items.forEach(function(it,i){ o.push({k:"line",r:[(i+1)+". "+(de?it[1]:it[0])]}); o.push({k:"line",r:["     ______________________________________________"]}); });
    }
  });
  if(S.key){
    o.push({k:"pb"}); o.push({k:"h1",r:["Lösungsblatt"]});
    ex.forEach(function(e,ei){
      o.push({k:"h2",r:["Übung "+(ei+1)+": "+e.title]});
      if(e.type==="match"){ var rr=[]; e.items.forEach(function(it,i){ rr.push((i+1)+" → "); rr.push(B(L(e.order.indexOf(i)))); rr.push("    "); }); o.push({k:"p",r:rr}); e.items.forEach(function(it,i){ o.push({k:"small",r:[(i+1)+". "+it[0]+" = "+it[1]]}); }); }
      else if(e.type==="gap") e.items.forEach(function(x,i){ o.push({k:"small",r:[(i+1)+". ",B(x.ans)," – "+x.en]}); });
      else if(e.type==="gmc"){ var r2=[]; e.items.forEach(function(x,i){ r2.push((i+1)+" → "); r2.push(B(L(x.a))); r2.push("    "); }); o.push({k:"p",r:r2}); e.items.forEach(function(x,i){ o.push({k:"small",r:[(i+1)+". ",B(L(x.a)+") "),x.opts[x.a]]}); }); }
      else if(e.type==="ggap") e.items.forEach(function(x,i){ o.push({k:"small",r:[(i+1)+". ",B(x.ans)," – "+x.full]}); });
      else e.items.forEach(function(it,i){ o.push({k:"small",r:[(i+1)+". "+it[0]+" = "+it[1]]}); });
    });
  }
  o.push({k:"foot",r:[(ex.some(function(e){return e.tg;})?"Der Lückentext aus „Mein Text“ wurde automatisch erstellt und sollte vor dem Einsatz geprüft werden. ":"")+FOOT]});
  return o;
}
var ST={h1:"font-size:20pt;margin:0 0 8pt;font-family:Calibri,Arial,sans-serif",h2:"font-size:13pt;margin:16pt 0 6pt;border-bottom:1px solid #999;padding-bottom:2pt",p:"margin:0 0 5pt",line:"margin:7pt 0",small:"margin:2pt 0"};
function runsHTML(r){ return (r||[]).map(function(x){ if(typeof x==="string") return esc(x).replace(/ {2,}/g,function(m){ return new Array(m.length+1).join("&nbsp;"); }); var s=esc(x.t); if(x.b) s="<b>"+s+"</b>"; if(x.i) s="<i>"+s+"</i>"; if(x.c) s='<span style="color:'+x.c+'">'+s+"</span>"; return s; }).join(""); }
function blocksHTML(bl){
  return bl.map(function(b){
    if(b.k==="h1") return '<h1 style="'+ST.h1+'">'+runsHTML(b.r)+'</h1>';
    if(b.k==="h2") return '<h2 style="'+ST.h2+'">'+runsHTML(b.r)+'</h2>';
    if(b.k==="p"||b.k==="line"||b.k==="small") return '<p style="'+ST[b.k]+'">'+runsHTML(b.r)+'</p>';
    if(b.k==="box") return '<p style="border:1px solid #666;padding:6pt 8pt;margin:6pt 0 10pt">'+runsHTML(b.r)+'</p>';
    if(b.k==="two") return '<table style="width:100%;border-collapse:collapse;margin:8pt 0"><tr><td style="padding:6pt 0;width:50%">'+runsHTML(b.l)+'</td><td style="padding:6pt 0">'+runsHTML(b.r)+'</td></tr></table>';
    if(b.k==="cols") return '<table style="width:100%;border-collapse:collapse"><tr><td style="vertical-align:top;width:52%">'+b.l.map(function(x){ return '<p style="'+ST.line+'">'+runsHTML(x)+'</p>'; }).join("")+'</td><td style="vertical-align:top">'+b.r.map(function(x){ return '<p style="'+ST.line+'">'+runsHTML(x)+'</p>'; }).join("")+'</td></tr></table>';
    if(b.k==="pb") return '<div style="page-break-before:always"></div>';
    if(b.k==="foot") return '<p style="margin-top:16pt;font-size:9pt;color:#555">'+runsHTML(b.r)+'</p>';
    return "";
  }).join("");
}
/* PDF: Standardschrift kennt nur westeuropäische Zeichen, deshalb werden einige ersetzt */
function pdfSafe(s){ return String(s).replace(/[„“”]/g,'"').replace(/[‚‘’]/g,"'").replace(/[–—]/g,"-").replace(/→/g,"->").replace(/…/g,"...").replace(/₂/g,"2").replace(/☐/g,"[  ]").replace(/[⏎↵]/g,"\u00B6").replace(/[≥]/g,">=").replace(/[≤]/g,"<=").replace(/[≠]/g,"!=").replace(/[×]/g,"x").replace(/[•]/g,"\u00B7").replace(/[€]/g,"EUR").replace(/[←]/g,"<-").replace(/[↔]/g,"<->").replace(/[−]/g,"-").replace(/[✓✔]/g,"").replace(/[✗✘]/g,"").replace(/[^\x00-\xFF]/g,"?"); }
function blocksPDF(J,bl){
  var doc=new J({unit:"pt",format:"a4"}), W=doc.internal.pageSize.getWidth(), H=doc.internal.pageSize.getHeight(), M=50, CW=W-2*M, y=M;
  function font(x,size){ doc.setFont("helvetica",x.b&&x.i?"bolditalic":x.b?"bold":x.i?"italic":"normal"); doc.setFontSize(size); }
  function layout(runs,w,size){
    var lines=[[]], x=0;
    (runs||[]).forEach(function(r0){
      var r=typeof r0==="string"?{t:r0}:r0, parts=pdfSafe(r.t).split(/( +|\n)/), forced=false;
      font(r,size);
      parts.forEach(function(tk){
        if(!tk) return;
        if(tk==="\n"){ lines.push([]); x=0; forced=true; return; }
        var tw=doc.getTextWidth(tk), sp=/^ +$/.test(tk);
        if(x+tw>w&&x>0&&!sp){ lines.push([]); x=0; }
        if(sp&&x===0&&lines.length>1&&!forced) return; forced=false;
        while(tw>w&&tk.length>1){ var cut=tk.length; while(cut>1&&doc.getTextWidth(tk.slice(0,cut))>w-x) cut--; lines[lines.length-1].push({t:tk.slice(0,cut),x:x,r:r}); tk=tk.slice(cut); lines.push([]); x=0; tw=doc.getTextWidth(tk); }
        var ln=lines[lines.length-1], last=ln[ln.length-1]; if(last&&last.r===r) last.t+=tk; else ln.push({t:tk,x:x,r:r}); x+=tw;
      });
    });
    return lines;
  }
  function need(h){ if(y+h>H-M){ doc.addPage(); y=M; } }
  function draw(lines,x0,size,lh,y0){ lines.forEach(function(ln,i){ ln.forEach(function(s){ font(s.r,size); var c=s.r.c||"#111111"; doc.setTextColor(c); doc.text(s.t,x0+s.x,y0+i*lh+size*0.8); }); }); doc.setTextColor("#111111"); }
  function para(runs,size,lh,before,after,x0,w){ var ls=layout(runs,w||CW,size); y+=before; ls.forEach(function(ln){ need(lh); draw([ln],x0||M,size,lh,y); y+=lh; }); y+=after; }
  bl.forEach(function(b){
    if(b.keep) need(b.keep);
    if(b.k==="h1"){ need(40); para(b.r.map(function(x){ return typeof x==="string"?B(x):x; }),19,24,0,8); }
    else if(b.k==="h2"){ need(60); para(b.r.map(function(x){ return typeof x==="string"?B(x):x; }),13,17,14,0); doc.setDrawColor(150); doc.setLineWidth(0.6); doc.line(M,y+2,W-M,y+2); y+=9; }
    else if(b.k==="p") para(b.r,11,15,0,5);
    else if(b.k==="line") para(b.r,11,15,3,4);
    else if(b.k==="small") para(b.r,10.5,14,1,1);
    else if(b.k==="foot") para(b.r.map(function(x){ return typeof x==="string"?{t:x,c:"#555555"}:x; }),8.5,11,16,0);
    else if(b.k==="box"){ var ls=layout(b.r,CW-18,11), h=ls.length*15+12; need(h+14); doc.setDrawColor(100); doc.setLineWidth(0.7); doc.rect(M,y+4,CW,h); draw(ls,M+9,11,15,y+10); y+=h+14; }
    else if(b.k==="two"){ need(30); y+=6; draw(layout(b.l,CW/2-6,11),M,11,15,y); draw(layout(b.r,CW/2-6,11),M+CW/2,11,15,y); y+=24; }
    else if(b.k==="cols"){
      var lw=CW*0.52-10, rw=CW*0.48, La=b.l.map(function(x){ return layout(x,lw,11); }), Ra=b.r.map(function(x){ return layout(x,rw,11); });
      var hh=function(a){ return a.reduce(function(s,l){ return s+l.length*15+7; },0); }, tot=Math.max(hh(La),hh(Ra));
      if(y+tot>H-M&&tot<H-2*M){ doc.addPage(); y=M; }
      var y1=y, y2=y; La.forEach(function(l){ draw(l,M,11,15,y1+3); y1+=l.length*15+7; }); Ra.forEach(function(l){ draw(l,M+CW*0.52,11,15,y2+3); y2+=l.length*15+7; });
      y=Math.max(y1,y2)+4;
    }
    else if(b.k==="pb"){ doc.addPage(); y=M; }
  });
  var n=doc.getNumberOfPages(); for(var i=1;i<=n;i++){ doc.setPage(i); doc.setFont("helvetica","normal"); doc.setFontSize(8.5); doc.setTextColor("#777777"); doc.text("Seite "+i+" von "+n,W-M,H-26,{align:"right"}); }
  return doc.output("arraybuffer");
}

/* Word: echte .docx-Datei (ZIP ohne Kompression). Das Speichern-Fenster von claude.ai nimmt .doc nicht an, nur .docx. */
var CRCT=null;
function crc32(u){ if(!CRCT){ CRCT=[]; for(var n=0;n<256;n++){ var c=n; for(var k=0;k<8;k++) c=c&1?(0xEDB88320^(c>>>1)):(c>>>1); CRCT[n]=c>>>0; } } var r=0xFFFFFFFF; for(var i=0;i<u.length;i++) r=CRCT[(r^u[i])&255]^(r>>>8); return (r^0xFFFFFFFF)>>>0; }
function zipStore(files){
  var enc=new TextEncoder(), parts=[], cen=[], off=0;
  function hdr(len){ var b=new Uint8Array(len); return {b:b,v:new DataView(b.buffer)}; }
  files.forEach(function(f){
    var nm=enc.encode(f[0]), d=enc.encode(f[1]), crc=crc32(d), h=hdr(30+nm.length);
    h.v.setUint32(0,0x04034b50,true); h.v.setUint16(4,20,true); h.v.setUint16(6,0x0800,true); h.v.setUint16(8,0,true); h.v.setUint16(10,0,true); h.v.setUint16(12,0x21,true);
    h.v.setUint32(14,crc,true); h.v.setUint32(18,d.length,true); h.v.setUint32(22,d.length,true); h.v.setUint16(26,nm.length,true); h.b.set(nm,30);
    var c=hdr(46+nm.length); c.v.setUint32(0,0x02014b50,true); c.v.setUint16(4,20,true); c.v.setUint16(6,20,true); c.v.setUint16(8,0x0800,true); c.v.setUint16(14,0x21,true);
    c.v.setUint32(16,crc,true); c.v.setUint32(20,d.length,true); c.v.setUint32(24,d.length,true); c.v.setUint16(28,nm.length,true); c.v.setUint32(42,off,true); c.b.set(nm,46);
    parts.push(h.b,d); cen.push(c.b); off+=h.b.length+d.length;
  });
  var cs=cen.reduce(function(a,b){ return a+b.length; },0), e=hdr(22);
  e.v.setUint32(0,0x06054b50,true); e.v.setUint16(8,files.length,true); e.v.setUint16(10,files.length,true); e.v.setUint32(12,cs,true); e.v.setUint32(16,off,true);
  var all=parts.concat(cen,[e.b]), out=new Uint8Array(off+cs+22), p=0; all.forEach(function(a){ out.set(a,p); p+=a.length; }); return out;
}
function xe(t){ return String(t).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
function blocksDOCX(bl){
  function run(x,o){ var r=typeof x==="string"?{t:x}:x; o=o||{}; var b=r.b||o.b, c=r.c||o.c, sz=o.sz;
    var pr=(b?"<w:b/>":"")+(r.i?"<w:i/>":"")+(c?'<w:color w:val="'+c.replace("#","")+'"/>':"")+(sz?'<w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/>':"");
    return String(r.t).split("\n").map(function(seg,i){ return "<w:r>"+(pr?"<w:rPr>"+pr+"</w:rPr>":"")+(i?"<w:br/>":"")+'<w:t xml:space="preserve">'+xe(seg)+"</w:t></w:r>"; }).join(""); }
  function par(runs,ppr,o){ return "<w:p>"+(ppr?"<w:pPr>"+ppr+"</w:pPr>":"")+(runs||[]).map(function(x){ return run(x,o); }).join("")+"</w:p>"; }
  function sp(b,a){ return '<w:spacing w:before="'+b+'" w:after="'+a+'"/>'; }
  function cell(w,inner){ return '<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/></w:tcPr>'+inner+"</w:tc>"; }
  function tbl(w1,w2,c1,c2){ return '<w:tbl><w:tblPr><w:tblW w:w="'+(w1+w2)+'" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="'+w1+'"/><w:gridCol w:w="'+w2+'"/></w:tblGrid><w:tr>'+cell(w1,c1)+cell(w2,c2)+"</w:tr></w:tbl>"; }
  var bd='<w:pBdr><w:top w:val="single" w:sz="6" w:space="4" w:color="666666"/><w:left w:val="single" w:sz="6" w:space="6" w:color="666666"/><w:bottom w:val="single" w:sz="6" w:space="4" w:color="666666"/><w:right w:val="single" w:sz="6" w:space="6" w:color="666666"/></w:pBdr>';
  var body=bl.map(function(b){
    if(b.k==="h1") return par(b.r,sp(0,160),{b:1,sz:40});
    if(b.k==="h2") return par(b.r,'<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="999999"/></w:pBdr>'+sp(320,120),{b:1,sz:26});
    if(b.k==="p") return par(b.r,sp(0,100));
    if(b.k==="line") return par(b.r,(b.kn?"<w:keepNext/>":"")+sp(140,140));
    if(b.k==="small") return par(b.r,(b.kn?"<w:keepNext/>":"")+sp(40,40));
    if(b.k==="foot") return par(b.r,sp(320,0),{c:"#555555",sz:18});
    if(b.k==="box") return par(b.r,bd+sp(120,200)+'<w:ind w:left="140" w:right="140"/>');
    if(b.k==="two") return tbl(4700,4300,par(b.l,sp(120,120)),par(b.r,sp(120,120)))+par([],sp(0,0));
    if(b.k==="cols") return tbl(4700,4300,b.l.map(function(x){ return par(x,sp(140,140)); }).join(""),b.r.map(function(x){ return par(x,sp(140,140)); }).join(""))+par([],sp(0,0));
    if(b.k==="pb") return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    return "";
  }).join("");
  var W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zipStore([
    ["[Content_Types].xml",X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ["_rels/.rels",X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ["word/_rels/document.xml.rels",X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ["word/styles.xml",X+"<w:styles "+W+'><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="de-DE"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>'],
    ["word/document.xml",X+"<w:document "+W+"><w:body>"+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>']
  ]);
}
var PDFP=null;
function loadPDF(){
  if(window.jspdf&&window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
  if(!PDFP) PDFP=new Promise(function(res,rej){ var s=document.createElement("script"); s.src="https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js"; s.onload=function(){ if(window.jspdf&&window.jspdf.jsPDF) res(window.jspdf.jsPDF); else rej(new Error("jsPDF")); }; s.onerror=function(){ PDFP=null; rej(new Error("jsPDF")); }; document.head.appendChild(s); });
  return PDFP;
}

/* ---------- Speichern ---------- */
function dlBox(){ var cls=DL.st==="ok"?" ok":DL.st==="bad"?" bad":DL.st==="wait"?" wait":""; return '<p class="ws-dlmsg'+cls+'" id="wsMsg" role="status" aria-live="polite">'+esc(DL.msg)+'</p>'; }
function say(t,st){ DL={st:st||"",msg:t}; var m=document.getElementById("wsMsg"); if(m){ m.textContent=t; m.className="ws-dlmsg"+(st?" "+st:""); } }
function saveFile(name,data,mime,tell){
  tell=tell||say;
  tell("⬇ Gleich erscheint ein Fenster zum Speichern. Bestätige es, damit „"+name+"“ heruntergeladen wird.","wait");
  function done(){ tell("✓ Gespeichert: "+name+". Du findest die Datei in deinem Ordner „Downloads“.","ok"); }
  function direct(){
    try{ var blob=new Blob([data],{type:mime}), a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ try{ URL.revokeObjectURL(a.href); a.remove(); }catch(e){} },1500); done(); }
    catch(e){ tell("Der Download ist hier nicht möglich. Öffne die Seite bitte im Browser am Computer.","bad"); }
  }
  var cl=window.claude;
  if(!(cl&&typeof cl.use==="function")){ direct(); return; }
  cl.use("downloads").then(function(dl){
    if(!dl){ direct(); return; }
    dl.save({filename:name,data:new Blob([data],{type:mime})}).then(done,function(e){
      var c=e&&e.code;
      if(c==="declined") tell("Der Download wurde abgebrochen. Klicke noch einmal auf den Button und bestätige das Fenster zum Speichern.","bad");
      else if(c==="rate_limited") tell("Bitte einen Moment warten und noch einmal auf den Button klicken.","bad");
      else if(c==="rejected_extension"||c==="extension_not_enabled") tell("Dieses Dateiformat kann hier nicht gespeichert werden. Bitte wähle das andere Format.","bad");
      else tell("Speichern ist in dieser Ansicht nicht möglich"+(c?" ("+c+")":"")+". Öffne die Seite bitte im Browser am Computer oder wähle das andere Format.","bad");
    });
  },direct);
}
var DOCX_MIME="application/vnd.openxmlformats-officedocument.wordprocessingml.document";
function saveBlocks(fmt,base,bl,tell){
  tell=tell||say;
  if(fmt==="pdf"){
    tell("PDF wird erstellt …","wait");
    loadPDF().then(function(J){ var buf; try{ buf=blocksPDF(J,bl); }catch(e){ tell("Die PDF-Datei konnte nicht erstellt werden. Bitte nutze die Word-Datei.","bad"); return; } saveFile(base+".pdf",buf,"application/pdf",tell); },
      function(){ tell("Die PDF-Funktion konnte nicht geladen werden. Bitte nutze die Word-Datei.","bad"); });
  } else { var u; try{ u=blocksDOCX(bl); }catch(e){ tell("Die Word-Datei konnte nicht erstellt werden. Bitte nutze die PDF-Datei.","bad"); return; } saveFile(base+".docx",u,DOCX_MIME,tell); }
}
function download(fmt){ if(!DOC) return; saveBlocks(fmt,"IT-English-"+docKind(DOC).replace(" und ","-")+"-Arbeitsblatt",sheetBlocks(DOC)); }

/* ---------- Spiel-Ebene für LIVE: Punkte, Level, Sterne, Konfetti, Ton, Vollbild ----------
   Sofort-Rückmeldung: Jede Antwort wird gleich gewertet (Auswahl beim Anklicken, Geschriebenes mit Enter oder „OK“), die Lösung erscheint,
   die Aufgabe ist danach gesperrt (LV.done). Punkte: 100 je richtige Antwort plus 10 je Antwort in Serie (höchstens +100), 250 Bonus für ein
   fehlerfreies Blatt. Jede Aufgabe bringt nur einmal Punkte (LV.got), auch nach „neu beginnen“. Sind alle beantwortet, erscheint das Ergebnis.
   wsProg1 = Punkte insgesamt, Zahl der Arbeitsblätter, bestes Ergebnis; wsSet1 = Ton. Beide stehen in progress.js (Fortschritts-Code). */
var PKEY="wsProg1", SKEY="wsSet1", FS=false, FSNAT=false, FSON=false, FXNEW=false, AC=null;
var LEVELS=[[0,"Trainee"],[1500,"Helpdesk Hero"],[4000,"Junior Admin"],[8000,"System Specialist"],[14000,"Senior Engineer"],[22000,"IT Architect"],[32000,"Worksheet Master"]];
function ld(k,d){ try{ var o=JSON.parse(localStorage.getItem(k)||"null"); if(o&&typeof o==="object"){ Object.keys(d).forEach(function(x){ if(o[x]==null) o[x]=d[x]; }); return o; } }catch(e){} return d; }
function sv(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function prog1(){ return ld(PKEY,{xp:0,n:0,best:0}); }
function snd(){ return !!ld(SKEY,{sound:false}).sound; }
function nf(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
function level(xp){ var i=0; for(var k=0;k<LEVELS.length;k++) if(xp>=LEVELS[k][0]) i=k; var nx=LEVELS[i+1]; return {i:i,name:LEVELS[i][1],from:LEVELS[i][0],next:nx?nx[0]:null}; }
function reduced(){ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
function stars(r,t){ var pc=t?r/t:0, n=pc>=1?3:(pc>=.75?2:(pc>=.5?1:0)); return '<span class="wl-stars" role="img" aria-label="'+n+' von 3 Sternen">'+"★★★".slice(0,n)+'<i>'+"★★★".slice(n)+'</i></span>'; }
function lvBar(){ var xp=prog1().xp, lv=level(xp), pc=lv.next?Math.round((xp-lv.from)/(lv.next-lv.from)*100):100;
  return '<p class="wl-lvl">Level <b>'+esc(lv.name)+'</b> · <b>'+nf(xp)+'</b> Punkte insgesamt'+(lv.next?' · noch '+nf(lv.next-xp)+' bis <b>'+esc(LEVELS[lv.i+1][1])+'</b>':' · höchstes Level erreicht')+'</p><div class="wl-pbar" aria-hidden="true"><i style="width:'+pc+'%"></i></div>'; }
var FX={c:null,ctx:null,p:[],raf:0}, FXC=["#00B2CA","#3DDC97","#FFD166","#FF8A80","#E8F0F5"];
function fxMount(){ if(!FX.c){ FX.c=document.createElement("canvas"); FX.c.className="ws-fx"; FX.c.setAttribute("aria-hidden","true"); } if(FX.c.parentNode!==app) app.appendChild(FX.c); }
function burst(n,fromEl){
  if(reduced()) return; fxMount();
  var W=window.innerWidth, H=window.innerHeight, b=fromEl&&fromEl.getBoundingClientRect?fromEl.getBoundingClientRect():{left:0,top:H*.3,width:W,height:0};
  if(FX.c.width!==W) FX.c.width=W; if(FX.c.height!==H) FX.c.height=H; if(!FX.ctx) FX.ctx=FX.c.getContext("2d");
  var x=b.left+b.width/2, y=Math.max(40,Math.min(H-40,b.top+b.height/2));
  for(var i=0;i<n;i++){ var a=Math.random()*Math.PI*2, v=3+Math.random()*7; FX.p.push({x:x+(Math.random()-.5)*b.width*.6,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,l:1,s:3+Math.random()*4,c:FXC[Math.floor(Math.random()*FXC.length)],r:Math.random()*6}); }
  if(!FX.raf) FX.raf=requestAnimationFrame(fxTick);
}
function fxTick(){
  var c=FX.ctx; c.clearRect(0,0,FX.c.width,FX.c.height);
  FX.p=FX.p.filter(function(q){ q.x+=q.vx; q.y+=q.vy; q.vy+=.32; q.vx*=.985; q.l-=.016; q.r+=.2; if(q.l<=0) return false;
    c.save(); c.globalAlpha=Math.max(0,q.l); c.translate(q.x,q.y); c.rotate(q.r); c.fillStyle=q.c; c.fillRect(-q.s/2,-q.s/2,q.s,q.s*.6); c.restore(); return true; });
  FX.raf=FX.p.length?requestAnimationFrame(fxTick):0;
}
function beep(kind){
  if(!snd()) return;
  try{
    if(!AC){ var C=window.AudioContext||window.webkitAudioContext; if(C) AC=new C(); }
    if(!AC) return; if(AC.state==="suspended") AC.resume();
    var seq=kind==="ok"?[[660,0],[880,.09]]:kind==="fan"?[[523,0],[659,.1],[784,.2],[1047,.32]]:kind==="tick"?[[740,0]]:[[220,0],[180,.12]];
    seq.forEach(function(n){ var o=AC.createOscillator(), g=AC.createGain(), t=AC.currentTime+n[1]; o.type=kind==="bad"?"sawtooth":"triangle"; o.frequency.value=n[0];
      g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(kind==="tick"?.05:.12,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.22); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+.25); });
  }catch(e){}
}
function fsEl(){ return document.fullscreenElement||document.webkitFullscreenElement||null; }
function fsApply(){
  var on=FS&&!!DOC&&S.mode==="live"; if(!on) FS=false;
  if(on===FSON) return; FSON=on;
  app.classList.toggle("ws-full",on); document.documentElement.style.overflow=on?"hidden":"";
  if(!on&&fsEl()===app){ try{ var ex=document.exitFullscreen||document.webkitExitFullscreen; if(ex){ var pr=ex.call(document); if(pr&&pr.catch) pr.catch(function(){}); } }catch(e){} }
  if(!on) FSNAT=false; else app.scrollTop=0;
}
function fsRequest(){ try{ var rq=app.requestFullscreen||app.webkitRequestFullscreen; if(rq){ var pr=rq.call(app); if(pr&&pr.catch) pr.catch(function(){}); } }catch(e){} }
function fsChange(){ if(fsEl()===app){ FSNAT=true; return; } if(FS&&FSNAT){ FS=false; FSNAT=false; render(false); } }
document.addEventListener("fullscreenchange",fsChange); document.addEventListener("webkitfullscreenchange",fsChange);
/* Gelöste Aufgaben (geloest.js): jede Aufgabe gibt nur einmal Punkte. Das Blatt selbst bleibt vollständig, damit alle mit demselben Link dasselbe Blatt haben und der Zwischenstand passt. */
function DN(){ return window.GWDone; }
function wsId(e,i){ return DN().id("ws "+e.type+" "+JSON.stringify(e.items[i]).slice(0,400),e.type==="match"?String(e.items[i][1]):String(e.items[i].ans||"")); }
function fresh(e,i,k){ if(!DN()||DN().add(wsId(e,i))) return true; LV.old=LV.old||{}; LV.old[k]=1; return false; }
function pts(){ var t=0; if(LV&&LV.got) Object.keys(LV.got).forEach(function(k){ t+=LV.got[k]|0; }); return t; }
/* Fortschritt beim Ausfüllen: Text, Balken und ein kleines Signal, wenn alles ausgefüllt ist */
function progUp(quiet){
  var sc=score(), p=document.getElementById("wlProg"), b=document.getElementById("wlBar"), go=app.querySelector('.wl-end [data-act="check"]');
  if(p) p.textContent=sc.f+" von "+sc.t+" beantwortet"; if(b) b.style.width=(sc.t?Math.round(sc.f/sc.t*100):0)+"%";

}

/* ---------- LIVE ---------- */
function nz(s){ return String(s||"").toLowerCase().replace(/[’`´]/g,"'").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/\([^)]*\)/g," ").replace(/[.,;:!?"„“”]/g," ").replace(/[-‐–]/g," ").replace(/\s+/g," ").trim(); }
function core(s){ var p=nz(s), q; do{ q=p; p=p.replace(/^(the|a|an|to|der|die|das|den|dem|des|ein|eine|einen|einem|einer|sich|etwas|etw|jdn|jdm) /,""); }while(p!==q); return p.replace(/ /g,""); }
function sameText(given,want){ if(!nz(given)) return false; var g=core(given); return String(want).split(/\s+\/\s+|;/).concat([want]).some(function(v){ return core(v)===g&&g!==""; }); }
function liveItems(e){ return e.items.map(function(it,i){
  if(e.type==="match") return {q:it[0],want:L(e.order.indexOf(i))+": "+it[1],en:it[0],de:it[1]};
  if(e.type==="gap") return {q:it.text,want:it.ans,en:it.en,de:it.de,tg:e.tg};
  if(e.type==="gmc") return {q:it.q,want:L(it.a)+") "+it.opts[it.a],gr:it.u};
  if(e.type==="ggap") return {q:it.text,want:it.ans,gr:it.u};
  return e.type==="de2en"?{q:it[1],want:it[0],en:it[0],de:it[1]}:{q:it[0],want:it[1],en:it[0],de:it[1]};
}); }
function isDone(ei,i){ return !!(LV&&(LV.checked||(LV.done&&LV.done[ei+":"+i]))); }
function given(ei,i){ return LV&&LV.ans[ei+":"+i]!=null?String(LV.ans[ei+":"+i]):""; }
function isRight(e,ei,i){
  var v=given(ei,i); if(v==="") return false;
  if(e.type==="match"){ var k=e.order[parseInt(v,10)]; return k!=null&&e.items[k][1]===e.items[i][1]; }
  if(e.type==="ggap"&&e.items[i].tn) return longForm(v)===longForm(e.items[i].ans);
  if(e.type==="gap"||e.type==="ggap") return nz(v)===nz(e.items[i].ans);
  if(e.type==="gmc") return parseInt(v,10)===e.items[i].a;
  return sameText(v,e.type==="de2en"?e.items[i][0]:e.items[i][1]);
}
function shown(e,ei,i){ var v=given(ei,i); if(v==="") return ""; if(e.type==="gmc"){ var j=parseInt(v,10), o=e.items[i].opts[j]; return o==null?"":L(j)+") "+o; } if(e.type==="match"){ var k=e.order[parseInt(v,10)]; return k==null?"":L(parseInt(v,10))+": "+e.items[k][1]; } return v; }
function score(){ var t=0,r=0,f=0; DOC.forEach(function(e,ei){ e.items.forEach(function(x,i){ t++; if(isDone(ei,i)){ f++; if(isRight(e,ei,i)) r++; } }); }); return {t:t,r:r,f:f}; }
function persist(){ if(!LV||!canShare()) return; try{ localStorage.setItem(LKEY,JSON.stringify({c:cfgCode(),name:LV.name,ans:LV.ans,checked:LV.checked,tries:LV.tries,got:LV.got||{},att:LV.att|0,done:LV.done||{},streak:LV.streak|0,old:LV.old||{}})); }catch(e){} }
function startLive(){
  LV={name:"",ans:{},checked:false,tries:0,got:{},att:0,done:{},streak:0};
  if(canShare()){ try{ var o=JSON.parse(localStorage.getItem(LKEY)||"null"); if(o&&o.c===cfgCode()&&o.ans){ LV={name:String(o.name||""),ans:o.ans,checked:!!o.checked,tries:o.tries|0,got:o.got&&typeof o.got==="object"?o.got:{},att:o.att|0,done:o.done&&typeof o.done==="object"?o.done:{},streak:o.streak|0,old:o.old&&typeof o.old==="object"?o.old:{}};
    /* Auswahl-Antworten ohne Wertung (alter Stand) entfernen, damit man sie neu anklicken kann */
    Object.keys(LV.ans).forEach(function(k){ var ei=+k.split(":")[0], e=DOC[ei]; if(!LV.checked&&!LV.done[k]&&e&&(e.type==="match"||e.type==="gmc")) delete LV.ans[k]; }); } }catch(e){} }
}
function mark(e,ei,i){
  if(!isDone(ei,i)) return "";
  var ok=isRight(e,ei,i), li=liveItems(e)[i], nw=LV.last===ei+":"+i;
  return (nw&&ok&&LV.lastq?'<span class="wl-plus" aria-hidden="true">+'+LV.lastq+'</span>':'')+'<span class="wl-res '+(ok?"ok":"bad")+(nw?" new":"")+'" style="--i:'+Math.min(40,ei*8+i)+'">'+(ok?"✓ richtig"+(LV.old&&LV.old[ei+":"+i]?" · schon früher gelöst, keine neuen Punkte":""):(given(ei,i)===""?"✗ keine Antwort":"✗ falsch"))+(ok?"":' · richtig: <b>'+esc(li.want)+'</b>')+'</span>'
    +(li.gr?exLink(li.gr):li.tg?'':'<button type="button" class="wl-i" data-info="'+ei+':'+i+'" aria-expanded="false" title="Erklärung zum Begriff" aria-label="Erklärung zu '+esc(li.en)+'">ⓘ Info</button>');
}
function fld(ei,i,cls,extra){ var v=given(ei,i), dn=isDone(ei,i), st=dn?(isRight(DOC[ei],ei,i)?" ok":" bad"):""; return '<input type="text" class="wl-in '+cls+st+'" id="wl'+ei+'_'+i+'" data-a="'+ei+':'+i+'" value="'+esc(v)+'" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" '+extra+(dn?' disabled':'')+'>'+(dn?'':'<button type="button" class="wl-ok" data-ok="'+ei+':'+i+'" aria-label="Antwort '+(i+1)+' bestätigen">OK</button>'); }
function liveView(){
  var sc=score(), fresh=FXNEW, h='<div class="wl'+(fresh?' wl-new':'')+'">'; FXNEW=false;
  var xp=prog1().xp, lv=level(xp), so=snd();
  h+='<div class="wl-hud"><div class="wl-hud-l"><span class="wl-badge">Level <b>'+esc(lv.name)+'</b></span><span class="wl-hpts"><b id="wlPts">'+nf(pts())+'</b> Punkte in diesem Arbeitsblatt · '+nf(xp)+' insgesamt</span>'+((LV.streak|0)>=2&&!LV.checked?'<span class="wl-streak">🔥 Serie: <b>'+LV.streak+'</b></span>':'')+'</div>'
    +'<div class="wl-hud-r"><button type="button" class="btn" data-act="sound" aria-pressed="'+so+'" title="Töne bei richtigen und falschen Antworten">'+(so?'🔊 Ton an':'🔈 Ton aus')+'</button><button type="button" class="btn wl-fsb" data-act="'+(FS?'fulloff':'full')+'" aria-pressed="'+FS+'">'+(FS?'Vollbild beenden':'⛶ Vollbild')+'</button></div>'
    +'<div class="wl-bar" role="img" aria-label="Fortschritt beim Ausfüllen"><i id="wlBar" style="width:'+(sc.t?Math.round(sc.f/sc.t*100):0)+'%"></i></div></div>';
  if(!LV.checked) h+='<p class="hint wl-how"><b>So geht es:</b> Du bekommst nach jeder Antwort sofort eine Rückmeldung. Auswahl-Aufgaben werden beim Anklicken gewertet, geschriebene Antworten mit <kbd>Enter</kbd> oder „OK“. Jede Aufgabe zählt einmal, also erst überlegen, dann antworten.</p>';
  if(!FS&&!LV.checked) h+='<p class="wl-tip"><b>Tipp: Nutze den Vollbildmodus.</b> So siehst du nur das Arbeitsblatt und kannst dich besser konzentrieren. <button type="button" class="gw" data-act="full">⛶ Vollbild starten</button></p>';
  h+='<div class="wl-head"><label class="wl-name"><span class="vt-lbl">Dein Name (für die gespeicherte Kopie)</span><input type="text" id="wlName" class="wl-in" value="'+esc(LV.name)+'" autocomplete="name" maxlength="60" placeholder="Vorname Nachname"></label><p class="wl-prog" id="wlProg">'+sc.f+' von '+sc.t+' ausgefüllt</p></div>';
  h+='<p class="hint"><b>Themen:</b> '+esc(topicNames(DOC))+'</p>';
  DOC.forEach(function(e,ei){
    var dn=e.items.filter(function(x,i){ return isDone(ei,i); }).length, er=e.items.filter(function(x,i){ return isDone(ei,i)&&isRight(e,ei,i); }).length;
    h+='<section class="wl-ex"><h3>Übung '+(ei+1)+': '+esc(e.title)+(dn?' <span class="wl-exr">'+er+' / '+dn+' richtig'+(dn===e.items.length?' '+stars(er,dn):'')+'</span>':'')+'</h3>';
    if(e.type==="match"){
      h+='<p class="wl-task">Ordne jedem englischen Ausdruck die passende deutsche Übersetzung zu. Wähle den Buchstaben.</p>';
      h+='<ol class="wl-bank" aria-label="Deutsche Übersetzungen">'+e.order.map(function(k,i){ return '<li><b>'+L(i)+'</b> '+esc(e.items[k][1])+'</li>'; }).join("")+'</ol>';
      h+='<ol class="wl-list">'+e.items.map(function(it,i){ var v=given(ei,i), st=isDone(ei,i)?(isRight(e,ei,i)?" ok":" bad"):"";
        return '<li><label for="wl'+ei+'_'+i+'" lang="en">'+esc(it[0])+'</label> <select class="wl-sel'+st+'" id="wl'+ei+'_'+i+'" data-a="'+ei+':'+i+'"'+(isDone(ei,i)?' disabled':'')+' aria-label="Übersetzung zu '+esc(it[0])+'"><option value="">–</option>'+e.order.map(function(k,j){ return '<option value="'+j+'"'+(v===String(j)?' selected':'')+'>'+L(j)+'</option>'; }).join("")+'</select>'+mark(e,ei,i)+'<div class="wl-ib" id="wlI'+ei+'_'+i+'"></div></li>'; }).join("")+'</ol>';
    } else if(e.type==="gap"){
      h+='<p class="wl-task">'+(e.tg?'Ergänze die fehlenden Wörter aus dem Wortkasten.':'Ergänze die fehlenden Wörter. Die deutsche Übersetzung hilft dir.')+'</p>';
      h+='<p class="wl-box"><b>Wortkasten:</b> '+e.bank.map(esc).join(' · ')+'</p>';
      h+='<ol class="wl-list">'+e.items.map(function(x,i){ var parts=String(x.text).split("@@");
        return '<li><span lang="en">'+esc(parts[0])+fld(ei,i,"wl-gap",'aria-label="Lücke '+(i+1)+'" size="'+Math.max(8,x.ans.length+3)+'"')+esc(parts.slice(1).join("________"))+'</span>'+(x.de?' <small>('+esc(x.de)+')</small>':'')+mark(e,ei,i)+'<div class="wl-ib" id="wlI'+ei+'_'+i+'"></div></li>'; }).join("")+'</ol>';
    } else if(e.type==="gmc"){
      h+='<p class="wl-task">Wähle die richtige Antwort. Es ist immer genau eine Antwort richtig.</p>';
      h+='<ol class="wl-list">'+e.items.map(function(x,i){ var v=given(ei,i), st=isDone(ei,i)?(isRight(e,ei,i)?" ok":" bad"):"";
        return '<li><span class="wl-q" lang="en">'+esc(x.q)+'</span><div class="wl-opts'+(x.opts.join("").length<=40?' row':'')+st+'" role="radiogroup" aria-label="Antworten zu Aufgabe '+(i+1)+'">'+x.opts.map(function(t,j){ return '<label class="wl-opt'+(isDone(ei,i)&&j===x.a?' right':'')+'"><input type="radio" name="wl'+ei+'_'+i+'" id="wl'+ei+'_'+i+'_'+j+'" data-a="'+ei+':'+i+'" value="'+j+'"'+(isDone(ei,i)?' disabled':'')+''+(v===String(j)?' checked':'')+'> <b>'+L(j)+'</b> <span lang="en">'+esc(t)+'</span></label>'; }).join("")+'</div>'+mark(e,ei,i)+'</li>'; }).join("")+'</ol>';
    } else if(e.type==="ggap"){
      h+='<p class="wl-task">'+esc(ggTask(e))+'</p>';
      h+='<ol class="wl-list">'+e.items.map(function(x,i){ var parts=String(x.text).split("@@");
        return '<li><span lang="en">'+esc(parts[0])+fld(ei,i,"wl-gap",'aria-label="Lücke '+(i+1)+'" size="'+(x.tn?Math.max(16,x.ans.length+6):Math.max(8,x.ans.length+3))+'"')+esc(parts.slice(1).join(""))+'</span> <small lang="en">('+esc(ggHint(x))+')</small>'+mark(e,ei,i)+'</li>'; }).join("")+'</ol>';
    } else {
      var de=e.type==="de2en";
      h+='<p class="wl-task">'+(de?'Schreibe die englische Wendung.':'Schreibe die deutsche Übersetzung.')+'</p>';
      h+='<ol class="wl-list">'+e.items.map(function(it,i){ return '<li><label for="wl'+ei+'_'+i+'" lang="'+(de?"de":"en")+'">'+esc(de?it[1]:it[0])+'</label>'+fld(ei,i,"wl-long",'lang="'+(de?"en":"de")+'"')+mark(e,ei,i)+'<div class="wl-ib" id="wlI'+ei+'_'+i+'"></div></li>'; }).join("")+'</ol>';
    }
    h+='</section>';
  });
  h+='<div class="wl-end">';
  if(LV.checked){
    var pc=sc.t?Math.round(sc.r/sc.t*100):0;
    h+='<div class="vt-fb '+(pc>=60?"ok":"bad")+' wl-result" id="wlResult" tabindex="-1"><div class="wl-big">'+stars(sc.r,sc.t)+(LV.gain?'<span class="wl-gain">+<b id="wlGain" data-v="'+(LV.gain|0)+'">'+(fresh&&!reduced()?0:nf(LV.gain))+'</b> Punkte</span>':'')+'</div>'
      +(LV.lvup?'<p class="wl-lvup">🎉 Neues Level erreicht: <b>'+esc(LV.lvup)+'</b></p>':'')
      +'<span class="res">'+(pc===100?'Perfekt! ':pc>=80?'Sehr gut! ':pc>=60?'Gut gemacht! ':'Bleib dran! ')+'Ergebnis: '+sc.r+' von '+sc.t+' richtig ('+pc+' %)</span>'+lvBar()+'<span class="wl-rt">Bei den Übersetzungen ist auch eine andere richtige Formulierung möglich; vergleiche deine Antwort mit der Lösung. Mit „Antworten löschen und neu beginnen“ kannst du das Arbeitsblatt noch einmal üben.</span></div>';
    h+='<div class="ws-save"><h3>Meine Arbeit speichern</h3><p>Speichere jetzt eine Kopie auf deinem Computer. Die Datei enthält deinen Namen, das Datum, alle deine Antworten und dein Ergebnis. Sie ist dein Nachweis, dass du das Arbeitsblatt bearbeitet hast.</p>'
      +'<div class="vt-row"><button type="button" class="gw ws-big" data-act="proofpdf">⬇ Meine Arbeit als PDF speichern</button><button type="button" class="gw" data-act="proofdoc">⬇ Als Word-Datei speichern</button></div>'+dlBox()+'</div>';
    h+='<div class="vt-row"><button type="button" class="btn" data-act="liveclear">Antworten löschen und neu beginnen</button></div>';
  } else {
    h+='<p class="hint" id="wlWarn" role="status" aria-live="polite"></p><div class="vt-start"><button type="button" class="gw tb-go" data-act="check">Arbeitsblatt abschließen ✓</button></div><p class="hint">Sobald alle Aufgaben beantwortet sind, erscheint dein Ergebnis von selbst. Danach kannst du eine Kopie deiner Arbeit speichern. Deine Antworten bleiben in diesem Browser gespeichert.</p>';
  }
  h+='</div></div>';
  return h;
}
function proofBlocks(){
  var sc=score(), pc=sc.t?Math.round(sc.r/sc.t*100):0, now=new Date(), G="#1B7F4B", R="#B3261E";
  var o=[{k:"h1",r:["IT English Arbeitsblatt – "+docKind(DOC)+" (LIVE)"]},{k:"p",r:[B("Name: "),LV.name||"(kein Name angegeben)"]},{k:"p",r:[B("Bearbeitet am: "),now.toLocaleDateString("de-DE")+", "+now.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})+" Uhr"]},{k:"p",r:[B("Themen: "),topicNames(DOC)]},{k:"p",r:[B("Ergebnis: "),sc.r+" von "+sc.t+" richtig ("+pc+" %), "+nf(pts())+" Punkte, "+sc.f+" von "+sc.t+" beantwortet, "+LV.tries+(LV.tries===1?" Durchgang":" Durchgänge")]}];
  DOC.forEach(function(e,ei){
    var li=liveItems(e), rr=e.items.filter(function(x,i){ return isRight(e,ei,i); }).length;
    o.push({k:"h2",r:["Übung "+(ei+1)+": "+e.title+" ("+rr+" von "+e.items.length+")"]});
    li.forEach(function(x,i){
      var ok=isRight(e,ei,i), v=shown(e,ei,i);
      o.push({k:"line",r:[(i+1)+". "+String(x.q).replace("@@","_____")+(e.type==="ggap"?"   ("+ggHint(e.items[i])+")":"")]});
      o.push({k:"small",r:["     Antwort: ",B(v||"(keine Antwort)"),"   ",{t:ok?"richtig":"falsch",b:1,c:ok?G:R}].concat(ok?[]:[{t:"   Lösung: "+x.want,c:"#555555"}])});
    });
  });
  o.push({k:"foot",r:["Diese Datei wurde von der Lernerin oder dem Lerner selbst im Browser erstellt; es wurden keine Daten übertragen. "+(canShare()?"Arbeitsblatt-Code: "+cfgCode()+" · ":"")+FOOT]});
  return o;
}
function saveProof(fmt){
  var nm=document.getElementById("wlName"); if(nm) LV.name=nm.value.trim();
  if(!LV.name){ say("Bitte trage zuerst oben deinen Namen ein. Er steht dann in der gespeicherten Datei.","bad"); if(nm){ nm.classList.add("bad"); nm.focus(); } return; }
  persist();
  var safe=LV.name.replace(/[^A-Za-z0-9ÄÖÜäöüß ._-]/g,"").replace(/\s+/g,"-").slice(0,40)||"Name";
  saveBlocks(fmt,"IT-English-Arbeitsblatt-"+safe,proofBlocks());
}

/* ---------- Ansicht des fertigen Arbeitsblatts ---------- */
function shareBox(){
  if(!canShare()) return '<p class="hint">Ein Arbeitsblatt aus einer eigenen Datei lässt sich nicht per Link teilen, weil der Text nur in deinem Browser liegt. Lade es als Word- oder PDF-Datei herunter und gib die Datei weiter.</p>';
  return '<details class="ws-share"'+(S.shareOpen?' open':'')+' id="wsShare"><summary>🔗 Link zum Teilen (gleiches Arbeitsblatt für alle)</summary>'
    +'<p class="hint">Wer diesen Link öffnet, bekommt genau dieses Arbeitsblatt in der LIVE-Version, mit denselben Aufgaben in derselben Reihenfolge.</p>'
    +'<div class="vt-row"><input class="tb-link" id="wsLink" readonly aria-label="Link zum Teilen" value="'+esc(cfgLink())+'"><button type="button" class="gw" data-act="copy">Link kopieren</button></div>'
    +'<p class="hint">Falls der Link bei jemandem nur die Auswahlseite öffnet: Code <code class="ws-c">'+esc(cfgCode())+'</code> dort unter „Du hast einen Link oder Code bekommen?“ einfügen.</p></details>';
}
function docView(){
  var live=S.mode==="live";
  var h=(FS&&live?'<button type="button" class="ws-fsexit" data-act="fulloff"><span aria-hidden="true">✕</span> Vollbild beenden <kbd>Esc</kbd></button>':'')+'<div class="tb-xbar"><span>'+(live?'LIVE-Arbeitsblatt':'Arbeitsblatt als '+(S.mode==="pdf"?'PDF':'Word')+'-Datei')+'</span><button type="button" class="tb-x" data-act="setup" aria-label="Arbeitsblatt schließen und zurück zum Generator"><b>✕</b> Schließen</button></div>';
  if(NOTE) h+='<p class="ws-note" role="status">'+esc(NOTE)+'</p>';
  h+='<div class="vt-row ws-tabs" role="group" aria-label="Format">'+MODES.map(function(m){ return '<button type="button" class="vt-seg" data-view="'+m[0]+'" aria-pressed="'+(S.mode===m[0])+'">'+m[1]+'</button>'; }).join("")+'<button type="button" class="btn" data-act="reshuffle">Neu mischen</button><button type="button" class="btn" data-act="setup">Zur Auswahl</button></div>';
  h+=shareBox();
  if(live) h+=liveView();
  else {
    var pdf=S.mode==="pdf";
    h+='<div class="ws-save ws-dl"><h3>⬇ Dein Arbeitsblatt ist fertig. Jetzt herunterladen:</h3>'
      +'<div class="vt-row"><button type="button" class="gw ws-big" data-act="'+(pdf?"dlpdf":"dldoc")+'" data-focus="1">⬇ '+(pdf?"PDF-Datei":"Word-Datei")+' herunterladen</button><button type="button" class="gw" data-act="'+(pdf?"dldoc":"dlpdf")+'">⬇ Als '+(pdf?"Word-Datei":"PDF-Datei")+'</button></div>'
      +dlBox()
      +'<p class="hint">So geht es: Button klicken, im Fenster „Speichern“ bestätigen, fertig. Die Datei liegt danach in deinem Ordner „Downloads“.</p>'
      +'<div class="vt-row"><label class="chk"><input type="checkbox" data-opt="key"'+(S.key?' checked':'')+'> Lösungsblatt am Ende</label></div></div>';
    h+='<p class="vt-lbl">Vorschau</p><div class="tb-doc" id="wsDoc">'+blocksHTML(sheetBlocks(DOC))+'</div>';
  }
  return h;
}
function render(focus){
  var setup=!DOC&&ESS; if(setup) ensureHost(); if(srcHost&&srcHost.parentNode===app) app.removeChild(srcHost);
  var st0=Array.prototype.map.call(app.querySelectorAll(".ws-panel"),function(x){ return x.scrollTop; });
  fsApply();
  var h=DOC?docView():(ESS?setupView():'<p class="hint">Die Arbeitsblätter werden geladen …</p>'); app.innerHTML=h;
  if(FX.c&&FX.p.length) app.appendChild(FX.c);
  if(DOC&&LV&&S.mode==="live") progUp(true);
  if(setup&&srcHost){ var hd=document.createElement("div"); hd.innerHTML='<h2 class="sec" style="margin-top:28px">Oder: Lückentext aus einer eigenen Datei</h2><p class="hint">Lade ein PDF, Word-Dokument, eine Textdatei oder ein Bild hoch. Danach erscheint oben im Generator eine Anleitung zum Erstellen.</p>'; app.appendChild(hd); app.appendChild(srcHost); }
  if(setup){ var nt=document.createElement("div"); nt.innerHTML=NOTES; app.appendChild(nt.firstChild); Array.prototype.forEach.call(app.querySelectorAll(".ws-panel"),function(x,i){ if(st0[i]) x.scrollTop=st0[i]; }); }
  var f=app.querySelector("[data-focus]"); if(f&&focus!==false){ try{ f.focus({preventScroll:true}); }catch(e){} }
}
/* auto: nach dem Erstellen sofort das Speichern-Fenster öffnen (nur bei Word/PDF und nur nach einem Klick) */
function make(auto){
  if(!S.seed) newSeed(); DOC=build(); DL={st:"",msg:""};
  if(!DOC.length){ DOC=null; LV=null; NOTE="Zu dieser Auswahl gibt es keine passenden Aufgaben. Wähle eine andere Übung oder weitere Themen."; render(false); return; }
  if(S.mode==="live") startLive(); else LV=null;
  if(canShare()){ applied=cfgCode(); setHash(applied); } else applied="";
  render(S.mode!=="live"); window.scrollTo(0,0); if(window.GWPress) window.GWPress.pull();
  if(S.mode==="pdf") loadPDF().catch(function(){});
  if(auto&&S.mode!=="live") download(S.mode);
}
function switchView(m){
  if(!DOC||m===S.mode) return; S.mode=m; DL={st:"",msg:""};
  if(m==="live"){ if(!LV) startLive(); } else loadPDF().catch(function(){});
  render(false);
}
function closeDoc(){ FS=false; DOC=null; LV=null; NOTE=""; applied=""; setHash("arbeitsblatt"); render(false); window.scrollTo(0,0); }
function copyLink(){
  var inp=document.getElementById("wsLink"); if(!inp) return; inp.select();
  function ok(){ sayShare("✓ Link kopiert. Du kannst ihn jetzt einfügen und weitergeben."); } function no(){ sayShare("Kopieren ist hier gesperrt. Der Link ist markiert: Strg+C (Mac: Cmd+C) drücken."); }
  try{ if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(inp.value).then(ok,function(){ try{ if(document.execCommand("copy")) ok(); else no(); }catch(e){ no(); } }); else if(document.execCommand("copy")) ok(); else no(); }catch(err){ no(); }
}
function sayShare(t){ var d=document.getElementById("wsShare"); if(!d) return; var m=d.querySelector(".ws-cm"); if(!m){ m=document.createElement("p"); m.className="ws-cm ws-dlmsg ok"; m.setAttribute("role","status"); d.appendChild(m); } m.textContent=t; }
function check(){
  if(!LV||LV.checked) return;
  var sc=score(), w=document.getElementById("wlWarn");
  if(sc.f<sc.t&&!LV.warned){ LV.warned=true; if(w){ w.textContent="Du hast "+(sc.t-sc.f)+" von "+sc.t+" Aufgaben noch nicht beantwortet. Klicke noch einmal auf „Arbeitsblatt abschließen“, wenn du trotzdem abschließen möchtest. Offene Aufgaben zählen dann als falsch."; w.style.color="#FFB86B"; } return; }
  finish();
}
/* Abschluss: offene Aufgaben werten, Bonus, Ergebnis mit Effekten */
function finish(){
  var nm=document.getElementById("wlName"); if(nm) LV.name=nm.value.trim();
  LV.got=LV.got||{}; LV.done=LV.done||{}; DL={st:"",msg:""};
  var P=prog1(), lv0=level(P.xp).i, add=0;
  DOC.forEach(function(e,ei){ e.items.forEach(function(x,i){ var k=ei+":"+i; if(!LV.done[k]){ LV.done[k]=1; if(isRight(e,ei,i)&&!LV.got[k]&&fresh(e,i,k)){ LV.got[k]=100; add+=100; } } }); });
  LV.checked=true; LV.tries=(LV.tries|0)+1; LV.att=(LV.att|0)+1; LV.last=""; LV.lastq=0;
  var sc=score(), perfect=sc.t>0&&sc.r===sc.t, pc=sc.t?Math.round(sc.r/sc.t*100):0;
  if(perfect&&!LV.got.all&&!(LV.old&&Object.keys(LV.old).length)){ LV.got.all=250; add+=250; }   /* Bonus nur, wenn alle Aufgaben neu gelöst wurden */
  P.xp+=add; if(LV.att===1) P.n=(P.n|0)+1; if(pc>(P.best|0)) P.best=pc; sv(PKEY,P);
  var lv1=level(P.xp); if(lv1.i>lv0) LV.lvup=lv1.name; LV.gain=pts(); FXNEW=true; persist(); render(false);
  var r=document.getElementById("wlResult"); if(r){ r.scrollIntoView({behavior:reduced()?"auto":"smooth",block:"center"}); try{ r.focus({preventScroll:true}); }catch(e){} }
  var ge=document.getElementById("wlGain");
  if(ge&&!reduced()){ var t0=0, V=LV.gain; (function step(ts){ if(!t0) t0=ts; var f=Math.min(1,(ts-t0)/800); ge.textContent=nf(V*(1-Math.pow(1-f,3))); if(f<1) requestAnimationFrame(step); })(performance.now()); }
  if(perfect){ beep("fan"); burst(90,r); setTimeout(function(){ burst(70,null); },350); setTimeout(function(){ burst(60,r); },750); }
  else if(pc>=60){ beep("ok"); burst(Math.min(70,10+sc.r*3),r); }
  else beep("bad");
}
/* Sofort-Rückmeldung für eine Aufgabe (k = "Übung:Aufgabe") */
function evalItem(k){
  if(!LV||!DOC||LV.checked) return;
  var a=String(k).split(":"), ei=+a[0], i=+a[1], e=DOC[ei]; if(!e||!e.items[i]||isDone(ei,i)) return;
  if(given(ei,i)===""){ var f0=document.getElementById("wl"+ei+"_"+i); if(f0) try{ f0.focus(); }catch(x){} return; }
  LV.done=LV.done||{}; LV.got=LV.got||{}; LV.done[k]=1; LV.last=k; LV.lastq=0;
  var ok=isRight(e,ei,i), P=prog1(), lv0=level(P.xp).i, up="";
  if(ok){ LV.streak=(LV.streak|0)+1; if(!LV.got[k]&&fresh(e,i,k)){ var q=100+10*Math.min(LV.streak-1,10); LV.got[k]=q; LV.lastq=q; P.xp+=q; sv(PKEY,P); } } else LV.streak=0;
  var lv1=level(P.xp); if(lv1.i>lv0){ up=lv1.name; LV.lvup=up; }
  persist();
  var sc=score(); if(sc.f>=sc.t){ finish(); return; }
  render(false);
  var fe=document.getElementById("wl"+ei+"_"+i)||document.getElementById("wl"+ei+"_"+i+"_0"), li=fe&&fe.closest?fe.closest("li"):null, rs=li&&li.querySelector(".wl-res");
  if(ok){ beep((LV.streak|0)>=5?"fan":"ok"); burst((LV.streak|0)>=5?30:14,rs||li); } else beep("bad");
  if(up) setTimeout(function(){ burst(70,null); beep("fan"); },400);
  /* weiter zur nächsten offenen Aufgabe */
  var all=[]; DOC.forEach(function(x,xi){ x.items.forEach(function(y,yi){ all.push([xi,yi]); }); });
  var at=0; all.forEach(function(z,n){ if(z[0]===ei&&z[1]===i) at=n; });
  for(var n=1;n<=all.length;n++){ var z=all[(at+n)%all.length]; if(!isDone(z[0],z[1])){ var nx=document.getElementById("wl"+z[0]+"_"+z[1])||document.getElementById("wl"+z[0]+"_"+z[1]+"_0"); if(nx) try{ nx.focus({preventScroll:true}); }catch(x){} break; } }
}
function info(btn){
  var k=btn.dataset.info.split(":"), ei=+k[0], i=+k[1], box=document.getElementById("wlI"+ei+"_"+i); if(!box) return;
  if(btn.getAttribute("aria-expanded")==="true"){ btn.setAttribute("aria-expanded","false"); if(window.GWInfo) window.GWInfo.clear(box); else box.innerHTML=""; box.className="wl-ib"; return; }
  var li=liveItems(DOC[ei])[i], mt=termMeta()[String(li.en).toLowerCase()]||{};
  btn.setAttribute("aria-expanded","true");
  if(window.GWInfo) window.GWInfo.show(box,{t:li.en,d:li.de,lf:mt.lf||"",c:mt.c||""}); else box.textContent=li.en+" = "+li.de;
}

/* ---------- Ereignisse ---------- */
app.addEventListener("click",function(e){
  var t=e.target.closest("button"); if(!t||!app.contains(t)) return;
  if(t.dataset.n){ S.n=parseInt(t.dataset.n,10); render(false); return; }
  if(t.dataset.mode){ S.mode=t.dataset.mode; if(S.mode==="pdf") loadPDF().catch(function(){}); render(false); var mb=app.querySelector('[data-mode="'+S.mode+'"]'); if(mb) mb.focus(); return; }
  if(t.dataset.view){ switchView(t.dataset.view); var vb=app.querySelector('[data-view="'+S.mode+'"]'); if(vb) vb.focus(); return; }
  if(t.dataset.info){ info(t); return; }
  if(t.dataset.ok){ evalItem(t.dataset.ok); return; }
  if(t.dataset.rm){ delete S.src[t.dataset.rm]; render(false); return; }
  if(t.dataset.ga!=null){ UI.ga=t.dataset.ga; UI.gopen=true; if(UI.ga&&UI.ga!==GZ) kickGR(); render(false); var gb=Array.prototype.filter.call(app.querySelectorAll("[data-ga]"),function(x){return x.dataset.ga===UI.ga;})[0]; if(gb) try{ gb.focus({preventScroll:true}); }catch(x){} return; }
  if(t.dataset.grpall){ var gg=allAreas().filter(function(x){return x.g===t.dataset.grpall;}), gon=gg.every(function(x){return S.src[x.id];}); gg.forEach(function(x){ if(gon) delete S.src[x.id]; else S.src[x.id]=true; }); if(!gon&&isGG(t.dataset.grpall)) gOn(); render(false); return; }
  var a=t.dataset.act; if(!a) return;
  if(a==="ess"){ S.src={}; ESS.areas.forEach(function(x){ S.src["e:"+x.id]=true; }); UI.g=""; UI.open=false; render(false); }
  else if(a==="none"){ S.src={}; render(false); }
  else if(a==="grpnone"){ allAreas().forEach(function(x){ if(x.g===UI.g) delete S.src[x.id]; }); render(false); }
  else if(a==="gnone"){ gAreas().forEach(function(x){ delete S.src[x.id]; }); render(false); }
  else if(a==="gddclose"){ UI.gopen=false; render(false); var gm=app.querySelector("#wsGD summary"); if(gm) gm.focus(); }
  else if(a==="ddclose"){ UI.open=false; render(false); var sm=app.querySelector("#wsDD summary"); if(sm) sm.focus(); }
  else if(a==="rand"){ S.src={}; shuf(allAreas().filter(function(x){return x.k!=="g";}),Math.random).slice(0,3).forEach(function(x){ S.src[x.id]=true; }); UI.g=""; UI.open=false; render(false); }
  else if(a==="grand"||a==="mix"){
    /* Zufalls-Units aus dem gerade gezeigten Grammatik-Bereich, sonst aus Essential und Intermediate (Units 1–257) */
    var ga=gAreas(), gc=UI.ga?ga.filter(function(x){return x.g===UI.ga;}):ga.filter(function(x){return x.n<=257;}), k=a==="mix"?2:3;
    S.src={}; if(a==="mix") shuf(allAreas().filter(function(x){return x.k!=="g";}),Math.random).slice(0,2).forEach(function(x){ S.src[x.id]=true; });
    var pk=shuf(gc,Math.random).slice(0,k); pk.forEach(function(x){ S.src[x.id]=true; });
    UI.g=""; UI.open=false; UI.f=""; UI.gopen=false; gOn(); render(false);
  }
  else if(a==="make"){ NOTE=""; S.shareOpen=true; newSeed(); make(true); }
  else if(a==="reshuffle"){ NOTE=""; newSeed(); make(false); }
  else if(a==="setup") closeDoc();
  else if(a==="dldoc") download("doc");
  else if(a==="dlpdf") download("pdf");
  else if(a==="copy") copyLink();
  else if(a==="check") check();
  else if(a==="proofpdf") saveProof("pdf");
  else if(a==="proofdoc") saveProof("doc");
  else if(a==="full"){ FS=true; fsRequest(); render(false); var fb=app.querySelector(".ws-fsexit"); if(fb) try{ fb.focus({preventScroll:true}); }catch(x){} }
  else if(a==="fulloff"){ FS=false; render(false); var fo2=app.querySelector('.wl-hud [data-act="full"]'); if(fo2) try{ fo2.focus({preventScroll:true}); }catch(x){} }
  else if(a==="sound"){ var st1=ld(SKEY,{sound:false}); st1.sound=!st1.sound; sv(SKEY,st1); render(false); beep("ok"); var sb=app.querySelector('[data-act="sound"]'); if(sb) try{ sb.focus({preventScroll:true}); }catch(x){} }
  else if(a==="liveclear"){ LV={name:LV.name,ans:{},checked:false,tries:LV.tries|0,got:LV.got||{},att:LV.att|0,done:{},streak:0}; try{ localStorage.removeItem(LKEY); }catch(x){} render(false); window.scrollTo(0,0); }
  else if(a==="resume"){ var sv=savedLive(); if(sv) openCode(sv.c); }
  else if(a==="dropsaved"){ try{ localStorage.removeItem(LKEY); }catch(x){} render(false); }
  else if(a==="opencode"){ var ci=document.getElementById("wsCodeIn"), c=findCode(ci&&ci.value); if(c) openCode(c); else { NOTE="Das ist kein gültiger Link oder Code. Er muss „ab-“ enthalten."; render(false); } }
});
app.addEventListener("input",function(e){
  var t=e.target;
  if(t.id==="wsGFilt"){ UI.gf=t.value; var q=t.value.toLowerCase().trim(), any=false; Array.prototype.forEach.call(app.querySelectorAll(".ws-gpanel .ws-ggrp"),function(g){ var v=0; Array.prototype.forEach.call(g.querySelectorAll(".vt-chip"),function(c){ var hd=!!q&&String(c.dataset.t||"").indexOf(q)<0; c.hidden=hd; if(!hd) v++; }); g.hidden=!v; if(v) any=true; }); var nn2=document.getElementById("wsGNone"); if(nn2) nn2.hidden=any; return; }
  if(t.id==="wsFilt"){ UI.f=t.value; var f=t.value.toLowerCase().trim(); Array.prototype.forEach.call(app.querySelectorAll(".ws-panel .vt-chip"),function(c){ c.hidden=!!f&&String(c.dataset.t||"").indexOf(f)<0; }); return; }
  if(!LV||!DOC) return;
  if(t.id==="wlName"){ LV.name=t.value; t.classList.remove("bad"); persist(); return; }
  if(t.dataset&&t.dataset.a){ LV.ans[t.dataset.a]=t.value; if(t.value==="") delete LV.ans[t.dataset.a]; t.classList.remove("ok","bad"); progUp(); persist(); }
});
app.addEventListener("change",function(e){
  var t=e.target;
  if(t.id==="wsGrp"){ UI.g=t.value; UI.open=true; UI.f=""; if(isGG(UI.g)&&UI.g!==GZ) kickGR(); render(false); var s2=app.querySelector("#wsDD summary"); if(s2) s2.focus(); }
  else if(t.type==="radio"&&t.dataset.a&&LV&&DOC){ LV.ans[t.dataset.a]=t.value; evalItem(t.dataset.a); }
  else if(t.tagName==="SELECT"&&t.dataset.a&&LV&&DOC){ if(t.value!==""){ LV.ans[t.dataset.a]=t.value; evalItem(t.dataset.a); } }
  else if(t.dataset.src){ var sid=t.dataset.src; S.src[sid]=t.checked; if(t.checked&&/^[gz]:/.test(sid)) gOn(); render(false); var cb=Array.prototype.filter.call(app.querySelectorAll("input[data-src]"),function(x){return x.dataset.src===sid;})[0]; if(cb) cb.focus({preventScroll:true}); }
  else if(t.dataset.type){ S.types[t.dataset.type]=t.checked; render(false); }
  else if(t.dataset.opt){ S.key=t.checked; if(DOC){ var d=document.getElementById("wsDoc"); if(d) d.innerHTML=blocksHTML(sheetBlocks(DOC)); if(canShare()){ applied=cfgCode(); setHash(applied); var l=document.getElementById("wsLink"); if(l) l.value=cfgLink(); var cc=app.querySelector(".ws-c"); if(cc) cc.textContent=applied; } } else render(false); }
});
app.addEventListener("keydown",function(e){ var kt=e.target; if(e.key==="Enter"&&kt&&kt.tagName==="INPUT"&&kt.type==="text"&&kt.dataset&&kt.dataset.a&&LV&&DOC){ e.preventDefault(); LV.ans[kt.dataset.a]=kt.value; evalItem(kt.dataset.a); return; }
  if(e.key==="Enter"&&e.target&&e.target.id==="wsCodeIn"){ e.preventDefault(); var b=app.querySelector('[data-act="opencode"]'); if(b) b.click(); } });
app.addEventListener("toggle",function(e){ if(e.target&&e.target.id==="wsGD"){ UI.gopen=e.target.open; if(UI.gopen){ var d0=document.getElementById("wsDD"); if(d0&&d0.open){ d0.open=false; UI.open=false; } } } if(e.target&&e.target.id==="wsDD"&&e.target.open){ var d1=document.getElementById("wsGD"); if(d1&&d1.open){ d1.open=false; UI.gopen=false; } } if(e.target&&e.target.id==="wsDD") UI.open=e.target.open; if(e.target&&e.target.id==="wsShare") S.shareOpen=e.target.open; },true);
function ddClose(){ var d=document.getElementById("wsDD"); if(d&&d.open){ d.open=false; UI.open=false; return true; } UI.open=false; return false; }
document.addEventListener("click",function(e){ var t=e.target; if(UI.gopen&&!(t&&t.closest&&t.closest("#wsGD"))){ var gd=document.getElementById("wsGD"); if(gd) gd.open=false; UI.gopen=false; } if(!UI.open) return; if(t&&t.closest&&(t.closest("#wsDD")||t.closest("#wsGrp"))) return; ddClose(); });
document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&FS&&DOC){ FS=false; render(false); return; }
  if(e.key==="Escape"&&UI.gopen&&!DOC){ var gd=document.getElementById("wsGD"); if(gd){ gd.open=false; UI.gopen=false; var gs0=gd.querySelector("summary"); if(gs0) gs0.focus(); } }
  if(e.key==="Escape"&&UI.open&&!DOC){ if(ddClose()){ var sm=app.querySelector("#wsDD summary"); if(sm) sm.focus(); } } });
/* Klick auf den Seitentitel lädt neu (TITLE-RELOAD): vorher den Arbeitsblatt-Namen aus der Adresse nehmen, damit die Seite leer startet */
function plainHash(e){ var t=e.target; if(!t||!t.closest||!t.closest("#page-arbeitsblatt>header h1")) return; if(e.type==="keydown"&&e.key!=="Enter") return; try{ if(location.hash.indexOf("#ab-")===0) history.replaceState(null,"","#arbeitsblatt"); }catch(x){} }
document.addEventListener("click",plainHash,true); document.addEventListener("keydown",plainHash,true);

function applyHash(){
  var h=location.hash.slice(1); if(FS&&h.indexOf("ab-")!==0&&h!=="arbeitsblatt"){ FS=false; fsApply(); }
  if(!ESS||!TOP) return;
  if(h.indexOf("ab-")===0){ if(h===applied) return; applied=h; openCode(h); if(!DOC) applied=""; return; }
  if(h.indexOf("arbeitsblatt?c=")!==0) return;          /* alter Link, funktioniert nur außerhalb von claude.ai */
  var c=h.slice(15); if(c===applied) return; applied=c;
  try{ var o=JSON.parse(decodeURIComponent(escape(atob(c.replace(/-/g,"+").replace(/_/g,"/")))));
    S.src={}; (o.s||[]).forEach(function(k){ S.src[k]=true; }); UI.g=""; UI.open=false; S.types={match:false,gap:false,de2en:false,en2de:false,tgap:false}; (o.t||[]).forEach(function(k){ if(k in S.types) S.types[k]=true; });
    S.n=[8,10,12,15].indexOf(o.n)>=0?o.n:10; S.seed=Math.abs(parseInt(o.r,10))||0; S.key=o.k!==0; S.mode="live";
    if(selected().length&&nsel()&&S.seed) make(false); else render(false);
  }catch(err){ render(false); }
}
window.addEventListener("hashchange",applyHash);

var CSS=".ws-note{margin:0 0 14px;padding:10px 14px;border:1px solid #FFB86B;border-radius:10px;color:#FFD9A8;font-size:14px}"
+".ws-code,.ws-share{margin-top:18px;border:1px solid var(--line);border-radius:12px;padding:10px 14px;background:var(--surface)}.ws-code summary,.ws-share summary{cursor:pointer;font-weight:600;color:var(--accent);font-size:15px}.ws-share[open],.ws-code[open]{padding-bottom:14px}"
+".ws-c{font:500 13px var(--mono);color:var(--text);background:var(--surface2);padding:2px 6px;border-radius:6px;overflow-wrap:anywhere;user-select:all}"
+".ws-tabs{margin-top:16px}.ws-tabs .btn{min-height:40px;padding:8px 14px;cursor:pointer}"
+".ws-save{margin-top:18px;padding:16px 18px;border:2px solid var(--accent);border-radius:14px;background:rgba(0,178,202,.09)}.ws-save h3{margin:0 0 6px;font:600 19px var(--display);color:var(--text)}.ws-save p{margin:6px 0 0;font-size:14.5px;line-height:1.55}"
+".ws-save .gw,.ws-share .gw,.wl-end .gw{cursor:pointer;background:transparent;font-family:inherit}.ws-resume .gw{cursor:pointer;font-family:inherit;background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.ws-resume .gw:hover{filter:brightness(1.1)}.ws-save .gw.ws-big{background:var(--accent);color:var(--accent-ink);font-size:17px;padding:14px 24px;box-shadow:0 0 0 4px rgba(0,178,202,.22)}.ws-save .gw.ws-big:hover{filter:brightness(1.1)}"
+".ws-dlmsg{margin:12px 0 0;font-size:15px;font-weight:600;min-height:1.4em;color:var(--muted)}.ws-dlmsg:empty{display:none}.ws-dlmsg.ok{color:var(--ok)}.ws-dlmsg.bad{color:#FF8A80}.ws-dlmsg.wait{color:#FFD166}"
+".wl{margin-top:18px}.wl-head{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:flex-end;justify-content:space-between}.wl-name{display:flex;flex-direction:column;gap:6px;flex:1 1 260px;max-width:420px}.wl-name .vt-lbl{margin:0}.wl-prog{margin:0;font:500 13px var(--mono);color:var(--muted)}"
+".wl-ex{margin-top:22px;padding:16px 18px;border:1px solid var(--line);border-radius:14px;background:var(--surface)}.wl-ex h3{margin:0 0 6px;font:600 18px var(--display);color:var(--accent)}.wl-task{margin:0 0 10px;font-size:14.5px;color:var(--muted)}"
+".wl-box,.wl-bank{margin:0 0 12px;padding:10px 14px;border:1px dashed var(--accent);border-radius:10px;font-size:15px;line-height:1.7}.wl-bank{list-style:none;columns:2 260px;column-gap:28px}.wl-bank li{break-inside:avoid}.wl-bank b,.wl-box b{color:var(--accent);margin-right:6px}"
+".wl-list{margin:0;padding-left:26px}.wl-list li{margin:9px 0;font-size:16px;line-height:1.9}.wl-list small{color:var(--muted)}.wl-list label{margin-right:8px}"
+".wl-in,.wl-sel{font:500 16px var(--body);color:var(--text);background:var(--bg,#0B1E2B);border:1px solid var(--line);border-radius:8px;padding:6px 10px;min-height:38px;max-width:100%}.wl-in:focus,.wl-sel:focus{outline:2px solid var(--accent);outline-offset:1px;border-color:var(--accent)}"
+".wl-gap{margin:0 4px;text-align:center}.wl-long{display:block;width:100%;max-width:520px;margin-top:4px}.wl-in.ok,.wl-sel.ok{border-color:var(--ok)}.wl-in.bad,.wl-sel.bad{border-color:#FF6B6B}"
+".wl-res{display:inline-block;margin-left:10px;font-size:14px;font-weight:600}.wl-res.ok{color:var(--ok)}.wl-res.bad{color:#FF8A80}.wl-res b{color:var(--text)}"
+".wl-i{margin-left:10px;cursor:pointer;font:600 13px var(--body);color:var(--accent);background:transparent;border:1px solid var(--line);border-radius:999px;padding:3px 10px;min-height:28px}.wl-i:hover,.wl-i[aria-expanded=true]{border-color:var(--accent)}.wl-ib.gwi{line-height:1.5;font-size:15px}"
+".wl-q{display:block;font-weight:500}.wl-opts{display:flex;flex-direction:column;gap:5px;margin:6px 0 4px}.wl-opts.row{flex-direction:row;flex-wrap:wrap;gap:8px}"
+".wl-list .wl-opt{display:flex;gap:8px;align-items:baseline;margin:0;padding:5px 12px;border:1px solid var(--line);border-radius:8px;cursor:pointer;line-height:1.5;font-size:15.5px}.wl-opt:hover{border-color:var(--accent)}.wl-opt input{accent-color:var(--accent);margin:0;flex:0 0 auto;width:16px;height:16px;transform:translateY(2px)}.wl-opt b{color:var(--accent);flex:0 0 auto}"
+".wl-opt:has(input:checked){border-color:var(--accent);background:rgba(0,178,202,.08)}.wl-opts.bad .wl-opt:has(input:checked){border-color:#FF6B6B;background:transparent}.wl-list .wl-opt.right{border-color:var(--ok)}"
+"a.wl-i{display:inline-flex;align-items:center;text-decoration:none}"
+".ws-gpick{grid-template-columns:1fr;margin-top:12px}.ws-gpanel .ws-pa{align-items:center}.ws-gpanel .ws-gfilt{flex:1 1 240px;width:auto;margin:0;min-width:0}.ws-gareas{margin:2px 0 4px}.ws-gareas .vt-seg{font-size:13px;padding:6px 12px;min-height:34px}.ws-gt{margin:14px 0 2px;font:600 13px var(--display);letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}.ws-gt small{color:var(--muted);font-weight:500}.ws-ggrp[hidden],.ws-gnone[hidden]{display:none!important}.ws-gpanel{max-height:min(64vh,520px)}"
+".ws-filt{display:block;width:100%;margin:0 0 10px;font-size:15px}.vt-chip[hidden]{display:none!important}.chk.ws-off{opacity:.5}.ws-gh{margin-top:6px}"
+".wl-hud{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;margin:0 0 14px;padding:10px 14px 12px;border:1px solid var(--line);border-radius:14px;background:var(--surface)}.wl-hud-l{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}.wl-hud-r{display:flex;gap:8px;flex-wrap:wrap}.wl-hud .btn{min-height:36px;cursor:pointer}"
+".wl-badge{padding:4px 12px;border-radius:999px;border:1px solid var(--accent);font-size:13.5px}.wl-badge b{color:var(--accent)}.wl-hpts{font:500 13px var(--mono);color:var(--muted)}.wl-hpts b{color:#FFD166;font-size:15px}"
+".wl-bar,.wl-pbar{flex:1 1 100%;height:8px;border-radius:999px;background:var(--surface2);overflow:hidden}.wl-bar i,.wl-pbar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .35s ease}.wl-pbar{margin:6px 0 8px;max-width:420px}"
+".wl-tip{margin:0 0 14px;padding:10px 14px;border-left:4px solid var(--accent);background:rgba(0,178,202,.08);border-radius:8px;font-size:15px;line-height:1.6}.wl-tip b{font-size:16px}.wl-tip .gw{margin-left:8px;cursor:pointer;background:transparent;font-family:inherit}"
+".wl-stars{color:#FFD166;letter-spacing:2px}.wl-stars i{font-style:normal;color:var(--line)}.wl-exr{float:right;font:500 14px var(--mono);color:var(--muted)}.wl-big{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin-bottom:4px}.wl-big .wl-stars{font-size:30px}.wl-gain{font:700 22px var(--display);color:#FFD166}.wl-lvup{margin:4px 0;font-size:17px}.wl-lvup b{color:var(--accent)}.wl-lvl{margin:8px 0 0;font-size:14px}.wl-rt{display:block;font-size:14px}"
+".wl-end .gw.wl-ready{background:var(--accent);color:var(--accent-ink);box-shadow:0 0 0 4px rgba(0,178,202,.25);animation:wlPulse 1.4s ease-in-out infinite}"
+"@keyframes wlPulse{50%{box-shadow:0 0 0 10px rgba(0,178,202,.08)}}@keyframes wlPop{0%{transform:scale(.5);opacity:0}70%{transform:scale(1.12)}100%{transform:none;opacity:1}}@keyframes wlShake{20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}"
+".wl-new .wl-res{animation:wlPop .4s both;animation-delay:calc(var(--i,0)*45ms)}.wl-new .wl-res.bad{animation-name:wlPop,wlShake;animation-duration:.4s,.4s;animation-delay:calc(var(--i,0)*45ms),calc(var(--i,0)*45ms + .4s)}.wl-new .wl-result{animation:wlPop .5s both}.wl-new .wl-big .wl-stars{display:inline-block;animation:wlPop .7s .2s both}"
+".ws-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1001}.ws-fsexit{display:none}"
+"#wsApp.ws-full{position:fixed;inset:0;z-index:1000;margin:0;width:auto;max-width:none;overflow:auto;padding:72px clamp(12px,3vw,36px) clamp(16px,4vh,36px);background:radial-gradient(1200px 600px at 50% 0%,#0f2230 0%,var(--bg) 70%)}#wsApp.ws-full>*{max-width:1040px;margin-left:auto;margin-right:auto}"
+"#wsApp.ws-full .ws-fsexit{display:inline-flex;align-items:center;gap:8px;position:fixed;top:12px;right:14px;z-index:8;width:auto;min-height:44px;margin:0;padding:0 16px;border-radius:999px;border:2px solid var(--accent);background:var(--surface);color:var(--text);font:700 15px var(--body);cursor:pointer}#wsApp.ws-full .ws-fsexit span{color:var(--accent);font-size:17px}#wsApp.ws-full .ws-fsexit kbd{font:500 12px var(--mono);padding:2px 7px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--muted)}"
+"#wsApp.ws-full .ws-share,#wsApp.ws-full .tb-xbar{display:none}#wsApp.ws-full .wl-hud{position:sticky;top:-60px;z-index:5;box-shadow:0 8px 20px rgba(0,0,0,.4)}#wsApp.ws-full .wl-list li{font-size:clamp(16px,1.4vw,19px)}#wsApp.ws-full .wl-list .wl-opt{font-size:clamp(15.5px,1.3vw,18px)}#wsApp.ws-full .wl-ex h3{font-size:clamp(18px,1.7vw,22px)}"
+"@media (prefers-reduced-motion:reduce){.wl *{animation:none!important;transition:none!important}}@media print{.wl-hud,.wl-tip,.ws-fx,.ws-fsexit{display:none!important}}"
+".wl-ok{margin-left:6px;min-height:38px;padding:0 14px;border-radius:8px;border:1px solid var(--accent);background:transparent;color:var(--accent);font:600 14px var(--body);cursor:pointer;vertical-align:middle}.wl-ok:hover{background:var(--accent);color:var(--accent-ink)}.wl-long+.wl-ok{margin:6px 0 0}"
+".wl-in:disabled,.wl-sel:disabled{opacity:1;color:var(--text);-webkit-text-fill-color:var(--text);cursor:default}.wl-opt:has(input:disabled){cursor:default}.wl-opt:has(input:disabled):hover{border-color:var(--line)}.wl-list .wl-opt.right:hover{border-color:var(--ok)}"
+".wl-res.new{animation:wlPop .4s both}.wl-res.bad.new{animation:wlPop .4s both,wlShake .4s .4s}.wl-plus{display:inline-block;margin-left:10px;font:700 16px var(--display);color:#FFD166;animation:wlUp 1.6s both}@keyframes wlUp{0%{transform:translateY(8px) scale(.7);opacity:0}20%{transform:none;opacity:1}75%{opacity:1}100%{transform:translateY(-10px);opacity:0}}"
+".wl-streak{font:600 13.5px var(--body);color:#FFB86B}.wl-streak b{font-size:15px}.wl-how{margin:0 0 12px}.wl-how kbd{font:500 12px var(--mono);padding:1px 6px;border-radius:5px;border:1px solid var(--line);background:var(--surface2)}"
+".wl-end{margin-top:22px}@media (max-width:600px){.wl-ex{padding:14px 12px}.wl-res{display:block;margin-left:0}}"
+"@media print{.ws-save,.ws-share,.ws-tabs,.wl-i{display:none!important}}";
try{ var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st); }catch(e){}

function fj(u){ return fetch(u,{cache:"no-cache"}).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }); }
/* Wortschatz erst laden, wenn die Seite geöffnet ist: Tests und Einstufungstest nutzen aus dieser Datei nur das Speichern */
var asked=false;
function first(){ var p=location.hash.slice(1).split("?")[0]; if(asked||(p!=="arbeitsblatt"&&p.indexOf("ab-")!==0)) return; asked=true;
Promise.all([fj("vocab.json"),fj("vocab-topics.json"),fj("lexicon.json").catch(function(){ return null; })]).then(function(d){
  ESS=d[0]; TOP=d[1];
  if(d[2]&&d[2].lfs){ d[2].lfs.forEach(function(lf){ var nm=String(lf.name||"").replace(/^(FIAE|FISI):\s*/,"$1 · "); (lf.cats||[]).forEach(function(c,ci){ if(c.t&&c.t.length) TOP.areas.push({id:"lx-"+lf.id+"-"+ci,name:c.c,g:"Lexikon · "+lf.id+" · "+nm,items:c.t,lf:lf.id}); }); }); }
  function boot(){ GAC=null; render(false); applyHash(); }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();
}).catch(function(){ app.innerHTML='<p class="hint">Die Arbeitsblätter konnten nicht geladen werden. Bitte lade die Seite neu.</p>'; });
}
window.addEventListener("hashchange",first); first();
window.GWWorksheet={tenseItems:tenseItems,gapOf:gapOf,needGR:needGR,save:saveBlocks,saveFile:saveFile,blocksDOCX:blocksDOCX,loadPDF:loadPDF,code:cfgCode,link:cfgLink,read:readCode,blocksPDF:blocksPDF,sheetBlocks:sheetBlocks,proofBlocks:proofBlocks,state:function(){ return {S:S,DOC:DOC,LV:LV,DL:DL}; }};
})();
