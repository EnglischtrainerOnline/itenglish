(function(){
"use strict";
/* Recherche-Quiz: Multiple-Choice-Spiel oben auf der Seite #recherche (Wurzel #xRQuiz, Klassen "rq-").
   Fragen kommen aus research-quiz.json: {t:[{t:Thema,c:Bereich}],q:[[Themenindex,Frage,richtig,falsch1,falsch2,falsch3,Erklärung]]}.
   Info-Block (infoblock.js, wie in den anderen Trainern): nur im Vollbild, nach jeder Antwort und in der Auflösung des Sofa-Modus (#rqGwi).
   Passt ein Vokabeltrainer-Begriff sicher zur Frage, zeigt die Box diesen Begriff; sonst das Recherche-Thema mit der Erklärung aus research-info.json.
   Links zu Lektion, Deep Research und Facts & Statistics kommen aus research-topics.json. Die Antworten werden zur Laufzeit gemischt. */
var ROOT_ID="xRQuiz", ROUTE="recherche", SET_KEY="rqSet1", PROG_KEY="rqProg1";
var LEVELS=[[0,"Trainee"],[600,"Junior Analyst"],[1800,"Analyst"],[3600,"Senior Analyst"],[6000,"Tech Scout"],[9000,"Research Lead"],[13000,"Research Master"]];
var S={cat:"all",count:10,timer:0,sound:false};
var P={v:1,xp:0,best:0,rounds:0,c:{},i:{},fl:[]};
var RINFO={};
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
function catLabel(c){ if(c==="all") return "Alle Recherche-Themen gemischt"; return c.slice(2); }
function inSel(it,c){ return c==="all"||(c.charAt(0)==="c"?it.cat===c.slice(2):it.topic===c.slice(2)); }
function selN(c){ return items.filter(function(it){ return inSel(it,c); }).length; }
function makeQ(it){ return {item:it,opts:shuffle(it.opts.map(function(l,i){ return {label:l,ok:i===0}; }))}; }
var CSS=""
+"#xRQuiz{--rq-bad:#FF7A7A;--rq-gold:#FFD166;margin-top:22px}"
+"#xRQuiz .rq-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;margin-top:16px}"
+"#xRQuiz .rq-set{display:grid;gap:14px;min-width:0}"
+"#xRQuiz .rq-row{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:flex-end;min-width:0}"
+"#xRQuiz .rq-f{display:flex;flex-direction:column;gap:6px;min-width:0;max-width:100%}"
+"#xRQuiz .rq-lab{font:600 12px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}"
+"#xRQuiz select.rq-sel{font:400 15px var(--body);min-height:44px;width:420px;max-width:100%;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text)}"
+"#xRQuiz select.rq-sel.rq-main{border:2px solid var(--accent);font-weight:600}"
+"#xRQuiz .rq-seg{display:inline-flex;flex-wrap:wrap;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:3px;gap:2px}"
+"#xRQuiz .rq-seg button{font:500 13.5px var(--body);min-height:36px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}"
+"#xRQuiz .rq-seg button:hover{color:var(--text)}"
+"#xRQuiz .rq-seg button[aria-pressed=true]{background:var(--surface2);color:var(--text);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xRQuiz .rq-btn{font:500 13.5px var(--body);min-height:36px;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:var(--surface2);color:var(--text);cursor:pointer}"
+"#xRQuiz .rq-btn:hover{border-color:var(--accent)}"
+"#xRQuiz .rq-btn[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}"
+"#xRQuiz .rq-btn.rq-go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600;min-height:46px;padding:0 22px;font-size:15.5px}"
+"#xRQuiz .rq-btn.rq-go:hover{filter:brightness(1.08)}"
+"#xRQuiz .rq-btn:disabled{opacity:.45;cursor:default}"
+"#xRQuiz .rq-info{margin:0;font-size:13.5px;color:var(--muted)}#xRQuiz .rq-info b{color:var(--text);font-weight:600}"
+"#xRQuiz h3.rq-h3{font:600 14px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:22px 0 8px}"
+"#xRQuiz .rq-arena{position:relative;scroll-margin-top:84px}"
+"#xRQuiz .rq-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}"
+"#xRQuiz .rq-stage{position:relative;padding:18px 16px 16px;background:var(--surface);border:1px solid var(--line);border-radius:14px;min-height:260px}"
+"#xRQuiz .rq-start{text-align:center;padding:22px 10px}"
+"#xRQuiz .rq-start h2{font:700 clamp(24px,4.6vw,38px)/1.1 var(--display);margin:0 0 8px;letter-spacing:.01em}"
+"#xRQuiz .rq-start h2 span{color:var(--accent);text-shadow:0 0 22px rgba(0,178,202,.45)}"
+"#xRQuiz .rq-start p{margin:0 auto 16px;max-width:64ch;color:var(--muted);font-size:15px}"
+"#xRQuiz .rq-start p b{color:var(--text)}"
+"#xRQuiz .rq-demo{max-width:640px;margin:0 auto 18px;text-align:left;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line)}"
+"#xRQuiz .rq-demo .rq-sent{font-size:clamp(16px,2.4vw,20px)}"
+"#xRQuiz .rq-demo .rq-opts{margin-top:10px;grid-template-columns:repeat(2,minmax(0,1fr))}"
+"#xRQuiz .rq-top{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}"
+"#xRQuiz .rq-badge{font:600 12.5px var(--mono);padding:5px 10px;border-radius:999px;border:1px solid var(--accent);color:var(--accent);white-space:nowrap}"
+"#xRQuiz .rq-badge.rq-lf{border-color:var(--line);color:var(--muted);white-space:normal}"
+"#xRQuiz .rq-prog{font:500 13px var(--mono);color:var(--muted);white-space:nowrap}"
+"#xRQuiz .rq-bar{flex:1 1 120px;height:6px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;min-width:80px}"
+"#xRQuiz .rq-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .3s}"
+"#xRQuiz .rq-tools{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}"
+"#xRQuiz .rq-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px}"
+"#xRQuiz .rq-stat{padding:9px 8px;border-radius:12px;background:var(--bg);border:1px solid var(--line);text-align:center;min-width:0}"
+"#xRQuiz .rq-stat b{display:block;font:500 clamp(20px,4.2vw,28px)/1.1 var(--mono);color:var(--accent);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
+"#xRQuiz .rq-stat span{display:block;margin-top:4px;font-size:12.5px;color:var(--muted)}"
+"#xRQuiz .rq-stat.rq-hot{border-color:var(--rq-gold)}#xRQuiz .rq-stat.rq-hot b{color:var(--rq-gold)}"
+"#xRQuiz .rq-stat.rq-bump b{animation:rqBump .35s ease-out}"
+"#xRQuiz .rq-task{margin:16px 0 8px;font-size:15px;color:var(--muted)}#xRQuiz .rq-task b{color:var(--text)}"
+"#xRQuiz .rq-tbar{height:5px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;margin:0 0 10px}#xRQuiz .rq-tbar i{display:block;height:100%;width:100%;background:var(--rq-gold)}"
+"#xRQuiz .rq-q{padding:16px 16px 14px;border-radius:12px;background:var(--bg);border:2px solid var(--accent);box-shadow:0 0 26px rgba(0,178,202,.14)}"
+"#xRQuiz .rq-q.rq-good{border-color:var(--ok);box-shadow:0 0 26px rgba(61,220,151,.2)}#xRQuiz .rq-q.rq-miss{border-color:var(--rq-bad);box-shadow:none}#xRQuiz .rq-q.rq-win{animation:rqWin .6s ease-out}#xRQuiz .rq-q.rq-shake{animation:rqShake .25s}"
+"#xRQuiz .rq-sent{font:500 clamp(18px,2.8vw,24px)/1.65 var(--mono);color:var(--text);overflow-wrap:anywhere}"
+"#xRQuiz .rq-gap{display:inline-block;min-width:4.2em;padding:0 .3em;margin:0 .1em;border-bottom:3px dashed var(--accent);color:transparent;text-align:center;vertical-align:baseline;user-select:none}"
+"#xRQuiz .rq-gap.rq-g2{min-width:2.4em}"
+"#xRQuiz .rq-gap.rq-fill{color:var(--ok);border-bottom:3px solid var(--ok);font-weight:500;user-select:text}"
+"#xRQuiz .rq-gap.rq-fillbad{color:var(--rq-bad);border-bottom-color:var(--rq-bad);text-decoration:line-through}"
+"#xRQuiz .rq-de{margin:10px 0 0;font-size:15px;color:var(--muted)}#xRQuiz .rq-de b{color:var(--text);font-weight:500}"
+"#xRQuiz .rq-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}"
+"#xRQuiz .rq-opt{display:flex;align-items:center;gap:12px;min-height:54px;padding:8px 14px;text-align:left;border-radius:12px;border:1px solid var(--line);border-bottom-width:3px;background:var(--surface2);color:var(--text);cursor:pointer;font:500 clamp(16px,2.3vw,19px)/1.3 var(--mono);min-width:0;overflow-wrap:anywhere}"
+"#xRQuiz .rq-opt kbd{flex:0 0 28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:var(--bg);border:1px solid var(--line);font:600 13px var(--mono);color:var(--accent)}"
+"#xRQuiz button.rq-opt:hover:not([disabled]){border-color:var(--accent);background:#1b2c3b}"
+"#xRQuiz .rq-opt.rq-ok{border-color:var(--ok);background:rgba(61,220,151,.12)}#xRQuiz .rq-opt.rq-ok kbd{background:var(--ok);color:#052014;border-color:var(--ok)}"
+"#xRQuiz .rq-opt.rq-bad{border-color:var(--rq-bad);background:rgba(255,122,122,.12)}#xRQuiz .rq-opt.rq-bad kbd{background:var(--rq-bad);color:#2a0808;border-color:var(--rq-bad)}"
+"#xRQuiz .rq-opt.rq-dim{opacity:.4}#xRQuiz .rq-opt.rq-gone{display:none}"
+"#xRQuiz .rq-opt[disabled]{cursor:default}"
+"#xRQuiz .rq-acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}"
+"#xRQuiz .rq-link{background:none;border:0;padding:6px 4px;margin-top:4px;color:var(--accent);font:500 14px var(--body);text-decoration:underline;text-underline-offset:3px;cursor:pointer}"
+"#xRQuiz .rq-fb{margin-top:14px;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line);border-left:4px solid var(--ok)}"
+"#xRQuiz .rq-fb.rq-bad{border-left-color:var(--rq-bad)}"
+"#xRQuiz .rq-fb h3{margin:0 0 6px;font:700 clamp(18px,3vw,22px) var(--display);color:var(--ok)}#xRQuiz .rq-fb.rq-bad h3{color:var(--rq-bad)}"
+"#xRQuiz .rq-fb h3 small{font:600 .62em var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-left:10px}"
+"#xRQuiz .rq-fb p{margin:6px 0 0;font-size:15px}"
+"#xRQuiz .rq-fb .rq-k{display:inline-block;min-width:150px;font:600 12px var(--display);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}"
+"#xRQuiz .rq-m{font-family:var(--mono);overflow-wrap:anywhere}#xRQuiz .rq-fb .rq-x{color:var(--rq-bad);text-decoration:underline wavy;text-underline-offset:3px}#xRQuiz .rq-fb .rq-y{color:var(--ok);font-weight:600}"
+"#xRQuiz .rq-next{margin:12px 0 0;font-size:13px;color:var(--muted)}#xRQuiz .rq-next kbd,#xRQuiz .rq-keys kbd{font:500 12px var(--mono);padding:2px 6px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--text)}"
+"#xRQuiz .rq-keys{margin:12px 0 0;font-size:12.5px;color:var(--muted)}"
+"#xRQuiz .rq-float{position:absolute;right:16px;top:-8px;z-index:3;pointer-events:none;white-space:nowrap;font:700 clamp(20px,3.6vw,30px) var(--display);color:var(--rq-gold);text-shadow:0 0 18px rgba(255,209,102,.55);animation:rqFloat 1.1s ease-out forwards}"
+"#xRQuiz .rq-float small{font:600 .55em var(--display);letter-spacing:.12em;color:var(--ok);margin-left:.6em}"
+"#xRQuiz .rq-res h2{font:700 clamp(22px,4vw,32px)/1.15 var(--display);margin:0 0 6px}#xRQuiz .rq-res h2 span{color:var(--accent)}"
+"#xRQuiz .rq-msg{margin:0 0 14px;font-size:16px;max-width:70ch}"
+"#xRQuiz .rq-big{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}"
+"#xRQuiz .rq-xp{margin-top:16px}#xRQuiz .rq-pbar{height:10px;margin:8px 0;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden}"
+"#xRQuiz .rq-pbar i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .5s}"
+"#xRQuiz .rq-psub{margin:0;font-size:13.5px;color:var(--muted)}#xRQuiz .rq-psub b{color:var(--text);font-weight:600}"
+"#xRQuiz .rq-again{margin:0;padding:0;list-style:none;display:grid;gap:8px}"
+"#xRQuiz .rq-again li{padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);font-size:13.5px;color:var(--muted);min-width:0;overflow-wrap:anywhere}"
+"#xRQuiz .rq-again li b{display:block;font:500 15.5px var(--mono);color:var(--text)}"
+"#xRQuiz .rq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}"
+"#xRQuiz .rq-tcard{display:block;width:100%;text-align:left;padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);color:var(--text);cursor:pointer;font:500 14px var(--body);min-width:0}"
+"#xRQuiz .rq-tcard:hover{border-color:var(--accent)}#xRQuiz .rq-tcard[aria-pressed=true]{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xRQuiz .rq-tcard .rq-st{float:right;letter-spacing:2px;color:var(--rq-gold);font-size:13px}#xRQuiz .rq-tcard .rq-st u{text-decoration:none;color:var(--line)}"
+"#xRQuiz .rq-tcard small{display:block;margin-top:3px;font:500 12px var(--mono);color:var(--muted)}"
+"#xRQuiz .rq-tcard .rq-mb{display:block;height:4px;margin-top:7px;border-radius:4px;background:var(--line);overflow:hidden}#xRQuiz .rq-tcard .rq-mb i{display:block;height:100%;background:var(--ok)}"
+"#xRQuiz .rq-flags{margin:10px 0 0;font-size:13px;color:var(--muted)}"
+"#xRQuiz .rq-fshint{display:block;width:100%;margin:0 0 12px;padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:rgba(0,178,202,.10);color:var(--text);font:700 16.5px/1.35 var(--body);text-align:center;cursor:pointer}#xRQuiz .rq-fshint span{color:var(--accent);margin-right:6px}#xRQuiz .rq-fshint:hover{background:var(--accent);color:var(--accent-ink)}#xRQuiz .rq-fshint:hover span{color:inherit}"
+"#xRQuiz .rq-arena.rq-full .rq-fshint{display:none}"
+"#xRQuiz .rq-fsbar{display:none}#xRQuiz .rq-arena:not(.rq-full):not(:has(.rq-start)) .rq-fsbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;margin:14px 0 0;padding-top:12px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)}#xRQuiz .rq-arena.rq-full .rq-fsbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;width:100%;max-width:1120px;margin:14px auto 0;font-size:12.5px;color:var(--muted)}"
+"#xRQuiz .rq-fsbar label{font:600 11px var(--display);letter-spacing:.1em;text-transform:uppercase}"
+"#xRQuiz select.rq-mini{width:auto;max-width:min(420px,80vw);min-height:36px;font-size:13.5px;padding:0 8px;background:transparent;color:var(--muted);border-color:var(--line);opacity:.85}#xRQuiz select.rq-mini:hover,#xRQuiz select.rq-mini:focus{opacity:1;color:var(--text)}"
+"#xRQuiz .rq-fsexit{display:none}#xRQuiz .rq-arena.rq-full .rq-fsexit{display:inline-flex;align-items:center;gap:8px;position:fixed;top:12px;right:14px;z-index:8;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid var(--accent);background:var(--surface);color:var(--text);font:700 15px var(--body);cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)}"
+"#xRQuiz .rq-fsexit span{color:var(--accent);font-size:17px}#xRQuiz .rq-fsexit kbd{font:500 12px var(--mono);padding:2px 7px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--muted)}"
+"#xRQuiz .rq-arena.rq-full{position:fixed;inset:0;z-index:1000;margin:0;background:radial-gradient(1200px 600px at 50% 0%,#0f2230 0%,var(--bg) 70%);overflow:auto;padding:clamp(10px,3vh,30px) clamp(8px,2vw,28px);display:flex;flex-direction:column}"
+"#xRQuiz .rq-arena.rq-full .rq-fx{position:fixed}"
+"#xRQuiz .rq-arena.rq-full .rq-stage{width:100%;max-width:1120px;margin:auto auto 0;background:transparent;border-color:transparent}#xRQuiz .rq-arena.rq-full .rq-fsbar{margin-bottom:auto}"
+"#xRQuiz .rq-arena.rq-full .rq-sent{font-size:clamp(20px,3vw,30px)}#xRQuiz .rq-arena.rq-full .rq-opt{min-height:62px;font-size:clamp(18px,2.5vw,23px)}"
+"@keyframes rqWin{0%{box-shadow:0 0 0 0 rgba(61,220,151,0)}30%{box-shadow:0 0 0 3px rgba(61,220,151,.55),0 0 46px rgba(0,178,202,.45)}100%{box-shadow:0 0 26px rgba(61,220,151,.2)}}"
+"@keyframes rqShake{0%,100%{transform:translateX(0)}30%{transform:translateX(-5px)}70%{transform:translateX(5px)}}"
+"@keyframes rqFloat{0%{opacity:0;transform:translateY(14px) scale(.7)}18%{opacity:1;transform:translateY(0) scale(1.12)}100%{opacity:0;transform:translateY(-46px) scale(1)}}"
+"@keyframes rqBump{0%{transform:scale(1)}40%{transform:scale(1.28)}100%{transform:scale(1)}}"
+"@media (max-width:720px){#xRQuiz .rq-opts{grid-template-columns:1fr}#xRQuiz .rq-demo .rq-opts{grid-template-columns:1fr}#xRQuiz .rq-stats,#xRQuiz .rq-big{grid-template-columns:repeat(2,1fr)}#xRQuiz .rq-card,#xRQuiz .rq-stage{padding:12px}#xRQuiz .rq-fb p .rq-k{display:block;min-width:0}#xRQuiz .rq-tools{margin-left:0}#xRQuiz select.rq-sel{width:100%}#xRQuiz .rq-f{width:100%}#xRQuiz .rq-keys{display:none}}"
+"@media (prefers-reduced-motion:reduce){#xRQuiz .rq-q.rq-win,#xRQuiz .rq-q.rq-shake,#xRQuiz .rq-stat.rq-bump b{animation:none}#xRQuiz .rq-float{display:none}#xRQuiz .rq-bar i,#xRQuiz .rq-pbar i{transition:none}}";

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
  isFull=!!on; el.arena.classList.toggle("rq-full",isFull); document.documentElement.style.overflow=isFull?"hidden":"";
  try{
    if(isFull){ var rq=el.arena.requestFullscreen||el.arena.webkitRequestFullscreen; if(rq){ var pr=rq.call(el.arena); if(pr&&pr.catch) pr.catch(function(){}); } }
    else if(document.fullscreenElement||document.webkitFullscreenElement){ var ex=document.exitFullscreen||document.webkitExitFullscreen; if(ex) ex.call(document); }
  }catch(e){}
  root.querySelectorAll("[data-full]").forEach(function(b){ b.setAttribute("aria-pressed",isFull?"true":"false"); b.textContent=isFull?"Vollbild beenden":"Vollbild"; });
  looseInfo(); if(isFull) setTimeout(fitInfo,60);
}

var CSS2=""
+"#xRQuiz .rq-ex{margin:6px 0 0;font-size:15px}"
+"#xRQuiz .rq-lk{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}"
+"#xRQuiz .rq-lk a{display:inline-flex;align-items:center;min-height:36px;padding:0 12px;border-radius:8px;border:1px solid var(--line);background:var(--surface2);color:var(--accent);font:500 13.5px var(--body);text-decoration:none}"
+"#xRQuiz .rq-lk a:hover{border-color:var(--accent)}"
+"#xRQuiz .rq-qt{font:500 clamp(18px,2.8vw,24px)/1.4 var(--body);color:var(--text);margin:0;overflow-wrap:anywhere}"
+"#xRQuiz .rq-opt{font-family:var(--body);font-weight:500}"
+"#xRQuiz .rq-gh{margin:16px 0 8px;font:600 12.5px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--accent)}";
CSS2+="#xRQuiz .rq-sofa-q .rq-qt{font-size:clamp(20px,3.2vw,30px)}#xRQuiz .rq-sofa-q .rq-opt{cursor:default;min-height:62px;font-size:clamp(17px,2.4vw,22px)}"
+"#xRQuiz .rq-sofa-q.rq-rev .rq-opt:not(.rq-ok){opacity:.35}"
+"#xRQuiz .rq-sofa-tag{display:inline-block;font:600 12.5px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--accent);margin:0 0 8px}"
+"#xRQuiz .rq-sofa-ex{margin-top:14px;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line);border-left:4px solid var(--ok);font-size:clamp(15px,2vw,18px)}"
+"#xRQuiz .rq-sofa-ex b{color:var(--ok)}";
CSS2+="#xRQuiz .rq-gwi{margin-top:14px}#xRQuiz .rq-arena:not(.rq-full) .rq-gwi{display:none}"
+"#xRQuiz .rq-arena.rq-full.rq-tight .rq-stats,#xRQuiz .rq-arena.rq-full.rq-tight .rq-task,#xRQuiz .rq-arena.rq-full.rq-tight .rq-keys,#xRQuiz .rq-arena.rq-full.rq-tight .rq-tbar{display:none}"
+"#xRQuiz .rq-arena.rq-full.rq-tight .rq-top{padding-right:clamp(0px,calc(285px - (100vw - 1120px)/2),285px)}"
+"#xRQuiz .rq-arena.rq-full.rq-tight{padding-top:8px;padding-bottom:8px}#xRQuiz .rq-arena.rq-full.rq-tight .rq-stage{padding-top:6px;padding-bottom:6px;min-height:0}"
+"#xRQuiz .rq-arena.rq-full.rq-tight .rq-q{margin-top:10px;padding:10px 14px}#xRQuiz .rq-arena.rq-full.rq-tight .rq-qt{font-size:clamp(17px,2.2vw,22px)}"
+"#xRQuiz .rq-arena.rq-full.rq-tight .rq-opts{margin-top:8px;gap:8px}#xRQuiz .rq-arena.rq-full.rq-tight .rq-opt{min-height:42px;font-size:clamp(15px,1.8vw,18px)}"
+"#xRQuiz .rq-arena.rq-full.rq-tight .rq-fb,#xRQuiz .rq-arena.rq-full.rq-tight .rq-sofa-ex{margin-top:10px;padding:9px 14px}#xRQuiz .rq-arena.rq-full.rq-tight .rq-fb p{margin-top:3px}#xRQuiz .rq-arena.rq-full.rq-tight .rq-fb h3{margin-bottom:2px}"
+"#xRQuiz .rq-arena.rq-full.rq-tight .rq-lk{margin-top:6px}#xRQuiz .rq-arena.rq-full.rq-tight .rq-lk a{min-height:30px}#xRQuiz .rq-arena.rq-full.rq-tight .rq-next{margin-top:6px}#xRQuiz .rq-arena.rq-full.rq-tight .rq-gwi{margin-top:10px}";
CSS+=CSS2;

/* ---------- Info-Block (nur Vollbild): Begriff oder Recherche-Thema mit YouTube, Mehr Infos, English / Deutsch ---------- */
var SURE={quote:1,subject:1,answer:1,acronym:1};
function infoWord(it){
  var w=null;
  try{ w=window.GWInfo.find({q:it.q,o:it.opts,a:0},""); }catch(e){ w=null; }
  if(w&&SURE[w.tier]&&!w.loose) return {t:w.t,d:w.d,lf:w.lf,c:w.c};
  return {t:it.topic,d:"",lf:"",c:it.cat,inf:RINFO[it.topic]||null,topic:true};
}
function fitInfo(){
  if(!el.arena) return;
  if(!isFull){ el.arena.classList.remove("rq-tight"); return; }
  if(el.arena.scrollHeight>el.arena.clientHeight+1) el.arena.classList.add("rq-tight");
}
function looseInfo(){ if(el.arena) el.arena.classList.remove("rq-tight"); }
function paintInfo(it){
  var G=window.GWInfo, box=el.stage.querySelector("#rqGwi"); if(!G||!box||!it) return;
  G.ready().then(function(){
    if(!box.isConnected||el.stage.querySelector("#rqGwi")!==box) return;
    var w=infoWord(it);
    G.show(box,w,function(){
      /* Begriff ohne fertige Erklärung: stattdessen das Recherche-Thema zeigen */
      if(!w.topic&&!box.querySelector(".gwi-cols")&&box.textContent.indexOf("wird geladen")<0){ w={t:it.topic,d:"",lf:"",c:it.cat,inf:RINFO[it.topic]||null,topic:true}; G.show(box,w,fitInfo); return; }
      fitInfo();
    });
  });
}

/* ---------- Gelöste Fragen (geloest.js): jede Frage gibt nur einmal Punkte und kommt danach nicht wieder ---------- */
var FREE=false;
function DN(){ return window.GWDone; }
function qid(it){ var d=DN(); return d.id(it.q,it.opts[0]); }
function isDone(it){ return !!DN()&&DN().has(qid(it)); }
function taskId(q){ return qid(q.item); }
function openOf(pool){ return DN()?pool.filter(function(it){ return !isDone(it); }):pool; }
function selPool(){ return items.filter(function(it){ return inSel(it,S.cat); }); }
function fresh(q){ var d=DN(); if(R.free) return false; return d?d.add(taskId(q)):true; }
function doneNote(){ var d=DN(); if(!d) return ""; var p=selPool(); return " <b>"+d.of(p.length-openOf(p).length,p.length,"Fragen")+".</b> "+d.T.rule; }
function paintSolved(){
  var T=DN().T; R=null; SC("idle",el.stage);
  el.stage.innerHTML='<div class="rq-start"><h2>Alles <span>gelöst!</span></h2><p>'+T.allText+'</p><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center"><button type="button" class="rq-btn rq-go" data-act="menu">Anderes Thema wählen ↓</button>'+RB()+'<button type="button" class="rq-btn" data-act="free">'+T.free+'</button></div></div>';
  var b=el.stage.querySelector(".rq-go"); try{ if(b) b.focus({preventScroll:true}); }catch(e){}
}
/* einmalig: was in diesem Quiz schon früher richtig beantwortet wurde, gilt als gelöst */
function seedDone(){ var d=DN(); if(!d||P.dn) return; items.forEach(function(it){ var r=P.i[it.id]; if(r&&r[0]>0) d.add(qid(it)); }); P.dn=1; saveProg(); }
/* ---------- Aufgaben ---------- */
function makeTasks(n,from,all){
  var pool=from||items.filter(function(it){ return inSel(it,S.cat); });
  if(!from&&!all&&!FREE) pool=openOf(pool);
  var keyed=pool.map(function(it){ var r=P.i[it.id]; var k=r?(r[0]-(r[1]-r[0])*0.8):0; return {it:it,k:k+Math.random()*2}; })
    .sort(function(a,b){ return a.k-b.k; }).slice(0,n);
  return shuffle(keyed).map(function(o){ return makeQ(o.it); });
}
function selOpts(){
  function oc(c){ return '<option value="c:'+esc(c)+'">'+esc(c)+' ('+selN("c:"+c)+')</option>'; }
  var tp=topics.slice().sort(function(a,b){ return a.t.localeCompare(b.t); });
  function ot(t){ return '<option value="t:'+esc(t.t)+'">'+esc(t.t)+' ('+topN[t.t]+')</option>'; }
  return '<option value="all">'+esc(catLabel("all"))+' ('+items.length+')</option><optgroup label="Nach Bereich">'+cats.map(oc).join("")+'</optgroup><optgroup label="Nach Thema (A bis Z)">'+tp.map(ot).join("")+'</optgroup>';
}

/* ---------- Oberfläche ---------- */
function build(){
  seedDone();
  if(!document.getElementById("rqCss")){ var st=document.createElement("style"); st.id="rqCss"; st.textContent=CSS; document.head.appendChild(st); }
  var co=selOpts();
  function seg(key,opts){ return '<div class="rq-seg" data-seg="'+key+'">'+opts.map(function(o){ return '<button type="button" data-v="'+o[0]+'">'+o[1]+'</button>'; }).join("")+'</div>'; }
  root.innerHTML=''
  +'<div class="rq-arena" id="rqArena"><canvas class="rq-fx" aria-hidden="true"></canvas>'
  +'<button type="button" class="rq-fsexit" data-act="fulloff"><span aria-hidden="true">✕</span> Vollbild beenden <kbd>Esc</kbd></button>'
  +'<button type="button" class="rq-fshint" data-act="fullon"><span aria-hidden="true">⛶</span> Tipp: Wechsle in den Vollbildmodus für mehr Platz und Konzentration.</button>'
  +'<div class="rq-stage" id="rqStage" aria-live="polite"></div>'
  +'<div class="rq-fsbar"><label for="rqCatFs">Thema</label><select class="rq-sel rq-mini" id="rqCatFs">'+co+'</select>'+RB(1)+'<span id="rqFsNote" aria-live="polite"></span></div></div>'
  +'<div class="rq-card" id="rqSetCard" style="scroll-margin-top:84px"><h3 class="rq-h3" style="margin-top:0">Recherche-Thema wählen</h3><div class="rq-set">'
  +  '<div class="rq-row"><div class="rq-f"><label class="rq-lab" for="rqCat">Worüber möchtest du getestet werden?</label><select class="rq-sel rq-main" id="rqCat">'+co+'</select></div></div>'
  +  '<div class="rq-row">'
  +    '<div class="rq-f"><span class="rq-lab">Fragen pro Runde</span>'+seg("count",[["5","5"],["10","10"],["15","15"]])+'</div>'
  +    '<div class="rq-f"><span class="rq-lab">Zeitlimit pro Frage</span>'+seg("timer",[["0","Aus"],["20","20 Sekunden"]])+'</div>'
  +  '</div><p class="rq-info" id="rqInfo"></p></div></div>'
  +'<div class="rq-card"><h3 class="rq-h3" style="margin-top:0">Dein Fortschritt</h3><div id="rqProgBox"></div><div data-gwp="rq"></div>'
  +  '<h3 class="rq-h3">Deine Themen (antippen zum Üben)</h3><div id="rqGrid"></div><div id="rqFlags"></div></div>';
  el.arena=root.querySelector("#rqArena"); el.stage=root.querySelector("#rqStage"); FX.c=root.querySelector(".rq-fx");
  el.cat=root.querySelector("#rqCat"); el.catFs=root.querySelector("#rqCatFs"); el.info=root.querySelector("#rqInfo"); el.fsNote=root.querySelector("#rqFsNote");
  el.grid=root.querySelector("#rqGrid"); el.progBox=root.querySelector("#rqProgBox"); el.flags=root.querySelector("#rqFlags");
  el.cat.value=S.cat; el.catFs.value=S.cat;
  el.cat.addEventListener("change",function(){ S.cat=el.cat.value; liveChange(); });
  el.catFs.addEventListener("change",function(){ S.cat=el.catFs.value; liveChange(); });
  root.querySelectorAll(".rq-seg").forEach(function(sg){ sg.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; var k=sg.getAttribute("data-seg"), v=b.getAttribute("data-v"); S[k]=parseInt(v,10); settingsChanged(); }); });
  el.grid.addEventListener("click",function(e){ var b=e.target.closest("[data-c]"); if(!b) return; S.cat=b.getAttribute("data-c"); el.cat.value=S.cat; settingsChanged(); startRound(); el.arena.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); });
  el.arena.addEventListener("click",onArenaClick);
  el.flags.addEventListener("click",function(e){ var b=e.target.closest("[data-act]"); if(!b) return; var a=b.getAttribute("data-act");
    if(a==="copyflags"){ var t=P.fl.join("\n"); try{ navigator.clipboard.writeText(t).then(function(){ b.textContent="Kopiert"; },function(){ b.textContent="Kopieren nicht möglich"; }); }catch(x){ b.textContent="Kopieren nicht möglich"; } }
    if(a==="clearflags"){ P.fl=[]; saveProg(); paintFlags(); } });
  document.addEventListener("keydown",onKey);
  document.addEventListener("fullscreenchange",function(){ if(isFull&&!document.fullscreenElement) setFull(false); });
  window.addEventListener("hashchange",function(){ if(location.hash.slice(1).split("?")[0]!==ROUTE){ if(isFull) setFull(false); stopTimer(); if(SF.on) sofaOff(); } });
  paintSettings(); paintStart(); paintProgress();
}
/* Würfel (wuerfel.js): zufällige Auswahl, bevorzugt mit offenen Fragen. In einer laufenden Runde werden die restlichen Fragen getauscht, sonst startet sofort eine Runde. */
function RB(m){ return window.GWRoll?window.GWRoll.btn({cls:m?"":"rq-btn",mini:!!m,label:"Zufallsthema",title:"Würfeln: zufälliges Thema, in dem noch Fragen offen sind"}):""; }
function roll(b){
  var G=window.GWRoll; if(!G) return;
  var v=G.pick("rq",G.vals(el.cat,function(v){ return v==="all"; }),S.cat,function(v){ return openOf(items.filter(function(it){ return inSel(it,v); })).length>0; }); if(v==null) return;
  S.cat=v; G.spin(b);
  if(R&&!R.done&&!(SF.on)){ liveChange(); return; }
  el.cat.value=S.cat; settingsChanged(); if(!(SF.on)) startRound();
}
function settingsChanged(){
  save(SET_KEY,S); paintSettings(); paintProgress();
  if(SF.on){ sofaStart(); return; }
  if(R&&!R.done){ stopTimer(); R=null; }
  paintStart();
}
function liveChange(){
  el.cat.value=S.cat; save(SET_KEY,S); paintSettings(); paintProgress();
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
  el.cat.value=S.cat; el.catFs.value=S.cat;
  root.querySelectorAll(".rq-seg").forEach(function(sg){ var k=sg.getAttribute("data-seg"); sg.querySelectorAll("button").forEach(function(b){ b.setAttribute("aria-pressed",String(S[k])===b.getAttribute("data-v")?"true":"false"); }); });
  el.info.innerHTML="<b>"+selN(S.cat)+" Fragen</b> in dieser Auswahl"+(S.cat==="all"?"":" ("+esc(catLabel(S.cat))+")")+". Du bekommst eine Frage mit vier Antworten, danach eine kurze Erklärung auf Deutsch. Fragen, die du noch nicht kannst, kommen häufiger dran.";
  el.info.innerHTML+='<span class="gw-dn">'+doneNote()+'</span>';
}
/* Spielwelt über der Frage: gamescenes.js */
function SC(e,d){ if(window.GWScene) window.GWScene.on("rq",e,d); }
/* Heute fällige Einträge (merke.js): Hinweis auf der Startseite und eigene Runde */
function dueItems(){ var by={}; items.forEach(function(it){ if(!by[it.id]) by[it.id]=it; }); return by; }
function dueBox(){ if(!window.GWDue) return ""; var by=dueItems(); return window.GWDue.box("rq",function(k){ return !!by[k]; },"rq-btn rq-go"); }
function startDue(){ var by=dueItems(), l=window.GWDue.list("rq",function(k){ return !!by[k]; }).slice(0,window.GWDue.ROUND).map(function(k){ var it=by[k]; return makeQ(it); }).filter(Boolean); if(l.length) startRound(l); }
function paintStart(){
  SC("idle",el.stage);
  looseInfo();
  var n=selN(S.cat), cnt=Math.min(S.count,n);
  el.stage.innerHTML=dueBox()+'<div class="rq-start"><h2>Recherche-<span>Quiz</span></h2>'
  +'<p>Teste dein Wissen zu den <b>IT-Recherche-Themen</b> dieser Seite: vier Antworten, eine ist richtig. Sammle Punkte, baue eine Serie auf und steige im Level auf. Nach jeder Antwort bekommst du eine <b>kurze Erklärung</b> und Links zur passenden Lektion. Im <b>Vollbild</b> siehst du darunter zusätzlich eine Info-Box mit Erklärung auf Englisch und Deutsch, YouTube-Link und „Mehr Infos“. Keine Lust zu klicken? Im <b>Sofa-Modus</b> laufen die Fragen von selbst.</p>'
  +'<div class="rq-demo" aria-hidden="true"><div class="rq-qt">What does a firewall do?</div><div class="rq-opts">'
  +['It filters network traffic based on rules','It speeds up the hard disk','It cools the processor','It prints network plans'].map(function(t,i){ return '<span class="rq-opt"><kbd>'+LETTERS[i]+'</kbd>'+t+'</span>'; }).join("")+'</div></div>'
  +'<p style="margin-bottom:14px">Gewählt: <b>'+esc(catLabel(S.cat))+'</b> · '+n+' Fragen im Pool · '+cnt+' pro Runde'+(S.timer?' · '+S.timer+' Sekunden pro Frage':'')+'<br><button type="button" class="rq-link" data-act="menu">Thema ändern ↓</button></p>'
  +'<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center"><button type="button" class="rq-btn rq-go" data-act="start">Runde starten</button>'+RB()+'<button type="button" class="rq-btn" data-act="sofa" title="Die Fragen laufen von selbst: 12 Sekunden Frage, 12 Sekunden Auflösung. Für je 5 Minuten gibt es 10 Punkte">🛋 Sofa-Modus</button><button type="button" class="rq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="rq-btn" data-act="sound" aria-pressed="'+(S.sound?"true":"false")+'">Ton: '+(S.sound?"an":"aus")+'</button></div></div>';
}
function startRound(tasks,free){
  sofaStop();
  FREE=!!free&&!tasks;
  var t=tasks||makeTasks(S.count);
  if(!t.length&&!tasks&&!FREE&&DN()&&makeTasks(1,null,true).length){ paintSolved(); return; }
  if(!t.length){ el.stage.innerHTML='<div class="rq-start"><p>Für diese Auswahl gibt es noch keine Fragen. Wähle bitte ein anderes Thema.</p></div>'; return; }
  R={free:FREE,tasks:t,i:0,score:0,streak:0,best:0,ok:0,miss:[],hints:0,fifty:false,state:"ask",done:false,t0:0,picked:null};
  SC("start",t.length); paintTask();
}
function statHtml(){
  var lv=level(P.xp+R.score);
  return '<div class="rq-stats"><div class="rq-stat" id="rqS1"><b>'+nf(R.score)+'</b><span>Punkte</span></div><div class="rq-stat'+(R.streak>=3?" rq-hot":"")+'" id="rqS2"><b>'+R.streak+(R.streak>=3?" 🔥":"")+'</b><span>Serie</span></div><div class="rq-stat"><b>'+R.ok+' / '+R.i+'</b><span>Richtig</span></div><div class="rq-stat"><b style="font-size:clamp(14px,2.6vw,19px);line-height:1.5">'+esc(lv.name)+'</b><span>Level</span></div></div>';
}
function paintTask(){
  SC("ask");
  var q=R.tasks[R.i], it=q.item; R.state="ask"; R.hints=0; R.fifty=false; R.picked=null; R.t0=Date.now(); looseInfo();
  var h='<div class="rq-top"><span class="rq-badge">Frage '+(R.i+1)+' / '+R.tasks.length+'</span><span class="rq-badge rq-lf">'+esc(it.topic)+'</span>'
  +'<div class="rq-bar"><i style="width:'+(R.i/R.tasks.length*100)+'%"></i></div>'
  +'<div class="rq-tools"><button type="button" class="rq-btn" data-act="sound" aria-pressed="'+(S.sound?"true":"false")+'">Ton: '+(S.sound?"an":"aus")+'</button><button type="button" class="rq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="rq-btn" data-act="quit">Runde beenden</button></div></div>'
  +statHtml()
  +'<p class="rq-task">Wähle die <b>richtige Antwort</b>.</p>'
  +(S.timer?'<div class="rq-tbar" aria-hidden="true"><i id="rqTb"></i></div>':'')
  +'<div class="rq-q" id="rqQ"><p class="rq-qt" id="rqQt">'+esc(it.q)+'</p><div class="rq-opts" id="rqOpts">'
  +q.opts.map(function(o,i){ return '<button type="button" class="rq-opt" data-act="opt" data-i="'+i+'"><kbd>'+LETTERS[i]+'</kbd><span>'+esc(o.label)+'</span></button>'; }).join("")
  +'</div><div class="rq-acts" id="rqHints"><button type="button" class="rq-btn" data-act="hintFifty">Tipp: 50:50 (−30 %)</button></div></div>'
  +'<div id="rqFbWrap"></div><div class="rq-gwi" id="rqGwi"></div><p class="rq-keys">Tastatur: <kbd>1</kbd> bis <kbd>4</kbd> oder <kbd>A</kbd> bis <kbd>D</kbd> wählt eine Antwort, <kbd>H</kbd> 50:50, <kbd>Enter</kbd> weiter.</p>';
  el.stage.innerHTML=h;
  if(S.timer) startTimer();
}
function startTimer(rest){
  stopTimer(); var total=S.timer*1000, t0=Date.now()-(rest?Math.max(0,total-rest):0), bar=el.stage.querySelector("#rqTb");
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
  shuffle(wrong).slice(0,2).forEach(function(i){ var b=el.stage.querySelector('.rq-opt[data-i="'+i+'"]'); if(b){ b.classList.add("rq-gone"); b.disabled=true; } });
  var b=el.stage.querySelector('[data-act="hintFifty"]'); if(b) b.disabled=true;
}
function linkHtml(topic){
  var l=links[topic]; if(!l||!l.length) return "";
  return '<div class="rq-lk">'+l.map(function(x){ return '<a href="'+esc(x[1])+'" target="_blank" rel="noopener">'+esc(x[0])+' ↗</a>'; }).join("")+'</div>';
}
function resolve(i){
  if(!R||R.state!=="ask") return; stopTimer();
  var q=R.tasks[R.i], it=q.item, ok=i>=0&&q.opts[i]&&q.opts[i].ok, timeout=i<0, secs=(Date.now()-R.t0)/1000;
  R.state="fb"; R.picked=i;
  if(window.GWWort) GWWort.note(R,it.q,it.opts[0]);
  var pts=0, mult=1+0.1*Math.min(R.streak,10), speed=0;
  if(ok){
    var f=1-(R.fifty?.3:0);
    if(!R.hints) speed=Math.max(0,Math.round(40*(1-secs/15)));
    pts=Math.round((100*f+speed)*mult); if(!fresh(q)) pts=0; R.score+=pts; R.ok++; R.streak++; if(R.streak>R.best) R.best=R.streak;
  } else { R.streak=0; R.miss.push(it); }
  count(it,!!ok);
  var box=el.stage.querySelector("#rqQ"); box.classList.add(ok?"rq-good":"rq-miss"); box.classList.add(ok?"rq-win":"rq-shake");
  box.querySelectorAll(".rq-opt").forEach(function(b,k){ b.disabled=true; var o=q.opts[k]; if(o.ok) b.classList.add("rq-ok"); else if(k===i) b.classList.add("rq-bad"); else b.classList.add("rq-dim"); });
  var hb=box.querySelector("#rqHints"); if(hb) hb.remove();
  var last=R.i+1>=R.tasks.length, ans=q.opts.filter(function(o){ return o.ok; })[0];
  var fb='<div class="rq-fb'+(ok?"":" rq-bad")+'"><h3>'+(ok?(R.streak>=5?"Starke Serie!":"Richtig!"):timeout?"Zeit abgelaufen":"Nicht ganz")+(ok&&!pts?' <small>'+(R.free?'Wiederholung ohne Punkte':'schon gelöst · keine neuen Punkte')+'</small>':ok?' <small>+'+pts+' Punkte'+(mult>1?' · ×'+mult.toFixed(1):'')+(speed?' · Tempo-Bonus '+speed:'')+'</small>':'')+'</h3>'
  +'<p><span class="rq-k">Richtige Antwort</span><b class="rq-y">'+esc(ans.label)+'</b></p>'
  +(it.ex?'<p class="rq-ex"><span class="rq-k">Erklärung</span>'+esc(it.ex)+'</p>':'')
  +'<p><span class="rq-k">Mehr zum Thema</span><b>'+esc(it.topic)+'</b></p>'+linkHtml(it.topic)
  +'<p class="rq-next"><button type="button" class="rq-btn rq-go" data-act="next" id="rqNext">'+(last?"Ergebnis ansehen":"Nächste Frage")+'</button> <button type="button" class="rq-link" data-act="flag">Diese Frage ist unklar oder falsch</button></p></div>';
  el.stage.querySelector("#rqFbWrap").innerHTML=fb;
  paintInfo(it);
  refreshStats(ok); SC("ans",!!ok);
  if(ok){ burst(R.streak>=5?60:28,box); beep("ok"); floatPts(pts,mult); } else beep("bad");
  var nb=el.stage.querySelector("#rqNext"); try{ if(nb) nb.focus({preventScroll:true}); }catch(e){}
}
function floatPts(pts,mult){
  if(!pts||reduced()) return; var q=el.stage.querySelector("#rqQ"); if(!q) return; var f=document.createElement("div"); f.className="rq-float"; f.innerHTML="+"+pts+(mult>1?"<small>×"+mult.toFixed(1)+"</small>":""); q.style.position="relative"; q.appendChild(f); setTimeout(function(){ if(f.parentNode) f.parentNode.removeChild(f); },1200);
}
function refreshStats(solved){
  var s=el.stage.querySelector(".rq-stats"); if(!s) return; var tmp=document.createElement("div"); tmp.innerHTML=statHtml(); s.innerHTML=tmp.firstChild.innerHTML;
  R.i++; var a=el.stage.querySelector(".rq-stat:nth-child(3) b"); if(a) a.textContent=R.ok+" / "+R.i; R.i--;
  if(solved){ var b=el.stage.querySelector("#rqS1"); if(b){ b.classList.add("rq-bump"); } }
}
function count(it,ok){
  var c=P.c[it.topic]||(P.c[it.topic]={ok:0,n:0}); c.n++; if(ok) c.ok++;
  var r=P.i[it.id]||(P.i[it.id]=[0,0]); var bad=r[1]>r[0]; r[1]++; if(ok) r[0]++; saveProg(); if(window.GWDue) window.GWDue.hit("rq",it.id,ok,bad);
}
function next(){
  if(!R||R.state!=="fb") return;
  R.i++; if(R.i>=R.tasks.length) finish(); else paintTask();
}
function finish(){
  SC("fin");
  stopTimer(); R.done=true; R.state="done"; looseInfo();
  var n=R.tasks.length, acc=R.ok/n, before=level(P.xp), isBest=R.score>P.best&&R.score>0;
  P.xp+=R.score; P.rounds++; if(isBest) P.best=R.score; saveProg();
  var after=level(P.xp), up=after.i>before.i;
  var head=acc===1?"Perfect round!":acc>=.8?"Great work!":acc>=.5?"Good progress!":"Keep going!";
  var msg=acc===1?"Alles richtig. Probiere jetzt ein anderes Thema oder die Mischung aus allen Bereichen.":acc>=.8?"Fast alles richtig. Schau dir unten die Fragen an, die noch nicht gepasst haben.":acc>=.5?"Die Hälfte sitzt schon. Wiederhole die Fehler gleich noch einmal, dann bleibt das Wissen im Kopf.":"Dieses Thema braucht noch etwas Übung. Lies die Lektion dazu und versuche es noch einmal.";
  var h='<div class="rq-res"><h2>'+esc(head)+' <span>'+nf(R.score)+' Punkte</span></h2><p class="rq-msg">'+esc(msg)+(isBest?" <b>Neuer persönlicher Rekord!</b>":"")+(up?" <b>Level-Aufstieg: "+esc(after.name)+"!</b>":"")+'</p>'
  +'<div class="rq-big"><div class="rq-stat"><b>'+R.ok+' / '+n+'</b><span>Richtig</span></div><div class="rq-stat"><b>'+Math.round(acc*100)+' %</b><span>Genauigkeit</span></div><div class="rq-stat"><b>'+R.best+'</b><span>Längste Serie</span></div><div class="rq-stat"><b>'+nf(P.best)+'</b><span>Rekord</span></div></div>'
  +'<div class="rq-xp">'+xpHtml()+'</div>';
  if(R.miss.length){
    h+='<h3 class="rq-h3">Noch einmal ansehen</h3><ul class="rq-again">'+R.miss.map(function(it){ return '<li><b>'+esc(it.q)+'</b>✔ '+esc(it.opts[0])+' · '+esc(it.topic)+'</li>'; }).join("")+'</ul>';
  }
  h+='<div class="rq-acts">'+(R.miss.length?'<button type="button" class="rq-btn rq-go" data-act="retry">Fehler wiederholen</button>':'')+'<button type="button" class="rq-btn'+(R.miss.length?"":" rq-go")+'" data-act="start">Neue Runde</button>'+RB()+'<button type="button" class="rq-btn" data-act="menu">Thema wechseln</button></div></div>';
  el.stage.innerHTML=h;
  if(acc>=.8){ burst(120); beep("fan"); }
  paintProgress();
  var b=el.stage.querySelector(".rq-go"); try{ if(b) b.focus({preventScroll:true}); }catch(e){}
}
function xpHtml(){
  var lv=level(P.xp), pct=lv.next?Math.min(100,(P.xp-lv.from)/(lv.next-lv.from)*100):100;
  return '<p class="rq-psub">Level <b>'+esc(lv.name)+'</b> · <b>'+nf(P.xp)+'</b> Punkte insgesamt'+(lv.next?' · noch '+nf(lv.next-P.xp)+' bis <b>'+esc(LEVELS[lv.i+1][1])+'</b>':' · höchstes Level erreicht')+'</p><div class="rq-pbar"><i style="width:'+pct+'%"></i></div>';
}
function stars(rec){
  if(!rec||!rec.n) return 0; var a=rec.ok/rec.n;
  return rec.n>=8&&a>=.9?3:rec.n>=5&&a>=.8?2:rec.n>=3&&a>=.6?1:0;
}
function catRec(c){ var r={ok:0,n:0}; topics.forEach(function(t){ if(t.c===c&&P.c[t.t]){ r.ok+=P.c[t.t].ok; r.n+=P.c[t.t].n; } }); return r; }
function paintProgress(){
  if(el.info&&DN()){ var dn=el.info.querySelector(".gw-dn"); if(dn) dn.innerHTML=doneNote(); }
  el.progBox.innerHTML=xpHtml()+'<p class="rq-psub">Gespielte Runden: <b>'+P.rounds+'</b> · Rekord: <b>'+nf(P.best)+'</b> Punkte.</p>';
  function card(val,label,r,total){
    var s=stars(r), pct=r&&r.n?Math.round(r.ok/r.n*100):0;
    return '<button type="button" class="rq-tcard" data-c="'+esc(val)+'" aria-pressed="'+(S.cat===val?"true":"false")+'"><span class="rq-st" aria-label="'+s+' von 3 Sternen">'+"★".repeat(s)+"<u>"+"★".repeat(3-s)+"</u></span>"+esc(label)+'<small>'+(r&&r.n?r.ok+' von '+r.n+' richtig ('+pct+' %)':total+' Fragen · noch nicht geübt')+'</small><span class="rq-mb"><i style="width:'+pct+'%"></i></span></button>';
  }
  var h='<div class="rq-grid"><button type="button" class="rq-tcard" data-c="all" aria-pressed="'+(S.cat==="all"?"true":"false")+'"><b>Alle Themen gemischt</b><small>'+items.length+' Fragen</small></button></div>';
  cats.forEach(function(c){
    var ts=topics.filter(function(t){ return t.c===c; }).sort(function(a,b){ return a.t.localeCompare(b.t); });
    h+='<p class="rq-gh">'+esc(c)+'</p><div class="rq-grid">'+card("c:"+c,"Alles aus „"+c+"“",catRec(c),selN("c:"+c))+ts.map(function(t){ return card("t:"+t.t,t.t,P.c[t.t],topN[t.t]); }).join("")+'</div>';
  });
  el.grid.innerHTML=h;
  paintFlags();
}
function paintFlags(){
  if(!P.fl.length){ el.flags.innerHTML=""; return; }
  el.flags.innerHTML='<h3 class="rq-h3">Gemeldete Fragen</h3><p class="rq-flags">Du hast '+P.fl.length+' Frage'+(P.fl.length===1?"":"n")+' gemeldet: '+esc(P.fl.join(" | "))+'. <button type="button" class="rq-btn" data-act="copyflags" style="min-height:30px">Liste kopieren</button> <button type="button" class="rq-btn" data-act="clearflags" style="min-height:30px">Liste leeren</button></p>';
}
function saveProg(){ save(PROG_KEY,P); }

