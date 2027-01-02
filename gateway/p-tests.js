/* Seite Tests. Bis 27.12.2026 stand dieser Teil in index.html; lazy.js lädt ihn, wenn die Seite geöffnet wird. */
(function(){
  var app=document.getElementById("tbApp"); if(!app) return;
  var IDX=null, CACHE={}, R=null, DOC=null, LASTSET=null, applied="";
  var S={goal:"online", fb:"learn", n:20, lfs:{}, off:{}, seed:0, key:true, expl:true, mode:"lf", txt:null, mix:""};
  var srcHost=null;
  function hasText(){ return !!(S.txt&&S.txt.text&&window.TextGen); }
  var MCC={k:"",v:[]};
  function txtAll(){ if(!hasText()) return []; var t=S.txt.text, k=t.length+"|"+t.slice(0,40)+t.slice(-40)+"|"+(S.seed||1)+"|"+(S.txt.names||[]).join(","); if(MCC.k!==k) MCC={k:k,v:window.TextGen.makeMC(t,1000,S.seed||1,(S.txt.names||[]).join(", "))}; return MCC.v; }
  function txtSet(){ return txtAll().slice(0,S.n); }
  function goLabel(){ return S.goal==="online"?"Quiz aus meiner Datei starten →":S.goal==="test"?"Test aus meiner Datei erstellen →":"Arbeitsblatt aus meiner Datei erstellen →"; }
  function readyHtml(){
    var av=txtAll().length, mk=Math.min(av,S.n), nm=(S.txt.names||[]).join(", ");
    return '<b>✓ Deine Datei ist geladen</b> ('+esc(nm)+', '+S.txt.text.length.toLocaleString("de-DE")+' Zeichen). Die Fragen entstehen aus dem gesamten Inhalt.'
      +'<br>Aus deiner Datei lassen sich bis zu <b>'+av+'</b> Fragen bilden'+(S.n>av?'. Mehr als '+av+' sind nicht möglich, du bekommst <b>'+mk+'</b>':'; du erhältst <b>'+mk+'</b>')+'.'+(function(){var x=txtAll().slice(0,mk).filter(function(q){return q.rx;}).length; return x?' <small>('+x+' davon stammen aus kurzen Zeilen ohne ganzen Satz, weil der Text zu wenige ganze Sätze hat. Prüfe diese Fragen besonders.)</small>':'';})()
      +'<ol class="tb-steps"><li>Wähle oben, was du erstellen möchtest (online üben, Test oder Arbeitsblatt).</li><li>Wähle die Anzahl der Fragen (bis 100).</li><li><b>Klicke auf den Button „'+goLabel().replace(" →","")+'“ direkt darunter.</b></li></ol>';
  }
  function ensureHost(){
    if(srcHost||!window.SourceUpload) return;
    srcHost=document.createElement("div");
    window.SourceUpload.mount(srcHost,{lang:"de",full:true,onChange:function(r){
      var had=hasText(); S.txt=r; var now=hasText();
      if(now&&!had) S.mode="text"; if(!now) S.mode="lf";
      if(DOC||R) return;
      if(had!==now){ render(false); if(now){ var rb=document.getElementById("tbTxtInfo"); if(rb&&rb.scrollIntoView) rb.scrollIntoView({behavior:"smooth",block:"center"}); } } else updateTxtInfo();
    }});
  }
  function updateTxtInfo(){
    var i=document.getElementById("tbTxtInfo"); if(!i) return;
    var n=txtAll().length; i.innerHTML=readyHtml();
    var b=app.querySelector('[data-act="start"]'); if(b) b.disabled=!n;
  }
  var SEC={core:"Kern",extra:"Extra",history:"Geschichte"};
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
  function escq(x){return bt((window.GWCQ||String)(esc(x))).replace(/\n/g,'<br>').replace(/ {2,}/g,function(m){return '&nbsp;'.repeat(m.length)})}
  /* `Code` in den Fragen (Originaltexte, Kali, Tutorials): am Bildschirm und im Dokument als Code, in Word und PDF ohne die Zeichen */
  function bt(h){ return String(h).replace(/`([^`]+)`/g,'<code>$1</code>'); }
  function nob(x){ return String(x).replace(/`([^`]+)`/g,'$1'); }
  function rng(seed){ var a=seed>>>0; return function(){ a=(a+0x6D2B79F5)>>>0; var t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
  function shuf(a,r){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(r()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
  function tkey(lf,t){ return lf+"|"+t.s+"|"+t.n; }
  function tname(t){ return (SEC[t.s]||t.s)+" "+t.n+": "+t.t; }
  function lfById(id){ for(var i=0;i<IDX.lfs.length;i++) if(IDX.lfs[i].id===id) return IDX.lfs[i]; return null; }
  function selLFs(){ return IDX.lfs.filter(function(l){return S.lfs[l.id];}); }
  /* only ticked topics count: a Lernfeld ticked by hand starts with no topic chosen, the student must pick topics */
  function activeTopics(){ var out=[]; selLFs().forEach(function(l){ l.topics.forEach(function(t){ if(!S.off[tkey(l.id,t)]) out.push({lf:l.id,t:t}); }); }); return out; }
  function groups(){
    var g=[["Lernfelder",/^LF\d+[ab]?$/],["Fit-Kurse (Grundlagen)",/^LF-F/],["IT-Systemmanagement",/^ITSM/],["Büromanagement",/^BM-/],["Zusatzqualifikationen",/^ZQ-/]];
    function nk(id){ var m=/^(.*?)(\d+)([a-z]?)$/.exec(id); return m?[m[1],parseInt(m[2],10),m[3]]:[id,0,""]; }
    function nat(a,b){ var x=nk(a.id), y=nk(b.id); return x[0]<y[0]?-1:x[0]>y[0]?1:(x[1]-y[1])||(x[2]<y[2]?-1:x[2]>y[2]?1:0); }
    return g.map(function(x){ var ls=IDX.lfs.filter(function(l){return x[1].test(l.id);}); if(x[0]!=="Lernfelder"&&x[0]!=="Zusatzqualifikationen") ls=ls.slice().sort(nat); return {name:x[0],lfs:ls}; }).filter(function(x){return x.lfs.length;});
  }
  function dispLFs(){ var out=[]; groups().forEach(function(g){ g.lfs.forEach(function(l){ if(S.lfs[l.id]) out.push(l); }); }); return out; }
  function loadLF(id){
    if(CACHE[id]) return Promise.resolve(CACHE[id]);
    return fetch("q-"+id+".json?v="+encodeURIComponent(String(IDX&&IDX.version||"")),{cache:"force-cache"}).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).then(function(d){ CACHE[id]=d; return d; });
  }

  /* ---------- setup ---------- */
  var UI={open:""};
  function lfTitle(l){ return l.id+(l.name?' · '+l.name:''); }
  function setupView(){
    var at=activeTopics(), nq=at.reduce(function(s,x){return s+x.t.c;},0), nl=selLFs().length, h="";
    var tm=S.mode==="text"&&hasText();
    var sr=savedRun();
    if(sr) h+='<div class="tb-ready"><b>Du hast einen Online-Test angefangen:</b> Frage '+(Math.min(sr.i|0,(sr.tot|0)-1)+1)+' von '+(sr.tot|0)+' ('+(sr.mix?'Zufallstest':esc(sr.lfs.slice(0,6).join(", "))+(sr.lfs.length>6?' …':''))+').<div class="vt-row" style="margin-top:8px"><button type="button" class="gw" data-act="resume">Weitermachen →</button><button type="button" class="btn" data-act="droprun">Verwerfen</button></div></div>';
    h+=zufallHtml();
    h+='<div class="ws-gen">';
    h+='<button type="button" class="btn ws-reset" data-act="reset" title="Seite neu laden und alles zurücksetzen (dein Spielstand bleibt erhalten)"><span aria-hidden="true">↻</span> Neu starten</button>';
    if(hasText()) h+='<h2 class="sec ws-h">Woher sollen die Fragen kommen?</h2><div class="vt-row">'+[["lf","Lernfeld-Fragen"],["text","Mein Text (automatisch)"]].map(function(x){return '<button type="button" class="vt-seg" data-mode="'+x[0]+'" aria-pressed="'+(S.mode===x[0])+'">'+x[1]+'</button>';}).join("")+'</div>';
    if(!tm&&S.n>50) S.n=50;
    if(tm){ nq=txtAll().length; h+='<p class="hint">Die Fragen werden automatisch aus deinem Text erstellt (Lückensätze mit vier Wörtern aus dem Text). Richtig ist das Wort, das in deinem Text steht. Prüfe die Fragen, bevor du sie im Unterricht einsetzt.</p>'; }
    else {
    var dl=dispLFs(), tot=0, exp=0; dl.forEach(function(l){ tot+=l.topics.length; l.topics.forEach(function(t){ if(!S.off[tkey(l.id,t)]) exp++; }); });
    if(!nl&&UI.open==="tp") UI.open="";
    h+='<h2 class="sec'+(hasText()?'':' ws-h')+'">1. Themen wählen</h2>';
    h+='<div class="ws-pick"><div class="ws-f"><span class="vt-lbl" id="tbLFl">Lernfelder / Bereiche</span><details class="ws-dd" data-dd="lf"'+(UI.open==="lf"?' open':'')+'><summary aria-labelledby="tbLFl tbLFs"><span id="tbLFs">'+(nl?'<b>'+nl+'</b> '+(nl===1?'Lernfeld':'Lernfelder')+' gewählt':'Lernfelder auswählen ('+IDX.lfs.length+')')+'</span></summary>'
      +'<div class="ws-panel"><div class="ws-pa"><button type="button" class="btn" data-act="core">Alle Lernfelder LF1–LF12b</button><button type="button" class="btn ws-clr" data-act="clr"'+(nl?'':' disabled')+'>✕ Alle abwählen'+(nl?' ('+nl+')':'')+'</button><button type="button" class="btn ws-done" data-act="ddclose">Fertig ✓</button></div>';
    groups().forEach(function(g){
      var gon=g.lfs.filter(function(l){return S.lfs[l.id];}).length;
      h+='<p class="tb-grp">'+esc(g.name)+' <button type="button" class="btn ws-gt" data-grptog="'+esc(g.name)+'">'+(gon?'✕ Abwählen ('+gon+')':'Alle auswählen')+'</button></p><div class="vt-chips">'+g.lfs.map(function(l){
        var on=!!S.lfs[l.id], n=l.topics.length;
        return '<label class="vt-chip'+(on?' on':'')+'"><input type="checkbox" data-lf="'+esc(l.id)+'"'+(on?' checked':'')+'> <span>'+esc(lfTitle(l))+'</span> <small>'+n+'</small></label>';
      }).join("")+'</div>';
    });
    h+='</div></details></div>';
    h+='<div class="ws-f"><span class="vt-lbl" id="tbTPl">Einzelne Themen</span>';
    if(nl){
      h+='<details class="ws-dd'+(at.length?'':' ws-need')+'" data-dd="tp"'+(UI.open==="tp"?' open':'')+'><summary aria-labelledby="tbTPl tbTPs"><span id="tbTPs">'+(at.length===tot?'Alle <b style="margin-left:5px">'+tot+'</b> Themen':(at.length?'<b>'+at.length+'</b> von '+tot+' Themen':'Themen auswählen ('+tot+')'))+'</span></summary>'
        +'<div class="ws-panel"><div class="ws-pa"><button type="button" class="btn" data-act="tpall"'+(exp===tot?' disabled':'')+'>Alle auswählen</button><button type="button" class="btn ws-clr" data-act="tpnone"'+(exp?'':' disabled')+'>✕ Alle abwählen</button><button type="button" class="btn ws-done" data-act="ddclose">Fertig ✓</button></div>';
      dl.forEach(function(l){
        var ton=l.topics.filter(function(t){return !S.off[tkey(l.id,t)];}).length;
        h+='<p class="tb-grp">'+esc(lfTitle(l))+' <button type="button" class="btn ws-gt" data-lftog="'+esc(l.id)+'">'+(ton?'✕ Alle aus ('+ton+')':'Alle auswählen')+'</button> <button type="button" class="btn ws-gt" data-rm="'+esc(l.id)+'">Lernfeld entfernen</button>'+(ton?'':'<span class="ws-allnote">Noch kein Thema gewählt</span>')+'</p><div class="tb-tl">'+l.topics.map(function(t){
          var k=tkey(l.id,t); return '<label class="chk"><input type="checkbox" data-topic="'+esc(k)+'"'+(S.off[k]?'':' checked')+'> <span>'+esc(tname(t))+' <small>('+t.c+')</small></span></label>';
        }).join("")+'</div>';
      });
      h+='</div></details>';
    } else h+='<div class="ws-ddoff">Zuerst ein Lernfeld wählen</div>';
    h+='</div></div>';
    h+='<div class="ws-sel" aria-label="Gewählte Lernfelder">'+(nl?dl.slice(0,10).map(function(l){ return '<button type="button" class="ws-tag" data-rm="'+esc(l.id)+'" title="'+esc(lfTitle(l))+' entfernen" aria-label="'+esc(lfTitle(l))+' entfernen"><span>'+esc(l.id)+'</span> <b aria-hidden="true">×</b></button>'; }).join("")+(nl>10?'<span class="ws-more">+ '+(nl-10)+' weitere</span>':''):'<span class="ws-more">Noch kein Lernfeld gewählt.</span>')+'</div>';
    h+='<div class="vt-row"><button type="button" class="btn" data-act="rand3">🎲 3 zufällige Lernfelder</button><button type="button" class="btn" data-act="core">Alle Lernfelder LF1–LF12b</button>'+(nl?'<button type="button" class="btn" data-act="none">Auswahl leeren</button>':'')+'</div>';
    h+='<p class="vt-info"><b>'+nl+'</b> '+(nl===1?'Lernfeld':'Lernfelder')+', <b>'+at.length+'</b> Themen, <b>'+nq+'</b> Fragen zur Auswahl.</p>';
    }
    h+='<h2 class="sec">'+(tm?'':'2. ')+'Was möchtest du erstellen?</h2><div class="vt-row">'+[["online","Online üben"],["test","Test (Dokument)"],["sheet","Arbeitsblatt (Dokument)"]].map(function(x){return '<button type="button" class="vt-seg" data-goal="'+x[0]+'" aria-pressed="'+(S.goal===x[0])+'">'+x[1]+'</button>';}).join("")+'</div>';
    if(S.goal==="online"){
      h+='<p class="vt-lbl">Feedback</p><div class="vt-row">'+[["learn","Nach jeder Frage (Lernmodus)"],["exam","Erst am Ende (Prüfungsmodus)"]].map(function(x){return '<button type="button" class="vt-seg" data-fb="'+x[0]+'" aria-pressed="'+(S.fb===x[0])+'">'+x[1]+'</button>';}).join("")+'</div>';
    } else {
      h+='<div class="vt-row"><label class="chk"><input type="checkbox" data-opt="key"'+(S.key?' checked':'')+'> Lösungsblatt am Ende</label><label class="chk"><input type="checkbox" data-opt="expl"'+(S.expl?' checked':'')+'> mit kurzen Erklärungen</label></div>';
    }
    h+='<p class="vt-lbl">Anzahl der Fragen</p><div class="vt-row">'+(tm?[10,20,30,50,100]:[10,20,30,50]).map(function(c){return '<button type="button" class="vt-seg" data-n="'+c+'" aria-pressed="'+(S.n===c)+'">'+c+'</button>';}).join("")+'</div>';
    if(tm) h+='<div class="tb-ready" id="tbTxtInfo">'+readyHtml()+'</div>';
    h+='<div class="vt-start"><button type="button" class="gw tb-go" data-act="start"'+(nq?'':' disabled')+'>'+(tm?goLabel():(S.goal==="online"?'Los geht’s →':'Dokument erstellen →'))+'</button>'+(S.goal==="online"?' <button type="button" class="gw" data-act="startfs"'+(nq?'':' disabled')+'>⛶ Im Vollbild starten</button> <button type="button" class="gw" data-act="sofa" title="'+esc((window.GWSofa&&window.GWSofa.tip)||"")+'"'+(nq?'':' disabled')+'>🛋 Sofa-Modus</button>':'')+'</div>';
    if(!nq) h+='<p class="hint">'+(tm?'Aus diesem Text lassen sich keine Fragen bilden. Lade einen längeren Text mit ganzen englischen Sätzen hoch.':(nl?'Noch kein Thema gewählt. Wähle jetzt unter „Einzelne Themen“ die Themen aus, die du üben möchtest.':'Wähle mindestens ein Lernfeld aus.'))+'</p>';
    h+='</div>';
    h+='<div class="tb-prof"><p class="tb-ptitle">🎮 Dein Spielstand (Online üben)</p>'+lvBar()+(TP.rounds?'<p class="tb-psub2"><b>'+TP.rounds+'</b> '+(TP.rounds===1?'Test':'Tests')+' · <b>'+TP.ok+'</b> von '+TP.q+' Fragen richtig ('+Math.round(TP.ok/Math.max(1,TP.q)*100)+' %) · beste Serie <b>'+TP.bs+'</b> · bester Test <b>'+nf(TP.top)+'</b> Punkte</p>':'<p class="tb-psub2">Jede richtige Antwort bringt 100 Punkte. Mit einer Serie richtiger Antworten steigt der Multiplikator bis ×2,0. Sammle Punkte und steige vom Trainee bis zum Exam Master auf.</p>')+'</div>';
    h+='<div data-gwp="tb"></div>';
    return h;
  }
  var NOTES='<div class="ws-notes"><h2 class="sec">Gut zu wissen</h2>'
    +'<p class="sub">Stelle dir Tests und Arbeitsblätter zu den Lernfeld-Themen zusammen. Du kannst direkt online üben und siehst nach jeder Antwort, ob sie richtig oder falsch war, mit der richtigen Lösung. Oder du lädst alles als Word- oder PDF-Datei herunter. Für Wortschatz-Übungen nutze die <a href="#arbeitsblatt">Arbeitsblätter</a>.</p>'
    +'<p class="disc"><b>Info:</b> Die Fragen sind originale Übungsfragen im IHK-Stil auf Englisch (Niveau A2–B1), keine offiziellen IHK-Prüfungsfragen. Pro Thema stehen bis zu 50 Fragen bereit.</p>'
    +'</div>';

  /* ---------- set building ---------- */
  /* full = alle Fragen der Auswahl in der Reihenfolge dieser Zufallszahl (Online-Test: daraus kommen die ersten S.n noch nicht gelösten, siehe go) */
  function DN(){ return window.GWDone; }
  function qd(q){ return q.k?DN().id(q.k,""):DN().id(q.q,q.o[q.a]); }
  function buildSet(full){
    if(S.mix) return buildMix(full);
    if(S.mode==="text"&&hasText()) return Promise.resolve(txtSet());
    var at=activeTopics(), ids={};
    at.forEach(function(x){ ids[x.lf]=1; });
    app.innerHTML='<p class="hint">Die Fragen werden geladen …</p>';
    return Promise.all(Object.keys(ids).map(loadLF)).then(function(){
      var pool=[];
      at.forEach(function(x){
        var f=CACHE[x.lf]; if(!f) return;
        f.topics.forEach(function(t){ if(t.s===x.t.s&&t.n===x.t.n) t.q.forEach(function(q){ if(!q.x) pool.push({q:q,lf:x.lf,t:t}); }); });
      });
      var r=rng(S.seed), dupQ=window.GWDup(), pick=shuf(pool,r).filter(function(p){ return !dupQ.seen(p.q.q,p.q.o[p.q.a]); }); if(!full) pick=pick.slice(0,S.n);
      return pick.map(function(p,i){
        var ro=rng(S.seed*31+i*7919+1), order=p.q.f?[0,1,2,3]:shuf([0,1,2,3],ro);
        return {q:p.q.q,o:order.map(function(k){return p.q.o[k];}),a:order.indexOf(p.q.a),e:p.q.e,topic:p.lf+" · "+tname(p.t)};
      });
    });
  }
  /* ---------- Zufallstest (2.1.2027, Kips Wunsch): Themen und Fragen gewürfelt, aus den Lernfeldern und allen anderen Bereichen des Gateways ----------
     S.mix = Buchstaben der erlaubten Bereiche (ZA) oder "" = gewöhnlicher Test. Themen und Fragen hängen nur von S.mix, S.n und S.seed ab: gleicher Link = gleicher Test.
     Etwa jedes zweite Thema ist ein Lernfeld-Thema (Gruppe 1). Die anderen Bereiche liefert quizneu.js (topics, stock). */
  var ZA=[["L","Lernfelder LF1–LF12b",/^LF\d+[ab]?$/],["F","Fit-Kurse (Grundlagen)",/^LF-F/],["I","IT-Systemmanagement",/^ITSM/],["B","Büromanagement",/^BM-/],["Z","Zusatzqualifikationen",/^ZQ-/],
    ["g","Grammatik"],["f","Häufige Fehler"],["l","Wortlisten"],["r","Recherche"],["h","Computergeschichte"],["w","Tutorials"],["v","Videospiele"],["x","RFC-Index"],["o","Originaltexte"],["y","Kali Linux"],["i","Linux"]];
  var ZOFF={}, ROLL=false, QN=null;
  function zaOn(){ return ZA.filter(function(a){ return !ZOFF[a[0]]; }).map(function(a){ return a[0]; }).join(""); }
  function zaName(k){ for(var i=0;i<ZA.length;i++) if(ZA[i][0]===k) return ZA[i][1]; return k; }
  function isLF(q){ return !!lfById(String(q&&q.topic||"").split(" · ")[0]); }
  function quizNeu(){
    if(window.GWQuizNeu) return Promise.resolve(window.GWQuizNeu);
    return QN||(QN=new Promise(function(ok,no){ var e=document.createElement("script"); e.src="../quizneu.js"; e.onload=function(){ ok(window.GWQuizNeu); }; e.onerror=function(){ QN=null; e.remove(); no(new Error("quizneu")); }; document.body.appendChild(e); }));
  }
  function plain(h){ var d=document.createElement("div"); d.innerHTML=h; return d.textContent; }
  function buildMix(full){
    var n=S.n, K=n<=10?5:n<=20?8:n<=30?10:12, r=rng(S.seed), T={}, used={}, bag={}, sets=[], sum=0;
    var G=S.mix.split("").filter(function(k){ return zaName(k)!==k; }), A=G.filter(function(k){ return k<"a"; }), B=G.filter(function(k){ return k>="a"; });
    app.innerHTML='<p class="hint" role="status">🎲 Der Zufallstest wird gewürfelt …</p>';
    function draw(key,list){ if(!bag[key]||!bag[key].length) bag[key]=shuf(list,r); return bag[key].pop(); }   /* ohne Zurücklegen: erst alle einmal, dann von vorn */
    function area(i){
      if(!A.length||(B.length&&i%2)) return draw("B",B);
      var o=A.filter(function(k){ return k!=="L"; });
      return A.indexOf("L")>=0&&(!o.length||r()<.7)?"L":draw("A",o);
    }
    function lfsOf(k){ var re=ZA.filter(function(a){ return a[0]===k; })[0][2]; return IDX.lfs.filter(function(l){ return re.test(l.id)&&l.topics.length; }); }
    function pick(k){
      var t, key;
      for(var i=0;i<40;i++){
        if(k<"a"){ var l=draw("lf"+k,lfsOf(k)); t={lf:l.id,t:l.topics[Math.floor(r()*l.topics.length)]}; key=tkey(l.id,t.t); }
        else { t=T[k][Math.floor(r()*T[k].length)]; key=t.s; }
        if(!used[key]){ used[key]=1; return t; }
      }
      return null;
    }
    function load(t){
      if(t.lf) return loadLF(t.lf).then(function(d){ var x=d.topics.filter(function(y){ return y.s===t.t.s&&y.n===t.t.n; })[0]; return {name:t.lf+" · "+tname(t.t),L:(x?x.q:[]).filter(function(q){ return !q.x; })}; });
      return window.GWQuizNeu.stock(t.s).then(function(a){ return {name:zaName(t.b)+" · "+t.t,L:a.L.map(function(q){ return q.h?{k:q.k,q:plain(q.q),o:q.o.map(plain),a:0,e:plain(q.e||"")}:{k:q.k,q:q.q,o:q.o,a:0,e:q.e||""}; }).filter(function(q){ return q.o.length===4; })}; });
    }
    function round(no){
      var ks=[], i; for(i=0;i<K;i++) ks.push(area(no*K+i));
      var need=ks.filter(function(k,j){ return k>="a"&&!T[k]&&ks.indexOf(k)===j; });
      return Promise.all(need.map(function(k){ return window.GWQuizNeu.topics(["*"],k).then(function(l){ T[k]=l; }); })).then(function(){
        return Promise.all(ks.map(pick).filter(Boolean).map(load));
      }).then(function(l){ l.forEach(function(x){ if(x.L.length){ x.L=shuf(x.L,r); sets.push(x); sum+=x.L.length; } }); return sum<n*2&&no<5?round(no+1):null; });
    }
    return (B.length?quizNeu():Promise.resolve()).then(function(){ return round(0); }).then(function(){
      var dupQ=window.GWDup(), out=[], more=true;   /* reihum eine Frage je Thema, damit schon die ersten S.n Fragen alle Themen enthalten */
      while(more){ more=false; shuf(sets,r).forEach(function(x){ var q; while((q=x.L.pop())){ if(!dupQ.seen(q.q,q.o[q.a])){ out.push({q:q,t:x.name}); more=true; break; } } }); }
      if(!full) out=out.slice(0,n);
      return out.map(function(p,i){ var ro=rng(S.seed*31+i*7919+1), order=p.q.f?[0,1,2,3]:shuf([0,1,2,3],ro), x={q:p.q.q,o:order.map(function(k){ return p.q.o[k]; }),a:order.indexOf(p.q.a),e:p.q.e,topic:p.t}; if(p.q.k) x.k=p.q.k; return x; });
    });
  }
  function zufall(){ S.mix=zaOn(); if(!S.mix) return; S.mode="lf"; S.n=Math.min(50,S.n); saveSet(); R=null; DOC=null; ROLL=true; newSeed(); go(); }
  /* Kopfzeile im Dokument: beim Zufallstest die Themen selbst, sonst nur die Lernfelder */
  function themen(set){
    var o=[], all=set.every(isLF); set.forEach(function(q){ var p=q.topic.split(" · "), x=all||set[0].tx?p[0]:p[0]+": "+(isLF(q)?p.slice(1).join(" · ").replace(/^[^:]*:\s*/,""):p.slice(1).join(" · ")); if(o.indexOf(x)<0) o.push(x); });
    return o.join(all||set[0].tx?", ":"; ");
  }
  function zufallHtml(){
    var on=zaOn(), k=on.length, n=Math.min(50,S.n);
    return '<section class="zt" aria-labelledby="ztH"><h2 id="ztH"><span aria-hidden="true">🎲</span> Zufallstest</h2><p>Ein Klick, und du bekommst einen neuen Test mit zufälligen Themen: Lernfelder gemischt mit Grammatik, Recherche, Computergeschichte und mehr.</p>'
      +'<div class="zt-r"><label>Format<select data-zt="goal">'+[["online","Online üben"],["test","Test (Dokument)"],["sheet","Arbeitsblatt (Dokument)"]].map(function(x){ return '<option value="'+x[0]+'"'+(S.goal===x[0]?' selected':'')+'>'+x[1]+'</option>'; }).join("")+'</select></label>'
      +'<label>Fragen<select data-zt="n">'+[10,20,30,50].map(function(c){ return '<option'+(n===c?' selected':'')+'>'+c+'</option>'; }).join("")+'</select></label>'
      +'<button type="button" class="gw zt-go" data-act="zufall"'+(k?'':' disabled')+'>🎲 Zufallstest erstellen</button></div>'
      +'<details class="zt-d"'+(UI.za?' open':'')+'><summary>Bereiche: '+(k===ZA.length?'alle '+k:k+' von '+ZA.length)+'</summary><div class="vt-row"><button type="button" class="btn" data-act="zaall"'+(k===ZA.length?' disabled':'')+'>Alle auswählen</button><button type="button" class="btn" data-act="zanone"'+(k?'':' disabled')+'>✕ Alle abwählen</button></div><div class="vt-chips">'
      +ZA.map(function(a){ var c=!ZOFF[a[0]]; return '<label class="vt-chip'+(c?' on':'')+'"><input type="checkbox" data-za="'+a[0]+'"'+(c?' checked':'')+'> <span>'+a[1]+'</span></label>'; }).join("")+'</div></details>'
      +(k?'':'<p class="hint">Wähle mindestens einen Bereich aus.</p>')+'</section>';
  }
  function newSeed(){ S.seed=Math.floor(Math.random()*2000000000)+1; }


  /* ---------- Sofa-Modus (gemeinsame Logik in sofa.js): Thema für Thema, jede Frage einmal; nach den gewählten Themen folgt das nächste Lernfeld ---------- */
  var SOFA=null, SFQ=[], SFT=[], SFI=-1, SFLF="", SFSEEN={}, SFPEND=false, SFRUN=0;
  function sofaQs(s){
    if(s.qs) return shuf(s.qs,Math.random);
    return shuf((s.t.q||[]).filter(function(q){ return !q.x; }),Math.random).map(function(q){
      var order=q.f?[0,1,2,3]:shuf([0,1,2,3],Math.random);
      return {q:q.q,o:order.map(function(k){ return q.o[k]; }),a:order.indexOf(q.a),e:q.e,topic:s.lf+" · "+tname(s.t)};
    });
  }
  function sofaMore(){
    if(SFPEND||!SFLF||!IDX) return;
    var ids=IDX.lfs.map(function(l){ return l.id; }), nx=ids[(ids.indexOf(SFLF)+1)%ids.length];
    if(SFSEEN[nx]) return;
    SFPEND=true; var run=SFRUN;
    loadLF(nx).then(function(d){ if(run!==SFRUN) return; (d.topics||[]).forEach(function(t){ SFT.push({lf:nx,t:t}); }); SFSEEN[nx]=1; SFLF=nx; SFPEND=false; }).catch(function(){ if(run===SFRUN) SFPEND=false; });
  }
  function sofaNext(){
    if(!SFQ.length){
      if(!SFT.length) return null;
      SFI=(SFI+1)%SFT.length;
      if(SFI>=SFT.length-1) sofaMore();
      SFQ=sofaQs(SFT[SFI]);
    }
    var q=SFQ.shift(); if(!q) return null;
    var gi=window.GWInfo&&!q.tx&&window.GWInfo.sofaFill?window.GWInfo:null, tp=String(q.topic||"").split(" · ");
    if(gi) gi.sofaLoose(app);
    return {tag:q.topic, task:"Welche Antwort ist richtig?", q:escq(q.q), opts:q.o.map(function(o,i){ return {label:o,ok:i===q.a}; }), ex:gi?function(){ setTimeout(function(){ gi.sofaFill(app,q,tp[0],tp.slice(1).join(" · ").replace(/^[^:]*:\s*/,"")); },0); return (q.e?bt(esc(q.e)):"")+gi.sofaSlot(); }:(q.e?bt(esc(q.e)):"")};
  }
  function sofaGo(){
    if(!window.GWSofa) return;
    var pr, text=S.mode==="text"&&hasText();
    SFRUN++; SFQ=[]; SFT=[]; SFI=-1; SFLF=""; SFSEEN={}; SFPEND=false;
    if(text){ if(!S.seed) newSeed(); pr=Promise.resolve([{qs:txtAll()}]); }
    else {
      var at=activeTopics(), ids={}; at.forEach(function(x){ ids[x.lf]=1; });
      app.innerHTML='<p class="hint">Die Fragen werden geladen …</p>';
      pr=Promise.all(Object.keys(ids).map(loadLF)).then(function(){
        var sets=[];
        at.forEach(function(x){ var f=CACHE[x.lf]; if(!f) return; f.topics.forEach(function(t){ if(t.s===x.t.s&&t.n===x.t.n) sets.push({lf:x.lf,t:t}); }); SFSEEN[x.lf]=1; SFLF=x.lf; });
        return sets;
      });
    }
    pr.then(function(sets){
      sets=sets.filter(function(s){ return s.qs?s.qs.length:(s.t.q||[]).some(function(q){ return !q.x; }); });
      if(!sets.length){ render(false); return; }
      SFT=sets; R=null; DOC=null; if(window.GWInfo&&!text&&sets[0]&&sets[0].lf) window.GWInfo.warm(sets[0].lf);
      if(srcHost&&srcHost.parentNode===app) app.removeChild(srcHost);
      if(!SOFA) SOFA=window.GWSofa.create({host:app,card:true,next:sofaNext,onOff:function(){ SFRUN++; render(false); }});
      if(!SOFA.start()){ render(false); return; }
      window.scrollTo(0,0);
    }).catch(function(){ app.innerHTML='<p class="hint">Die Fragen konnten nicht geladen werden. Bitte lade die Seite neu.</p>'; });
  }
  /* ---------- online run ---------- */
  /* ---------- Fortschritt: tbSet1 = Auswahl, tbRun1 = angefangener Online-Test (Auswahl + Zufallszahl + Antworten), tbProg1 = Ergebnisse ---------- */
  function pget(k){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch(e){ return null; } }
  function pset(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
  function pdel(k){ try{ localStorage.removeItem(k); }catch(e){} }
  var TP={v:1,rounds:0,q:0,ok:0,lf:{},xp:0,bs:0,top:0}, setReady=false;
  function onKeys(o){ return Object.keys(o).filter(function(k){ return o[k]; }); }
  function loadSaved(){
    var o=pget("tbSet1");
    if(o&&typeof o==="object"){
      if(["online","test","sheet"].indexOf(o.goal)>=0) S.goal=o.goal;
      if(o.fb==="exam"||o.fb==="learn") S.fb=o.fb;
      if([10,20,30,50].indexOf(o.n)>=0) S.n=o.n;
      if(Array.isArray(o.lfs)) o.lfs.forEach(function(k){ if(lfById(k)) S.lfs[k]=true; });
      if(Array.isArray(o.off)) o.off.slice(0,2000).forEach(function(k){ if(typeof k==="string") S.off[k]=true; });
      if(typeof o.zoff==="string") o.zoff.split("").forEach(function(k){ if(zaName(k)!==k) ZOFF[k]=true; });
      S.key=o.key!==false; S.expl=o.expl!==false; S.sound=o.sound===true;
    }
    var p=pget("tbProg1");
    if(p&&typeof p==="object"){ TP.rounds=+p.rounds||0; TP.q=+p.q||0; TP.ok=+p.ok||0; TP.xp=Math.max(0,+p.xp||0); TP.bs=Math.max(0,+p.bs||0); TP.top=Math.max(0,+p.top||0); if(p.lf&&typeof p.lf==="object") Object.keys(p.lf).forEach(function(k){ var x=p.lf[k]; if(x&&lfById(k)) TP.lf[k]={n:+x.n||0,ok:+x.ok||0}; }); }
    setReady=true;
  }
  function saveSet(){ if(!setReady) return; pset("tbSet1",{goal:S.goal,fb:S.fb,n:S.n,lfs:onKeys(S.lfs),off:onKeys(S.off),key:S.key,expl:S.expl,sound:!!S.sound,zoff:onKeys(ZOFF).join("")}); }
  function savedRun(){
    var r=pget("tbRun1");
    if(!r||typeof r!=="object"||!Array.isArray(r.lfs)||!Array.isArray(r.picked)||!(r.seed>0)) return null;
    if(String(r.ver||"")!==String(IDX&&IDX.version||"")) return null;
    if(r.mix?typeof r.mix!=="string":!r.lfs.length||!r.lfs.every(function(k){ return !!lfById(k); })) return null;
    return r;
  }
  function saveRun(){
    if(!R||R.txt||!R.base) return;
    if(R.i>=R.qs.length){ pdel("tbRun1"); return; }
    pset("tbRun1",{ts:Date.now(),ver:String(IDX.version||""),lfs:R.cfg.lfs,off:R.cfg.off,n:R.cfg.n,seed:R.cfg.seed,mix:R.cfg.mix||"",fb:S.fb,base:R.sub?R.base:null,tot:R.qs.length,i:R.i,picked:R.picked.slice(0,R.qs.length),old:Object.keys(R.old||{}).map(Number)});
  }
  function countRun(){
    if(!R||R.counted) return; R.counted=true;
    TP.rounds++; TP.q+=R.qs.length; TP.ok+=R.ok;
    var tl=tally(R.qs.length), l0=level(TP.xp).i; R.gain=tl.score; R.bestStreak=tl.best; R.record=tl.score>TP.top&&TP.top>0;
    TP.xp+=tl.score; if(tl.best>TP.bs) TP.bs=tl.best; if(tl.score>TP.top) TP.top=tl.score; R.lvUp=level(TP.xp).i>l0; R.cele=true;
    R.qs.forEach(function(q,i){ var id=String(q.topic||"").split(" · ")[0]; if(!lfById(id)) return; var x=TP.lf[id]||(TP.lf[id]={n:0,ok:0}); x.n++; if(R.picked[i]===q.a) x.ok++; });
    pset("tbProg1",TP);
  }
  function resumeRun(){
    var sr=savedRun(); if(!sr){ pdel("tbRun1"); render(false); return; }
    S.mix=sr.mix||"";
    if(!S.mix){ S.lfs={}; sr.lfs.forEach(function(k){ S.lfs[k]=true; }); S.off={}; } (S.mix?[]:Array.isArray(sr.off)?sr.off:[]).forEach(function(k){ S.off[k]=true; });
    S.n=[10,20,30,50].indexOf(sr.n)>=0?sr.n:20; S.seed=sr.seed; S.fb=sr.fb==="exam"?"exam":"learn"; S.goal="online"; S.mode="lf"; DOC=null;
    buildSet(Array.isArray(sr.base)).then(function(set){
      var base=Array.isArray(sr.base)?sr.base.filter(function(i){ return !!set[i]; }):null, qs=base?base.map(function(i){ return set[i]; }):set;
      if(!qs.length||qs.length!==sr.tot){ pdel("tbRun1"); R=null; render(false); return; }
      R={qs:qs,i:Math.max(0,Math.min(sr.i|0,qs.length-1)),ok:0,picked:[],state:"ask",txt:false,cur:-1,cfg:{lfs:sr.lfs,off:onKeys(S.off),n:S.n,seed:S.seed,mix:S.mix},base:base||qs.map(function(q,i){ return i; }),sub:!!base};
      R.old={}; if(Array.isArray(sr.old)) sr.old.forEach(function(i){ R.old[i]=1; });
      qs.forEach(function(q,i){ var v=sr.picked[i]; if(typeof v==="number"&&v>=0&&v<q.o.length){ R.picked[i]=v; if(v===q.a) R.ok++; } });
      if(R.picked[R.i]!=null){ R.cur=R.picked[R.i]; R.state="done"; }
      LASTSET=qs; render(); window.scrollTo(0,0);
    }).catch(function(){ app.innerHTML='<p class="hint">Die Fragen konnten nicht geladen werden. Bitte lade die Seite neu.</p>'; });
  }
  function startOnline(set,base){
    R={qs:set,i:0,ok:0,picked:[],old:{},state:"ask",txt:!!(set[0]&&set[0].tx)};
    if(!R.txt){ R.cfg={lfs:onKeys(S.lfs),off:onKeys(S.off),n:S.n,seed:S.seed,mix:S.mix}; R.base=base||set.map(function(q,i){ return i; }); R.sub=!!base; }
    LASTSET=set; saveRun(); render();
    if(window.GWInfo&&!R.txt&&set[0]&&isLF(set[0])) window.GWInfo.warm(String(set[0].topic||"").split(" · ")[0]);
  }
  function L(i){ return "ABCD".charAt(i); }
  /* ---------- game layer: points, streak, levels, effects (points are always recomputed from the saved answers) ---------- */
  var LEVELS=[[0,"Trainee"],[1500,"Helpdesk Hero"],[4000,"Junior Admin"],[8000,"System Specialist"],[14000,"Senior Engineer"],[22000,"IT Architect"],[32000,"Exam Master"]];
  function level(xp){ var i=0; for(var k=0;k<LEVELS.length;k++) if(xp>=LEVELS[k][0]) i=k; var nx=LEVELS[i+1]; return {i:i,name:LEVELS[i][1],from:LEVELS[i][0],next:nx?nx[0]:null}; }
  function nf(n){ return (n||0).toLocaleString("de-DE"); }
  function reduced(){ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
  function tally(upto){
    var sc=0, st=0, best=0, last=0, lm=1, ok=0;
    for(var i=0;i<upto&&i<R.qs.length;i++){ var pk=R.picked[i]; if(pk==null) continue;
      if(pk===R.qs[i].a){ lm=1+0.1*Math.min(st,10); last=R.old&&R.old[i]?0:Math.round(100*lm); sc+=last; st++; ok++; if(st>best) best=st; }   /* R.old: Frage war schon gelöst, keine Punkte */ else { st=0; last=0; lm=1; } }
    return {score:sc,streak:st,best:best,last:last,mult:lm,ok:ok};
  }
  function lvBar(){ var lv=level(TP.xp), pc=lv.next?Math.round((TP.xp-lv.from)/(lv.next-lv.from)*100):100;
    return '<p class="tb-psub">Level <b>'+esc(lv.name)+'</b> · <b>'+nf(TP.xp)+'</b> Punkte insgesamt'+(lv.next?' · noch '+nf(lv.next-TP.xp)+' bis <b>'+esc(LEVELS[lv.i+1][1])+'</b>':' · höchstes Level erreicht')+'</p><div class="tb-pbar" aria-hidden="true"><i style="width:'+pc+'%"></i></div>'; }
  var FX={c:null,ctx:null,p:[],raf:0}, FXC=["#00B2CA","#3DDC97","#FFD166","#FF8A80","#E8F0F5"], AC=null;
  function fxMount(){ if(!FX.c){ FX.c=document.createElement("canvas"); FX.c.className="tb-fx"; FX.c.setAttribute("aria-hidden","true"); } if(FX.c.parentNode!==app||app.firstChild!==FX.c) app.insertBefore(FX.c,app.firstChild); }
  /* Spielwelt über der Frage: gamescenes.js. Im Prüfungsmodus bleiben die Antworten bis zum Ende neutral. */
  function scene(){
    if(!window.GWScene) return; var i, a=[], over=R.i>=R.qs.length, k=over?R.qs.length:R.i+(R.state==="done"?1:0), first=app.firstChild;
    while(first&&(first===FX.c||(first.classList&&(first.classList.contains("gsc")||first.classList.contains("tb-fsexit"))))) first=first.nextSibling;
    for(i=0;i<k;i++) a.push(over||S.fb==="learn"?(R.picked[i]===R.qs[i].a?1:0):-1);
    window.GWScene.sync("tb",{before:first,n:R.qs.length,h:a,key:R.qs,over:over});
  }
  function burst(n,fromEl){
    if(reduced()||!FX.c) return;
    var W=window.innerWidth, H=window.innerHeight, b=fromEl?fromEl.getBoundingClientRect():{left:0,top:H*.3,width:W,height:0};
    if(FX.c.width!==W) FX.c.width=W; if(FX.c.height!==H) FX.c.height=H; if(!FX.ctx) FX.ctx=FX.c.getContext("2d");
    var x=b.left+b.width/2, y=b.top+b.height/2;
    for(var i=0;i<n;i++){ var a=Math.random()*Math.PI*2, v=3+Math.random()*7; FX.p.push({x:x+(Math.random()-.5)*b.width*.6,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,l:1,s:3+Math.random()*4,c:FXC[Math.floor(Math.random()*FXC.length)],r:Math.random()*6}); }
    if(!FX.raf) FX.raf=requestAnimationFrame(fxTick);
  }
  function fxTick(){
    var c=FX.ctx; c.clearRect(0,0,FX.c.width,FX.c.height);
    FX.p=FX.p.filter(function(p){ p.x+=p.vx; p.y+=p.vy; p.vy+=.32; p.vx*=.985; p.l-=.016; p.r+=.2; if(p.l<=0) return false;
      c.save(); c.globalAlpha=Math.max(0,p.l); c.translate(p.x,p.y); c.rotate(p.r); c.fillStyle=p.c; c.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6); c.restore(); return true; });
    FX.raf=FX.p.length?requestAnimationFrame(fxTick):0;
  }
  function beep(kind){
    if(!S.sound) return;
    try{
      if(!AC){ var C=window.AudioContext||window.webkitAudioContext; if(C) AC=new C(); }
      if(!AC) return; if(AC.state==="suspended") AC.resume();
      var seq=kind==="ok"?[[660,0],[880,.09]]:kind==="fan"?[[523,0],[659,.1],[784,.2],[1047,.32]]:[[220,0],[180,.12]];
      seq.forEach(function(n){ var o=AC.createOscillator(), g=AC.createGain(), t=AC.currentTime+n[1]; o.type=kind==="bad"?"sawtooth":"triangle"; o.frequency.value=n[0];
        g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.12,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.22); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+.25); });
    }catch(e){}
  }
  function answerFx(){
    if(!R||S.fb!=="learn") return;
    var card=app.querySelector(".vt-card"), tl=tally(R.i+1), ok=R.cur===R.qs[R.i].a; if(!card) return;
    if(ok){ card.classList.add("tb-win"); burst(tl.streak>=5?60:28,card); beep("ok");
      if(!reduced()){ var f=document.createElement("div"); f.className="tb-float"; f.innerHTML="+"+tl.last+(tl.mult>1?"<small>×"+tl.mult.toFixed(1)+"</small>":""); card.appendChild(f); setTimeout(function(){ if(f.parentNode) f.parentNode.removeChild(f); },1200); }
      var s1=app.querySelector("#tbS1"); if(s1) s1.classList.add("tb-bump");
    } else { card.classList.add("tb-shake"); beep("bad"); }
  }
  function doneFx(){
    if(!R||!R.cele) return; R.cele=false;
    var pct=R.ok/Math.max(1,R.qs.length);
    if(pct>=.5||R.lvUp){ burst(R.lvUp?140:(pct>=.9?110:60),app.querySelector(".tb-end")||null); beep("fan"); }
  }
  function doPick(i){
    if(!R||R.i>=R.qs.length||R.state==="done") return; var q=R.qs[R.i]; if(!(i>=0&&i<q.o.length)) return;
    if(window.GWWort) GWWort.note(R.qs,q.q,q.o[q.a]);
    R.cur=i; R.picked[R.i]=i; if(i===q.a){ R.ok++; if(R.free||(DN()&&!DN().add(qd(q)))){ R.old=R.old||{}; R.old[R.i]=1; } } R.state="done"; saveRun(); render(); answerFx();
  }
  function doNext(){
    if(!R||R.state!=="done") return;
    R.i++; R.state="ask"; R.cur=-1; if(R.i>=R.qs.length) countRun(); saveRun(); render(); window.scrollTo(0,0); if(R.i>=R.qs.length) doneFx();
  }
  function statsHtml(){
    var ans=R.i+(R.state==="done"?1:0), lv=level(TP.xp);
    if(S.fb!=="learn") return '<div class="tb-stats tb-stats3"><div class="tb-stat"><b>'+ans+'/'+R.qs.length+'</b><span>Beantwortet</span></div><div class="tb-stat"><b>?</b><span>Punkte gibt es am Ende</span></div><div class="tb-stat"><b class="tb-lv">'+esc(lv.name)+'</b><span>Level</span></div></div>';
    var tl=tally(ans);
    return '<div class="tb-stats"><div class="tb-stat" id="tbS1"><b>'+nf(tl.score)+'</b><span>Punkte</span></div><div class="tb-stat'+(tl.streak>=3?' tb-hot':'')+'"><b>'+tl.streak+(tl.streak>=3?' 🔥':'')+'</b><span>Serie'+(tl.streak>=1?' · ×'+(1+0.1*Math.min(tl.streak,10)).toFixed(1):'')+'</span></div><div class="tb-stat"><b>'+tl.ok+'/'+ans+'</b><span>Richtig</span></div><div class="tb-stat"><b class="tb-lv">'+esc(lv.name)+'</b><span>Level</span></div></div>';
  }
  function runView(){
    var q=R.qs[R.i], tot=R.qs.length, h="";
    if(!FS) h+='<button type="button" class="tb-fshint" data-act="fullon"><span aria-hidden="true">⛶</span> Tipp: Wechsle in den Vollbildmodus für mehr Platz und Konzentration.</button>';
    h+='<div class="vt-top"><span>Frage <b>'+(R.i+1)+'</b> von '+tot+'</span><div class="vt-bar" aria-hidden="true"><i style="width:'+Math.round(R.i/tot*100)+'%"></i></div><span>'+(S.fb==="learn"?'Lernmodus':'Prüfungsmodus')+'</span>'+'<button type="button" class="btn" data-act="sound" aria-pressed="'+!!S.sound+'">'+(S.sound?'🔊 Ton an':'🔇 Ton aus')+'</button>'+(FS?'':'<button type="button" class="btn" data-act="fullon">⛶ Vollbild</button>')+'<button type="button" class="btn" data-act="topics" title="Zurück zur Auswahl: andere Lernfelder und Themen wählen">🔀 Themen wechseln</button>'+'<button type="button" class="btn" data-act="quit">Beenden</button></div>';
    h+=statsHtml();
    h+='<div class="vt-card" style="text-align:left"><div class="dir">'+esc(q.topic)+'</div><p class="q" style="font-size:clamp(18px,3.6vw,24px)">'+escq(q.q)+'</p></div>';
    h+='<div class="vt-opts" role="group" aria-label="Antwortmöglichkeiten">'+q.o.map(function(o,i){
      var cls="vt-opt", dis="";
      if(R.state==="done"){ dis=" disabled"; if(S.fb==="learn"){ if(i===q.a) cls+=" right"; else if(i===R.cur) cls+=" wrong"; } else if(i===R.cur) cls+=" right"; }
      return '<button type="button" class="'+cls+'" data-pick="'+i+'"'+dis+'><b>'+L(i)+'</b><span>'+bt(esc(o))+'</span></button>';
    }).join("")+'</div>';
    if(R.state==="done"){
      if(S.fb==="learn"){
        var ok=R.cur===q.a;
        h+='<div class="vt-fb '+(ok?'ok':'bad')+'" role="status" aria-live="polite"><span class="res">'+(ok?(tally(R.i+1).streak>=5?'✓ Starke Serie!':'✓ Richtig!'):'✗ Leider falsch.')+'</span> '+(ok?(function(){ var tl=tally(R.i+1); return '<span class="tb-pts">'+(tl.last?'+'+tl.last+' Punkte'+(tl.mult>1?' · ×'+tl.mult.toFixed(1):''):R.free?'Wiederholung ohne Punkte':'schon gelöst · keine neuen Punkte')+'</span> '; })():'')+''+(ok?'':'Richtig ist: <b>'+L(q.a)+') '+bt(esc(q.o[q.a]))+'</b>')+(q.e?'<br><small>'+bt(esc(q.e))+'</small>':'')+'</div>';
      } else h+='<div class="vt-fb" role="status" aria-live="polite">Antwort gespeichert. Das Ergebnis siehst du am Ende.</div>';
      h+='<div class="vt-act"><button type="button" class="gw" data-act="next" data-focus="1">'+(R.i+1>=tot?'Ergebnis ansehen':'Weiter')+' →</button></div>';
      if(S.fb==="learn"&&!q.tx&&window.GWInfo&&isLF(q)) h+='<div class="tb-infow"><div id="tbInfo"></div></div>';
    } else h+='<p class="tb-keys">Tastatur: <kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> <kbd>D</kbd> oder <kbd>1</kbd>–<kbd>4</kbd> zum Antworten, <kbd>Enter</kbd> für „Weiter“.</p>';
    return h;
  }
  function doneView(){
    var tot=R.qs.length, pct=Math.round(R.ok/tot*100), h="", wrong=0;
    var stars=pct>=90?3:pct>=75?2:pct>=50?1:0, gain=R.gain!=null?R.gain:tally(tot).score, bst=R.bestStreak!=null?R.bestStreak:tally(tot).best;
    h+='<div class="tb-end"><div class="tb-stars" aria-label="'+stars+' von 3 Sternen">'+[1,2,3].map(function(k){ return '<span class="'+(k<=stars?'on':'')+'">★</span>'; }).join("")+'</div>';
    h+='<p class="vt-score">'+R.ok+' von '+tot+' richtig ('+pct+' %)</p>';
    if(R.lvUp) h+='<p class="tb-lvup">⬆ Level-up! Du bist jetzt <b>'+esc(level(TP.xp).name)+'</b>.</p>';
    h+='<div class="tb-stats tb-stats3"><div class="tb-stat"><b>+'+nf(gain)+'</b><span>Punkte in diesem Test'+(R.record?' · neuer Rekord!':'')+'</span></div><div class="tb-stat'+(bst>=3?' tb-hot':'')+'"><b>'+bst+(bst>=3?' 🔥':'')+'</b><span>Beste Serie</span></div><div class="tb-stat"><b>'+pct+' %</b><span>Trefferquote</span></div></div>';
    h+=lvBar()+'</div>';
    h+='<p class="vt-info">'+(R.ok===tot?'Super, alles richtig!':'Hier siehst du alle Fragen mit der richtigen Lösung. Falsche Antworten stehen zuerst.')+'</p>';
    var order=R.qs.map(function(q,i){return i;}).sort(function(a,b){ var wa=R.picked[a]===R.qs[a].a?1:0, wb=R.picked[b]===R.qs[b].a?1:0; return wa-wb||a-b; });
    h+='<ul class="tb-rev">'+order.map(function(i){
      var q=R.qs[i], p=R.picked[i], ok=p===q.a; if(!ok) wrong++;
      return '<li class="'+(ok?'ok':'bad')+'"><b>'+(i+1)+'. '+escq(q.q)+'</b><br>'+(ok?'✓ ':'✗ Deine Antwort: '+(p>=0?L(p)+') '+bt(esc(q.o[p])):'keine')+'<br>')+(ok?'':'Richtig: ')+'<b>'+L(q.a)+') '+bt(esc(q.o[q.a]))+'</b>'+(q.e?'<small>'+bt(esc(q.e))+'</small>':'')+'<small>'+esc(q.topic)+'</small></li>';
    }).join("")+'</ul>';
    h+='<div class="vt-act">'+(wrong?'<button type="button" class="gw" data-act="retry" data-focus="1">Fehler wiederholen</button>':'')+'<button type="button" class="gw" data-act="again"'+(wrong?'':' data-focus="1"')+'>'+(R.cfg&&R.cfg.mix?'🎲 Neuer Zufallstest':'Neuer Test mit gleichen Einstellungen')+'</button><button type="button" class="gw" data-act="todoc">Diese Fragen als Dokument</button><button type="button" class="gw" data-act="setup">Zur Auswahl</button></div>';
    h+='<div data-gwp="tb"></div>';
    return h;
  }

  /* ---------- document ---------- */
  var ST={h1:"font-size:20pt;margin:0 0 8pt;font-family:Calibri,Arial,sans-serif",h2:"font-size:13pt;margin:16pt 0 6pt;border-bottom:1px solid #999;padding-bottom:2pt",p:"margin:0 0 4pt",q:"margin:10pt 0 3pt;font-weight:bold",o:"margin:1pt 0 1pt 18pt"};
  function docBody(set,kind){
    var title=kind==="test"?"IT English Test":"IT English Arbeitsblatt";
    var h='<h1 style="'+ST.h1+'">'+title+'</h1>';
    h+='<p style="'+ST.p+'"><b>Themen:</b> '+esc(themen(set))+' &nbsp;·&nbsp; '+set.length+' Fragen'+(set[0]&&set[0].tx||!set.every(isLF)?'':' &nbsp;·&nbsp; Niveau A2–B1')+'</p>';
    h+='<table style="width:100%;border-collapse:collapse;margin:8pt 0"><tr><td style="padding:6pt 0;width:45%">Name: ______________________</td><td style="padding:6pt 0;width:30%">Datum: ____________</td>'+(kind==="test"?'<td style="padding:6pt 0">Punkte: ____ / '+set.length+'</td>':'<td></td>')+'</tr></table>';
    h+='<p style="'+ST.p+'"><i>'+(kind==="test"?'Wähle bei jeder Frage die eine richtige Antwort (A, B, C oder D).':'Wähle jeweils die richtige Antwort und kreuze sie an. Vergleiche danach mit dem Lösungsblatt.')+'</i></p>';
    set.forEach(function(q,i){
      if(i%10===0) h+='<h2 style="'+ST.h2+'">'+(kind==="test"?'Teil ':'Übung ')+(i/10+1)+' <span style="font-weight:normal;font-size:10pt">(Fragen '+(i+1)+'–'+Math.min(i+10,set.length)+')</span></h2>';
      h+='<p style="'+ST.q+'">'+(i+1)+'. '+escq(q.q)+'</p>';
      q.o.forEach(function(o,k){ h+='<p style="'+ST.o+'">☐ '+L(k)+') '+bt(esc(o))+'</p>'; });
    });
    if(S.key){
      h+='<div style="page-break-before:always"></div><h1 style="'+ST.h1+'">Lösungsblatt</h1>';
      h+='<table style="border-collapse:collapse;margin:6pt 0 10pt"><tr>'+set.map(function(q,i){ return '<td style="border:1px solid #999;padding:3pt 8pt;text-align:center">'+(i+1)+'<br><b>'+L(q.a)+'</b></td>'+((i+1)%10===0&&i+1<set.length?'</tr><tr>':''); }).join("")+'</tr></table>';
      if(S.expl) set.forEach(function(q,i){ h+='<p style="'+ST.p+'"><b>'+(i+1)+'. '+L(q.a)+')</b> '+bt(esc(q.o[q.a]))+(q.e?' – <i>'+bt(esc(q.e))+'</i>':'')+'</p>'; });
    }
    h+='<p style="margin-top:16pt;font-size:9pt;color:#555">'+(set[0]&&set[0].tx?'Automatisch aus einem eigenen Text erstellt. Vor dem Einsatz prüfen. ':'Originale Übungsfragen'+(set.every(isLF)?' im IHK-Stil':'')+', keine offiziellen IHK-Prüfungsfragen. ')+'IT English Learning Gateway · www.englischtraineronline.com · Lizenz: CC BY-NC 4.0 (Namensnennung, nicht kommerziell), creativecommons.org/licenses/by-nc/4.0/deed.de</p>';
    return h;
  }
  /* Link zum Teilen: nur ein einfacher Name (#tg-…) kommt bei claude.ai bis zur Seite durch; der frühere Link (#tests?c=…) kam dort nie an */
  function hc(x){ var h=0x811c9dc5; x=unescape(encodeURIComponent(x)); for(var i=0;i<x.length;i++){ h^=x.charCodeAt(i); h=Math.imul(h,0x01000193)>>>0; } var c=((h>>>0)%60466176).toString(36); while(c.length<5) c="0"+c; return c; }
  function cfgCode(){
    if(S.mix){ var bits=0; ZA.forEach(function(a,i){ if(S.mix.indexOf(a[0])>=0) bits|=1<<i; }); return "tg-"+S.n+({online:"o",test:"t",sheet:"s"})[S.goal]+(S.fb==="exam"?"x":"l")+(S.key?"k":"")+(S.expl?"e":"")+"-"+(S.seed>>>0).toString(36)+"-z"+bits.toString(36); }
    var full=[], part=[];
    selLFs().forEach(function(l){ var on=l.topics.filter(function(t){return !S.off[tkey(l.id,t)];}); if(on.length===l.topics.length) full.push(hc("L|"+l.id)); else on.forEach(function(t){ part.push(hc(tkey(l.id,t))); }); });
    return "tg-"+S.n+({online:"o",test:"t",sheet:"s"})[S.goal]+(S.fb==="exam"?"x":"l")+(S.key?"k":"")+(S.expl?"e":"")+"-"+(S.seed>>>0).toString(36)+(full.length?"-"+full.join("-"):"")+"-p"+(part.length?"-"+part.join("-"):"");
  }
  function readCode(code){
    var z=/^tg-(10|20|30|50)([ots])([xl])(k?)(e?)-([0-9a-z]+)-z([0-9a-z]+)$/.exec(code); S.mix="";
    if(z){ var bits=parseInt(z[7],36); S.mix=ZA.filter(function(a,i){ return bits&(1<<i); }).map(function(a){ return a[0]; }).join(""); S.mode="lf"; S.n=+z[1]; S.goal=({o:"online",t:"test",s:"sheet"})[z[2]]; S.fb=z[3]==="x"?"exam":"learn"; S.key=!!z[4]; S.expl=!!z[5]; S.seed=parseInt(z[6],36)>>>0; return !!S.mix; }
    var m=/^tg-(\d{2,3})([ots])([xl])(k?)(e?)-([0-9a-z]+)((?:-[0-9a-z]{5})*)-p((?:-[0-9a-z]{5})*)$/.exec(code); if(!m) return false;
    var F={}, P={}; m[7].split("-").forEach(function(c){ if(c) F[c]=1; }); m[8].split("-").forEach(function(c){ if(c) P[c]=1; });
    S.lfs={}; S.off={};
    IDX.lfs.forEach(function(l){
      if(F[hc("L|"+l.id)]){ S.lfs[l.id]=true; return; }
      var on=l.topics.filter(function(t){ return P[hc(tkey(l.id,t))]; }); if(!on.length) return;
      S.lfs[l.id]=true; l.topics.forEach(function(t){ if(on.indexOf(t)<0) S.off[tkey(l.id,t)]=true; });
    });
    var n=parseInt(m[1],10); S.n=[10,20,30,50,100].indexOf(n)>=0?n:20; S.goal=({o:"online",t:"test",s:"sheet"})[m[2]]; S.fb=m[3]==="x"?"exam":"learn"; S.key=!!m[4]; S.expl=!!m[5]; S.seed=parseInt(m[6],36)>>>0;
    return true;
  }
  function cfgLink(){
    var can=document.querySelector('link[rel="canonical"]'), u=can&&can.getAttribute("href")||"", framed=false;
    try{ framed=window.self!==window.top; }catch(e){ framed=true; }
    return ((u&&(framed||/claude/.test(location.hostname)))?u.split("#")[0]:location.href.split("#")[0])+"#"+cfgCode();
  }
  function docView(){
    var h='<div class="tb-xbar"><span>Dokument-Vorschau</span><button type="button" class="tb-x" data-act="setup" aria-label="Dokument schließen und zurück zum Builder"><b>✕</b> Schließen</button></div>';
    h+='<div class="vt-act" style="margin-top:20px"><button type="button" class="gw" data-act="dl" data-focus="1">⬇ Word-Datei herunterladen</button><button type="button" class="gw" data-act="dlpdf">⬇ PDF-Datei herunterladen</button><button type="button" class="gw" data-act="reshuffle">'+(S.mix?'🎲 Neuer Zufallstest':'Neu mischen')+'</button><button type="button" class="gw" data-act="setup">Zur Auswahl</button></div>';
    h+='<div class="vt-row"><label class="chk"><input type="checkbox" data-opt="key"'+(S.key?' checked':'')+'> Lösungsblatt</label><label class="chk"><input type="checkbox" data-opt="expl"'+(S.expl?' checked':'')+'> Erklärungen</label></div>';
    h+='<p class="hint" id="tbMsg" role="status" aria-live="polite">Button klicken und das Fenster „Speichern“ bestätigen. Die Datei liegt danach in deinem Ordner „Downloads“.</p>';
    if(!DOC.txt&&!DOC.nolink) h+='<p class="vt-lbl">Link zum Teilen (gleicher Test für alle)</p><div class="vt-row"><input class="tb-link" id="tbLink" readonly value="'+esc(cfgLink())+'"><button type="button" class="btn" data-act="copy">Link kopieren</button></div>';
    h+='<div class="tb-doc" id="tbDoc">'+docBody(DOC.set,DOC.kind)+'</div>';
    return h;
  }
  function say(t,bad){ var m=document.getElementById("tbMsg"); if(m){ m.textContent=t; m.style.color=bad?"#FF8A80":"var(--ok)"; } }
  /* Word und PDF laufen über worksheet.js (GWWorksheet.save): echte .docx- und .pdf-Dateien. .doc und window.print gehen in claude.ai nicht. */
  function docBlocks(set,kind){
    function B(t){ return {t:t,b:1}; }
    var tx=!!(set[0]&&set[0].tx), o=[{k:"h1",r:[kind==="test"?"IT English Test":"IT English Arbeitsblatt"]},{k:"p",r:[B("Themen: "),themen(set)+"  ·  "+set.length+" Fragen"+(tx||!set.every(isLF)?"":"  ·  Niveau A2–B1")]},
      {k:"two",l:["Name: ______________________"],r:["Datum: ____________"+(kind==="test"?"     Punkte: ____ / "+set.length:"")]},
      {k:"p",r:[{t:kind==="test"?"Wähle bei jeder Frage die eine richtige Antwort (A, B, C oder D).":"Wähle jeweils die richtige Antwort und kreuze sie an. Vergleiche danach mit dem Lösungsblatt.",i:1}]}];
    set.forEach(function(q,i){
      if(i%10===0) o.push({k:"h2",r:[(kind==="test"?"Teil ":"Übung ")+(i/10+1)+" (Fragen "+(i+1)+"–"+Math.min(i+10,set.length)+")"]});
      o.push({k:"line",r:[B((i+1)+". "+nob(q.q))]});
      q.o.forEach(function(x,k){ o.push({k:"small",r:["     ☐ "+L(k)+") "+nob(x)]}); });
    });
    if(S.key){
      o.push({k:"pb"}); o.push({k:"h1",r:["Lösungsblatt"]});
      for(var i=0;i<set.length;i+=10){ var rr=[]; set.slice(i,i+10).forEach(function(q,j){ rr.push((i+j+1)+" "); rr.push(B(L(q.a))); rr.push("      "); }); o.push({k:"p",r:rr}); }
      if(S.expl) set.forEach(function(q,i){ o.push({k:"p",r:[B((i+1)+". "+L(q.a)+") "),nob(q.o[q.a])].concat(q.e?[{t:" – "+nob(q.e),i:1}]:[])}); });
    }
    o.push({k:"foot",r:[(tx?"Automatisch aus einem eigenen Text erstellt. Vor dem Einsatz prüfen. ":"Originale Übungsfragen"+(set.every(isLF)?" im IHK-Stil":"")+", keine offiziellen IHK-Prüfungsfragen. ")+"IT English Learning Gateway · www.englischtraineronline.com · Lizenz: CC BY-NC 4.0 (Namensnennung, nicht kommerziell), creativecommons.org/licenses/by-nc/4.0/deed.de"]});
    return o;
  }
  function download(fmt){
    var W=window.GWWorksheet; if(!W||!W.save){ say("Der Download ist gerade nicht möglich. Bitte lade die Seite neu.",true); return; }
    W.save(fmt==="pdf"?"pdf":"doc",(DOC.kind==="test"?"IT-English-Test":"IT-English-Arbeitsblatt")+"-"+DOC.set.length+"-Fragen",docBlocks(DOC.set,DOC.kind),function(t,st){ var m=document.getElementById("tbMsg"); if(m){ m.textContent=t; m.style.color=st==="bad"?"#FF8A80":st==="wait"?"#FFD166":"var(--ok)"; m.style.fontWeight="600"; m.style.fontSize="15px"; } });
  }

  /* ---------- fullscreen for the online test ---------- */
  var FS=false, FSNAT=false;
  function fsEl(){ return document.fullscreenElement||document.webkitFullscreenElement||null; }
  function fsApply(){
    var on=FS&&!!R&&!DOC; app.classList.toggle("tb-full",on); document.documentElement.style.overflow=on?"hidden":"";
    if(!on&&fsEl()===app){ try{ var ex=document.exitFullscreen||document.webkitExitFullscreen; if(ex){ var pr=ex.call(document); if(pr&&pr.catch) pr.catch(function(){}); } }catch(e){} }
    if(!on) FSNAT=false;
  }
  function fsRequest(){ try{ var rq=app.requestFullscreen||app.webkitRequestFullscreen; if(rq){ var pr=rq.call(app); if(pr&&pr.catch) pr.catch(function(){}); } }catch(e){} }
  function fsChange(){ if(fsEl()===app){ FSNAT=true; return; } if(FS&&FSNAT){ FS=false; FSNAT=false; if(R&&!DOC) render(false); else fsApply(); } }
  document.addEventListener("fullscreenchange",fsChange); document.addEventListener("webkitfullscreenchange",fsChange);

  /* ---------- render & events ---------- */
  function render(focus){
    if(!IDX) return;
    var h;
    var setup=!DOC&&!R; if(setup){ ensureHost(); saveSet(); }
    if(srcHost&&srcHost.parentNode===app) app.removeChild(srcHost);
    var zd=app.querySelector(".zt-d"); if(zd) UI.za=zd.open;
    var pn0=app.querySelector(".ws-dd[open] .ws-panel"), pk0=pn0?pn0.parentNode.getAttribute("data-dd"):"", st0=pn0?pn0.scrollTop:0;
    if(FS&&(!R||DOC)) FS=false;
    if(DOC) h=docView(); else if(!R) h=setupView(); else h=(R.i>=R.qs.length?doneView():runView());
    if(FS) h='<button type="button" class="tb-fsexit" data-act="fulloff"><span aria-hidden="true">✕</span> Vollbild beenden <kbd>Esc</kbd></button>'+h;
    app.classList.remove("tb-tight"); app.innerHTML=h; fsApply(); if(FS) app.scrollTop=0; if(R&&!DOC){ fxMount(); scene(); }
    var ib=document.getElementById("tbInfo"); if(ib&&R&&R.qs[R.i]){ var iq=R.qs[R.i], it=String(iq.topic||"").split(" · "); window.GWInfo.showFor(ib,iq,it[0],it.slice(1).join(" · ").replace(/^[^:]*:\s*/,""),function(){ if(FS&&app.scrollHeight>app.clientHeight+1) app.classList.add("tb-tight"); }); }
    if(setup){ var gp=app.querySelector("[data-gwp]"), nt=document.createElement("div"); nt.innerHTML=NOTES; if(gp) gp.insertAdjacentElement("afterend",nt.firstChild); else app.appendChild(nt.firstChild); var pn1=app.querySelector(".ws-dd[open] .ws-panel"); if(pn1&&st0&&pn1.parentNode.getAttribute("data-dd")===pk0) pn1.scrollTop=st0; }
    if(setup&&srcHost){
      var hd=document.createElement("div");
      hd.innerHTML='<h2 class="sec" style="margin-top:28px">Oder: Fragen aus einer eigenen Datei</h2><p class="hint">Lade ein PDF, Word-Dokument, eine Textdatei oder ein Bild hoch. Danach erscheint oben im Generator die Auswahl „Mein Text“ mit einer Anleitung zum Erstellen.</p>';
      var nt0=app.querySelector(".ws-notes"); if(nt0){ app.insertBefore(hd,nt0); app.insertBefore(srcHost,nt0); } else { app.appendChild(hd); app.appendChild(srcHost); }
    }
    var f=app.querySelector("[data-focus]"); if(f&&focus!==false){ try{ f.focus({preventScroll:true}); }catch(e){} }
  }
  var FREE=false;
  function solved(n){
    var T=DN().T;
    app.innerHTML='<div class="tb-end"><div class="tb-stars" aria-hidden="true"><span class="on">★</span><span class="on">★</span><span class="on">★</span></div><p class="vt-score">'+T.all+'</p><p class="hint">'+T.allText+' ('+DN().of(n,n)+')</p></div>'
      +'<div class="vt-act"><button type="button" class="gw" data-act="setup" data-focus="1">Andere Themen wählen</button><button type="button" class="gw" data-act="free">'+T.free+'</button></div>';
    window.scrollTo(0,0);
  }
  /* Zufallstest online: neu würfeln, bis genug Fragen noch nicht gelöst sind (höchstens 8-mal, dann der beste Wurf) */
  function rollGo(i,best){
    return buildSet(true).then(function(set){
      var op=[]; set.forEach(function(q,j){ if(!DN().has(qd(q))) op.push(j); });
      if(!best||op.length>best.op.length) best={set:set,op:op,seed:S.seed};
      if(best.op.length<S.n&&i<7){ newSeed(); return rollGo(i+1,best); }
      S.seed=best.seed; DOC=null; R=null;
      if(!best.op.length){ if(best.set.length) solved(best.set.length); else render(false); return; }
      op=best.op.slice(0,S.n); startOnline(op.map(function(j){ return best.set[j]; }),op); window.scrollTo(0,0);
      if(window.GWQuizNeu&&window.GWQuizNeu.keep) window.GWQuizNeu.keep("own-test~"+Date.now().toString(36),"Zufallstest");   /* zählt auf der Startseite bei „Quizze mit Punkten“ */
    }).catch(loadErr);
  }
  function loadErr(e){ try{ console.error("Tests",e); }catch(x){} FS=false; fsApply(); app.innerHTML='<p class="hint">Die Fragen konnten nicht geladen werden. Bitte prüfe die Verbindung.</p><div class="vt-act"><button type="button" class="gw" data-act="setup">Zur Auswahl</button></div>'; }
  function go(){
    if(!S.seed) newSeed();
    var on=S.goal==="online"&&!(S.mode==="text"&&hasText())&&!!DN(), free=FREE, roll=ROLL&&!!S.mix; FREE=false; ROLL=false;
    if(roll&&on&&!free) return rollGo(0,null);
    buildSet(on).then(function(set){
      if(!set.length){ render(false); return; }
      if(on){   /* Online-Test: nur Fragen, die noch nicht gelöst sind */
        var op=[]; set.forEach(function(q,i){ if(free||!DN().has(qd(q))) op.push(i); }); op=op.slice(0,S.n);
        if(!op.length){ DOC=null; R=null; solved(set.length); return; }
        startOnline(op.map(function(i){ return set[i]; }),op); R.free=free; return;
      }
      if(S.goal==="online"){ DOC=null; startOnline(set); }
      else { DOC={set:set,kind:S.goal,txt:!!(set[0]&&set[0].tx)}; LASTSET=set; render(); window.scrollTo(0,0); }
    }).catch(function(e){ try{ console.error("Tests",e); }catch(x){} app.innerHTML='<p class="hint">Die Fragen konnten nicht geladen werden. Bitte lade die Seite neu.</p>'; });
  }
  function toDocFromRun(){ DOC={set:R.qs,kind:"test",txt:R.txt,nolink:true};   /* ohne die schon gelösten Fragen zusammengestellt: Ein Link ergäbe einen anderen Test */ R=null; render(); window.scrollTo(0,0); }
  document.addEventListener("keydown",function(e){
    if(!R||DOC||R.i>=R.qs.length||R.state!=="ask"||e.ctrlKey||e.metaKey||e.altKey||app.offsetParent===null) return;
    var tg=e.target; if(tg&&tg.closest&&tg.closest("input,textarea,select,[contenteditable]")) return;
    var k=String(e.key||"").toLowerCase(), i="abcd".indexOf(k); if(k.length!==1) return; if(i<0) i="1234".indexOf(k); if(i<0) return;
    e.preventDefault(); doPick(i);
  });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&DOC&&app.offsetParent!==null){ R=null; DOC=null; render(false); window.scrollTo(0,0); } else if(e.key==="Escape"&&FS&&R){ FS=false; render(); } });
  app.addEventListener("click",function(e){
    var t=e.target.closest("button"); if(!t||!app.contains(t)) return;
    if(t.dataset.mode){ S.mode=t.dataset.mode; render(false); return; }
    if(t.dataset.goal){ S.goal=t.dataset.goal; render(false); return; }
    if(t.dataset.fb){ S.fb=t.dataset.fb; render(false); return; }
    if(t.dataset.n){ S.n=parseInt(t.dataset.n,10); render(false); return; }
    if(t.dataset.rm){ delete S.lfs[t.dataset.rm]; render(false); return; }
    if(t.dataset.grptog){ var gg=groups().filter(function(x){return x.name===t.dataset.grptog;})[0]; if(gg){ var any=gg.lfs.some(function(l){return S.lfs[l.id];}); gg.lfs.forEach(function(l){ if(any) delete S.lfs[l.id]; else S.lfs[l.id]=true; l.topics.forEach(function(x){ delete S.off[tkey(l.id,x)]; }); }); } render(false); return; }
    if(t.dataset.lftog){ var ll=lfById(t.dataset.lftog); if(ll){ var anyT=ll.topics.some(function(x){return !S.off[tkey(ll.id,x)];}); ll.topics.forEach(function(x){ var k=tkey(ll.id,x); if(anyT) S.off[k]=true; else delete S.off[k]; }); } render(false); return; }
    if(t.dataset.pick!==undefined){ doPick(parseInt(t.dataset.pick,10)); return; }
    var a=t.dataset.act; if(!a) return;
    if(a==="core"){ S.off={}; IDX.lfs.forEach(function(l){ S.lfs[l.id]=/^LF\d+[ab]?$/.test(l.id); }); render(false); }
    else if(a==="none"){ S.lfs={}; S.off={}; UI.open=""; render(false); }
    else if(a==="ddclose"){ var was=UI.open; UI.open=""; render(false); var sm=app.querySelector('.ws-dd[data-dd="'+was+'"] summary'); if(sm) sm.focus(); }
    else if(a==="clr"){ S.lfs={}; S.off={}; render(false); }
    else if(a==="tpnone"){ selLFs().forEach(function(l){ l.topics.forEach(function(x){ S.off[tkey(l.id,x)]=true; }); }); render(false); }
    else if(a==="tpall"){ selLFs().forEach(function(l){ l.topics.forEach(function(x){ delete S.off[tkey(l.id,x)]; }); }); render(false); }
    else if(a==="rand3"){ UI.open=""; S.off={}; S.lfs={}; shuf(IDX.lfs.filter(function(l){return /^LF\d+[ab]?$/.test(l.id);}),Math.random).slice(0,3).forEach(function(l){S.lfs[l.id]=true;}); render(false); }
    else if(a==="zufall"){ zufall(); }
    else if(a==="zaall"){ ZOFF={}; render(false); }
    else if(a==="zanone"){ ZA.forEach(function(x){ ZOFF[x[0]]=true; }); render(false); }
    else if(a==="start"){ S.mix=""; newSeed(); go(); }
    else if(a==="reset"){ /* same fresh start as a click on the page title (TITLE-RELOAD snippet) */ var h1=document.querySelector("#page-tests>header h1"); if(h1&&h1.getAttribute("data-rl")) h1.click(); else { pdel("tbSet1"); location.reload(); } }
    else if(a==="startfs"){ FS=true; app.classList.add("tb-full"); document.documentElement.style.overflow="hidden"; app.innerHTML='<p class="hint" style="margin:auto;text-align:center">Die Fragen werden geladen …</p>'; fsRequest(); S.mix=""; newSeed(); go(); }
    else if(a==="fullon"){ FS=true; fsRequest(); render(); }
    else if(a==="fulloff"){ FS=false; render(); }
    else if(a==="sofa"){ sofaGo(); }
    else if(a==="next"){ doNext(); }
    else if(a==="sound"){ S.sound=!S.sound; saveSet(); render(false); if(S.sound) beep("ok"); }
    else if(a==="resume"){ resumeRun(); }
    else if(a==="droprun"){ pdel("tbRun1"); render(false); }
    else if(a==="quit"||a==="setup"||a==="topics"){ if(a!=="setup"&&R&&!R.txt) pdel("tbRun1");   /* topics (1.1.2027): wie Beenden, zurück zur Themenauswahl; die gewählten Lernfelder bleiben markiert */ R=null; DOC=null; render(false); window.scrollTo(0,0); }
    else if(a==="again"){ newSeed(); R=null; ROLL=true; go(); }
    else if(a==="free"){ newSeed(); R=null; FREE=true; go(); }
    else if(a==="retry"){ var wi=[]; R.qs.forEach(function(q,i){ if(R.picked[i]!==q.a) wi.push(i); }); var ob=R.base; startOnline(wi.map(function(i){ return R.qs[i]; }),ob?wi.map(function(i){ return ob[i]; }):null); }
    else if(a==="todoc"){ toDocFromRun(); }
    else if(a==="dl"){ download(); }
    else if(a==="dlpdf") download("pdf");
    else if(a==="reshuffle"){ newSeed(); go(); }
    else if(a==="copy"){ var inp=document.getElementById("tbLink"); inp.select(); try{ if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(inp.value).then(function(){say("Link kopiert.");},function(){say("Bitte kopiere den Link von Hand.",true);}); else { document.execCommand("copy"); say("Link kopiert."); } }catch(err){ say("Bitte kopiere den Link von Hand.",true); } }
  });
  app.addEventListener("change",function(e){
    var t=e.target;
    if(t.dataset.za){ var zk=t.dataset.za; if(t.checked) delete ZOFF[zk]; else ZOFF[zk]=true; render(false); refocus("za",zk); return; }
    if(t.dataset.zt){ var zt=t.dataset.zt; if(zt==="n") S.n=parseInt(t.value,10); else S.goal=t.value; render(false); var zs=app.querySelector('[data-zt="'+zt+'"]'); if(zs) zs.focus({preventScroll:true}); return; }
    if(t.dataset.lf){ var lid=t.dataset.lf, lob=lfById(lid); S.lfs[lid]=t.checked; /* a Lernfeld ticked by hand starts with no topic chosen; the student picks topics under "Einzelne Themen" */ if(lob) lob.topics.forEach(function(x){ var k=tkey(lid,x); if(t.checked) S.off[k]=true; else delete S.off[k]; }); render(false); refocus("lf",lid); }
    else if(t.dataset.topic){ var tid=t.dataset.topic; if(t.checked) delete S.off[tid]; else S.off[tid]=true; render(false); refocus("topic",tid); }
    else if(t.dataset.opt){ if(t.dataset.opt==="key") S.key=t.checked; else S.expl=t.checked; render(false); }
  });

  function refocus(k,v){ var cb=Array.prototype.filter.call(app.querySelectorAll("input[data-"+k+"]"),function(x){return x.dataset[k]===v;})[0]; if(cb) cb.focus({preventScroll:true}); }
  app.addEventListener("toggle",function(e){ var d=e.target; if(!d||!d.getAttribute||!d.getAttribute("data-dd")) return; var k=d.getAttribute("data-dd"); if(d.open){ UI.open=k; Array.prototype.forEach.call(app.querySelectorAll(".ws-dd[open]"),function(x){ if(x!==d) x.open=false; }); } else if(UI.open===k) UI.open=""; },true);
  function ddClose(){ var any=false; Array.prototype.forEach.call(app.querySelectorAll(".ws-dd[open]"),function(x){ x.open=false; any=true; }); UI.open=""; return any; }
  document.addEventListener("click",function(e){ if(!UI.open) return; var t=e.target; if(t&&t.closest&&t.closest(".ws-dd")) return; ddClose(); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&UI.open&&!DOC&&!R){ var was=UI.open; if(ddClose()){ var sm=app.querySelector('.ws-dd[data-dd="'+was+'"] summary'); if(sm) sm.focus(); } } });

  /* ---------- shared link ---------- */
  function applyHash(){
    var h=location.hash.slice(1); if(!IDX) return;
    if(h.indexOf("tg-")===0){ if(h===applied) return; applied=h; R=null; DOC=null; if(readCode(h)&&(S.mix||Object.keys(S.lfs).length)&&S.seed) go(); else render(false); return; }
    if(h.indexOf("tests?c=")!==0) return;
    var c=h.slice(8); if(c===applied) return; applied=c;
    try{
      var o=JSON.parse(decodeURIComponent(escape(atob(c.replace(/-/g,"+").replace(/_/g,"/")))));
      S.mix=""; S.lfs={}; (o.l||[]).forEach(function(k){ if(lfById(k)) S.lfs[k]=true; });
      S.off={}; (o.x||[]).forEach(function(k){ S.off[k]=true; });
      S.n=[10,20,30,50,100].indexOf(o.n)>=0?o.n:20; S.goal=["online","test","sheet"].indexOf(o.g)>=0?o.g:"online"; S.fb=o.f==="exam"?"exam":"learn";
      S.seed=Math.abs(parseInt(o.s,10))||0; S.key=o.k!==0; S.expl=o.e!==0; R=null; DOC=null;
      if(Object.keys(S.lfs).length&&S.seed) go(); else render(false);
    }catch(err){ render(false); }
  }
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&DOC&&app.offsetParent!==null){ DOC=null; render(false); window.scrollTo(0,0); } });
  window.addEventListener("hashchange",applyHash);
  window.addEventListener("hashchange",function(){ setTimeout(function(){ if(FS&&!app.getClientRects().length){ FS=false; render(false); } },0); }); /* leaving the page ends full screen, so other pages can scroll */

  /* Fragenliste erst laden, wenn die Seite geöffnet wird; dann sind auch die Werkzeuge aus lazy.js da */
  var asked=false;
  function first(){ var p=location.hash.slice(1).split("?")[0]; if(asked||(p!=="tests"&&p.indexOf("tg-")!==0)) return; asked=true;
  fetch("qindex.json",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).then(function(d){
    IDX=d; loadSaved(); render(false); applyHash();
  }).catch(function(){ app.innerHTML='<p class="hint">Die Tests konnten nicht geladen werden. Bitte lade die Seite neu.</p>'; });
  }
  window.addEventListener("hashchange",first);
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",first); else first();
})();
