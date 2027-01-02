(function(){
"use strict";
window.ITGW_YT='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>';
var $=function(id){return document.getElementById(id);};
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function norm(x){return String(x).toLowerCase();}
function sget(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function sset(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function sdel(k){try{localStorage.removeItem(k);}catch(e){}}
function hsh(t){var h=2166136261,x=String(t).toLowerCase();for(var i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
var GWP_SLOT=function(id){return '<div data-gwp="'+id+'"></div>';};
function J(f){return fetch(f,{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error(f);return r.json();});}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function docUrl(id){return "https://docs.google.com/document/d/"+id+"/edit";}
function ext(h,t){return '<a class="btn" href="'+esc(h)+'" target="_blank" rel="noopener">'+t+' ↗</a>';}
function seg(id,opts,cur){return '<div class="seg" id="'+id+'" role="group">'+opts.map(function(o){return '<button type="button" data-v="'+esc(o[0])+'" aria-pressed="'+(o[0]===cur)+'">'+esc(o[1])+'</button>';}).join("")+'</div>';}
function bindSeg(id,fn){var s=$(id);if(!s)return;s.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;s.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});fn(b.getAttribute("data-v"));});}
function copy(txt,btn){var ok=function(){var o=btn.textContent;btn.textContent="Kopiert ✓";setTimeout(function(){btn.textContent=o;},1400);};try{navigator.clipboard.writeText(txt).then(ok,function(){fail();});}catch(e){fail();}function fail(){btn.textContent="Markieren & Strg+C";}}
function searchBox(id,ph){return '<div class="search" style="margin-top:14px"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="'+id+'" type="search" placeholder="'+esc(ph)+'" autocomplete="off" aria-label="'+esc(ph)+'"></div>';}
var inited={};
var INIT={};
function pvCss(){
if(!document.getElementById("pvCss")){var cs=document.createElement("style");cs.id="pvCss";cs.textContent=
        ".pvf{scroll-margin-top:84px;margin:14px 0 6px;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:4px 14px 12px}"+
        ".pvf>summary{cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:10px 0;font-weight:600;color:var(--text)}"+
        ".pvf>summary::-webkit-details-marker{display:none}"+
        ".pvf>summary:before{content:'\\25B8';color:var(--accent)}.pvf[open]>summary:before{content:'\\25BE'}"+
        ".pvf .pvnow{font-weight:500;color:var(--accent)}"+
        ".pvh{font:600 12px var(--mono,monospace);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin:12px 0 8px}"+
        ".pvg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}"+
        ".pvc{display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;padding:10px 12px;min-height:44px;border-radius:10px;border:1px solid var(--line);background:var(--surface2,var(--bg));color:var(--text);font:500 14px var(--body);cursor:pointer}"+
        ".pvc:hover{border-color:var(--accent)}"+
        ".pvc span{min-width:0;overflow-wrap:anywhere}"+
        ".pvc i{font:normal 12px var(--mono,monospace);color:var(--muted);flex:none}"+
        ".pvc b{color:var(--accent);margin-right:4px}"+
        ".pvc[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.pvc[aria-pressed=true] i,.pvc[aria-pressed=true] b{color:var(--accent-ink)}"+
        ".pvc.pvall{width:100%}";
        document.head.appendChild(cs);}
}
function deCss(){
  if(!document.getElementById("pvDeCss")){var ds=document.createElement("style");ds.id="pvDeCss";ds.textContent=".xtap{cursor:pointer;border-radius:8px;padding:6px 8px;margin:6px -8px 0;border:1px dashed transparent;display:flex;gap:8px;align-items:flex-start;justify-content:space-between}.xtap:hover,.xtap:focus-visible{border-color:var(--accent);outline:none}.xtap .xtip{font-style:normal;font-size:12px;color:var(--accent);white-space:nowrap;opacity:.85}.xtap[aria-expanded=true] .xtip{display:none}.xde{margin:4px 0 2px;padding:8px 10px;border-left:3px solid var(--accent);background:rgba(0,178,202,.10);border-radius:6px;font-size:14.5px;color:var(--text,inherit)}";document.head.appendChild(ds);}
}
function tapDe(t){var b=t.closest(".xtap");if(!b)return false;var d=b.nextElementSibling;if(!d||!d.classList.contains("xde"))return false;var o=d.hidden;d.hidden=!o;b.setAttribute("aria-expanded",String(o));return true;}
function bindDe(el){el.addEventListener("click",function(e){tapDe(e.target);});el.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("xtap")){e.preventDefault();tapDe(e.target);}});}
function lwCss(){if(document.getElementById("lwCss"))return;var c=document.createElement("style");c.id="lwCss";c.textContent=".lwSel{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin:12px 0}.lwSel label{display:flex;flex-direction:column;gap:5px;font:600 12px var(--mono,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}.lwSel select{background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:500 14px var(--body);text-transform:none;letter-spacing:0;min-height:44px;width:100%}.lwOut,.lwSv{display:grid;gap:8px;margin-top:12px}.lwPh{display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px 14px}.lwTx{font:500 17px/1.4 var(--body);min-width:0;overflow-wrap:anywhere}.lwTx small{display:block;margin-top:3px;font:400 12.5px var(--body);color:var(--muted)}.lwc{color:var(--accent);font-weight:700}.lwStar{flex:none;min-width:44px;min-height:44px;border-radius:10px;border:1px solid var(--line);background:var(--surface2,var(--bg));color:var(--accent);font-size:20px;cursor:pointer}.lwStar:hover,.lwStar[aria-pressed=true]{border-color:var(--accent)}";document.head.appendChild(c);}
var KEEP={Windows:1,Linux:1,Azure:1,Python:1,Java:1,Scrum:1,Kanban:1,ITIL:1,Copilot:1,Word:1,Excel:1,Outlook:1,PowerPoint:1,Proxmox:1,German:1,Microsoft:1,Active:1,Directory:1,"Ohm’s":1,Fachinformatiker:1,Google:1,Gimkit:1};
function lcWord(w){return (/^[A-Z][a-z’'\-]*(?:-[A-Za-z][a-z’']*)*$/.test(w)&&!KEEP[w])?w.charAt(0).toLowerCase()+w.slice(1).replace(/-([A-Z])/g,function(m,c){return "-"+c.toLowerCase();}):w;}
function termsOf(title){
  var parts=String(title).split(/,\s*(?:(?:and|or)\s+)?|\s+(?:and|or|versus|vs\.?|with|&|\/)\s+|\s+[–—-]\s+|:\s+/i),out=[],seen={};
  parts.forEach(function(p){
    p=p.replace(/^(?:the|a|an)\s+/i,"").replace(/[.:;]+$/,"").trim();
    if(p.length<3)return;
    var w=p.split(/\s+/);
    if(w.length>5)return;
    if(/ing$/i.test(w[0])&&!/^(?:Networking|Computing)$/.test(w[0]))return;
    if(/^(?:their|what|how|why|its|your|our|his|her|this|that|these|those|when|which)$/i.test(w[0]))return;
    if(w.length===1&&/(?:al|ous|ive|ary|ic|ible|able)$/i.test(w[0]))return;
    var t=w.map(lcWord).join(" ");
    if(!seen[t]){seen[t]=1;out.push(t);}
  });
  return out;
}


/* ---------- Häufige Fehler ---------- */
INIT.fehler=function(){
  var root=$("xFehler");
  J("fehler.json").then(function(D){
    var st={q:"",area:"*",k:"*",neu:false};
    var KN={e:["❌","falsch"],n:["⚠️","unnatürlich"],t:["🎭","Ton & Stil"],h:["💡","Hinweis"]};
    root.innerHTML='<div class="legend"><div><b>❌ falsch</b>Grammatisch oder inhaltlich fehlerhaft</div><div><b>⚠️ korrekt, aber unnatürlich</b>Verständlich, klingt aber nicht muttersprachlich</div><div><b>✅ natürlich</b>So sagt man es im IT-Alltag</div></div>'+
    searchBox("fhQ","Fehler suchen, z. B. actual, information, until …")+
    '<div class="xrow">'+seg("fhArea",[["*","Alle Bereiche"]].concat(D.areas.map(function(a){return [a,a];})),"*")+'</div>'+
    '<div class="xrow">'+seg("fhKind",[["*","Alle"],["e","❌ falsch"],["n","⚠️ unnatürlich"],["t","🎭 Ton"],["h","💡 Hinweis"]],"*")+
    '<label class="chk"><input type="checkbox" id="fhNew"> nur neu ergänzte</label>'+
    '<button type="button" class="btn key" id="fhQuizBtn">Quiz starten</button><button type="button" class="btn" id="fhSofaBtn" title="'+esc((window.GWSofa&&window.GWSofa.tip)||"")+'">🛋 Sofa-Modus</button></div>'+
    '<p class="hint" id="fhStat" role="status"></p><div id="fhQuiz" hidden></div><p class="hint" id="fhCount" role="status"></p><div id="fhList"></div>';
    function items(){var out=[];D.sections.forEach(function(s){if(st.area!=="*"&&s.area!==st.area)return;var L=s.items.filter(function(it){if(st.k!=="*"&&it.k!==st.k)return false;if(st.neu&&!it.new)return false;if(st.q){var h=norm(it.head+" "+it.w.join(" ")+" "+it.r.join(" ")+" "+it.why);if(h.indexOf(st.q)<0)return false;}return true;});if(L.length)out.push([s,L]);});return out;}
    function render(){var g=items(),n=0,h="";g.forEach(function(p){var s=p[0],L=p[1];n+=L.length;
      h+='<details class="course"'+((st.q||g.length===1)?' open':'')+'><summary><b>'+s.id+'. '+esc(s.title)+'</b> <span class="badge">'+esc(s.area)+' · '+L.length+'</span></summary><div class="xitems">'+L.map(function(it){var k=KN[it.k];
        var w=it.w.map(function(x){return '<div class="xw">'+(it.k==="e"?"❌":k[0])+' '+esc(x)+'</div>';}).join("");
        var r=it.r.map(function(x){return '<div class="xr">'+(it.k==="h"?'💡':'✅')+' '+esc(x)+'</div>';}).join("");
        return '<div class="xit"><div class="xhd">'+k[0]+' <b>'+esc(it.head)+'</b>'+(it.new?' <span class="badge nw">neu</span>':'')+'</div>'+w+r+'<div class="xy">'+esc(it.why)+'</div></div>';}).join("")+'</div></details>';});
      $("fhList").innerHTML=h||'<p class="empty">Keine Treffer.</p>';
      $("fhCount").textContent=n+" Einträge";}
    $("fhQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());render();});
    bindSeg("fhArea",function(v){st.area=v;render();});bindSeg("fhKind",function(v){st.k=v;render();});
    $("fhNew").addEventListener("change",function(e){st.neu=e.target.checked;render();});
    $("fhQuizBtn").addEventListener("click",function(){if(SOFA)SOFA.stop();quiz();});
    /* Sofa-Modus (gemeinsame Logik in sofa.js): Satzpaare laufen von selbst */
    var SOFA=null,SFQ=[],SFS=-1;
    function sofaNext(){
      /* Abschnitt für Abschnitt in der Reihenfolge der Liste; nach dem letzten wieder von vorn */
      for(var k=0;k<D.sections.length&&!SFQ.length;k++){SFS=(SFS+1)%D.sections.length;var sc=D.sections[SFS];SFQ=sc.items.filter(function(it){return (it.k==="e"||it.k==="n")&&it.w.length&&it.r.length;}).map(function(it){return [it,sc];});}
      var p=SFQ.shift();if(!p)return null;var it=p[0];
      return {tag:p[1].id+". "+p[1].title,q:"Welcher Satz ist richtig bzw. klingt natürlicher?",
        opts:shuffle([{label:it.w[0],ok:false},{label:it.r[0],ok:true}]),ex:'<b>'+esc(it.head)+'</b><p>'+esc(it.why)+'</p>'};
    }
    function sofaGo(){
      if(!window.GWSofa)return;var box=$("fhQuiz");SFQ=[];SFS=-1;
      if(st.area!=="*")for(var i=0;i<D.sections.length;i++)if(D.sections[i].area===st.area){SFS=i-1;break;}
      if(!SOFA)SOFA=window.GWSofa.create({host:box,card:true,next:sofaNext,onOff:function(){box.hidden=true;box.innerHTML="";}});
      box.hidden=false;if(!SOFA.start()){box.hidden=true;return;}
      box.style.scrollMarginTop="84px";box.scrollIntoView({block:"start"});
    }
    $("fhSofaBtn").addEventListener("click",sofaGo);
    /* Fortschritt (fhProg1): erkannte Fehler, Runden, bestes Ergebnis; noch nicht erkannte Fehler kommen zuerst */
    var FP=sget("fhProg1",null);if(!FP||typeof FP!=="object")FP={};FP={v:1,rounds:+FP.rounds||0,best:+FP.best||0,ok:(FP.ok&&typeof FP.ok==="object")?FP.ok:{}};
    function fhPool(){var pool=[];D.sections.forEach(function(s){s.items.forEach(function(it){if((it.k==="e"||it.k==="n")&&it.w.length&&it.r.length)pool.push(it);});});return pool;}
    function fhKey(it){return hsh(it.head+"|"+it.w[0]);}
    function fhStat(){var pl=fhPool(),n=0;pl.forEach(function(it){if(FP.ok[fhKey(it)])n++;});$("fhStat").textContent=FP.rounds?("Quiz: "+n+" von "+pl.length+" Fehlern erkannt · "+FP.rounds+(FP.rounds===1?" Runde":" Runden")+" · bestes Ergebnis "+FP.best+" / 10"):"";}
    /* Einmal-Regel (geloest.js): erkannte Fehler kommen nicht wieder und geben kein zweites Mal Punkte; free = Wiederholung ohne Punkte */
    function quiz(free){var pool=fhPool(),DN=window.GWDone;free=free===true;
      var un=[],kn=[];shuffle(pool).forEach(function(it){(FP.ok[fhKey(it)]?kn:un).push(it);});
      var box=$("fhQuiz");box.hidden=false;box.scrollIntoView({block:"nearest"});
      if(!un.length&&!free){box.innerHTML='<div class="xq"><h3>'+(DN?DN.T.all:"Alles gelöst!")+'</h3><p class="hint">Du hast alle '+pool.length+' Fehler dieses Quiz schon erkannt. Jede Frage gibt nur einmal Punkte.</p><button class="btn key" id="fhFree">Ohne Punkte wiederholen</button> <button class="btn" id="fhClose">Schließen</button></div>';$("fhFree").onclick=function(){quiz(true);};$("fhClose").onclick=function(){box.hidden=true;};return;}
      var Q=shuffle((free?kn:un).slice(0,10)),i=0,score=0;
      function show(){if(i>=Q.length){FP.rounds++;if(score>FP.best)FP.best=score;sset("fhProg1",FP);fhStat();box.innerHTML='<div class="xq"><h3>Ergebnis: '+score+' / '+Q.length+'</h3><p class="hint">Schau dir die Fehler, die du nicht erkannt hast, in der Liste unten nochmal an. In der nächsten Runde kommen nur noch die Fehler, die du noch nicht erkannt hast.'+(free?' Das war eine Wiederholung ohne Punkte.':'')+'</p><button class="btn key" id="fhAgain">Nochmal</button> <button class="btn" id="fhClose">Schließen</button>'+GWP_SLOT("fh")+'</div>';$("fhAgain").onclick=function(){quiz();};$("fhClose").onclick=function(){box.hidden=true;};return;}
        var it=Q[i],opts=shuffle([[it.w[0],false],[it.r[0],true]]);
        box.innerHTML='<div class="xq"><p class="hint">Frage '+(i+1)+' / '+Q.length+' · Welcher Satz ist besser?</p>'+opts.map(function(o,j){return '<button type="button" class="xopt" data-j="'+j+'">'+esc(o[0])+'</button>';}).join("")+'<div id="fhFb" aria-live="polite"></div></div>';
        box.querySelectorAll(".xopt").forEach(function(b){b.onclick=function(){var ok=opts[+b.dataset.j][1];if(window.GWWort)GWWort.note(Q,"",it.r[0]);if(ok){score++;if(!free){FP.ok[fhKey(it)]=1;sset("fhProg1",FP);if(DN)DN.add(DN.id("fh "+it.head,it.w[0]));}}box.querySelectorAll(".xopt").forEach(function(x){x.disabled=true;x.classList.add(opts[+x.dataset.j][1]?"good":"bad");});
          $("fhFb").innerHTML='<p>'+(ok?"✅ Richtig. ":"❌ Leider nicht. ")+esc(it.head)+' – '+esc(it.why)+'</p><button class="btn key" id="fhNext">Weiter</button>';$("fhNext").onclick=function(){i++;show();};$("fhNext").focus();};});}
      show();}
    render();fhStat();
  }).catch(function(){root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden. Bitte Seite neu laden.</p>';});
};

/* ---------- Phrasal Verbs ---------- */
INIT.phrasal=function(){
  var root=$("xPhrasal");
  Promise.all([J("phrasal.json"),J("links.json")]).then(function(R){
    var P=R[0],LK=R[1],cats=[];P.forEach(function(x){if(cats.indexOf(x[3])<0)cats.push(x[3]);});
    var st={q:"",c:"*"},known=new Set(sget("itgw-pv-known",[]));
    var lk=LK.filter(function(u){return u.n===114||u.n===115||(u.n>=249&&u.n<=257)||u.n>=360&&u.n<=362;});
    root.innerHTML='<p class="hint">'+P.length+' Phrasal Verbs aus dem IT-Alltag, geordnet nach Themen. Format: <i>english = Deutsch</i> mit Beispielsatz. Tippe auf einen Beispielsatz, um die deutsche Übersetzung zu sehen.</p>'+
    searchBox("pvQ","Phrasal Verb suchen, z. B. back up, log in, Ausfall …")+
    catPanel()+
    '<div class="xrow"><button type="button" class="btn key" id="pvCards">Karteikarten üben</button><span class="hint" id="pvCnt"></span></div><div id="pvFlash" hidden></div><div id="pvList" class="xgrid"></div>'+
    '<h2 class="sec">Übungen in der Grammatik-Sammlung</h2><div class="xlinks">'+lk.map(function(u){return '<div class="xlk"><b>Unit '+("00"+u.n).slice(-3)+'</b> '+esc(u.t)+'<br>'+ext(docUrl(u.doc),"Dokument")+' <a class="btn" href="../quiz/#g-'+u.n+'" title="Quiz hier im Gateway: 10 Punkte je richtiger Antwort">Punkte-Quiz</a>'+'</div>';}).join("")+'</div>';
    function catPanel(){
      pvCss();
      var cnt={};P.forEach(function(x){cnt[x[3]]=(cnt[x[3]]||0)+1;});
      var lf=cats.filter(function(c){return /^LF/.test(c);}),th=cats.filter(function(c){return !/^LF/.test(c);});
      function chip(c){var m=/^(LF\w+) \u00b7 (.*)$/.exec(c);return '<button type="button" class="pvc" data-v="'+esc(c)+'" aria-pressed="false"><span>'+(m?'<b>'+esc(m[1])+'</b>'+esc(m[2]):esc(c))+'</span><i>'+cnt[c]+'</i></button>';}
      return '<details class="pvf" id="pvCat" open><summary><span>Filter: Thema oder Lernfeld w\u00e4hlen</span><span class="pvnow" id="pvNow"></span></summary>'+
        '<button type="button" class="pvc pvall" data-v="*" aria-pressed="true"><span>Alle Phrasal Verbs</span><i>'+P.length+'</i></button>'+
        '<div class="pvh">Nach Thema</div><div class="pvg">'+th.map(chip).join("")+'</div>'+
        '<div class="pvh">Nach Lernfeld</div><div class="pvg">'+lf.map(chip).join("")+'</div></details>';
    }
    function syncCat(){var d=$("pvCat");d.querySelectorAll("button.pvc").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-v")===st.c));});$("pvNow").textContent=st.c==="*"?"Alle":st.c;}
    function list(){return P.filter(function(x){if(st.c!=="*"&&x[3]!==st.c)return false;if(st.q&&norm(x.join(" ")).indexOf(st.q)<0)return false;return true;});}
    function render(){var L=list();$("pvCnt").textContent=L.length+" Einträge · "+known.size+" gelernt";
      $("pvList").innerHTML=L.map(function(x){return '<div class="xcard'+(known.has(x[0])?' done':'')+'"><b class="xv">'+esc(x[0])+'</b> = '+esc(x[1])+'<div class="xex xtap" role="button" tabindex="0" aria-expanded="false" title="Antippen für die deutsche Übersetzung"><span>'+esc(x[2])+'</span><i class="xtip">🇩🇪 Übersetzung</i></div><div class="xde" hidden>'+esc(x[4]||'')+'</div><label class="chk"><input type="checkbox" data-tk="pv-'+esc(x[0])+'" data-tkt="Partikelverb gelernt" title="Abhaken: einmal 5 Punkte" data-v="'+esc(x[0])+'"'+(known.has(x[0])?' checked':'')+'> gelernt</label></div>';}).join("")||'<p class="empty">Keine Treffer.</p>';}
    deCss();bindDe($("pvList"));
    $("pvList").addEventListener("change",function(e){var v=e.target.getAttribute("data-v");if(!v)return;if(e.target.checked)known.add(v);else known.delete(v);sset("itgw-pv-known",Array.from(known));render();});
    $("pvQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());render();});$("pvCat").addEventListener("click",function(e){var b=e.target.closest("button.pvc");if(!b)return;var v=b.getAttribute("data-v");st.c=(v===st.c&&v!=="*")?"*":v;syncCat();render();$("pvCat").open=false;$("pvCat").scrollIntoView({block:"start"});});syncCat();
    $("pvCards").addEventListener("click",function(){flash(shuffle(list()));});
    function flash(L){var i=0,box=$("pvFlash");box.hidden=false;
      function show(){if(i>=L.length){box.innerHTML='<div class="xq"><h3>Geschafft!</h3><button class="btn key" id="pvX">Schließen</button></div>';$("pvX").onclick=function(){box.hidden=true;};return;}
        var x=L[i];box.innerHTML='<div class="xq"><p class="hint">Karte '+(i+1)+' / '+L.length+' · Was heißt das?</p><div class="xbig">'+esc(x[0])+'</div><div id="pvBack" hidden><b>'+esc(x[1])+'</b><div class="xex">'+esc(x[2])+'</div><div class="xde">'+esc(x[4]||'')+'</div></div><div class="xrow"><button class="btn key" id="pvRev">Antwort zeigen</button><button class="btn" id="pvOk" hidden>Gewusst</button><button class="btn" id="pvNo" hidden>Nochmal üben</button><button class="btn" id="pvX2">Beenden</button></div></div>';
        $("pvRev").onclick=function(){$("pvBack").hidden=false;$("pvRev").hidden=true;$("pvOk").hidden=false;$("pvNo").hidden=false;};
        $("pvOk").onclick=function(){known.add(x[0]);sset("itgw-pv-known",Array.from(known));i++;show();render();};
        $("pvNo").onclick=function(){L.push(x);i++;show();};$("pvX2").onclick=function(){box.hidden=true;render();};}
      show();}
    render();
  }).catch(function(){root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden.</p>';});
};

/* ---------- Verbindungswörter ---------- */
INIT.linking=function(){
  var root=$("xLinking");
  Promise.all([J("linking.json"),J("links.json")]).then(function(R){
    var D=R[0],LK=R[1].filter(function(u){return [97,105,177,225,337,338,339,344,358,398].indexOf(u.n)>-1;});
    var P=[],groups=[];D.forEach(function(c){groups.push(c.c);c.i.forEach(function(x){P.push([x[0],x[1],x[2],x[3],x[4]||"",c.c]);});});
    var LV={A:"A1–A2",B:"B1–B2",C:"C1–C2"};
    var st={q:"",c:"*",lv:"*"},known=new Set(sget("itgw-lw-known",[]));
    pvCss();deCss();lwCss();
    var cnt={},lvc={};P.forEach(function(x){cnt[x[5]]=(cnt[x[5]]||0)+1;var l=x[3].charAt(0);lvc[l]=(lvc[l]||0)+1;});
    function chip(k,v,label,n){return '<button type="button" class="pvc" data-k="'+k+'" data-v="'+esc(v)+'" aria-pressed="false"><span>'+esc(label)+'</span><i>'+n+'</i></button>';}
    root.innerHTML='<div class="xrow">'+seg("lwTab",[["learn","Verbindungswörter lernen"],["build","Kollokationen bilden"]],"learn")+'</div>'+
    '<div id="lwLearn"><p class="hint">'+P.length+' Verbindungswörter (linking words) aus dem IT-Alltag, geordnet nach Funktion. Format: <i>english = Deutsch</i> mit Beispielsatz. Tippe auf einen Beispielsatz, um die deutsche Übersetzung zu sehen.</p>'+
    searchBox("lwQ","Verbindungswort suchen, z. B. however, weil, trotz …")+
    '<details class="pvf" id="lwCat" open><summary><span>Filter: Thema oder Niveau wählen</span><span class="pvnow" id="lwNow"></span></summary>'+
      '<button type="button" class="pvc pvall" data-k="*" data-v="*" aria-pressed="true"><span>Alle Verbindungswörter</span><i>'+P.length+'</i></button>'+
      '<div class="pvh">Nach Funktion</div><div class="pvg">'+groups.map(function(g){return chip("c",g,g,cnt[g]);}).join("")+'</div>'+
      '<div class="pvh">Nach Niveau</div><div class="pvg">'+["A","B","C"].filter(function(l){return lvc[l];}).map(function(l){return chip("lv",l,LV[l],lvc[l]);}).join("")+'</div></details>'+
    '<div class="xrow"><button type="button" class="btn key" id="lwCards">Karteikarten üben</button><button type="button" class="btn" id="lwQuiz">Lückentext üben</button><span class="hint" id="lwCnt"></span></div><div id="lwFlash" hidden></div><div id="lwPr" hidden></div><div id="lwList" class="xgrid"></div></div>'+
    '<div id="lwBuild" hidden></div>'+
    '<h2 class="sec">Übungen in der Grammatik-Sammlung</h2><div class="xlinks">'+LK.map(function(u){return '<div class="xlk"><b>Unit '+("00"+u.n).slice(-3)+'</b> '+esc(u.t)+'<br>'+ext(docUrl(u.doc),"Dokument")+' <a class="btn" href="../quiz/#g-'+u.n+'" title="Quiz hier im Gateway: 10 Punkte je richtiger Antwort">Punkte-Quiz</a>'+'</div>';}).join("")+'</div>';
    function syncCat(){var d=$("lwCat");d.querySelectorAll("button.pvc").forEach(function(b){var k=b.getAttribute("data-k"),v=b.getAttribute("data-v");b.setAttribute("aria-pressed",String(k==="*"?(st.c==="*"&&st.lv==="*"):st[k]===v));});
      var n=[];if(st.c!=="*")n.push(st.c);if(st.lv!=="*")n.push(LV[st.lv]);$("lwNow").textContent=n.length?n.join(" · "):"Alle";}
    function list(){return P.filter(function(x){if(st.c!=="*"&&x[5]!==st.c)return false;if(st.lv!=="*"&&x[3].charAt(0)!==st.lv)return false;if(st.q&&norm(x.join(" ")).indexOf(st.q)<0)return false;return true;});}
    function render(){var L=list();$("lwCnt").textContent=L.length+" Einträge · "+known.size+" gelernt";
      $("lwList").innerHTML=L.map(function(x){return '<div class="xcard'+(known.has(x[0])?' done':'')+'"><b class="xv">'+esc(x[0])+'</b> = '+esc(x[1])+' <span class="badge">'+esc(x[3])+'</span><div class="xex xtap" role="button" tabindex="0" aria-expanded="false" title="Antippen für die deutsche Übersetzung"><span>'+esc(x[2])+'</span><i class="xtip">🇩🇪 Übersetzung</i></div><div class="xde" hidden>'+esc(x[4])+'</div><label class="chk"><input type="checkbox" data-tk="lw-'+esc(x[0])+'" data-tkt="Verbindungswort gelernt" title="Abhaken: einmal 5 Punkte" data-v="'+esc(x[0])+'"'+(known.has(x[0])?' checked':'')+'> gelernt</label></div>';}).join("")||'<p class="empty">Keine Treffer.</p>';}
    bindDe($("lwList"));
    $("lwList").addEventListener("change",function(e){var v=e.target.getAttribute("data-v");if(!v)return;if(e.target.checked)known.add(v);else known.delete(v);sset("itgw-lw-known",Array.from(known));render();});
    $("lwQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());render();});
    $("lwCat").addEventListener("click",function(e){var b=e.target.closest("button.pvc");if(!b)return;var k=b.getAttribute("data-k"),v=b.getAttribute("data-v");
      if(k==="*"){st.c="*";st.lv="*";}else st[k]=(st[k]===v)?"*":v;syncCat();render();$("lwCat").open=false;$("lwCat").scrollIntoView({block:"start"});});
    syncCat();
    $("lwCards").addEventListener("click",function(){$("lwPr").hidden=true;flash(shuffle(list()));});
    function flash(L){var i=0,box=$("lwFlash");box.hidden=false;
      function show(){if(i>=L.length){box.innerHTML='<div class="xq"><h3>Geschafft!</h3><button class="btn key" id="lwX">Schließen</button></div>';$("lwX").onclick=function(){box.hidden=true;};return;}
        var x=L[i];box.innerHTML='<div class="xq"><p class="hint">Karte '+(i+1)+' / '+L.length+' · Was heißt das?</p><div class="xbig">'+esc(x[0])+'</div><div id="lwBack" hidden><b>'+esc(x[1])+'</b><div class="xex">'+esc(x[2])+'</div><div class="xde">'+esc(x[4])+'</div></div><div class="xrow"><button class="btn key" id="lwRev">Antwort zeigen</button><button class="btn" id="lwOk" hidden>Gewusst</button><button class="btn" id="lwNo" hidden>Nochmal üben</button><button class="btn" id="lwX2">Beenden</button></div></div>';
        $("lwRev").onclick=function(){$("lwBack").hidden=false;$("lwRev").hidden=true;$("lwOk").hidden=false;$("lwNo").hidden=false;};
        $("lwOk").onclick=function(){known.add(x[0]);sset("itgw-lw-known",Array.from(known));i++;show();render();};
        $("lwNo").onclick=function(){L.push(x);i++;show();};$("lwX2").onclick=function(){box.hidden=true;render();};}
      show();}
    $("lwQuiz").addEventListener("click",function(){$("lwFlash").hidden=true;
      var pool=[];D.forEach(function(c){c.i.forEach(function(x){if(x[0].indexOf("+")>-1||x[0].indexOf("…")>-1)return;var re=new RegExp("\\b"+x[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","i");var m=x[2].match(re);if(m)pool.push({s:x[2].replace(re,"_____"),a:m[0].toLowerCase(),cat:c});});});
      var Q=shuffle(pool).slice(0,10),i=0,sc=0,box=$("lwPr");box.hidden=false;
      function show(){if(i>=Q.length){box.innerHTML='<div class="xq"><h3>Ergebnis: '+sc+' / '+Q.length+'</h3><button class="btn key" id="lwA">Nochmal</button> <button class="btn" id="lwC">Schließen</button></div>';$("lwA").onclick=function(){$("lwQuiz").click();};$("lwC").onclick=function(){box.hidden=true;};return;}
        var q=Q[i],ans=q.a.toLowerCase(),others=[];q.cat.i.forEach(function(x){var w=x[0].toLowerCase();if(w!==ans&&x[0].indexOf("+")<0&&x[0].indexOf("…")<0)others.push(w);});
        var o=shuffle(shuffle(others).slice(0,3).concat([ans]));
        box.innerHTML='<div class="xq"><p class="hint">Frage '+(i+1)+' / '+Q.length+'</p><p class="xs">'+esc(q.s)+'</p>'+o.map(function(w){return '<button type="button" class="xopt" data-w="'+esc(w)+'">'+esc(w)+'</button>';}).join("")+'<div id="lwFb" aria-live="polite"></div></div>';
        box.querySelectorAll(".xopt").forEach(function(b){b.onclick=function(){var good=b.dataset.w===ans;if(good)sc++;box.querySelectorAll(".xopt").forEach(function(x){x.disabled=true;if(x.dataset.w===ans)x.classList.add("good");});if(!good)b.classList.add("bad");$("lwFb").innerHTML='<p>'+(good?"✅ Richtig!":"❌ Richtig wäre: <b>"+esc(ans)+"</b>")+'</p><button class="btn key" id="lwN">Weiter</button>';$("lwN").onclick=function(){i++;show();};$("lwN").focus();};});}
      show();});
    render();

    /* ---- Kollokationen bilden ---- */
    var ONE=[["because of","wegen"],["due to","aufgrund von"],["thanks to","dank"],["despite","trotz"],["in spite of","trotz"],["besides","neben"],["apart from","abgesehen von"],["regardless of","unabhängig von"],["instead of","anstelle von"],["in terms of","in Bezug auf"],["with regard to","hinsichtlich"],["in case of","im Falle von"],["according to","laut, gemäß"],["in addition to","zusätzlich zu"]];
    var TWO=[["and","und",function(a,b){return [["t",a],["c","and"],["t",b]];}],["as well as","sowie",function(a,b){return [["t",a],["c","as well as"],["t",b]];}],["not only … but also","nicht nur … sondern auch",function(a,b){return [["c","not only"],["t",a],["c","but also"],["t",b]];}],["both … and","sowohl … als auch",function(a,b){return [["c","both"],["t",a],["c","and"],["t",b]];}],["either … or","entweder … oder",function(a,b){return [["c","either"],["t",a],["c","or"],["t",b]];}],["rather than","eher als, statt",function(a,b){return [["t",a],["c","rather than"],["t",b]];}],["compared with","im Vergleich zu",function(a,b){return [["t",a],["c","compared with"],["t",b]];}],["unlike","im Gegensatz zu",function(a,b){return [["c","unlike"],["t",a+","],["t",b]];}]];
    var T=null,byLf=null,order=[],saved=sget("itgw-lw-saved",[]),cur=[],bst={lf:"",tp:"*",cn:"*"};
    var NAMES=(typeof META!=="undefined"&&META&&META.titles)?META.titles:{};
    $("lwTab").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var v=b.getAttribute("data-v");$("lwLearn").hidden=v!=="learn";$("lwBuild").hidden=v!=="build";if(v==="build")openBuild();});
    function openBuild(){if(byLf){return;}$("lwBuild").innerHTML='<p class="hint">Themen werden geladen …</p>';
      J("topics.json").then(function(d){T=d;byLf={};d.forEach(function(t){if(t.s==="history")return;var tr=termsOf(t.t);if(!tr.length)return;(byLf[t.lf]=byLf[t.lf]||[]).push({t:t.t,terms:tr});});
        Object.keys(NAMES).forEach(function(k){if(byLf[k])order.push(k);});Object.keys(byLf).forEach(function(k){if(order.indexOf(k)<0)order.push(k);});
        bst.lf=order.indexOf("LF4")>-1?"LF4":order[0];buildUi();}).catch(function(){$("lwBuild").innerHTML='<p class="empty">Die Themen konnten nicht geladen werden.</p>';});}
    function lfLabel(k){return k+(NAMES[k]?" · "+NAMES[k]:"");}
    function opts(a,cur){return a.map(function(o){return '<option value="'+esc(o[0])+'"'+(o[0]===cur?' selected':'')+'>'+esc(o[1])+'</option>';}).join("");}
    function buildUi(){
      $("lwBuild").innerHTML='<p class="hint">Verbinde ein Verbindungswort mit Begriffen aus einem Lernfeld-Thema und bilde so kurze Kollokationen. Sprich oder schreibe danach einen eigenen Satz damit. Mit ☆ merkst du dir Kombinationen.</p>'+
      '<div class="lwSel"><label>Lernfeld<select id="lwLf"></select></label><label>Thema<select id="lwTp"></select></label><label>Verbindungswort<select id="lwCn"></select></label></div>'+
      '<div class="xrow"><button type="button" class="btn key" id="lwGo">Neu mischen</button></div><div id="lwOut" class="lwOut"></div>'+
      '<h2 class="xh3">Meine Kollokationen</h2><div id="lwSaved"></div>';
      $("lwLf").innerHTML=opts(order.map(function(k){return [k,lfLabel(k)];}),bst.lf);
      $("lwCn").innerHTML='<option value="*">Zufällig gemischt</option><optgroup label="Mit einem Begriff">'+ONE.map(function(c){return '<option value="'+esc(c[0])+'">'+esc(c[0]+" = "+c[1])+'</option>';}).join("")+'</optgroup><optgroup label="Mit zwei Begriffen">'+TWO.map(function(c){return '<option value="'+esc(c[0])+'">'+esc(c[0]+" = "+c[1])+'</option>';}).join("")+'</optgroup>';
      fillTp();
      $("lwLf").onchange=function(){bst.lf=this.value;bst.tp="*";fillTp();gen();};
      $("lwTp").onchange=function(){bst.tp=this.value;gen();};
      $("lwCn").onchange=function(){bst.cn=this.value;gen();};
      $("lwGo").onclick=gen;
      $("lwOut").addEventListener("click",function(e){var b=e.target.closest("button[data-i]");if(!b)return;var p=cur[+b.getAttribute("data-i")].p,i=saved.indexOf(p);if(i<0)saved.push(p);else saved.splice(i,1);sset("itgw-lw-saved",saved);show();showSaved();});
      $("lwSaved").addEventListener("click",function(e){var b=e.target.closest("button[data-r]");if(b){saved.splice(+b.getAttribute("data-r"),1);sset("itgw-lw-saved",saved);showSaved();show();return;}
        if(e.target.id==="lwCopyAll")copy(saved.join("\n"),e.target);if(e.target.id==="lwClear"){saved=[];sset("itgw-lw-saved",saved);showSaved();show();}});
      gen();showSaved();}
    function fillTp(){var L=byLf[bst.lf]||[];$("lwTp").innerHTML=opts([["*","Alle Themen dieses Lernfelds ("+L.length+")"]].concat(L.map(function(x,i){return [String(i),x.t];})),bst.tp);}
    function pick(a){return a[Math.floor(Math.random()*a.length)];}
    function gen(){var L=byLf[bst.lf]||[],pool=bst.tp==="*"?L:[L[+bst.tp]],out=[],seen={},tries=0;
      var all=ONE.concat(TWO);
      while(out.length<8&&tries<200){tries++;var tp=pick(pool);if(!tp)break;var con=bst.cn==="*"?pick(all):all.filter(function(c){return c[0]===bst.cn;})[0];var segs;
        if(con.length===2){segs=[["c",con[0]],["t",pick(tp.terms)]];}
        else{if(tp.terms.length<2)continue;var a=pick(tp.terms),b=pick(tp.terms);if(a===b)continue;segs=con[2](a,b);}
        var p=segs.map(function(s){return s[1];}).join(" ").replace(/ ,/g,",");if(seen[p])continue;seen[p]=1;out.push({p:p,segs:segs,en:con[0],de:con[1],src:tp.t});}
      cur=out;show();}
    function show(){$("lwOut").innerHTML=cur.map(function(x,i){var on=saved.indexOf(x.p)>-1;return '<div class="lwPh"><div class="lwTx">'+x.segs.map(function(s){return s[0]==="c"?'<b class="lwc">'+esc(s[1])+'</b>':esc(s[1]);}).join(" ").replace(/ ,/g,",")+'<small>'+esc(x.en)+' = '+esc(x.de)+' · '+esc(x.src)+'</small></div><button type="button" class="lwStar" data-i="'+i+'" aria-pressed="'+on+'" aria-label="'+(on?"Aus Merkliste entfernen":"Merken")+'" title="'+(on?"Entfernen":"Merken")+'">'+(on?"★":"☆")+'</button></div>';}).join("")||'<p class="empty">Für dieses Thema gibt es keine passenden Begriffe.</p>';}
    function showSaved(){$("lwSaved").innerHTML=saved.length?'<div class="lwSv">'+saved.map(function(p,i){return '<div class="lwPh"><div class="lwTx">'+esc(p)+'</div><button type="button" class="lwStar" data-r="'+i+'" aria-label="Entfernen" title="Entfernen">✕</button></div>';}).join("")+'</div><div class="xrow"><button type="button" class="btn" id="lwCopyAll">Alle kopieren</button><button type="button" class="btn" id="lwClear">Liste leeren</button></div>':'<p class="hint">Noch nichts gemerkt. Tippe bei einer Kollokation auf ☆.</p>';}
  }).catch(function(){root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden.</p>';});
};

/* ---------- E-Mail-Trainer ---------- */
INIT.email=function(){
  var root=$("xEmail");
  Promise.all([J("musterbriefe.json"),J("email-data.json")]).then(function(R){
    var M=R[0],D=R[1],tab="lib",cats=[];M.forEach(function(m){if(cats.indexOf(m.c)<0)cats.push(m.c);});
    var st={q:"",c:"*"};
    root.innerHTML='<div class="xrow">'+seg("emTab",[["lib","Musterbriefe"],["phr","Redemittel"],["pr","Üben"],["chk","Checkliste"],["ai","KI-Prompts"]],"lib")+'</div><div id="emBody"></div>';
    function body(){var b=$("emBody");
      if(tab==="lib"){b.innerHTML='<p class="hint">'+M.length+' englische Musterbriefe und E-Mails mit deutscher Übersetzung. Jedes Dokument öffnet sich in Google Docs (nur Ansicht).</p>'+searchBox("emQ","Musterbrief suchen, z. B. complaint, Mahnung, System …")+'<div class="xrow">'+seg("emCat",[["*","Alle"]].concat(cats.map(function(c){return [c,c];})),st.c)+'</div><p class="hint" id="emCnt"></p><div id="emL" class="xtab"></div>';
        $("emQ").value=st.q;$("emQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());lib();});bindSeg("emCat",function(v){st.c=v;lib();});lib();}
      else if(tab==="phr"){b.innerHTML='<p class="hint">Tippe auf „Kopieren“, um einen Satz in deine E-Mail zu übernehmen. Ersetze Namen, Nummern und Zeiten durch deine eigenen Angaben.</p>'+D.pb.map(function(c){return '<h2 class="sec">'+esc(c[0])+'</h2><div class="xtab">'+c[1].map(function(p){return '<div class="xph"><span class="xe">'+esc(p[0])+'</span><span class="xd">'+esc(p[1])+'</span><button type="button" class="btn" data-c="'+esc(p[0])+'">Kopieren</button></div>';}).join("")+'</div>';}).join("");
        b.onclick=function(e){var t=e.target.closest("button[data-c]");if(t)copy(t.getAttribute("data-c"),t);};}
      else if(tab==="pr"){practice(b);}
      else if(tab==="chk"){var k="itgw-mailchk",s=new Set(sget(k,[]));b.innerHTML='<p class="hint">Gehe diese Liste vor dem Absenden jeder E-Mail durch.</p><div class="progbar"><i id="chkBar"></i></div><div id="chkL">'+D.check.map(function(c,i){return '<label class="chk xchk"><input type="checkbox" data-tk="ec-'+i+'" data-tkt="Checkliste: Punkt geprüft" title="Abhaken: einmal 5 Punkte" data-i="'+i+'"'+(s.has(i)?" checked":"")+'> '+esc(c)+'</label>';}).join("")+'</div><button class="btn" id="chkR">Zurücksetzen</button>';
        function bar(){$("chkBar").style.width=Math.round(s.size/D.check.length*100)+"%";}bar();
        $("chkL").addEventListener("change",function(e){var i=+e.target.getAttribute("data-i");if(e.target.checked)s.add(i);else s.delete(i);sset(k,Array.from(s));bar();});
        $("chkR").onclick=function(){s.clear();sset(k,[]);body();};}
      else{b.innerHTML='<p class="hint">Mit diesen Prompts erstellst du in einer KI deiner Wahl passende Übungs-E-Mails. Kopiere den Text aus dem Dokument und füge ihn in die KI ein.</p><div class="xlinks">'+
        [["IT E-Mails · A1–A2","1iArAata8YzrlkADb06LDFnf5d3B3h1S2ibsO2BP4t4I"],["IT E-Mails · B1–B2","17vRnMgxJ-fgGGQQMpJyyRJgrsT4s7RNwLq2p-gPJ7PA"],["IT E-Mails · C1–C2","1qVwQHstTYE5vZ9_hsRljeP7GPxvV4RTgVKBczEjP9_Y"],["IT E-Mails · alle Niveaus","1glimt0oIUvUcaTRm0izaz3ycjT5-RXyx7mOblmf39Vo"],["E-Mail Builder (B1–B2, EN–DE)","1KcteI1c9N96Y6GTSpGqi7h7_8oQtBBajTZv3sUF_ogQ"]].map(function(x){return '<div class="xlk"><b>'+esc(x[0])+'</b><br>'+ext(docUrl(x[1]),"Prompt öffnen")+'</div>';}).join("")+'</div><p class="hint">Mehr Prompts findest du in der <a href="#prompts">Prompt-Bibliothek</a>.</p>';}}
    function lib(){var L=M.filter(function(m){return(st.c==="*"||m.c===st.c)&&(!st.q||norm(m.en+" "+m.de+" "+m.c).indexOf(st.q)>-1);});$("emCnt").textContent=L.length+" Musterbriefe";
      $("emL").innerHTML=L.map(function(m){return '<div class="xrw xml"><b>'+("0"+m.n).slice(-2)+'</b><span>'+esc(m.en)+'<br><small>'+esc(m.de)+'</small></span><span class="badge">'+esc(m.c)+'</span>'+ext(docUrl(m.id),"Öffnen")+'</div>';}).join("")||'<p class="empty">Keine Treffer.</p>';}
    function practice(b){b.innerHTML='<h2 class="sec">1 · Lückentext</h2><div id="emGap"></div><h2 class="sec">2 · E-Mail in die richtige Reihenfolge bringen</h2><div id="emOrd"></div>';
      var Q=shuffle(D.gaps).slice(0,8),i=0,sc=0,g=$("emGap");
      function show(){if(i>=Q.length){g.innerHTML='<div class="xq"><h3>Ergebnis: '+sc+' / '+Q.length+'</h3><button class="btn key" id="gA">Nochmal</button></div>';$("gA").onclick=function(){practice(b);};return;}
        var q=Q[i],o=shuffle(q[1].map(function(t,j){return [t,j===q[2]];}));
        g.innerHTML='<div class="xq"><p class="hint">'+(i+1)+' / '+Q.length+'</p><p class="xs">'+esc(q[0])+'</p>'+o.map(function(x,j){return '<button type="button" class="xopt" data-j="'+j+'">'+esc(x[0])+'</button>';}).join("")+'<div id="gFb" aria-live="polite"></div></div>';
        g.querySelectorAll(".xopt").forEach(function(btn){btn.onclick=function(){var good=o[+btn.dataset.j][1];if(good)sc++;g.querySelectorAll(".xopt").forEach(function(x){x.disabled=true;if(o[+x.dataset.j][1])x.classList.add("good");});if(!good)btn.classList.add("bad");$("gFb").innerHTML='<p>'+(good?"✅ ":"❌ ")+esc(q[3])+'</p><button class="btn key" id="gN">Weiter</button>';$("gN").onclick=function(){i++;show();};$("gN").focus();};});}
      show();
      var oi=Math.floor(Math.random()*D.order.length);ord(oi);
      function ord(n){var E=D.order[n],corr=E[1],items=shuffle(corr.map(function(t,j){return {t:t,j:j};})),pick=[],o=$("emOrd");
        function r(){o.innerHTML='<div class="xq"><p class="hint">'+esc(E[0])+' · Tippe die Teile in der richtigen Reihenfolge an.</p><div class="xpick">'+pick.map(function(p,k){return '<div class="xp">'+(k+1)+'. '+esc(p.t).replace(/\n/g,"<br>")+'</div>';}).join("")+'</div><div class="xpool">'+items.filter(function(x){return pick.indexOf(x)<0;}).map(function(x){return '<button type="button" class="xopt" data-j="'+x.j+'">'+esc(x.t).replace(/\n/g,"<br>")+'</button>';}).join("")+'</div><div class="xrow"><button class="btn" id="oU">Zurück</button><button class="btn" id="oN">Andere E-Mail</button></div><div id="oFb" aria-live="polite"></div></div>';
          o.querySelectorAll(".xpool .xopt").forEach(function(b){b.onclick=function(){pick.push(items.filter(function(x){return x.j===+b.dataset.j;})[0]);r();if(pick.length===corr.length){var okAll=pick.every(function(p,k){return p.j===k;});$("oFb").innerHTML=okAll?'<p>✅ Perfekt! So ist die E-Mail aufgebaut.</p>':'<p>❌ Noch nicht ganz. Typische Reihenfolge: Betreff → Anrede → Grund → Details → Bitte → Dank → Gruß. <button class="btn" id="oR">Neu versuchen</button></p>';var rr=$("oR");if(rr)rr.onclick=function(){pick=[];r();};}};});
          $("oU").onclick=function(){pick.pop();r();};$("oN").onclick=function(){ord((n+1)%D.order.length);};}
        r();}}
    bindSeg("emTab",function(v){tab=v;body();});body();
  }).catch(function(){root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden.</p>';});
};

/* ---------- Lernpfad ---------- */
INIT.lernpfad=function(){
  var root=$("xPfad");
  J("pages-data.json").then(function(D){
    var LV={
      A:{label:"A1–A2",key:"itgw-pfad",pre:"ITGW1:",data:D.path,intro:"Eine Checkliste für Einsteigerinnen und Einsteiger: Hake ab, was du schon kannst, und sieh, was als Nächstes kommt.",
        nav:{0:[["Vokabeltrainer","#lexicon"]],1:[["Grammatik","#grammar"],["E-Mail-Trainer","#email"]],2:[["Themenpool","#pool"],["Partikelverben","#phrasal"]],3:[["Häufige Fehler","#fehler"],["Lerntipps","#lerntipps"]]}},
      B:{label:"B1–B2",key:"itgw-pfad-b",pre:"ITGW1B:",data:D.pathB,intro:"Eine Checkliste für alle, die schon sicher im Alltag sprechen und jetzt im Beruf und in IT-Themen sicherer werden wollen: Hake ab, was du schon kannst.",
        nav:{0:[["E-Mail-Trainer","#email"],["Themenpool","#pool"]],1:[["Grammatik","#grammar"],["Zeitformen","#tensetrainer"],["Partikelverben","#phrasal"],["Verbindungswörter","#linking"],["Häufige Fehler","#fehler"]],2:[["Themenpool","#pool"],["Vokabeltrainer","#lexicon"],["Wortwolken","#techclouds"]],3:[["Präsentieren","#praesentieren"],["Recherche","#recherche"],["Tests","#tests"]]}},
      C:{label:"C1–C2",key:"itgw-pfad-c",pre:"ITGW1C:",data:D.pathC,intro:"Eine Checkliste für fortgeschrittene Lernende: Präzision, Stil und fachliche Tiefe in anspruchsvollen beruflichen Situationen. Hake ab, was du schon kannst.",
        nav:{0:[["E-Mail-Trainer","#email"],["Häufige Fehler","#fehler"]],1:[["Grammatik","#grammar"],["Verbindungswörter","#linking"],["Zeitformen","#tensetrainer"]],2:[["Themenpool","#pool"],["Recherche","#recherche"],["Vokabeltrainer","#lexicon"]],3:[["Präsentieren","#praesentieren"],["Recherche","#recherche"],["Lerntipps","#lerntipps"]]}}
    };
    /* Lernfeld-spezifische Ziele je Niveau; {t} = Titel des Lernfelds (Englisch) */
    var LFG={
      A:["Ich kann den Titel dieses Lernfelds nennen und in einfachen Sätzen sagen, worum es geht.",
         "Ich kann die wichtigsten Wörter zu diesem Lernfeld lesen, aussprechen und übersetzen (Vokabeltrainer).",
         "Ich kann zu drei Themen dieses Lernfelds je einen einfachen englischen Satz sagen.",
         "Ich kann einfache Fragen zu diesem Lernfeld verstehen und kurz beantworten (Gesprächsfragen im Themenpool).",
         "Ich kann ein Quiz zu einem Thema dieses Lernfelds lösen und mir falsche Wörter merken."],
      B:["Ich kann auf Englisch beschreiben, was man in diesem Lernfeld tut und warum es im Beruf wichtig ist.",
         "Ich kann Fachbegriffe und Kollokationen dieses Lernfelds sicher verwenden (Lernkarten, Begriffe).",
         "Ich kann ein Thema dieses Lernfelds in eigenen Worten erklären und Vor- und Nachteile nennen.",
         "Ich kann Gesprächsfragen zu diesem Lernfeld mit Meinung und Begründung beantworten.",
         "Ich kann eine kurze E-Mail, ein Ticket oder eine Anleitung zu einer Situation aus diesem Lernfeld schreiben.",
         "Ich kann eine Mini-Präsentation von 3 bis 5 Minuten zu einem Thema dieses Lernfelds halten."],
      C:["Ich kann die Kernfragen dieses Lernfelds fachlich präzise darstellen und Zusammenhänge zwischen den Themen erklären.",
         "Ich kann zwei Lösungen oder Technologien aus diesem Lernfeld vergleichen und eine Entscheidung begründen.",
         "Ich kann englische Fachtexte (Dokumentation, Artikel, Standards) zu diesem Lernfeld lesen und kritisch zusammenfassen.",
         "Ich kann ein Thema dieses Lernfelds mit KI recherchieren und die Quellen prüfen (Recherchebericht).",
         "Ich kann in einer Diskussion oder einem Kundengespräch zu diesem Lernfeld souverän argumentieren.",
         "Ich kann einen Fachvortrag von 10 Minuten oder mehr zu einem Thema dieses Lernfelds halten und Fragen beantworten."]
    };
    var TPH={A:function(t){return "Ich kann das Thema „"+t+"“ benennen und ein paar Wörter dazu sagen.";},
             B:function(t){return "Ich kann das Thema „"+t+"“ in eigenen Worten erklären.";},
             C:function(t){return "Ich kann das Thema „"+t+"“ fachlich erklären, bewerten und diskutieren.";}};
    var lv=sget("itgw-pfad-lv","A");if(!LV[lv])lv="A";
    var lf=sget("itgw-pfad-lf","");if(!D.lfs.some(function(x){return x.id===lf;}))lf="";
    var S={A:new Set(sget(LV.A.key,[])),B:new Set(sget(LV.B.key,[])),C:new Set(sget(LV.C.key,[]))};
    var TP=null,topicsP=null;
    function loadTopics(){if(!topicsP)topicsP=J("topics.json").then(function(T){TP=T;}).catch(function(){TP=[];});return topicsP;}
    function lfInfo(){for(var i=0;i<D.lfs.length;i++)if(D.lfs[i].id===lf)return D.lfs[i];return null;}
    /* Liste aller Abschnitte des aktuellen Niveaus (Basis + gewähltes Lernfeld) */
    function sections(){var L=LV[lv],out=L.data.map(function(p,si){return {title:p[0],items:p[1].map(function(t,i){return {id:si+"-"+i,t:t};}),nav:L.nav[si]};});
      var f=lfInfo();if(f){var pfx="lf:"+f.id+":",tn=f.de?f.de:f.en;
        out.push({title:"Stufe 5 · Lernfeld "+f.id+" · "+tn,lf:true,items:LFG[lv].map(function(t,i){return {id:pfx+"g-"+i,t:t};}),
          nav:[["Themenpool: "+f.id,"#"+f.id.toLowerCase()],["Vokabeltrainer","#lexicon"],["Tests","#tests"],["Recherche","#recherche"]],
          note:f.en+(f.sfx||"")});
        var core=(TP||[]).filter(function(t){return t.lf===f.src&&t.s==="core";});
        if(core.length)out.push({title:"Kernthemen "+f.id+" im Themenpool",lf:true,items:core.map(function(t){return {id:pfx+"t-"+t.n,t:TPH[lv](t.t)};}),nav:[["Alle Materialien zu "+f.id,"#"+f.id.toLowerCase()]]});}
      return out;}
    function render(){var L=LV[lv],s=S[lv],secs=sections(),tot=0,done=0;
      secs.forEach(function(p){tot+=p.items.length;p.items.forEach(function(x){if(s.has(x.id))done++;});});
      var f=lfInfo(),opts=['<option value="">Allgemein (ohne Lernfeld)</option>'],gs=[];
      D.lfs.forEach(function(x){if(gs.indexOf(x.g)<0)gs.push(x.g);});
      gs.forEach(function(g){opts.push('<optgroup label="'+esc(g)+'">'+D.lfs.filter(function(x){return x.g===g;}).map(function(x){return '<option value="'+esc(x.id)+'"'+(x.id===lf?' selected':'')+'>'+esc(x.id+" · "+(x.de||x.en)+(x.sfx||""))+'</option>';}).join("")+'</optgroup>');});
      root.innerHTML='<div class="xrow" role="group" aria-label="Niveau wählen"><b>Niveau:</b>'+seg("pfLv",[["A","A1–A2"],["B","B1–B2"],["C","C1–C2"]],lv)+'</div>'+
      '<div class="xrow"><label for="pfLf"><b>Lernfeld:</b></label><select id="pfLf" style="max-width:100%;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:8px 10px;font-size:14.5px;min-height:40px">'+opts.join("")+'</select></div>'+
      '<p class="hint" id="pfIntro">'+esc(L.intro)+' Wähle oben ein Lernfeld, dann ergänzt der Lernpfad Ziele und Kernthemen dieses Lernfelds. Du bist unsicher, welches Niveau passt? Mach den <a href="#einstufung">Einstufungstest</a>.</p>'+
      '<div class="xq"><b id="pfTxt">'+done+' von '+tot+' Lernzielen erreicht (Niveau '+L.label+(f?', Lernfeld '+f.id:'')+')</b><div class="progbar"><i style="width:'+Math.round(done/tot*100)+'%"></i></div><p class="hint">Dein Fortschritt wird nur in diesem Browser gespeichert. Mit „Sichern“ kannst du ihn als Text kopieren und später wieder laden. Jedes Niveau hat einen eigenen Stand und einen eigenen Sicherungscode; die Ziele aller Lernfelder sind darin enthalten.</p><div class="xrow"><button class="btn" id="pfSave">Sichern</button><button class="btn" id="pfLoad">Laden</button><button class="btn" id="pfReset">Zurücksetzen</button></div><textarea id="pfTa" hidden rows="3" style="width:100%" aria-label="Sicherungscode"></textarea><button class="btn key" id="pfOk" hidden>Code übernehmen</button><p class="hint" id="pfMsg" role="status"></p></div>'+
      secs.map(function(p){var n=0;p.items.forEach(function(x){if(s.has(x.id))n++;});return '<details class="course" '+(n<p.items.length?'open':'')+'><summary><b>'+esc(p.title)+'</b> <span class="badge">'+n+' / '+p.items.length+'</span></summary><div class="xitems">'+(p.note?'<p class="hint" lang="en">'+esc(p.note)+'</p>':'')+p.items.map(function(x){return '<label class="chk xchk"><input type="checkbox" data-tk="pf-'+lv+'-'+esc(x.id)+'" data-tkt="Lernpfad: Ziel erreicht" title="Abhaken: einmal 5 Punkte" data-id="'+esc(x.id)+'"'+(s.has(x.id)?' checked':'')+'> '+esc(x.t)+'</label>';}).join("")+(p.nav?'<p class="hint">Dazu passt: '+p.nav.map(function(x){return '<a href="'+x[1]+'">'+esc(x[0])+'</a>';}).join(" · ")+'</p>':'')+'</div></details>';}).join("");
      bindSeg("pfLv",function(v){lv=v;sset("itgw-pfad-lv",lv);render();});
      $("pfLf").addEventListener("change",function(e){lf=e.target.value;sset("itgw-pfad-lf",lf);if(lf&&!TP)loadTopics().then(render);render();});}
    function keepOpen(){var open=Array.from(root.querySelectorAll("details")).map(function(d){return d.open;});render();root.querySelectorAll("details").forEach(function(d,i){if(i<open.length)d.open=open[i];});}
    root.addEventListener("change",function(e){var id=e.target.getAttribute("data-id");if(!id)return;var s=S[lv];if(e.target.checked)s.add(id);else s.delete(id);sset(LV[lv].key,Array.from(s));keepOpen();});
    root.addEventListener("click",function(e){var t=e.target,L=LV[lv];
      if(t.id==="pfSave"){var a=$("pfTa");a.hidden=false;$("pfOk").hidden=true;a.value=L.pre+Array.from(S[lv]).join(",");a.select();}
      if(t.id==="pfLoad"){var a2=$("pfTa");a2.hidden=false;a2.value="";a2.placeholder="Sicherungscode für Niveau "+L.label+" hier einfügen";$("pfOk").hidden=false;a2.focus();}
      if(t.id==="pfOk"){var v=$("pfTa").value.trim();if(v.indexOf(L.pre)===0){S[lv]=new Set(v.slice(L.pre.length).split(",").filter(Boolean));sset(L.key,Array.from(S[lv]));render();}else{$("pfMsg").textContent="Dieser Code gehört nicht zum Niveau "+L.label+". Wechsle zuerst das Niveau oben.";}}
      if(t.id==="pfReset"){S[lv]=new Set();sset(L.key,[]);render();}});
    if(lf)loadTopics().then(render);
    render();
  });
};

/* ---------- Recherche & Präsentationen ---------- */
INIT.recherche=function(){
  var root=$("xRech");
  J("pages-data.json").then(function(D){var R=D.research;
    root.innerHTML='<h2 class="sec">Ablauf einer Recherche</h2><ol class="xsteps">'+R.steps.slice(0,5).map(function(s){return '<li><b>'+esc(s[0].replace(/^\d · /,""))+'</b><br>'+esc(s[1])+'</li>';}).join("")+'</ol>'+
    '<h2 class="sec">Prompt-Vorlage für Google Deep Research</h2><p class="hint">Ersetze [TOPIC] und das Niveau. Prüfe die Ergebnisse immer selbst.</p><pre class="xpre" id="rcP">'+esc(R.prompt)+'</pre><button class="btn key" id="rcCopy">Prompt kopieren</button>'+
    '<h2 class="sec">Beispiele: Rechercheberichte</h2><div class="xlinks"><div class="xlk"><b>LF1 · Ausbildung und duales System (A2–B1)</b><br>'+ext(docUrl("1i6Vxo7RBQjx4ZVbLBQXQWlI427E1SrTuEgwXT-jMaXI"),"Öffnen")+'</div><div class="xlk"><b>LF3 · DNS, DHCP, Gateways und NAT (A2–B1)</b><br>'+ext(docUrl("1Ot_g8oM9YAPh2K8d4JxLy5MdfBh4nq9flnQ2h56yb6s"),"Öffnen")+'</div></div>'+
    '<h2 class="sec">Alle Rechercheberichte</h2><p class="hint">Sämtliche Rechercheberichte liegen gesammelt in einem Google-Drive-Ordner (nur Ansicht).</p><div class="xlinks"><div class="xlk"><b>DEEP RESEARCH (IT English)</b><br>'+ext("https://drive.google.com/drive/folders/1z6gohkN-aicWzWbDzNkoN_2bt11I50Ka?usp=sharing","Ordner öffnen")+'</div></div>'+
    '<h2 class="sec">Materialien zu Recherchethemen</h2><p class="hint">Zu jedem Thema gibt es – soweit vorhanden – einen Bericht, einen Dialog zum Üben, Fakten, Begriffe, eine Mindmap, Meinungen, Fragen, einen Prompt für eine Lektion und Videos (YouTube-Symbol).</p>'+searchBox("rtQ","Thema suchen, z. B. Cloud, Python, VPN, Linux …")+'<div class="filters">'+seg("rtLv",[["*","Alle Niveaus"],["A1-A2","A1–A2"],["B1-B2","B1–B2"],["C1-C2","C1–C2"]],"*")+'<span class="hint" id="rtCnt" role="status" style="margin:0"></span></div><div class="bar" style="margin:12px 0 16px" aria-hidden="true"><i id="rtBar"></i></div><div class="list" id="rtList"></div>'+
    ''+
    ''+
    '<h2 class="sec">Themenideen</h2><div class="xchips">'+R.topics.map(function(t){return '<span class="badge">'+esc(t)+'</span>';}).join("")+'</div>'+
    '<p class="hint">Aus deiner Recherche eine Präsentation machen? Ablauf, Tipps, Redemittel und eine Checkliste findest du unter <a href="#praesentieren">Präsentieren</a>.</p>';
    $("rcCopy").onclick=function(){copy(R.prompt,this);};
    Promise.all([J("research-topics.json"),J("research-quiz.json").catch(function(){return null;})]).then(function(RT){
      var T=RT[0],QI={};if(RT[1]&&RT[1].t)RT[1].t.forEach(function(x,i){QI[x.t]=i;}); /* Thema -> Nummer im Recherche-Quiz (quiz/#r-t<Nummer>) */
      var KEY="itgw-rech-done",done=new Set(sget(KEY,[])),st={q:"",lv:"*",hide:false};
      var LB={"Deep Research":"Bericht","Facts & Statistics":"Fakten","Keywords":"Begriffe","Opinions":"Meinungen","Questions":"Fragen","Mini-Lesson":"Lektion"}; /* Beschriftung; die Namen in den Daten bleiben englisch */
      var TIP={"Deep Research":"Ausführlicher Recherchebericht","Facts & Statistics":"Fakten und Zahlen","Keywords":"Fachbegriffe zum Thema","Mindmap":"Mindmap zum Thema","Opinions":"Meinungen zum Diskutieren","Questions":"Gesprächsfragen zum Thema","Infographic":"Infografik","Presentation":"Präsentation","Mini-Lesson":"KI-Prompt für eine Lektion zum Thema (kopieren und in ChatGPT, Gemini oder Claude einfügen)"};
      var YT='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>';
      function rid(t){return t[0]+"|"+t[1];}
      function srch(t){return "https://duckduckgo.com/?kl=us-en&q="+encodeURIComponent(/\bIT\b/.test(t)?t:t+" IT");}
      /* Kurzname wie slug() in tools/build_topics.py: Adresse des Gesprächs im Dialogtrainer */
      function dlg(t){t=t.replace(/&/g," and ").replace("C#","c sharp").replace("C++","c plus plus").normalize("NFKD").replace(/[^\x00-\x7f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");return "#dialoge?r-"+t;}
      function draw(){var L=[];T.forEach(function(t,i){if(st.lv!=="*"&&t[1]!==st.lv)return;if(st.q&&norm(t[0]+" "+t[1]).indexOf(st.q)<0)return;if(st.hide&&done.has(rid(t)))return;L.push([t,i]);});
        var dn=T.filter(function(t){return done.has(rid(t));}).length;
        $("rtCnt").textContent=L.length+" Themen · "+dn+" / "+T.length+" erledigt";$("rtBar").style.width=Math.round(dn/T.length*100)+"%";
        $("rtList").innerHTML=L.map(function(p){var t=p[0],d=done.has(rid(t)),vid="",btns="";
          var have={};t[2].forEach(function(r){if(r[0]==="Videos"){vid=r[1];return;}var k=r[0].replace(/ #\d$/,"");if(!have[k])have[k]=r[1];});
          if(QI[t[0]]!=null)btns+='<a class="btn key" href="../quiz/#r-t'+QI[t[0]]+'" title="Quiz hier im Gateway: 10 Punkte je richtiger Antwort, jede Frage zählt einmal" aria-label="Punkte-Quiz: '+esc(t[0])+'">Punkte-Quiz</a>';
          ["Deep Research","Facts & Statistics","Keywords","Mindmap","Opinions","Questions","Mini-Lesson"].forEach(function(k){btns+=have[k]?'<a class="btn key" href="'+esc(have[k])+'" target="_blank" rel="noopener" title="'+esc(TIP[k]||k)+'">'+esc(LB[k]||k)+'</a>':'<span class="btn off" aria-disabled="true" title="Material folgt">'+esc(LB[k]||k)+'</span>';if(k==="Deep Research")btns+='<a class="btn key" href="'+esc(dlg(t[0]))+'" title="Gespräch zum Thema üben (Dialogtrainer)" aria-label="Dialog üben: '+esc(t[0])+'">Dialog</a>';});
          return '<div class="row rrow'+(d?' done':'')+'">'+(vid?'<a class="vid" href="'+esc(vid)+'" target="_blank" rel="noopener" title="YouTube-Videos zum Thema" aria-label="YouTube-Videos: '+esc(t[0])+'">'+YT+'</a>':'<span class="gk off" title="Videos folgen">'+YT+'</span>')+
            '<input type="checkbox" data-tk="rt-'+esc(rid(t))+'" data-tkt="Recherche-Thema durchgearbeitet" title="Abhaken: einmal 5 Punkte" data-id="'+esc(rid(t))+'"'+(d?' checked':'')+' aria-label="Erledigt: '+esc(t[0])+'"><span class="num">'+(p[1]+1)+'</span>'+
            '<span class="ttl" lang="en"><a href="'+esc(srch(t[0]))+'" target="_blank" rel="noopener">'+esc(t[0])+'</a> <span class="badge tag">'+esc(t[1].replace("-","–"))+'</span></span><span class="acts">'+btns+'</span></div>';}).join("")||'<p class="empty">Keine Treffer.</p>';}
      $("rtQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());draw();});
      bindSeg("rtLv",function(v){st.lv=v;draw();});
      $("rtList").addEventListener("change",function(e){var k=e.target.getAttribute("data-id");if(!k)return;if(e.target.checked)done.add(k);else done.delete(k);sset(KEY,Array.from(done));draw();});
      draw();
    }).catch(function(){var l=$("rtList");if(l)l.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden. Bitte Seite neu laden.</p>';});
  });
};


/* ---------- Minikurse ---------- */
INIT.tutorials=function(){
  var root=$("xTut");
  J("tutorial-prompts.json").then(function(T){
    var KEY="itgw-tut-done",done=new Set(sget(KEY,[])),st={q:"",c:"*",hide:false,o:-1};
    var QN={};   /* Themen mit Punkte-Quiz (tutorial-quiz.json, Quiz-Rubrik w): Name -> Nummer im Quiz. Die Datei wächst; Themen ohne Fragen bekommen keinen Knopf. */
    function qz(t){return QN[t.t]==null?"":'<a class="btn" href="../quiz/#w-t'+QN[t.t]+'" title="Punkte-Quiz zu diesem Thema: 20 Fragen, 10 Punkte je richtiger Antwort">Punkte-Quiz</a>';}
    var cats=[];T.forEach(function(t){if(cats.indexOf(t.c)<0)cats.push(t.c);});cats.sort(function(a,b){return a.localeCompare(b,"de");});
    root.innerHTML='<h2 class="sec">Alle Themen</h2>'+searchBox("tuQ","Thema suchen, z. B. Python, Docker, SQL, TLS …")+
    '<div class="filters"><label class="hint" style="margin:0">Kategorie <select id="tuCat" style="margin-left:6px;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:7px 10px;font-size:14px"><option value="*">Alle Kategorien</option>'+cats.map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>';}).join("")+'</select></label><span class="hint" id="tuCnt" role="status" style="margin:0"></span></div><div class="bar" style="margin:12px 0 16px" aria-hidden="true"><i id="tuBar"></i></div><div class="list" id="tuList"></div>';
    function yt(t){var q=t.replace(/[()\/]+/g," ").replace(/\s+/g," ").trim();return "https://www.youtube.com/results?hl=en&gl=US&search_query="+encodeURIComponent(q+" tutorial for beginners english");}
    var W3=/^(SQL Query|JavaScript Prog|PHP Prog|PHP MySQL|C Programming|C\+\+ Prog|Java Prog|Bootstrap|AJAX|Bash|Django|Node\.js|React JavaScript|Angular Framework|Vue\.js|TypeScript|Kotlin|Go Prog|R Prog|NumPy|Pandas|SciPy|MongoDB|Git Version|Dart|Rust|PostgreSQL|SQLite|ASP Prog|Seaborn|Raspberry|HTML5|XML )/;
    function siteOf(t){if(t.c==="Web- & Datenformate"||W3.test(t.t))return "w3schools.com";if(t.c==="Theorie & Algorithmen"||/^Data Structures/.test(t.t))return "geeksforgeeks.org";return "tutorialspoint.com";}
    var DL={"A/B Testing":"ab_testing","Adaptive Software Development":"adaptive_software_development","Agile Data Science":"agile_data_science","Agile Development Methodologies":"agile","Agile Testing":"agile_testing","Amazon CodeWhisperer":"amazon-codewhisperer","Amazon RDS":"amazonrds","Amazon VPC":"amazon-vpc","Android Development":"android","Ansible Automation":"ansible","Apache ActiveMQ":"apache_activemq","Apache Ant":"ant","Apache Avro":"avro","Apache Camel":"apache_camel","Apache Cassandra":"cassandra","Apache Commons CLI":"commons_cli","Apache Commons Collections":"commons_collections","Apache Commons IO":"commons_io","Apache DBUtils":"dbutils","Apache Flink":"apache_flink","Apache Flume":"apache_flume","Apache Hive":"hive","Apache HTTP Client":"apache_httpclient","Apache Impala":"impala","Apache Kafka":"apache_kafka","Apache Lucene":"lucene","Apache Maven":"maven","Apache MXNet":"apache_mxnet","Apache NiFi":"apache_nifi","Apache Pig":"apache_pig","Apache POI":"apache_poi","Apache Solr":"apache_solr","Apache Spark":"apache_spark","Apache Storm":"apache_storm","Apache Tajo":"apache_tajo","Apache Tika":"tika","ASP.NET Framework":"asp.net","ASP.NET Core":"asp.net_core","ASP.NET MVC":"asp.net_mvc","Assembly Programming":"assembly_programming","Automata Theory":"automata_theory","AWS Athena":"aws-athena","AWS Glue":"aws-glue","Behavior Driven Development":"behavior_driven_development","Big Data Analytics":"big_data_analytics","BigQuery":"bigquery","Business Intelligence":"business-intelligence","C Programming Language":"cprogramming","C++ Programming Language":"cplusplus","Caffe2 Deep Learning Framework":"caffe2","Cassandra Database":"cassandra","CI/CD Pipelines":"continuous_integration","Clean Code Principles":"clean-code-fundamentals","Cloud Architecture":"cloud_computing","Compiler Design":"compiler_design","Computer Graphics Programming":"computer_graphics","Containerization Technologies":"docker","Continuous Integration Systems":"continuous_integration","CouchDB Database":"couchdb","CSS Styling Language":"css","CSS Flexbox Layout":"flexbox","Cypress Testing Framework":"cypress","D Programming Language":"d_programming","Dart Programming":"dart_programming","Data Engineering Tools":"data-engineering","Data Mining Techniques":"data_mining","Data Science Tools":"data_science","Data Structures":"data_structures_algorithms","Data Warehousing Systems":"dwh","Databases":"dbms","DB2 Database":"db2","Django Web Framework":"django","Docker Containerization":"docker","DOM Manipulation":"dom","DynamoDB Database":"dynamodb","Express.js Framework":"expressjs","FastAPI Framework":"fastapi","Firebase Development Platform":"firebase","Flask Web Framework":"flask","Flutter Mobile Framework":"flutter","Functional Programming Concepts":"functional_programming","Generative AI Tools":"gen-ai","Git Version Control":"git","GitLab Platform":"gitlab","Go Programming Language":"go","GraphQL API Language":"graphql","Groovy Programming Language":"groovy","gRPC Framework":"grpc","Hadoop Big Data Framework":"hadoop","Haskell Programming Language":"haskell","HBase Database":"hbase","Hive Data Warehouse":"hive","HTML Markup Language":"html","HTML Canvas Graphics":"html_canvas","HTML5 Development":"html5","HTTP Protocol":"http","IPv4 Networking":"ipv4","IPv6 Networking":"ipv6","Java Programming Language":"java","Java Concurrency":"java_concurrency","Java Cryptography":"java_cryptography","Java Generics":"java_generics","Java RMI":"java_rmi","Java Virtual Machine":"java_virtual_machine","JavaMail API":"javamail_api","JavaFX Framework":"javafx","JavaScript Programming Language":"javascript","Jenkins Automation Server":"jenkins","Jest Testing Framework":"jest","JSON Data Format":"json","Julia Programming Language":"julia","Jupyter Notebook Environment":"jupyter","Kafka Stream Processing":"apache_kafka","Kali Linux Tools":"kali_linux","Kanban Workflow Methodology":"kanban","Keras Deep Learning Library":"keras","Kotlin Programming Language":"kotlin","Kubernetes Container Orchestration":"kubernetes","Laravel PHP Framework":"laravel","Log4j Logging Framework":"log4j","Logistic Regression Algorithms":"logistic_regression_in_python","Lua Programming Language":"lua","Machine Learning Algorithms":"machine_learning","MariaDB Database":"mariadb","MATLAB Programming Environment":"matlab","Memcached Distributed Cache":"memcached","Metasploit Framework":"metasploit","Microsoft Access Database":"ms_access","Microsoft Copilot Tools":"microsoft-copilot","Microsoft SQL Server":"ms_sql_server","Microservices Architecture":"microservice_architecture","MicroStrategy Analytics Platform":"microstrategy","Mobile Computing":"mobile_computing","Mobile Security":"mobile_security","MongoDB Database":"mongodb","MVVM Architecture":"mvvm","Nagios Monitoring System":"nagios","Neo4j Graph Database":"neo4j","Network Theory":"network_theory","Next.js Web Framework":"nextjs","Node.js Runtime Environment":"nodejs","NumPy Scientific Library":"numpy","OAuth 2.0 Authentication":"oauth2.0","Objective-C Programming":"objective_c","OpenCV Computer Vision Library":"opencv","OpenShift Platform":"openshift","Operating Systems Concepts":"operating_system","OrientDB Graph Database":"orientdb","Pandas Data Analysis Library":"python_pandas","Pentaho Data Integration":"pentaho","PHP Programming Language":"php","PHP Laravel Framework":"laravel","PHP MySQL Integration":"php_mysql","Plotly Visualization Library":"plotly","PostgreSQL Database":"postgresql","Power BI Analytics":"power_bi","PowerShell Automation":"powershell","Prolog Programming":"prolog","PyTorch Deep Learning Framework":"pytorch","QlikView Analytics Platform":"qlikview","RabbitMQ Messaging System":"rabbitmq","R Programming Language":"r","Raspberry Pi Development":"raspberry_pi","React JavaScript Framework":"reactjs","Redis In-Memory Database":"redis","REST API Architecture":"restful","Robot Framework Testing Tool":"robot_framework","Ruby Programming Language":"ruby","Ruby on Rails Framework":"ruby-on-rails","Rust Programming Language":"rust","SaltStack Configuration Management":"saltstack","Scala Programming Language":"scala","Scikit-Learn Machine Learning Library":"scikit_learn","Scrapy Web Scraping Framework":"scrapy","Scrum Project Framework":"scrum","Selenium Testing Framework":"selenium","Selenium WebDriver":"selenium_webdriver","Serverless Architecture":"serverless","Snowflake Cloud Data Warehouse":"snowflake","Software Testing Methods":"software_testing","Solidity Smart Contract Language":"solidity","SQL Query Language":"sql","SQLite Database":"sqlite","Stable Diffusion AI Model":"stable-diffusion","Statistics for Data Analysis":"statistics","Svelte JavaScript Framework":"svelte","Swift Programming Language":"swift","TensorFlow Machine Learning Framework":"tensorflow","Three.js Web Graphics Library":"threejs","TypeScript Programming Language":"typescript","Unix Operating System":"unix","Virtualization Technologies":"virtualization2.0","Vue.js Framework":"vuejs","Web3 Technologies":"web3","Wi-Fi Networking":"wi-fi","Windows Server Administration":"windows_server_2012","XML Data Language":"xml","XML DOM":"dom","XQuery Query Language":"xquery","XSD Schema Language":"xsd","XSLT Transformations":"xslt","ZooKeeper Distributed Coordination":"zookeeper"};function site(t){if(DL[t.t])return "https://www.tutorialspoint.com/"+DL[t.t]+"/index.htm";var q=t.t.replace(/\s*\(.*?\)\s*/g," ").replace(/\s+/g," ").trim();return "https://duckduckgo.com/?kl=us-en&q="+encodeURIComponent("site:"+siteOf(t)+" "+q+" tutorial");}
    function img(x){return "https://duckduckgo.com/?kl=us-en&iax=images&ia=images&q="+encodeURIComponent(x.replace(/\s*\(.*?\)\s*/g," ").trim()+" diagram");}
    function duck(t){return "https://duck.ai/?q="+encodeURIComponent("Erkläre das IT-Thema \""+t+"\" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Verwende einfache Sätze, bleibe fachlich korrekt und nenne ein Beispiel aus dem IT-Alltag sowie fünf wichtige englische Fachbegriffe mit deutscher Übersetzung.");}
    function detail(t){var n=t.t.replace(/\s*\(.*?\)\s*/g," ").replace(/\s+/g," ").trim();return '<div class="chD" id="tuD"><p class="chDk">Alles zu diesem Thema</p><div class="chDa">'+'<a class="gw" href="'+esc(docUrl(t.d))+'" target="_blank" rel="noopener" title="Minikurs-Prompt als Google-Dokument öffnen">Minikurs ↗</a>'+'<a class="gw" href="'+esc(site(t))+'" target="_blank" rel="noopener" title="Passendes englisches Tutorial auf '+esc(siteOf(t))+' öffnen oder suchen">'+(DL[t.t]?"Website":"Suche")+' ↗</a>'+'<a class="gw" href="'+esc(yt(t.t))+'" target="_blank" rel="noopener" title="Englischsprachige Tutorial-Videos bei YouTube suchen">Videos ↗</a>'+'<a class="gw" href="'+esc(img(t.t))+'" target="_blank" rel="noopener" title="Bilder und Diagramme zum Thema suchen (DuckDuckGo)">Bilder ↗</a>'+'<a class="gw" href="'+esc(duck(n))+'" target="_blank" rel="noopener" title="Kurze Erklärung auf Englisch und Deutsch bei Duck.ai (kostenlos, ohne Anmeldung)">Erklärung ↗</a>'+'</div><div class="chQz"><p class="chDk">Sprechaufgaben (1–2 Minuten pro Aufgabe)</p><ol class="chSp" lang="en">'+["Explain in two or three sentences what "+n+" is and what it is used for.","Name one advantage and one limitation of "+n+", and give a reason for each.","Describe a situation in which an IT team would use "+n+".","Compare "+n+" with one similar tool, technology or method."].map(function(x){return "<li>"+esc(x)+"</li>";}).join("")+'</ol><p class="hint" style="margin:10px 0 0">Tipp: Sprich laut, allein oder zu zweit. Fehlen dir Wörter, hilft „Erklärung“ (Duck.ai, Englisch und Deutsch).</p></div></div>';}
    function draw(){var L=[];T.forEach(function(t,i){if(st.c!=="*"&&t.c!==st.c)return;if(st.q&&norm(t.t+" "+t.c).indexOf(st.q)<0)return;if(st.hide&&done.has(t.d))return;L.push([t,i]);});
      var dn=T.filter(function(t){return done.has(t.d);}).length;
      $("tuCnt").textContent=L.length+" Themen · "+dn+" / "+T.length+" erledigt";$("tuBar").style.width=Math.round(dn/T.length*100)+"%";
      $("tuList").innerHTML=L.map(function(p){var t=p[0],d=done.has(t.d);
        return '<div class="row rrow'+(d?' done':'')+'"><a class="vid" href="'+esc(yt(t.t))+'" target="_blank" rel="noopener" title="Englischsprachige Tutorial-Videos bei YouTube suchen" aria-label="YouTube-Videos suchen: '+esc(t.t)+'">'+window.ITGW_YT+'</a><input type="checkbox" data-tk="tu-'+esc(t.d)+'" data-tkt="Tutorial durchgearbeitet" title="Abhaken: einmal 5 Punkte" data-id="'+esc(t.d)+'"'+(d?' checked':'')+' aria-label="Erledigt: '+esc(t.t)+'"><span class="num">'+(p[1]+1)+'</span>'+
        '<span class="ttl" lang="en"><button type="button" class="chT" data-open="'+p[1]+'" aria-expanded="'+(st.o===p[1])+'" title="Alle Optionen zu diesem Thema anzeigen">'+esc(t.t)+'<i aria-hidden="true">▾</i></button> <span class="badge tag">'+esc(t.c)+'</span></span><span class="acts">'+qz(t)+'<a class="btn key" href="'+esc(docUrl(t.d))+'" target="_blank" rel="noopener" title="Minikurs-Prompt als Google-Dokument öffnen">Minikurs ↗</a><a class="btn" href="'+esc(site(t))+'" target="_blank" rel="noopener" title="Passendes englisches Tutorial auf '+esc(siteOf(t))+' suchen">'+(DL[t.t]?'Website':'Suche')+'</a></span></div>'+(st.o===p[1]?detail(t):'');}).join("")||'<p class="empty">Keine Treffer.</p>';}
    $("tuList").addEventListener("click",function(ev){var b=ev.target.closest("button.chT");if(!b)return;var i=+b.dataset.open;st.o=st.o===i?-1:i;draw();var nb=$("tuList").querySelector('.chT[data-open="'+i+'"]');if(nb)nb.focus();});
    $("tuQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());draw();});
    $("tuCat").addEventListener("change",function(e){st.c=e.target.value;draw();});
    $("tuList").addEventListener("change",function(e){var k=e.target.getAttribute("data-id");if(!k)return;if(e.target.checked)done.add(k);else done.delete(k);sset(KEY,Array.from(done));draw();});
    draw();
    J("tutorial-quiz.json").then(function(d){d.t.forEach(function(x,i){QN[x.t]=i;});draw();}).catch(function(){});
  }).catch(function(){root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden. Bitte Seite neu laden.</p>';});
};

/* ---------- Videospiele ---------- */
INIT.gaming=function(){
  var root=$("xGaming");
  J("gaming-prompts.json").then(function(T){
    var KEY="itgw-gaming-done",done=new Set(sget(KEY,[])),st={q:"",c:"*",hide:false,o:-1};
    var QN={};   /* Spiele mit Punkte-Quiz (gaming-quiz.json, Quiz-Rubrik v): Name -> Nummer im Quiz. Die Datei wächst; Spiele ohne Fragen bekommen keinen Knopf. */
    function qz(t){return QN[t.t]==null?"":'<a class="btn" href="../quiz/#v-t'+QN[t.t]+'" title="Punkte-Quiz zu diesem Spiel: 20 Fragen, 10 Punkte je richtiger Antwort">Punkte-Quiz</a>';}
    var cats=[];T.forEach(function(t){if(cats.indexOf(t.c)<0)cats.push(t.c);});cats.sort(function(a,b){return a.localeCompare(b,"de");});
    root.innerHTML='<h2 class="sec">Alle Spiele</h2>'+searchBox("gmQ","Spiel suchen, z. B. Minecraft, Valheim, Dota …")+
    '<div class="filters"><label class="hint" style="margin:0">Kategorie <select id="gmCat" style="margin-left:6px;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:7px 10px;font-size:14px"><option value="*">Alle Kategorien</option>'+cats.map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>';}).join("")+'</select></label><span class="hint" id="gmCnt" role="status" style="margin:0"></span></div><div class="bar" style="margin:12px 0 16px" aria-hidden="true"><i id="gmBar"></i></div><div class="list" id="gmList"></div>';
    function yt(t){return "https://www.youtube.com/results?hl=en&gl=US&search_query="+encodeURIComponent(t.replace(/\s*\(.*?\)\s*/g," ").trim()+" gameplay english");}
    function web(t){return "https://duckduckgo.com/?kl=us-en&q="+encodeURIComponent(t.replace(/\s*\(.*?\)\s*/g," ").trim()+" game");}
    function tut(t){return "https://duckduckgo.com/?kl=us-en&q="+encodeURIComponent(t.replace(/\s*\(.*?\)\s*/g," ").trim()+" game tutorial for beginners");}
    function duck(t){return "https://duck.ai/?q="+encodeURIComponent("Erkläre das Computerspiel \""+t+"\" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Beschreibe Genre, Spielziel und zwei typische Spielmechaniken in einfachen Sätzen und nenne fünf wichtige englische Gaming-Begriffe mit deutscher Übersetzung.");}
    function detail(t){var n=t.t.replace(/\s*\(.*?\)\s*/g," ").replace(/\s+/g," ").trim();return '<div class="chD" id="gmD"><p class="chDk">Alles zu diesem Thema</p><div class="chDa">'+'<a class="gw" href="'+esc(docUrl(t.d))+'" target="_blank" rel="noopener" title="Lektions-Prompt als Google-Dokument öffnen">Lektion ↗</a>'+'<a class="gw" href="'+esc(web(t.t)+'&iax=images&ia=images')+'" target="_blank" rel="noopener" title="Bilder zum Spiel suchen (DuckDuckGo)">Bilder ↗</a>'+'<a class="gw" href="'+esc(tut(t.t))+'" target="_blank" rel="noopener" title="Tutorials zum Spiel suchen (DuckDuckGo)">Suche ↗</a>'+'<a class="gw" href="'+esc(yt(t.t))+'" target="_blank" rel="noopener" title="Gameplay auf Englisch bei YouTube suchen">Videos ↗</a>'+'<a class="gw" href="'+esc(duck(n))+'" target="_blank" rel="noopener" title="Kurze Erklärung auf Englisch und Deutsch bei Duck.ai (kostenlos, ohne Anmeldung)">Erklärung ↗</a>'+'</div><div class="chQz"><p class="chDk">Sprechaufgaben (1–2 Minuten pro Aufgabe)</p><ol class="chSp" lang="en">'+["Describe the goal of "+n+" in two or three sentences.","Explain one game mechanic of "+n+" to someone who has never played it.","Name the hardware or settings that matter most for "+n+", and give a reason.","Give one tip for beginners in "+n+" and explain why it helps."].map(function(x){return "<li>"+esc(x)+"</li>";}).join("")+'</ol><p class="hint" style="margin:10px 0 0">Tipp: Sprich laut, allein oder zu zweit. Fehlen dir Wörter, hilft „Erklärung“ (Duck.ai, Englisch und Deutsch).</p></div></div>';}
    function draw(){var L=[];T.forEach(function(t,i){if(st.c!=="*"&&t.c!==st.c)return;if(st.q&&norm(t.t+" "+t.c).indexOf(st.q)<0)return;if(st.hide&&done.has(t.d))return;L.push([t,i]);});
      var dn=T.filter(function(t){return done.has(t.d);}).length;
      $("gmCnt").textContent=L.length+" Spiele · "+dn+" / "+T.length+" erledigt";$("gmBar").style.width=Math.round(dn/T.length*100)+"%";
      $("gmList").innerHTML=L.map(function(p){var t=p[0],d=done.has(t.d);
        return '<div class="row rrow'+(d?' done':'')+'"><a class="vid" href="'+esc(yt(t.t))+'" target="_blank" rel="noopener" title="Gameplay auf Englisch bei YouTube suchen" aria-label="YouTube-Videos suchen: '+esc(t.t)+'">'+window.ITGW_YT+'</a><input type="checkbox" data-tk="gm-'+esc(t.d)+'" data-tkt="Videospiel-Thema durchgearbeitet" title="Abhaken: einmal 5 Punkte" data-id="'+esc(t.d)+'"'+(d?' checked':'')+' aria-label="Erledigt: '+esc(t.t)+'"><span class="num">'+(p[1]+1)+'</span>'+
        '<span class="ttl" lang="en"><button type="button" class="chT" data-open="'+p[1]+'" aria-expanded="'+(st.o===p[1])+'" title="Alle Optionen zu diesem Spiel anzeigen">'+esc(t.t)+'<i aria-hidden="true">▾</i></button> <span class="badge tag">'+esc(t.c)+'</span></span><span class="acts">'+qz(t)+'<a class="btn" href="'+esc(web(t.t)+'&iax=images&ia=images')+'" target="_blank" rel="noopener" title="Bilder zum Spiel suchen (DuckDuckGo)">Bilder</a><a class="btn key" href="'+esc(docUrl(t.d))+'" target="_blank" rel="noopener" title="Lektions-Prompt als Google-Dokument öffnen">Lektion ↗</a><a class="btn" href="'+esc(tut(t.t))+'" target="_blank" rel="noopener" title="Tutorials zum Spiel suchen (DuckDuckGo)">Suche</a></span></div>'+(st.o===p[1]?detail(t):'');}).join("")||'<p class="empty">Keine Treffer.</p>';}
    $("gmList").addEventListener("click",function(ev){var b=ev.target.closest("button.chT");if(!b)return;var i=+b.dataset.open;st.o=st.o===i?-1:i;draw();var nb=$("gmList").querySelector('.chT[data-open="'+i+'"]');if(nb)nb.focus();});
    $("gmQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());draw();});
    $("gmCat").addEventListener("change",function(e){st.c=e.target.value;draw();});
    $("gmList").addEventListener("change",function(e){var k=e.target.getAttribute("data-id");if(!k)return;if(e.target.checked)done.add(k);else done.delete(k);sset(KEY,Array.from(done));draw();});
    draw();
    J("gaming-quiz.json").then(function(d){d.t.forEach(function(x,i){QN[x.t]=i;});draw();}).catch(function(){});
  }).catch(function(){root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden. Bitte Seite neu laden.</p>';});
};

/* ---------- Computergeschichte ---------- */
INIT.computergeschichte=function(){
  var root=$("xCH");
  var CHQ={"Hacker-Kultur, Gruppen & Phreaking":"hacker culture history documentary","Programmiersprachen & Werkzeuge":"programming language history","Hacker & Aktivisten (Personen)":"hacker story documentary","Frühe Maschinen & Rechner":"early computer history explained","Pioniere & Wissenschaftler":"computer pioneer biography","Heim- & Personalcomputer":"retro computer history","Großrechner & Supercomputer":"computer history mainframe","Netze & Online-Dienste":"history of networking online services","Unternehmer & Entwickler":"computer history biography","Spieleentwickler":"video game history developer","Spiele & Interactive Fiction":"video game history","Malware-Geschichte":"malware history explained","Quantencomputing":"quantum computing explained"};
  function yt(t){var q=t.t.replace(/[()\/]+/g," ").replace(/\s+/g," ").trim();return "https://www.youtube.com/results?hl=en&gl=US&search_query="+encodeURIComponent(q+" "+(CHQ[t.c]||"computer history")+" english");}
  function site(t){var q=t.t.replace(/[()\/]+/g," ").replace(/\s+/g," ").trim();return "https://duckduckgo.com/?kl=us-en&q="+encodeURIComponent(q+" "+(CHQ[t.c]||"computer history").replace(/ (documentary|explained|biography)$/,""));}
  function wiki(t){var p=t.w.split("#");return "https://en.wikipedia.org/wiki/"+encodeURIComponent(p[0]).replace(/%2F/g,"/")+(p[1]?"#"+p[1]:"");}
  J("computer-history-prompts.json").then(function(T){
    var KEY="itgw-chist-done",done=new Set(sget(KEY,[])),st={q:"",c:"*",hide:false};
    /* Click on a topic title opens one detail panel with every option for that topic: prompt, images, Wikipedia, search, videos and its quiz questions (from history-quiz.json). */
    var QZ=null,qz={i:0,a:null,o:[]};st.o=-1;
    function qzFor(t){return QZ?(QZ[t.t]||[]):null;}
    function qzSet(t,i){var L=qzFor(t)||[];qz.i=L.length?i%L.length:0;qz.a=null;var q=L[qz.i];qz.o=q?[q[2],q[3],q[4],q[5]].map(function(v){return [Math.random(),v];}).sort(function(x,y){return x[0]-y[0];}).map(function(v){return v[1];}):[];}
    function detail(t){var L=qzFor(t),h='<div class="chD" id="chD"><p class="chDk">Alles zu diesem Thema</p><div class="chDa"><a class="gw" href="'+esc(docUrl(t.d))+'" target="_blank" rel="noopener" title="KI-Prompt als Google-Dokument öffnen">Prompt ↗</a><a class="gw" href="'+esc(site(t)+'&iax=images&ia=images')+'" target="_blank" rel="noopener" title="Bilder zum Thema suchen (DuckDuckGo)">Bilder ↗</a>'+(t.w?'<a class="gw" href="'+esc(wiki(t))+'" target="_blank" rel="noopener" title="Wikipedia-Artikel zum Thema öffnen (Englisch)">Website ↗</a>':'')+'<a class="gw" href="'+esc(site(t))+'" target="_blank" rel="noopener" title="Im Web zum Thema suchen (DuckDuckGo)">Suche ↗</a><a class="gw" href="'+esc(yt(t))+'" target="_blank" rel="noopener" title="Englischsprachige Videos bei YouTube suchen">Videos ↗</a></div><div class="chQz">';
      if(!L)h+='<p class="hint" style="margin:0">Quizfrage wird geladen …</p>';
      else if(!L.length)h+='<p class="hint" style="margin:0">Zu diesem Thema gibt es noch keine Quizfrage.</p>';
      else{var q=L[qz.i];h+='<p class="chDk">Quizfrage '+(qz.i+1)+' von '+L.length+'</p><p class="chQq" lang="en">'+esc(q[1])+'</p><div class="chQo">'+qz.o.map(function(v,k){var c=qz.a===null?'':(v===q[2]?' ok':(k===qz.a?' no':''));return '<button type="button" class="chO'+c+'" lang="en" data-ans="'+k+'"'+(qz.a!==null?' disabled':'')+'>'+esc(v)+'</button>';}).join("")+'</div>';
        if(qz.a!==null)h+='<p class="chQf" role="status"><b>'+(qz.o[qz.a]===q[2]?'Richtig!':'Leider falsch.')+'</b> '+esc(q[6])+'</p><div class="chDa">'+(L.length>1?'<button type="button" class="btn" data-next="1">Nächste Frage →</button>':'')+'<button type="button" class="btn" data-quiz="1">Mehr Fragen im Geschichtsquiz ↑</button></div>';}
      return h+'</div></div>';}
    function openTopic(i){st.o=i;if(i>=0)qzSet(T[i],0);draw();}
    J("history-quiz.json").then(function(d){QZ={};d.q.forEach(function(q){var n=d.t[q[0]].t;(QZ[n]=QZ[n]||[]).push(q);});if(st.o>=0){qzSet(T[st.o],0);draw();}}).catch(function(){QZ={};if(st.o>=0)draw();});
    var cats=[];T.forEach(function(t){if(cats.indexOf(t.c)<0)cats.push(t.c);});cats.sort(function(a,b){return a.localeCompare(b,"de");});
    /* One randomly highlighted person, event or technological development per page load, explained like the highlighted tip on the Lerntipps page. Add entries to CHFEATS; "t" must match a topic title in computer-history-prompts.json, "k" is p (person), e (event) or t (technology). */
    var CHFEATS=[{"t": "Ada Lovelace", "k": "p", "y": "1843", "de": {"d": "Englische Mathematikerin. Sie beschrieb 1843 in ihren Notizen zur Analytical Engine von Charles Babbage ein Verfahren, mit dem die Maschine Bernoulli-Zahlen berechnen sollte.", "p": ["Ihr Verfahren gilt oft als das erste veröffentlichte Computerprogramm.", "Sie erkannte früh, dass eine Rechenmaschine mehr verarbeiten kann als Zahlen, zum Beispiel Musik oder Symbole.", "Die Programmiersprache Ada trägt ihren Namen."], "s": "Sprechaufgabe: Erkläre in drei englischen Sätzen, was ein Algorithmus ist."}, "en": {"d": "English mathematician. In 1843, in her notes on Charles Babbage's Analytical Engine, she described a method for the machine to calculate Bernoulli numbers.", "p": ["Her method is often called the first published computer program.", "She understood early that a computing machine could work with more than numbers, for example music or symbols.", "The programming language Ada is named after her."], "s": "Speaking task: explain in three English sentences what an algorithm is."}}, {"t": "Alan Turing", "k": "p", "y": "1936", "de": {"d": "Britischer Mathematiker. 1936 beschrieb er die Turingmaschine, ein theoretisches Modell für jeden Computer. Im Zweiten Weltkrieg half er in Bletchley Park, Enigma-Nachrichten zu entschlüsseln.", "p": ["Die Turingmaschine ist bis heute eine Grundlage der theoretischen Informatik.", "Sein Test von 1950 (heute „Turing-Test“) prägt die Diskussion über künstliche Intelligenz.", "Der Turing Award ist die wichtigste Auszeichnung der Informatik."], "s": "Sprechaufgabe: Was meinst du, kann eine Maschine denken? Begründe deine Meinung auf Englisch."}, "en": {"d": "British mathematician. In 1936 he described the Turing machine, a theoretical model for every computer. During the Second World War he helped to break Enigma messages at Bletchley Park.", "p": ["The Turing machine is still a basis of theoretical computer science.", "His test from 1950 (today called the Turing test) shapes the discussion about artificial intelligence.", "The Turing Award is the most important prize in computer science."], "s": "Speaking task: in your opinion, can a machine think? Give reasons in English."}}, {"t": "Grace Hopper", "k": "p", "y": "1952", "de": {"d": "US-amerikanische Informatikerin und Admiralin der US Navy. Ihr Team entwickelte 1952 mit A-0 einen der ersten Compiler. Ihre Ideen prägten später die Sprache COBOL.", "p": ["Dank Compilern schreiben wir Programme in lesbaren Sprachen statt in Maschinencode.", "Sie setzte sich für Programmiersprachen ein, die englischen Wörtern ähneln.", "Sie machte den Begriff „Debugging“ bekannt: 1947 fand ihr Team eine Motte in einem Relais."], "s": "Sprechaufgabe: Erkläre auf Englisch den Unterschied zwischen einem Compiler und einem Interpreter."}, "en": {"d": "American computer scientist and US Navy admiral. In 1952 her team developed A-0, one of the first compilers. Her ideas later shaped the language COBOL.", "p": ["Thanks to compilers, we write programs in readable languages instead of machine code.", "She argued for programming languages that look like English words.", "She made the term “debugging” popular: in 1947 her team found a moth in a relay."], "s": "Speaking task: explain the difference between a compiler and an interpreter in English."}}, {"t": "Konrad Zuse", "k": "p", "y": "1941", "de": {"d": "Deutscher Bauingenieur und Computerpionier. 1941 stellte er in Berlin die Z3 fertig, den ersten funktionsfähigen programmierbaren, vollautomatischen Digitalrechner.", "p": ["Die Z3 rechnete bereits mit Binärzahlen und Gleitkommazahlen, so wie heutige Computer.", "Sie arbeitete mit Telefonrelais und wurde über Lochstreifen programmiert.", "Mit Plankalkül entwarf Zuse außerdem eine der ersten höheren Programmiersprachen."], "s": "Sprechaufgabe: Beschreibe auf Englisch, warum Computer mit Binärzahlen arbeiten."}, "en": {"d": "German civil engineer and computer pioneer. In 1941 he completed the Z3 in Berlin, the first working programmable, fully automatic digital computer.", "p": ["The Z3 already used binary numbers and floating-point numbers, like computers today.", "It worked with telephone relays and was programmed with punched tape.", "With Plankalkül, Zuse also designed one of the first high-level programming languages."], "s": "Speaking task: describe in English why computers work with binary numbers."}}, {"t": "Margaret Hamilton", "k": "p", "y": "1969", "de": {"d": "US-amerikanische Informatikerin. Sie leitete am MIT das Team, das die Bordsoftware für die Apollo-Mondmissionen entwickelte.", "p": ["Bei der Landung von Apollo 11 war der Bordcomputer überlastet. Die Software bearbeitete zuerst die wichtigsten Aufgaben, und die Landung gelang.", "Sie machte den Begriff „Software Engineering“ bekannt.", "Ihre Arbeit zeigt, wie wichtig Tests, Prioritäten und Fehlerbehandlung sind."], "s": "Sprechaufgabe: Nenne auf Englisch zwei Gründe, warum Softwaretests wichtig sind."}, "en": {"d": "American computer scientist. At MIT she led the team that developed the on-board software for the Apollo Moon missions.", "p": ["During the Apollo 11 landing the on-board computer was overloaded. The software handled the most important tasks first, and the landing was successful.", "She made the term “software engineering” popular.", "Her work shows how important testing, priorities and error handling are."], "s": "Speaking task: give two reasons in English why software testing is important."}}, {"t": "Sir Tim Berners-Lee", "k": "p", "y": "1989", "de": {"d": "Britischer Informatiker. 1989 schlug er am CERN ein System für verlinkte Dokumente vor: das World Wide Web. Dafür entwickelte er HTML, HTTP und URLs.", "p": ["Jede Website nutzt bis heute diese drei Bausteine.", "Das CERN gab die Web-Software 1993 frei. Deshalb konnte das Web so schnell wachsen.", "Das Web ist nicht das Internet: Es ist ein Dienst, der das Internet nutzt."], "s": "Sprechaufgabe: Erkläre auf Englisch den Unterschied zwischen dem Internet und dem World Wide Web."}, "en": {"d": "British computer scientist. In 1989, at CERN, he proposed a system of linked documents: the World Wide Web. For it he developed HTML, HTTP and URLs.", "p": ["Every website still uses these three building blocks.", "CERN made the web software free for everyone in 1993. That is why the web could grow so fast.", "The web is not the internet: it is a service that uses the internet."], "s": "Speaking task: explain the difference between the internet and the World Wide Web in English."}}, {"t": "Linus Torvalds", "k": "p", "y": "1991", "de": {"d": "Finnischer Softwareentwickler. Als Student in Helsinki veröffentlichte er 1991 die erste Version des Linux-Kernels. 2005 entwickelte er außerdem Git.", "p": ["Linux läuft heute auf den meisten Servern, auf Android-Geräten und auf allen großen Supercomputern.", "Git ist das Standardwerkzeug für Versionsverwaltung in der Softwareentwicklung.", "Linux zeigt, wie Open-Source-Projekte mit Tausenden Beteiligten funktionieren."], "s": "Sprechaufgabe: Nenne auf Englisch einen Vorteil und einen Nachteil von Open-Source-Software."}, "en": {"d": "Finnish software developer. As a student in Helsinki, he released the first version of the Linux kernel in 1991. In 2005 he also created Git.", "p": ["Today Linux runs on most servers, on Android devices and on all the big supercomputers.", "Git is the standard tool for version control in software development.", "Linux shows how open-source projects with thousands of contributors can work."], "s": "Speaking task: name one advantage and one disadvantage of open-source software in English."}}, {"t": "Douglas Engelbart", "k": "p", "y": "1968", "de": {"d": "US-amerikanischer Ingenieur. Am 9. Dezember 1968 zeigte er in San Francisco eine Vorführung, die heute „Mother of All Demos“ heißt.", "p": ["Er zeigte dort zum ersten Mal öffentlich die Computermaus.", "Zu sehen waren auch Hypertext, Fenster, Videokonferenzen und gemeinsames Bearbeiten von Texten.", "Viele dieser Ideen wurden erst Jahrzehnte später zum Alltag."], "s": "Sprechaufgabe: Beschreibe auf Englisch, welche Eingabegeräte du täglich benutzt und wofür."}, "en": {"d": "American engineer. On 9 December 1968 in San Francisco, he gave a presentation that is now called the “Mother of All Demos”.", "p": ["It was the first public demonstration of the computer mouse.", "He also showed hypertext, windows, video conferencing and shared text editing.", "Many of these ideas became part of everyday life only decades later."], "s": "Speaking task: describe in English which input devices you use every day and what for."}}, {"t": "Edgar Codd", "k": "p", "y": "1970", "de": {"d": "Britischer Informatiker bei IBM. 1970 veröffentlichte er das relationale Datenmodell: Daten werden in Tabellen gespeichert, die über Schlüssel verbunden sind.", "p": ["Fast alle klassischen Datenbanken wie MySQL, PostgreSQL und Oracle beruhen auf diesem Modell.", "Begriffe wie Tabelle, Primärschlüssel und Normalisierung gehen auf seine Arbeit zurück.", "Das Modell trennt die Abfrage der Daten von ihrer physischen Speicherung."], "s": "Sprechaufgabe: Erkläre auf Englisch, was ein Primärschlüssel ist und wozu man ihn braucht."}, "en": {"d": "British computer scientist at IBM. In 1970 he published the relational data model: data is stored in tables that are connected by keys.", "p": ["Almost all classic databases such as MySQL, PostgreSQL and Oracle are based on this model.", "Terms such as table, primary key and normalization go back to his work.", "The model separates how you query data from how it is physically stored."], "s": "Speaking task: explain in English what a primary key is and why you need it."}}, {"t": "Robert Tappan Morris", "k": "e", "y": "1988", "de": {"d": "Am 2. November 1988 startete der Student Robert Tappan Morris ein Programm, das sich selbst im frühen Internet verbreitete: den Morris-Wurm. Tausende Rechner wurden langsam oder fielen aus.", "p": ["Es war einer der ersten Würmer im Internet und machte Netzwerksicherheit weltweit zum Thema.", "Kurz danach entstand in den USA das erste Computer-Notfallteam (CERT).", "Der Wurm nutzte schwache Passwörter und bekannte Sicherheitslücken, also Probleme, die es heute noch gibt."], "s": "Sprechaufgabe: Erkläre auf Englisch den Unterschied zwischen einem Virus und einem Wurm."}, "en": {"d": "On 2 November 1988 the student Robert Tappan Morris started a program that spread by itself across the early internet: the Morris worm. Thousands of computers became slow or stopped working.", "p": ["It was one of the first worms on the internet and made network security a topic around the world.", "Soon afterwards the first computer emergency response team (CERT) was founded in the USA.", "The worm used weak passwords and known security holes, problems that still exist today."], "s": "Speaking task: explain the difference between a virus and a worm in English."}}, {"t": "The Cuckoo's Egg Book", "k": "e", "y": "1986", "de": {"d": "1986 fand Clifford Stoll in einem kalifornischen Forschungslabor einen Abrechnungsfehler von 75 Cent. Er verfolgte die Spur monatelang bis zu einem Hacker in Hannover, der Daten an den KGB verkaufte.", "p": ["Der Fall ist eines der ersten gut dokumentierten Beispiele für digitale Spionage.", "Stoll legte gefälschte Dateien als Köder aus, eine frühe Form des Honeypots.", "Sein Buch von 1989 zeigt, wie wichtig Logdateien und genaues Hinsehen sind."], "s": "Sprechaufgabe: Erkläre auf Englisch, warum Administratoren Logdateien prüfen sollten."}, "en": {"d": "In 1986 Clifford Stoll found an accounting error of 75 cents at a research laboratory in California. He followed the trail for months to a hacker in Hanover, Germany, who was selling data to the KGB.", "p": ["The case is one of the first well-documented examples of digital espionage.", "Stoll created fake files as bait, an early kind of honeypot.", "His book from 1989 shows how important log files and careful checking are."], "s": "Speaking task: explain in English why administrators should check log files."}}, {"t": "Chaos Computer Club", "k": "e", "y": "1984", "de": {"d": "Der Chaos Computer Club (CCC) wurde 1981 in Berlin gegründet. 1984 zeigten Mitglieder eine Sicherheitslücke im Bildschirmtext-System (BTX) der Bundespost und buchten rund 135.000 DM von einer Hamburger Sparkasse ab. Das Geld gaben sie zurück.", "p": ["Der BTX-Hack machte IT-Sicherheit in Deutschland zum öffentlichen Thema.", "Der CCC ist heute die größte Hackervereinigung Europas und berät auch Politik und Gerichte.", "Der jährliche Chaos Communication Congress ist ein wichtiger Treffpunkt der Szene."], "s": "Sprechaufgabe: Diskutiere auf Englisch: Sollten Hacker Sicherheitslücken öffentlich machen?"}, "en": {"d": "The Chaos Computer Club (CCC) was founded in Berlin in 1981. In 1984 members showed a security hole in BTX, the German post office's online service, and moved about 135,000 Deutschmarks from a Hamburg savings bank. They gave the money back.", "p": ["The BTX hack made IT security a public topic in Germany.", "Today the CCC is the largest association of hackers in Europe and also advises politicians and courts.", "The yearly Chaos Communication Congress is an important meeting place for the community."], "s": "Speaking task: discuss in English: should hackers make security holes public?"}}, {"t": "ENIAC", "k": "e", "y": "1946", "de": {"d": "Im Februar 1946 wurde in Philadelphia der ENIAC öffentlich vorgestellt, einer der ersten elektronischen Universalrechner. Er arbeitete mit rund 18.000 Elektronenröhren und füllte einen ganzen Raum.", "p": ["Der ENIAC rechnete viel schneller als alle Relaisrechner vor ihm.", "Programmiert wurde er mit Kabeln und Schaltern. Diese Arbeit erledigte ein Team von sechs Frauen.", "Die Erfahrungen führten zum Konzept des gespeicherten Programms."], "s": "Sprechaufgabe: Vergleiche auf Englisch den ENIAC mit deinem Smartphone (Größe, Geschwindigkeit, Bedienung)."}, "en": {"d": "In February 1946 ENIAC was presented to the public in Philadelphia. It was one of the first electronic general-purpose computers. It used about 18,000 vacuum tubes and filled a whole room.", "p": ["ENIAC calculated much faster than all the relay computers before it.", "It was programmed with cables and switches. A team of six women did this work.", "The experience led to the idea of the stored program."], "s": "Speaking task: compare ENIAC with your smartphone in English (size, speed, how you use it)."}}, {"t": "Internet", "k": "e", "y": "1969", "de": {"d": "Am 29. Oktober 1969 wurde die erste Nachricht über das ARPANET gesendet, den Vorläufer des Internets. Geplant war das Wort „LOGIN“, doch nach „LO“ stürzte das System ab.", "p": ["Das ARPANET nutzte Paketvermittlung: Daten werden in kleinen Paketen verschickt.", "Am 1. Januar 1983 stellte das Netz auf TCP/IP um, die Protokolle von Vinton Cerf und Robert Kahn.", "TCP/IP ist bis heute die Grundlage jedes Netzwerks, das du konfigurierst."], "s": "Sprechaufgabe: Erkläre auf Englisch in einfachen Worten, was ein Datenpaket ist."}, "en": {"d": "On 29 October 1969 the first message was sent over the ARPANET, the forerunner of the internet. The plan was to send the word “LOGIN”, but the system crashed after “LO”.", "p": ["The ARPANET used packet switching: data is sent in small packets.", "On 1 January 1983 the network changed to TCP/IP, the protocols by Vinton Cerf and Robert Kahn.", "TCP/IP is still the basis of every network you configure."], "s": "Speaking task: explain in simple English what a data packet is."}}, {"t": "Tetris", "k": "e", "y": "1984", "de": {"d": "1984 programmierte Alexey Pajitnov in Moskau auf einem Electronika 60 das Spiel Tetris. 1989 erschien es zusammen mit dem Nintendo Game Boy und wurde weltweit bekannt.", "p": ["Tetris ist eines der meistverkauften Videospiele aller Zeiten.", "Der Streit um die Lizenzen zwischen Ost und West ist ein bekanntes Beispiel für Software-Rechte.", "Das Spiel zeigt, dass eine einfache Idee wichtiger sein kann als starke Hardware."], "s": "Sprechaufgabe: Beschreibe auf Englisch die Regeln von Tetris, als würdest du sie einem Kunden erklären."}, "en": {"d": "In 1984 Alexey Pajitnov programmed the game Tetris in Moscow on an Electronika 60. In 1989 it was sold together with the Nintendo Game Boy and became famous around the world.", "p": ["Tetris is one of the best-selling video games of all time.", "The fight over the licenses between East and West is a well-known example of software rights.", "The game shows that a simple idea can be more important than powerful hardware."], "s": "Speaking task: describe the rules of Tetris in English, as if you were explaining them to a customer."}}, {"t": "MITS Altair 8800", "k": "e", "y": "1975", "de": {"d": "Im Januar 1975 erschien der Altair 8800 auf der Titelseite der Zeitschrift Popular Electronics. Der Bausatz mit Intel-8080-Prozessor war einer der ersten Computer, die sich Privatleute leisten konnten.", "p": ["Der Altair hatte weder Tastatur noch Bildschirm, nur Schalter und Leuchtdioden.", "Bill Gates und Paul Allen schrieben für ihn einen BASIC-Interpreter und gründeten dafür Microsoft.", "Viele sehen ihn als Startpunkt der Mikrocomputer-Revolution."], "s": "Sprechaufgabe: Beschreibe auf Englisch, welche Ein- und Ausgabegeräte ein moderner PC hat."}, "en": {"d": "In January 1975 the Altair 8800 appeared on the cover of the magazine Popular Electronics. The kit with an Intel 8080 processor was one of the first computers that private people could afford.", "p": ["The Altair had no keyboard and no screen, only switches and LEDs.", "Bill Gates and Paul Allen wrote a BASIC interpreter for it and founded Microsoft to sell it.", "Many people see it as the start of the microcomputer revolution."], "s": "Speaking task: describe in English which input and output devices a modern PC has."}}, {"t": "Enigma Machine", "k": "t", "y": "1918", "de": {"d": "Die Enigma war eine elektromechanische Verschlüsselungsmaschine mit drehbaren Walzen. Deutschland nutzte sie im Zweiten Weltkrieg für geheime Funksprüche.", "p": ["Polnische Mathematiker um Marian Rejewski brachen die Verschlüsselung schon 1932. Später entschlüsselte Bletchley Park Nachrichten in großer Zahl.", "Die Schwächen lagen oft bei der Bedienung, zum Beispiel bei wiederholten oder vorhersehbaren Texten.", "Die Lehre gilt bis heute: Ein Verfahren ist nur so sicher wie seine Anwendung."], "s": "Sprechaufgabe: Erkläre auf Englisch, was Verschlüsselung ist und wo du sie täglich nutzt."}, "en": {"d": "The Enigma was an electromechanical cipher machine with rotating wheels (rotors). Germany used it in the Second World War for secret radio messages.", "p": ["Polish mathematicians led by Marian Rejewski broke the cipher as early as 1932. Later, Bletchley Park decrypted messages in large numbers.", "The weak points were often in how people used it, for example repeated or predictable texts.", "The lesson is still true today: a system is only as secure as the way people use it."], "s": "Speaking task: explain in English what encryption is and where you use it every day."}}, {"t": "Punch Cards", "k": "t", "y": "1890", "de": {"d": "Lochkarten speichern Daten als Löcher in Karton. Herman Hollerith nutzte sie 1890 für die Volkszählung in den USA. Später waren sie jahrzehntelang das wichtigste Speicher- und Eingabemedium.", "p": ["Holleriths Firma wurde später ein Teil von IBM.", "Die Idee stammt vom Jacquard-Webstuhl, der Muster mit Lochkarten steuerte.", "Die Karte mit 80 Spalten wirkt bis heute nach, zum Beispiel in der klassischen Zeilenlänge von 80 Zeichen."], "s": "Sprechaufgabe: Nenne auf Englisch drei Speichermedien und vergleiche ihre Kapazität."}, "en": {"d": "Punch cards store data as holes in cardboard. Herman Hollerith used them for the US census in 1890. Later they were the most important storage and input medium for decades.", "p": ["Hollerith's company later became part of IBM.", "The idea comes from the Jacquard loom, which used punched cards to control patterns.", "The 80-column card still has an effect today, for example in the classic line length of 80 characters."], "s": "Speaking task: name three storage media in English and compare their capacity."}}, {"t": "IBM PC", "k": "t", "y": "1981", "de": {"d": "Im August 1981 stellte IBM den Personal Computer (Modell 5150) vor. Er nutzte einen Intel-8088-Prozessor und das Betriebssystem PC DOS von Microsoft.", "p": ["IBM verwendete Standardbauteile und veröffentlichte die technischen Daten. Andere Hersteller konnten deshalb kompatible PCs bauen.", "So entstand der Standard „IBM-kompatibel“, auf dem heutige PCs beruhen.", "Microsoft wurde durch DOS zu einem der wichtigsten Softwareunternehmen."], "s": "Sprechaufgabe: Erkläre auf Englisch, welche Vorteile offene Standards für Kunden haben."}, "en": {"d": "In August 1981 IBM presented the Personal Computer (model 5150). It used an Intel 8088 processor and the operating system PC DOS from Microsoft.", "p": ["IBM used standard parts and published the technical details. So other companies could build compatible PCs.", "This created the “IBM compatible” standard that today's PCs are based on.", "DOS made Microsoft one of the most important software companies."], "s": "Speaking task: explain in English what advantages open standards have for customers."}}, {"t": "Commodore 64", "k": "t", "y": "1982", "de": {"d": "Der Commodore 64 kam 1982 auf den Markt. Der Heimcomputer hatte 64 Kilobyte Arbeitsspeicher, Farbgrafik und den Soundchip SID.", "p": ["Er gilt als das meistverkaufte Computermodell aller Zeiten.", "Viele spätere IT-Fachleute lernten auf ihm das Programmieren in BASIC.", "Er war günstig und wurde auch in Kaufhäusern verkauft. So kam der Computer in viele Wohnzimmer."], "s": "Sprechaufgabe: Erzähle auf Englisch von deinem ersten Computer oder deiner ersten Spielkonsole."}, "en": {"d": "The Commodore 64 came onto the market in 1982. The home computer had 64 kilobytes of RAM, color graphics and the SID sound chip.", "p": ["It is known as the best-selling computer model of all time.", "Many later IT professionals learned to program in BASIC on it.", "It was cheap and was also sold in department stores. This brought the computer into many living rooms."], "s": "Speaking task: talk in English about your first computer or your first game console."}}, {"t": "Xerox Alto", "k": "t", "y": "1973", "de": {"d": "Der Xerox Alto wurde 1973 im Forschungszentrum Xerox PARC gebaut. Er hatte eine grafische Benutzeroberfläche mit Fenstern, eine Maus und einen Ethernet-Anschluss.", "p": ["Der Alto zeigte zum ersten Mal, wie ein moderner Arbeitsplatzrechner aussieht.", "Steve Jobs sah die Technik 1979 bei Xerox. Sie beeinflusste Apple Lisa und Macintosh.", "Xerox verkaufte den Alto nie als normales Produkt: Eine gute Erfindung ist noch kein Markterfolg."], "s": "Sprechaufgabe: Erkläre auf Englisch den Unterschied zwischen einer grafischen Oberfläche und der Kommandozeile."}, "en": {"d": "The Xerox Alto was built in 1973 at the research center Xerox PARC. It had a graphical user interface with windows, a mouse and an Ethernet connection.", "p": ["The Alto showed for the first time what a modern desktop computer looks like.", "Steve Jobs saw the technology at Xerox in 1979. It influenced the Apple Lisa and the Macintosh.", "Xerox never sold the Alto as a normal product: a good invention is not yet a success on the market."], "s": "Speaking task: explain the difference between a graphical user interface and the command line in English."}}, {"t": "SQL", "k": "t", "y": "1974", "de": {"d": "SQL entstand Anfang der 1970er-Jahre bei IBM, zuerst unter dem Namen SEQUEL. Entwickelt wurde die Sprache von Donald Chamberlin und Raymond Boyce auf der Grundlage des relationalen Modells von Edgar Codd.", "p": ["Seit 1986 ist SQL ein offizieller Standard.", "Du beschreibst, welche Daten du willst, nicht wie der Computer sie suchen soll.", "Auch nach rund 50 Jahren gehört SQL zu den meistgenutzten Sprachen der IT."], "s": "Sprechaufgabe: Lies eine einfache SELECT-Abfrage laut vor und erkläre sie auf Englisch."}, "en": {"d": "SQL was created at IBM in the early 1970s, first under the name SEQUEL. Donald Chamberlin and Raymond Boyce developed the language on the basis of Edgar Codd's relational model.", "p": ["SQL has been an official standard since 1986.", "You describe which data you want, not how the computer should find it.", "After about 50 years, SQL is still one of the most widely used languages in IT."], "s": "Speaking task: read a simple SELECT query out loud and explain it in English."}}, {"t": "Apollo Guidance Computer", "k": "t", "y": "1969", "de": {"d": "Der Apollo Guidance Computer steuerte die Raumschiffe der Apollo-Missionen. 1969 half er bei der ersten Mondlandung. Sein Arbeitsspeicher war nur etwa 4 Kilobyte groß.", "p": ["Er war einer der ersten Computer mit integrierten Schaltkreisen.", "Die Astronauten bedienten ihn über eine Tastatur mit Zahlencodes (DSKY).", "Er zeigt, was sorgfältig geplante Software mit sehr wenig Hardware leisten kann."], "s": "Sprechaufgabe: Erkläre auf Englisch den Unterschied zwischen RAM und Festspeicher (ROM)."}, "en": {"d": "The Apollo Guidance Computer controlled the spacecraft of the Apollo missions. In 1969 it helped with the first Moon landing. It had only about 4 kilobytes of RAM.", "p": ["It was one of the first computers with integrated circuits.", "The astronauts used it through a keypad with number codes (DSKY).", "It shows what carefully planned software can do with very little hardware."], "s": "Speaking task: explain the difference between RAM and read-only memory (ROM) in English."}}, {"t": "COBOL", "k": "t", "y": "1959", "de": {"d": "COBOL wurde 1959 von einem Komitee aus Unternehmen und US-Behörden entworfen. Die Sprache ist für kaufmännische Anwendungen gedacht und liest sich fast wie englische Sätze.", "p": ["Viele Banken, Versicherungen und Behörden nutzen bis heute COBOL-Programme.", "Fachleute für COBOL sind gesucht, weil viele erfahrene Entwickler in Rente gehen.", "COBOL ist ein gutes Beispiel für Altsysteme (Legacy-Systeme), die man warten und ablösen muss."], "s": "Sprechaufgabe: Diskutiere auf Englisch: Sollte eine Firma ein altes System behalten oder ersetzen?"}, "en": {"d": "COBOL was designed in 1959 by a committee of companies and US government agencies. The language is made for business applications and reads almost like English sentences.", "p": ["Many banks, insurance companies and public authorities still use COBOL programs today.", "COBOL specialists are in demand because many experienced developers are retiring.", "COBOL is a good example of legacy systems that have to be maintained and replaced."], "s": "Speaking task: discuss in English: should a company keep an old system or replace it?"}}];
    var CHF_TX={de:{k:"Computergeschichte im Fokus",p:"Person",e:"Ereignis",t:"Technische Entwicklung",w:"Warum das heute noch wichtig ist",m:"Lektions-Prompt öffnen",v:"Videos suchen",o:"In der Liste zeigen"},en:{k:"Computer history in focus",p:"Person",e:"Event",t:"Technological development",w:"Why this still matters today",m:"Open the mini-lesson prompt",v:"Search for videos",o:"Show in the list"}};
    var chPool=CHFEATS.map(function(f){var m=null;T.forEach(function(t){if(t.t===f.t)m=t;});return m?[f,m]:null;}).filter(Boolean);
    var chDK=GWDice.deck(chPool.length),chPick=chPool.length?chPool[chDK.cur()]:null,chLang="de";
    function chFeatView(){var f=chPick[0],t=chPick[1],x=CHF_TX[chLang]||CHF_TX.de,c=f[chLang]||f.de;
      return '<section class="ftip" aria-label="'+esc(x.k)+'"><div class="fhd"><div class="fk">⭐ '+esc(x.k)+'</div>'+GWDice.btn()+'<div class="seg" role="group" aria-label="Sprache der Erklärung"><button type="button" data-fl="de" aria-pressed="'+(chLang==="de")+'">Deutsch</button><button type="button" data-fl="en" aria-pressed="'+(chLang==="en")+'">English</button></div></div><p class="ft"><span lang="en">'+esc(f.t)+'</span> <span class="badge">'+esc(x[f.k])+' · '+esc(f.y)+'</span></p><p class="fd">'+esc(c.d)+'</p><h3>'+esc(x.w)+'</h3><ul>'+c.p.map(function(v){return '<li>'+esc(v)+'</li>';}).join("")+'</ul><p class="fgo">'+esc(c.s)+'</p><div class="fact"><a class="gw" href="'+esc(docUrl(t.d))+'" target="_blank" rel="noopener">'+esc(x.m)+' ↗</a><a class="gw" href="'+esc(yt(t))+'" target="_blank" rel="noopener">'+esc(x.v)+' ↗</a><a class="gw" href="'+esc(site(t)+'&iax=images&ia=images')+'" target="_blank" rel="noopener" title="DuckDuckGo">Bilder ↗</a>'+(t.w?'<a class="gw" href="'+esc(wiki(t))+'" target="_blank" rel="noopener" title="Wikipedia">Website ↗</a>':'')+'<button type="button" class="gw" data-show="1">'+esc(x.o)+' ↓</button></div></section>';}
    root.innerHTML='<h2 class="sec" id="chAll" style="scroll-margin-top:84px">Alle Themen</h2><p class="hint" style="margin:0 0 12px">Klicke auf ein Thema, um alle Optionen zu sehen: Prompt, Bilder, Wikipedia-Artikel, Websuche, Videos und Quizfragen.</p>'+searchBox("chQ","Thema suchen, z. B. Turing, Apple II, COBOL, Zork …")+
    '<div class="filters"><label class="hint" style="margin:0">Kategorie <select id="chCat" style="margin-left:6px;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:7px 10px;font-size:14px"><option value="*">Alle Kategorien</option>'+cats.map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>';}).join("")+'</select></label><span class="hint" id="chCnt" role="status" style="margin:0"></span></div><div class="bar" style="margin:12px 0 16px" aria-hidden="true"><i id="chBar"></i></div><div class="list" id="chList"></div>';
    function draw(){var L=[];T.forEach(function(t,i){if(st.c!=="*"&&t.c!==st.c)return;if(st.q&&norm(t.t+" "+t.c).indexOf(st.q)<0)return;if(st.hide&&done.has(t.d))return;L.push([t,i]);});
      var dn=T.filter(function(t){return done.has(t.d);}).length;
      $("chCnt").textContent=L.length+" Themen · "+dn+" / "+T.length+" erledigt";$("chBar").style.width=Math.round(dn/T.length*100)+"%";
      $("chList").innerHTML=L.map(function(p){var t=p[0],d=done.has(t.d);
        return '<div class="row rrow'+(d?' done':'')+'"><a class="vid" href="'+esc(yt(t))+'" target="_blank" rel="noopener" title="Englischsprachige Videos bei YouTube suchen" aria-label="YouTube-Videos suchen: '+esc(t.t)+'">'+window.ITGW_YT+'</a><input type="checkbox" data-tk="ch-'+esc(t.d)+'" data-tkt="Geschichtsthema durchgearbeitet" title="Abhaken: einmal 5 Punkte" data-id="'+esc(t.d)+'"'+(d?' checked':'')+' aria-label="Erledigt: '+esc(t.t)+'"><span class="num">'+(p[1]+1)+'</span>'+
        '<span class="ttl" lang="en"><button type="button" class="chT" data-open="'+p[1]+'" aria-expanded="'+(st.o===p[1])+'" title="Alle Optionen zu diesem Thema anzeigen">'+esc(t.t)+'<i aria-hidden="true">▾</i></button> <span class="badge tag">'+esc(t.c)+'</span></span><span class="acts"><a class="btn" href="'+esc(site(t)+'&iax=images&ia=images')+'" target="_blank" rel="noopener" title="Bilder zum Thema suchen (DuckDuckGo)">Bilder</a><a class="btn key" href="'+esc(docUrl(t.d))+'" target="_blank" rel="noopener" title="KI-Prompt als Google-Dokument öffnen">Prompt ↗</a><a class="btn" href="'+esc(site(t))+'" target="_blank" rel="noopener" title="Im Web zum Thema suchen (DuckDuckGo)">Suche</a>'+(t.w?'<a class="btn" href="'+esc(wiki(t))+'" target="_blank" rel="noopener" title="Wikipedia-Artikel zum Thema öffnen (Englisch)">Website</a>':'')+'</span></div>'+(st.o===p[1]?detail(t):'');}).join("")||'<p class="empty">Keine Treffer.</p>';}
    $("chList").addEventListener("click",function(ev){var b=ev.target.closest("button");if(!b)return;var d=b.dataset,f=null;
      if(d.open!==undefined){var i=+d.open;openTopic(st.o===i?-1:i);f='.chT[data-open="'+i+'"]';}
      else if(d.ans!==undefined){qz.a=+d.ans;draw();f='#chD [data-next],#chD [data-quiz]';}
      else if(d.next){qzSet(T[st.o],qz.i+1);draw();f='#chD .chO';}
      else if(d.quiz){var hq=$("xHQuiz");if(hq)hq.scrollIntoView();return;}
      if(f){var n=$("chList").querySelector(f);if(n)n.focus();}});
    $("chQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());draw();});
    $("chCat").addEventListener("change",function(e){st.c=e.target.value;draw();});
    $("chList").addEventListener("change",function(e){var k=e.target.getAttribute("data-id");if(!k)return;if(e.target.checked)done.add(k);else done.delete(k);sset(KEY,Array.from(done));draw();});
    if(chPick){var cf=$("chFeat");cf.innerHTML=chFeatView();cf.onclick=(function(e){var b=e.target.closest("button");if(!b)return;
      if(b.dataset.dice){chPick=chPool[chDK.next()];cf.innerHTML=chFeatView();var db=cf.querySelector(".fdice");if(db)db.focus();}
      else if(b.dataset.fl){chLang=b.dataset.fl;cf.innerHTML=chFeatView();var nb=cf.querySelector('button[data-fl="'+chLang+'"]');if(nb)nb.focus();}
      else if(b.dataset.show){var q=$("chQ");q.value=chPick[1].t;st.q=norm(chPick[1].t);st.c="*";$("chCat").value="*";openTopic(T.indexOf(chPick[1]));$("chAll").scrollIntoView();}});}
    draw();
  }).catch(function(){root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden. Bitte Seite neu laden.</p>';});
};

/* ---------- Redemittel ---------- */
INIT.phrasen=function(){
  var root=$("xPhr");
  if(!document.getElementById("pbCss")){var cs=document.createElement("style");cs.id="pbCss";cs.textContent=
    ".pb-pick{margin:16px 0 0;padding:16px 18px 18px;background:var(--surface);border:1px solid var(--accent);border-radius:16px}.pb-ph{margin:0 0 10px;font:600 20px var(--display);color:var(--text)}.pb-pick .seg{flex-wrap:wrap}.pb-pick .seg button{min-height:42px}"+
    ".pb-pick [hidden]{display:none!important}.pb-sel{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px;margin:16px 0 0}.pb-sel label{display:flex;flex-direction:column;gap:5px;flex:1 1 260px;min-width:0;font-size:14px;color:var(--muted)}.pb-sel select{width:100%;min-width:0;min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:500 16px var(--body)}.pb-sel select:disabled{opacity:.55}.pb-sel .btn{min-height:44px;cursor:pointer}"+
    ".pb-areas{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:12px}.pb-areas button{display:flex;flex-direction:column;gap:4px;width:100%;height:100%;padding:14px 16px;text-align:left;border-radius:14px;border:1px solid var(--line);background:var(--surface);color:var(--text);font:400 15px/1.4 var(--body);cursor:pointer}.pb-areas button:hover{border-color:var(--accent)}.pb-areas b{font:600 18px var(--display)}.pb-areas small{margin-top:auto;font-size:13px;color:var(--muted)}"+
    ".pb-t{border-top:1px solid var(--line)}.pb-t summary{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 14px;padding:13px 0;cursor:pointer;font-weight:600;font-size:16.5px;color:var(--text)}.pb-t summary:hover{color:var(--accent)}.pb-t summary small{font-weight:400;font-size:13.5px;color:var(--muted)}.pb-t>div{padding:0 0 18px}"+
    ".pb-chips{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 4px}"+
    ".pb-chip{min-height:40px;padding:7px 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--text);font:500 14px var(--body);cursor:pointer}"+
    ".pb-chip:hover{border-color:var(--accent)}.pb-chip[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}"+
    ".pb-card{scroll-margin-top:84px;margin:22px 0 0;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:20px 22px}"+
    ".pb-card h2{margin:0;font:600 22px var(--display);color:var(--text)}.pb-card h2 span{font:500 14px var(--mono);color:var(--accent);margin-left:10px;letter-spacing:.04em}"+
    ".pb-card>p{margin:6px 0 0;color:var(--muted);line-height:1.5}"+
    ".pb-card h3{margin:20px 0 6px;font:600 12px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}"+
    ".pb-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 14px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}"+
    ".pb-en{font-weight:600;font-size:17px;line-height:1.4;color:var(--text);overflow-wrap:anywhere}"+
    ".pb-de{display:block;font-weight:400;font-size:15px;color:var(--muted);margin-top:2px}"+
    ".pb-de button{background:none;border:0;padding:0;color:var(--accent);font:500 14px var(--body);cursor:pointer;text-decoration:underline}"+
    ".pb-act{display:flex;gap:6px}.pb-act .btn{min-height:40px;min-width:44px}"+
    ".pb-top{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-top:14px}"+
    ".pb-foot{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.pb-foot .btn{white-space:normal;max-width:100%;text-align:center;min-height:40px}"+
    ".pb-row mark{background:color-mix(in srgb,var(--accent) 30%,transparent);color:inherit;border-radius:3px;padding:0 1px}"+
    "@media (max-width:560px){.pb-card{padding:16px 14px}.pb-row{grid-template-columns:1fr}.pb-act{justify-content:flex-start}}";
    document.head.appendChild(cs);}
  /* Zwei Quellen (2.1.2027, Kips Wunsch: Phrasen zu jedem Lernfeld und jedem anderen Gateway-Thema zum Stöbern und fürs Quiz):
     phrases.json = Sätze nach Situation; phrasen/*.json = Sätze und Wendungen je Lernfeld, Modul, Recherche-Thema und Minikurs (gebaut von tools/build_phrasen.py).
     Adressen zum Teilen: #phrasen?LF3 · #phrasen?LF3-core-5 · #phrasen?r-machine-learning · #phrasen?u-docker-containerization */
  Promise.all([J("phrases.json"),J("phrasen/index.json").catch(function(){return null;})]).then(function(D){
    var T=D[0],IX=D[1]?D[1].a:[],KEY="pbSet1",set=sget(KEY,{de:1}),st={q:"",t:"*",de:set.de!==0,open:{},m:"s",a:null,k:""},F={},R=[],seq=0;
    var canSay=("speechSynthesis" in window)&&typeof window.SpeechSynthesisUtterance==="function";
    var MODE=[["s","Situationen im Beruf"],["l","Lernfelder & Module"],["r","Recherche-Themen"],["u","Minikurse"]].filter(function(m){return m[0]==="s"||IX.length;});
    var total=0;T.forEach(function(t){t.g.forEach(function(g){total+=g.p.length;});});
    function num(n){return String(n).replace(/\B(?=(\d{3})+$)/g,".");}
    root.innerHTML='<section class="pb-pick" aria-label="Thema wählen"><p class="pb-ph">Wozu suchst du Phrasen?</p>'+seg("pbMode",MODE,"s")+
      '<div class="pb-sel" id="pbSel" hidden><label>Bereich<select id="pbA"></select></label><label>Thema<select id="pbK"></select></label><button type="button" class="btn" id="pbRnd">Zufälliges Thema</button><button type="button" class="btn" id="pbLink">Link kopieren</button></div>'+
      '<div class="pb-chips" id="pbChips" role="group" aria-label="Situation wählen"></div><div id="pbQuiz"></div></section>'+
      searchBox("pbQ","Phrase suchen, z. B. call back, deadline, Termin, Entschuldigung …")+
      '<div class="pb-top">'+seg("pbDe",[["1","Mit Deutsch"],["0","Deutsch verdecken"]],st.de?"1":"0")+'<span class="hint" id="pbCnt" role="status" style="margin:0"></span></div><div id="pbList"></div>';

    /* ---------- Quiz mit Punkten (quizbox.js): deutsche Phrase -> welche englische? ----------
       Punkte: rmProg1 (Rangliste: "rm" = Redemittel). Kennung je Phrase ("rm|englische Phrase"): Jede Phrase zählt einmal, auch wenn sie bei mehreren Themen steht. */
    var SYN={};("set_up configure install establish arrange organize build create develop make generate write design draw produce prepare draft compose|fix repair solve resolve troubleshoot correct rectify remedy|check verify test review inspect validate audit examine investigate analyze analyse evaluate assess study measure monitor track observe control calculate determine estimate|improve optimize enhance increase boost refine strengthen raise maximize|reduce decrease lower minimize cut limit|use utilize apply deploy implement introduce employ run execute perform conduct carry_out do complete handle process operate launch start begin boot initiate|explain describe discuss present define clarify outline illustrate talk mention name state list|show display view visualize indicate see read|delete remove erase wipe drop uninstall|protect secure safeguard ensure guarantee defend harden maintain keep|get obtain receive acquire gain gather collect retrieve fetch extract access|change modify adapt adjust update edit alter customize upgrade|choose select pick decide opt|manage administer coordinate oversee supervise lead|need require demand request ask|send transmit transfer forward submit deliver ship pass|store save archive back_up preserve|buy purchase procure order|stop end terminate shut close cancel disable deactivate|identify detect recognize find locate discover spot notice distinguish|expose reveal disclose divulge leak share publish|prevent avoid block stop restrict prohibit|assign allocate give grant provide offer supply allot|connect link join integrate combine merge attach|enter type input insert add|follow comply adhere observe meet fulfill satisfy respect enforce|document record log note write_down|support help assist|achieve reach attain accomplish").split("|").forEach(function(g,i){g.split(" ").forEach(function(w){w=w.split("_")[0];(SYN[w]=SYN[w]||[]).push(i);});});
    var WEG={the:1,a:1,an:1,to:1,of:1,"in":1,on:1,"for":1,with:1,and:1,or:1,by:1,from:1,at:1,is:1,are:1,it:1,i:1,we:1,you:1,my:1,our:1,your:1};
    function bag(s){return norm(s).replace(/[^a-z0-9äöüß\- ]/g," ").split(/\s+/).filter(function(w){return w&&!WEG[w];}).map(function(w){return w.length>4?w.replace(/(es|s)$/,""):w;});}
    function twin(a,b){ /* so ähnlich, dass beide richtig sein könnten: gleiches oder sinnverwandtes Verb und ein gemeinsames Wort */
      if(norm(a[0])===norm(b[0])||norm(a[1])===norm(b[1]))return true;
      var va=norm(a[0]).split(" ")[0],vb=norm(b[0]).split(" ")[0],x=bag(a[0]),y=bag(b[0]),g=bag(a[1]),h=bag(b[1]),n=0,m=0;
      x.forEach(function(w){if(y.indexOf(w)>=0)n++;});g.forEach(function(w){if(h.indexOf(w)>=0)m++;});
      if(!n&&!m)return false;
      if(va===vb||(SYN[va]||[]).some(function(i){return (SYN[vb]||[]).indexOf(i)>=0;}))return true;
      return n>=Math.min(x.length,y.length)||m>=Math.min(g.length,h.length);}
    function ask(p,near,far,tag,e){var d=[],hit=function(x){if(d.length<3&&!twin(p,x)&&!d.some(function(y){return twin(x,y);}))d.push(x);};
      shuffle(near).forEach(hit);if(d.length<3)shuffle(far).forEach(hit);if(d.length<3)shuffle(far).forEach(function(x){if(d.length<3&&d.indexOf(x)<0&&!twin(p,x))d.push(x);});if(d.length<3)return null;
      return {h:1,k:"rm|"+p[0],tag:tag,q:'<span lang="de">Wie sagst du das auf Englisch?<br><b>'+esc(p[1])+'</b></span>',o:[esc(p[0])].concat(d.map(function(x){return esc(x[0]);})),a:0,de:true,e:esc(e)};}
    function once(L){var s={};return L.filter(function(q){if(!q||s[q.k])return false;s[q.k]=1;return true;});}
    function light(L){return once(L.map(function(p){return {k:"rm|"+p[0]};}));}
    function qzS(ti){var L=[];T.forEach(function(t,i){if(ti!=null&&ti!==i)return;var own=[];t.g.forEach(function(g){own=own.concat(g.p);});
      t.g.forEach(function(g){g.p.forEach(function(p){L.push(ask(p,own.filter(function(x){return g.p.indexOf(x)<0;}),own,t.e,t.t+" · "+g.h));});});});return once(L);}
    function done(){if(qzBar)qzBar();paint();}
    function ofS(ti,cnt){var t=ti==null?null:T[ti],L=[];if(cnt)T.forEach(function(x,i){if(ti==null||ti===i)x.g.forEach(function(g){L=L.concat(g.p);});});
      return {title:t?t.t:"Redemittel: alle Situationen gemischt",kick:"Redemittel"+(t?" · "+t.e:""),list:cnt?light(L):qzS(ti),id:"rm-"+(t?t.id:"alle"),pk:"rmProg1",done:done};}
    /* Thema (k), nur die Sätze (k="*s") oder der ganze Bereich (k="") */
    function ofA(a,k,cnt){var f=F[a[0]],L=[],all=f.s;if(!f)return null;
      var ks=k==="*s"?[]:k?[k]:a[4].map(function(x){return x[0];}).filter(function(x){return f.t[x];});
      if(cnt){if(!k||k==="*s")L=L.concat(f.s);ks.forEach(function(x){L=L.concat(f.t[x]||[]);});L=light(L);}
      else {if(!k||k==="*s")f.s.forEach(function(p){L.push(ask(p,f.s,f.s,a[2]==="l"?a[0]:a[1],a[1]+" · Sätze zum Sprechen"));});
        if(k&&k!=="*s"){var o=ks.map(function(x){return x;});a[4].forEach(function(x){if(x[0]!==k&&o.length<5)o.push(x[0]);});all=[];o.slice(1).forEach(function(x){all=all.concat(f.t[x]||[]);});}
        ks.forEach(function(x){var P=f.t[x]||[];P.forEach(function(p){L.push(ask(p,P,k?all:P,a[2]==="l"?a[0]:a[1],titleOf(a,x)));});});L=once(L);}
      return {title:k==="*s"?a[1]+": Sätze zum Sprechen":k?titleOf(a,k):a[1]+": alle Phrasen gemischt",kick:"Redemittel · "+(a[2]==="l"?a[0]:a[1]),en:!!k&&k!=="*s",list:L,id:"rm-"+code(a,k).toLowerCase(),pk:"rmProg1",done:done};}
    function cur(cnt){if(st.m==="s"){var i=-1;T.forEach(function(t,k){if(t.id===st.t)i=k;});return ofS(i<0?null:i,cnt);}var a=area();return a&&F[a[0]]?ofA(a,st.k,cnt):null;}
    var qzBar=null;
    function bar(){qzBar=null;$("pbQuiz").innerHTML="";if(window.GWBox&&cur(true))qzBar=window.GWBox.bar($("pbQuiz"),"Quiz mit Punkten starten",cur,"Phrasen");}

    /* ---------- Auswahl ---------- */
    function area(){return IX.filter(function(a){return a[0]===st.a;})[0]||null;}
    function titleOf(a,k){var t=a[4].filter(function(x){return x[0]===k;})[0];return t?t[1]:"";}
    function code(a,k){return k&&k!=="*s"?(a[2]==="l"?a[0]:a[2])+"-"+k:a[0];}
    function byCode(c){var r=null;IX.forEach(function(a){if(a[0]===c&&!r)r=[a,""];a[4].forEach(function(t){if(code(a,t[0])===c)r=[a,t[0]];});});return r;}
    function addr(){if(location.hash.slice(1).split("?")[0]!=="phrasen")return;var a=area(),h="#phrasen"+(st.m!=="s"&&a?"?"+code(a,st.k):"");if(h!==location.hash)try{history.replaceState(null,"",h);}catch(e){}}
    function opts(){var A=IX.filter(function(a){return a[2]===st.m;}),a=area(),s={l:"Lernfeld oder Modul wählen …",r:"Bereich wählen …",u:"Bereich wählen …"}[st.m];
      $("pbA").innerHTML='<option value="">'+s+'</option>'+A.map(function(x){return '<option value="'+esc(x[0])+'"'+(a===x?" selected":"")+'>'+esc((x[2]==="l"?x[0]+": ":"")+x[1])+'</option>';}).join("");
      $("pbK").disabled=!a;$("pbK").innerHTML=a?'<option value="">'+(st.m==="l"?"Ganzes Lernfeld / Modul":a[4].length?"Alle Themen":"Sätze zum Sprechen")+'</option>'+a[4].map(function(t){return '<option value="'+esc(t[0])+'"'+(t[0]===st.k?" selected":"")+'>'+esc(t[1])+'</option>';}).join(""):'<option value="">Zuerst einen Bereich wählen</option>';
      $("pbLink").hidden=!a;}
    function show(){var s=st.m==="s",a=area(),n=++seq;$("pbSel").hidden=s;$("pbChips").hidden=!s;
      $("pbMode").querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.v===st.m?"true":"false");});
      if(s)chips();else opts();addr();bar();
      if(s||!a||F[a[0]]){draw();return Promise.resolve();}
      $("pbList").innerHTML='<p class="empty" role="status">Die Phrasen werden geladen …</p>';$("pbCnt").textContent="";
      return J("phrasen/"+a[0]+".json").then(function(f){F[a[0]]=f;if(n===seq){bar();draw();}},function(){if(n===seq)$("pbList").innerHTML='<p class="empty">Die Phrasen konnten nicht geladen werden. Prüfe die Verbindung und wähle das Thema noch einmal.</p>';});}

    /* ---------- Liste ---------- */
    function hl(x){var e=esc(x);if(!st.q)return e;var i=norm(x).indexOf(st.q);if(i<0)return e;return esc(x.slice(0,i))+"<mark>"+esc(x.slice(i,i+st.q.length))+"</mark>"+esc(x.slice(i+st.q.length));}
    function fits(p){return !st.q||norm(p[0]+" = "+p[1]).indexOf(st.q)>=0;}
    function chips(){$("pbChips").innerHTML='<button type="button" class="pb-chip" data-t="*" aria-pressed="'+(st.t==="*")+'">Alle Situationen</button>'+T.map(function(t){return '<button type="button" class="pb-chip" data-t="'+esc(t.id)+'" aria-pressed="'+(st.t===t.id)+'">'+esc(t.t)+'</button>';}).join("");}
    function row(p){var id=R.push(p)-1,vis=st.de||st.open[p[0]];
      return '<div class="pb-row"><div class="pb-en"><span lang="en">'+hl(p[0])+'</span><span class="pb-de">'+(vis?hl(p[1]):'<button type="button" data-show="'+id+'">Deutsch zeigen</button>')+'</span></div><div class="pb-act">'+(canSay?'<button type="button" class="btn" data-say="'+id+'" title="Auf Englisch anhören" aria-label="Anhören: '+esc(p[0])+'">Anhören</button>':'')+'<button type="button" class="btn" data-cp="'+id+'" title="Englische Phrase kopieren" aria-label="Kopieren: '+esc(p[0])+'">Kopieren</button></div></div>';}
    function foot(z,more){return '<div class="pb-foot">'+(window.GWBox?'<button type="button" class="btn key" data-quiz="'+esc(z)+'">Quiz zu diesem Thema (mit Punkten)</button>':'')+'<button type="button" class="btn" data-all="'+esc(z)+'">Alle Phrasen dieses Themas kopieren (Englisch = Deutsch)</button>'+(more||"")+'</div>';}
    function state(L){return window.GWBox?window.GWBox.line(light(L),"Phrasen"):L.length+" Phrasen";}
    function paint(){ /* gelöst/offen in den Themenzeilen nach einem Quiz */ var a=area(),f=a&&F[a[0]];if(st.m==="s"||!f)return;$("pbList").querySelectorAll("[data-st]").forEach(function(x){x.textContent=state(f.t[x.dataset.st]||[]);});}
    function drawS(){var shown=0,h="";
      T.forEach(function(t,ti){if(st.t!=="*"&&st.t!==t.id)return;var body="",cnt=0;
        t.g.forEach(function(g){var P=g.p.filter(fits);cnt+=P.length;if(P.length)body+='<h3>'+esc(g.h)+'</h3>'+P.map(row).join("");});
        if(!cnt)return;shown+=cnt;
        h+='<section class="pb-card" id="pb-'+esc(t.id)+'"><h2>'+esc(t.t)+'<span lang="en">'+esc(t.e)+'</span></h2><p>'+esc(t.d)+'</p>'+body+foot("s:"+ti,(t.id==="email"?'<a class="btn" href="#email">Zum E-Mail-Trainer →</a>':'')+(t.id==="praesentieren"?'<a class="btn" href="#praesentieren">Zur Seite Präsentieren →</a>':''))+'</section>';});
      $("pbList").innerHTML=h||'<p class="empty">Keine Treffer. Versuche ein anderes Wort, wähle „Alle Situationen“ oder suche oben in einem Lernfeld.</p>';
      $("pbCnt").textContent=shown+" von "+total+" Phrasen · "+T.length+" Situationen";}
    function card(h,en,sub,P,z){return '<section class="pb-card"><h2'+(en?' lang="en"':'')+'>'+esc(h)+'</h2><p>'+esc(sub)+'</p>'+P.map(row).join("")+foot(z)+'</section>';}
    function drawA(){var a=area(),h="",shown=0,CAP=300;
      if(!a){ /* noch nichts gewählt: alle Bereiche zum Anklicken */
        $("pbCnt").textContent="";$("pbList").innerHTML='<ul class="pb-areas">'+IX.filter(function(x){return x[2]===st.m;}).map(function(x){return '<li><button type="button" data-area="'+esc(x[0])+'"><b>'+esc(x[2]==="l"?x[0]:x[1])+'</b>'+(x[2]==="l"?'<span>'+esc(x[1])+'</span>':'')+'<small>'+(x[4].length?x[4].length+(x[4].length===1?' Thema':' Themen'):x[3]+' Sätze')+'</small></button></li>';}).join("")+'</ul>';return;}
      var f=F[a[0]];if(!f)return;
      var U={},uniq=function(P){var n=0;P.forEach(function(p){var k=norm(p[0]);if(!U[k]){U[k]=1;n++;}});return n;},S=f.s.filter(fits),name=a[2]==="l"?a[0]+": "+a[1]:a[1],sc=S.length?card("Sätze zum Sprechen",0,"Fertige Sätze für Gespräche zu „"+name+"“.",S,"*s"):"";
      if(st.k){var P=(f.t[st.k]||[]).filter(fits);shown=uniq(P)+uniq(S);
        if(P.length)h+=card(titleOf(a,st.k),1,"Wendungen zu diesem Thema, "+name+".",P,st.k);h+=sc;}
      else {shown=uniq(S);h=sc;var rows="",left=CAP;
        a[4].forEach(function(t){var P=(f.t[t[0]]||[]).filter(fits);if(!P.length)return;shown+=uniq(P);
          if(st.q){if(left<=0)return;var Q=P.slice(0,left);left-=Q.length;rows+='<h3 lang="en">'+esc(t[1])+'</h3>'+Q.map(row).join("");}
          else rows+='<details class="pb-t" data-topic="'+esc(t[0])+'"><summary><span lang="en">'+esc(t[1])+'</span><small data-st="'+esc(t[0])+'">'+esc(state(P))+'</small></summary><div></div></details>';});
        if(rows)h+='<section class="pb-card"><h2>Wendungen nach Thema</h2><p>'+(st.q?"Treffer in allen Themen von „"+esc(name)+"“."+(left<=0?" Es werden die ersten "+CAP+" gezeigt.":""):"Öffne ein Thema und stöbere in den Wendungen.")+'</p>'+rows+'</section>';}
      $("pbList").innerHTML=h||'<p class="empty">Keine Treffer. Versuche ein anderes Wort oder wähle ein anderes Thema.</p>';
      $("pbCnt").textContent=st.q?num(shown)+" Treffer":num(shown)+" Phrasen";}
    function draw(){R=[];if(st.m==="s")drawS();else drawA();}
    $("pbList").addEventListener("toggle",function(e){var d=e.target,a=area();if(!d.open||!d.dataset||!d.dataset.topic||!a)return;var b=d.lastElementChild;if(!b.firstChild)b.innerHTML=F[a[0]].t[d.dataset.topic].map(row).join("")+foot(d.dataset.topic,'<button type="button" class="btn" data-only="'+esc(d.dataset.topic)+'">Nur dieses Thema zeigen</button>');},true);

    /* ---------- Bedienung ---------- */
    function pick(m,a,k){st.m=m;st.a=a;st.k=k||"";st.open={};clear();return show();}
    function clear(){if(st.q){st.q="";$("pbQ").value="";}}
    bindSeg("pbMode",function(v){pick(v,null,"");});
    $("pbA").addEventListener("change",function(e){pick(st.m,e.target.value||null,"");});
    $("pbK").addEventListener("change",function(e){pick(st.m,st.a,e.target.value);});
    $("pbRnd").addEventListener("click",function(){var L=[];IX.forEach(function(a){if(a[2]===st.m&&(!st.a||a[0]===st.a))a[4].forEach(function(t){if(t[0]!==st.k)L.push([a[0],t[0]]);});});if(!L.length)return;var x=L[Math.floor(Math.random()*L.length)];pick(st.m,x[0],x[1]);});
    $("pbLink").addEventListener("click",function(e){copy(location.href,e.currentTarget);});
    $("pbQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());if(st.m==="s"||st.a)draw();});
    $("pbChips").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;st.t=b.dataset.t;chips();draw();if(qzBar)qzBar();var nb=$("pbChips").querySelector('[data-t="'+st.t+'"]');if(nb)nb.focus();});
    bindSeg("pbDe",function(v){st.de=v==="1";st.open={};sset(KEY,{de:st.de?1:0});var o=[];$("pbList").querySelectorAll("details[open]").forEach(function(d){o.push(d.dataset.topic);});draw();$("pbList").querySelectorAll("details").forEach(function(d){if(o.indexOf(d.dataset.topic)>=0)d.open=true;});});
    function quiz(z){return z.indexOf("s:")===0?ofS(+z.slice(2)):ofA(area(),z);}
    function lines(z){if(z.indexOf("s:")===0){var L=[];T[+z.slice(2)].g.forEach(function(g){L=L.concat(g.p);});return L;}var f=F[st.a];return z==="*s"?f.s:f.t[z];}
    $("pbList").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var d=b.dataset;
      if(d.show){var p=R[+d.show];st.open[p[0]]=1;b.parentNode.textContent=p[1];}
      else if(d.cp){copy(R[+d.cp][0],b);}
      else if(d.area){pick(st.m,d.area,"").then(function(){$("pbK").focus();});}
      else if(d.only){pick(st.m,st.a,d.only).then(function(){$("pbMode").scrollIntoView({block:"center"});});}
      else if(d.quiz!==undefined&&window.GWBox){window.GWBox.open(quiz(d.quiz));}
      else if(d.all!==undefined){copy(lines(d.all).map(function(p){return p[0]+" = "+p[1];}).join("\n"),b);}
      else if(d.say&&canSay){try{window.speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(R[+d.say][0].replace(/\s*\.\.\.\s*$/,""));u.lang="en-US";u.rate=.92;window.speechSynthesis.speak(u);}catch(x){}}});
    function fromHash(){var h=location.hash.slice(1).split("?");if(h[0]!=="phrasen")return false;if(!h[1])return false;var c=h[1];try{c=decodeURIComponent(c);}catch(e){}var x=byCode(c);if(!x)return false;var a=area();if(a===x[0]&&st.k===x[1]&&st.m===a[2])return true;pick(x[0][2],x[0][0],x[1]);return true;}
    window.addEventListener("hashchange",fromHash);
    if(!fromHash())show();
  }).catch(function(){root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden. Bitte Seite neu laden.</p>';});
};

/* ---------- Wortwolken ---------- */
INIT.techclouds=function(){
  var root=$("xClouds");
  var G=[["LF1","The Company and Your Role in It",["stakeholder","organization chart","department","job role","mission statement","workflow","teamwork","customer","business process","responsibility","supplier","deadline","KPI","value chain","corporate culture","work order","meeting agenda","project team","feedback","onboarding","company policy","shift handover","vendor","service level","cost center","hierarchy","compliance","quality management"]],["LF2","Equipping Workplaces to Customer Requirements",["workstation","hardware","motherboard","RAM","monitor","peripherals","requirements specification","quotation","ergonomics","SSD","operating system","installation","CPU","graphics card","power supply","docking station","BIOS","UEFI","driver","firmware update","imaging","warranty","total cost of ownership","procurement","benchmark","cooling fan","USB-C","thin client","printer","asset tag"]],["LF3","Connecting Clients to Networks",["IP address","router","switch","subnet mask","DHCP","DNS","Ethernet","Wi-Fi","default gateway","structured cabling","network topology","ping","MAC address","OSI model","TCP/IP","patch panel","access point","VLAN","NAT","port","traceroute","fiber optic","twisted pair","bandwidth","latency","packet","firewall","network diagram","IPv6","PoE"]],["LF4","Assessing Protection Needs",["confidentiality","integrity","availability","risk assessment","threat","vulnerability","GDPR","encryption","password policy","backup","phishing","access control","malware","two-factor authentication","social engineering","ransomware","protection needs","data protection officer","BSI baseline","firewall","antivirus","security awareness","incident","least privilege","audit","patch","hash","VPN","zero-day","data breach"]],["LF5","Adapting Software to Manage Data",["database","SQL","table","query","primary key","foreign key","schema","data model","application","record","normalization","entity","interface","ER diagram","index","JOIN","transaction","stored procedure","CRUD","requirements analysis","use case","UML","prototype","data type","constraint","report","form validation","import","export","NoSQL","spreadsheet"]],["LF6","Handling Service Requests",["ticket","helpdesk","incident","priority","SLA","troubleshooting","escalation","remote support","root cause","knowledge base","workaround","resolution","first-level support","service desk","ITIL","request fulfillment","user account","password reset","status update","customer satisfaction","call script","ticketing system","response time","change request","known error","feedback loop","handover","service catalog","uptime","remote desktop"]],["LF7","Extending Cyber-Physical Systems",["sensor","actuator","IoT","microcontroller","Raspberry Pi","embedded system","automation","MQTT","smart factory","firmware","signal","Industry 4.0","cyber-physical system","Arduino","GPIO","PLC","edge computing","digital twin","telemetry","wireless protocol","Bluetooth","Zigbee","real-time","predictive maintenance","serial interface","I2C","RFID","gateway device","dashboard","power consumption"]],["LF8","Providing Data Across Systems",["API","JSON","REST","XML","integration","data format","synchronization","middleware","CSV","authentication","endpoint","ETL","webhook","SOAP","OAuth","data pipeline","batch processing","message queue","schema mapping","interface specification","HTTP request","status code","token","payload","parser","data migration","data cleansing","rate limiting","SFTP","Postman"]],["LF9","Providing Networks and Services",["VLAN","VPN","routing","server","load balancer","virtualization","cloud","DNS server","monitoring","redundancy","bandwidth","wireless","hypervisor","high availability","reverse proxy","web server","mail server","RAID","failover","SNMP","directory service","certificate","TLS","firewall rule","DMZ","network segmentation","cluster","SLA","capacity planning","remote access"]],["LF10a–12a","FIAE: Application Development",["user interface","UX","wireframe","accessibility","framework","object-oriented programming","class","unit test","version control","Git","agile","code review","algorithm","debugging","refactoring","design pattern","pull request","CI/CD","Scrum","sprint","backlog","API documentation","inheritance","exception handling","deployment","regression test","IDE","repository","technical debt","user story"]],["LF10b–12b","FISI: Systems Integration",["Linux","PowerShell","Active Directory","automation","script","hypervisor","container","patch management","log file","hardening","disaster recovery","cron job","Docker","Kubernetes","Ansible","group policy","bash","systemd","SSH","backup strategy","monitoring","configuration management","infrastructure as code","RTO","RPO","virtual machine","snapshot","SIEM","runbook","load testing"]],["Extra","IT management, office and certificates",["procurement","invoice","marketing","sales","budget","business correspondence","event planning","Scrum","ITIL","Kanban","SAP","Python","project plan","risk matrix","purchase order","contract","license","return on investment","CRM","ERP","SWOT analysis","stakeholder meeting","trade fair","cost-benefit analysis","certificate","data analysis","product owner","presentation","quotation","time management"]]];
  if(!$("ttcStyle")){var s=document.createElement("style");s.id="ttcStyle";s.textContent=
  ".ttc-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px 24px;margin-top:18px}"+
  ".ttc-wrap{display:block;filter:drop-shadow(0 0 1px var(--accent)) drop-shadow(0 0 1px var(--accent)) drop-shadow(0 0 18px rgba(0,178,202,.22))}"+
  ".ttc-card{clip-path:url(#ttcShape);background:linear-gradient(180deg,#14263a 0%,#0e1a28 100%);position:relative;box-sizing:border-box;padding:9.9rem 19% 2.8rem 15%;min-height:23rem;display:flex;flex-direction:column;justify-content:center;text-align:center}"+
  ".ttc-card header{position:absolute;left:0;right:0;bottom:calc(57% + 12px);display:flex;flex-direction:column;gap:2px}"+
  ".ttc-tag{font:600 1rem var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}"+
  ".ttc-card h3{font-size:.9rem;font-weight:600;line-height:1.3;margin:0}"+
  ".ttc-cloud{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:2px 12px;line-height:1.25;margin:0}"+
  ".ttc-cloud a{max-width:100%;overflow-wrap:anywhere;color:var(--muted);text-decoration:none;border-radius:4px}"+
  ".ttc-cloud a:hover,.ttc-cloud a:focus-visible{color:var(--accent);text-decoration:underline;text-underline-offset:3px;outline:none}"+
  ".ttc-cloud .w1{font-size:1.05rem;font-weight:500}.ttc-cloud .w2{font-size:1.25rem;font-weight:500;color:#b9cbd8}.ttc-cloud .w3{font-size:1.5rem;font-weight:600;color:var(--text)}.ttc-cloud .w4{font-size:1.9rem;font-weight:800;color:var(--accent);letter-spacing:-.01em}"+
  ".ttc-cloud a.w2:hover,.ttc-cloud a.w3:hover,.ttc-cloud a.w4:hover{color:#fff}"+
  "@media (max-width:860px){.ttc-grid{grid-template-columns:1fr}}";
  document.head.appendChild(s);}
  var sel='<select id="ttcSel" aria-label="Lernfeld wählen" style="min-width:0;max-width:100%;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:7px 10px;font-size:14px"><option value="*">Gemischt (zufällige Lernfelder)</option>'+G.map(function(g,i){return '<option value="'+i+'">'+esc(g[0]+": "+g[1])+'</option>';}).join("")+'</select>';
  root.innerHTML='<p class="hint">Jede Wolke enthält zufällige Fachbegriffe aus einem Lernfeld. Klicke auf einen Begriff, um in einem neuen Tab bei Duck.ai eine kurze Erklärung auf Englisch und Deutsch (A2–B1) zu erhalten. Mit „Neue Wolken“ mischst du alles neu.</p>'+
  '<div class="filters"><label class="hint" style="margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:6px;max-width:100%">Lernfeld '+sel+'</label><button type="button" class="btn key" id="ttcNew">Neue Wolken</button></div>'+
  '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><clipPath id="ttcShape" clipPathUnits="objectBoundingBox"><path d="M0.17 0.93 L0.83 0.93 A0.17 0.21 0 0 0 0.83 0.54 A0.19 0.27 0 0 0 0.60 0.19 A0.20 0.25 0 0 0 0.30 0.27 A0.17 0.20 0 0 0 0.12 0.53 A0.12 0.21 0 0 0 0.17 0.93 Z"/></clipPath></defs></svg>'+
  '<div class="ttc-grid" id="ttcGrid"></div>';
  function link(t){return "https://duck.ai/?q="+encodeURIComponent("Erkläre den IT-Fachbegriff \""+t+"\" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Verwende einfache Sätze, bleibe fachlich korrekt und füge in jeder Sprache einen kurzen Beispielsatz hinzu.");}
  function cloud(g){
    var terms=shuffle(g[2]).slice(0,12),sizes=shuffle(["w4","w3","w3","w3","w2","w2","w2","w2","w1","w1","w1","w1"]);
    return '<div class="ttc-wrap"><article class="ttc-card"><header><span class="ttc-tag" title="'+esc(g[1])+'">'+esc(g[0])+'</span></header><p class="ttc-cloud">'+
      terms.map(function(t,i){return '<a class="'+sizes[i]+'" href="'+esc(link(t))+'" target="_blank" rel="noopener" title="Bei Duck.ai erklären lassen: '+esc(t)+'">'+esc(t)+'</a>';}).join("")+'</p></article></div>';
  }
  /* The cloud outline only leaves a safe rectangle for text: 15% to 81% of the card width (side padding in the CSS) and A to B of its height. fit() makes each card tall enough that all terms stay inside that rectangle, so the outline never cuts a term off. */
  var A=.43,B=.88,ro=window.ResizeObserver?new ResizeObserver(function(){fit();}):null;
  function fit(){
    Array.prototype.forEach.call($("ttcGrid").querySelectorAll(".ttc-card"),function(c){
      var p=c.querySelector(".ttc-cloud");if(!p)return;
      c.style.height="";
      var h=p.offsetHeight,min=parseFloat(getComputedStyle(c).minHeight)||0,H=Math.max(min,Math.ceil(h/(B-A))+2);
      c.style.height=H+"px";c.style.paddingTop=(A*H)+"px";c.style.paddingBottom=((1-B)*H)+"px";
    });
  }
  function draw(){
    var v=$("ttcSel").value,L=[];
    if(v==="*")L=shuffle(G).slice(0,6);else{for(var i=0;i<6;i++)L.push(G[+v]);}
    $("ttcGrid").innerHTML=L.map(cloud).join("");
    fit();
    if(ro){ro.disconnect();ro.observe($("ttcGrid"));Array.prototype.forEach.call($("ttcGrid").querySelectorAll(".ttc-cloud"),function(p){ro.observe(p);});}
  }
  if(!ro)window.addEventListener("resize",fit);
  $("ttcNew").addEventListener("click",draw);
  $("ttcSel").addEventListener("change",draw);
  draw();
};

/* ---------- Fachwortschatz: Lückentext-Übung ---------- */
function lxGap(root,LFS,link){
  pvCss();
  if(!$("gxStyle")){var s=document.createElement("style");s.id="gxStyle";s.textContent=
  ".gx{margin:16px 0 26px;padding:16px 16px 18px;background:var(--surface);border:1px solid var(--accent);border-radius:14px;scroll-margin-top:84px}"+
  ".gx-h{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 6px;font:700 clamp(20px,3vw,26px)/1.2 var(--display)}"+
  ".gx-lab{font:600 12px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin:16px 0 8px}"+
  ".gx-chips{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:8px}"+
  ".gx-chip{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:44px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:500 14px var(--body);cursor:pointer}"+
  ".gx-chip b{font-weight:600}.gx-chip i{font:normal 11px var(--mono);color:var(--muted)}"+
  ".gx-chip:hover{border-color:var(--accent)}"+
  ".gx-chip.part{border-style:dashed;border-color:var(--accent)}"+
  ".gx-chip[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.gx-chip[aria-pressed=true] i{color:var(--accent-ink)}"+
  ".gx-sel{margin:12px 0 0;font-size:14.5px;color:var(--text)}"+
  ".gx-start{margin:14px 0 4px;text-align:center}.gx-start .xrow{justify-content:center}.gx-start .xrow .btn{min-height:48px;padding:10px 16px;font-size:15px}"+
  ".gx-start #gxGo{padding:10px 24px;font-size:16.5px;font-weight:600;background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.gx-start #gxGo:hover{filter:brightness(1.08)}"+
  ".gx-demo{max-width:760px;margin:0 auto;padding:14px 16px 16px;border-radius:14px;border:1px solid var(--line);background:var(--bg);text-align:left;pointer-events:none;-webkit-user-select:none;user-select:none}"+
  ".gx-demo .gx-o{cursor:default;background:var(--surface)}"+
  ".gx-fshint{display:block;width:100%;margin:0 0 14px;padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:rgba(0,178,202,.10);color:var(--text);font:700 16.5px/1.35 var(--body);text-align:center;cursor:pointer}.gx-fshint span{color:var(--accent);margin-right:6px}.gx-fshint:hover{background:var(--accent);color:var(--accent-ink)}.gx-fshint:hover span{color:inherit}"+
  ".gx-fsexit{display:none}.gx.gx-full .gx-fsexit{display:inline-flex;align-items:center;gap:8px;position:fixed;top:12px;right:14px;z-index:8;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid var(--accent);background:var(--surface);color:var(--text);font:700 15px var(--body);cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)}"+
  ".gx-fsexit span{color:var(--accent);font-size:17px}.gx-fsexit kbd{font:500 12px var(--mono);padding:2px 7px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--muted)}"+
  ".gx.gx-full{position:fixed;inset:0;z-index:1000;margin:0;border:0;border-radius:0;overflow:auto;background:radial-gradient(1200px 600px at 50% 0%,#0f2230 0%,var(--bg) 70%);padding:clamp(64px,9vh,84px) clamp(12px,3vw,40px) clamp(16px,4vh,40px)}"+
  ".gx.gx-full>*{max-width:1120px;margin-left:auto;margin-right:auto}.gx.gx-full .gx-fshint,.gx.gx-full>p.hint{display:none}"+
  ".gx.gx-full #gxRun .gx-q{font-size:clamp(20px,3vw,30px)}.gx.gx-full #gxRun .gx-o{min-height:62px;font-size:clamp(17px,2.3vw,22px)}.gx.gx-full #gxRun .gx-fb,.gx.gx-full #gxRun .gx-info{font-size:clamp(15px,1.8vw,18px)}"+
  ".gx-tools{display:inline-flex;flex-wrap:wrap;gap:6px}"+
  "#gxGwi.gwi{margin-top:16px}"+
  ".gx-live{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;margin:16px 0 0;padding-top:12px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)}"+
  ".gx-live label{font:600 11px var(--display);letter-spacing:.1em;text-transform:uppercase}"+
  ".gx-live select{width:auto;max-width:min(340px,80vw);min-height:36px;padding:4px 10px;border-radius:9px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:500 13.5px var(--body)}.gx-live select:focus-visible{outline:2px solid var(--accent);outline-offset:2px}.gx-live select:disabled{opacity:.55}"+
  ".gx-live span{flex-basis:100%;text-align:center;min-height:1.2em;color:var(--accent)}"+
  "@media (pointer:coarse){.gx-live select{min-height:44px}}"+
  ".gx-lnk{background:none;border:0;padding:4px 2px;min-height:32px;color:var(--accent);font:500 14.5px var(--body);text-decoration:underline;text-underline-offset:3px;cursor:pointer}.gx-lnk:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:4px}"+
  ".gx-lab small{font:inherit;color:var(--accent);text-transform:none;letter-spacing:.04em}"+
  ".gx-msg{margin:10px 0 0;font-size:14px;color:var(--muted)}"+
  ".gx-lfh{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px}"+
  ".gx-mini{min-height:32px;padding:3px 12px;font-size:13px}"+
  ".gx-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;font-size:14px;color:var(--muted)}"+
  ".gx-bar{height:6px;border-radius:99px;background:var(--line);overflow:hidden;margin:8px 0 14px}.gx-bar>span{display:block;height:100%;background:var(--accent);transition:width .25s}"+
  ".gx-q{font:500 clamp(17px,2.4vw,20px)/1.55 var(--body);margin:6px 0 4px;overflow-wrap:anywhere;outline:none}"+
  ".gx-tag{font:500 11px var(--mono);letter-spacing:.06em;color:var(--accent);margin:0}"+
  ".gx-gap{display:inline-block;min-width:96px;padding:0 8px;border-bottom:2px solid var(--accent);text-align:center;color:var(--muted);letter-spacing:.12em}"+
  ".gx-gap.ok{color:#3ddc97;border-color:#3ddc97;letter-spacing:0;font-weight:600}.gx-gap.bad{color:#ff8a8a;border-color:#ff8a8a;letter-spacing:0;font-weight:600}"+
  ".gx-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;margin:14px 0 0}"+
  ".gx-o{display:flex;gap:10px;align-items:center;text-align:left;min-height:48px;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:500 15px var(--body);cursor:pointer;overflow-wrap:anywhere}"+
  ".gx-o:hover:not([aria-disabled=true]){border-color:var(--accent)}.gx-o[aria-disabled=true]{cursor:default}"+
  ".gx-k{flex:none;width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font:600 12px var(--mono);border:1px solid var(--line);color:var(--muted)}"+
  ".gx-t{flex:1;min-width:0}.gx-m{flex:none;font-weight:700}"+
  ".gx-o.ok{border-color:#3ddc97;background:rgba(61,220,151,.14)}.gx-o.ok .gx-m{color:#3ddc97}"+
  ".gx-o.bad{border-color:#ff8a8a;background:rgba(255,138,138,.14)}.gx-o.bad .gx-m{color:#ff8a8a}"+
  ".gx-o.dim{opacity:.55}"+
  ".gx-fb{margin:14px 0 0;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);font-size:15px;line-height:1.5}"+
  ".gx-fb.ok{border-color:#3ddc97}.gx-fb.bad{border-color:#ff8a8a}.gx-fb a{color:var(--accent)}"+
  ".gx-clue{display:block;margin-top:8px;font-size:.88em;color:var(--muted)}.gx-mk{background:transparent;color:var(--accent);font-weight:600;border-bottom:1px solid var(--accent)}"+
  ".gx-info{margin:10px 0 0;padding:10px 12px;border-radius:10px;border:1px dashed var(--accent);background:var(--bg);font-size:14.5px;line-height:1.55}.gx-info h4{margin:0 0 4px;font:600 12px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--accent)}.gx-info p{margin:2px 0}.gx-info b{font-weight:600}"+
  ".gx-score{font:700 clamp(28px,5vw,40px)/1.1 var(--display);color:var(--accent);margin:6px 0}"+
  ".gx-miss{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px}.gx-miss li{padding:8px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);overflow-wrap:anywhere}"+
  ".gx-miss a{color:var(--accent);margin-left:6px;white-space:nowrap}";
  document.head.appendChild(s);}

  /* ---- data model ---- */
  function K(x){return String(x).toLowerCase().replace(/\s+/g," ").trim();}
  var E=[],byEn=Object.create(null),byDe=Object.create(null);
  LFS.forEach(function(l,li){l.cats.forEach(function(c,ci){c.t.forEach(function(t,ti){
    var e={en:t[0],de:t[1],ek:K(t[0]),dk:K(t[1]),li:li,ci:ci,ti:ti,cid:li+":"+ci};
    E.push(e);
    var a=byEn[e.ek]||(byEn[e.ek]={d:{},c:{}});a.d[e.dk]=1;a.c[e.cid]=1;
    var b=byDe[e.dk]||(byDe[e.dk]={e:{},c:{}});b.e[e.ek]=1;b.c[e.cid]=1;
  });});});
  var INFO=null;J("lexinfo.json").then(function(d){INFO=d;}).catch(function(){});
  /* Beispielsätze für alle Begriffe: lexsent-<LF>.json (aus lexplus-<LF>.json erzeugt), wird pro Lernfeld erst bei Bedarf geladen */
  var SENT={},SENTW={};
  function needSent(lis){
    var ps=[],seen={};lis.forEach(function(li){var id=LFS[li]&&LFS[li].id;if(!id||seen[id])return;seen[id]=1;
      if(!SENTW[id])SENTW[id]=J("lexsent-"+id+".json").then(function(d){SENT[id]=(d&&d.s)||{};}).catch(function(){SENT[id]={};delete SENTW[id];});
      ps.push(SENTW[id]);});
    return Promise.all(ps);
  }
  function qsReady(qs,fn){
    var lis=qs.map(function(q){return q.t.li;}),m=$("gxMsg");
    if(lis.every(function(li){return SENT[LFS[li].id];})){fn();return;}
    if(m)m.textContent="Die Beispielsätze werden geladen …";
    needSent(lis).then(function(){if(m)m.textContent="";fn();});
  }
  function size(o){return Object.keys(o).length;}
  function canEN(e){return size(byDe[e.dk].e)===1;}   /* answer in English: this German term has exactly one English term in the whole Lexicon */
  function canDE(e){return size(byEn[e.ek].d)===1;}   /* answer in German: this English term has exactly one German term in the whole Lexicon */
  function trivial(e){return e.ek===e.dk||e.dk.indexOf(e.ek)>-1||e.ek.indexOf(e.dk)>-1||e.en.length>60||e.de.length>60;}
  function cids(e){var o={},k;for(k in byEn[e.ek].c)o[k]=1;for(k in byDe[e.dk].c)o[k]=1;return o;}
  function stems(s){var m=String(s).toLowerCase().match(/[a-zäöüß]{4,}/g)||[];return m.map(function(w){return w.slice(0,5);});}
  function share(a,b){for(var i=0;i<a.length;i++)if(b.indexOf(a[i])>-1)return true;return false;}
  function wc(s){return String(s).trim().split(/\s+/).length;}
  function full(l){return l.id==="BM"||l.id==="ZQ"?l.name:l.id+": "+l.name;}

  /* ---- question builder ---- */
  var FR_EN=[
    function(c,G){return "In an IT team, people use the term "+G+" for „"+c+"“.";},
    function(c,G){return "„"+c+"“ is called "+G+" in English.";},
    function(c,G){return "Glossary entry: "+G+" – „"+c+"“";},
    function(c,G){return "A trainer says: “The correct English term for „"+c+"“ is "+G+".”";}
  ];
  var FR_DE=[
    function(c,G){return "Das englische Fachwort „"+c+"“ bedeutet auf Deutsch: "+G+".";},
    function(c,G){return "Glossar-Eintrag: "+c+" – "+G;},
    function(c,G){return "Eine Kollegin fragt, was „"+c+"“ heißt. Antwort: "+G+".";}
  ];
  function pickDistractors(t,dir,pool){
    var lang=dir==="en"?"en":"de",other=dir==="en"?"de":"en";
    var tc=cids(t),tText=t[lang],twc=wc(tText),tlen=tText.length;
    var tsA=stems(t[lang]),tsB=stems(t[other]);
    var chosen=[],usedKeys={},usedCids={},usedStems=[];
    function pass(d){
      if(d.ek===t.ek||d.dk===t.dk)return false;
      var k=d[lang==="en"?"ek":"dk"];if(usedKeys[k])return false;
      if(d[lang].length>60)return false;
      var dc=cids(d),x;for(x in dc)if(tc[x])return false;          /* never from a category where the target occurs */
      if(usedCids[d.cid])return false;                                /* distractors come from different categories */
      var dsA=stems(d[lang]),dsB=stems(d[other]);
      if(share(dsA,tsA)||share(dsB,tsB)||share(dsA,usedStems))return false; /* no shared word stems: no synonyms or variants */
      if(trivial(d))return false;
      return true;
    }
    [pool,E].forEach(function(src){
      if(chosen.length>=3)return;
      var cand=shuffle(src).slice(0,900).map(function(d){return {d:d,s:Math.abs(wc(d[lang])-twc)*4+Math.abs(d[lang].length-tlen)/3+Math.random()*5};});
      cand.sort(function(a,b){return a.s-b.s;});
      for(var i=0;i<cand.length&&chosen.length<3;i++){
        var d=cand[i].d;
        if(!pass(d))continue;
        chosen.push(d);usedKeys[d[lang==="en"?"ek":"dk"]]=1;usedCids[d.cid]=1;usedStems=usedStems.concat(stems(d[lang]));
      }
    });
    return chosen.length===3?chosen:null;
  }
  function mkQ(t,dir,pool){
    var ds=pickDistractors(t,dir,pool);if(!ds)return null;
    var lang=dir==="en"?"en":"de";
    var opts=shuffle([{t:t[lang],ok:true}].concat(ds.map(function(d){return {t:d[lang],ok:false};})));
    var fr=dir==="en"?FR_EN:FR_DE;
    return {t:t,dir:dir,opts:opts,fr:Math.floor(Math.random()*fr.length)};
  }
  function eligible(entries,mode){
    var seen={},out=[];
    shuffle(entries).forEach(function(e){
      var key=e.ek+"|"+e.dk;if(seen[key]||trivial(e))return;
      var ok=(mode!=="de"&&canEN(e))||(mode!=="en"&&canDE(e));
      if(ok){seen[key]=1;out.push(e);}
    });
    return out;
  }
  function build(entries,pool,n,mode){
    var qs=[],usedEn={},usedDe={},list=eligible(entries,mode);
    for(var i=0;i<list.length&&qs.length<n;i++){
      var t=list[i];if(usedEn[t.ek]||usedDe[t.dk])continue;
      var dirs=[];if(mode!=="de"&&canEN(t))dirs.push("en");if(mode!=="en"&&canDE(t))dirs.push("de");
      var dir=dirs[Math.floor(Math.random()*dirs.length)];
      var q=mkQ(t,dir,pool);if(!q)continue;
      usedEn[t.ek]=1;usedDe[t.dk]=1;qs.push(q);
    }
    return qs;
  }

  /* ---- UI: setup ---- */
  var S={sel:{},n:10,mode:"mix",run:null,last:null};
  /* Fortschritt: gxSet1 = Auswahl und Einstellungen, gxProg1 = Ergebnisse und Begriffe zum Wiederholen (w) */
  var GS=sget("gxSet1",null),GP=sget("gxProg1",null);
  if(!GP||typeof GP!=="object")GP={};
  GP={v:1,rounds:+GP.rounds||0,q:+GP.q||0,ok:+GP.ok||0,np:+GP.np||0,best:+GP.best||0,w:Array.isArray(GP.w)?GP.w.filter(function(x){return typeof x==="string";}).slice(-300):[]};
  if(GS&&typeof GS==="object"){
    if([10,20,30].indexOf(+GS.n)>-1)S.n=+GS.n;
    if(["mix","en","de"].indexOf(GS.mode)>-1)S.mode=GS.mode;
    if(GS.sel&&typeof GS.sel==="object")LFS.forEach(function(l,li){l.cats.forEach(function(c,ci){if(GS.sel[l.id+"|"+c.c])S.sel[li+":"+ci]=1;});});
  }
  var gxReady=false;
  function saveSet(){if(!gxReady)return;var o={};LFS.forEach(function(l,li){l.cats.forEach(function(c,ci){if(S.sel[li+":"+ci])o[l.id+"|"+c.c]=1;});});sset("gxSet1",{sel:o,n:S.n,mode:S.mode});}
  function saveProg(){sset("gxProg1",GP);}
  function mineList(){var seen={},out=[];E.forEach(function(e){if(!seen[e.ek]&&GP.w.indexOf(e.ek)>-1){seen[e.ek]=1;out.push(e);}});return out;}
  function paintStat(){
    var st=$("gxStat"),mb=$("gxMine");if(!st)return;
    st.textContent=GP.rounds?("Bisher: "+GP.rounds+(GP.rounds===1?" Übung":" Übungen")+" · "+GP.ok.toLocaleString("de-AT")+" von "+GP.q.toLocaleString("de-AT")+" richtig ("+Math.round(GP.ok/Math.max(1,GP.q)*100)+" %) · bestes Ergebnis "+GP.best+" %"):"";
    var n=mineList().length;mb.hidden=n<1;mb.textContent="Meine Fehler üben ("+n+")";
  }
  var panel=document.createElement("section");panel.className="gx";panel.id="gx";panel.setAttribute("aria-labelledby","gxH");
  var h='<button type="button" class="gx-fsexit" data-gxfull="0"><span aria-hidden="true">✕</span> Vollbild beenden <kbd>Esc</kbd></button>'+
    '<button type="button" class="gx-fshint" data-gxfull="1"><span aria-hidden="true">⛶</span> Tipp: Wechsle in den Vollbildmodus für mehr Platz und Konzentration.</button>'+
    '<h2 class="gx-h" id="gxH">Lückentext-Übung <span class="badge">NEU</span></h2>'+
    '<p class="hint" style="margin:0">Übe die Fachbegriffe aus der Begriffsliste im Satz: Zu jeder Lücke gibt es vier Antworten, genau eine ist richtig. Du siehst sofort, ob deine Antwort stimmt. Starte direkt mit Begriffen aus allen Lernfeldern oder wähle unten Lernfelder und Themen aus.</p>'+
    '<div id="gxSetup">'+
    '<div class="gx-start"><div class="gx-demo" aria-hidden="true"><p class="gx-tag">LF3 · Beispiel</p>'+
    '<p class="gx-q">A <span class="gx-gap">______</span> shows which part of an IP address belongs to the network.<span class="gx-clue">Deutsch: Subnetzmaske</span></p>'+
    '<div class="gx-opts">'+["network cable","subnet mask","access right","data backup"].map(function(t,i){return '<span class="gx-o"><span class="gx-k">'+"ABCD".charAt(i)+'</span><span class="gx-t">'+t+'</span></span>';}).join("")+'</div></div>'+
    '<p class="gx-sel" id="gxSel" role="status" aria-live="polite"></p>'+
    '<p style="margin:2px 0 0"><button type="button" class="gx-lnk" data-act="pick">Lernfelder oder Themen ändern ↓</button></p>'+
    '<div class="xrow" style="margin-top:10px"><button type="button" class="btn key" id="gxGo">Übung starten</button>'+(window.GWRoll?window.GWRoll.btn({cls:"btn",id:"gxRoll",label:"Zufälliges Lernfeld",title:"Würfeln: Übung mit einem zufälligen Lernfeld"}):"")+'<button type="button" class="btn" id="gxMine" hidden>Meine Fehler üben</button><button type="button" class="btn" id="gxSofa" title="'+esc((window.GWSofa&&window.GWSofa.tip)||"")+'">🛋 Sofa-Modus</button><button type="button" class="btn" data-gxfull="t" aria-pressed="false">Vollbild</button></div>'+
    '<p class="gx-msg" id="gxMsg" role="status" aria-live="polite"></p><p class="gx-msg" id="gxStat" role="status"></p></div>'+
    '<p class="gx-lab" id="gxPick" style="scroll-margin-top:84px">1 · Lernfelder wählen <small>(optional)</small></p><div class="gx-chips" id="gxLfs">'+
    LFS.map(function(l,li){return '<button type="button" class="gx-chip" data-li="'+li+'" aria-pressed="false" title="'+esc(full(l))+'"><b>'+esc(l.id)+'</b><i>'+l.n+'</i></button>';}).join("")+'</div>'+
    '<p class="hint" style="margin:8px 0 0">BM = Business, Büro und Grundlagen · ZQ = Zusatzqualifikationen. Zahl = Begriffe im Lernfeld.</p>'+
    '<p class="hint" id="gxCov" style="margin:6px 0 0">Jede Lücke steht in einem ganzen Beispielsatz aus dem Arbeitsalltag des jeweiligen Lernfelds.</p>'+
    '<div class="xrow" style="margin-top:10px"><button type="button" class="btn" data-act="all">Alle Lernfelder</button><button type="button" class="btn" data-act="none">Auswahl löschen</button></div>'+
    '<details class="pvf" id="gxTopics"><summary>2 · Einzelne Themen wählen <span class="pvnow">(optional)</span></summary>'+
    LFS.map(function(l,li){return '<div class="gx-lfh"><h3 class="pvh">'+esc(full(l))+'</h3><button type="button" class="btn gx-mini" data-lfall="'+li+'">alle / keine</button></div><div class="pvg">'+
      l.cats.map(function(c,ci){return '<button type="button" class="pvc" data-li="'+li+'" data-ci="'+ci+'" aria-pressed="false"><span>'+esc(c.c)+'</span><i>'+c.t.length+'</i></button>';}).join("")+'</div>';}).join("")+
    '</details>'+
    '<p class="gx-lab">3 · Einstellungen</p><div class="xrow"><span class="hint" style="margin:0">Fragen</span>'+seg("gxN",[["10","10"],["20","20"],["30","30"]],String(S.n))+
    '<span class="hint" style="margin:0">Lücke</span>'+seg("gxMode",[["mix","Gemischt"],["en","auf Englisch"],["de","auf Deutsch"]],S.mode)+'</div>'+
    '<details class="pvf" style="margin-top:16px"><summary>Fortschritt sichern, auf ein anderes Gerät übertragen oder löschen</summary>'+GWP_SLOT("gx")+'</details></div>'+
    '<div id="gxRun" hidden></div>';
  panel.innerHTML=h;
  root.insertBefore(panel,root.firstChild);
  /* Vollbild für die Lückentext-Übung (wie im Vokabelquiz): Klasse gx-full + Fullscreen-API, wo der Browser sie erlaubt */
  var GXF=false;
  /* Spielwelt über der Übung: gamescenes.js */
  function SC(e,d){if(window.GWScene)window.GWScene.on("gx",e,d);}
  setTimeout(function(){if(!S.run)SC("idle",$("gxSetup"));},0);
  function gxFull(on){
    GXF=!!on;panel.classList.toggle("gx-full",GXF);document.documentElement.style.overflow=GXF?"hidden":"";
    try{
      if(GXF){var rq=panel.requestFullscreen||panel.webkitRequestFullscreen;if(rq){var pr=rq.call(panel);if(pr&&pr.catch)pr.catch(function(){});}}
      else if(document.fullscreenElement||document.webkitFullscreenElement){var ex=document.exitFullscreen||document.webkitExitFullscreen;if(ex)ex.call(document);}
    }catch(e){}
    [].forEach.call(panel.querySelectorAll('[data-gxfull="t"]'),function(b){b.setAttribute("aria-pressed",GXF?"true":"false");b.textContent=GXF?"Vollbild beenden":(b.classList.contains("gx-mini")?"⛶ Vollbild":"Vollbild");});
    if(GXF)panel.scrollTop=0;
    var r=S.run;if(r&&!r.done&&r.answered&&r.qs[r.i])paintInfo(r.qs[r.i]);
    else if(GXF&&r&&!r.done&&r.qs[r.i]&&window.GWInfo)window.GWInfo.warm(LFS[r.qs[r.i].t.li].id);
  }
  function gxFsChange(){if(GXF&&!(document.fullscreenElement||document.webkitFullscreenElement))gxFull(false);}
  document.addEventListener("fullscreenchange",gxFsChange);document.addEventListener("webkitfullscreenchange",gxFsChange);
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&GXF)gxFull(false);});
  window.addEventListener("hashchange",function(){if(GXF)gxFull(false);});
  /* Vokabeltrainer-Bereiche (VT-TABS in index.html): Sofa-Modus und Vollbild beenden, wenn der Lückentext-Bereich verlassen wird */
  document.addEventListener("vt:tab",function(e){if(e.detail==="gap")return;if(GXF)gxFull(false);if(SOFA&&SOFA.off)SOFA.off();});

  /* Nichts ausgewählt = alle Lernfelder gemischt, damit die Übung sofort startklar ist */
  function selOrAll(){for(var k in S.sel)if(S.sel[k])return S.sel;var o={};LFS.forEach(function(l,li){l.cats.forEach(function(c,ci){o[li+":"+ci]=1;});});return o;}
  function entriesOf(){var sl=selOrAll();return E.filter(function(e){return sl[e.cid];});}
  function reflect(){
    var nCat=0,nTerm=0,lfs=[];
    LFS.forEach(function(l,li){var c=0,t=0;l.cats.forEach(function(x,ci){if(S.sel[li+":"+ci]){c++;t+=x.t.length;}});nCat+=c;nTerm+=t;if(c)lfs.push(l.id);
      var b=panel.querySelector('.gx-chip[data-li="'+li+'"]');
      b.setAttribute("aria-pressed",c===l.cats.length?"true":"false");b.classList.toggle("part",c>0&&c<l.cats.length);
    });
    [].forEach.call(panel.querySelectorAll(".pvc"),function(b){b.setAttribute("aria-pressed",S.sel[b.getAttribute("data-li")+":"+b.getAttribute("data-ci")]?"true":"false");});
    $("gxSel").textContent=nCat?("Gewählt: "+lfs.join(", ")+" · "+nCat+(nCat===1?" Thema":" Themen")+" · "+nTerm.toLocaleString("de-AT")+" Begriffe"):("Gewählt: Alle Lernfelder gemischt · "+LFS.reduce(function(a,l){return a+l.cats.reduce(function(b,c){return b+c.t.length;},0);},0).toLocaleString("de-AT")+" Begriffe");
    $("gxMsg").textContent="";
    saveSet();
  }
  function toggleLf(li){var l=LFS[li],all=l.cats.every(function(c,ci){return S.sel[li+":"+ci];});l.cats.forEach(function(c,ci){if(all)delete S.sel[li+":"+ci];else S.sel[li+":"+ci]=1;});}
  panel.addEventListener("click",function(e){
    var t=e.target.closest("button");if(!t||!panel.contains(t))return;
    if(t.hasAttribute("data-gxfull")){var gv=t.getAttribute("data-gxfull");gxFull(gv==="t"?!GXF:gv==="1");return;}
    if(t.classList.contains("gx-chip")){toggleLf(+t.getAttribute("data-li"));reflect();return;}
    if(t.hasAttribute("data-lfall")){toggleLf(+t.getAttribute("data-lfall"));reflect();return;}
    if(t.classList.contains("pvc")){var k=t.getAttribute("data-li")+":"+t.getAttribute("data-ci");if(S.sel[k])delete S.sel[k];else S.sel[k]=1;reflect();return;}
    var a=t.getAttribute("data-act");
    if(a==="all"){LFS.forEach(function(l,li){l.cats.forEach(function(c,ci){S.sel[li+":"+ci]=1;});});reflect();return;}
    if(a==="none"){S.sel={};reflect();return;}
    if(a==="pick"){$("gxPick").scrollIntoView({block:"start",behavior:"smooth"});return;}
    if(t.id==="gxGo"){start();return;}
    /* Würfel (wuerfel.js): ein zufälliges Lernfeld mit allen seinen Themen wählen und sofort starten */
    if(t.id==="gxRoll"){var rc=[];for(var rk in S.sel)if(S.sel[rk])rc.push(+rk.split(":")[0]);var rl=window.GWRoll.pick("gx",LFS.map(function(l,li){return li;}).filter(function(li){return LFS[li].cats.length>0;}),rc.length&&rc.every(function(x){return x===rc[0];})?rc[0]:-1);if(rl==null)return;S.sel={};LFS[rl].cats.forEach(function(c,ci){S.sel[rl+":"+ci]=1;});reflect();start();return;}
    if(t.id==="gxFree"){start(true);return;}
    if(t.id==="gxMine"){mine();return;}
    if(t.id==="gxSofa"){sofaGo();return;}
    if(t.hasAttribute("data-o")){answer(+t.getAttribute("data-o"));return;}
    if(t.id==="gxNext"){next();return;}
    if(t.id==="gxAgain"){S.sel=Object.assign({},S.last.sel);reflect();start();return;}
    if(t.id==="gxRedo"){redo();return;}
    if(t.id==="gxBack"||t.id==="gxBack2"){back();return;}
  });
  bindSeg("gxN",function(v){S.n=+v;saveSet();});
  bindSeg("gxMode",function(v){S.mode=v;saveSet();});

  /* ---- Sofa-Modus (gemeinsame Logik in sofa.js): Lücken laufen von selbst ---- */
  var SOFA=null,SFQ=[],SFK=[],SFP=-1,SFSEL={},SFLEFT=0;
  /* Thema für Thema: zuerst die gewählten Themen in Listenreihenfolge, danach das jeweils nächste Thema (nach dem letzten wieder von vorn) */
  function sofaFill(){
    for(var k=0;k<SFK.length&&!SFQ.length;k++){
      SFP=(SFP+1)%SFK.length;var cid=SFK[SFP];
      if(SFLEFT>0){if(!SFSEL[cid])continue;SFLEFT--;}
      var li=+cid.split(":")[0],ent=E.filter(function(e){return e.cid===cid;}),pl=E.filter(function(e){return e.li===li;});
      SFQ=build(ent,pl,ent.length,S.mode);
      if(SFQ.length)needSent([li,(li+1)%LFS.length]);
    }
  }
  function sofaNext(){
    if(!SFQ.length)sofaFill();
    var q=SFQ.shift();if(!q)return null;
    if(window.GWInfo){window.GWInfo.sofaLoose($("gxRun"));window.GWInfo.warm(LFS[q.t.li].id);}
    var right=q.opts.filter(function(o){return o.ok;})[0].t,sn=sentOf(q.t),fill=(q.dir==="en"&&sn&&sn.indexOf("{}")===0)?cap(right):right;
    var def=INFO&&INFO.d&&INFO.d[q.t.ek],l=LFS[q.t.li];
    return {tag:l.id+" · "+l.cats[q.t.ci].c,task:q.dir==="en"?"Welcher englische Begriff passt in die Lücke?":"Welche deutsche Übersetzung passt in die Lücke?",
      q:qHTML(q,'<span class="gsf-gap">______</span>').replace('class="gx-clue"','class="gx-clue" style="display:block;margin-top:8px;font-size:.62em;color:var(--muted)"'),
      qa:qHTML(q,'<span class="gsf-gap gsf-fill">'+esc(fill)+'</span>').replace('class="gx-clue"','class="gx-clue" style="display:block;margin-top:8px;font-size:.62em;color:var(--muted)"'),
      opts:q.opts.map(function(o){return {label:o.t,ok:!!o.ok};}),
      ex:function(){
        if(!window.GWInfo)return '<b>'+esc(q.t.en)+'</b> = '+esc(q.t.de)+(def&&def[0]?'<p><span class="gsf-lab">English</span>'+esc(def[0])+'</p>':'')+(def&&def[1]?'<p><span class="gsf-lab">Deutsch</span>'+esc(def[1])+'</p>':'');
        setTimeout(function(){
          var w=$("gxRun")&&$("gxRun").querySelector(".gsf"),slot=w&&w.querySelector("[data-gwi-slot]");if(!slot)return;
          var box=slot.parentNode;if(box&&box.classList.contains("gsf-ex")){box.insertAdjacentElement("afterend",slot);if(!box.textContent.trim())box.parentNode.removeChild(box);}
          window.GWInfo.show(slot,gwiWord(q.t),function(){if(w.classList.contains("gsf-fs")&&w.scrollHeight>w.clientHeight+1)w.classList.add("gsf-tight");});
        },0);
        return window.GWInfo.sofaSlot();
      }};
  }
  function sofaGo(){
    if(!window.GWSofa)return;
    var entries=entriesOf();
    if(!entries.length){$("gxMsg").textContent="Bitte wähle zuerst mindestens ein Lernfeld oder Thema.";return;}
    SFK=[];LFS.forEach(function(l,li){l.cats.forEach(function(c,ci){SFK.push(li+":"+ci);});});
    SFSEL=Object.assign({},selOrAll());SFLEFT=0;SFP=-1;SFQ=[];
    for(var i=0;i<SFK.length;i++)if(SFSEL[SFK[i]]){if(!SFLEFT)SFP=i-1;SFLEFT++;}
    sofaFill();
    if(!SFQ.length){$("gxMsg").textContent="Für diese Auswahl gibt es zu wenige eindeutige Begriffe. Wähle bitte mehr Lernfelder oder Themen.";return;}
    $("gxMsg").textContent="";S.run=null;
    qsReady(SFQ.slice(0,1),function(){
      if(!SOFA)SOFA=window.GWSofa.create({host:function(){return $("gxRun");},next:sofaNext,onOff:back});
      $("gxSetup").hidden=true;$("gxRun").hidden=false;
      if(!SOFA.start()){back();return;}
      var rn=$("gxRun");rn.style.scrollMarginTop="84px";rn.scrollIntoView({block:"start"});
    });
  }
  /* ---- UI: run ---- */
  function back(){S.run=null;SC("idle",$("gxSetup"));$("gxRun").hidden=true;$("gxRun").innerHTML="";$("gxSetup").hidden=false;paintStat();panel.scrollIntoView({block:"start"});}
  function mine(){
    var entries=shuffle(mineList()).slice(0,30);if(!entries.length)return;
    var qs=build(entries,E,entries.length,S.mode);
    if(!qs.length){$("gxMsg").textContent="Für diese Begriffe lässt sich gerade keine eindeutige Übung bilden.";return;}
    S.last={sel:Object.assign({},S.sel),pool:E};
    qsReady(qs,function(){run(qs,"Meine Fehler");showQ();});
  }
  /* Einmal-Regel (geloest.js): ein Begriff, der hier schon richtig eingesetzt wurde, kommt nicht wieder und gibt kein zweites Mal Punkte (GP.np zählt für die Rangliste). free = Wiederholung ohne Punkte */
  function gxId(e){return window.GWDone.id("gx",e.ek);}
  function start(free){
    var all=entriesOf(),DN=window.GWDone,entries=all;free=free===true;
    if(!entries.length){$("gxMsg").textContent="Bitte wähle zuerst mindestens ein Lernfeld oder Thema.";return;}
    if(DN&&!free){entries=all.filter(function(e){return !DN.has(gxId(e));});
      if(!entries.length){$("gxMsg").innerHTML='<b>'+DN.T.all+'</b> '+DN.T.allText+' <button type="button" class="btn" id="gxFree">'+DN.T.free+'</button>';return;}}
    var qs=build(entries,all,S.n,S.mode);
    if(qs.length<Math.min(4,entries.length)||!qs.length){$("gxMsg").textContent="Für diese Auswahl gibt es zu wenige eindeutige Begriffe. Wähle bitte mehr Lernfelder oder Themen.";return;}
    S.last={sel:Object.assign({},S.sel),pool:entries};
    qsReady(qs,function(){run(qs,free?"Wiederholung ohne Punkte":"");S.run.free=free;showQ();});
  }
  function redo(){
    var r=S.run,entries=r.wrong.slice();
    var qs=build(entries,S.last.pool,entries.length,S.mode);
    if(!qs.length){back();return;}
    qsReady(qs,function(){run(qs,"Fehler wiederholen");showQ();});
  }
  function run(qs,label){SC("start",qs.length);S.run={qs:qs,i:0,score:0,wrong:[],answered:false,done:false,label:label};$("gxSetup").hidden=true;$("gxRun").hidden=false;}
  function clueOf(q){return q.dir==="en"?q.t.de:q.t.en;}
  function sentOf(t){
    var m=SENT[LFS[t.li].id],x=m&&m[t.ek];if(x&&x.split("{}").length===2)return x;
    x=INFO&&INFO.d&&INFO.d[t.ek];return x&&x[2]&&x[2].split("{}").length===2?x[2]:null;
  }
  function bare(x){return String(x).replace(/\s*\([^)]*\)\s*$/,"")||String(x);}   /* „term (Zusatz)“ steht im Satz ohne den Klammerzusatz */
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  function qHTML(q,G){
    var t=q.t,s=sentOf(t),de=q.dir==="de";
    if(s){
      var p=s.split("{}"),pre=esc(p[0]),post=esc(p[1]);
      if(!de)return pre+G+post+'<span class="gx-clue">Deutsch: '+esc(t.de)+'</span>';
      return pre+'<mark class="gx-mk">'+esc(p[0]===""?cap(bare(t.en)):bare(t.en))+'</mark>'+post+'<span class="gx-clue">Auf Deutsch: '+G+'</span>';
    }
    return de?'„'+esc(t.en)+'“ auf Deutsch: '+G:'„'+esc(t.de)+'“ auf Englisch: '+G;
  }
  function showQ(){SC("ask");
    var r=S.run,q=r.qs[r.i],N=r.qs.length;r.answered=false;
    var G='<span class="gx-gap" id="gxGap">______</span>';
    var cat=LFS[q.t.li].cats[q.t.ci].c,lf=LFS[q.t.li].id;
    $("gxRun").innerHTML='<div class="gx-top"><span id="gxCnt">'+(r.label?esc(r.label)+" · ":"")+'Frage '+(r.i+1)+' von '+N+'</span><span>Richtig: '+r.score+'</span><span class="gx-tools"><button type="button" class="btn gx-mini" data-gxfull="t" aria-pressed="'+(GXF?"true":"false")+'">'+(GXF?"Vollbild beenden":"⛶ Vollbild")+'</button><button type="button" class="btn gx-mini" id="gxBack">Abbrechen</button></span></div>'+
      '<div class="gx-bar" aria-hidden="true"><span style="width:'+Math.round(r.i/N*100)+'%"></span></div>'+
      '<p class="gx-tag">'+esc(lf)+' · '+esc(cat)+'</p>'+
      '<p class="gx-q" id="gxQ" tabindex="-1">'+qHTML(q,G)+'</p>'+
      '<p class="hint" style="margin:2px 0 0">'+(q.dir==="en"?"Welcher englische Begriff passt in die Lücke?":"Welche deutsche Übersetzung passt in die Lücke?")+'</p>'+
      '<div class="gx-opts" role="group" aria-label="Antworten">'+q.opts.map(function(o,i){return '<button type="button" class="gx-o" data-o="'+i+'" aria-disabled="false"><span class="gx-k">'+"ABCD".charAt(i)+'</span><span class="gx-t">'+esc(o.t)+'</span><span class="gx-m" aria-hidden="true"></span></button>';}).join("")+'</div>'+
      '<div class="gx-fb" id="gxFb" hidden role="status" aria-live="polite"></div>'+
      '<div class="gx-info" id="gxInfo" hidden></div>'+
      '<div class="xrow" style="margin-top:12px"><button type="button" class="btn key" id="gxNext" hidden>Weiter</button></div>'+
      '<div class="gx-live" id="gxLive"></div>'+
      '<div id="gxGwi"></div>';
    paintLive();
    if(GXF&&window.GWInfo)window.GWInfo.warm(lf);
    $("gxQ").focus({preventScroll:true});
    var rn=$("gxRun");rn.style.scrollMarginTop="84px";rn.scrollIntoView({block:"start"});
  }
  function answer(i){
    var r=S.run;if(!r||r.answered)return;r.answered=true;
    var q=r.qs[r.i],ok=q.opts[i].ok,right=q.opts.filter(function(o){return o.ok;})[0].t;
    if(ok){r.score++;if(!r.free&&(!window.GWDone||window.GWDone.add(gxId(q.t)))){GP.np++;saveProg();}}else r.wrong.push(q.t);SC("ans",!!ok);
    var wi=GP.w.indexOf(q.t.ek);if(ok){if(wi>-1)GP.w.splice(wi,1);}else if(wi<0){GP.w.push(q.t.ek);if(GP.w.length>300)GP.w.shift();}
    saveProg();
    [].forEach.call($("gxRun").querySelectorAll(".gx-o"),function(b,j){
      b.setAttribute("aria-disabled","true");var m=b.querySelector(".gx-m");
      if(q.opts[j].ok){b.classList.add("ok");m.textContent="✓";}
      else if(j===i){b.classList.add("bad");m.textContent="✗";}
      else b.classList.add("dim");
    });
    var g=$("gxGap"),sn=sentOf(q.t);g.textContent=(q.dir==="en"&&sn&&sn.indexOf("{}")===0)?cap(right):right;g.className="gx-gap ok";
    var fb=$("gxFb");fb.hidden=false;fb.className="gx-fb "+(ok?"ok":"bad");
    fb.innerHTML=(ok?'<b>✓ Richtig!</b> ':'<b>✗ Leider falsch.</b> Richtig ist: <b>'+esc(right)+'</b>. ')+'<br>'+esc(q.t.en)+' = '+esc(q.t.de)+'';
    paintInfo(q);
    var nx=$("gxNext");nx.hidden=false;nx.textContent=r.i+1>=r.qs.length?"Ergebnis anzeigen":"Weiter";nx.focus({preventScroll:true});$("gxRun").scrollIntoView({block:"start"});
  }
  /* ---- Lernfeld und Thema während der Übung wechseln (Leiste unter der Frage) ---- */
  function liveState(){
    var ks=Object.keys(S.sel).filter(function(k){return S.sel[k];}),tot=0;LFS.forEach(function(l){tot+=l.cats.length;});
    if(!ks.length||ks.length===tot)return {lf:"",tp:""};
    var li=+ks[0].split(":")[0];
    if(ks.every(function(k){return +k.split(":")[0]===li;})){
      if(ks.length===LFS[li].cats.length)return {lf:String(li),tp:""};
      if(ks.length===1)return {lf:String(li),tp:ks[0].split(":")[1]};
    }
    return {lf:"x",tp:""};
  }
  function paintLive(note){
    var box=$("gxLive");if(!box)return;var st=liveState(),one=st.lf!==""&&st.lf!=="x"?LFS[+st.lf]:null;
    box.innerHTML='<label for="gxLfL">Lernfeld</label><select id="gxLfL" title="Lernfeld wechseln">'+
      (st.lf==="x"?'<option value="x" selected>Eigene Auswahl (mehrere)</option>':'')+
      '<option value=""'+(st.lf===""?" selected":"")+'>Alle Lernfelder gemischt</option>'+
      LFS.map(function(l,li){return '<option value="'+li+'"'+(st.lf===String(li)?" selected":"")+'>'+esc(full(l))+'</option>';}).join("")+'</select>'+
      '<select id="gxTpL" title="Thema wechseln" aria-label="Thema"'+(one?"":" disabled")+'>'+
      (one?'<option value="">Alle Themen in '+esc(one.id)+'</option>'+one.cats.map(function(c,ci){return '<option value="'+ci+'"'+(st.tp===String(ci)?" selected":"")+'>'+esc(c.c)+'</option>';}).join(""):'<option value="">Alle Themen der Auswahl</option>')+'</select>'+
      '<span id="gxLiveNote" role="status" aria-live="polite">'+esc(note||"")+'</span>';
    if(note)setTimeout(function(){var n=$("gxLiveNote");if(n&&n.textContent===note)n.textContent="";},4000);
  }
  function liveSwap(){
    var r=S.run;if(!r||r.done){paintLive();return;}
    var from=r.i+(r.answered?1:0),rest=r.qs.length-from,entries=entriesOf();
    if(rest<=0){S.last={sel:Object.assign({},S.sel),pool:entries};paintLive("Gilt ab der nächsten Übung.");return;}
    var qs=build(entries,entries,rest,S.mode);
    if(!qs.length){paintLive("Für diese Auswahl gibt es zu wenige eindeutige Begriffe. Die Übung läuft mit den bisherigen Begriffen weiter.");return;}
    qsReady(qs,function(){
      if(S.run!==r||r.done)return;
      r.qs=r.qs.slice(0,from).concat(qs);r.label="";S.last={sel:Object.assign({},S.sel),pool:entries};
      if(!r.answered){showQ();paintLive("Neue Auswahl: ab dieser Frage.");}
      else{
        var c=$("gxCnt"),nx=$("gxNext");if(c)c.textContent="Frage "+(r.i+1)+" von "+r.qs.length;
        if(nx)nx.textContent=r.i+1>=r.qs.length?"Ergebnis anzeigen":"Weiter";
        paintLive("Gilt ab der nächsten Frage.");
      }
    });
  }
  panel.addEventListener("change",function(e){
    var t=e.target;if(!t||(t.id!=="gxLfL"&&t.id!=="gxTpL"))return;
    var lv=$("gxLfL").value,tv=t.id==="gxTpL"?t.value:"";if(lv==="x")return;
    S.sel={};
    if(lv!==""){var li=+lv;if(tv!=="")S.sel[li+":"+tv]=1;else LFS[li].cats.forEach(function(c,ci){S.sel[li+":"+ci]=1;});}
    reflect();liveSwap();
  });
  /* Erklärung nach der Antwort: im Vollbild die gemeinsame Erklär-Box (Englisch, Deutsch, Beispiel, YouTube, Mehr Infos), sonst die kurze Box */
  function gwiWord(t){var l=LFS[t.li];return {t:t.en,d:t.de,lf:l.id,c:l.cats[t.ci].c};}
  function paintInfo(q){
    var inf=$("gxInfo"),box=$("gxGwi");if(!inf||!box)return;
    if(GXF&&window.GWInfo){inf.hidden=true;inf.innerHTML="";window.GWInfo.show(box,gwiWord(q.t));}
    else{if(window.GWInfo)window.GWInfo.clear(box);inf.innerHTML=infoHTML(q);inf.hidden=false;}
  }
  function infoHTML(q){
    var de=q.dir==="de",t=q.t,l=LFS[t.li],cat=l.cats[t.ci];
    var cn=cat.c;if(de&&INFO&&INFO.cat&&INFO.cat[l.id]&&INFO.cat[l.id][t.ci])cn=INFO.cat[l.id][t.ci];
    var h='<h4>'+(de?"Kurz erklärt":"Quick info")+'</h4>';
    var def=INFO&&INFO.d&&INFO.d[t.ek];
    if(def&&def[de?1:0])h+='<p>'+esc(def[de?1:0])+'</p>';
    h+='<p><b>'+(de?"Thema":"Topic")+':</b> '+esc(cn)+' ('+esc(l.id)+')</p>';
    var also=[],seen={},k,c;
    [byEn[t.ek].c,byDe[t.dk].c].forEach(function(o){for(k in o){c=LFS[+k.split(":")[0]].id;if(c!==l.id&&!seen[c]){seen[c]=1;also.push(c);}}});
    if(also.length)h+='<p><b>'+(de?"Auch in":"Also in")+':</b> '+esc(also.slice(0,5).join(", "))+'</p>';
    var rel=[],rs={};rs[t.ek]=1;
    [1,-1,2,-2,3].forEach(function(o){var x=cat.t[t.ti+o];if(!x||rel.length>=3)return;var kk=K(x[0]);if(rs[kk])return;rs[kk]=1;rel.push(de?x[1]:x[0]);});
    if(rel.length)h+='<p><b>'+(de?"Verwandte Begriffe":"Related terms")+':</b> '+esc(rel.join(" · "))+'</p>';
    h+='<p><a href="'+esc(link(t.en))+'" target="_blank" rel="noopener noreferrer">'+(de?"Mehr Erklärung bei Duck.ai ↗":"More explanation on Duck.ai ↗")+'</a></p>';
    return h;
  }
  function next(){var r=S.run;r.i++;if(r.i>=r.qs.length)finish();else showQ();}
  function finish(){
    var r=S.run,N=r.qs.length,pct=Math.round(r.score/N*100);r.done=true;SC("fin");
    GP.rounds++;GP.q+=N;GP.ok+=r.score;if(pct>GP.best)GP.best=pct;saveProg();
    var msg=pct===100?"Perfekt! Alle Begriffe sitzen.":pct>=80?"Sehr gut! Nur noch wenige Begriffe zum Wiederholen.":pct>=50?"Gut gemacht. Mit den Fehlern unten kannst du gezielt weiterüben.":"Das ist ein Anfang. Wiederhole die Fehler und probiere es danach noch einmal.";
    $("gxRun").innerHTML='<div class="gx-bar" aria-hidden="true"><span style="width:100%"></span></div><p class="gx-lab" style="margin-top:4px">Ergebnis</p><p class="gx-score">'+r.score+' von '+N+' richtig ('+pct+' %)</p><p>'+msg+'</p>'+
      (r.wrong.length?'<p class="gx-lab">Diese Begriffe solltest du wiederholen</p><ul class="gx-miss">'+r.wrong.map(function(t){return '<li><b>'+esc(t.en)+'</b> = '+esc(t.de)+'<a href="'+esc(link(t.en))+'" target="_blank" rel="noopener noreferrer">Duck.ai ↗</a></li>';}).join("")+'</ul>':'')+
      '<div class="xrow" style="margin-top:16px"><button type="button" class="btn key" id="gxAgain">Neue Übung (gleiche Auswahl)</button>'+(r.wrong.length?'<button type="button" class="btn" id="gxRedo">Nur Fehler wiederholen</button>':'')+'<button type="button" class="btn" id="gxBack2">Auswahl ändern</button></div>';
    panel.scrollIntoView({block:"start"});
  }
  panel.addEventListener("keydown",function(e){
    var r=S.run;if(!r||r.done||r.answered||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.target&&e.target.tagName==="SELECT")return;
    var i="1234".indexOf(e.key);if(i<0)i="abcd".indexOf(e.key.toLowerCase());
    if(i>-1&&e.key.length===1&&r.qs[r.i]&&i<r.qs[r.i].opts.length){e.preventDefault();answer(i);}
  });
  reflect();gxReady=true;paintStat();
}

/* ---------- Fachwortschatz ---------- */
INIT.lexicon=function(){
  var root=$("xLexicon");
  if(!$("lxStyle")){var s=document.createElement("style");s.id="lxStyle";s.textContent=
  ".lx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;margin:10px 0 0}"+
  ".lx-c{position:relative;display:flex}.lx-c .lx-i{flex:1;min-width:0;padding-right:46px}"+
  ".lx-spk{position:absolute;top:7px;right:7px;width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;padding:0;border-radius:50%;border:1px solid var(--line);background:var(--surface);color:var(--accent);cursor:pointer}"+
  ".lx-lf .lx-spk{background:var(--bg)}.lx-spk svg{width:18px;height:18px}"+
  ".lx-spk:hover,.lx-spk:focus-visible,.lx-spk[aria-pressed=true]{border-color:var(--accent);outline:none;background:var(--accent);color:var(--accent-ink)}"+
  ".lx-i{display:flex;flex-direction:column;gap:2px;min-height:48px;padding:9px 12px;background:var(--surface);border:1px solid var(--line);border-radius:10px;color:var(--text);text-decoration:none;overflow-wrap:anywhere}"+
  ".lx-i:hover,.lx-i:focus-visible{border-color:var(--accent);outline:none}"+
  ".lx-i b{font-weight:600;font-size:15.5px;line-height:1.3}"+
  ".lx-i:hover b,.lx-i:focus-visible b{color:var(--accent)}"+
  ".lx-i span{font-size:13.5px;color:var(--muted);line-height:1.3}"+
  ".lx-i .lx-tag{font:500 11px var(--mono);color:var(--accent);letter-spacing:.06em}"+
  ".lx-hide .lx-i span.lx-de{visibility:hidden}.lx-hide .lx-i:hover span.lx-de,.lx-hide .lx-i:focus-visible span.lx-de{visibility:visible}"+
  ".lx-lf{margin:10px 0;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:4px 14px 12px}"+
  ".lx-lf>summary{cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:10px 0;font-weight:600}"+
  ".lx-lf>summary::-webkit-details-marker{display:none}"+
  ".lx-lf>summary:before{content:'\\25B8';color:var(--accent)}.lx-lf[open]>summary:before{content:'\\25BE'}"+
  ".lx-lf>summary .badge{margin-left:auto}"+
  ".lx-lf .lx-i{background:var(--bg)}"+
  ".lx-feat .ft{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:8px 0 4px;overflow-wrap:anywhere}.lx-feat .ft .badge{margin-left:0}"+
  ".lx-feat .fde{margin:0 0 14px;font-size:clamp(17px,2.2vw,20px);line-height:1.4;color:var(--text)}.lx-feat .fde small{display:block;margin-top:2px;font:500 12.5px var(--mono);color:var(--muted)}"+
  ".lx-feat .lx-spk{position:static;flex:none;width:40px;height:40px;background:var(--bg)}.lx-feat .lx-spk svg{width:20px;height:20px}"+
  ".lx-feat .gwi{margin:0;background:var(--bg)}.lx-feat .gwi-term,.lx-feat .gwi-meta{display:none}.lx-feat .gwi-links{margin-left:auto}"+
  "@media (max-width:720px){.ftip.lx-feat{padding:16px 14px}}"+
  ".lx-cat{font:600 12px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin:16px 0 0}"+
  ".lx-az{display:flex;flex-wrap:wrap;gap:4px;margin:10px 0 0}"+
  ".lx-az button{min-width:34px;min-height:34px;padding:4px 8px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--text);font:500 14px var(--body);cursor:pointer}"+
  ".lx-az button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}"+
  ".lx-az button:disabled{opacity:.35;cursor:default}"+
  ".lx-more{display:block;margin:14px auto 0}";
  document.head.appendChild(s);}
  function link(t){return "https://duck.ai/?q="+encodeURIComponent("Erkläre den IT-Fachbegriff \""+t+"\" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Verwende einfache Sätze, bleibe fachlich korrekt und füge in jeder Sprache einen kurzen Beispielsatz hinzu.");}
  J("lexicon.json").then(function(D){
    var LFS=D.lfs,ALL=[],AZ={},LETTERS="ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    LFS.forEach(function(l,li){l.n=0;l.cats.forEach(function(c){c.t.forEach(function(t){l.n++;});});});
    var map=Object.create(null);
    LFS.forEach(function(l){l.cats.forEach(function(c){c.t.forEach(function(t){var k=t[0].toLowerCase();var e=map[k];if(!e){e={en:t[0],de:t[1],lf:[],q:norm(t[0]+" "+t[1])};map[k]=e;ALL.push(e);}if(e.lf.indexOf(l.id)<0)e.lf.push(l.id);});});});
    ALL.sort(function(a,b){return a.en.toLowerCase().localeCompare(b.en.toLowerCase(),"en");});
    function first(e){var c=e.en.charAt(0).toUpperCase();return /[A-Z]/.test(c)?c:"#";}
    ALL.forEach(function(e){var f=first(e);(AZ[f]=AZ[f]||[]).push(e);});
    var st={q:"",lf:"*",view:"lf",az:"A",show:60,de:true};
    var total=ALL.length;
    var lfOpts='<option value="*">Alle Lernfelder</option>'+LFS.map(function(l){return '<option value="'+esc(l.id)+'">'+esc(l.id==="BM"||l.id==="ZQ"?l.name:l.id+": "+l.name)+" ("+l.n+')</option>';}).join("");
    root.innerHTML='<div id="lxFeat"></div><p class="hint"><b>'+total.toLocaleString("de-AT")+' Fachbegriffe</b> aus allen Lernfeldern, jeweils mit deutscher Übersetzung. Mit dem Lautsprecher-Symbol hörst du die Aussprache. Klicke auf einen Begriff: Duck.ai öffnet sich in einem neuen Tab und erklärt ihn kurz auf Englisch und Deutsch (A2–B1). Die Begriffsliste wächst weiter.</p>'+
    searchBox("lxQ","Begriff suchen (Englisch oder Deutsch), z. B. subnet, Firewall, backup")+
    '<div class="xrow"><label class="hint" style="margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:6px;max-width:100%">Lernfeld <select id="lxLf" aria-label="Lernfeld wählen" style="min-width:0;max-width:100%;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:7px 10px;font-size:14px">'+lfOpts+'</select></label>'+
    seg("lxView",[["lf","Nach Lernfeld"],["az","A–Z"]],"lf")+
    '<label class="chk"><input type="checkbox" id="lxDe" checked> Deutsch zeigen</label><button type="button" class="btn" id="lxRand">Zufällige Begriffe</button></div>'+
    '<div id="lxAz" class="lx-az" hidden></div><p class="hint" id="lxCnt" role="status" aria-live="polite"></p><div id="lxOut"></div>';
    var TTS=("speechSynthesis" in window)&&("SpeechSynthesisUtterance" in window);
    var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
    function item(e,tag){var a='<a class="lx-i" href="'+esc(link(e.en))+'" target="_blank" rel="noopener noreferrer" title="Bei Duck.ai erklären lassen: '+esc(e.en)+'"><b>'+esc(e.en)+'</b><span class="lx-de">'+esc(e.de)+'</span>'+(tag?'<span class="lx-tag">'+esc(e.lf.join(" · "))+'</span>':'')+'</a>';
      if(!TTS)return a;
      return '<div class="lx-c">'+a+'<button type="button" class="lx-spk" data-say="'+esc(e.en)+'" aria-pressed="false" aria-label="Aussprache anhören: '+esc(e.en)+'" title="Aussprache anhören (US-Englisch)">'+SPK+'</button></div>';}
    function sayText(t){return t.replace(/\s*\/\s*/g," ").replace(/&/g," and ").replace(/[()]/g," ").replace(/\s+/g," ").trim();}
    var voice=null,curBtn=null;
    function pickVoice(){var vs=speechSynthesis.getVoices()||[];var c=vs.filter(function(v){return /^en[-_]US/i.test(v.lang);});voice=c.filter(function(v){return v.localService===false||/google|natural|samantha|aria/i.test(v.name);})[0]||c[0]||vs.filter(function(v){return /^en/i.test(v.lang);})[0]||null;}
    if(TTS){pickVoice();if(speechSynthesis.addEventListener)speechSynthesis.addEventListener("voiceschanged",pickVoice);}
    function speak(btn){
      var same=btn===curBtn&&btn.getAttribute("aria-pressed")==="true";
      speechSynthesis.cancel();
      if(curBtn){curBtn.setAttribute("aria-pressed","false");curBtn=null;}
      if(same)return;
      var u=new SpeechSynthesisUtterance(sayText(btn.getAttribute("data-say")));
      u.lang="en-US";u.rate=.85;if(voice)u.voice=voice;
      function done(){if(curBtn===btn){btn.setAttribute("aria-pressed","false");curBtn=null;}}
      u.onend=done;u.onerror=done;
      curBtn=btn;btn.setAttribute("aria-pressed","true");
      speechSynthesis.speak(u);
    }
    /* Hervorgehobener Begriff: bei jedem Laden ein zufälliger Lernfeld-Begriff, Würfel zeigt den nächsten */
    var FEAT=[];LFS.forEach(function(l,li){l.cats.forEach(function(c,ci){c.t.forEach(function(t,ti){FEAT.push([li,ci,ti]);});});});
    var FDK=window.GWDice&&FEAT.length?window.GWDice.deck(FEAT.length):null;
    function featDraw(i){
      var box=$("lxFeat");if(!box||!FDK)return;var f=FEAT[i],l=LFS[f[0]],c=l.cats[f[1]],t=c.t[f[2]];
      box.innerHTML='<section class="ftip lx-feat" aria-label="Hervorgehobener Begriff"><div class="fhd"><div class="fk">⭐ Hervorgehobener Begriff</div>'+window.GWDice.btn()+'</div>'+
        '<p class="ft"><span lang="en">'+esc(t[0])+'</span>'+(TTS?'<button type="button" class="lx-spk" data-say="'+esc(t[0])+'" aria-pressed="false" aria-label="Aussprache anhören: '+esc(t[0])+'" title="Aussprache anhören (US-Englisch)">'+SPK+'</button>':'')+'<span class="badge">'+esc(l.id)+'</span></p>'+
        '<p class="fde" lang="de">= '+esc(t[1])+'<small lang="en">'+esc(l.id==="BM"||l.id==="ZQ"?l.name:l.id+": "+l.name)+' · '+esc(c.c)+'</small></p>'+
        '<div id="lxFeatInfo"></div></section>';
      if(window.GWInfo)window.GWInfo.show($("lxFeatInfo"),{t:t[0],d:t[1],lf:l.id,c:c.c});
      else $("lxFeatInfo").innerHTML='<p style="margin:0"><a href="'+esc(link(t[0]))+'" target="_blank" rel="noopener noreferrer">Erklärung bei Duck.ai ↗</a></p>';
    }
    if(FDK){featDraw(FDK.cur());$("lxFeat").addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button[data-dice]");if(!b)return;if(TTS)speechSynthesis.cancel();curBtn=null;featDraw(FDK.next());var db=$("lxFeat").querySelector(".fdice");if(db)db.focus();});}
    function flat(list,tag){
      var shown=list.slice(0,st.show);
      return '<div class="lx-grid">'+shown.map(function(e){return item(e,tag);}).join("")+'</div>'+(list.length>shown.length?'<button type="button" class="btn key lx-more" id="lxMore">Mehr anzeigen ('+(list.length-shown.length).toLocaleString("de-AT")+' weitere)</button>':'');
    }
    function pool(){return ALL.filter(function(e){return(st.lf==="*"||e.lf.indexOf(st.lf)>-1)&&(!st.q||e.q.indexOf(st.q)>-1);});}
    function lfBody(l){return l.cats.map(function(c){return '<h3 class="lx-cat">'+esc(c.c)+' · '+c.t.length+'</h3><div class="lx-grid">'+c.t.map(function(t){return item({en:t[0],de:t[1],lf:[l.id]},false);}).join("")+'</div>';}).join("");}
    function draw(){
      var out=$("lxOut"),cnt=$("lxCnt"),azb=$("lxAz");
      root.classList.toggle("lx-hide",!st.de);
      var azOn=st.view==="az"&&!st.q;azb.hidden=!azOn;
      if(st.q||(st.view==="az")){
        var list;
        if(st.q)list=pool();
        else{list=(AZ[st.az]||[]).filter(function(e){return st.lf==="*"||e.lf.indexOf(st.lf)>-1;});}
        if(azOn){azb.innerHTML=LETTERS.concat(["#"]).map(function(L){var n=(AZ[L]||[]).filter(function(e){return st.lf==="*"||e.lf.indexOf(st.lf)>-1;}).length;return '<button type="button" data-l="'+L+'" aria-pressed="'+(L===st.az)+'"'+(n?'':' disabled')+'>'+L+'</button>';}).join("");}
        cnt.textContent=list.length.toLocaleString("de-AT")+(list.length===1?" Begriff":" Begriffe")+(st.q?" gefunden":(azOn?" unter „"+st.az+"“":""));
        out.innerHTML=list.length?flat(list,true):'<p class="empty">Keine Treffer. Versuche einen anderen Suchbegriff oder ein anderes Lernfeld.</p>';
      }else{
        var ls=LFS.filter(function(l){return st.lf==="*"||l.id===st.lf;});
        cnt.textContent=(st.lf==="*"?total.toLocaleString("de-AT")+" Begriffe in "+ls.length+" Bereichen (einzelne Begriffe können in mehreren Lernfeldern vorkommen)":ls[0].n+" Begriffe");
        out.innerHTML=ls.map(function(l){return '<details class="lx-lf" data-id="'+esc(l.id)+'"'+(ls.length===1?' open':'')+'><summary><span>'+esc(l.id==="BM"||l.id==="ZQ"?l.name:l.id+": "+l.name)+'</span><span class="badge">'+l.n+' Begriffe</span></summary><div class="lx-body">'+(ls.length===1?lfBody(l):'')+'</div></details>';}).join("");
      }
    }
    $("lxQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());st.show=60;draw();});
    $("lxLf").addEventListener("change",function(e){st.lf=e.target.value;st.show=60;draw();});
    $("lxDe").addEventListener("change",function(e){st.de=e.target.checked;draw();});
    bindSeg("lxView",function(v){st.view=v;st.show=60;draw();});
    $("lxAz").addEventListener("click",function(e){var b=e.target.closest("button[data-l]");if(!b||b.disabled)return;st.az=b.getAttribute("data-l");st.show=60;draw();});
    $("lxRand").addEventListener("click",function(){var r=shuffle(pool()).slice(0,12);$("lxCnt").textContent="12 zufällige Begriffe";$("lxAz").hidden=true;$("lxOut").innerHTML='<div class="lx-grid">'+r.map(function(e){return item(e,true);}).join("")+'</div>';});
    root.addEventListener("click",function(e){
      var sp=e.target.closest&&e.target.closest(".lx-spk");
      if(sp){e.preventDefault();speak(sp);return;}
      if(e.target.id==="lxMore"){st.show+=120;draw();}
    });
    root.addEventListener("toggle",function(e){var d=e.target;if(d.classList&&d.classList.contains("lx-lf")&&d.open){var b=d.querySelector(".lx-body");if(b&&!b.firstChild){var l=LFS.filter(function(x){return x.id===d.getAttribute("data-id");})[0];b.innerHTML=lfBody(l);}}},true);
    draw();
    lxGap(root,LFS,link);
  }).catch(function(){root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden. Bitte Seite neu laden.</p>';});
};

/* ---------- Präsentieren ---------- */
function pbCss(){
  if(document.getElementById("pbCss"))return;var cs=document.createElement("style");cs.id="pbCss";cs.textContent=
  "#pbTop{scroll-margin-top:84px}"+
  ".pb-bar{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:flex-end;margin-top:12px}"+
  ".pb-sel{display:flex;flex-direction:column;gap:6px;flex:1 1 320px;min-width:0;font:600 12px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}"+
  ".pb-sel select{width:100%;min-height:50px;padding:0 12px;border:1px solid var(--accent);border-radius:12px;background:var(--surface);color:var(--text);font:500 16px var(--body);letter-spacing:0;text-transform:none}"+
  ".pb-opt{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin:14px 0 0}"+
  ".pb-h{margin:24px 0 10px;padding-left:12px;border-left:3px solid var(--accent)}"+
  ".pb-h small{display:block;font:500 12px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}"+
  ".pb-h b{display:block;font:600 20px/1.3 var(--display);margin-top:2px}"+
  ".pb-h span{display:block;color:var(--muted);font-size:14.5px}"+
  ".pb-list{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--surface)}"+
  ".pb-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 14px;align-items:center;padding:12px 14px;border-top:1px solid var(--line)}"+
  ".pb-row:first-child{border-top:0}.pb-row:hover{background:#142130}"+
  ".pb-en{display:block;font-weight:600;font-size:16px;line-height:1.4;overflow-wrap:anywhere}"+
  ".pb-de{display:block;margin-top:3px;color:var(--muted);font-size:14.5px;line-height:1.45;overflow-wrap:anywhere}"+
  ".pb.nod .pb-de{display:none}"+
  ".pb-a{display:flex;gap:6px;align-items:center}"+
  ".pb-b{display:inline-flex;align-items:center;justify-content:center;min-width:38px;min-height:38px;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:500 13px var(--body);cursor:pointer;white-space:nowrap}"+
  ".pb-b:hover,.pb-b:focus-visible{border-color:var(--accent);color:var(--accent)}"+
  ".pb-b svg{width:18px;height:18px;display:block}"+
  ".pb-fav{font-size:19px;line-height:1;padding:0}"+
  ".pb-fav[aria-pressed=true],.pb-fav[aria-pressed=true]:hover{color:#FFD166;border-color:#FFD166}"+
  ".pb-nav{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-top:14px}"+
  ".pb-nav .ltback:disabled{opacity:.35;cursor:default;pointer-events:none}"+
  "@media (max-width:720px){.pb-row{grid-template-columns:minmax(0,1fr)}.pb-nav .ltback{flex:1 1 100%;text-align:left}}"+
  "@media (pointer:coarse){.pb-b{min-width:44px;min-height:44px}}";
  document.head.appendChild(cs);
}
function praesLib(root,P){
  pbCss();
  var C=P.cats,N=C.length,total=0,groups=[],KF="itgw-pb-fav",fav=new Set(sget(KF,[])),st={c:"0",q:"",de:sget("itgw-pb-de",true)!==false};
  var TTS=("speechSynthesis" in window)&&("SpeechSynthesisUtterance" in window);
  var SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  C.forEach(function(c,i){total+=c[3].length;var g=groups[groups.length-1];if(!g||g[0]!==c[0]){g=[c[0],[]];groups.push(g);}g[1].push(i);});
  function favLbl(){return "★ Meine Auswahl ("+fav.size+")";}
  root.innerHTML='<h2 class="sec" id="pbTop">Phrasen-Bibliothek: Redemittel für Präsentationen</h2>'+
  '<p class="hint">'+total+' Redemittel in '+N+' Schritten, geordnet nach dem Ablauf einer Präsentation: vom Einstieg über den Hauptteil und den Schluss bis zur Fragerunde. Wähle eine Phase aus oder suche nach einem Wort. Mit dem Stern stellst du dir deine eigene Auswahl für deine Präsentation zusammen.</p>'+
  '<div class="pb'+(st.de?'':' nod')+'" id="pbBox"><div class="pb-bar"><label class="pb-sel" for="pbSel">Phase der Präsentation<select id="pbSel">'+
    '<option value="*">Alle Phasen ('+total+')</option><option value="fav">'+favLbl()+'</option>'+
    groups.map(function(g){return '<optgroup label="'+esc(g[0])+'">'+g[1].map(function(i){return '<option value="'+i+'">'+(i+1)+' · '+esc(C[i][1])+' ('+C[i][3].length+')</option>';}).join("")+'</optgroup>';}).join("")+
  '</select></label></div>'+
  searchBox("pbQ","In allen Phasen suchen, z. B. question, slide, Thema …")+
  '<div class="pb-opt"><label class="chk"><input type="checkbox" id="pbDe"'+(st.de?' checked':'')+'> Deutsche Übersetzung anzeigen</label>'+
    ext(P.links.quizlet,"Karteikarten (Quizlet)")+ext(docUrl(P.links.doc),"Liste als Dokument")+'</div>'+
  '<p class="hint" id="pbCnt" aria-live="polite"></p><div id="pbOut"></div></div>';
  var sel=$("pbSel"),out=$("pbOut"),cnt=$("pbCnt");sel.value=st.c;
  function row(p){var on=fav.has(p[0]),e=esc(p[0]);
    return '<div class="pb-row"><div><span class="pb-en" lang="en">'+e+'</span><span class="pb-de">'+esc(p[1])+'</span></div><div class="pb-a">'+
    (TTS?'<button type="button" class="pb-b pb-say" data-say="'+e+'" aria-label="Anhören: '+e+'" title="Anhören (US-Englisch)">'+SPK+'</button>':'')+
    '<button type="button" class="pb-b pb-cp" data-cp="'+e+'" title="Englische Phrase kopieren">Kopieren</button>'+
    '<button type="button" class="pb-b pb-fav" data-fav="'+e+'" aria-pressed="'+on+'" aria-label="Für meine Auswahl merken: '+e+'" title="Für meine Auswahl merken">'+(on?'★':'☆')+'</button></div></div>';}
  function block(i,list){var c=C[i];return '<div class="pb-cc"><div class="pb-h"><small>'+esc(c[0])+' · Schritt '+(i+1)+' von '+N+'</small><b>'+esc(c[1])+'</b><span lang="en">'+esc(c[2])+'</span></div><div class="pb-list">'+list.map(row).join("")+'</div></div>';}
  function pick(fn){var h="",n=0;C.forEach(function(c,i){var l=c[3].filter(fn);if(l.length){n+=l.length;h+=block(i,l);}});return [h,n];}
  function draw(){
    var r,h="";
    if(st.q){r=pick(function(p){return norm(p[0]+" "+p[1]).indexOf(st.q)>-1;});cnt.textContent=r[1]+(r[1]===1?" Treffer":" Treffer")+" in allen Phasen";h=r[0]||'<p class="empty">Keine Treffer. Versuche ein anderes Wort, auf Englisch oder Deutsch.</p>';}
    else if(st.c==="*"){r=pick(function(){return true;});cnt.textContent="Alle "+total+" Redemittel in der Reihenfolge einer Präsentation";h=r[0];}
    else if(st.c==="fav"){r=pick(function(p){return fav.has(p[0]);});cnt.textContent=r[1]+" gemerkte Redemittel. Sie bleiben nur in diesem Browser gespeichert.";
      h=r[1]?'<div class="pb-opt"><button type="button" class="btn key" id="pbCopyAll" style="cursor:pointer">Auswahl kopieren</button></div>'+r[0]:'<p class="empty">Noch keine Auswahl. Tippe bei einem Redemittel auf den Stern (☆), um es hier zu sammeln.</p>';}
    else{var i=+st.c;cnt.textContent="";h=block(i,C[i][3])+'<div class="pb-nav"><button type="button" class="ltback" data-go="'+(i-1)+'"'+(i?'':' disabled')+'>← '+(i?esc(C[i-1][1]):'Zurück')+'</button><button type="button" class="ltback" data-go="'+(i+1)+'"'+(i<N-1?'':' disabled')+'>'+(i<N-1?'Weiter: '+esc(C[i+1][1]):'Ende')+' →</button></div>';}
    out.innerHTML=h;
  }
  function say(t){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t.replace(/\s*…\s*/g,", ").replace(/^, |, $/g,"").replace(/, ([?.!,])/g,"$1"));u.lang="en-US";u.rate=.92;
    var v=(speechSynthesis.getVoices()||[]).filter(function(x){return /^en[-_]US/i.test(x.lang);})[0];if(v)u.voice=v;speechSynthesis.speak(u);}catch(e){}}
  sel.addEventListener("change",function(){st.c=sel.value;draw();});
  $("pbQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());draw();});
  $("pbDe").addEventListener("change",function(e){st.de=e.target.checked;sset("itgw-pb-de",st.de);$("pbBox").classList.toggle("nod",!st.de);});
  out.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("button");if(!b)return;
    if(b.hasAttribute("data-say")){say(b.getAttribute("data-say"));return;}
    if(b.hasAttribute("data-cp")){copy(b.getAttribute("data-cp"),b);return;}
    if(b.hasAttribute("data-fav")){var k=b.getAttribute("data-fav");if(fav.has(k))fav.delete(k);else fav.add(k);sset(KF,Array.from(fav));sel.options[1].textContent=favLbl();
      if(st.c==="fav"&&!st.q)draw();else{var on=fav.has(k);b.setAttribute("aria-pressed",on);b.textContent=on?"★":"☆";}return;}
    if(b.hasAttribute("data-go")){st.c=b.getAttribute("data-go");sel.value=st.c;draw();var t=$("pbTop");if(t&&t.scrollIntoView)t.scrollIntoView();return;}
    if(b.id==="pbCopyAll"){var L=[];C.forEach(function(c){var l=c[3].filter(function(p){return fav.has(p[0]);});if(l.length){L.push(c[2].toUpperCase());l.forEach(function(p){L.push("- "+p[0]);});L.push("");}});copy(L.join("\n").trim(),b);}
  });
  draw();
}
INIT.praesentieren=function(){
  var root=$("xPraes");
  Promise.all([J("pages-data.json"),J("praes-phrases.json").catch(function(){return null;})]).then(function(A){var R=A[0].research,P=A[1];
    root.innerHTML='<p class="hint pd-info">Die fertigen Präsentationen aus dem Themenpool (PDF, PowerPoint, Website) findest du unter <a href="#praesentationen">Kursinfos › Folien</a>. Wie du eine eigene Recherche vorbereitest, steht auf der Seite <a href="#recherche">Recherche</a>.</p>'+
    '<div class="pd-cards"><section class="pd-card pd-c1"><h2 class="sec">Ablauf: von der Recherche zur Präsentation</h2><ol class="xsteps">'+R.steps.slice(5).map(function(s){return '<li><b>'+esc(s[0].replace(/^\d · /,""))+'</b><br>'+esc(s[1])+'</li>';}).join("")+'</ol></section>'+
    '<section class="pd-card pd-c2"><h2 class="sec">Präsentationstipps</h2><ul class="xul">'+R.tips.map(function(t){return '<li>'+esc(t)+'</li>';}).join("")+'</ul></section>'+
    '<section class="pd-card pd-c3"><h2 class="sec">Checkliste vor der Präsentation</h2><div id="rcChk"></div></section></div><div id="pbLib"></div>';
    var items=["Thema ist klar eingegrenzt","Mindestens drei Quellen selbst geprüft","Fachbegriffe mit Übersetzung notiert","Folien: eine Idee pro Folie","Laut geübt und Zeit gestoppt","Quellenfolie am Ende","Zwei mögliche Fragen vorbereitet"],k="itgw-rchk",s=new Set(sget(k,[]));
    $("rcChk").innerHTML=items.map(function(t,i){return '<label class="chk xchk"><input type="checkbox" data-tk="rc-'+i+'" data-tkt="Checkliste: Punkt geprüft" title="Abhaken: einmal 5 Punkte" data-i="'+i+'"'+(s.has(i)?" checked":"")+'> '+esc(t)+'</label>';}).join("");
    $("rcChk").addEventListener("change",function(e){var i=+e.target.getAttribute("data-i");if(e.target.checked)s.add(i);else s.delete(i);sset(k,Array.from(s));});
    if(P&&P.cats)praesLib($("pbLib"),P);
  }).catch(function(){root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden. Bitte Seite neu laden.</p>';});
};

/* ---------- Archiv-Kollokationen (Notizen) ---------- */
INIT.archiv=function(){
  var root=$("xArchiv");
  Promise.all([J("collos.json"),J("archive.json"),J("collos-2026.json")]).then(function(R){
    var N=R[2],OLD=R[0],A=R[1],srcs=[],DOCS={};
    var C=N.i.map(function(x){var d=N.d[x[2]];return [x[0],x[1],"",d[1],d[0]];}).concat(OLD);
    N.d.forEach(function(d){srcs.push(d[1]);});OLD.forEach(function(x){if(srcs.indexOf(x[3])<0)srcs.push(x[3]);});
    var st={q:"",s:"*"},known=new Set(sget("itgw-co-known",[])),total=A.reduce(function(n,g){return n+g.d.length;},0);
    root.innerHTML='<p class="disc"><b>Archiv:</b> Diese Materialien stammen aus früheren Gruppen und sind getrennt von den Notizen deines aktuellen Kurses. Sie sind für alle Lernenden nützlich.</p>'+
    '<h2 class="xh3">IT-Kollokationen aus früheren Kursen · Karteikarten</h2><p class="hint">'+C.length+' Kollokationen aus den Unterrichtsnotizen von 2025 und 2026. Zu jedem Eintrag gibt es einen Link zum Notizen-Dokument (Beispielsätze gibt es nur bei den Einträgen von 2025).</p>'+
    searchBox("coQ","Kollokation suchen, z. B. update, Server, einrichten …")+
    '<div class="xrow"><select id="coSrc" aria-label="Notizen-Dokument wählen"><option value="*">Alle Notizen</option>'+srcs.map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>';}).join("")+'</select><button type="button" class="btn key" id="coCards">Karteikarten üben</button></div><div id="coQuiz"></div><div id="coFlash" hidden></div><p class="hint" id="coCnt"></p><div id="coList" class="xtab"></div>'+
    '<h2 class="xh3">Notizen früherer Gruppen ('+total+' Dokumente)</h2><p class="hint">Die Dokumente sind nach Monat geordnet. Notizen von 2020 bis 2021 haben noch ein anderes Format (ganze Sätze). Daraus entstehen später Kollokationen und Lernkarteien.</p><div id="coDocs"></div>'+
    '<h2 class="xh3">Lernkarteien und Quizze zu früheren Gruppen</h2><div class="xlinks"><div class="xlk"><b>Quizlet-Sets</b><br><span class="btn off">folgt</span></div><div class="xlk"><b>Punkte-Quizze</b><br><button type="button" class="btn key" id="coQz2">Quiz starten</button></div><div class="xlk"><b>Kollokationen als Dokument</b><br><span class="btn off">folgt</span></div></div>';
    $("coDocs").innerHTML=A.map(function(g){return '<details class="course"><summary><b>'+esc(g.g)+'</b> <span class="badge">'+g.d.length+'</span></summary><div class="xitems">'+g.d.map(function(d){return '<div class="xdl"><span>'+esc(d[0])+'</span>'+'<a class="btn" href="'+esc(docUrl(d[1]))+'" target="_blank" rel="noopener" aria-label="Notizen: '+esc(d[0])+'">Notizen ↗</a>'+'</div>';}).join("")+'</div></details>';}).join("");
    function L(){return C.filter(function(x){return(st.s==="*"||x[3]===st.s)&&(!st.q||(x._n||(x._n=norm(x[0]+" "+x[1]+" "+x[2]))).indexOf(st.q)>-1);});}
    /* Punkte-Quiz zu den Kollokationen (31.12.2026): deutscher Ausdruck -> welcher englische? Falsche Antworten aus demselben Notizen-Dokument, möglichst mit demselben ersten Wort.
       Fenster: quizbox.js. Punkte: koProg1 (Rangliste "ko" = Kollokationen). Kennung je englischem Ausdruck ("ko|…"), jeder Ausdruck zählt einmal, auch wenn er in mehreren Dokumenten steht.
       Ein Dokument gewählt: alle seine Ausdrücke. Alle Notizen oder Suche: bis zu 300 offene Ausdrücke je Fenster (die Sammlung ist zu groß für ein Fenster). Knopf im aktuellen Kurs: [data-koq=Dokument]. */
    function koPrep(x){if(x._e==null){x._e=norm(x[0]);x._d=norm(x[1]);x._f=x._e.split(" ")[0];}return x;}
    function koId(x){return x._k||(x._k=window.GWDone?window.GWDone.id("ko|"+x[0],""):"");}
    function koList(items,pool,max){var by={},out=[],seenQ={};pool.forEach(function(y){koPrep(y);(by[y._f]||(by[y._f]=[])).push(y);});
      shuffle(items.slice()).some(function(x){koPrep(x);if(seenQ[x._e])return false;seenQ[x._e]=1;var seen={},d=[],c=shuffle((by[x._f]||[]).slice(0,400)),i,y;seen[x._e]=1;
        for(i=0;i<c.length&&d.length<3;i++){y=c[i];if(!seen[y._e]&&y._d!==x._d){seen[y._e]=1;d.push(y[0]);}}
        for(i=0;i<200&&d.length<3;i++){y=pool[Math.floor(Math.random()*pool.length)];if(!seen[y._e]&&y._d!==x._d){seen[y._e]=1;d.push(y[0]);}}
        if(d.length===3)out.push({h:1,k:"ko|"+x[0],q:'<span lang="de">Wie sagst du das auf Englisch?<br><b>'+esc(x[1])+'</b></span>',o:[esc(x[0])].concat(d.map(esc)),a:0,de:true,e:esc(x[0]+" = "+x[1])+(x[2]?'<br><span lang="en">'+esc(x[2])+'</span>':'')});
        return max&&out.length>=max;});
      return out;}
    function koOpen(items,title,id){if(!window.GWBox||!items.length)return;var one=items.length<=2500,dn=window.GWDone,open=dn?items.filter(function(x){return!dn.has(koId(x));}):items;
      var list=one?koList(items,items,0):koList(open.length?open:items,items,300);
      window.GWBox.open({title:title,kick:"Kollokationen aus dem Unterricht",list:list,id:id,pk:"koProg1",done:koPaint});}
    function koPaint(){var h=$("coQuiz");if(!h)return;var l=L(),dn=window.GWDone,n=0;if(dn)l.forEach(function(x){if(dn.has(koId(x)))n++;});
      h.innerHTML=window.GWBox&&l.length>=4?'<div class="qb-bar"><button type="button" class="btn key" id="coQz">'+(dn&&n>=l.length?"Ohne Punkte wiederholen":"Quiz mit Punkten starten")+'</button><span>'+(dn?dn.of(n,l.length,"Kollokationen"):l.length+" Kollokationen")+' · 10 Punkte je richtiger Antwort, jede Kollokation zählt einmal</span></div>':'';
      var b=$("coQz");if(b)b.onclick=function(){koOpen(L(),st.s==="*"&&!st.q?"Kollokationen: alle Notizen":"Kollokationen · "+(st.s==="*"?"Suche":st.s),"ko-"+(st.s==="*"?"alle":st.s.replace(/[^A-Za-z0-9]+/g,"-")));};}
    $("coQz2").onclick=function(){var b=$("coQz");if(b){b.scrollIntoView({block:"center"});b.click();}};
    Array.prototype.forEach.call(document.querySelectorAll("[data-koq]"),function(b){var its=C.filter(function(x){return x[4]===b.getAttribute("data-koq");});if(its.length<4||!window.GWBox)return;b.hidden=false;
      b.onclick=function(){koOpen(its,"Kollokationen · "+its[0][3],"ko-"+its[0][3].replace(/[^A-Za-z0-9]+/g,"-"));};});
    function render(){koPaint();var l=L();$("coCnt").textContent=l.length+" Einträge · "+known.size+" gelernt";$("coList").innerHTML=l.slice(0,150).map(function(x){return '<div class="xph xco'+(known.has(x[0])?' done':'')+'"><span class="xe">'+esc(x[0])+'</span><span class="xd">'+esc(x[1])+'<br><small>'+(x[2]?esc(x[2])+' · ':'')+'<a href="'+esc(docUrl(x[4]))+'" target="_blank" rel="noopener" aria-label="Notizen öffnen: '+esc(x[3])+'">Notizen '+esc(x[3])+' ↗</a></small></span><label class="chk"><input type="checkbox" data-tk="co-'+esc(x[0])+'" data-tkt="Kollokation gelernt" title="Abhaken: einmal 5 Punkte" data-v="'+esc(x[0])+'"'+(known.has(x[0])?' checked':'')+'> gelernt</label></div>';}).join("")+(l.length>150?'<p class="hint">Es werden die ersten 150 Treffer gezeigt. Nutze die Suche oder die Filter.</p>':'')||'<p class="empty">Keine Treffer.</p>';}
    $("coList").addEventListener("change",function(e){var v=e.target.getAttribute("data-v");if(!v)return;if(e.target.checked)known.add(v);else known.delete(v);sset("itgw-co-known",Array.from(known));render();});
    $("coQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());render();});$("coSrc").addEventListener("change",function(e){st.s=e.target.value;render();});
    $("coCards").addEventListener("click",function(){var q=shuffle(L().filter(function(x){return!known.has(x[0]);})).slice(0,20),i=0,box=$("coFlash");box.hidden=false;
      function show(){if(i>=q.length){box.innerHTML='<div class="xq"><h3>Runde beendet</h3><button class="btn key" id="coX">Schließen</button></div>';$("coX").onclick=function(){box.hidden=true;render();};return;}
        var x=q[i];box.innerHTML='<div class="xq"><p class="hint">Karte '+(i+1)+' / '+q.length+'</p><div class="xbig">'+esc(x[0])+'</div><div id="coB" hidden><b>'+esc(x[1])+'</b><div class="xex">'+esc(x[2])+'</div></div><div class="xrow"><button class="btn key" id="coR">Antwort zeigen</button><button class="btn" id="coOk" hidden>Gewusst</button><button class="btn" id="coNo" hidden>Nochmal</button><button class="btn" id="coE">Beenden</button></div></div>';
        $("coR").onclick=function(){$("coB").hidden=false;$("coR").hidden=true;$("coOk").hidden=false;$("coNo").hidden=false;};
        $("coOk").onclick=function(){known.add(x[0]);sset("itgw-co-known",Array.from(known));i++;show();};$("coNo").onclick=function(){q.push(x);i++;show();};$("coE").onclick=function(){box.hidden=true;render();};}
      show();});
    render();
  }).catch(function(){root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden.</p>';});
};

/* ---------- E-Mail-Trainer (neue Version: email-trainer.js) ---------- */
INIT.email=function(){
  window.ITGW={$:$,esc:esc,norm:norm,sget:sget,sset:sset,J:J,shuffle:shuffle,docUrl:docUrl,ext:ext,seg:seg,bindSeg:bindSeg,copy:copy,searchBox:searchBox,INIT:INIT};
  var s=document.createElement("script");s.src="email-trainer.js";
  s.onload=function(){INIT.emailReal();};
  s.onerror=function(){var r=$("xEmail");if(r)r.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden. Bitte Seite neu laden.</p>';};
  document.head.appendChild(s);
};

/* ---------- Routing hook ---------- */

/* ---------- Einstufungstest ---------- */
/* Empfehlungen nach dem Einstufungstest: lf Lernfeld (Vokabeltrainer und Themenseiten), w Wortschatz, n Name, d Dialog, h Aufnahme (hoeren.json), x noch ein Schritt */
var RECO={
A1:{lf:"LF1",w:"einfache Begriffe aus Betrieb und Ausbildung",n:"Das Unternehmen und deine Rolle",d:["new-mouse","A New Mouse, Please","A1"],h:["c7","My screen is black","A1"],x:["#lernpfad","Lernpfad A1–A2","Schritt für Schritt von Anfang an"]},
A2:{lf:"LF2",w:"Hardware und Arbeitsplatz",n:"Arbeitsplätze ausstatten",d:["new-laptops","Ten New Laptops","A2–B1"],h:["c2","A locked account","A2–B1"],x:["#phrasen","Redemittel","Fertige Sätze für Telefon, E-Mail und Support"]},
B1:{lf:"LF3",w:"Netzwerke",n:"Clients in Netzwerke einbinden",d:["strange-email","The Strange E-Mail","B1"],h:["c3","No internet in the home office","B1"],x:["#praxislabor","Praxislabor","Fehler finden und die Lösung auf Englisch erklären"]},
B2:{lf:"LF9",w:"Netzwerke und Dienste",n:"Netzwerke und Dienste bereitstellen",d:["delayed-migration","The Delayed Migration","B1–B2"],h:["s4","Moving the network","B1–B2"],x:["#pruefung?tab=muendlich","Mündliche Prüfung","Projektpräsentation und Fachgespräch üben"]},
C1:{lf:"LF11b",w:"Betrieb und Sicherheit von Systemen",n:"Betrieb und Sicherheit vernetzter Systeme",d:["budget-cut","The Backup Budget","C1"],h:["s7","No blame, just facts","C1"],x:["#pruefung?tab=muendlich","Mündliche Prüfung","Projektpräsentation und Fachgespräch üben"]},
C2:{lf:"LF11b",w:"Betrieb und Sicherheit von Systemen",n:"Betrieb und Sicherheit vernetzter Systeme",d:["after-the-breach","After the Breach","C2"],h:["c9","The clause nobody read","C2"],x:["#pruefung?tab=muendlich","Mündliche Prüfung","Projektpräsentation und Fachgespräch üben"]}};
INIT.einstufung=function(){
  var root=$("xTest"),LV=["A1","A2","B1","B2","C1","C2"];
  var LD={A1:"Du verstehst und nutzt sehr einfache IT-Sätze (Hardware, Benutzerkonten, einfache Fragen).",A2:"Du kommunizierst in einfachen Alltagssituationen im IT-Support und beschreibst Probleme in kurzen Sätzen.",B1:"Du erklärst technische Probleme, berichtest über Vergangenes und Zukünftiges und führst Routine-Gespräche im Job.",B2:"Du diskutierst technische Themen flüssig, nutzt komplexe Satzstrukturen und schreibst klare Berichte.",C1:"Du drückst dich präzise und formell aus, auch in Fachtexten und Präsentationen.",C2:"Du beherrschst auch feine Nuancen und seltene Strukturen annähernd muttersprachlich."};
  var NEXT={A1:["#lernpfad","Lernpfad"],A2:["#lernpfad","Lernpfad"],B1:["#grammar","Grammatik-Übungen"],B2:["#grammar","Grammatik-Übungen"],C1:["#fehler","Häufige Fehler"],C2:["#fehler","Häufige Fehler"]};
  J("placement.json").then(function(D){
    var Q,QN,ans,idx,PER=10,streak=0,best=0,snd=!!sget("tsSnd1",false),actx=null;
    if(!document.getElementById("tsCss")){var cs=document.createElement("style");cs.id="tsCss";cs.textContent=
      ".tsq{position:relative}"+
      ".tsq .xopt:disabled{cursor:default}"+
      ".tsq.ts-lock .xopt:not(.good):not(.bad):not(.ts-pick){opacity:.5}"+
      ".tsq .xopt.ts-dk{opacity:.75}"+
      ".tsq.ts-lock .xopt.ts-pick{opacity:1;border-color:var(--muted)}"+
      ".tsq .xopt.good,.tsq .xopt.bad{display:flex;justify-content:space-between;gap:12px;font-weight:600}"+
      ".tsq .xopt.good::after{content:'\\2713';color:var(--ok);font-weight:700}"+
      ".tsq .xopt.bad::after{content:'\\2717';color:#FF8A80;font-weight:700}"+
      ".ts-fb{margin:10px 0 0;font-size:14.5px;line-height:1.5;min-height:0}"+
      ".ts-fb:empty{display:none}"+
      ".ts-fb .ts-ok{color:var(--ok)}.ts-fb .ts-no{color:#FF8A80}.ts-fb .ts-dkb{color:var(--text)}"+
      ".ts-fb .ts-th{display:block;color:var(--muted);font-size:13.5px}"+
      ".tsq.ts-win{animation:tsWin .9s ease-out}"+
      ".tsq.ts-shake{animation:tsShake .38s ease-in-out}"+
      ".ts-float{position:absolute;right:16px;top:-6px;z-index:3;pointer-events:none;white-space:nowrap;font:700 clamp(19px,3.4vw,27px) var(--display);color:#FFD166;text-shadow:0 0 18px rgba(255,209,102,.55);animation:tsFloat 1.15s ease-out forwards}"+
      ".ts-hud{position:sticky;bottom:12px;z-index:6;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 18px;max-width:600px;margin:16px auto 0;padding:7px 16px;border:1px solid var(--accent);border-radius:999px;background:var(--surface);box-shadow:0 8px 26px rgba(0,0,0,.55),0 0 18px rgba(0,178,202,.18);font-size:13.5px;color:var(--muted)}"+
      ".ts-hud b{display:inline-block;font:600 17px var(--mono);color:var(--accent);margin-right:5px}"+
      ".ts-hud .ts-hot b{color:#FFD166}"+
      ".ts-hud .ts-bump b{animation:tsBump .45s ease-out}"+
      ".ts-hud button{min-height:32px;padding:4px 12px;border-radius:999px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:500 13px var(--body);cursor:pointer}"+
      ".ts-hud button:hover{border-color:var(--accent)}"+
      ".ts-hud button[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}"+
      ".btn.ts-pulse{animation:tsPulse 1.4s ease-in-out infinite;border-color:var(--accent)}"+
      ".ts-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1001}"+
      "@keyframes tsWin{0%{box-shadow:0 0 0 0 rgba(61,220,151,0)}30%{box-shadow:0 0 0 3px rgba(61,220,151,.55),0 0 42px rgba(0,178,202,.4)}100%{box-shadow:0 0 0 0 rgba(61,220,151,0)}}"+
      "@keyframes tsShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}50%{transform:translateX(5px)}75%{transform:translateX(-3px)}}"+
      "@keyframes tsFloat{0%{opacity:0;transform:translateY(14px) scale(.7)}18%{opacity:1;transform:translateY(0) scale(1.12)}100%{opacity:0;transform:translateY(-44px) scale(1)}}"+
      "@keyframes tsBump{0%{transform:scale(1)}40%{transform:scale(1.35)}100%{transform:scale(1)}}"+
      "@keyframes tsPulse{0%,100%{box-shadow:0 0 0 0 rgba(0,178,202,.5)}50%{box-shadow:0 0 0 8px rgba(0,178,202,0)}}"+
      "@media (max-width:720px){.ts-hud{margin-right:66px;border-radius:16px;gap:2px 12px;padding:6px 10px;font-size:12.5px}.ts-hud b{font-size:15px}}"+
      "@media (prefers-reduced-motion:reduce){.tsq.ts-win,.tsq.ts-shake,.ts-hud .ts-bump b,.btn.ts-pulse{animation:none}.ts-float{display:none}}"+
      ".ts-fshint{display:block;width:100%;margin:0 0 14px;padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:rgba(0,178,202,.10);color:var(--text);font:700 16.5px/1.35 var(--body);text-align:center;cursor:pointer}.ts-fshint span{color:var(--accent);margin-right:6px}.ts-fshint:hover{background:var(--accent);color:var(--accent-ink)}.ts-fshint:hover span{color:inherit}"+
      ".ts-fsexit{display:none}#xTest.ts-full .ts-fsexit{display:inline-flex;align-items:center;gap:8px;position:fixed;top:12px;right:14px;z-index:8;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid var(--accent);background:var(--surface);color:var(--text);font:700 15px var(--body);cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)}"+
      ".ts-fsexit span{color:var(--accent);font-size:17px}.ts-fsexit kbd{font:500 12px var(--mono);padding:2px 7px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--muted)}"+
      "#xTest.ts-full{position:fixed;inset:0;z-index:1000;margin:0;overflow:auto;background:radial-gradient(1200px 600px at 50% 0%,#0f2230 0%,var(--bg) 70%);padding:clamp(64px,9vh,84px) clamp(12px,3vw,40px) clamp(16px,4vh,40px)}"+
      "#xTest.ts-full>*:not(.ts-hud):not(.ts-fsexit):not(.ts-fx){max-width:920px;margin-left:auto;margin-right:auto}"+
      "#xTest.ts-full .ts-fshint{display:none}#xTest.ts-full .ts-hud{margin-left:auto;margin-right:auto}"+
      "#xTest.ts-full .tsq>p:first-child{font-size:clamp(16.5px,1.5vw,19px)}"+
            ".tg{display:grid;grid-template-columns:minmax(230px,320px) minmax(0,1fr);gap:18px;align-items:stretch;margin-bottom:22px}"+
      ".tg-l{border:1px solid var(--line);border-radius:18px;overflow:hidden;background:#0b1d29;position:relative;min-height:540px}"+
      ".tg-l canvas{position:absolute;inset:0;width:100%;height:100%;display:block}"+
      ".tg-r{display:flex;flex-direction:column;gap:12px;min-width:0}"+
      ".tg-hud{display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px;padding:10px 16px;border:1px solid var(--line);border-radius:14px;background:var(--surface)}"+
      ".tg-hud span small{display:block;color:var(--muted);font-size:12.5px;line-height:1.2}.tg-hud b{display:inline-block;font:700 24px/1.1 var(--display);color:var(--text);font-variant-numeric:tabular-nums}"+
      ".tg-hud .tg-pt b{color:var(--accent);min-width:3.2em}.tg-hud .ts-hot b{color:#FFD166}.tg-hud .ts-bump b{animation:tsBump .45s ease-out}.tg-hud .tg-sp{flex:1}"+
      ".tg-hud button{min-height:40px;padding:4px 12px;border-radius:999px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:500 13.5px var(--body);cursor:pointer}.tg-hud button:hover,.tg-hud button[aria-pressed=true]{border-color:var(--accent)}"+
      ".tg-dots{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.tg-dots b{font:700 17px var(--display);margin-right:8px;flex:0 0 auto}"+
      ".tg-dots button{width:34px;height:34px;border-radius:9px;border:2px solid var(--line);background:var(--surface);color:var(--muted);font:600 13px var(--body);padding:0;cursor:pointer}.tg-dots button:disabled{cursor:default;opacity:.65}"+
      ".tg-dots .ok{background:#17684b;border-color:#3DDC97;color:#fff}.tg-dots .no{background:#6b2b30;border-color:#FF8A80;color:#fff}.tg-dots .dk{background:#33505f;border-color:#8fa6b2;color:#fff}.tg-dots .cur{box-shadow:0 0 0 3px var(--accent);opacity:1}"+
      "#tgBox{flex:1;display:flex}"+
      ".tg-card{position:relative;flex:1;min-width:0;border:1px solid var(--line);border-radius:18px;background:var(--surface);padding:clamp(16px,2.6vw,30px);display:flex;flex-direction:column}"+
      ".tg-n{margin:0;color:var(--muted);font-weight:600;font-size:14px}.tg-q{font:600 clamp(20px,2.3vw,30px)/1.35 var(--display);margin:8px 0 20px;color:var(--text)}.tg-gap{display:inline-block;min-width:2.4em;border-bottom:4px solid var(--accent)}"+
      ".tg-a{display:grid;grid-template-columns:1fr 1fr;gap:12px}.tg-o{display:flex;align-items:center;gap:12px;min-height:66px;padding:10px 14px;text-align:left;border:2px solid var(--line);border-bottom-width:5px;border-radius:14px;background:var(--surface2);color:var(--text);font:600 clamp(16px,1.5vw,20px)/1.25 var(--body);cursor:pointer;transition:transform .12s,border-color .12s}"+
      ".tg-o i{flex:none;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;font:700 18px var(--display);color:#081018}.tg-o:nth-child(1) i{background:#ff9d4d}.tg-o:nth-child(2) i{background:#ff7eb6}.tg-o:nth-child(3) i{background:#8fe388}.tg-o:nth-child(4) i{background:#c9b2ff}"+
      ".tg-o:not(:disabled):hover{border-color:var(--accent);transform:translateY(-2px)}.tg-o:not(:disabled):active{transform:translateY(2px)}.tg-o:disabled{cursor:default}.ts-lock .tg-o:not(.good):not(.bad){opacity:.45}"+
      ".tg-o span{flex:1;min-width:0;overflow-wrap:anywhere}.tg-o.good{border-color:#3DDC97;background:#14503c;color:#fff}.tg-o.bad{border-color:#FF8A80;background:#5a262b;color:#fff}.tg-o.good::after{content:'\\2713';font-weight:700;color:#7dffc0}.tg-o.bad::after{content:'\\2717';font-weight:700;color:#ffb3ac}"+
      ".tg-card .ts-fb{min-height:66px;margin:14px 0 10px;font-size:16px}.tg-card .ts-fb:empty{display:block}.tg-b{display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;align-items:center}.tg-b .btn{min-height:46px}.tg-b .key{margin-left:auto;min-width:130px}.tg-b [hidden]{display:none}.tg-b .key,.tg-in .key{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:700;font-size:16px}.tg-in .key{min-height:52px;padding:0 24px;font-size:18px}"+
      ".tg-st{text-align:center;align-items:center;justify-content:center;border-color:var(--k)}.tg-st h2{font:700 clamp(28px,3.6vw,44px)/1.1 var(--display);color:var(--k);margin:8px 0 14px}.tg-st .tg-b{margin-top:14px;justify-content:center}.tg-st .key{margin:0}"+
      ".tg-stars{display:inline-flex;gap:8px}.tg-stars svg{width:52px;height:52px;fill:#28414e}.tg-stars .on{fill:#FFD166;filter:drop-shadow(0 0 8px rgba(255,209,102,.5));animation:tgPop .5s backwards}.tg-stars .on:nth-child(2){animation-delay:.18s}.tg-stars .on:nth-child(3){animation-delay:.36s}"+
      "@keyframes tgPop{from{transform:scale(0) rotate(-40deg)}70%{transform:scale(1.25)}}"+
      ".tg-in{display:grid;grid-template-columns:minmax(0,1fr) minmax(180px,280px);gap:22px;align-items:center;padding:0;overflow:hidden}.tg-in>div:first-child{padding:clamp(18px,3vw,34px)}.tg-in h2{font:700 clamp(30px,4.4vw,50px)/1.05 var(--display);margin:0 0 10px}.tg-in>div:last-child{align-self:stretch;position:relative;min-height:300px}.tg-in canvas{position:absolute;inset:0;width:100%;height:100%}"+
      ".tg-res{display:grid;grid-template-columns:auto minmax(0,1fr);gap:26px;align-items:center}.tg-lv{width:170px;aspect-ratio:1;display:grid;place-content:center;text-align:center;background:var(--accent);color:var(--accent-ink);clip-path:polygon(25% 5%,75% 5%,98% 50%,75% 95%,25% 95%,2% 50%)}.tg-lv b{font:700 66px/1 var(--display)}.tg-lv.lo b{font-size:28px}.tg-lv.go{animation:tgLv 1.1s cubic-bezier(.2,1.3,.4,1)}@keyframes tgLv{from{transform:scale(.2) rotate(-200deg);opacity:0}}"+
      ".tg-map{display:grid;grid-template-columns:auto repeat(10,minmax(0,1fr)) auto;gap:4px;align-items:center;font-size:14px}.tg-map b{font-weight:600;padding-right:8px}.tg-map i{height:18px;border-radius:4px;background:#28414e}.tg-map .ok{background:#3DDC97}.tg-map .no{background:#FF8A80}.tg-map .dk{background:#8fa6b2}.tg-map .tg-stars{gap:1px;padding-left:8px}.tg-map .tg-stars svg{width:15px;height:15px;animation:none;filter:none}"+
      ".tg-bd{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}.tg-bd div{border:1px solid var(--line);border-radius:14px;background:var(--surface);padding:14px}.tg-bd b{display:block;font:700 26px/1.1 var(--display);color:#FFD166}"+
      "#xTest.ts-full>.tg{max-width:1500px!important;min-height:calc(100% - 20px);grid-template-columns:minmax(260px,30vw) minmax(0,1fr)}#xTest.ts-full .tg-q{font-size:clamp(24px,3vw,44px)}#xTest.ts-full .tg-o{font-size:clamp(18px,1.9vw,28px);min-height:84px}#xTest.ts-full .tg-card .ts-fb{font-size:clamp(16px,1.4vw,21px)}"+
      "@media(max-width:860px){.tg,#xTest.ts-full>.tg{grid-template-columns:minmax(0,1fr);gap:10px;min-height:0}.tg-l{min-height:0;height:112px}.tg-card .ts-fb{min-height:0;margin:10px 0}.tg-hud{padding:8px 12px;gap:6px 14px}.tg-hud b{font-size:20px}.tg-hud button{padding:4px 9px;font-size:13px}.tg-hud .tg-sp{display:none}.tg-dots{gap:4px}.tg-dots b{display:none}.tg-hud span small{font-size:11.5px}.tg-hud .tg-pt b{min-width:2.6em}.tg-dots button{flex:1;width:auto;min-width:0;height:32px;font-size:12px}.tg-in{grid-template-columns:1fr}.tg-in>div:last-child{min-height:200px}}"+
      "@media(max-width:560px){.tg-hud{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;gap:6px}.tg-hud button{min-height:36px}.tg-a{gap:8px}.tg-o{padding:8px 9px;gap:8px;min-height:58px;font-size:15.5px}.tg-o i{width:28px;height:28px;font-size:15px}.tg-q{margin:6px 0 14px}.tg-res{grid-template-columns:1fr;justify-items:center;text-align:center}.tg-map{font-size:12px;gap:2px}.tg-map b{padding-right:4px}.tg-stars svg{width:42px;height:42px}}"+
      "@media(prefers-reduced-motion:reduce){.tg *{animation:none!important;transition:none!important}.tg-lv.go{animation:none}}"+
      ".ts-pdf{border-color:var(--accent)}.ts-pdf .xrow{align-items:flex-end}.ts-pdf label{display:flex;flex-direction:column;gap:5px;font-weight:600;font-size:14.5px;flex:1 1 220px;max-width:340px}.ts-pdf input{min-height:46px;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:500 16px var(--body)}.ts-pdf .btn{min-height:46px;background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:700;font-size:16px}"+
      ".ts-pdfmsg{margin:10px 0 0;font-size:15px}.ts-pdfmsg:empty{display:none}.ts-pdfmsg.ok{color:var(--ok)}.ts-pdfmsg.bad{color:#FF8A80}"+
      "@media print{.tg-l,.tg-hud,.ts-fx,.ts-fshint,.ts-fsexit{display:none!important}}";
      document.head.appendChild(cs);}
    /* Vollbild (wie in der Lückentext-Übung): Klasse ts-full auf #xTest + Fullscreen-API, wo der Browser sie erlaubt. Die Knöpfe tragen data-tsfull (1 = an, 0 = aus, t = umschalten) und werden bei jedem Seitenaufbau neu gesetzt. */
    var TSF=false,fsKeep=false;
    function fsHtml(hint){return '<button type="button" class="ts-fsexit" data-tsfull="0"><span aria-hidden="true">✕</span> Vollbild beenden <kbd>Esc</kbd></button>'+(hint?'<button type="button" class="ts-fshint" data-tsfull="1"><span aria-hidden="true">⛶</span> Tipp: Wechsle in den Vollbildmodus für mehr Platz und Konzentration.</button>':'');}
    function fsBtn(){return '<button type="button" class="btn" data-tsfull="t" aria-pressed="'+TSF+'">'+(TSF?'Vollbild beenden':'Vollbild')+'</button>';}
    function toTop(){if(TSF)root.scrollTop=0;else window.scrollTo(0,0);}
    function tsFull(on){
      on=!!on;if(on===TSF)return;
      var keep=null;if(Q){var cards=root.querySelectorAll(".tg");for(var ci=0;ci<cards.length&&!keep;ci++)if(cards[ci].getBoundingClientRect().bottom>90)keep=cards[ci];}
      TSF=on;root.classList.toggle("ts-full",TSF);document.documentElement.style.overflow=TSF?"hidden":"";
      try{
        if(TSF){var rq=root.requestFullscreen||root.webkitRequestFullscreen;if(rq){var pr=rq.call(root);if(pr&&pr.catch)pr.catch(function(){});}}
        else if(document.fullscreenElement||document.webkitFullscreenElement){var ex=document.exitFullscreen||document.webkitExitFullscreen;if(ex)ex.call(document);}
      }catch(e){}
      [].forEach.call(root.querySelectorAll('[data-tsfull="t"]'),function(b){b.setAttribute("aria-pressed",TSF?"true":"false");b.textContent=TSF?"Vollbild beenden":(b.classList.contains("btn")?"Vollbild":"⛶ Vollbild");});
      if(fxC)(TSF?root:document.body).appendChild(fxC);
      /* dieselbe Frage im Blick behalten */
      /* der Browser setzt die Scroll-Position beim Wechsel in die/aus der Fullscreen-API verzögert neu, deshalb zweimal nachziehen */
      var st=TSF,place=function(){if(st!==TSF)return;if(!keep||!keep.parentNode){toTop();return;}var d=keep.getBoundingClientRect().top-(TSF?84:76);if(TSF)root.scrollTop+=d;else window.scrollBy(0,d);};
      place();setTimeout(place,160);setTimeout(place,500);
    }
    function tsFsChange(){if(fsKeep){fsKeep=false;return;}if(TSF&&!(document.fullscreenElement||document.webkitFullscreenElement))tsFull(false);}
    document.addEventListener("fullscreenchange",tsFsChange);document.addEventListener("webkitfullscreenchange",tsFsChange);
    document.addEventListener("keydown",function(e){if(e.key==="Escape"&&TSF)tsFull(false);});
    window.addEventListener("hashchange",function(){if(TSF)tsFull(false);});
    /* X (gameclose.js): zurück zum Startbildschirm, der angefangene Test bleibt gespeichert */
    root.addEventListener("gw:close",function(){clearTimeout(nextT);Q=null;if(TSF)tsFull(false);intro();});
    function still(){try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
    function isOk(q){var a=ans[q.n];return a!=null&&a>=0&&q.o[a].ok;}
    function nOk(){var c=0;Q.forEach(function(q){if(isOk(q))c++;});return c;}
    function fbHtml(q){var a=ans[q.n],cor=q.o.filter(function(o){return o.ok;})[0].t,th='<span class="ts-th">Thema: '+esc(q.ar)+(q.e?' · '+esc(q.e):'')+'</span>';
      if(a>=0&&q.o[a].ok)return '<b class="ts-ok">✓ Richtig!</b>'+th;
      if(a<0)return '<b class="ts-dkb">Die richtige Antwort ist:</b> '+esc(cor)+th;
      return '<b class="ts-no">✗ Leider falsch.</b> Richtig ist: <b>'+esc(cor)+'</b>'+th;}
    function beep(kind){try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;actx=actx||new AC();if(actx.state==="suspended")actx.resume();
      var t=actx.currentTime,notes=kind>0?(streak>=3?[523.25,659.25,783.99,1046.5]:[659.25,880]):kind<0?[196,155.56]:[392];
      notes.forEach(function(f,i){var o=actx.createOscillator(),g=actx.createGain(),s=t+i*0.09;o.type=kind<0?"sawtooth":"triangle";o.frequency.value=f;g.gain.setValueAtTime(0.0001,s);g.gain.exponentialRampToValueAtTime(kind<0?0.06:0.12,s+0.015);g.gain.exponentialRampToValueAtTime(0.0001,s+0.22);o.connect(g);g.connect(actx.destination);o.start(s);o.stop(s+0.24);});}catch(e){}}
    var fxC=null,fxP=[],fxOn=false;
    function burst(x,y,n){
      if(!fxC){fxC=document.createElement("canvas");fxC.className="ts-fx";fxC.setAttribute("aria-hidden","true");}
      var fxH=TSF?root:document.body;if(fxC.parentNode!==fxH)fxH.appendChild(fxC);
      var d=Math.min(window.devicePixelRatio||1,2);fxC.width=window.innerWidth*d;fxC.height=window.innerHeight*d;
      var col=["#00B2CA","#3DDC97","#FFD166","#E8F0F5","#7AE7F5"];
      for(var i=0;i<n;i++){var a=Math.random()*Math.PI*2,v=3+Math.random()*7;fxP.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,r:3+Math.random()*4,c:col[i%col.length],l:1,s:Math.random()*6.28,q:Math.random()<0.5});}
      if(fxOn)return;fxOn=true;
      (function loop(){var c=fxC.getContext("2d");c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,window.innerWidth,window.innerHeight);
        fxP=fxP.filter(function(p){p.vy+=0.32;p.vx*=0.985;p.x+=p.vx;p.y+=p.vy;p.l-=0.017;p.s+=0.2;if(p.l<=0)return false;
          c.globalAlpha=Math.min(1,p.l*1.6);c.fillStyle=p.c;if(p.q){c.save();c.translate(p.x,p.y);c.rotate(p.s);c.fillRect(-p.r,-p.r*0.5,p.r*2,p.r);c.restore();}else{c.beginPath();c.arc(p.x,p.y,p.r*0.6,0,6.3);c.fill();}return true;});
        c.globalAlpha=1;
        if(fxP.length)requestAnimationFrame(loop);else{fxOn=false;if(fxC.parentNode)fxC.parentNode.removeChild(fxC);fxC=null;}})();
    }
    function fx(card,b,ok,dk){
      if(snd)beep(ok?1:dk?0:-1);
      if(still())return;
      card.classList.remove("ts-win","ts-shake");void card.offsetWidth;
      if(ok){card.classList.add("ts-win");
        var f=document.createElement("span");f.className="ts-float";f.setAttribute("aria-hidden","true");f.textContent=streak>=3?"Serie ×"+streak+"!":"Richtig!";card.appendChild(f);setTimeout(function(){if(f.parentNode)f.parentNode.removeChild(f);},1250);
        var r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,streak>=3?(streak%5===0?80:44):24);}
      else if(!dk)card.classList.add("ts-shake");
    }
    /* Fortschritt: tsRun1 = angefangener Test, tsRes1 = letztes Ergebnis. Antworten als {Fragennummer: Index der Antwort in placement.json, -1 = Weiß nicht} */
    function okAns(a){var o={};if(a&&typeof a==="object")D.forEach(function(x){var v=a[x.n];if(typeof v==="number"&&v>=-1&&v<x.o.length&&v===Math.floor(v))o[x.n]=v;});return o;}
    function saveRun(){var a={};Q.forEach(function(q){var v=ans[q.n];if(v!=null)a[q.n]=v<0?-1:q.o[v].oi;});sset("tsRun1",{ts:Date.now(),a:a,p:Math.floor(cur/PER)});}
    function intro(){
      var run=sget("tsRun1",null),res=sget("tsRes1",null),nrun=0;
      if(run&&typeof run==="object"){run.a=okAns(run.a);nrun=Object.keys(run.a).length;run.p=Math.max(0,Math.min(Math.ceil(D.length/PER)-1,run.p|0));}
      if(res&&typeof res==="object"&&res.a)res.a=okAns(res.a);else res=null;
      if(G){G.stop();G=null;}
      root.innerHTML=fsHtml(true)+'<div class="xq tg-in"><div><h2>Fahr nach oben!</h2><p>100 Fragen, 100 Stockwerke. Hilf Bit vom Empfang bis auf die Dachterrasse und finde dabei heraus, wie gut dein Englisch ist: von A1 bis C2.</p>'+
        (nrun?'<p><b>Du hast einen Test angefangen:</b> '+nrun+' von '+D.length+' Fragen beantwortet.</p><div class="xrow"><button type="button" class="btn key" id="tsCont">Weitermachen</button><button type="button" class="btn" id="tsStart">Neu starten</button>'+fsBtn()+'</div>':'<div class="xrow"><button type="button" class="btn key" id="tsStart">Test starten</button>'+fsBtn()+'</div>')+
        (res?'<p class="hint" style="margin-top:14px">Letztes Ergebnis'+(res.ts?' vom '+new Date(res.ts).toLocaleDateString("de-AT"):'')+': <b>'+esc(res.lvl||"noch unter A1")+'</b> · '+(+res.tot||0)+' von '+D.length+' richtig. <button type="button" class="btn" id="tsShow">Ergebnis ansehen</button></p>':'')+
        GWP_SLOT("ts")+'</div><div><canvas id="tgIn" aria-hidden="true"></canvas></div></div><div class="xq"><h2 class="xh3" style="margin-top:0">So funktioniert der Test</h2><ul class="xul"><li>Jede Frage ist ein Stockwerk. Die Fragen werden von unten nach oben schwerer. Nach zehn Fragen erreichst du einen neuen Bereich, zum Beispiel den Helpdesk oder das Rechenzentrum.</li><li>Wähle pro Frage <b>eine</b> Antwort: anklicken oder Taste A bis D. Wenn du es nicht weißt, wähle „Weiß nicht“, statt zu raten. Das unterbricht deine Serie nicht und macht dein Ergebnis genauer.</li><li>Du siehst sofort, ob deine Antwort richtig war, mit der Lösung und dem Grammatikthema. Eine gewählte Antwort ist fest. Frühere Fragen kannst du dir noch einmal ansehen.</li><li>Punkte, Serien und Sterne sind nur zum Spaß. Für dein Niveau zählt allein, welche Fragen du richtig hast. Es gibt keine Zeit und keine Leben.</li><li>Dauer: etwa 30–40 Minuten. Benutze kein Wörterbuch und keine KI.</li><li>Am Ende bekommst du dein geschätztes Niveau, eine Auswertung nach Grammatikthemen und eine Liste deiner Fehler mit Erklärung.</li><li>Deine Antworten werden nur in diesem Browser gespeichert, nichts wird gesendet. Du kannst eine Pause machen und später an derselben Stelle weitermachen, mit einem Code auch auf einem anderen Gerät. Bei einer Wiederholung ändert sich die Reihenfolge der Antworten.</li></ul></div>';
      Q=D.map(function(x){return {n:x.n,o:[{ok:true}]};});ans={};for(var z=0;z<(nrun||34);z++)ans[Q[z].n]=z%7===4?-1:0;cur=Math.min(99,nrun||34);G=tower($("tgIn"));introQ=true;
      $("tsStart").onclick=start;
      if($("tsCont"))$("tsCont").onclick=function(){begin(run.a,run.p);};
      if($("tsShow"))$("tsShow").onclick=function(){begin(res.a,0,true);};
    }
    function begin(saved,p,showResult){
      introQ=false;
      Q=D.map(function(x){var o=x.o.map(function(t,i){return {t:t,ok:i===x.a,oi:i};});return {n:x.n,q:x.q,l:x.l,ar:x.ar,e:x.e,o:shuffle(o)};});
      ans={};idx=0;streak=0;best=0;QN={};Q.forEach(function(q){QN[q.n]=q;});
      if(saved)Q.forEach(function(q){var v=saved[q.n];if(v==null)return;if(v<0){ans[q.n]=-1;return;}for(var i=0;i<q.o.length;i++)if(q.o[i].oi===v)ans[q.n]=i;});
      if(showResult)result(true);else{var fo=firstOpen();if(fo<0)result();else page(p||0,saved?fo:0);}
    }
    function start(){sdel("tsRun1");begin(null,0);}
    /* ===== Turm-Spiel (23 Dec 2026): 100 Fragen = 100 Stockwerke, 10 Bereiche. Punkte, Serie und Sterne sind nur Spaß und werden aus den Antworten berechnet (tally); das Niveau berechnet result() wie bisher. ===== */
    var ST=["Empfang","Helpdesk","Großraumbüro","Werkstatt","Netzwerkraum","Entwicklung","Testlabor","Rechenzentrum","Security-Zentrale","Dachterrasse"];
    var SC=["#00B2CA","#3DDC97","#5AA9E6","#FFB347","#7AE7F5","#C9B2FF","#FF9AC1","#00D1B2","#FF8A80","#FFD166"];
    var introQ=false,auto=sget("tsAuto1",true)!==false,cur=0,nextT=0,G=null;
    function has(q){return ans[q.n]!=null;}
    function tally(){var s=0,b=0,p=0;Q.forEach(function(q){if(!has(q))return;if(isOk(q)){s++;if(s>b)b=s;p+=100+Math.min(10,s-1)*10;}else if(ans[q.n]>=0)s=0;});return {s:s,b:b,p:p};}
    function stage(k){var c=0,n=0;Q.slice(k*PER,k*PER+PER).forEach(function(q){if(has(q))n++;if(isOk(q))c++;});return {c:c,n:n,star:c>=9?3:c>=6?2:1};}
    function stars(n){var h='<span class="tg-stars" role="img" aria-label="'+n+' von 3 Sternen">';for(var i=0;i<3;i++)h+='<svg viewBox="0 0 24 24" class="'+(i<n?"on":"")+'" aria-hidden="true"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.7l-6.3 3.6 1.5-7.1L1.8 9.4 9 8.6z"/></svg>';return h+'</span>';}
    function firstOpen(){for(var i=0;i<Q.length;i++)if(!has(Q[i]))return i;return -1;}
    function num(n){return n.toLocaleString("de-DE");}

    /* ---- Zeichnung: Turm mit Aufzug ---- */
    function tower(cv){
      var c=cv.getContext("2d"),W=0,H=0,FH=54,y=cur,lift=cur,t=0,last=0,run=true,flash=0,fok=0,hop=0,d=Math.min(2,window.devicePixelRatio||1);
      function size(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;FH=H<200?46:54;}
      function rr(x,y0,w,h,r,f){c.fillStyle=f;c.beginPath();if(c.roundRect)c.roundRect(x,y0,w,h,r);else c.rect(x,y0,w,h);c.fill();}
      function dot(x,y0,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y0,r,0,7);c.fill();}
      function mix(a,b,k){function p(s){if(s.charAt(0)!=="#")return s.match(/\d+/g).map(Number);return [1,3,5].map(function(i){return parseInt(s.substr(i,2),16);});}a=p(a);b=p(b);return "rgb("+a.map(function(v,i){return Math.round(v+(b[i]-v)*k);}).join(",")+")";}
      function prop(s,x,b,i,on){ /* Möbel je Bereich, b = Boden */
        var k=on?SC[s]:"#33566a",dk="#0b2230",e=(i*7+s)%3;
        if(s===0){if(e===0){rr(x,b-14,34,14,3,k);rr(x+4,b-20,10,7,1,dk);}else if(e===1){rr(x+10,b-7,12,7,2,"#8a5a34");dot(x+16,b-14,8,on?"#3DDC97":"#2c5a4a");dot(x+10,b-10,5,on?"#2fb67c":"#264d40");}else{rr(x,b-9,28,9,3,"#2b5a74");rr(x,b-17,6,17,3,"#2b5a74");}}
        else if(s===1||s===2){rr(x,b-10,32,3,1,"#8fb2c2");rr(x+2,b-8,3,8,0,"#56788a");rr(x+27,b-8,3,8,0,"#56788a");rr(x+8,b-22,17,11,2,dk);rr(x+9.5,b-20.5,14,8,1,k);if(s===1){c.strokeStyle="#dfe9ee";c.lineWidth=2;c.beginPath();c.arc(x+33,b-15,4,3.1,6.3);c.stroke();}else if(e===1)rr(x+27,b-15,5,5,1,"#e8f0f5");}
        else if(s===3){rr(x,b-9,34,4,1,"#b98a55");rr(x+3,b-6,4,6,0,"#7a5a34");rr(x+27,b-6,4,6,0,"#7a5a34");if(e){rr(x+9,b-24,13,15,2,"#25485a");dot(x+15,b-13,2.5,k);}else{c.strokeStyle=k;c.lineWidth=3;c.beginPath();c.moveTo(x+8,b-12);c.lineTo(x+24,b-22);c.stroke();dot(x+25,b-23,4,k);}}
        else if(s===4||s===7){for(var q=0;q<(s===7?2:1);q++){rr(x+q*17,b-31,15,31,2,"#16323f");for(var j=0;j<5;j++){rr(x+2+q*17,b-28+j*5.6,11,3.4,1,"#0a1c26");if(on)dot(x+4+q*17,b-26.3+j*5.6,1.3,(Math.floor(t*3+j*1.7+i+q)%4)?SC[s]:"#FFD166");}}if(s===4){c.strokeStyle=k;c.lineWidth=2;c.beginPath();c.moveTo(x+15,b-24);c.bezierCurveTo(x+30,b-28,x+20,b-6,x+34,b-8);c.stroke();}}
        else if(s===5){rr(x,b-10,34,3,1,"#8fb2c2");rr(x+3,b-8,3,8,0,"#56788a");rr(x+28,b-8,3,8,0,"#56788a");rr(x+3,b-26,28,16,2,dk);for(var l=0;l<4;l++)rr(x+6+(l%2)*4,b-23+l*3.3,8+((l*5+i)%4)*3,1.7,0,on?(l%2?"#FFD166":SC[5]):"#33566a");}
        else if(s===6){if(e===0){rr(x+6,b-24,13,24,3,"#25485a");rr(x+8,b-21,9,16,1,k);}else{c.fillStyle=k;c.beginPath();c.moveTo(x+12,b-24);c.lineTo(x+18,b-24);c.lineTo(x+18,b-15);c.lineTo(x+26,b);c.lineTo(x+4,b);c.lineTo(x+12,b-15);c.fill();}}
        else if(s===8){if(e===1){c.fillStyle=k;c.beginPath();c.moveTo(x+15,b-29);c.lineTo(x+27,b-24);c.quadraticCurveTo(x+27,b-9,x+15,b-3);c.quadraticCurveTo(x+3,b-9,x+3,b-24);c.fill();c.strokeStyle=dk;c.lineWidth=3;c.beginPath();c.moveTo(x+9,b-16);c.lineTo(x+14,b-11);c.lineTo(x+21,b-21);c.stroke();}else{rr(x,b-29,34,20,2,dk);for(var m=0;m<4;m++)rr(x+2+(m%2)*16,b-27+(m>>1)*9,14,7.5,1,on&&(Math.floor(t+m+i)%5)?"#1d6a7c":k);}}
        else{if(e===0){c.strokeStyle="#dfe9ee";c.lineWidth=2.5;c.beginPath();c.moveTo(x+16,b);c.lineTo(x+16,b-12);c.stroke();c.fillStyle="#dfe9ee";c.beginPath();c.arc(x+18,b-18,11,.6,3.75);c.fill();dot(x+24,b-24,2,k);}else if(e===1){rr(x+2,b-6,28,6,2,"#5a8a5e");dot(x+9,b-10,6,"#3DDC97");dot(x+21,b-10,6,"#2fb67c");}else{rr(x+4,b-18,24,18,3,"#25485a");dot(x+16,b-9,6,k);}}
      }
      function bit(x,b){var h=still()?0:Math.abs(Math.sin(hop*9))*hop*9;b-=h;rr(x-9,b-4,7,4,1.5,"#dbe7ea");rr(x+2,b-4,7,4,1.5,"#dbe7ea");rr(x-12,b-24,24,20,6,"#00B2CA");rr(x-9,b-20,18,10,4,"#062330");var bl=Math.sin(t*1.2)>.985;[-4,4].forEach(function(q){if(bl)rr(x+q-2,b-15.5,4,1.4,0,"#dffbff");else dot(x+q,b-15,2.3,"#dffbff");});c.strokeStyle="#9fdbe6";c.lineWidth=2;c.beginPath();c.moveTo(x,b-24);c.lineTo(x,b-30);c.stroke();dot(x,b-31,2.6,"#FFD166");if(hop>0){c.strokeStyle="#00B2CA";c.lineWidth=4;c.lineCap="round";c.beginPath();c.moveTo(x-11,b-14);c.lineTo(x-17,b-24);c.moveTo(x+11,b-14);c.lineTo(x+17,b-24);c.stroke();}}
      function draw(){
        c.setTransform(d,0,0,d,0,0);
        var k=Math.max(0,Math.min(1,y/99)),g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,mix(mix("#123a52","#1a1f4d",Math.min(1,k*2)),"#05070f",Math.max(0,k*2-1)));g.addColorStop(1,mix(mix("#e39a6b","#35507f",Math.min(1,k*2)),"#141c3a",Math.max(0,k*2-1)));c.fillStyle=g;c.fillRect(0,0,W,H);
        for(var i=0;i<46;i++){c.globalAlpha=Math.max(0,k*1.4-.25)*(.35+.5*Math.abs(Math.sin(t*.7+i)));dot((i*83.7)%W,(i*57.3+y*2)%H,.8+i%2*.6,"#fff");}c.globalAlpha=1;
        for(i=0;i<5;i++){var cx=((i*170+t*5)%(W+160))-80,cy=((i*131+y*9)%(H+80))-40;c.globalAlpha=.16;dot(cx,cy,18,"#fff");dot(cx+20,cy+3,13,"#fff");dot(cx-20,cy+4,11,"#fff");}c.globalAlpha=1;
        var x0=Math.max(10,W*.07),bw=W-2*x0,sw=44,base=H*((H<200?.72:.62)+.2*Math.max(0,1-y/5))+y*FH,rx=x0+sw+6,rw=bw-sw-10;
        if(base<H+20){c.fillStyle="#1c3b33";c.fillRect(0,base+FH*0+0,W,H);c.fillStyle="#2f6b50";c.fillRect(0,base,W,5);}
        var lo=Math.max(0,Math.floor((base-H)/FH)-1),hi=Math.min(99,Math.ceil(base/FH));
        c.fillStyle="#0d2230";c.fillRect(x0,base-(hi+1)*FH,bw,(hi-lo+1)*FH);
        for(var f=lo;f<=hi;f++){
          var q=Q[f],b=base-f*FH-4,top=b-FH+8,s=Math.floor(f/PER),a=has(q),ok=a&&isOk(q),here=f===cur,on=a||here;
          rr(rx,top,rw,FH-8,3,on?mix("#143648",SC[s],here?.2:.1):"#0f2a39");
          var n=Math.max(2,Math.floor((rw-34)/52));for(var j=0;j<n;j++)prop(s,rx+10+j*(rw-40)/n,b,f*3+j,on);
          if(f%PER===0){c.fillStyle=SC[s];c.fillRect(x0,b+1,bw,3);}else{c.fillStyle="#24485a";c.fillRect(x0,b+1,bw,2);}
          /* Lampe: grün = richtig, rot = falsch, grau = Weiß nicht */
          var lx=rx+rw-13,ly=top+12,col=!a?(here?"#e8f0f5":"#28495a"):ok?"#3DDC97":ans[q.n]<0?"#8fa6b2":"#FF8A80";
          if(a||here){var gl=c.createRadialGradient(lx,ly,0,lx,ly,20);gl.addColorStop(0,col);gl.addColorStop(1,"rgba(0,0,0,0)");c.globalAlpha=.55;c.fillStyle=gl;c.fillRect(lx-20,ly-20,40,40);c.globalAlpha=1;}
          dot(lx,ly,5,col);c.font="600 10px "+getFont();c.textAlign="center";c.fillStyle=here?"#fff":"#8fb2c2";c.fillText(f+1,lx,ly+18);
          if(f%PER===0&&W>230){c.textAlign="left";c.font="700 11px "+getFont();var tw=c.measureText(ST[s]).width;rr(rx+4,top+3,tw+12,16,4,"#04121bdd");c.fillStyle=SC[s];c.fillText(ST[s],rx+10,top+15);}
          if(here&&flash>0){c.globalAlpha=flash*.45;rr(rx,top,rw,FH-8,3,fok>0?"#3DDC97":fok<0?"#FF8A80":"#8fa6b2");c.globalAlpha=1;}
        }
        /* Schacht und Kabine */
        rr(x0+3,base-(hi+1)*FH,sw,(hi-lo+1)*FH,0,"#071823");c.strokeStyle="#1e4356";c.lineWidth=1.5;var lb=base-lift*FH-4;c.beginPath();c.moveTo(x0+3+sw/2,0);c.lineTo(x0+3+sw/2,lb-FH+10);c.stroke();
        rr(x0+6,lb-FH+9,sw-6,FH-9,5,"#1d6a7c");rr(x0+9,lb-FH+12,sw-12,FH-15,4,"#dff6fa");bit(x0+3+sw/2,lb-3);
        if(hi===99&&base-100*FH>-60){var ty=base-100*FH;c.fillStyle="#24485a";c.fillRect(x0-5,ty-5,bw+10,8);c.strokeStyle="#dfe9ee";c.lineWidth=3;c.beginPath();c.moveTo(x0+bw/2,ty-5);c.lineTo(x0+bw/2,ty-42);c.stroke();c.fillStyle="#FFD166";c.beginPath();c.moveTo(x0+bw/2,ty-42);c.lineTo(x0+bw/2+26,ty-34+Math.sin(t*4)*2);c.lineTo(x0+bw/2,ty-24);c.fill();}
      }
      function loop(n){if(!run||!cv.isConnected){run=false;return;}requestAnimationFrame(loop);if(!cv.offsetParent&&!TSF)return;var dt=Math.min(.05,(n-last)/1000||0);last=n;t+=dt;flash=Math.max(0,flash-dt*1.3);hop=Math.max(0,hop-dt);var z=still()?1:Math.min(1,dt*4);lift+=(cur-lift)*z;y+=(cur-y)*(still()?1:Math.min(1,dt*3.2));draw();}
      size();var ro=window.ResizeObserver?new ResizeObserver(function(){size();draw();}):null;if(ro)ro.observe(cv);requestAnimationFrame(loop);
      return {hit:function(k){flash=1;fok=k;if(k>0)hop=.9;},stop:function(){run=false;if(ro)ro.disconnect();}};
    }
    function getFont(){return '"Outfit",system-ui,sans-serif';}

    /* ---- Spielbild: links der Turm, rechts die Frage ---- */
    function page(p,ask){ /* p = Bereich 0–9 (wie gespeichert); ask = genaue Frage */
      if(ask==null){ask=-1;for(var i=p*PER;i<Q.length&&ask<0;i++)if(!has(Q[i]))ask=i;if(ask<0)ask=firstOpen();if(ask<0)ask=Q.length-1;}
      cur=ask;idx=Math.floor(cur/PER);if(G)G.stop();
      root.innerHTML=fsHtml(true)+'<div class="tg"><div class="tg-l"><canvas id="tgCv" role="img" aria-label="Turm mit 100 Stockwerken. Bit fährt mit jeder Antwort ein Stockwerk höher."></canvas></div><div class="tg-r"><div class="tg-hud" id="tsHud"></div><div class="tg-dots" id="tgDots" role="group" aria-label="Fragen in diesem Bereich"></div><div id="tgBox"></div></div></div>'+GWP_SLOT("ts");
      G=tower($("tgCv"));hud();show();toGame();
    }
    function toGame(){ /* Spiel direkt unter die Menüleiste holen */
      if(TSF){root.scrollTop=0;return;}
      requestAnimationFrame(function(){var g=root.querySelector(".tg,.tg-res");if(!g)return;var nb=0;[].forEach.call(document.querySelectorAll("header,nav.site"),function(e){var p=getComputedStyle(e).position;if((p==="sticky"||p==="fixed")&&e.offsetParent!==null||p==="fixed")nb=Math.max(nb,e.offsetHeight);});window.scrollTo({left:0,top:window.scrollY+g.getBoundingClientRect().top-nb-12,behavior:"instant"});});
    }
    function hud(b){var t=tally();streak=t.s;best=t.b;
      $("tsHud").innerHTML='<span class="tg-pt'+(b?" ts-bump":"")+'"><small>Punkte</small><b>'+num(t.p)+'</b></span><span class="'+(t.s>=3?"ts-hot":"")+(b?" ts-bump":"")+'"><small>Serie</small><b>'+t.s+'</b></span><span><small>Richtig</small><b>'+nOk()+'</b></span><span class="tg-sp"></span><button type="button" id="tgAuto" aria-pressed="'+auto+'" title="Nach einer richtigen Antwort von selbst weitergehen">Auto-Weiter: '+(auto?"an":"aus")+'</button><button type="button" id="tsSnd" aria-pressed="'+snd+'">Ton: '+(snd?"an":"aus")+'</button><button type="button" data-tsfull="t" aria-pressed="'+TSF+'">'+(TSF?"Vollbild beenden":"⛶ Vollbild")+'</button>';}
    function dots(){var h="",k=idx*PER;for(var i=k;i<Math.min(k+PER,Q.length);i++){var q=Q[i],a=has(q);h+='<button type="button" data-go="'+i+'" class="'+(i===cur?"cur ":"")+(a?(isOk(q)?"ok":ans[q.n]<0?"dk":"no"):"")+'" aria-label="Frage '+(i+1)+(a?(isOk(q)?", richtig":ans[q.n]<0?", Weiß nicht":", falsch"):", offen")+'"'+(a||i===firstOpen()?"":" disabled")+'>'+(i+1)+'</button>';}$("tgDots").innerHTML='<b style="color:'+SC[idx]+'">'+ST[idx]+'</b>'+h;}
    function show(){
      clearTimeout(nextT);var q=Q[cur],a=ans[q.n],lock=a!=null;idx=Math.floor(cur/PER);dots();
      var h='<div class="tg-card tsq'+(lock?" ts-lock":"")+'" role="group" aria-label="Frage '+q.n+'"><p class="tg-n">Stockwerk '+(cur+1)+' von '+Q.length+'</p><p class="tg-q" lang="en">'+esc(q.q).replace(/_{3,}/g,'<span class="tg-gap">&nbsp;</span>')+'</p><div class="tg-a" lang="en">';
      q.o.forEach(function(o,i){var sel=a===i;h+='<button type="button" class="tg-o'+(lock?(o.ok?" good":sel?" bad":""):"")+'" data-q="'+q.n+'" data-i="'+i+'" aria-pressed="'+sel+'"'+(lock?" disabled":"")+'><i aria-hidden="true">'+"ABCD".charAt(i)+'</i><span>'+esc(o.t)+'</span></button>';});
      h+='</div><p class="ts-fb" aria-live="polite">'+(lock?fbHtml(q):"")+'</p><div class="tg-b">'+(cur>0?'<button type="button" class="btn" id="tsPrev">← Zurück</button>':"")+(lock&&a!==-1?"":'<button type="button" class="btn ts-dk'+(a===-1?" ts-pick":"")+'" data-q="'+q.n+'" data-i="-1"'+(lock?" disabled":"")+'>Weiß nicht</button>')+'<button type="button" class="btn key" id="tsNext"'+(lock?"":" hidden")+'>'+(firstOpen()<0&&cur===Q.length-1?"Ergebnis ansehen":"Weiter →")+'</button></div></div>';
      $("tgBox").innerHTML=h;
    }
    function goTo(i){cur=Math.max(0,Math.min(Q.length-1,i));show();}
    function next(){
      clearTimeout(nextT);
      if(!has(Q[cur]))return;
      var end=cur%PER===PER-1,s=stage(idx);
      if(end&&s.n===PER&&!$("tgStage")){stageDone();return;}
      if(cur<Q.length-1){goTo(cur+1);return;}
      var o=firstOpen();if(o>=0)goTo(o);else result();
    }
    function stageDone(){
      var s=stage(idx),lastS=idx===ST.length-1;
      $("tgBox").innerHTML='<div class="tg-card tg-st" id="tgStage" style="--k:'+SC[idx]+'"><p class="tg-n">Bereich '+(idx+1)+' von '+ST.length+'</p><h2>'+ST[idx]+' geschafft!</h2>'+stars(s.star)+'<p><b>'+s.c+' von '+PER+'</b> richtig</p><p class="hint">'+(lastS?"Du bist ganz oben. Jetzt kannst du dein Ergebnis ansehen.":"Nächster Halt: <b>"+ST[idx+1]+"</b>. Du kannst hier auch eine Pause machen, dein Stand ist gespeichert.")+'</p><div class="tg-b"><button type="button" class="btn key ts-pulse" id="tsNext">'+(lastS?"Ergebnis ansehen":"Weiter nach oben ↑")+'</button></div></div>';
      if(!still()){var r=$("tgStage").getBoundingClientRect();burst(r.left+r.width/2,r.top+90,s.star===3?120:60);}
      if(snd){streak=3;beep(1);}
      try{$("tsNext").focus({preventScroll:true});}catch(e){}
    }
    function answer(b){
      var q=Q[cur],pick=parseInt(b.getAttribute("data-i"),10);if(has(q)||String(q.n)!==b.getAttribute("data-q"))return;
      var ok=pick>=0&&!!q.o[pick].ok;ans[q.n]=pick;
      var x0=b.getBoundingClientRect();saveRun();hud(ok);show();
      var card=$("tgBox").firstChild,nb=card.querySelector('[data-i="'+pick+'"]')||card;
      G.hit(ok?1:pick<0?0:-1);fx(card,nb,ok,pick<0);
      var n=$("tsNext");if(n)try{n.focus({preventScroll:true});}catch(e){}
      if(ok&&auto)nextT=setTimeout(function(){if($("tgBox")&&!$("tgStage")&&root.offsetParent!==null||TSF)next();},1500);
    }
    document.addEventListener("keydown",function(e){
      if(!Q||introQ||!$("tgBox")||e.ctrlKey||e.metaKey||e.altKey||e.repeat||(!TSF&&!root.offsetParent))return;
      if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
      var k=e.key.toLowerCase(),i="abcd".indexOf(k);if(i<0)i="1234".indexOf(k);
      if(k.length===1&&i>=0){var b=root.querySelector('.tg-o[data-i="'+i+'"]:not(:disabled)');if(b){e.preventDefault();answer(b);}}
      else if(k==="0"||k==="w"){var w=root.querySelector(".ts-dk:not(:disabled)");if(w){e.preventDefault();answer(w);}}
      else if(e.key==="Enter"&&!(e.target.closest&&e.target.closest("button,a"))){var n=$("tsNext");if(n&&!n.hidden){e.preventDefault();next();}}
    });
    root.addEventListener("click",function(e){
      var b=e.target.closest("button");if(!b)return;
      if(b.hasAttribute("data-tsfull")){var fv=b.getAttribute("data-tsfull");tsFull(fv==="t"?!TSF:fv==="1");return;}
      if(!Q||introQ)return;
      if(b.id==="tsSnd"){snd=!snd;sset("tsSnd1",snd);hud();if(snd)beep(1);return;}
      if(b.id==="tgAuto"){auto=!auto;sset("tsAuto1",auto);hud();return;}
      if(b.hasAttribute("data-q")){answer(b);return;}
      if(b.hasAttribute("data-go")){goTo(+b.getAttribute("data-go"));return;}
      if(b.id==="tsPrev")goTo(cur-1);else if(b.id==="tsNext")next();
      else if(b.id==="tsAgain")start();
      else if(b.hasAttribute("data-tspdf"))savePdf();
      else if(b.id==="tsWrong"){$("tsWL").hidden=!$("tsWL").hidden;}
    });
    /* Ergebnis als PDF. Gespeichert wird über GWWorksheet.save (worksheet.js). Das Speichern-Fenster von claude.ai liegt außerhalb dieser Seite und wäre
       hinter dem echten Browser-Vollbild unsichtbar: Darum wird dieses vorher verlassen (fsKeep), die große Ansicht (Klasse ts-full) bleibt. */
    var RES=null;
    function leaveNative(){return new Promise(function(ok){
      if(!(window.claude&&typeof window.claude.use==="function")||!(document.fullscreenElement||document.webkitFullscreenElement)){ok();return;}
      var done=false,fin=function(){if(done)return;done=true;setTimeout(function(){fsKeep=false;ok();},120);};
      fsKeep=true;document.addEventListener("fullscreenchange",fin,{once:true});document.addEventListener("webkitfullscreenchange",fin,{once:true});setTimeout(fin,900);
      try{var ex=document.exitFullscreen||document.webkitExitFullscreen,pr=ex.call(document);if(pr&&pr.catch)pr.catch(function(){});}catch(e){}
    });}
    function pdfTell(t,st){[].forEach.call(root.querySelectorAll(".ts-pdfmsg"),function(m){m.textContent=String(t).replace(/ Bitte nutze die Word-Datei\.| oder wähle das andere Format/g,"");m.className="ts-pdfmsg"+(st?" "+st:"");});}
    function pdfBlocks(name){
      var B=function(t){return {t:t,b:1};},G="#1B7F4B",X="#B3261E",g="#555555",d=new Date(RES.ts),t=tally(),pc=function(x){return x.n?Math.round(x.c/x.n*100):0;};
      var o=[{k:"h1",r:["IT English Einstufungstest: Ergebnis"]}];
      if(name)o.push({k:"p",r:[B("Name: "),name]});
      o.push({k:"p",r:[B("Datum: "),d.toLocaleDateString("de-DE",{day:"numeric",month:"long",year:"numeric"})+", "+d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})+" Uhr"]});
      o.push({k:"box",r:[B("Geschätztes Niveau: "+(RES.lvl||"noch unter A1")),"\n"+RES.tot+" von "+Q.length+" Fragen richtig ("+Math.round(RES.tot/Q.length*100)+" %)"+(RES.dk?", "+RES.dk+"-mal „Weiß nicht“":"")+"\n"+(RES.lvl?LD[RES.lvl]:"Starte am besten mit dem Lernpfad für Einsteiger.")]});
      o.push({k:"h2",r:["Ergebnis nach Niveau"]});
      LV.forEach(function(l){var x=RES.by[l];o.push({k:"small",r:[B(l+": "),x.c+" von "+x.n+" richtig ("+pc(x)+" %)"]});});
      o.push({k:"h2",r:["Ergebnis nach Grammatikthema (schwächste zuerst)"]});
      Object.keys(RES.ar).sort(function(a,b){return RES.ar[a].c/RES.ar[a].n-RES.ar[b].c/RES.ar[b].n;}).forEach(function(k){var x=RES.ar[k];o.push({k:"small",r:[B(k+": "),x.c+" von "+x.n+" richtig ("+pc(x)+" %)"]});});
      o.push({k:"h2",r:["Spielstand"]},{k:"small",r:[num(t.p)+" Punkte, längste Serie: "+t.b+". Beides zählt nicht für das Niveau."]});
      o.push({k:"h2",r:["Meine Fehler mit Lösung ("+RES.wrong.length+")"]});
      if(!RES.wrong.length)o.push({k:"p",r:["Keine Fehler. Alle Fragen richtig beantwortet!"]});
      RES.wrong.forEach(function(q){var a=ans[q.n],cor=q.o.filter(function(x){return x.ok;})[0].t,dk=a==null||a<0;
        o.push({k:"line",keep:66,r:[B(q.n+". "),"("+q.l+") "+q.q]});
        o.push({k:"small",r:["Deine Antwort: ",dk?{t:"Weiß nicht",c:g}:{t:q.o[a].t,b:1,c:X},"    Richtig: ",{t:cor,b:1,c:G}]});
        o.push({k:"small",r:[{t:"Thema: "+q.ar+(q.e?" · "+q.e:""),c:g}]});});
      o.push({k:"foot",r:["Das Niveau ist eine grobe Schätzung: Ein Multiple-Choice-Test kann Sprechen und Schreiben nicht prüfen. Diese Datei wurde im Browser erstellt, es wurden keine Daten übertragen. IT English Learning Gateway · www.englischtraineronline.com"]});
      return o;
    }
    var pdfBusy=false;
    function savePdf(){
      if(!RES||pdfBusy)return;
      if(!window.GWWorksheet){pdfTell("Die PDF-Funktion ist noch nicht geladen. Bitte lade die Seite neu. Dein Ergebnis bleibt gespeichert.","bad");return;}
      pdfBusy=true;setTimeout(function(){pdfBusy=false;},1500);
      var name=($("tsName")?$("tsName").value:"").trim(),d=new Date(RES.ts),z=function(n){return (n<10?"0":"")+n;};
      var safe=name.replace(/[^A-Za-z0-9ÄÖÜäöüß ._-]/g,"").replace(/\s+/g,"-").slice(0,40);
      var base="IT-English-Einstufungstest-"+(safe?safe+"-":"")+d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()),bl=pdfBlocks(name);
      pdfTell("PDF wird erstellt …","wait");
      leaveNative().then(function(){window.GWWorksheet.save("pdf",base,bl,pdfTell);});
    }
    function game(){
      var t=tally(),pf=0,dk=0,h='<h2 class="sec">Dein Weg durch den Turm</h2><div class="tg-bd"><div><b>'+num(t.p)+'</b>Punkte</div><div><b>'+t.b+'</b>längste Serie</div>',m="";
      for(var k=ST.length-1;k>=0;k--){var s=stage(k);if(s.c>=9)pf++;m+='<b>'+ST[k]+'</b>';Q.slice(k*PER,k*PER+PER).forEach(function(q){m+='<i class="'+(!has(q)||ans[q.n]<0?"dk":isOk(q)?"ok":"no")+'"></i>';});m+=stars(s.n?s.star:0);}
      Q.forEach(function(q){if(ans[q.n]===-1)dk++;});
      return h+'<div><b>'+pf+'</b>'+(pf===1?"Bereich":"Bereiche")+' mit drei Sternen</div><div><b>'+dk+'</b>mal ehrlich „Weiß nicht“</div></div><div class="xq" style="margin-top:14px"><div class="tg-map" role="img" aria-label="Alle Antworten nach Stockwerken: '+nOk()+' richtig">'+m+'</div><p class="hint" style="margin:10px 0 0">Grün = richtig, Rot = falsch, Grau = Weiß nicht. Punkte und Sterne zählen nicht für dein Niveau.</p></div>';
    }
    function result(old){
      clearTimeout(nextT);if(G){G.stop();G=null;}
      var by={},ar={},tot=0;LV.forEach(function(l){by[l]={n:0,c:0};});
      var wrong=[];
      Q.forEach(function(q){var a=ans[q.n],ok=a!=null&&a>=0&&q.o[a].ok;by[q.l].n++;if(ok){by[q.l].c++;tot++;}else wrong.push(q);
        ar[q.ar]=ar[q.ar]||{n:0,c:0};ar[q.ar].n++;if(ok)ar[q.ar].c++;});
      var lvl=null,cn=0,cc=0;for(var i=0;i<LV.length;i++){var t=by[LV[i]];cn+=t.n;cc+=t.c;if(t.n&&t.c/t.n>=0.6&&cc/cn>=0.55)lvl=LV[i];}
      if(!lvl&&tot>=25)lvl="A1";
      if(!old){var ra={};Q.forEach(function(q){var v=ans[q.n];if(v!=null)ra[q.n]=v<0?-1:q.o[v].oi;});sset("tsRes1",{ts:Date.now(),lvl:lvl||"",tot:tot,a:ra});sdel("tsRun1");}
      var sv=sget("tsRes1",null),ndk=0;Q.forEach(function(q){if(ans[q.n]===-1)ndk++;});
      RES={ts:(sv&&+sv.ts)||Date.now(),lvl:lvl,tot:tot,by:by,ar:ar,wrong:wrong,dk:ndk};
      var h=fsHtml(false)+'<div class="xq tg-res"><div class="tg-lv'+(old?"":" go")+(lvl?"":" lo")+'"><b>'+(lvl||"unter A1")+'</b></div><div><p class="hint">Dein Ergebnis</p><div class="xbig">'+(lvl?'Geschätztes Niveau: '+lvl:'Geschätztes Niveau: noch unter A1')+'</div><p><b>'+tot+' von '+Q.length+'</b> richtig.</p>'+(lvl?'<p>'+esc(LD[lvl])+'</p>':'<p>Starte am besten mit dem Lernpfad für Einsteiger.</p>')+
      '<p class="hint">Als Niveau gilt die höchste Stufe, bei der du mindestens 60 % der Fragen dieser Stufe und insgesamt mindestens 55 % aller Fragen bis zu dieser Stufe richtig hattest. Ein einzelner Ausrutscher bei leichten Fragen wirft dich also nicht auf ein niedrigeres Niveau zurück. Bei weniger als 25 richtigen Antworten liegt das Ergebnis im Zufallsbereich (noch unter A1); ab 25 richtigen Antworten gilt mindestens A1. Das ist eine grobe Schätzung. Ein Online-Test mit Multiple Choice kann Sprechen und Schreiben nicht prüfen.</p></div></div>'+
      '<div class="xq ts-pdf"><h2 class="xh3" style="margin-top:0">Ergebnis als PDF speichern</h2><p class="hint">Mit Niveau, Auswertung nach Grammatikthemen und allen Fehlern samt Lösung. Der Name steht nur in deiner Datei.</p><div class="xrow"><label>Name (freiwillig)<input id="tsName" type="text" maxlength="60" autocomplete="name"></label><button type="button" class="btn" data-tspdf="1">Als PDF speichern</button></div><p class="ts-pdfmsg" role="status" aria-live="polite"></p></div>'+game();
      h+='<h2 class="sec">Ergebnis nach Niveau</h2><div class="xq">';
      LV.forEach(function(l){var t=by[l],p=t.n?Math.round(t.c/t.n*100):0;h+='<div style="margin:8px 0"><b>'+l+'</b> · '+t.c+' / '+t.n+' ('+p+' %)<div class="progbar"><i style="width:'+p+'%"></i></div></div>';});
      h+='</div><h2 class="sec">Ergebnis nach Grammatikthema</h2><div class="xq">';
      Object.keys(ar).sort(function(a,b){return ar[a].c/ar[a].n-ar[b].c/ar[b].n;}).forEach(function(k){var t=ar[k],p=Math.round(t.c/t.n*100);h+='<div style="margin:8px 0"><b>'+esc(k)+'</b> · '+t.c+' / '+t.n+' ('+p+' %)<div class="progbar"><i style="width:'+p+'%"></i></div></div>';});
      var nx=RECO[lvl||"A1"],wk=Object.keys(ar).filter(function(k){return ar[k].c<ar[k].n;}).sort(function(a,b){return ar[a].c/ar[a].n-ar[b].c/ar[b].n;}).slice(0,2);
      var cd=function(u,b,t){return '<a class="xlk" href="'+u+'"><b>'+b+'</b><br>'+t+'</a>';};
      h+='</div><h2 class="sec">Nächste Schritte</h2><p>Passend zu '+(lvl?'deinem Niveau '+lvl:'deinem Ergebnis')+':</p><div class="xlinks">'
        +cd('#heute','Mikrolernen: dein Plan für 15 Minuten','Wiederholen, ein Thema und Sprechen. Dein Niveau ist schon eingestellt.')
        +cd('#lexicon?lf='+nx.lf,'Wortschatz: '+nx.lf,'Vokabelquiz: '+esc(nx.w))
        +cd('../thema/'+nx.lf.toLowerCase()+'/','Lernfeld: '+nx.lf,esc(nx.n))
        +cd('#dialoge?'+nx.d[0],'Dialog: '+esc(nx.d[1]),'Ein Gespräch auf Niveau '+nx.d[2])
        +cd('#hoertrainer?'+nx.h[0],'Hören: '+esc(nx.h[1]),'Eine Aufnahme auf Niveau '+nx.h[2])
        +cd('#grammar','Grammatik'+(wk.length?': '+esc(wk.join(' und ')):''),wk.length?'Hier hattest du die meisten Fehler.':'439 Units mit Prompt, Quiz und Video')
        +cd('#fehler','Häufige Fehler','Satz-Check zu typischen Fehlern deutscher Sprecher')
        +cd(nx.x[0],nx.x[1],nx.x[2])+'</div>';
      h+='<div class="xrow" style="margin-top:18px"><button type="button" class="btn key" id="tsAgain">Test wiederholen</button><button type="button" class="btn" id="tsWrong">Meine Fehler anzeigen ('+wrong.length+')</button><button type="button" class="btn" data-tspdf="1">Als PDF speichern</button></div><p class="ts-pdfmsg"></p>';
      h+=GWP_SLOT("ts");
      h+='<div id="tsWL" hidden>'+wrong.map(function(q){var a=ans[q.n],cor=q.o.filter(function(o){return o.ok;})[0].t;return '<div class="xq"><p><b>'+q.n+'.</b> ('+q.l+') '+esc(q.q)+'</p><p>Deine Antwort: <b>'+(a==null||a<0?'– (Weiß nicht)':esc(q.o[a].t))+'</b><br>Richtig: <b>'+esc(cor)+'</b></p><p class="hint">Thema: '+esc(q.ar)+(q.e?' · '+esc(q.e):'')+'</p></div>';}).join("")+'</div>';
      root.innerHTML=h;toGame();
      if(!old&&!still()){burst(window.innerWidth*.3,180,110);burst(window.innerWidth*.7,180,110);}
      if(!old&&snd){streak=3;beep(1);}
    }
    intro();
  }).catch(function(){root.innerHTML='<p class="empty">Der Test konnte nicht geladen werden.</p>';});
};

function go(){var r=location.hash.slice(1).split("?")[0];var map={fehler:"fehler",phrasal:"phrasal",linking:"linking",email:"email",lernpfad:"lernpfad",recherche:"recherche",tutorials:"tutorials",gaming:"gaming",computergeschichte:"computergeschichte",techclouds:"techclouds",lexicon:"lexicon",praesentieren:"praesentieren",notes:"archiv",einstufung:"einstufung",phrasen:"phrasen"};var k=map[r];if(k&&!inited[k]){inited[k]=1;INIT[k]();}}
window.addEventListener("hashchange",go);go();
})();