function onArenaClick(e){
  var f=e.target.closest("[data-full]"); if(f){ setFull(!isFull); return; }
  var b=e.target.closest("[data-act]"); if(!b) return; var a=b.getAttribute("data-act");
  if(a==="free") startRound(null,true); else if(a==="start") startRound(); else if(a==="roll") roll(b); else if(a==="due") startDue();
  else if(a==="retry"){ var m=R&&R.miss.slice(); if(m&&m.length) startRound(shuffle(m.map(makeQ))); }
  else if(a==="opt") resolve(parseInt(b.getAttribute("data-i"),10));
  else if(a==="hintFifty") hintFifty();
  else if(a==="next") next();
  else if(a==="quit"){ stopTimer(); if(R&&R.i>0&&!R.done){ R.tasks=R.tasks.slice(0,R.state==="fb"?R.i+1:R.i); if(R.state!=="fb"&&R.i===0){ R=null; paintStart(); return; } finish(); } else { R=null; paintStart(); } }
  else if(a==="sound"){ S.sound=!S.sound; save(SET_KEY,S); root.querySelectorAll('[data-act="sound"]').forEach(function(x){ x.setAttribute("aria-pressed",S.sound?"true":"false"); x.textContent="Ton: "+(S.sound?"an":"aus"); }); if(S.sound) beep("ok"); }
  else if(a==="menu"){ if(isFull) setFull(false); var c=root.querySelector("#rqSetCard"); c.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); try{ el.cat.focus({preventScroll:true}); }catch(x){} }
  else if(a==="sofa") sofaStart();
  else if(a==="sofaoff") sofaOff();
  else if(a==="sofapause") sofaPause();
  else if(a==="fullon") setFull(true);
  else if(a==="fulloff") setFull(false);
  else if(a==="flag"){ var q=R&&R.tasks[R.i]; if(q){ var v=q.item.topic+": "+q.item.q; if(P.fl.indexOf(v)<0){ P.fl.push(v); saveProg(); paintFlags(); } b.textContent="Gemerkt, danke!"; b.disabled=true; } }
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
    if(idx>=0){ var o=el.stage.querySelector('.rq-opt[data-i="'+idx+'"]'); if(o&&!o.disabled){ e.preventDefault(); resolve(idx); } }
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
      var pre=S.cat.slice(0,2), list=pre==="c:"?cats.slice():topics.map(function(t){ return t.t; }).filter(function(t,i,a){ return topN[t]>0&&a.indexOf(t)===i; }).sort(function(a,b){ return a.localeCompare(b); });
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
  var b=el.stage.querySelector("#rqSfBar"), c=el.stage.querySelector("#rqSfSec");
  if(b) b.style.width=(left/tot*100)+"%"; if(c) c.textContent=Math.ceil(left/1000);
  if(left<=0){ if(SF.phase==="q"){ SF.phase="a"; SF.t=Date.now(); sofaPaint(); } else sofaAdvance(); }
}
function sofaPaint(){
  var q=SF.tasks[SF.i]; if(!q) return; var it=q.item, rev=SF.phase==="a"; looseInfo();
  var h='<div class="rq-top"><span class="rq-badge">🛋 Sofa-Modus</span><span class="rq-badge rq-lf">'+esc(it.topic)+'</span>'
  +'<div class="rq-bar" aria-hidden="true"><i id="rqSfBar" style="width:100%"></i></div><span class="rq-prog" id="rqSfSecWrap"><span id="rqSfSec">'+(rev?SF_A:SF_Q)+'</span> s</span>'
  +'<div class="rq-tools"><button type="button" class="rq-btn" data-act="sofapause" aria-pressed="'+(SF.paused?"true":"false")+'">'+(SF.paused?"Weiter":"Pause")+'</button><button type="button" class="rq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isLabelFull()?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="rq-btn rq-go" data-act="sofaoff" style="min-height:36px;font-size:13.5px;padding:0 14px">Sofa-Modus beenden</button></div></div>'
  +'<p class="rq-task">'+(rev?"Die <b>richtige Antwort</b> ist markiert.":"Denk kurz nach: In <b>"+SF_Q+" Sekunden</b> kommt die Auflösung.")+'</p>'
  +'<div class="rq-q rq-sofa-q'+(rev?" rq-rev rq-good":"")+'" id="rqQ"><p class="rq-qt">'+esc(it.q)+'</p><div class="rq-opts">'
  +q.opts.map(function(o,i){ return '<div class="rq-opt'+(rev&&o.ok?" rq-ok":"")+'"><kbd>'+LETTERS[i]+'</kbd><span>'+esc(o.label)+'</span></div>'; }).join("")+'</div></div>';
  if(rev){ var ans=q.opts.filter(function(o){ return o.ok; })[0];
    h+='<div class="rq-sofa-ex"><b>'+esc(ans.label)+'</b>'+(it.ex?'<br>'+esc(it.ex):'')+linkHtml(it.topic)+'</div><div class="rq-gwi" id="rqGwi"></div>'; }
  h+='<p class="rq-keys">Du musst nichts anklicken. Zum Beenden: <b>Sofa-Modus beenden</b> oder <kbd>Esc</kbd>, zum Anhalten <kbd>Leertaste</kbd>.</p>';
  el.stage.innerHTML=h;
  if(rev) paintInfo(it);
}
function isLabelFull(){ return isFull; }
function sofaPause(){ if(!SF.on) return; if(window.GWPause) window.GWPause.clear(el.stage); if(SF.paused){ SF.paused=false; SF.t=Date.now()-(((SF.phase==="q"?SF_Q:SF_A)*1000)-SF.left); } else { SF.paused=true; var tot=(SF.phase==="q"?SF_Q:SF_A)*1000; SF.left=Math.max(0,tot-(Date.now()-SF.t)); } var bt=el.stage.querySelector('[data-act="sofapause"]'); if(bt){ bt.textContent=SF.paused?"Weiter":"Pause"; bt.setAttribute("aria-pressed",SF.paused?"true":"false"); } }
function sofaOff(){ sofaStop(); paintStart(); }
function getJson(u){ return fetch(u,{cache:"no-cache"}).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); }); }
function init(){
  root=document.getElementById(ROOT_ID);
  if(!root||built||loading) return;
  loading=true;
  root.innerHTML='<div class="rq-card" style="margin-top:0"><p class="rq-info">Das Recherche-Quiz wird geladen …</p></div>';
  Promise.all([getJson("research-quiz.json"),getJson("research-topics.json").catch(function(){ return []; }),getJson("research-info.json").catch(function(){ return null; })]).then(function(res){
    var d=res[0], rows=res[1]||[];
    RINFO=(res[2]&&res[2].d)||{}; try{ if(window.GWInfo) window.GWInfo.warm(); }catch(e){}
    topics=d.t; items=[]; cats=[]; catN={}; topN={};
    topics.forEach(function(t){ if(catN[t.c]==null){ catN[t.c]=0; cats.push(t.c); } topN[t.t]=0; });
    d.q.forEach(function(r,n){ var t=topics[r[0]]; if(!t) return; items.push({id:r[0]+"-"+n,topic:t.t,cat:t.c,q:r[1],opts:[r[2],r[3],r[4],r[5]],ex:r[6]||""}); topN[t.t]++; catN[t.c]++; });
    var want=[["Mini-Lesson","Lektion"],["Deep Research","Bericht"],["Facts & Statistics","Fakten"]];
    rows.forEach(function(r){ var name=r[0]; if(links[name]||!r[2]) return;
      var out=[]; want.forEach(function(w){ var f=r[2].filter(function(x){ return x[0]&&x[0].indexOf(w[0])>-1&&/^https?:/.test(x[1]); })[0]; if(f) out.push([w[1],f[1]]); });
      if(out.length) links[name]=out; });
    var s=load(SET_KEY); if(s&&typeof s==="object"){ ["cat","count","timer","sound"].forEach(function(k){ if(s[k]!=null) S[k]=s[k]; }); }
    if(S.cat!=="all"&&!(typeof S.cat==="string"&&((S.cat.slice(0,2)==="c:"&&catN[S.cat.slice(2)])||(S.cat.slice(0,2)==="t:"&&topN[S.cat.slice(2)]!=null)))) S.cat="all";
    if([5,10,15].indexOf(S.count)<0) S.count=10;
    if([0,20].indexOf(S.timer)<0) S.timer=0;
    S.sound=!!S.sound;
    var p=load(PROG_KEY);
    if(p&&typeof p==="object"&&p.v===1){
      P.xp=+p.xp||0; P.best=+p.best||0; P.rounds=+p.rounds||0; P.dn=p.dn?1:0;
      if(p.c&&typeof p.c==="object") Object.keys(p.c).forEach(function(k){ if(topN[k]!=null&&p.c[k]) P.c[k]={ok:+p.c[k].ok||0,n:+p.c[k].n||0}; });
      if(p.i&&typeof p.i==="object") Object.keys(p.i).forEach(function(k){ var a=p.i[k]; if(Array.isArray(a)) P.i[k]=[+a[0]||0,+a[1]||0]; });
      if(Array.isArray(p.fl)) P.fl=p.fl.filter(function(v){ return typeof v==="string"; }).slice(0,200);
    }
    built=true; loading=false; build(); if(window.GWDue&&window.GWDue.asked(ROUTE)) startDue();
  }).catch(function(){ loading=false; root.innerHTML='<p class="empty">Das Recherche-Quiz konnte nicht geladen werden. Bitte Seite neu laden.</p>'; });
}
function checkRoute(){ if(location.hash.slice(1).split("?")[0]===ROUTE){ if(built){ if(window.GWDue&&window.GWDue.asked(ROUTE)) startDue(); } else init(); } }
window.addEventListener("hashchange",checkRoute);
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",checkRoute); else checkRoute();

})();
