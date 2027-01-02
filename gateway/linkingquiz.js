(function(){
"use strict";
/* Linking Words Gap Game: Lückensatz-Spiel mit Multiple Choice auf der Seite #linking (Wurzel #xLQuiz, Klassen "lq-").
   Daten: linking.json (allgemeine Sätze je Funktionsgruppe) und linking-lf.json (je Lernfeld 18 Sätze: [Wort, englischer Satz, deutscher Satz]).
   Neue Einträge erscheinen automatisch. Erweiterungspunkte: TYPE (Satzbau-Typ) und CONF (Wörter, die nie zusammen angeboten werden). */
/* ---------- Kern: Lückensätze und Ablenker für Verbindungswörter ---------- */
/* Typen: C = Konjunktion + Satz (because), P = Präposition + Nomen (because of), A = Satzadverb (therefore, ...), M = Adverb im Satz (also, too),
   N = Infinitiv-Anschluss (in order to), W = Paar (not only … but also). Wörter derselben Funktionsgruppe UND desselben Typs gelten als Synonyme
   und werden nie zusammen angeboten. Fehlt ein Wort in TYPE, gilt es als Satzadverb (A). */
var TYPE={
 "because":"C","since":"C","as":"C","although":"C","even though":"C","while":"C","whereas":"C","before":"C","after":"C","once":"C","if":"C","unless":"C","as long as":"C","in case":"C","provided that":"C","so that":"C",
 "because of":"P","due to":"P","thanks to":"P","despite":"P","in spite of":"P","besides":"P","as well as":"P","such as":"P",
 "so":"M","but":"M","and":"M","yet":"M","also":"M","too":"M",
 "in order to":"N","not only … but also":"W"
};
/* Wörter aus verschiedenen Funktionsgruppen, die im selben Satz oft beide passen: nie zusammen anbieten. */
var CONF=[["because","since","as","once","if","after","as long as","provided that","in case","unless","while","before","meanwhile","so that","in order to","so"],
 ["but","although","even though","while","whereas","yet","however","nevertheless","despite","in spite of","on the other hand"],
 ["therefore","as a result","consequently","that is why","so","thanks to","due to","because of"],
 ["and","also","too","as well as","in addition","moreover","furthermore","besides","not only … but also"],
 ["for example","for instance","such as","in other words"],
 /* ergänzt am 2.1.2027 */
 ["finally","in the end","in conclusion","to sum up","overall","in other words","in my opinion"],
 ["first","then","next","after that","finally","meanwhile","in addition","moreover","furthermore","therefore","as a result","consequently","that is why"],
 ["and","but","yet","so"],["and","while","whereas"],
 ["although","even though","after","once","as","since","before"]];
var PAIRS=[["either","or"],["neither","nor"],["whether","or"],["both","but"]];
function typeOf(w){ return TYPE[w.toLowerCase()]||"A"; }
function rx(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); }
function wre(s){ return new RegExp("\\b"+rx(s)+"\\b","i"); }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)),t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function cap(s,up){ return up?s.charAt(0).toUpperCase()+s.slice(1):s; }

/* Sucht das Verbindungswort im Beispielsatz: {pre,a,mid,b,post,upper} oder null. */
function analyse(x){
  var w=x[0].trim(), ex=x[2];
  if(w.indexOf("+")>-1) return null;
  if(w.indexOf("…")>-1){
    var p=w.split("…").map(function(s){ return s.trim(); }), m=wre(p[0]).exec(ex); if(!m) return null;
    var end=m.index+m[0].length, tail=ex.slice(end), m2=wre(p[1]).exec(tail); if(!m2) return null;
    return {pre:ex.slice(0,m.index),a:m[0],mid:tail.slice(0,m2.index),b:m2[0],post:tail.slice(m2.index+m2[0].length),upper:/[A-Z]/.test(m[0].charAt(0))};
  }
  var m3=wre(w).exec(ex); if(!m3) return null;
  return {pre:ex.slice(0,m3.index),a:m3[0],mid:"",b:"",post:ex.slice(m3.index+m3[0].length),upper:/[A-Z]/.test(m3[0].charAt(0))};
}
function makeQ(item,pool){
  var x=item.x, an=item.an, disc=!!an.b, w=x[0].toLowerCase(), t=typeOf(w), g=item.g;
  var ansLab=disc?(an.a+" … "+an.b):an.a, out=[], seen={}; seen[ansLab.toLowerCase()]=1;
  function add(a,b,xx){ var l=disc?(cap(a,an.upper)+" … "+b):cap(a,an.upper); if(seen[l.toLowerCase()]) return false; seen[l.toLowerCase()]=1; out.push({x:xx,a:cap(a,an.upper),b:b,label:l}); return true; }
  if(disc){
    shuffle(PAIRS).slice(0,3).forEach(function(p){ add(p[0],p[1],[p[0]+" … "+p[1],"(passt hier nicht)","","",""]); });
  } else {
    var cand=pool.filter(function(o){
      var y=o.x[0].toLowerCase(), u=typeOf(y); if(y===w||o.an.b) return false;
      if(o.g===g&&!((t==="C"&&u==="P")||(t==="P"&&u==="C"))) return false;   /* gleiche Funktion = Synonym (außer because / because of) */
      if(y.indexOf(w+" ")===0||w.indexOf(y+" ")===0) return false;
      for(var k=0;k<CONF.length;k++) if(CONF[k].indexOf(w)>-1&&CONF[k].indexOf(y)>-1) return false;
      return true;
    });
    function take(list,n){ shuffle(list).forEach(function(o){ if(n<=0||out.length>=3) return; if(add(o.x[0],"",o.x)) n--; }); }
    var sameType=cand.filter(function(o){ return typeOf(o.x[0])===t&&o.g!==g; });
    var trap=cand.filter(function(o){ var u=typeOf(o.x[0]); return o.g===g&&((t==="C"&&u==="P")||(t==="P"&&u==="C")); });
    take(sameType,1); take(trap,1); take(sameType,3-out.length); take(cand,3-out.length);
  }
  if(out.length<3) return null;
  return {item:item,disc:disc,opts:shuffle(out.concat([{x:x,a:an.a,b:an.b,label:ansLab,ok:true}]))};
}
function buildItems(data,lf){
  var items=[], bw={};
  data.forEach(function(c){ c.i.forEach(function(x){ bw[x[0]]=[x,c.c]; var an=analyse(x); if(an) items.push({x:x,an:an,g:c.c,lv:x[3].charAt(0),lf:"ALLG"}); }); });
  if(lf&&lf.s) Object.keys(lf.s).forEach(function(id){ lf.s[id].forEach(function(t){
    var b=bw[t[0]]; if(!b) return; var x=[t[0],b[0][1],t[1],b[0][3],t[2]], an=analyse(x); if(an) items.push({x:x,an:an,g:b[1],lv:x[3].charAt(0),lf:id});
  }); });
  return items;
}
if(typeof module!=="undefined") module.exports={analyse:analyse,makeQ:makeQ,buildItems:buildItems};

/* ---------- Spiel-Oberfläche ---------- */
var ROOT_ID="xLQuiz", ROUTE="linking", SET_KEY="lqSet1", PROG_KEY="lqProg1";
var LEVELS=[[0,"Starter"],[600,"Linker"],[1800,"Connector"],[3600,"Text Builder"],[6000,"Argument Pro"],[9000,"Flow Architect"],[13000,"Linking Master"]];
var S={lf:"all",cat:"all",lvl:"all",count:10,help:"de",timer:0,sound:false};
var P={v:1,xp:0,best:0,rounds:0,c:{},i:{},fl:[]};
var items=[], cats=[], catN={}, lfs=[], lfN={}, LFNAME={ALLG:"Allgemein · IT-Alltag (Grundsätze)"}, root=null, built=false, loading=false, R=null, isFull=false, AC=null, tmr=0;
var el={}, FX={c:null,ctx:null,p:[],raf:0}, FXC=["#00B2CA","#3DDC97","#FFD166","#E8F0F5","#7AE7F5"];
var LETTERS=["A","B","C","D"];

