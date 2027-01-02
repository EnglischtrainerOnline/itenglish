(function(){
"use strict";
/* Lexicon Quiz: Wortschatz-Spiel oben auf der Seite #lexicon (Wurzel #xVQuiz, Klassen "vq-").
   Aufgebaut wie das Research Quiz (rquiz.js), mit eigener Sofa-Modus-Kopie (SF_Q, SF_A).
   Die Fragen entstehen zur Laufzeit aus lexicon.json (alle Begriffe Englisch = Deutsch, je Lernfeld und Thema) und lexinfo.json (kurze Erklärungen):
   Englisch -> Deutsch, Deutsch -> Englisch und Erklärung -> Begriff. Neue Begriffe im Lexicon erscheinen automatisch im Quiz.
   Ablenker kommen aus demselben Thema bzw. Lernfeld. Begriffe mit gleicher Übersetzung oder gleichem Wortstamm werden nie zusammen angeboten. */
var ROOT_ID="xVQuiz", ROUTE="lexicon", SET_KEY="vqSet1", PROG_KEY="vqProg1";
var LEVELS=[[0,"Trainee"],[600,"Word Collector"],[1800,"Term Tracker"],[3600,"Vocab Pro"],[6000,"Lexicon Expert"],[9000,"Terminology Lead"],[13000,"Lexicon Master"]];
var S={cat:"all",mode:"mix",count:10,timer:0,sound:false};
var LFNAME={}, INFO={}, byEn={}, byDe={}, byTopic={}, byCat={};
var P={v:1,xp:0,best:0,rounds:0,c:{},i:{},fl:[]};
var items=[], topics=[], cats=[], catN={}, topN={}, links={}, root=null, built=false, loading=false, R=null, isFull=false, AC=null, tmr=0;
var el={}, FX={c:null,ctx:null,p:[],raf:0}, FXC=["#00B2CA","#3DDC97","#FFD166","#E8F0F5","#7AE7F5"];
var LETTERS=["A","B","C","D"];
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)),t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function esc(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function reduced(){ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
function load(k){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch(e){ return null; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function nf(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
function level(xp){ var i=0; for(var k=0;k<LEVELS.length;k++) if(xp>=LEVELS[k][0]) i=k; var nx=LEVELS[i+1]; return {i:i,name:LEVELS[i][1],from:LEVELS[i][0],next:nx?nx[0]:null}; }
function lfLabel(id){ var n=String(LFNAME[id]||"").replace(/^(FIAE|FISI):\s*/,"$1 · "); return (id==="BM"||id==="ZQ")?(n||id):(n?id+" · "+n:id); }
function catLabel(c){ if(c==="all") return "Alle Lernfelder gemischt"; return c.charAt(0)==="c"?lfLabel(c.slice(2)):c.slice(2); }
function inSel(it,c){ return c==="all"||(c.charAt(0)==="c"?it.cat===c.slice(2):it.topic===c.slice(2)); }
function selN(c){ return items.filter(function(it){ return inSel(it,c); }).length; }
function K(x){ return String(x).toLowerCase().replace(/\s+/g," ").trim(); }
function stems(x){ var m=String(x).toLowerCase().match(/[a-zäöüß]{4,}/g)||[]; return m.map(function(w){ return w.slice(0,5); }); }
function share(a,b){ for(var i=0;i<a.length;i++) if(b.indexOf(a[i])>-1) return true; return false; }
function wcount(x){ return String(x).trim().split(/\s+/).length; }
function defOf(it){ var d=INFO[it.ek]; return d&&d[0]?d:null; }
function maskDef(it){ var d=defOf(it); if(!d) return ""; var rx=new RegExp(it.en.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi"); return d[0].replace(rx,"_____"); }
/* Fast gleichbedeutende Begriffe mit verschiedener Übersetzung (2.1.2027): nie zusammen anbieten. Neue Paare hier ergänzen. Fachliche Gegensatzpaare wie parameter/argument, threat/risk, incident/event bleiben bewusst erlaubt. */
var NEAR={};
["customer|client","salary|wage","warranty|guarantee","stock|inventory","defect|fault","tender|bid","reliability|dependability","loop|iteration","routing|route","invoice|billing","paraphrasing|rephrase","ground|earthing","readability|legibility","head|heading","margin|gross profit",
 "supplier|vendor","revenue|income","turnover|income","expenses|costs","department|division","applicant|candidate","laptop|notebook","packet|datagram","bandwidth|data rate","throughput|data rate","safeguard|countermeasure","row|tuple","column|attribute","array|list","function|procedure","error|bug",
 "module|package|library","workaround|temporary fix","authorization|permission","object|instance","deployment|release","amortization|depreciation","complaint|claim","password|passphrase"
].forEach(function(g){ g=g.split("|"); g.forEach(function(a){ g.forEach(function(b){ if(a!==b) NEAR[a+"|"+b]=1; }); }); });
/* baut eine Frage zu einem Begriff. kind: ende (Englisch -> Deutsch), deen (Deutsch -> Englisch), def (Erklärung -> Begriff) */
function makeQ(it,forced){
  var kinds=S.mode==="mix"?(defOf(it)?["ende","deen","def"]:["ende","deen"]):[S.mode];
  if(!forced&&!FREE&&DN()){ var ko=openKinds(it); if(ko.length) kinds=ko; }
  var kind=forced||pick(kinds); if(kind==="def"&&!defOf(it)) kind=pick(["ende","deen"]);
  var lang=kind==="ende"?"de":"en", ans=it[lang], seen={}, out=[]; seen[K(ans)]=1;
  var aS=stems(it.en), bS=stems(it.de), def=kind==="def"?K(defOf(it)[0]):"";
  function okD(d){
    if(d===it||d.ek===it.ek||d.dk===it.dk) return false;
    if(seen[K(d[lang])]) return false;
    if(byEn[it.ek][d.dk]||byDe[it.dk][d.ek]) return false;          /* andere gültige Übersetzung */
    if(NEAR[it.ek+"|"+d.ek]) return false;                         /* fast gleichbedeutend */
    if(share(aS,stems(d.en))||share(bS,stems(d.de))) return false;   /* gleicher Wortstamm, zu nah dran */
    if(def&&def.indexOf(d.ek)>-1) return false;                      /* Ablenker steht selbst in der Erklärung */
    return true;
  }
  function take(list){
    var c=shuffle(list).filter(okD), w=wcount(ans), same=c.filter(function(d){ return wcount(d[lang])===w; });
    (same.length>=3?same:same.concat(c)).forEach(function(d){ if(out.length<3&&!seen[K(d[lang])]){ seen[K(d[lang])]=1; out.push(d); } });
  }
  take(byTopic[it.topic]||[]); if(out.length<3) take(byCat[it.cat]||[]);
  if(out.length<3) return null;
  var q={item:it,kind:kind,opts:shuffle([{label:ans,ok:true}].concat(out.map(function(d){ return {label:d[lang],ok:false}; })))};
  if(kind==="ende"){ q.task="Wie heißt dieser Begriff auf <b>Deutsch</b>?"; q.q='<span class="vq-term" lang="en">'+esc(it.en)+'</span>'; }
  else if(kind==="deen"){ q.task="Wie heißt dieser Begriff auf <b>Englisch</b>?"; q.q='<span class="vq-term" lang="de">'+esc(it.de)+'</span>'; }
  else { q.task="Welcher <b>englische Begriff</b> ist gemeint?"; q.q='<span class="vq-def" lang="en">'+esc(maskDef(it))+'</span>'; }
  return q;
}
function duck(t){ return "https://duck.ai/?q="+encodeURIComponent("Erkläre den IT-Fachbegriff \""+t+"\" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Verwende einfache Sätze, bleibe fachlich korrekt und füge in jeder Sprache einen kurzen Beispielsatz hinzu."); }
function infoHtml(it,link){
  var d=defOf(it), h='<p><span class="vq-k">Begriff</span><b class="vq-y">'+esc(it.en)+'</b> = '+esc(it.de)+'</p>';
  if(d){ h+='<p class="vq-ex"><span class="vq-k">English</span>'+esc(d[0])+'</p>'; if(d[1]) h+='<p class="vq-ex"><span class="vq-k">Deutsch</span>'+esc(d[1])+'</p>';
    if(d[2]&&d[2].indexOf("{}")>-1) h+='<p class="vq-ex"><span class="vq-k">Beispiel</span>'+esc(d[2]).split("{}").join('<b>'+esc(it.en)+'</b>')+'</p>'; }
  if(link) h+='<p><span class="vq-k">Mehr dazu</span><a href="'+esc(duck(it.en))+'" target="_blank" rel="noopener noreferrer" style="color:var(--accent);text-decoration:underline">Erklärung bei Duck.ai ↗</a></p>';
  return h;
}
var CSS=""
+"#xVQuiz{--vq-bad:#FF7A7A;--vq-gold:#FFD166;margin-top:22px}"
+"#xVQuiz .vq-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;margin-top:16px}"
+"#xVQuiz .vq-set{display:grid;gap:14px;min-width:0}"
+"#xVQuiz .vq-row{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:flex-end;min-width:0}"
+"#xVQuiz .vq-f{display:flex;flex-direction:column;gap:6px;min-width:0;max-width:100%}"
+"#xVQuiz .vq-lab{font:600 12px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}"
+"#xVQuiz select.vq-sel{font:400 15px var(--body);min-height:44px;width:420px;max-width:100%;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text)}"
+"#xVQuiz select.vq-sel.vq-main{border:2px solid var(--accent);font-weight:600}"
+"#xVQuiz .vq-seg{display:inline-flex;flex-wrap:wrap;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:3px;gap:2px}"
+"#xVQuiz .vq-seg button{font:500 13.5px var(--body);min-height:36px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}"
+"#xVQuiz .vq-seg button:hover{color:var(--text)}"
+"#xVQuiz .vq-seg button[aria-pressed=true]{background:var(--surface2);color:var(--text);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xVQuiz .vq-btn{font:500 13.5px var(--body);min-height:36px;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:var(--surface2);color:var(--text);cursor:pointer}"
+"#xVQuiz .vq-btn:hover{border-color:var(--accent)}"
+"#xVQuiz .vq-btn[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}"
+"#xVQuiz .vq-btn.vq-go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600;min-height:46px;padding:0 22px;font-size:15.5px}"
+"#xVQuiz .vq-btn.vq-go:hover{filter:brightness(1.08)}"
+"#xVQuiz .vq-btn:disabled{opacity:.45;cursor:default}"
+"#xVQuiz .vq-info{margin:0;font-size:13.5px;color:var(--muted)}#xVQuiz .vq-info b{color:var(--text);font-weight:600}"
+"#xVQuiz h3.vq-h3{font:600 14px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:22px 0 8px}"
+"#xVQuiz .vq-arena{position:relative;scroll-margin-top:84px}"
+"#xVQuiz .vq-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}"
+"#xVQuiz .vq-stage{position:relative;padding:18px 16px 16px;background:var(--surface);border:1px solid var(--line);border-radius:14px;min-height:260px}"
+"#xVQuiz .vq-start{text-align:center;padding:22px 10px}"
+"#xVQuiz .vq-start h2{font:700 clamp(24px,4.6vw,38px)/1.1 var(--display);margin:0 0 8px;letter-spacing:.01em}"
+"#xVQuiz .vq-start h2 span{color:var(--accent);text-shadow:0 0 22px rgba(0,178,202,.45)}"
+"#xVQuiz .vq-start p{margin:0 auto 16px;max-width:64ch;color:var(--muted);font-size:15px}"
+"#xVQuiz .vq-start p b{color:var(--text)}"
+"#xVQuiz .vq-demo{max-width:640px;margin:0 auto 18px;text-align:left;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line)}"
+"#xVQuiz .vq-demo .vq-sent{font-size:clamp(16px,2.4vw,20px)}"
+"#xVQuiz .vq-demo .vq-opts{margin-top:10px;grid-template-columns:repeat(2,minmax(0,1fr))}"
+"#xVQuiz .vq-top{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}"
+"#xVQuiz .vq-badge{font:600 12.5px var(--mono);padding:5px 10px;border-radius:999px;border:1px solid var(--accent);color:var(--accent);white-space:nowrap}"
+"#xVQuiz .vq-badge.vq-lf{border-color:var(--line);color:var(--muted);white-space:normal}"
+"#xVQuiz .vq-prog{font:500 13px var(--mono);color:var(--muted);white-space:nowrap}"
+"#xVQuiz .vq-bar{flex:1 1 120px;height:6px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;min-width:80px}"
+"#xVQuiz .vq-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .3s}"
+"#xVQuiz .vq-tools{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}"
+"#xVQuiz .vq-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px}"
+"#xVQuiz .vq-stat{padding:9px 8px;border-radius:12px;background:var(--bg);border:1px solid var(--line);text-align:center;min-width:0}"
+"#xVQuiz .vq-stat b{display:block;font:500 clamp(20px,4.2vw,28px)/1.1 var(--mono);color:var(--accent);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
+"#xVQuiz .vq-stat span{display:block;margin-top:4px;font-size:12.5px;color:var(--muted)}"
+"#xVQuiz .vq-stat.vq-hot{border-color:var(--vq-gold)}#xVQuiz .vq-stat.vq-hot b{color:var(--vq-gold)}"
+"#xVQuiz .vq-stat.vq-bump b{animation:vqBump .35s ease-out}"
+"#xVQuiz .vq-task{margin:16px 0 8px;font-size:15px;color:var(--muted)}#xVQuiz .vq-task b{color:var(--text)}"
+"#xVQuiz .vq-tbar{height:5px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;margin:0 0 10px}#xVQuiz .vq-tbar i{display:block;height:100%;width:100%;background:var(--vq-gold)}"
+"#xVQuiz .vq-q{padding:16px 16px 14px;border-radius:12px;background:var(--bg);border:2px solid var(--accent);box-shadow:0 0 26px rgba(0,178,202,.14)}"
+"#xVQuiz .vq-q.vq-good{border-color:var(--ok);box-shadow:0 0 26px rgba(61,220,151,.2)}#xVQuiz .vq-q.vq-miss{border-color:var(--vq-bad);box-shadow:none}#xVQuiz .vq-q.vq-win{animation:vqWin .6s ease-out}#xVQuiz .vq-q.vq-shake{animation:vqShake .25s}"
+"#xVQuiz .vq-sent{font:500 clamp(18px,2.8vw,24px)/1.65 var(--mono);color:var(--text);overflow-wrap:anywhere}"
+"#xVQuiz .vq-gap{display:inline-block;min-width:4.2em;padding:0 .3em;margin:0 .1em;border-bottom:3px dashed var(--accent);color:transparent;text-align:center;vertical-align:baseline;user-select:none}"
+"#xVQuiz .vq-gap.vq-g2{min-width:2.4em}"
+"#xVQuiz .vq-gap.vq-fill{color:var(--ok);border-bottom:3px solid var(--ok);font-weight:500;user-select:text}"
+"#xVQuiz .vq-gap.vq-fillbad{color:var(--vq-bad);border-bottom-color:var(--vq-bad);text-decoration:line-through}"
+"#xVQuiz .vq-de{margin:10px 0 0;font-size:15px;color:var(--muted)}#xVQuiz .vq-de b{color:var(--text);font-weight:500}"
+"#xVQuiz .vq-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}"
+"#xVQuiz .vq-opt{display:flex;align-items:center;gap:12px;min-height:54px;padding:8px 14px;text-align:left;border-radius:12px;border:1px solid var(--line);border-bottom-width:3px;background:var(--surface2);color:var(--text);cursor:pointer;font:500 clamp(16px,2.3vw,19px)/1.3 var(--mono);min-width:0;overflow-wrap:anywhere}"
+"#xVQuiz .vq-opt kbd{flex:0 0 28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:var(--bg);border:1px solid var(--line);font:600 13px var(--mono);color:var(--accent)}"
+"#xVQuiz button.vq-opt:hover:not([disabled]){border-color:var(--accent);background:#1b2c3b}"
+"#xVQuiz .vq-opt.vq-ok{border-color:var(--ok);background:rgba(61,220,151,.12)}#xVQuiz .vq-opt.vq-ok kbd{background:var(--ok);color:#052014;border-color:var(--ok)}"
+"#xVQuiz .vq-opt.vq-bad{border-color:var(--vq-bad);background:rgba(255,122,122,.12)}#xVQuiz .vq-opt.vq-bad kbd{background:var(--vq-bad);color:#2a0808;border-color:var(--vq-bad)}"
+"#xVQuiz .vq-opt.vq-dim{opacity:.4}#xVQuiz .vq-opt.vq-gone{display:none}"
+"#xVQuiz .vq-opt[disabled]{cursor:default}"
+"#xVQuiz .vq-acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}"
+"#xVQuiz .vq-link{background:none;border:0;padding:6px 4px;margin-top:4px;color:var(--accent);font:500 14px var(--body);text-decoration:underline;text-underline-offset:3px;cursor:pointer}"
+"#xVQuiz .vq-fb{margin-top:14px;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line);border-left:4px solid var(--ok)}"
+"#xVQuiz .vq-fb.vq-bad{border-left-color:var(--vq-bad)}"
+"#xVQuiz .vq-fb h3{margin:0 0 6px;font:700 clamp(18px,3vw,22px) var(--display);color:var(--ok)}#xVQuiz .vq-fb.vq-bad h3{color:var(--vq-bad)}"
+"#xVQuiz .vq-fb h3 small{font:600 .62em var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-left:10px}"
+"#xVQuiz .vq-fb p{margin:6px 0 0;font-size:15px}"
+"#xVQuiz .vq-fb .vq-k{display:inline-block;min-width:150px;font:600 12px var(--display);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}"
+"#xVQuiz .vq-m{font-family:var(--mono);overflow-wrap:anywhere}#xVQuiz .vq-fb .vq-x{color:var(--vq-bad);text-decoration:underline wavy;text-underline-offset:3px}#xVQuiz .vq-fb .vq-y{color:var(--ok);font-weight:600}"
+"#xVQuiz .vq-next{margin:12px 0 0;font-size:13px;color:var(--muted)}#xVQuiz .vq-next kbd,#xVQuiz .vq-keys kbd{font:500 12px var(--mono);padding:2px 6px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--text)}"
+"#xVQuiz .vq-keys{margin:12px 0 0;font-size:12.5px;color:var(--muted)}"
+"#xVQuiz .vq-float{position:absolute;right:16px;top:-8px;z-index:3;pointer-events:none;white-space:nowrap;font:700 clamp(20px,3.6vw,30px) var(--display);color:var(--vq-gold);text-shadow:0 0 18px rgba(255,209,102,.55);animation:vqFloat 1.1s ease-out forwards}"
+"#xVQuiz .vq-float small{font:600 .55em var(--display);letter-spacing:.12em;color:var(--ok);margin-left:.6em}"
+"#xVQuiz .vq-res h2{font:700 clamp(22px,4vw,32px)/1.15 var(--display);margin:0 0 6px}#xVQuiz .vq-res h2 span{color:var(--accent)}"
+"#xVQuiz .vq-msg{margin:0 0 14px;font-size:16px;max-width:70ch}"
+"#xVQuiz .vq-big{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}"
+"#xVQuiz .vq-xp{margin-top:16px}#xVQuiz .vq-pbar{height:10px;margin:8px 0;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden}"
+"#xVQuiz .vq-pbar i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .5s}"
+"#xVQuiz .vq-psub{margin:0;font-size:13.5px;color:var(--muted)}#xVQuiz .vq-psub b{color:var(--text);font-weight:600}"
+"#xVQuiz .vq-again{margin:0;padding:0;list-style:none;display:grid;gap:8px}"
+"#xVQuiz .vq-again li{padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);font-size:13.5px;color:var(--muted);min-width:0;overflow-wrap:anywhere}"
+"#xVQuiz .vq-again li b{display:block;font:500 15.5px var(--mono);color:var(--text)}"
+"#xVQuiz .vq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}"
+"#xVQuiz .vq-tcard{display:block;width:100%;text-align:left;padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);color:var(--text);cursor:pointer;font:500 14px var(--body);min-width:0}"
+"#xVQuiz .vq-tcard:hover{border-color:var(--accent)}#xVQuiz .vq-tcard[aria-pressed=true]{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xVQuiz .vq-tcard .vq-st{float:right;letter-spacing:2px;color:var(--vq-gold);font-size:13px}#xVQuiz .vq-tcard .vq-st u{text-decoration:none;color:var(--line)}"
+"#xVQuiz .vq-tcard small{display:block;margin-top:3px;font:500 12px var(--mono);color:var(--muted)}"
+"#xVQuiz .vq-tcard .vq-mb{display:block;height:4px;margin-top:7px;border-radius:4px;background:var(--line);overflow:hidden}#xVQuiz .vq-tcard .vq-mb i{display:block;height:100%;background:var(--ok)}"
+"#xVQuiz .vq-flags{margin:10px 0 0;font-size:13px;color:var(--muted)}"
+"#xVQuiz .vq-more{margin-top:10px;border:1px solid var(--line);border-radius:12px;background:var(--bg);padding:0 14px}#xVQuiz .vq-more[open]{padding-bottom:14px}"
+"#xVQuiz .vq-more>summary{cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;min-height:44px;padding:11px 0;font:600 15px var(--body);color:var(--text)}"
+"#xVQuiz .vq-more>summary::-webkit-details-marker{display:none}#xVQuiz .vq-more>summary:before{content:'\\25B8';color:var(--accent)}#xVQuiz .vq-more[open]>summary:before{content:'\\25BE'}"
+"#xVQuiz .vq-more>summary:hover{color:var(--accent)}#xVQuiz .vq-more>summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:6px}"
+"#xVQuiz .vq-more>summary span{font:500 13px var(--mono);color:var(--muted)}#xVQuiz .vq-more .vq-tcard{background:var(--surface)}"
+"#xVQuiz .vq-fshint{display:block;width:100%;margin:0 0 12px;padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:rgba(0,178,202,.10);color:var(--text);font:700 16.5px/1.35 var(--body);text-align:center;cursor:pointer}#xVQuiz .vq-fshint span{color:var(--accent);margin-right:6px}#xVQuiz .vq-fshint:hover{background:var(--accent);color:var(--accent-ink)}#xVQuiz .vq-fshint:hover span{color:inherit}"
+"#xVQuiz .vq-arena.vq-full .vq-fshint{display:none}"
+"#xVQuiz .vq-fsbar{display:none}#xVQuiz .vq-arena:not(.vq-full):not(:has(.vq-start)) .vq-fsbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;margin:14px 0 0;padding-top:12px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)}#xVQuiz .vq-arena.vq-full .vq-fsbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;width:100%;max-width:1120px;margin:14px auto 0;font-size:12.5px;color:var(--muted)}"
+"#xVQuiz .vq-fsbar label{font:600 11px var(--display);letter-spacing:.1em;text-transform:uppercase}"
+"#xVQuiz select.vq-mini{width:auto;max-width:min(420px,80vw);min-height:36px;font-size:13.5px;padding:0 8px;background:transparent;color:var(--muted);border-color:var(--line);opacity:.85}#xVQuiz select.vq-mini:hover,#xVQuiz select.vq-mini:focus{opacity:1;color:var(--text)}"
+"#xVQuiz .vq-fsexit{display:none}#xVQuiz .vq-arena.vq-full .vq-fsexit{display:inline-flex;align-items:center;gap:8px;position:fixed;top:12px;right:14px;z-index:8;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid var(--accent);background:var(--surface);color:var(--text);font:700 15px var(--body);cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)}"
+"#xVQuiz .vq-fsexit span{color:var(--accent);font-size:17px}#xVQuiz .vq-fsexit kbd{font:500 12px var(--mono);padding:2px 7px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--muted)}"
+"#xVQuiz .vq-arena.vq-full{position:fixed;inset:0;z-index:1000;margin:0;background:radial-gradient(1200px 600px at 50% 0%,#0f2230 0%,var(--bg) 70%);overflow:auto;padding:clamp(10px,3vh,30px) clamp(8px,2vw,28px);display:flex;flex-direction:column}"
+"#xVQuiz .vq-arena.vq-full .vq-fx{position:fixed}"
+"#xVQuiz .vq-arena.vq-full .vq-stage{width:100%;max-width:1120px;margin:auto auto 0;background:transparent;border-color:transparent}#xVQuiz .vq-arena.vq-full .vq-fsbar{margin-bottom:auto}"
+"#xVQuiz .vq-arena.vq-full .vq-sent{font-size:clamp(20px,3vw,30px)}#xVQuiz .vq-arena.vq-full .vq-opt{min-height:62px;font-size:clamp(18px,2.5vw,23px)}"
+"@keyframes vqWin{0%{box-shadow:0 0 0 0 rgba(61,220,151,0)}30%{box-shadow:0 0 0 3px rgba(61,220,151,.55),0 0 46px rgba(0,178,202,.45)}100%{box-shadow:0 0 26px rgba(61,220,151,.2)}}"
+"@keyframes vqShake{0%,100%{transform:translateX(0)}30%{transform:translateX(-5px)}70%{transform:translateX(5px)}}"
+"@keyframes vqFloat{0%{opacity:0;transform:translateY(14px) scale(.7)}18%{opacity:1;transform:translateY(0) scale(1.12)}100%{opacity:0;transform:translateY(-46px) scale(1)}}"
+"@keyframes vqBump{0%{transform:scale(1)}40%{transform:scale(1.28)}100%{transform:scale(1)}}"
+"@media (max-width:720px){#xVQuiz .vq-opts{grid-template-columns:1fr}#xVQuiz .vq-demo .vq-opts{grid-template-columns:1fr}#xVQuiz .vq-stats,#xVQuiz .vq-big{grid-template-columns:repeat(2,1fr)}#xVQuiz .vq-card,#xVQuiz .vq-stage{padding:12px}#xVQuiz .vq-fb p .vq-k{display:block;min-width:0}#xVQuiz .vq-tools{margin-left:0}#xVQuiz select.vq-sel{width:100%}#xVQuiz .vq-f{width:100%}#xVQuiz .vq-keys{display:none}}"
+"@media (prefers-reduced-motion:reduce){#xVQuiz .vq-q.vq-win,#xVQuiz .vq-q.vq-shake,#xVQuiz .vq-stat.vq-bump b{animation:none}#xVQuiz .vq-float{display:none}#xVQuiz .vq-bar i,#xVQuiz .vq-pbar i{transition:none}}";

/* ---------- Effekte ---------- */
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
function burst(n,fromEl){
  if(reduced()||!FX.c) return;
  var r=el.arena.getBoundingClientRect(), b=(fromEl||el.arena).getBoundingClientRect();
  FX.c.width=r.width; FX.c.height=r.height; if(!FX.ctx) FX.ctx=FX.c.getContext("2d");
  var x=b.left-r.left+b.width/2, y=b.top-r.top+b.height/2;
  for(var i=0;i<n;i++){ var a=Math.random()*Math.PI*2, v=3+Math.random()*7; FX.p.push({x:x+(Math.random()-.5)*b.width*.6,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,l:1,s:3+Math.random()*4,c:pick(FXC),r:Math.random()*6}); }
  if(!FX.raf) FX.raf=requestAnimationFrame(tick);
}
function tick(){
  var c=FX.ctx; c.clearRect(0,0,FX.c.width,FX.c.height);
  FX.p=FX.p.filter(function(p){ p.x+=p.vx; p.y+=p.vy; p.vy+=.32; p.vx*=.985; p.l-=.016; p.r+=.2; if(p.l<=0) return false;
    c.save(); c.globalAlpha=Math.max(0,p.l); c.translate(p.x,p.y); c.rotate(p.r); c.fillStyle=p.c; c.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6); c.restore(); return true; });
  FX.raf=FX.p.length?requestAnimationFrame(tick):0;
}
function setFull(on){
  isFull=!!on; el.arena.classList.toggle("vq-full",isFull); if(!isFull) el.arena.classList.remove("vq-tight"); document.documentElement.style.overflow=isFull?"hidden":"";
  try{
    if(isFull){ var rq=el.arena.requestFullscreen||el.arena.webkitRequestFullscreen; if(rq){ var pr=rq.call(el.arena); if(pr&&pr.catch) pr.catch(function(){}); } }
    else if(document.fullscreenElement||document.webkitFullscreenElement){ var ex=document.exitFullscreen||document.webkitExitFullscreen; if(ex) ex.call(document); }
  }catch(e){}
  root.querySelectorAll("[data-full]").forEach(function(b){ b.setAttribute("aria-pressed",isFull?"true":"false"); b.textContent=isFull?"Vollbild beenden":"Vollbild"; });
}

var CSS2=""
+"#xVQuiz .vq-ex{margin:6px 0 0;font-size:15px}"
+"#xVQuiz .vq-lk{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}"
+"#xVQuiz .vq-lk a{display:inline-flex;align-items:center;min-height:36px;padding:0 12px;border-radius:8px;border:1px solid var(--line);background:var(--surface2);color:var(--accent);font:500 13.5px var(--body);text-decoration:none}"
+"#xVQuiz .vq-lk a:hover{border-color:var(--accent)}"
+"#xVQuiz .vq-qt{font:500 clamp(18px,2.8vw,24px)/1.4 var(--body);color:var(--text);margin:0;overflow-wrap:anywhere}"
+"#xVQuiz .vq-opt{font-family:var(--body);font-weight:500}"
+"#xVQuiz .vq-gh{margin:16px 0 8px;font:600 12.5px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--accent)}";
CSS2+="#xVQuiz .vq-sofa-q .vq-qt{font-size:clamp(20px,3.2vw,30px)}#xVQuiz .vq-sofa-q .vq-opt{cursor:default;min-height:62px;font-size:clamp(17px,2.4vw,22px)}"
+"#xVQuiz .vq-sofa-q.vq-rev .vq-opt:not(.vq-ok){opacity:.35}"
+"#xVQuiz .vq-sofa-tag{display:inline-block;font:600 12.5px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--accent);margin:0 0 8px}"
+"#xVQuiz .vq-sofa-ex{margin-top:14px;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line);border-left:4px solid var(--ok);font-size:clamp(15px,2vw,18px)}"
+"#xVQuiz .vq-sofa-ex b{color:var(--ok)}";
CSS2+="#xVQuiz #vqInfo.gwi{margin-top:12px}#xVQuiz .vq-arena.vq-full .vq-stage,#xVQuiz .vq-arena.vq-full .vq-fsbar{flex-shrink:0}"
+"#xVQuiz .vq-arena.vq-full.vq-tight{padding-top:10px;padding-bottom:10px}#xVQuiz .vq-arena.vq-full.vq-tight .vq-stats,#xVQuiz .vq-arena.vq-full.vq-tight .vq-task,#xVQuiz .vq-arena.vq-full.vq-tight .vq-keys{display:none}"
+"#xVQuiz .vq-arena.vq-full.vq-tight .vq-opt{min-height:48px;font-size:clamp(16px,2vw,19px)}#xVQuiz .vq-arena.vq-full.vq-tight .vq-sofa-q .vq-term{font-size:clamp(22px,3vw,30px)}#xVQuiz .vq-arena.vq-full.vq-tight .vq-fb{margin-top:10px;padding:10px 14px}#xVQuiz .vq-arena.vq-full.vq-tight .vq-fb h3{display:inline-block;margin:0 14px 0 0}#xVQuiz .vq-arena.vq-full.vq-tight .vq-next{display:inline-block;margin:0}#xVQuiz .vq-arena.vq-full.vq-tight .vq-fsbar{margin-top:8px}";
CSS+=CSS2;
CSS+="#xVQuiz{margin-top:0;margin-bottom:22px}#xVQuiz .vq-term{font:600 clamp(22px,3.6vw,32px)/1.3 var(--mono)}#xVQuiz .vq-def{font-size:clamp(17px,2.5vw,22px);line-height:1.45}#xVQuiz .vq-sofa-q .vq-term{font-size:clamp(26px,4.2vw,40px)}#xVQuiz .vq-sofa-ex p{margin:6px 0 0}#xVQuiz .vq-sofa-ex .vq-k{display:inline-block;min-width:86px;font:600 11.5px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}#xVQuiz .vq-row select.vq-sel{max-width:100%}";

/* ---------- Aufgaben ---------- */
/* ---------- Gelöste Fragen (geloest.js): jede Frage gibt nur einmal Punkte und kommt danach nicht wieder. Eine Frage = Begriff + Fragerichtung. ---------- */
var FREE=false;
function DN(){ return window.GWDone; }
function modeKinds(it){ return S.mode==="mix"?(defOf(it)?["ende","deen","def"]:["ende","deen"]):(S.mode==="def"&&!defOf(it)?["ende","deen"]:[S.mode]); }
function vid(it,kind){ return DN().id("vq "+kind+" "+it.en,it.de); }
function openKinds(it){ var d=DN(), k=modeKinds(it); return d?k.filter(function(x){ return !d.has(vid(it,x)); }):k; }
function isDone(it){ return !!DN()&&!openKinds(it).length; }
function taskId(q){ return vid(q.item,q.kind); }
function openOf(pool){ return DN()?pool.filter(function(it){ return !isDone(it); }):pool; }
function selPool(){ return items.filter(function(it){ return inSel(it,S.cat); }); }
function fresh(q){ var d=DN(); if(R.free) return false; return d?d.add(taskId(q)):true; }
function doneNote(){ var d=DN(); if(!d) return ""; var t=0, o=0; selPool().forEach(function(it){ t+=modeKinds(it).length; o+=openKinds(it).length; }); return " <b>"+d.of(t-o,t)+"</b> (jeder Begriff zählt je Fragerichtung). "+d.T.rule; }
function paintSolved(){
  var T=DN().T; R=null; SC("idle",el.stage);
  el.stage.innerHTML='<div class="vq-start"><h2>Alles <span>gelöst!</span></h2><p>'+T.allText+'</p><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center"><button type="button" class="vq-btn vq-go" data-act="menu">Anderes Thema wählen ↓</button>'+RB()+'<button type="button" class="vq-btn" data-act="free">'+T.free+'</button></div></div>';
  var b=el.stage.querySelector(".vq-go"); try{ if(b) b.focus({preventScroll:true}); }catch(e){}
}
function makeTasks(n,from,all){
  var pool=from||items.filter(function(it){ return inSel(it,S.cat); });
  if(!from&&!all&&!FREE) pool=openOf(pool);
  if(S.mode==="def"&&!from){ var dp=pool.filter(defOf); if(dp.length) pool=dp; }   /* Erklärung -> Begriff: nur Begriffe mit Erklärung, falls vorhanden */
  var keyed=pool.map(function(it){ var r=P.i[it.id]; var k=r?(r[0]-(r[1]-r[0])*0.8):0; return {it:it,k:k+Math.random()*2}; })
    .sort(function(a,b){ return a.k-b.k; });
  var out=[]; for(var i=0;i<keyed.length&&out.length<n;i++){ var q=makeQ(keyed[i].it); if(q) out.push(q); }
  return shuffle(out);
}
function curLf(){ return S.cat==="all"?"":(S.cat.charAt(0)==="c"?S.cat.slice(2):((byTopic[S.cat.slice(2)]||[{}])[0].cat||"")); }
function lfOpts(){ return '<option value="">'+esc(catLabel("all"))+' ('+items.length+')</option>'+cats.map(function(c){ return '<option value="'+esc(c)+'">'+esc(lfLabel(c))+' ('+catN[c]+')</option>'; }).join(""); }
function topicOpts(lf){
  if(!lf) return '<option value="">Alle Themen der Auswahl</option>';
  return '<option value="">Alle Themen in '+esc(lf)+'</option>'+topics.filter(function(t){ return t.c===lf; }).map(function(t){ return '<option value="'+esc(t.t)+'">'+esc(t.n)+' ('+topN[t.t]+')</option>'; }).join("");
}
function syncSel(){
  var lf=curLf(), tp=S.cat.charAt(0)==="t"?S.cat.slice(2):"";
  [[el.lf,el.topic],[el.lfFs,el.topicFs]].forEach(function(p){ if(!p[0]) return; p[0].value=lf; if(p[1].getAttribute("data-lf")!==lf){ p[1].innerHTML=topicOpts(lf); p[1].setAttribute("data-lf",lf); } p[1].disabled=!lf; p[1].value=tp; });
}
function pickSel(lfEl,tpEl,fromTopic){ var lf=lfEl.value, tp=fromTopic?tpEl.value:""; S.cat=!lf?"all":(tp?"t:"+tp:"c:"+lf); }

/* ---------- Oberfläche ---------- */
function build(){
  if(!document.getElementById("vqCss")){ var st=document.createElement("style"); st.id="vqCss"; st.textContent=CSS; document.head.appendChild(st); }
  function seg(key,opts){ return '<div class="vq-seg" data-seg="'+key+'">'+opts.map(function(o){ return '<button type="button" data-v="'+o[0]+'">'+o[1]+'</button>'; }).join("")+'</div>'; }
  root.innerHTML=''
  +'<div class="vq-arena" id="vqArena"><canvas class="vq-fx" aria-hidden="true"></canvas>'
  +'<button type="button" class="vq-fsexit" data-act="fulloff"><span aria-hidden="true">✕</span> Vollbild beenden <kbd>Esc</kbd></button>'
  +'<button type="button" class="vq-fshint" data-act="fullon"><span aria-hidden="true">⛶</span> Tipp: Wechsle in den Vollbildmodus für mehr Platz und Konzentration.</button>'
  +'<div class="vq-stage" id="vqStage" aria-live="polite"></div>'
  +'<div class="vq-fsbar"><label for="vqLfFs">Lernfeld</label><select class="vq-sel vq-mini" id="vqLfFs">'+lfOpts()+'</select><select class="vq-sel vq-mini" id="vqTopicFs" aria-label="Thema"></select>'+RB(1)+'<span id="vqFsNote" aria-live="polite"></span></div></div>'
  +'<div class="vq-card" id="vqSetCard" style="scroll-margin-top:84px"><h3 class="vq-h3" style="margin-top:0">Lernfeld und Thema wählen</h3><div class="vq-set">'
  +  '<div class="vq-row"><div class="vq-f"><label class="vq-lab" for="vqLf">Lernfeld</label><select class="vq-sel vq-main" id="vqLf">'+lfOpts()+'</select></div><div class="vq-f"><label class="vq-lab" for="vqTopic">Thema</label><select class="vq-sel vq-main" id="vqTopic"></select></div></div>'
  +  '<div class="vq-row"><div class="vq-f"><span class="vq-lab">Was wird abgefragt?</span>'+seg("mode",[["mix","Gemischt"],["ende","Englisch → Deutsch"],["deen","Deutsch → Englisch"],["def","Erklärung → Begriff"]])+'</div></div>'
  +  '<div class="vq-row">'
  +    '<div class="vq-f"><span class="vq-lab">Fragen pro Runde</span>'+seg("count",[["5","5"],["10","10"],["15","15"]])+'</div>'
  +    '<div class="vq-f"><span class="vq-lab">Zeitlimit pro Frage</span>'+seg("timer",[["0","Aus"],["20","20 Sekunden"]])+'</div>'
  +  '</div><p class="vq-info" id="vqInfo"></p></div></div>'
  +'<div class="vq-card"><h3 class="vq-h3" style="margin-top:0">Dein Fortschritt</h3><div id="vqProgBox"></div>'
  +  '<details class="vq-more"><summary>Fortschritt pro Lernfeld und Thema <span id="vqLfSum"></span></summary><p class="vq-psub" style="margin:0 0 10px">Tippe ein Lernfeld oder Thema an, um direkt eine Runde damit zu starten.</p><div id="vqGrid"></div></details>'
  +  '<details class="vq-more"><summary>Fortschritt sichern, auf ein anderes Gerät übertragen oder löschen</summary><div data-gwp="vq"></div></details>'
  +  '<div id="vqFlags"></div></div>';
  el.arena=root.querySelector("#vqArena"); el.stage=root.querySelector("#vqStage"); FX.c=root.querySelector(".vq-fx");
  el.lf=root.querySelector("#vqLf"); el.topic=root.querySelector("#vqTopic"); el.lfFs=root.querySelector("#vqLfFs"); el.topicFs=root.querySelector("#vqTopicFs"); el.info=root.querySelector("#vqInfo"); el.fsNote=root.querySelector("#vqFsNote");
  el.grid=root.querySelector("#vqGrid"); el.progBox=root.querySelector("#vqProgBox"); el.flags=root.querySelector("#vqFlags"); el.lfSum=root.querySelector("#vqLfSum");
  syncSel();
  el.lf.addEventListener("change",function(){ pickSel(el.lf,el.topic,false); liveChange(); });
  el.topic.addEventListener("change",function(){ pickSel(el.lf,el.topic,true); liveChange(); });
  el.lfFs.addEventListener("change",function(){ pickSel(el.lfFs,el.topicFs,false); liveChange(); });
  el.topicFs.addEventListener("change",function(){ pickSel(el.lfFs,el.topicFs,true); liveChange(); });
  root.querySelectorAll(".vq-seg").forEach(function(sg){ sg.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; var k=sg.getAttribute("data-seg"), v=b.getAttribute("data-v"); S[k]=k==="mode"?v:parseInt(v,10); settingsChanged(); }); });
  el.grid.addEventListener("click",function(e){ var b=e.target.closest("[data-c]"); if(!b) return; S.cat=b.getAttribute("data-c"); settingsChanged(); if(!b.hasAttribute("data-open")) startRound(); else return; el.arena.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); });
  el.arena.addEventListener("click",onArenaClick);
  el.flags.addEventListener("click",function(e){ var b=e.target.closest("[data-act]"); if(!b) return; var a=b.getAttribute("data-act");
    if(a==="copyflags"){ var t=P.fl.join("\n"); try{ navigator.clipboard.writeText(t).then(function(){ b.textContent="Kopiert"; },function(){ b.textContent="Kopieren nicht möglich"; }); }catch(x){ b.textContent="Kopieren nicht möglich"; } }
    if(a==="clearflags"){ P.fl=[]; saveProg(); paintFlags(); } });
  document.addEventListener("keydown",onKey);
  /* Vokabeltrainer-Bereiche (VT-TABS in index.html): beim Wechsel weg vom Quiz alles anhalten */
  document.addEventListener("vt:tab",function(e){ if(e.detail==="quiz") return; if(isFull) setFull(false); stopTimer(); if(SF.on) sofaOff(); else if(R&&!R.done){ R=null; paintStart(); } });
  document.addEventListener("fullscreenchange",function(){ if(isFull&&!document.fullscreenElement) setFull(false); });
  window.addEventListener("hashchange",function(){ if(location.hash.slice(1).split("?")[0]!==ROUTE){ if(isFull) setFull(false); stopTimer(); if(SF.on) sofaOff(); } });
  paintSettings(); paintStart(); paintProgress();
}
/* Würfel (wuerfel.js): zufällige Auswahl, bevorzugt mit offenen Fragen. In einer laufenden Runde werden die restlichen Fragen getauscht, sonst startet sofort eine Runde. */
function RB(m){ return window.GWRoll?window.GWRoll.btn({cls:m?"":"vq-btn",mini:!!m,label:"Zufallsthema",title:"Würfeln: zufälliges Thema, in dem noch Fragen offen sind"}):""; }
function roll(b){
  var G=window.GWRoll; if(!G) return;
  var v=G.pick("vq",cats.map(function(c){ return "c:"+c; }).concat(topics.map(function(t){ return "t:"+t.t; })),S.cat,function(v){ return openOf(items.filter(function(it){ return inSel(it,v); })).length>0; }); if(v==null) return;
  S.cat=v; G.spin(b);
  if(R&&!R.done&&!(SF.on)){ liveChange(); return; }
  settingsChanged(); if(!(SF.on)) startRound();
}
function settingsChanged(){
  save(SET_KEY,S); paintSettings(); paintProgress();
  if(SF.on){ sofaStart(); return; }
  if(R&&!R.done){ stopTimer(); R=null; }
  paintStart();
}
function liveChange(){
  save(SET_KEY,S); paintSettings(); paintProgress();
  if(SF.on){ sofaStart(); return; }
  var note="";
  if(R&&!R.done){
    var busy=R.state==="fb"||R.hints>0, from=R.i+(busy?1:0), rest=R.tasks.length-from;
    if(rest>0) R.tasks=R.tasks.slice(0,from).concat(makeTasks(rest));
    if(!busy) paintTask(); else note=rest>0?"Gilt ab der nächsten Frage.":"Gilt ab der nächsten Runde.";
  } else paintStart();
  el.fsNote.textContent=note; if(note) setTimeout(function(){ if(el.fsNote.textContent===note) el.fsNote.textContent=""; },4000);
}
function paintSettings(){
  syncSel();
  root.querySelectorAll(".vq-seg").forEach(function(sg){ var k=sg.getAttribute("data-seg"); sg.querySelectorAll("button").forEach(function(b){ b.setAttribute("aria-pressed",String(S[k])===b.getAttribute("data-v")?"true":"false"); }); });
  el.info.innerHTML="<b>"+selN(S.cat)+" Begriffe</b> in dieser Auswahl"+(S.cat==="all"?"":" ("+esc(catLabel(S.cat))+")")+". Begriffe, die du noch nicht kannst, kommen häufiger dran.";
  el.info.innerHTML+='<span class="gw-dn">'+doneNote()+'</span>';
}
/* Spielwelt über der Frage: gamescenes.js */
function SC(e,d){ if(window.GWScene) window.GWScene.on("vq",e,d); }
/* Heute fällige Einträge (merke.js): Hinweis auf der Startseite und eigene Runde */
function dueItems(){ var by={}; items.forEach(function(it){ if(!by[it.id]) by[it.id]=it; }); return by; }
function dueBox(){ if(!window.GWDue) return ""; var by=dueItems(); return window.GWDue.box("vq",function(k){ return !!by[k]; },"vq-btn vq-go"); }
function startDue(){ var by=dueItems(), l=window.GWDue.list("vq",function(k){ return !!by[k]; }).slice(0,window.GWDue.ROUND).map(function(k){ var it=by[k]; return makeQ(it); }).filter(Boolean); if(l.length) startRound(l); }
function paintStart(){
  SC("idle",el.stage);
  var n=selN(S.cat), cnt=Math.min(S.count,n);
  el.stage.innerHTML=dueBox()+'<div class="vq-start"><h2>Vokabel<span>quiz</span></h2>'
  +'<p>Teste deinen <b>Lernfeld-Wortschatz</b> mit den Begriffen aus allen Lernfeldern: Englisch → Deutsch, Deutsch → Englisch oder Erklärung → Begriff. Vier Antworten, eine ist richtig. Sammle Punkte, baue eine Serie auf und steige im Level auf. Nach jeder Antwort siehst du <b>Übersetzung und Erklärung</b>. Keine Lust zu klicken? Im <b>Sofa-Modus</b> laufen die Begriffe von selbst.</p>'
  +'<div class="vq-demo" aria-hidden="true"><div class="vq-qt"><span class="vq-term">subnet mask</span></div><div class="vq-opts">'
  +['Netzwerkkabel','Subnetzmaske','Zugriffsrecht','Datensicherung'].map(function(t,i){ return '<span class="vq-opt"><kbd>'+LETTERS[i]+'</kbd>'+t+'</span>'; }).join("")+'</div></div>'
  +'<p style="margin-bottom:14px">Gewählt: <b>'+esc(catLabel(S.cat))+'</b> · '+n+' Begriffe im Pool · '+cnt+' pro Runde'+(S.timer?' · '+S.timer+' Sekunden pro Frage':'')+'<br><button type="button" class="vq-link" data-act="menu">Thema ändern ↓</button></p>'
  +'<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center"><button type="button" class="vq-btn vq-go" data-act="start">Runde starten</button>'+RB()+'<button type="button" class="vq-btn" data-act="sofa" title="Die Begriffe laufen von selbst: 12 Sekunden Frage, 12 Sekunden Auflösung. Für je 5 Minuten gibt es 10 Punkte">🛋 Sofa-Modus</button><button type="button" class="vq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="vq-btn" data-act="sound" aria-pressed="'+(S.sound?"true":"false")+'">Ton: '+(S.sound?"an":"aus")+'</button></div></div>';
}
function startRound(tasks,free){
  sofaStop();
  FREE=!!free&&!tasks;
  var t=tasks||makeTasks(S.count);
  if(!t.length&&!tasks&&!FREE&&DN()&&makeTasks(1,null,true).length){ paintSolved(); return; }
  if(window.GWInfo&&t[0]&&t[0].item) window.GWInfo.warm(t[0].item.cat);
  if(!t.length){ el.stage.innerHTML='<div class="vq-start"><p>Für diese Auswahl gibt es noch keine Fragen. Wähle bitte ein anderes Lernfeld oder Thema.</p></div>'; return; }
  R={free:FREE,tasks:t,i:0,score:0,streak:0,best:0,ok:0,miss:[],hints:0,fifty:false,state:"ask",done:false,t0:0,picked:null};
  SC("start",t.length); paintTask();
}
function statHtml(){
  var lv=level(P.xp+R.score);
  return '<div class="vq-stats"><div class="vq-stat" id="vqS1"><b>'+nf(R.score)+'</b><span>Punkte</span></div><div class="vq-stat'+(R.streak>=3?" vq-hot":"")+'" id="vqS2"><b>'+R.streak+(R.streak>=3?" 🔥":"")+'</b><span>Serie</span></div><div class="vq-stat"><b>'+R.ok+' / '+R.i+'</b><span>Richtig</span></div><div class="vq-stat"><b style="font-size:clamp(14px,2.6vw,19px);line-height:1.5">'+esc(lv.name)+'</b><span>Level</span></div></div>';
}
function paintTask(){
  SC("ask");
  var q=R.tasks[R.i], it=q.item; R.state="ask"; R.hints=0; R.fifty=false; R.picked=null; R.t0=Date.now(); el.arena.classList.remove("vq-tight");
  var h='<div class="vq-top"><span class="vq-badge">Frage '+(R.i+1)+' / '+R.tasks.length+'</span><span class="vq-badge vq-lf">'+esc(it.topic)+'</span>'
  +'<div class="vq-bar"><i style="width:'+(R.i/R.tasks.length*100)+'%"></i></div>'
  +'<div class="vq-tools"><button type="button" class="vq-btn" data-act="sound" aria-pressed="'+(S.sound?"true":"false")+'">Ton: '+(S.sound?"an":"aus")+'</button><button type="button" class="vq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="vq-btn" data-act="quit">Runde beenden</button></div></div>'
  +statHtml()
  +'<p class="vq-task">'+q.task+'</p>'
  +(S.timer?'<div class="vq-tbar" aria-hidden="true"><i id="vqTb"></i></div>':'')
  +'<div class="vq-q" id="vqQ"><p class="vq-qt" id="vqQt">'+q.q+'</p><div class="vq-opts" id="vqOpts">'
  +q.opts.map(function(o,i){ return '<button type="button" class="vq-opt" data-act="opt" data-i="'+i+'"><kbd>'+LETTERS[i]+'</kbd><span>'+esc(o.label)+'</span></button>'; }).join("")
  +'</div><div class="vq-acts" id="vqHints"><button type="button" class="vq-btn" data-act="hintFifty">Tipp: 50:50 (−30 %)</button></div></div>'
  +'<div id="vqFbWrap"></div><p class="vq-keys">Tastatur: <kbd>1</kbd> bis <kbd>4</kbd> oder <kbd>A</kbd> bis <kbd>D</kbd> wählt eine Antwort, <kbd>H</kbd> 50:50, <kbd>Enter</kbd> weiter.</p>';
  el.stage.innerHTML=h;
  if(S.timer) startTimer();
}
function startTimer(rest){
  stopTimer(); var total=S.timer*1000, t0=Date.now()-(rest?Math.max(0,total-rest):0), bar=el.stage.querySelector("#vqTb");
  LEFT=rest||total; tmr=setInterval(function(){ var left=LEFT=Math.max(0,total-(Date.now()-t0)); if(bar) bar.style.width=(left/total*100)+"%"; if(left<=0){ stopTimer(); resolve(-1); } },100);
}
/* Duck.ai-Link angeklickt: Zeit anhalten (GWPause in sofa.js); die Pause zählt nicht für den Tempo-Bonus */
var LEFT=0, HOLD=0;
function stopTimer(){ if(tmr){ clearInterval(tmr); tmr=0; } if(HOLD){ if(R) R.t0+=Date.now()-HOLD; HOLD=0; window.GWPause.clear(el.stage); } }
if(window.GWPause) window.GWPause.on(function(){
  if(SF.on){ if(!SF.paused){ sofaPause(); window.GWPause.note(el.stage,function(){ if(SF.paused) sofaPause(); }); } return; }
  if(!tmr||!R||R.state!=="ask") return;
  stopTimer(); HOLD=Date.now(); window.GWPause.note(el.stage,function(){ if(HOLD&&R&&R.state==="ask") startTimer(LEFT||1); });
});
function hintFifty(){
  if(!R||R.state!=="ask"||R.fifty) return; R.fifty=true; R.hints++;
  var q=R.tasks[R.i], wrong=[]; q.opts.forEach(function(o,i){ if(!o.ok) wrong.push(i); });
  shuffle(wrong).slice(0,2).forEach(function(i){ var b=el.stage.querySelector('.vq-opt[data-i="'+i+'"]'); if(b){ b.classList.add("vq-gone"); b.disabled=true; } });
  var b=el.stage.querySelector('[data-act="hintFifty"]'); if(b) b.disabled=true;
}
function linkHtml(topic){
  var l=links[topic]; if(!l||!l.length) return "";
  return '<div class="vq-lk">'+l.map(function(x){ return '<a href="'+esc(x[1])+'" target="_blank" rel="noopener">'+esc(x[0])+' ↗</a>'; }).join("")+'</div>';
}
function resolve(i){
  if(!R||R.state!=="ask") return; stopTimer();
  var q=R.tasks[R.i], it=q.item, ok=i>=0&&q.opts[i]&&q.opts[i].ok, timeout=i<0, secs=(Date.now()-R.t0)/1000;
  R.state="fb"; R.picked=i;
  if(window.GWWort) GWWort.note(R,"",it.en);
  var pts=0, mult=1+0.1*Math.min(R.streak,10), speed=0;
  if(ok){
    var f=1-(R.fifty?.3:0);
    if(!R.hints) speed=Math.max(0,Math.round(40*(1-secs/15)));
    pts=Math.round((100*f+speed)*mult); if(!fresh(q)) pts=0; R.score+=pts; R.ok++; R.streak++; if(R.streak>R.best) R.best=R.streak;
  } else { R.streak=0; R.miss.push(it); }
  count(it,!!ok);
  var box=el.stage.querySelector("#vqQ"); box.classList.add(ok?"vq-good":"vq-miss"); box.classList.add(ok?"vq-win":"vq-shake");
  box.querySelectorAll(".vq-opt").forEach(function(b,k){ b.disabled=true; var o=q.opts[k]; if(o.ok) b.classList.add("vq-ok"); else if(k===i) b.classList.add("vq-bad"); else b.classList.add("vq-dim"); });
  var hb=box.querySelector("#vqHints"); if(hb) hb.remove();
  var last=R.i+1>=R.tasks.length, ans=q.opts.filter(function(o){ return o.ok; })[0];
  var fb='<div class="vq-fb'+(ok?"":" vq-bad")+'"><h3>'+(ok?(R.streak>=5?"Starke Serie!":"Richtig!"):timeout?"Zeit abgelaufen":"Nicht ganz")+(ok&&!pts?' <small>'+(R.free?'Wiederholung ohne Punkte':'schon gelöst · keine neuen Punkte')+'</small>':ok?' <small>+'+pts+' Punkte'+(mult>1?' · ×'+mult.toFixed(1):'')+(speed?' · Tempo-Bonus '+speed:'')+'</small>':'')+'</h3>'
  +(window.GWInfo?'':infoHtml(it,true))
  +'<p class="vq-next"><button type="button" class="vq-btn vq-go" data-act="next" id="vqNext">'+(last?"Ergebnis ansehen":"Nächste Frage")+'</button> <button type="button" class="vq-link" data-act="flag">Diese Frage ist unklar oder falsch</button></p></div>'
  +(window.GWInfo?'<div id="vqInfo"></div>':'');
  el.stage.querySelector("#vqFbWrap").innerHTML=fb;
  if(window.GWInfo) window.GWInfo.show(el.stage.querySelector("#vqInfo"),{t:it.en,d:it.de,lf:it.cat,c:String(it.topic).slice(String(it.cat).length+3)},function(){ if(isFull&&el.arena.scrollHeight>el.arena.clientHeight+1) el.arena.classList.add("vq-tight"); });
  refreshStats(ok); SC("ans",!!ok);
  if(ok){ burst(R.streak>=5?60:28,box); beep("ok"); floatPts(pts,mult); } else beep("bad");
  var nb=el.stage.querySelector("#vqNext"); try{ if(nb) nb.focus({preventScroll:true}); }catch(e){}
}
function floatPts(pts,mult){
  if(!pts||reduced()) return; var q=el.stage.querySelector("#vqQ"); if(!q) return; var f=document.createElement("div"); f.className="vq-float"; f.innerHTML="+"+pts+(mult>1?"<small>×"+mult.toFixed(1)+"</small>":""); q.style.position="relative"; q.appendChild(f); setTimeout(function(){ if(f.parentNode) f.parentNode.removeChild(f); },1200);
}
function refreshStats(solved){
  var s=el.stage.querySelector(".vq-stats"); if(!s) return; var tmp=document.createElement("div"); tmp.innerHTML=statHtml(); s.innerHTML=tmp.firstChild.innerHTML;
  R.i++; var a=el.stage.querySelector(".vq-stat:nth-child(3) b"); if(a) a.textContent=R.ok+" / "+R.i; R.i--;
  if(solved){ var b=el.stage.querySelector("#vqS1"); if(b){ b.classList.add("vq-bump"); } }
}
function count(it,ok){
  var c=P.c[it.topic]||(P.c[it.topic]={ok:0,n:0}); c.n++; if(ok) c.ok++;
  var r=P.i[it.id]||(P.i[it.id]=[0,0]); var bad=r[1]>r[0]; r[1]++; if(ok) r[0]++; saveProg(); if(window.GWDue) window.GWDue.hit("vq",it.id,ok,bad);
}
function next(){
  if(!R||R.state!=="fb") return;
  R.i++; if(R.i>=R.tasks.length) finish(); else paintTask();
}
function finish(){
  SC("fin");
  stopTimer(); R.done=true; R.state="done";
  var n=R.tasks.length, acc=R.ok/n, before=level(P.xp), isBest=R.score>P.best&&R.score>0;
  P.xp+=R.score; P.rounds++; if(isBest) P.best=R.score; saveProg();
  var after=level(P.xp), up=after.i>before.i;
  var head=acc===1?"Perfect round!":acc>=.8?"Great work!":acc>=.5?"Good progress!":"Keep going!";
  var msg=acc===1?"Alles richtig. Probiere jetzt ein anderes Thema oder die Mischung aus allen Bereichen.":acc>=.8?"Fast alles richtig. Schau dir unten die Fragen an, die noch nicht gepasst haben.":acc>=.5?"Die Hälfte sitzt schon. Wiederhole die Fehler gleich noch einmal, dann bleibt das Wissen im Kopf.":"Dieses Thema braucht noch etwas Übung. Schau dir die Begriffe unten in der Begriffsliste an und versuche es noch einmal.";
  var h='<div class="vq-res"><h2>'+esc(head)+' <span>'+nf(R.score)+' Punkte</span></h2><p class="vq-msg">'+esc(msg)+(isBest?" <b>Neuer persönlicher Rekord!</b>":"")+(up?" <b>Level-Aufstieg: "+esc(after.name)+"!</b>":"")+'</p>'
  +'<div class="vq-big"><div class="vq-stat"><b>'+R.ok+' / '+n+'</b><span>Richtig</span></div><div class="vq-stat"><b>'+Math.round(acc*100)+' %</b><span>Genauigkeit</span></div><div class="vq-stat"><b>'+R.best+'</b><span>Längste Serie</span></div><div class="vq-stat"><b>'+nf(P.best)+'</b><span>Rekord</span></div></div>'
  +'<div class="vq-xp">'+xpHtml()+'</div>';
  if(R.miss.length){
    h+='<h3 class="vq-h3">Noch einmal ansehen</h3><ul class="vq-again">'+R.miss.map(function(it){ return '<li><b>'+esc(it.en)+' = '+esc(it.de)+'</b>'+esc(it.topic)+'</li>'; }).join("")+'</ul>';
  }
  h+='<div class="vq-acts">'+(R.miss.length?'<button type="button" class="vq-btn vq-go" data-act="retry">Fehler wiederholen</button>':'')+'<button type="button" class="vq-btn'+(R.miss.length?"":" vq-go")+'" data-act="start">Neue Runde</button>'+RB()+'<button type="button" class="vq-btn" data-act="menu">Thema wechseln</button></div></div>';
  el.stage.innerHTML=h;
  if(acc>=.8){ burst(120); beep("fan"); }
  paintProgress();
  var b=el.stage.querySelector(".vq-go"); try{ if(b) b.focus({preventScroll:true}); }catch(e){}
}
function xpHtml(){
  var lv=level(P.xp), pct=lv.next?Math.min(100,(P.xp-lv.from)/(lv.next-lv.from)*100):100;
  return '<p class="vq-psub">Level <b>'+esc(lv.name)+'</b> · <b>'+nf(P.xp)+'</b> Punkte insgesamt'+(lv.next?' · noch '+nf(lv.next-P.xp)+' bis <b>'+esc(LEVELS[lv.i+1][1])+'</b>':' · höchstes Level erreicht')+'</p><div class="vq-pbar"><i style="width:'+pct+'%"></i></div>';
}
function stars(rec){
  if(!rec||!rec.n) return 0; var a=rec.ok/rec.n;
  return rec.n>=8&&a>=.9?3:rec.n>=5&&a>=.8?2:rec.n>=3&&a>=.6?1:0;
}
function catRec(c){ var r={ok:0,n:0}; topics.forEach(function(t){ if(t.c===c&&P.c[t.t]){ r.ok+=P.c[t.t].ok; r.n+=P.c[t.t].n; } }); return r; }
function paintProgress(){
  if(el.info&&DN()){ var dn=el.info.querySelector(".gw-dn"); if(dn) dn.innerHTML=doneNote(); }
  el.progBox.innerHTML=xpHtml()+'<p class="vq-psub">Gespielte Runden: <b>'+P.rounds+'</b> · Rekord: <b>'+nf(P.best)+'</b> Punkte.</p>';
  function card(val,label,r,total){
    var s=stars(r), pct=r&&r.n?Math.round(r.ok/r.n*100):0;
    return '<button type="button" class="vq-tcard" data-c="'+esc(val)+'" aria-pressed="'+(S.cat===val?"true":"false")+'"><span class="vq-st" aria-label="'+s+' von 3 Sternen">'+"★".repeat(s)+"<u>"+"★".repeat(3-s)+"</u></span>"+esc(label)+'<small>'+(r&&r.n?r.ok+' von '+r.n+' richtig ('+pct+' %)':total+' Begriffe · noch nicht geübt')+'</small><span class="vq-mb"><i style="width:'+pct+'%"></i></span></button>';
  }
  var lf=curLf();
  var h='<div class="vq-grid"><button type="button" class="vq-tcard" data-c="all" aria-pressed="'+(S.cat==="all"?"true":"false")+'"><b>Alle Lernfelder gemischt</b><small>'+items.length+' Begriffe</small></button>'
  +cats.map(function(c){ return card("c:"+c,lfLabel(c),catRec(c),catN[c]); }).join("")+'</div>';
  if(lf) h+='<p class="vq-gh">Themen in '+esc(lf)+'</p><div class="vq-grid">'+topics.filter(function(t){ return t.c===lf; }).map(function(t){ return card("t:"+t.t,t.n,P.c[t.t],topN[t.t]); }).join("")+'</div>';
  else h+='<p class="vq-psub" style="margin-top:10px">Wähle ein Lernfeld, dann erscheinen hier seine Themen.</p>';
  el.grid.innerHTML=h;
  var done=cats.filter(function(c){ return catRec(c).n>0; }).length;
  el.lfSum.textContent="· "+done+" von "+cats.length+" Lernfeldern geübt";
  paintFlags();
}
function paintFlags(){
  if(!P.fl.length){ el.flags.innerHTML=""; return; }
  el.flags.innerHTML='<h3 class="vq-h3">Gemeldete Fragen</h3><p class="vq-flags">Du hast '+P.fl.length+' Frage'+(P.fl.length===1?"":"n")+' gemeldet: '+esc(P.fl.join(" | "))+'. <button type="button" class="vq-btn" data-act="copyflags" style="min-height:30px">Liste kopieren</button> <button type="button" class="vq-btn" data-act="clearflags" style="min-height:30px">Liste leeren</button></p>';
}
function saveProg(){ save(PROG_KEY,P); }

function onArenaClick(e){
  var f=e.target.closest("[data-full]"); if(f){ setFull(!isFull); return; }
  var b=e.target.closest("[data-act]"); if(!b) return; var a=b.getAttribute("data-act");
  if(a==="free") startRound(null,true); else if(a==="start") startRound(); else if(a==="roll") roll(b); else if(a==="due") startDue();
  else if(a==="retry"){ var m=R&&R.miss.slice(); if(m&&m.length) startRound(shuffle(m.map(function(x){ return makeQ(x); }).filter(Boolean))); }
  else if(a==="opt") resolve(parseInt(b.getAttribute("data-i"),10));
  else if(a==="hintFifty") hintFifty();
  else if(a==="next") next();
  else if(a==="quit"){ stopTimer(); if(R&&R.i>0&&!R.done){ R.tasks=R.tasks.slice(0,R.state==="fb"?R.i+1:R.i); if(R.state!=="fb"&&R.i===0){ R=null; paintStart(); return; } finish(); } else { R=null; paintStart(); } }
  else if(a==="sound"){ S.sound=!S.sound; save(SET_KEY,S); root.querySelectorAll('[data-act="sound"]').forEach(function(x){ x.setAttribute("aria-pressed",S.sound?"true":"false"); x.textContent="Ton: "+(S.sound?"an":"aus"); }); if(S.sound) beep("ok"); }
  else if(a==="menu"){ if(isFull) setFull(false); var c=root.querySelector("#vqSetCard"); c.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); try{ el.lf.focus({preventScroll:true}); }catch(x){} }
  else if(a==="sofa") sofaStart();
  else if(a==="sofaoff") sofaOff();
  else if(a==="sofapause") sofaPause();
  else if(a==="fullon") setFull(true);
  else if(a==="fulloff") setFull(false);
  else if(a==="flag"){ var q=R&&R.tasks[R.i]; if(q){ var v=q.item.en+" = "+q.item.de+" ("+q.item.topic+")"; if(P.fl.indexOf(v)<0){ P.fl.push(v); saveProg(); paintFlags(); } b.textContent="Gemerkt, danke!"; b.disabled=true; } }
}
function onKey(e){
  if(location.hash.slice(1).split("?")[0]!==ROUTE||!root) return;
  if(SF.on&&e.key==="Escape"&&!isFull){ sofaOff(); return; }
  if(e.key==="Escape"&&isFull){ setFull(false); return; }
  var t=e.target, tag=t&&t.tagName; if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT"||e.ctrlKey||e.metaKey||e.altKey) return;
  if(SF.on&&e.key===" "&&tag!=="BUTTON"){ e.preventDefault(); sofaPause(); return; }
  if(!R||R.done) return;
  var k=e.key.toLowerCase();
  if(R.state==="ask"){
    var idx="1234".indexOf(k); if(idx<0) idx="abcd".indexOf(k);
    if(idx>=0){ var o=el.stage.querySelector('.vq-opt[data-i="'+idx+'"]'); if(o&&!o.disabled){ e.preventDefault(); resolve(idx); } }
    else if(k==="h"){ e.preventDefault(); hintFifty(); }
  } else if(R.state==="fb"){
    if((k==="enter"||k==="arrowright")&&tag!=="BUTTON"){ e.preventDefault(); next(); }
  }
}

/* ---------- Sofa-Modus: Fragen laufen alle 24 Sekunden von selbst (12 s Frage, 12 s Auflösung), ohne Punkte, bis zum Beenden. Jede Frage der Auswahl kommt einmal, danach folgt das nächste Thema. ---------- */
var SF={on:false,paused:false,tasks:[],i:0,phase:"q",t:0,left:0,iv:0};
var SF_Q=12, SF_A=12;
function sofaStop(){ if(SF.iv){ clearInterval(SF.iv); SF.iv=0; } SF.on=false; SF.paused=false; }
function sofaStart(){
  stopTimer(); R=null; sofaStop(); SF.on=true; SF.paused=false; SF.tasks=[]; SF.i=-1; SF.fresh=true; sofaAdvance();
  SF.iv=setInterval(sofaTick,250);
  try{ el.arena.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); }catch(e){}
}
function sofaAdvance(){
  SF.i++;
  if(SF.i>=SF.tasks.length){
    /* Set zu Ende: jede Frage kam einmal dran, jetzt weiter zum nächsten Thema bzw. Bereich in der Liste (nach dem letzten wieder zum ersten) */
    if(!SF.fresh&&S.cat!=="all"){
      var pre=S.cat.slice(0,2), list=pre==="c:"?cats.slice():topics.map(function(t){ return t.t; }).filter(function(t){ return topN[t]>0; });
      var ix=list.indexOf(S.cat.slice(2)); if(list.length){ S.cat=pre+list[(ix+1)%list.length]; save(SET_KEY,S); paintSettings(); paintProgress(); }
    }
    SF.fresh=false; SF.tasks=makeTasks(Math.max(1,selN(S.cat)),null,true); SF.i=0;
  }
  SF.phase="q"; SF.t=Date.now(); SF.left=SF_Q*1000; sofaPaint();
}
function sofaTick(){
  if(!SF.on||SF.paused) return;
  if(window.GWSofaBeat) window.GWSofaBeat();   /* Punkte für die Zeit: rangliste.js */
  var tot=(SF.phase==="q"?SF_Q:SF_A)*1000, left=Math.max(0,tot-(Date.now()-SF.t));
  var b=el.stage.querySelector("#vqSfBar"), c=el.stage.querySelector("#vqSfSec");
  if(b) b.style.width=(left/tot*100)+"%"; if(c) c.textContent=Math.ceil(left/1000);
  if(left<=0){ if(SF.phase==="q"){ SF.phase="a"; SF.t=Date.now(); sofaPaint(); } else sofaAdvance(); }
}
function sofaPaint(){
  var q=SF.tasks[SF.i]; if(!q) return; var it=q.item, rev=SF.phase==="a";
  var h='<div class="vq-top"><span class="vq-badge">🛋 Sofa-Modus</span><span class="vq-badge vq-lf">'+esc(it.topic)+'</span>'
  +'<div class="vq-bar" aria-hidden="true"><i id="vqSfBar" style="width:100%"></i></div><span class="vq-prog" id="vqSfSecWrap"><span id="vqSfSec">'+(rev?SF_A:SF_Q)+'</span> s</span>'
  +'<div class="vq-tools"><button type="button" class="vq-btn" data-act="sofapause" aria-pressed="'+(SF.paused?"true":"false")+'">'+(SF.paused?"Weiter":"Pause")+'</button><button type="button" class="vq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isLabelFull()?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="vq-btn vq-go" data-act="sofaoff" style="min-height:36px;font-size:13.5px;padding:0 14px">Sofa-Modus beenden</button></div></div>'
  +'<p class="vq-task">'+(rev?"Die <b>richtige Antwort</b> ist markiert.":q.task+" Denk kurz nach: In <b>"+SF_Q+" Sekunden</b> kommt die Auflösung.")+'</p>'
  +'<div class="vq-q vq-sofa-q'+(rev?" vq-rev vq-good":"")+'" id="vqQ"><p class="vq-qt">'+q.q+'</p><div class="vq-opts">'
  +q.opts.map(function(o,i){ return '<div class="vq-opt'+(rev&&o.ok?" vq-ok":"")+'"><kbd>'+LETTERS[i]+'</kbd><span>'+esc(o.label)+'</span></div>'; }).join("")+'</div></div>';
  if(rev){ var ans=q.opts.filter(function(o){ return o.ok; })[0];
    h+=window.GWInfo?'<div id="vqInfo"></div>':'<div class="vq-sofa-ex">'+infoHtml(it,false)+'</div>'; }
  h+='<p class="vq-keys">Du musst nichts anklicken. Zum Beenden: <b>Sofa-Modus beenden</b> oder <kbd>Esc</kbd>, zum Anhalten <kbd>Leertaste</kbd>.</p>';
  el.stage.innerHTML=h;
  if(!rev) el.arena.classList.remove("vq-tight");
  else if(window.GWInfo) window.GWInfo.show(el.stage.querySelector("#vqInfo"),{t:it.en,d:it.de,lf:it.cat,c:String(it.topic).slice(String(it.cat).length+3)},function(){ if(isFull&&el.arena.scrollHeight>el.arena.clientHeight+1) el.arena.classList.add("vq-tight"); });
}
function isLabelFull(){ return isFull; }
function sofaPause(){ if(!SF.on) return; if(window.GWPause) window.GWPause.clear(el.stage); if(SF.paused){ SF.paused=false; SF.t=Date.now()-(((SF.phase==="q"?SF_Q:SF_A)*1000)-SF.left); } else { SF.paused=true; var tot=(SF.phase==="q"?SF_Q:SF_A)*1000; SF.left=Math.max(0,tot-(Date.now()-SF.t)); } var bt=el.stage.querySelector('[data-act="sofapause"]'); if(bt){ bt.textContent=SF.paused?"Weiter":"Pause"; bt.setAttribute("aria-pressed",SF.paused?"true":"false"); } }
function sofaOff(){ sofaStop(); paintStart(); }
function getJson(u){ return fetch(u,{cache:"no-cache"}).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); }); }
function init(){
  root=document.getElementById(ROOT_ID);
  if(!root||built||loading) return;
  loading=true;
  root.innerHTML='<div class="vq-card" style="margin-top:0"><p class="vq-info">Das Vokabelquiz wird geladen …</p></div>';
  Promise.all([getJson("lexicon.json"),getJson("lexinfo.json").catch(function(){ return {}; })]).then(function(res){
    var d=res[0]; INFO=(res[1]&&res[1].d)||{};
    topics=[]; items=[]; cats=[]; catN={}; topN={}; byEn={}; byDe={}; byTopic={}; byCat={}; LFNAME={};
    (d.lfs||[]).forEach(function(l,li){
      LFNAME[l.id]=l.name||""; cats.push(l.id); catN[l.id]=0; byCat[l.id]=[];
      (l.cats||[]).forEach(function(c,ci){
        var tn=l.id+" · "+c.c; topics.push({t:tn,c:l.id,n:c.c}); topN[tn]=0; byTopic[tn]=[];
        (c.t||[]).forEach(function(x,ti){
          var en=String(x[0]||"").replace(/\s+/g," ").trim(), de=String(x[1]||"").replace(/\s+/g," ").trim(), ek=K(en), dk=K(de);
          if(!en||!de||en.length>60||de.length>60) return;
          (byEn[ek]=byEn[ek]||{})[dk]=1; (byDe[dk]=byDe[dk]||{})[ek]=1;
          if(ek===dk||dk.indexOf(ek)>-1||ek.indexOf(dk)>-1||ek.replace(/[^a-z0-9äöüß]/g,"")===dk.replace(/[^a-z0-9äöüß]/g,"")) return;      /* Router = Router und Ähnliches: keine sinnvolle Frage */
          var it={id:li+":"+ci+":"+ti,topic:tn,cat:l.id,en:en,de:de,ek:ek,dk:dk};
          items.push(it); byTopic[tn].push(it); byCat[l.id].push(it); topN[tn]++; catN[l.id]++;
        });
      });
    });
    var s=load(SET_KEY); if(s&&typeof s==="object"){ ["cat","mode","count","timer","sound"].forEach(function(k){ if(s[k]!=null) S[k]=s[k]; }); }
    if(S.cat!=="all"&&!(typeof S.cat==="string"&&((S.cat.slice(0,2)==="c:"&&catN[S.cat.slice(2)])||(S.cat.slice(0,2)==="t:"&&topN[S.cat.slice(2)]!=null)))) S.cat="all";
    if(["mix","ende","deen","def"].indexOf(S.mode)<0) S.mode="mix";
    if([5,10,15].indexOf(S.count)<0) S.count=10;
    if([0,20].indexOf(S.timer)<0) S.timer=0;
    S.sound=!!S.sound;
    var p=load(PROG_KEY);
    if(p&&typeof p==="object"&&p.v===1){
      P.xp=+p.xp||0; P.best=+p.best||0; P.rounds=+p.rounds||0;
      if(p.c&&typeof p.c==="object") Object.keys(p.c).forEach(function(k){ if(topN[k]!=null&&p.c[k]) P.c[k]={ok:+p.c[k].ok||0,n:+p.c[k].n||0}; });
      if(p.i&&typeof p.i==="object") Object.keys(p.i).forEach(function(k){ var a=p.i[k]; if(Array.isArray(a)) P.i[k]=[+a[0]||0,+a[1]||0]; });
      if(Array.isArray(p.fl)) P.fl=p.fl.filter(function(v){ return typeof v==="string"; }).slice(0,200);
    }
    askLf(); built=true; loading=false; build(); if(window.GWDue&&window.GWDue.asked(ROUTE)) startDue();
  }).catch(function(){ loading=false; root.innerHTML='<p class="empty">Das Vokabelquiz konnte nicht geladen werden. Bitte Seite neu laden.</p>'; });
}
/* Link von „Mikrolernen“ und vom Einstufungstest: #lexicon?lf=LF4 */
function askLf(){ var m=/^#lexicon\?lf=([\w-]+)$/.exec(location.hash); if(!m) return false; try{ history.replaceState(null,"","#lexicon"); }catch(e){} S.cat=catN[m[1]]?"c:"+m[1]:"all"; return true; }
function checkRoute(){ if(location.hash.slice(1).split("?")[0]===ROUTE){ if(built){ if(askLf()) settingsChanged(); if(window.GWDue&&window.GWDue.asked(ROUTE)) startDue(); } else init(); } }
window.addEventListener("hashchange",checkRoute);
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",checkRoute); else checkRoute();

})();