function esc(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function reduced(){ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
function load(k){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch(e){ return null; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function nf(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
function level(xp){ var i=0; for(var k=0;k<LEVELS.length;k++) if(xp>=LEVELS[k][0]) i=k; var nx=LEVELS[i+1]; return {i:i,name:LEVELS[i][1],from:LEVELS[i][0],next:nx?nx[0]:null}; }
function lfName(id){ var n=LFNAME[id]||id; return id==="ALLG"?n:id+" · "+String(n).replace(/^(FIAE|FISI):\s*/,"$1 · "); }
function catLabel(c){ return c==="all"?"Alle Lernfelder gemischt":lfName(c); }

var CSS=""
+"#xLQuiz{--lq-bad:#FF7A7A;--lq-gold:#FFD166;margin-top:22px}"
+"#xLQuiz .lq-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;margin-top:16px}"
+"#xLQuiz .lq-set{display:grid;gap:14px;min-width:0}"
+"#xLQuiz .lq-row{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:flex-end;min-width:0}"
+"#xLQuiz .lq-f{display:flex;flex-direction:column;gap:6px;min-width:0;max-width:100%}"
+"#xLQuiz .lq-lab{font:600 12px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}"
+"#xLQuiz select.lq-sel{font:400 15px var(--body);min-height:44px;width:420px;max-width:100%;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text)}"
+"#xLQuiz select.lq-sel.lq-main{border:2px solid var(--accent);font-weight:600}"
+"#xLQuiz .lq-seg{display:inline-flex;flex-wrap:wrap;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:3px;gap:2px}"
+"#xLQuiz .lq-seg button{font:500 13.5px var(--body);min-height:36px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}"
+"#xLQuiz .lq-seg button:hover{color:var(--text)}"
+"#xLQuiz .lq-seg button[aria-pressed=true]{background:var(--surface2);color:var(--text);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xLQuiz .lq-btn{font:500 13.5px var(--body);min-height:36px;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:var(--surface2);color:var(--text);cursor:pointer}"
+"#xLQuiz .lq-btn:hover{border-color:var(--accent)}"
+"#xLQuiz .lq-btn[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}"
+"#xLQuiz .lq-btn.lq-go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600;min-height:46px;padding:0 22px;font-size:15.5px}"
+"#xLQuiz .lq-btn.lq-go:hover{filter:brightness(1.08)}"
+"#xLQuiz .lq-btn:disabled{opacity:.45;cursor:default}"
+"#xLQuiz .lq-info{margin:0;font-size:13.5px;color:var(--muted)}#xLQuiz .lq-info b{color:var(--text);font-weight:600}"
+"#xLQuiz h3.lq-h3{font:600 14px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:22px 0 8px}"
+"#xLQuiz .lq-arena{position:relative;scroll-margin-top:84px}"
+"#xLQuiz .lq-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}"
+"#xLQuiz .lq-stage{position:relative;padding:18px 16px 16px;background:var(--surface);border:1px solid var(--line);border-radius:14px;min-height:260px}"
+"#xLQuiz .lq-start{text-align:center;padding:22px 10px}"
+"#xLQuiz .lq-start h2{font:700 clamp(24px,4.6vw,38px)/1.1 var(--display);margin:0 0 8px;letter-spacing:.01em}"
+"#xLQuiz .lq-start h2 span{color:var(--accent);text-shadow:0 0 22px rgba(0,178,202,.45)}"
+"#xLQuiz .lq-start p{margin:0 auto 16px;max-width:64ch;color:var(--muted);font-size:15px}"
+"#xLQuiz .lq-start p b{color:var(--text)}"
+"#xLQuiz .lq-demo{max-width:640px;margin:0 auto 18px;text-align:left;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line)}"
+"#xLQuiz .lq-demo .lq-sent{font-size:clamp(16px,2.4vw,20px)}"
+"#xLQuiz .lq-demo .lq-opts{margin-top:10px;grid-template-columns:repeat(2,minmax(0,1fr))}"
+"#xLQuiz .lq-top{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}"
+"#xLQuiz .lq-badge{font:600 12.5px var(--mono);padding:5px 10px;border-radius:999px;border:1px solid var(--accent);color:var(--accent);white-space:nowrap}"
+"#xLQuiz .lq-badge.lq-lf{border-color:var(--line);color:var(--muted);white-space:normal}"
+"#xLQuiz .lq-prog{font:500 13px var(--mono);color:var(--muted);white-space:nowrap}"
+"#xLQuiz .lq-bar{flex:1 1 120px;height:6px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;min-width:80px}"
+"#xLQuiz .lq-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .3s}"
+"#xLQuiz .lq-tools{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}"
+"#xLQuiz .lq-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px}"
+"#xLQuiz .lq-stat{padding:9px 8px;border-radius:12px;background:var(--bg);border:1px solid var(--line);text-align:center;min-width:0}"
+"#xLQuiz .lq-stat b{display:block;font:500 clamp(20px,4.2vw,28px)/1.1 var(--mono);color:var(--accent);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
+"#xLQuiz .lq-stat span{display:block;margin-top:4px;font-size:12.5px;color:var(--muted)}"
+"#xLQuiz .lq-stat.lq-hot{border-color:var(--lq-gold)}#xLQuiz .lq-stat.lq-hot b{color:var(--lq-gold)}"
+"#xLQuiz .lq-stat.lq-bump b{animation:lqBump .35s ease-out}"
+"#xLQuiz .lq-task{margin:16px 0 8px;font-size:15px;color:var(--muted)}#xLQuiz .lq-task b{color:var(--text)}"
+"#xLQuiz .lq-tbar{height:5px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;margin:0 0 10px}#xLQuiz .lq-tbar i{display:block;height:100%;width:100%;background:var(--lq-gold)}"
+"#xLQuiz .lq-q{padding:16px 16px 14px;border-radius:12px;background:var(--bg);border:2px solid var(--accent);box-shadow:0 0 26px rgba(0,178,202,.14)}"
+"#xLQuiz .lq-q.lq-good{border-color:var(--ok);box-shadow:0 0 26px rgba(61,220,151,.2)}#xLQuiz .lq-q.lq-miss{border-color:var(--lq-bad);box-shadow:none}#xLQuiz .lq-q.lq-win{animation:lqWin .6s ease-out}#xLQuiz .lq-q.lq-shake{animation:lqShake .25s}"
+"#xLQuiz .lq-sent{font:500 clamp(18px,2.8vw,24px)/1.65 var(--mono);color:var(--text);overflow-wrap:anywhere}"
+"#xLQuiz .lq-gap{display:inline-block;min-width:4.2em;padding:0 .3em;margin:0 .1em;border-bottom:3px dashed var(--accent);color:transparent;text-align:center;vertical-align:baseline;user-select:none}"
+"#xLQuiz .lq-gap.lq-g2{min-width:2.4em}"
+"#xLQuiz .lq-gap.lq-fill{color:var(--ok);border-bottom:3px solid var(--ok);font-weight:500;user-select:text}"
+"#xLQuiz .lq-gap.lq-fillbad{color:var(--lq-bad);border-bottom-color:var(--lq-bad);text-decoration:line-through}"
+"#xLQuiz .lq-de{margin:10px 0 0;font-size:15px;color:var(--muted)}#xLQuiz .lq-de b{color:var(--text);font-weight:500}"
+"#xLQuiz .lq-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}"
+"#xLQuiz .lq-opt{display:flex;align-items:center;gap:12px;min-height:54px;padding:8px 14px;text-align:left;border-radius:12px;border:1px solid var(--line);border-bottom-width:3px;background:var(--surface2);color:var(--text);cursor:pointer;font:500 clamp(16px,2.3vw,19px)/1.3 var(--mono);min-width:0;overflow-wrap:anywhere}"
+"#xLQuiz .lq-opt kbd{flex:0 0 28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:var(--bg);border:1px solid var(--line);font:600 13px var(--mono);color:var(--accent)}"
+"#xLQuiz button.lq-opt:hover:not([disabled]){border-color:var(--accent);background:#1b2c3b}"
+"#xLQuiz .lq-opt.lq-ok{border-color:var(--ok);background:rgba(61,220,151,.12)}#xLQuiz .lq-opt.lq-ok kbd{background:var(--ok);color:#052014;border-color:var(--ok)}"
+"#xLQuiz .lq-opt.lq-bad{border-color:var(--lq-bad);background:rgba(255,122,122,.12)}#xLQuiz .lq-opt.lq-bad kbd{background:var(--lq-bad);color:#2a0808;border-color:var(--lq-bad)}"
+"#xLQuiz .lq-opt.lq-dim{opacity:.4}#xLQuiz .lq-opt.lq-gone{display:none}"
+"#xLQuiz .lq-opt[disabled]{cursor:default}"
+"#xLQuiz .lq-acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}"
+"#xLQuiz .lq-link{background:none;border:0;padding:6px 4px;margin-top:4px;color:var(--accent);font:500 14px var(--body);text-decoration:underline;text-underline-offset:3px;cursor:pointer}"
+"#xLQuiz .lq-fb{margin-top:14px;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line);border-left:4px solid var(--ok)}"
+"#xLQuiz .lq-fb.lq-bad{border-left-color:var(--lq-bad)}"
+"#xLQuiz .lq-fb h3{margin:0 0 6px;font:700 clamp(18px,3vw,22px) var(--display);color:var(--ok)}#xLQuiz .lq-fb.lq-bad h3{color:var(--lq-bad)}"
+"#xLQuiz .lq-fb h3 small{font:600 .62em var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-left:10px}"
+"#xLQuiz .lq-fb p{margin:6px 0 0;font-size:15px}"
+"#xLQuiz .lq-fb .lq-k{display:inline-block;min-width:150px;font:600 12px var(--display);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}"
+"#xLQuiz .lq-m{font-family:var(--mono);overflow-wrap:anywhere}#xLQuiz .lq-fb .lq-x{color:var(--lq-bad);text-decoration:underline wavy;text-underline-offset:3px}#xLQuiz .lq-fb .lq-y{color:var(--ok);font-weight:600}"
+"#xLQuiz .lq-next{margin:12px 0 0;font-size:13px;color:var(--muted)}#xLQuiz .lq-next kbd,#xLQuiz .lq-keys kbd{font:500 12px var(--mono);padding:2px 6px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--text)}"
+"#xLQuiz .lq-keys{margin:12px 0 0;font-size:12.5px;color:var(--muted)}"
+"#xLQuiz .lq-float{position:absolute;right:16px;top:-8px;z-index:3;pointer-events:none;white-space:nowrap;font:700 clamp(20px,3.6vw,30px) var(--display);color:var(--lq-gold);text-shadow:0 0 18px rgba(255,209,102,.55);animation:lqFloat 1.1s ease-out forwards}"
+"#xLQuiz .lq-float small{font:600 .55em var(--display);letter-spacing:.12em;color:var(--ok);margin-left:.6em}"
+"#xLQuiz .lq-res h2{font:700 clamp(22px,4vw,32px)/1.15 var(--display);margin:0 0 6px}#xLQuiz .lq-res h2 span{color:var(--accent)}"
+"#xLQuiz .lq-msg{margin:0 0 14px;font-size:16px;max-width:70ch}"
+"#xLQuiz .lq-big{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}"
+"#xLQuiz .lq-xp{margin-top:16px}#xLQuiz .lq-pbar{height:10px;margin:8px 0;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden}"
+"#xLQuiz .lq-pbar i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .5s}"
+"#xLQuiz .lq-psub{margin:0;font-size:13.5px;color:var(--muted)}#xLQuiz .lq-psub b{color:var(--text);font-weight:600}"
+"#xLQuiz .lq-again{margin:0;padding:0;list-style:none;display:grid;gap:8px}"
+"#xLQuiz .lq-again li{padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);font-size:13.5px;color:var(--muted);min-width:0;overflow-wrap:anywhere}"
+"#xLQuiz .lq-again li b{display:block;font:500 15.5px var(--mono);color:var(--text)}"
+"#xLQuiz .lq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}"
+"#xLQuiz .lq-tcard{display:block;width:100%;text-align:left;padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);color:var(--text);cursor:pointer;font:500 14px var(--body);min-width:0}"
+"#xLQuiz .lq-tcard:hover{border-color:var(--accent)}#xLQuiz .lq-tcard[aria-pressed=true]{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xLQuiz .lq-tcard .lq-st{float:right;letter-spacing:2px;color:var(--lq-gold);font-size:13px}#xLQuiz .lq-tcard .lq-st u{text-decoration:none;color:var(--line)}"
+"#xLQuiz .lq-tcard small{display:block;margin-top:3px;font:500 12px var(--mono);color:var(--muted)}"
+"#xLQuiz .lq-tcard .lq-mb{display:block;height:4px;margin-top:7px;border-radius:4px;background:var(--line);overflow:hidden}#xLQuiz .lq-tcard .lq-mb i{display:block;height:100%;background:var(--ok)}"
+"#xLQuiz .lq-flags{margin:10px 0 0;font-size:13px;color:var(--muted)}"
+"#xLQuiz .lq-fshint{display:block;width:100%;margin:0 0 12px;padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:rgba(0,178,202,.10);color:var(--text);font:700 16.5px/1.35 var(--body);text-align:center;cursor:pointer}#xLQuiz .lq-fshint span{color:var(--accent);margin-right:6px}#xLQuiz .lq-fshint:hover{background:var(--accent);color:var(--accent-ink)}#xLQuiz .lq-fshint:hover span{color:inherit}"
+"#xLQuiz .lq-arena.lq-full .lq-fshint{display:none}"
+"#xLQuiz .lq-fsbar{display:none}#xLQuiz .lq-arena:not(.lq-full):not(:has(.lq-start)) .lq-fsbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;margin:14px 0 0;padding-top:12px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)}#xLQuiz .lq-arena.lq-full .lq-fsbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;width:100%;max-width:1120px;margin:14px auto 0;font-size:12.5px;color:var(--muted)}"
+"#xLQuiz .lq-fsbar label{font:600 11px var(--display);letter-spacing:.1em;text-transform:uppercase}"
+"#xLQuiz select.lq-mini{width:auto;max-width:min(420px,80vw);min-height:36px;font-size:13.5px;padding:0 8px;background:transparent;color:var(--muted);border-color:var(--line);opacity:.85}#xLQuiz select.lq-mini:hover,#xLQuiz select.lq-mini:focus{opacity:1;color:var(--text)}"
+"#xLQuiz .lq-fsexit{display:none}#xLQuiz .lq-arena.lq-full .lq-fsexit{display:inline-flex;align-items:center;gap:8px;position:fixed;top:12px;right:14px;z-index:8;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid var(--accent);background:var(--surface);color:var(--text);font:700 15px var(--body);cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)}"
+"#xLQuiz .lq-fsexit span{color:var(--accent);font-size:17px}#xLQuiz .lq-fsexit kbd{font:500 12px var(--mono);padding:2px 7px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--muted)}"
+"#xLQuiz .lq-arena.lq-full{position:fixed;inset:0;z-index:1000;margin:0;background:radial-gradient(1200px 600px at 50% 0%,#0f2230 0%,var(--bg) 70%);overflow:auto;padding:clamp(10px,3vh,30px) clamp(8px,2vw,28px);display:flex;flex-direction:column}"
+"#xLQuiz .lq-arena.lq-full .lq-fx{position:fixed}"
+"#xLQuiz .lq-arena.lq-full .lq-stage{width:100%;max-width:1120px;margin:auto auto 0;background:transparent;border-color:transparent}#xLQuiz .lq-arena.lq-full .lq-fsbar{margin-bottom:auto}"
+"#xLQuiz .lq-arena.lq-full .lq-sent{font-size:clamp(20px,3vw,30px)}#xLQuiz .lq-arena.lq-full .lq-opt{min-height:62px;font-size:clamp(18px,2.5vw,23px)}"
+"@keyframes lqWin{0%{box-shadow:0 0 0 0 rgba(61,220,151,0)}30%{box-shadow:0 0 0 3px rgba(61,220,151,.55),0 0 46px rgba(0,178,202,.45)}100%{box-shadow:0 0 26px rgba(61,220,151,.2)}}"
+"@keyframes lqShake{0%,100%{transform:translateX(0)}30%{transform:translateX(-5px)}70%{transform:translateX(5px)}}"
+"@keyframes lqFloat{0%{opacity:0;transform:translateY(14px) scale(.7)}18%{opacity:1;transform:translateY(0) scale(1.12)}100%{opacity:0;transform:translateY(-46px) scale(1)}}"
+"@keyframes lqBump{0%{transform:scale(1)}40%{transform:scale(1.28)}100%{transform:scale(1)}}"
+"@media (max-width:720px){#xLQuiz .lq-opts{grid-template-columns:1fr}#xLQuiz .lq-demo .lq-opts{grid-template-columns:1fr}#xLQuiz .lq-stats,#xLQuiz .lq-big{grid-template-columns:repeat(2,1fr)}#xLQuiz .lq-card,#xLQuiz .lq-stage{padding:12px}#xLQuiz .lq-fb p .lq-k{display:block;min-width:0}#xLQuiz .lq-tools{margin-left:0}#xLQuiz select.lq-sel{width:100%}#xLQuiz .lq-f{width:100%}#xLQuiz .lq-keys{display:none}}"
+"@media (prefers-reduced-motion:reduce){#xLQuiz .lq-q.lq-win,#xLQuiz .lq-q.lq-shake,#xLQuiz .lq-stat.lq-bump b{animation:none}#xLQuiz .lq-float{display:none}#xLQuiz .lq-bar i,#xLQuiz .lq-pbar i{transition:none}}";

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
  isFull=!!on; el.arena.classList.toggle("lq-full",isFull); document.documentElement.style.overflow=isFull?"hidden":"";
  try{
    if(isFull){ var rq=el.arena.requestFullscreen||el.arena.webkitRequestFullscreen; if(rq){ var pr=rq.call(el.arena); if(pr&&pr.catch) pr.catch(function(){}); } }
    else if(document.fullscreenElement||document.webkitFullscreenElement){ var ex=document.exitFullscreen||document.webkitExitFullscreen; if(ex) ex.call(document); }
  }catch(e){}
  root.querySelectorAll("[data-full]").forEach(function(b){ b.setAttribute("aria-pressed",isFull?"true":"false"); b.textContent=isFull?"Vollbild beenden":"Vollbild"; });
}

/* ---------- Aufgaben ---------- */
function lvOk(it){ if(S.lvl==="all") return true; var l=it.x[3]; if(S.lvl==="A") return l.charAt(0)==="A"; return l!=="B2"; }
function catItems(c){ return items.filter(function(it){ return (c==="all"||it.lf===c)&&(S.cat==="all"||it.g===S.cat)&&lvOk(it); }); }
/* ---------- Gelöste Fragen (geloest.js): jede Frage gibt nur einmal Punkte und kommt danach nicht wieder ---------- */
var FREE=false;
function DN(){ return window.GWDone; }
function qid(it){ var d=DN(); return d.id(it.x[2],it.x[0]); }
function isDone(it){ return !!DN()&&DN().has(qid(it)); }
/* Satz beginnt mit dem gesuchten Satzadverb und hat keinen Satz davor ("____, users could not log in."): Ohne Deutsch passt fast jedes Wort, darum steht die Übersetzung dort immer. */
function bare(q){ return !q.item.an.b&&!q.item.an.pre.trim()&&typeOf(q.item.x[0])==="A"; }
function showDe(q){ return S.help==="de"||bare(q); }
function taskId(q){ return qid(q.item); }
function openOf(pool){ return DN()?pool.filter(function(it){ return !isDone(it); }):pool; }
function selPool(){ return catItems(S.lf); }
function fresh(q){ var d=DN(); if(R.free) return false; return d?d.add(taskId(q)):true; }
function doneNote(){ var d=DN(); if(!d) return ""; var p=selPool(); return " <b>"+d.of(p.length-openOf(p).length,p.length,"Sätze")+".</b> "+d.T.rule; }
function paintSolved(){
  var T=DN().T; R=null; SC("idle",el.stage);
  el.stage.innerHTML='<div class="lq-start"><h2>Alles <span>gelöst!</span></h2><p>'+T.allText+'</p><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center"><button type="button" class="lq-btn lq-go" data-act="menu">Anderes Thema wählen ↓</button>'+RB()+'<button type="button" class="lq-btn" data-act="free">'+T.free+'</button></div></div>';
  var b=el.stage.querySelector(".lq-go"); try{ if(b) b.focus({preventScroll:true}); }catch(e){}
}
function makeTasks(n,from,all){
  var pool=from||catItems(S.lf);
  if(!from&&!all&&!FREE) pool=openOf(pool);
  var keyed=pool.map(function(it){ var r=P.i[it.x[0]]; var k=r?(r[0]-(r[1]-r[0])*0.8):0; return {it:it,k:k+Math.random()*2}; })
    .sort(function(a,b){ return a.k-b.k; }).slice(0,n);
  var out=[]; shuffle(keyed).forEach(function(o){ var q=makeQ(o.it,items); if(q) out.push(q); });
  return out;
}
function lfOpts(){
  function o(c){ return '<option value="'+esc(c)+'">'+esc(lfName(c))+' ('+lfN[c]+')</option>'; }
  return '<option value="all">'+esc(catLabel("all"))+' ('+items.length+')</option>'+lfs.map(o).join("");
}
function catOpts(){
  return '<option value="all">Alle Funktionen</option>'+cats.map(function(c){ return '<option value="'+esc(c)+'">'+esc(c)+'</option>'; }).join("");
}


function sentHtml(q,filled,bad){
  var a=q.item.an;
  function gap(t,cls){ return filled?'<span class="lq-gap '+cls+' lq-fill'+(bad?" lq-fillbad":"")+'">'+esc(t)+'</span>':'<span class="lq-gap '+cls+'">____</span>'; }
  var ans=q.opts.filter(function(o){ return o.ok; })[0];
  var s=esc(a.pre)+gap(ans.a,"lq-g1");
  if(q.disc) s+=esc(a.mid)+gap(ans.b,"lq-g2")+esc(a.post); else s+=esc(a.post);
  return '<div class="lq-sent">'+s+'</div>';
}

/* ---------- Oberfläche ---------- */
function build(){
  if(!document.getElementById("lqCss")){ var st=document.createElement("style"); st.id="lqCss"; st.textContent=CSS; document.head.appendChild(st); }
  var co=lfOpts(), fo=catOpts();
  function seg(key,opts){ return '<div class="lq-seg" data-seg="'+key+'">'+opts.map(function(o){ return '<button type="button" data-v="'+o[0]+'">'+o[1]+'</button>'; }).join("")+'</div>'; }
  root.innerHTML=''
  +'<div class="lq-arena" id="lqArena"><canvas class="lq-fx" aria-hidden="true"></canvas>'
  +'<button type="button" class="lq-fsexit" data-act="fulloff"><span aria-hidden="true">✕</span> Vollbild beenden <kbd>Esc</kbd></button>'
  +'<button type="button" class="lq-fshint" data-act="fullon"><span aria-hidden="true">⛶</span> Tipp: Wechsle in den Vollbildmodus. Dort hast du mehr Platz und kannst dich ganz auf die Sätze konzentrieren.</button>'
  +'<div class="lq-stage" id="lqStage" aria-live="polite"></div>'
  +'<div class="lq-fsbar"><label for="lqLfFs">Lernfeld</label><select class="lq-sel lq-mini" id="lqLfFs">'+co+'</select>'+RB(1)+'<span id="lqFsNote" aria-live="polite"></span></div></div>'
  +'<div class="lq-card" id="lqSetCard" style="scroll-margin-top:84px"><h3 class="lq-h3" style="margin-top:0">Lernfeld wählen</h3><div class="lq-set">'
  +  '<div class="lq-row"><div class="lq-f"><label class="lq-lab" for="lqLf">Aus welchem Lernfeld sollen die Sätze kommen?</label><select class="lq-sel lq-main" id="lqLf">'+co+'</select></div></div>'
  +  '<div class="lq-row">'
  +    '<div class="lq-f"><label class="lq-lab" for="lqCat">Funktion</label><select class="lq-sel" id="lqCat" style="width:230px">'+fo+'</select></div>'
  +    '<div class="lq-f"><span class="lq-lab">Niveau</span>'+seg("lvl",[["all","Alle (bis B2)"],["A","Nur A1–A2"],["B1","Bis B1"]])+'</div>'
  +    '<div class="lq-f"><span class="lq-lab">Fragen pro Runde</span>'+seg("count",[["5","5"],["10","10"],["15","15"]])+'</div>'
  +    '<div class="lq-f"><span class="lq-lab">Deutsche Übersetzung</span>'+seg("help",[["de","Immer anzeigen"],["none","Nur als Tipp (schwerer, +25 %)"]])+'</div>'
  +    '<div class="lq-f"><span class="lq-lab">Zeitlimit pro Frage</span>'+seg("timer",[["0","Aus"],["20","20 Sekunden"]])+'</div>'
  +  '</div><p class="lq-info" id="lqInfo"></p></div></div>'
  +'<div class="lq-card"><h3 class="lq-h3" style="margin-top:0">Dein Fortschritt</h3><div id="lqProgBox"></div><div data-gwp="lq"></div>'
  +  '<h3 class="lq-h3">Deine Lernfelder (antippen zum Üben)</h3><div class="lq-grid" id="lqGrid"></div><div id="lqFlags"></div></div>';
  el.arena=root.querySelector("#lqArena"); el.stage=root.querySelector("#lqStage"); FX.c=root.querySelector(".lq-fx");
  el.cat=root.querySelector("#lqCat"); el.lf=root.querySelector("#lqLf"); el.lfFs=root.querySelector("#lqLfFs"); el.info=root.querySelector("#lqInfo"); el.fsNote=root.querySelector("#lqFsNote");
  el.grid=root.querySelector("#lqGrid"); el.progBox=root.querySelector("#lqProgBox"); el.flags=root.querySelector("#lqFlags");
  el.cat.value=S.cat; el.lf.value=S.lf; el.lfFs.value=S.lf;
  el.cat.addEventListener("change",function(){ S.cat=el.cat.value; settingsChanged(); });
  el.lf.addEventListener("change",function(){ S.lf=el.lf.value; liveChange(); });
  el.lfFs.addEventListener("change",function(){ S.lf=el.lfFs.value; liveChange(); });
  root.querySelectorAll(".lq-seg").forEach(function(sg){ sg.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; var k=sg.getAttribute("data-seg"), v=b.getAttribute("data-v"); S[k]=(k==="count"||k==="timer")?parseInt(v,10):v; settingsChanged(); }); });
  el.grid.addEventListener("click",function(e){ var b=e.target.closest("[data-c]"); if(!b) return; S.lf=b.getAttribute("data-c"); el.lf.value=S.lf; settingsChanged(); startRound(); el.arena.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); });
  el.arena.addEventListener("click",onArenaClick);
  el.flags.addEventListener("click",function(e){ var b=e.target.closest("[data-act]"); if(!b) return; var a=b.getAttribute("data-act");
    if(a==="copyflags"){ var t=P.fl.join("\n"); try{ navigator.clipboard.writeText(t).then(function(){ b.textContent="Kopiert"; },function(){ b.textContent="Kopieren nicht möglich"; }); }catch(x){ b.textContent="Kopieren nicht möglich"; } }
    if(a==="clearflags"){ P.fl=[]; saveProg(); paintFlags(); } });
  document.addEventListener("keydown",onKey);
  document.addEventListener("fullscreenchange",function(){ if(isFull&&!document.fullscreenElement) setFull(false); });
  window.addEventListener("hashchange",function(){ if(location.hash.slice(1).split("?")[0]!==ROUTE){ if(isFull) setFull(false); stopTimer(); } });
  paintSettings(); paintStart(); paintProgress();
}
/* Würfel (wuerfel.js): zufällige Auswahl, bevorzugt mit offenen Fragen. In einer laufenden Runde werden die restlichen Fragen getauscht, sonst startet sofort eine Runde. */
function RB(m){ return window.GWRoll?window.GWRoll.btn({cls:m?"":"lq-btn",mini:!!m,label:"Zufälliges Lernfeld",title:"Würfeln: zufälliges Lernfeld, in dem noch Fragen offen sind"}):""; }
function roll(b){
  var G=window.GWRoll; if(!G) return;
  var v=G.pick("lq",G.vals(el.lf,function(v){ return v==="all"; }),S.lf,function(v){ return openOf(catItems(v)).length>0; }); if(v==null) return;
  S.lf=v; G.spin(b);
  if(R&&!R.done&&!(sofaOn())){ liveChange(); return; }
  el.lf.value=S.lf; settingsChanged(); if(!(sofaOn())) startRound();
}
function settingsChanged(){
  save(SET_KEY,S); paintSettings(); paintProgress();
  if(sofaOn()){ sofaGo(); return; }
  if(R&&!R.done){ stopTimer(); R=null; }
  paintStart();
}
/* Wechsel im Vollbild: Punkte bleiben, restliche Fragen der Runde werden für das neue Thema neu erzeugt. */
function liveChange(){
  el.lf.value=S.lf; save(SET_KEY,S); paintSettings(); paintProgress();
  if(sofaOn()){ sofaGo(); return; }
  var note="";
  if(R&&!R.done){
    var busy=R.state==="fb"||R.hints>0, from=R.i+(busy?1:0), rest=R.tasks.length-from;
    if(rest>0) R.tasks=R.tasks.slice(0,from).concat(makeTasks(rest));
    if(!busy) paintTask(); else note=rest>0?"Gilt ab der nächsten Frage.":"Gilt ab der nächsten Runde.";
  } else paintStart();
  el.fsNote.textContent=note; if(note) setTimeout(function(){ if(el.fsNote.textContent===note) el.fsNote.textContent=""; },4000);
}
function paintSettings(){
  el.cat.value=S.cat; el.lf.value=S.lf; el.lfFs.value=S.lf;
  root.querySelectorAll(".lq-seg").forEach(function(sg){ var k=sg.getAttribute("data-seg"); sg.querySelectorAll("button").forEach(function(b){ b.setAttribute("aria-pressed",String(S[k])===b.getAttribute("data-v")?"true":"false"); }); });
  var n=catItems(S.lf).length;
  el.info.innerHTML="<b>"+n+" Sätze</b> in dieser Auswahl"+(S.lf==="all"?"":" ("+esc(lfName(S.lf))+")")+(S.cat==="all"?"":", Funktion: "+esc(S.cat))+". Du siehst einen Satz mit Lücke und wählst aus vier Antworten das Verbindungswort, das grammatisch und inhaltlich passt. Aufgaben, die du noch nicht kannst, kommen häufiger dran.";
  el.info.innerHTML+='<span class="gw-dn">'+doneNote()+'</span>';
}
/* Spielwelt über der Frage: gamescenes.js */
function SC(e,d){ if(window.GWScene) window.GWScene.on("lq",e,d); }
/* Heute fällige Einträge (merke.js): Hinweis auf der Startseite und eigene Runde */
function dueItems(){ var by={}; items.forEach(function(it){ if(!by[it.x[0]]) by[it.x[0]]=it; }); return by; }
function dueBox(){ if(!window.GWDue) return ""; var by=dueItems(); return window.GWDue.box("lq",function(k){ return !!by[k]; },"lq-btn lq-go"); }
function startDue(){ var by=dueItems(), l=window.GWDue.list("lq",function(k){ return !!by[k]; }).slice(0,window.GWDue.ROUND).map(function(k){ var it=by[k]; return makeQ(it,items); }).filter(Boolean); if(l.length) startRound(l); }
function paintStart(){
  SC("idle",el.stage);
  var n=catItems(S.lf).length, cnt=Math.min(S.count,n);
  el.stage.innerHTML=dueBox()+'<div class="lq-start"><h2>Verbindungswörter-<span>Quiz</span></h2>'
  +'<p>Ein Satz, eine Lücke, vier Antworten: Wähle das <b>passende Verbindungswort</b>. Achte auf Satzbau und Bedeutung: <b>because</b> oder <b>because of</b>, <b>although</b> oder <b>despite</b>? Sammle Punkte, baue eine Serie auf und steige im Level auf. Bei Bedarf helfen dir die <b>deutsche Übersetzung</b> und der <b>50:50-Tipp</b>. Keine Lust zu klicken? Im <b>Sofa-Modus</b> laufen die Sätze von selbst.</p>'
  +'<div class="lq-demo" aria-hidden="true"><div class="lq-sent">The laptop is fast, <span class="lq-gap">____</span> the battery is weak.</div><div class="lq-opts">'
  +['but','so','because','also'].map(function(t,i){ return '<span class="lq-opt"><kbd>'+LETTERS[i]+'</kbd>'+t+'</span>'; }).join("")+'</div></div>'
  +'<p style="margin-bottom:14px">Gewählt: <b>'+esc(catLabel(S.lf))+'</b> · '+n+' Sätze · '+cnt+' Fragen'+(S.timer?' · '+S.timer+' Sekunden pro Frage':'')+'<br><button type="button" class="lq-link" data-act="menu">Lernfeld oder Niveau ändern ↓</button></p>'
  +'<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center"><button type="button" class="lq-btn lq-go" data-act="start">Runde starten</button>'+RB()+'<button type="button" class="lq-btn" data-act="sofa" title="'+((window.GWSofa&&window.GWSofa.tip)||"")+'">🛋 Sofa-Modus</button><button type="button" class="lq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="lq-btn" data-act="sound" aria-pressed="'+(S.sound?"true":"false")+'">Ton: '+(S.sound?"an":"aus")+'</button></div></div>';
}
function startRound(tasks,free){
  if(SOFA) SOFA.stop();
  FREE=!!free&&!tasks;
  var t=tasks||makeTasks(S.count);
  if(!t.length&&!tasks&&!FREE&&DN()&&makeTasks(1,null,true).length){ paintSolved(); return; }
  if(!t.length){ el.stage.innerHTML='<div class="lq-start"><p>Für diese Auswahl gibt es noch keine Fragen. Wähle bitte ein anderes Lernfeld, eine andere Funktion oder ein anderes Niveau.</p></div>'; return; }
  R={free:FREE,tasks:t,i:0,score:0,streak:0,best:0,ok:0,miss:[],hints:0,tr:false,fifty:false,state:"ask",done:false,t0:0,picked:null};
  SC("start",t.length); paintTask();
}
function statHtml(){
  var lv=level(P.xp+R.score);
  return '<div class="lq-stats"><div class="lq-stat" id="lqS1"><b>'+nf(R.score)+'</b><span>Punkte</span></div><div class="lq-stat'+(R.streak>=3?" lq-hot":"")+'" id="lqS2"><b>'+R.streak+(R.streak>=3?" 🔥":"")+'</b><span>Serie</span></div><div class="lq-stat"><b>'+R.ok+' / '+R.i+'</b><span>Richtig</span></div><div class="lq-stat"><b style="font-size:clamp(14px,2.6vw,19px);line-height:1.5">'+esc(lv.name)+'</b><span>Level</span></div></div>';
}
function deLine(q){
  var x=q.item.x; return '<p class="lq-de" id="lqDe">🇩🇪 <b>'+esc(x[4]||x[1])+'</b></p>';
}
function paintTask(){
  SC("ask");
  var q=R.tasks[R.i], x=q.item.x; R.state="ask"; R.hints=0; R.tr=false; R.fifty=false; R.picked=null; R.t0=Date.now();
  var h='<div class="lq-top"><span class="lq-badge">Satz '+(R.i+1)+' / '+R.tasks.length+'</span><span class="lq-badge lq-lf">'+esc(q.item.lf==='ALLG'?'Allgemein':q.item.lf)+' · '+esc(q.item.g)+' · '+esc(x[3])+'</span>'
  +'<div class="lq-bar"><i style="width:'+(R.i/R.tasks.length*100)+'%"></i></div>'
  +'<div class="lq-tools"><button type="button" class="lq-btn" data-act="sound" aria-pressed="'+(S.sound?"true":"false")+'">Ton: '+(S.sound?"an":"aus")+'</button><button type="button" class="lq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="lq-btn" data-act="quit">Runde beenden</button></div></div>'
  +statHtml()
  +'<p class="lq-task">Welches Verbindungswort passt in die Lücke'+(q.disc?' (die Lücken gehören zusammen)':'')+'?</p>'
  +(S.timer?'<div class="lq-tbar" aria-hidden="true"><i id="lqTb"></i></div>':'')
  +'<div class="lq-q" id="lqQ">'+sentHtml(q,false)+(showDe(q)?deLine(q):'<p class="lq-de" id="lqDe" hidden></p>')+'<div class="lq-opts" id="lqOpts">'
  +q.opts.map(function(o,i){ return '<button type="button" class="lq-opt" data-act="opt" data-i="'+i+'"><kbd>'+LETTERS[i]+'</kbd><span>'+esc(o.label)+'</span></button>'; }).join("")
  +'</div><div class="lq-acts" id="lqHints">'
  +(!showDe(q)?'<button type="button" class="lq-btn" data-act="hintTr">Tipp: Deutsche Übersetzung (−20 %)</button>':'')
  +'<button type="button" class="lq-btn" data-act="hintFifty">Tipp: 50:50 (−30 %)</button></div></div>'
  +'<div id="lqFbWrap"></div><p class="lq-keys">Tastatur: <kbd>1</kbd> bis <kbd>4</kbd> oder <kbd>A</kbd> bis <kbd>D</kbd> wählt eine Antwort, <kbd>H</kbd> 50:50, <kbd>Enter</kbd> weiter.</p>';
  el.stage.innerHTML=h;
  if(S.timer) startTimer();
}
function startTimer(rest){
  stopTimer(); var total=S.timer*1000, t0=Date.now()-(rest?Math.max(0,total-rest):0), bar=el.stage.querySelector("#lqTb");
  LEFT=rest||total; tmr=setInterval(function(){ var left=LEFT=Math.max(0,total-(Date.now()-t0)); if(bar) bar.style.width=(left/total*100)+"%"; if(left<=0){ stopTimer(); resolve(-1); } },100);
}
/* Duck.ai-Link angeklickt: Zeit anhalten (GWPause in sofa.js); die Pause zählt nicht für den Tempo-Bonus */
var LEFT=0, HOLD=0;
function stopTimer(){ if(tmr){ clearInterval(tmr); tmr=0; } if(HOLD){ if(R) R.t0+=Date.now()-HOLD; HOLD=0; window.GWPause.clear(el.stage); } }
if(window.GWPause) window.GWPause.on(function(){
  if(!tmr||!R||R.state!=="ask") return;
  stopTimer(); HOLD=Date.now(); window.GWPause.note(el.stage,function(){ if(HOLD&&R&&R.state==="ask") startTimer(LEFT||1); });
});
function hintTr(){ if(R.state!=="ask"||R.tr) return; R.tr=true; R.hints++; var d=el.stage.querySelector("#lqDe"), q=R.tasks[R.i]; d.hidden=false; d.innerHTML=deLine(q).replace(/^<p[^>]*>|<\/p>$/g,""); var b=el.stage.querySelector('[data-act="hintTr"]'); if(b) b.disabled=true; }
function hintFifty(){
  if(R.state!=="ask"||R.fifty) return; R.fifty=true; R.hints++;
  var q=R.tasks[R.i], wrong=[]; q.opts.forEach(function(o,i){ if(!o.ok) wrong.push(i); });
  shuffle(wrong).slice(0,2).forEach(function(i){ var b=el.stage.querySelector('.lq-opt[data-i="'+i+'"]'); if(b){ b.classList.add("lq-gone"); b.disabled=true; } });
  var b=el.stage.querySelector('[data-act="hintFifty"]'); if(b) b.disabled=true;
}
function resolve(i){
  if(!R||R.state!=="ask") return; stopTimer();
  var q=R.tasks[R.i], x=q.item.x, ok=i>=0&&q.opts[i]&&q.opts[i].ok, timeout=i<0, secs=(Date.now()-R.t0)/1000;
  R.state="fb"; R.picked=i;
  if(window.GWWort) GWWort.note(R,x[2],x[0]);
  var pts=0, mult=1+0.1*Math.min(R.streak,10), speed=0;
  if(ok){
    var base=!showDe(q)?125:100, f=1-(R.tr?.2:0)-(R.fifty?.3:0);
    if(!R.hints) speed=Math.max(0,Math.round(40*(1-secs/12)));
    pts=Math.round((base*f+speed)*mult); if(!fresh(q)) pts=0; R.score+=pts; R.ok++; R.streak++; if(R.streak>R.best) R.best=R.streak;
  } else { R.streak=0; R.miss.push(q.item); }
  count(q.item,!!ok);
  var box=el.stage.querySelector("#lqQ"); box.classList.add(ok?"lq-good":"lq-miss"); box.classList.add(ok?"lq-win":"lq-shake");
  box.querySelector(".lq-sent").outerHTML=sentHtml(q,true);
  var de=box.querySelector("#lqDe"); if(de){ de.hidden=false; de.innerHTML=deLine(q).replace(/^<p[^>]*>|<\/p>$/g,""); }
  box.querySelectorAll(".lq-opt").forEach(function(b,k){ b.disabled=true; var o=q.opts[k]; if(o.ok) b.classList.add("lq-ok"); else if(k===i) b.classList.add("lq-bad"); else b.classList.add("lq-dim"); });
  var hb=box.querySelector("#lqHints"); if(hb) hb.remove();
  var an=q.item.an, last=R.i+1>=R.tasks.length, ans=q.opts.filter(function(o){ return o.ok; })[0];
  var picked=(!ok&&i>=0)?q.opts[i]:null;
  var fb='<div class="lq-fb'+(ok?"":" lq-bad")+'"><h3>'+(ok?(R.streak>=5?"Starke Serie!":"Richtig!"):timeout?"Zeit abgelaufen":"Nicht ganz")+(ok&&!pts?' <small>'+(R.free?'Wiederholung ohne Punkte':'schon gelöst · keine neuen Punkte')+'</small>':ok?' <small>+'+pts+' Punkte'+(mult>1?' · ×'+mult.toFixed(1):'')+(speed?' · Tempo-Bonus '+speed:'')+'</small>':'')+'</h3>'
  +'<p><span class="lq-k">Verbindungswort</span><b class="lq-m lq-y">'+esc(x[0])+'</b> = '+esc(x[1])+'</p>'
  +'<p><span class="lq-k">In diesem Satz</span><span class="lq-m">'+esc(ans.label)+'</span></p>';
  if(picked) fb+='<p><span class="lq-k">Dein Tipp</span><span class="lq-m lq-x">'+esc(picked.label)+'</span> = '+esc(picked.x[1])+'</p>';
  fb+='<p class="lq-next"><button type="button" class="lq-btn lq-go" data-act="next" id="lqNext">'+(last?"Ergebnis ansehen":"Nächste Frage")+'</button> <button type="button" class="lq-link" data-act="flag">Diese Frage ist unklar oder falsch</button></p></div>';
  el.stage.querySelector("#lqFbWrap").innerHTML=fb;
  refreshStats(ok); SC("ans",!!ok);
  if(ok){ burst(R.streak>=5?60:28,box); beep("ok"); floatPts(pts,mult); } else beep("bad");
  var nb=el.stage.querySelector("#lqNext"); try{ if(nb) nb.focus({preventScroll:true}); }catch(e){}
}
function floatPts(pts,mult){
  if(!pts||reduced()) return; var q=el.stage.querySelector("#lqQ"); if(!q) return; var f=document.createElement("div"); f.className="lq-float"; f.innerHTML="+"+pts+(mult>1?"<small>×"+mult.toFixed(1)+"</small>":""); q.style.position="relative"; q.appendChild(f); setTimeout(function(){ if(f.parentNode) f.parentNode.removeChild(f); },1200);
}
function refreshStats(solved){
  var s=el.stage.querySelector(".lq-stats"); if(!s) return; var tmp=document.createElement("div"); tmp.innerHTML=statHtml(); s.innerHTML=tmp.firstChild.innerHTML;
  R.i++; var a=el.stage.querySelector(".lq-stat:nth-child(3) b"); if(a) a.textContent=R.ok+" / "+R.i; R.i--;
  if(solved){ var b=el.stage.querySelector("#lqS1"); if(b){ b.classList.add("lq-bump"); } }
}
function count(it,ok){ var x=it.x;
  var c=P.c[it.lf]||(P.c[it.lf]={ok:0,n:0}); c.n++; if(ok) c.ok++;
  var r=P.i[x[0]]||(P.i[x[0]]=[0,0]); var bad=r[1]>r[0]; r[1]++; if(ok) r[0]++; saveProg(); if(window.GWDue) window.GWDue.hit("lq",x[0],ok,bad);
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
  var msg=acc===1?"Alle Sätze richtig. Probiere jetzt ein anderes Lernfeld, ein höheres Niveau oder die Mischung aus allen Lernfeldern.":acc>=.8?"Fast alles richtig. Schau dir unten die Sätze an, die noch nicht gepasst haben.":acc>=.5?"Die Hälfte sitzt schon. Wiederhole die Fehler gleich noch einmal, dann sitzen die Wörter.":"Dieser Bereich braucht noch etwas Übung. Aktiviere die deutsche Übersetzung und versuche es noch einmal.";
  var h='<div class="lq-res"><h2>'+esc(head)+' <span>'+nf(R.score)+' Punkte</span></h2><p class="lq-msg">'+esc(msg)+(isBest?" <b>Neuer persönlicher Rekord!</b>":"")+(up?" <b>Level-Aufstieg: "+esc(after.name)+"!</b>":"")+'</p>'
  +'<div class="lq-big"><div class="lq-stat"><b>'+R.ok+' / '+n+'</b><span>Richtig</span></div><div class="lq-stat"><b>'+Math.round(acc*100)+' %</b><span>Genauigkeit</span></div><div class="lq-stat"><b>'+R.best+'</b><span>Längste Serie</span></div><div class="lq-stat"><b>'+nf(P.best)+'</b><span>Rekord</span></div></div>'
  +'<div class="lq-xp">'+xpHtml()+'</div>';
  if(R.miss.length){
    h+='<h3 class="lq-h3">Noch einmal ansehen</h3><ul class="lq-again">'+R.miss.map(function(it){ var a=it.an; return '<li><b>'+esc(it.x[0])+' = '+esc(it.x[1])+'</b>'+esc(a.pre+a.a+a.mid+a.b+a.post)+'</li>'; }).join("")+'</ul>';
  }
  h+='<div class="lq-acts">'+(R.miss.length?'<button type="button" class="lq-btn lq-go" data-act="retry">Fehler wiederholen</button>':'')+'<button type="button" class="lq-btn'+(R.miss.length?"":" lq-go")+'" data-act="start">Neue Runde</button>'+RB()+'<button type="button" class="lq-btn" data-act="menu">Lernfeld wechseln</button></div></div>';
  el.stage.innerHTML=h;
  if(acc>=.8){ burst(120); beep("fan"); }
  paintProgress();
  var b=el.stage.querySelector(".lq-go"); try{ if(b) b.focus({preventScroll:true}); }catch(e){}
}
function xpHtml(){
  var lv=level(P.xp), pct=lv.next?Math.min(100,(P.xp-lv.from)/(lv.next-lv.from)*100):100;
  return '<p class="lq-psub">Level <b>'+esc(lv.name)+'</b> · <b>'+nf(P.xp)+'</b> Punkte insgesamt'+(lv.next?' · noch '+nf(lv.next-P.xp)+' bis <b>'+esc(LEVELS[lv.i+1][1])+'</b>':' · höchstes Level erreicht')+'</p><div class="lq-pbar"><i style="width:'+pct+'%"></i></div>';
}
function stars(rec){
  if(!rec||!rec.n) return 0; var a=rec.ok/rec.n;
  return rec.n>=20&&a>=.9?3:rec.n>=10&&a>=.8?2:rec.n>=5&&a>=.6?1:0;
}
function paintProgress(){
  if(el.info&&DN()){ var dn=el.info.querySelector(".gw-dn"); if(dn) dn.innerHTML=doneNote(); }
  el.progBox.innerHTML=xpHtml()+'<p class="lq-psub">Gespielte Runden: <b>'+P.rounds+'</b> · Rekord: <b>'+nf(P.best)+'</b> Punkte.</p>';
  function card(c,label){
    var r=P.c[c], s=stars(r), pct=r&&r.n?Math.round(r.ok/r.n*100):0;
    return '<button type="button" class="lq-tcard" data-c="'+esc(c)+'" aria-pressed="'+(S.lf===c?"true":"false")+'"><span class="lq-st" aria-label="'+s+' von 3 Sternen">'+"★".repeat(s)+"<u>"+"★".repeat(3-s)+"</u></span>"+esc(label)+'<small>'+(r&&r.n?r.ok+' von '+r.n+' richtig ('+pct+' %)':lfN[c]+' Sätze · noch nicht geübt')+'</small><span class="lq-mb"><i style="width:'+pct+'%"></i></span></button>';
  }
  el.grid.innerHTML=lfs.map(function(c){ return card(c,lfName(c)); }).join("");
  paintFlags();
}
function paintFlags(){
  if(!P.fl.length){ el.flags.innerHTML=""; return; }
  el.flags.innerHTML='<h3 class="lq-h3">Gemeldete Fragen</h3><p class="lq-flags">Du hast '+P.fl.length+' Frage'+(P.fl.length===1?"":"n")+' gemeldet: '+esc(P.fl.join(", "))+'. <button type="button" class="lq-btn" data-act="copyflags" style="min-height:30px">Liste kopieren</button> <button type="button" class="lq-btn" data-act="clearflags" style="min-height:30px">Liste leeren</button></p>';
}
function saveProg(){ save(PROG_KEY,P); }

function onArenaClick(e){
  var f=e.target.closest("[data-full]"); if(f){ setFull(!isFull); return; }
  var b=e.target.closest("[data-act]"); if(!b) return; var a=b.getAttribute("data-act");
  if(a==="free") startRound(null,true); else if(a==="start") startRound(); else if(a==="roll") roll(b); else if(a==="due") startDue();
  else if(a==="sofa") sofaGo();
  else if(a==="retry"){ var m=R&&R.miss.slice(); if(m&&m.length){ var t=[]; m.forEach(function(it){ var q=makeQ(it,items); if(q) t.push(q); }); startRound(shuffle(t)); } }
  else if(a==="opt") resolve(parseInt(b.getAttribute("data-i"),10));
  else if(a==="hintTr") hintTr();
  else if(a==="hintFifty") hintFifty();
  else if(a==="next") next();
  else if(a==="quit"){ stopTimer(); if(R&&R.i>0&&!R.done){ R.tasks=R.tasks.slice(0,R.state==="fb"?R.i+1:R.i); if(R.state!=="fb"&&R.i===0){ R=null; paintStart(); return; } finish(); } else { R=null; paintStart(); } }
  else if(a==="sound"){ S.sound=!S.sound; save(SET_KEY,S); root.querySelectorAll('[data-act="sound"]').forEach(function(x){ x.setAttribute("aria-pressed",S.sound?"true":"false"); x.textContent="Ton: "+(S.sound?"an":"aus"); }); if(S.sound) beep("ok"); }
  else if(a==="menu"){ if(isFull) setFull(false); var c=root.querySelector("#lqSetCard"); c.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); try{ el.lf.focus({preventScroll:true}); }catch(x){} }
  else if(a==="fullon") setFull(true);
  else if(a==="fulloff") setFull(false);
  else if(a==="flag"){ var q=R&&R.tasks[R.i]; if(q){ var v=q.item.x[0]; if(P.fl.indexOf(v)<0){ P.fl.push(v); saveProg(); paintFlags(); } b.textContent="Gemerkt, danke!"; b.disabled=true; } }
}
function onKey(e){
  if(location.hash.slice(1).split("?")[0]!==ROUTE||!root) return;
  if(e.key==="Escape"&&isFull){ setFull(false); return; }
  var t=e.target, tag=t&&t.tagName; if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT"||e.ctrlKey||e.metaKey||e.altKey) return;
  if(!R||R.done) return;
  var k=e.key.toLowerCase();
  if(R.state==="ask"){
    var idx="1234".indexOf(k); if(idx<0) idx="abcd".indexOf(k);
    if(idx>=0){ var o=el.stage.querySelector('.lq-opt[data-i="'+idx+'"]'); if(o&&!o.disabled){ e.preventDefault(); resolve(idx); } }
    else if(k==="h"){ e.preventDefault(); hintFifty(); }
  } else if(R.state==="fb"){
    if((k==="enter"||k==="arrowright")&&tag!=="BUTTON"){ e.preventDefault(); next(); }
  }
}

/* ---------- Sofa-Modus (gemeinsame Logik in sofa.js): Sätze laufen von selbst, ohne Punkte ---------- */
var SOFA=null, SQ=[], SFRESH=true;
function sofaSent(q,filled){
  var a=q.item.an, ans=q.opts.filter(function(o){ return o.ok; })[0];
  function gap(t){ return filled?'<span class="gsf-gap gsf-fill">'+esc(t)+'</span>':'<span class="gsf-gap">____</span>'; }
  var s=esc(a.pre)+gap(ans.a); s+=q.disc?esc(a.mid)+gap(ans.b)+esc(a.post):esc(a.post);
  return s;
}
function sofaNext(){
  if(!SQ.length){
    /* Set zu Ende: weiter zum nächsten Lernfeld in der Liste (nach dem letzten wieder zum ersten) */
    if(!SFRESH&&S.lf!=="all"){ var i=lfs.indexOf(S.lf); S.lf=lfs[(i+1)%lfs.length]; save(SET_KEY,S); paintSettings(); paintProgress(); }
    SFRESH=false; SQ=makeTasks(catItems(S.lf).length,null,true);
  }
  var q=SQ.shift(); if(!q) return null;
  var x=q.item.x, de=x[4]?'<small>🇩🇪 <b>'+esc(x[4])+'</b></small>':'';
  return {tag:(q.item.lf==='ALLG'?'Allgemein':q.item.lf)+' · '+q.item.g, task:"Welches Verbindungswort passt in die Lücke"+(q.disc?" (die Lücken gehören zusammen)":"")+"?",
    q:sofaSent(q,false)+(showDe(q)?de:""), qa:sofaSent(q,true)+de,
    opts:q.opts.map(function(o){ return {label:o.label,ok:!!o.ok}; }),
    ex:'<b>'+esc(x[0])+'</b> = '+esc(x[1])};
}
function sofaGo(){
  stopTimer(); R=null; SQ=[]; SFRESH=true;
  if(!SOFA&&window.GWSofa) SOFA=window.GWSofa.create({host:function(){ return el.stage; },next:sofaNext,onOff:paintStart,isFull:function(){ return isFull; },
    tools:function(){ return '<button type="button" class="gsf-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button>'; }});
  if(!SOFA||!SOFA.start()){ paintStart(); return; }
  try{ el.arena.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); }catch(e){}
}
function sofaOn(){ return !!(SOFA&&SOFA.on()); }
function init(){
  root=document.getElementById(ROOT_ID);
  if(!root||built||loading) return;
  loading=true;
  root.innerHTML='<div class="lq-card" style="margin-top:0"><p class="lq-info">Das Verbindungswörter-Spiel wird geladen …</p></div>';
  Promise.all([fetch("linking.json",{cache:"no-cache"}),fetch("linking-lf.json",{cache:"no-cache"})]).then(function(rs){ if(!rs[0].ok||!rs[1].ok) throw new Error("linking"); return Promise.all([rs[0].json(),rs[1].json()]); }).then(function(ds){
    var data=ds[0], lfd=ds[1]; (lfd.lfs||[]).forEach(function(a){ LFNAME[a[0]]=a[1]; });
    items=buildItems(data,lfd);
    lfs=[]; lfN={};
    items.forEach(function(it){ var c=it.g; if(!catN[c]){ catN[c]=0; cats.push(c); } catN[c]++; var l=it.lf; if(!lfN[l]){ lfN[l]=0; lfs.push(l); } lfN[l]++; });
    var s=load(SET_KEY); if(s&&typeof s==="object"){ ["lf","cat","lvl","count","help","timer","sound"].forEach(function(k){ if(s[k]!=null) S[k]=s[k]; }); }
    if(S.cat!=="all"&&!catN[S.cat]) S.cat="all"; if(S.lf!=="all"&&!lfN[S.lf]) S.lf="all"; if(["all","A","B1"].indexOf(S.lvl)<0) S.lvl="all";
    if([5,10,15].indexOf(S.count)<0) S.count=10;
    if(["de","none"].indexOf(S.help)<0) S.help="de";
    if([0,20].indexOf(S.timer)<0) S.timer=0;
    S.sound=!!S.sound;
    var p=load(PROG_KEY);
    if(p&&typeof p==="object"&&p.v===1){
      P.xp=+p.xp||0; P.best=+p.best||0; P.rounds=+p.rounds||0;
      if(p.c&&typeof p.c==="object") Object.keys(p.c).forEach(function(k){ if(lfN[k]&&p.c[k]) P.c[k]={ok:+p.c[k].ok||0,n:+p.c[k].n||0}; });
      if(p.i&&typeof p.i==="object") Object.keys(p.i).forEach(function(k){ var a=p.i[k]; if(Array.isArray(a)) P.i[k]=[+a[0]||0,+a[1]||0]; });
      if(Array.isArray(p.fl)) P.fl=p.fl.filter(function(v){ return typeof v==="string"; }).slice(0,200);
    }
    built=true; loading=false; build(); if(window.GWDue&&window.GWDue.asked(ROUTE)) startDue();
  }).catch(function(){ loading=false; root.innerHTML='<p class="empty">Das Verbindungswörter-Spiel konnte nicht geladen werden. Bitte Seite neu laden.</p>'; });
}
function checkRoute(){ if(location.hash.slice(1).split("?")[0]===ROUTE){ if(built){ if(window.GWDue&&window.GWDue.asked(ROUTE)) startDue(); } else init(); } }
window.addEventListener("hashchange",checkRoute);
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",checkRoute); else checkRoute();

})();
