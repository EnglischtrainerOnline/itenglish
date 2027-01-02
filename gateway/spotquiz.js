(function(){
"use strict";
/* Satz-Check ("Spot the Correct Sentence"): Multiple-Choice-Spiel oben auf der Seite #fehler (Wurzel #xSQuiz, Klassen "sq-").
   Aufgebaut wie das Recherche-Quiz (rquiz.js), mit eigener Sofa-Modus-Kopie (SF_Q, SF_A).
   Daten: spot-quiz.json = {t:[{t:Thema,c:Bereich}],q:[[Themenindex,richtiger Satz,falsch1,falsch2,falsch3,Erklärung auf Deutsch]]}.
   Neue Zeilen in spot-quiz.json erscheinen automatisch. Die vier Sätze werden zur Laufzeit gemischt. */
var ROOT_ID="xSQuiz", ROUTE="fehler", SET_KEY="sqSet1", PROG_KEY="sqProg1";
var LEVELS=[[0,"Trainee"],[600,"Proofreader"],[1800,"Editor"],[3600,"Senior Editor"],[6000,"Language Pro"],[9000,"Grammar Architect"],[13000,"Sentence Master"]];
var S={cat:"all",count:10,timer:0,sound:false};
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
function catLabel(c){ if(c==="all") return "Alle Themen gemischt"; return c.slice(2); }
function inSel(it,c){ return c==="all"||(c.charAt(0)==="c"?it.cat===c.slice(2):it.topic===c.slice(2)); }
function selN(c){ return items.filter(function(it){ return inSel(it,c); }).length; }
function makeQ(it){ return {item:it,opts:shuffle(it.opts.map(function(l,i){ return {label:l,ok:i===0}; }))}; }
var CSS=""
+"#xSQuiz{--sq-bad:#FF7A7A;--sq-gold:#FFD166;margin-top:22px}"
+"#xSQuiz .sq-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;margin-top:16px}"
+"#xSQuiz .sq-set{display:grid;gap:14px;min-width:0}"
+"#xSQuiz .sq-row{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:flex-end;min-width:0}"
+"#xSQuiz .sq-f{display:flex;flex-direction:column;gap:6px;min-width:0;max-width:100%}"
+"#xSQuiz .sq-lab{font:600 12px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}"
+"#xSQuiz select.sq-sel{font:400 15px var(--body);min-height:44px;width:420px;max-width:100%;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text)}"
+"#xSQuiz select.sq-sel.sq-main{border:2px solid var(--accent);font-weight:600}"
+"#xSQuiz .sq-seg{display:inline-flex;flex-wrap:wrap;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:3px;gap:2px}"
+"#xSQuiz .sq-seg button{font:500 13.5px var(--body);min-height:36px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}"
+"#xSQuiz .sq-seg button:hover{color:var(--text)}"
+"#xSQuiz .sq-seg button[aria-pressed=true]{background:var(--surface2);color:var(--text);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xSQuiz .sq-btn{font:500 13.5px var(--body);min-height:36px;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:var(--surface2);color:var(--text);cursor:pointer}"
+"#xSQuiz .sq-btn:hover{border-color:var(--accent)}"
+"#xSQuiz .sq-btn[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}"
+"#xSQuiz .sq-btn.sq-go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600;min-height:46px;padding:0 22px;font-size:15.5px}"
+"#xSQuiz .sq-btn.sq-go:hover{filter:brightness(1.08)}"
+"#xSQuiz .sq-btn:disabled{opacity:.45;cursor:default}"
+"#xSQuiz .sq-info{margin:0;font-size:13.5px;color:var(--muted)}#xSQuiz .sq-info b{color:var(--text);font-weight:600}"
+"#xSQuiz h3.sq-h3{font:600 14px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:22px 0 8px}"
+"#xSQuiz .sq-arena{position:relative;scroll-margin-top:84px}"
+"#xSQuiz .sq-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}"
+"#xSQuiz .sq-stage{position:relative;padding:18px 16px 16px;background:var(--surface);border:1px solid var(--line);border-radius:14px;min-height:260px}"
+"#xSQuiz .sq-start{text-align:center;padding:22px 10px}"
+"#xSQuiz .sq-start h2{font:700 clamp(24px,4.6vw,38px)/1.1 var(--display);margin:0 0 8px;letter-spacing:.01em}"
+"#xSQuiz .sq-start h2 span{color:var(--accent);text-shadow:0 0 22px rgba(0,178,202,.45)}"
+"#xSQuiz .sq-start p{margin:0 auto 16px;max-width:64ch;color:var(--muted);font-size:15px}"
+"#xSQuiz .sq-start p b{color:var(--text)}"
+"#xSQuiz .sq-demo{max-width:640px;margin:0 auto 18px;text-align:left;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line)}"
+"#xSQuiz .sq-demo .sq-sent{font-size:clamp(16px,2.4vw,20px)}"
+"#xSQuiz .sq-demo .sq-opts{margin-top:10px;grid-template-columns:repeat(2,minmax(0,1fr))}"
+"#xSQuiz .sq-top{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}"
+"#xSQuiz .sq-badge{font:600 12.5px var(--mono);padding:5px 10px;border-radius:999px;border:1px solid var(--accent);color:var(--accent);white-space:nowrap}"
+"#xSQuiz .sq-badge.sq-lf{border-color:var(--line);color:var(--muted);white-space:normal}"
+"#xSQuiz .sq-prog{font:500 13px var(--mono);color:var(--muted);white-space:nowrap}"
+"#xSQuiz .sq-bar{flex:1 1 120px;height:6px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;min-width:80px}"
+"#xSQuiz .sq-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .3s}"
+"#xSQuiz .sq-tools{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}"
+"#xSQuiz .sq-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px}"
+"#xSQuiz .sq-stat{padding:9px 8px;border-radius:12px;background:var(--bg);border:1px solid var(--line);text-align:center;min-width:0}"
+"#xSQuiz .sq-stat b{display:block;font:500 clamp(20px,4.2vw,28px)/1.1 var(--mono);color:var(--accent);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
+"#xSQuiz .sq-stat span{display:block;margin-top:4px;font-size:12.5px;color:var(--muted)}"
+"#xSQuiz .sq-stat.sq-hot{border-color:var(--sq-gold)}#xSQuiz .sq-stat.sq-hot b{color:var(--sq-gold)}"
+"#xSQuiz .sq-stat.sq-bump b{animation:sqBump .35s ease-out}"
+"#xSQuiz .sq-task{margin:16px 0 8px;font-size:15px;color:var(--muted)}#xSQuiz .sq-task b{color:var(--text)}"
+"#xSQuiz .sq-tbar{height:5px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;margin:0 0 10px}#xSQuiz .sq-tbar i{display:block;height:100%;width:100%;background:var(--sq-gold)}"
+"#xSQuiz .sq-q{padding:16px 16px 14px;border-radius:12px;background:var(--bg);border:2px solid var(--accent);box-shadow:0 0 26px rgba(0,178,202,.14)}"
+"#xSQuiz .sq-q.sq-good{border-color:var(--ok);box-shadow:0 0 26px rgba(61,220,151,.2)}#xSQuiz .sq-q.sq-miss{border-color:var(--sq-bad);box-shadow:none}#xSQuiz .sq-q.sq-win{animation:sqWin .6s ease-out}#xSQuiz .sq-q.sq-shake{animation:sqShake .25s}"
+"#xSQuiz .sq-sent{font:500 clamp(18px,2.8vw,24px)/1.65 var(--mono);color:var(--text);overflow-wrap:anywhere}"
+"#xSQuiz .sq-gap{display:inline-block;min-width:4.2em;padding:0 .3em;margin:0 .1em;border-bottom:3px dashed var(--accent);color:transparent;text-align:center;vertical-align:baseline;user-select:none}"
+"#xSQuiz .sq-gap.sq-g2{min-width:2.4em}"
+"#xSQuiz .sq-gap.sq-fill{color:var(--ok);border-bottom:3px solid var(--ok);font-weight:500;user-select:text}"
+"#xSQuiz .sq-gap.sq-fillbad{color:var(--sq-bad);border-bottom-color:var(--sq-bad);text-decoration:line-through}"
+"#xSQuiz .sq-de{margin:10px 0 0;font-size:15px;color:var(--muted)}#xSQuiz .sq-de b{color:var(--text);font-weight:500}"
+"#xSQuiz .sq-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}"
+"#xSQuiz .sq-opt{display:flex;align-items:center;gap:12px;min-height:54px;padding:8px 14px;text-align:left;border-radius:12px;border:1px solid var(--line);border-bottom-width:3px;background:var(--surface2);color:var(--text);cursor:pointer;font:500 clamp(16px,2.3vw,19px)/1.3 var(--mono);min-width:0;overflow-wrap:anywhere}"
+"#xSQuiz .sq-opt kbd{flex:0 0 28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:var(--bg);border:1px solid var(--line);font:600 13px var(--mono);color:var(--accent)}"
+"#xSQuiz button.sq-opt:hover:not([disabled]){border-color:var(--accent);background:#1b2c3b}"
+"#xSQuiz .sq-opt.sq-ok{border-color:var(--ok);background:rgba(61,220,151,.12)}#xSQuiz .sq-opt.sq-ok kbd{background:var(--ok);color:#052014;border-color:var(--ok)}"
+"#xSQuiz .sq-opt.sq-bad{border-color:var(--sq-bad);background:rgba(255,122,122,.12)}#xSQuiz .sq-opt.sq-bad kbd{background:var(--sq-bad);color:#2a0808;border-color:var(--sq-bad)}"
+"#xSQuiz .sq-opt.sq-dim{opacity:.4}#xSQuiz .sq-opt.sq-gone{display:none}"
+"#xSQuiz .sq-opt[disabled]{cursor:default}"
+"#xSQuiz .sq-acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}"
+"#xSQuiz .sq-link{background:none;border:0;padding:6px 4px;margin-top:4px;color:var(--accent);font:500 14px var(--body);text-decoration:underline;text-underline-offset:3px;cursor:pointer}"
+"#xSQuiz .sq-fb{margin-top:14px;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line);border-left:4px solid var(--ok)}"
+"#xSQuiz .sq-fb.sq-bad{border-left-color:var(--sq-bad)}"
+"#xSQuiz .sq-fb h3{margin:0 0 6px;font:700 clamp(18px,3vw,22px) var(--display);color:var(--ok)}#xSQuiz .sq-fb.sq-bad h3{color:var(--sq-bad)}"
+"#xSQuiz .sq-fb h3 small{font:600 .62em var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-left:10px}"
+"#xSQuiz .sq-fb p{margin:6px 0 0;font-size:15px}"
+"#xSQuiz .sq-fb .sq-k{display:inline-block;min-width:150px;font:600 12px var(--display);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}"
+"#xSQuiz .sq-m{font-family:var(--mono);overflow-wrap:anywhere}#xSQuiz .sq-fb .sq-x{color:var(--sq-bad);text-decoration:underline wavy;text-underline-offset:3px}#xSQuiz .sq-fb .sq-y{color:var(--ok);font-weight:600}"
+"#xSQuiz .sq-next{margin:12px 0 0;font-size:13px;color:var(--muted)}#xSQuiz .sq-next kbd,#xSQuiz .sq-keys kbd{font:500 12px var(--mono);padding:2px 6px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--text)}"
+"#xSQuiz .sq-keys{margin:12px 0 0;font-size:12.5px;color:var(--muted)}"
+"#xSQuiz .sq-float{position:absolute;right:16px;top:-8px;z-index:3;pointer-events:none;white-space:nowrap;font:700 clamp(20px,3.6vw,30px) var(--display);color:var(--sq-gold);text-shadow:0 0 18px rgba(255,209,102,.55);animation:sqFloat 1.1s ease-out forwards}"
+"#xSQuiz .sq-float small{font:600 .55em var(--display);letter-spacing:.12em;color:var(--ok);margin-left:.6em}"
+"#xSQuiz .sq-res h2{font:700 clamp(22px,4vw,32px)/1.15 var(--display);margin:0 0 6px}#xSQuiz .sq-res h2 span{color:var(--accent)}"
+"#xSQuiz .sq-msg{margin:0 0 14px;font-size:16px;max-width:70ch}"
+"#xSQuiz .sq-big{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}"
+"#xSQuiz .sq-xp{margin-top:16px}#xSQuiz .sq-pbar{height:10px;margin:8px 0;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden}"
+"#xSQuiz .sq-pbar i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .5s}"
+"#xSQuiz .sq-psub{margin:0;font-size:13.5px;color:var(--muted)}#xSQuiz .sq-psub b{color:var(--text);font-weight:600}"
+"#xSQuiz .sq-again{margin:0;padding:0;list-style:none;display:grid;gap:8px}"
+"#xSQuiz .sq-again li{padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);font-size:13.5px;color:var(--muted);min-width:0;overflow-wrap:anywhere}"
+"#xSQuiz .sq-again li b{display:block;font:500 15.5px var(--mono);color:var(--text)}"
+"#xSQuiz .sq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}"
+"#xSQuiz .sq-tcard{display:block;width:100%;text-align:left;padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);color:var(--text);cursor:pointer;font:500 14px var(--body);min-width:0}"
+"#xSQuiz .sq-tcard:hover{border-color:var(--accent)}#xSQuiz .sq-tcard[aria-pressed=true]{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xSQuiz .sq-tcard .sq-st{float:right;letter-spacing:2px;color:var(--sq-gold);font-size:13px}#xSQuiz .sq-tcard .sq-st u{text-decoration:none;color:var(--line)}"
+"#xSQuiz .sq-tcard small{display:block;margin-top:3px;font:500 12px var(--mono);color:var(--muted)}"
+"#xSQuiz .sq-tcard .sq-mb{display:block;height:4px;margin-top:7px;border-radius:4px;background:var(--line);overflow:hidden}#xSQuiz .sq-tcard .sq-mb i{display:block;height:100%;background:var(--ok)}"
+"#xSQuiz .sq-flags{margin:10px 0 0;font-size:13px;color:var(--muted)}"
+"#xSQuiz .sq-fshint{display:block;width:100%;margin:0 0 12px;padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:rgba(0,178,202,.10);color:var(--text);font:700 16.5px/1.35 var(--body);text-align:center;cursor:pointer}#xSQuiz .sq-fshint span{color:var(--accent);margin-right:6px}#xSQuiz .sq-fshint:hover{background:var(--accent);color:var(--accent-ink)}#xSQuiz .sq-fshint:hover span{color:inherit}"
+"#xSQuiz .sq-arena.sq-full .sq-fshint{display:none}"
+"#xSQuiz .sq-fsbar{display:none}#xSQuiz .sq-arena:not(.sq-full):not(:has(.sq-start)) .sq-fsbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;margin:14px 0 0;padding-top:12px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)}#xSQuiz .sq-arena.sq-full .sq-fsbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;width:100%;max-width:1120px;margin:14px auto 0;font-size:12.5px;color:var(--muted)}"
+"#xSQuiz .sq-fsbar label{font:600 11px var(--display);letter-spacing:.1em;text-transform:uppercase}"
+"#xSQuiz select.sq-mini{width:auto;max-width:min(420px,80vw);min-height:36px;font-size:13.5px;padding:0 8px;background:transparent;color:var(--muted);border-color:var(--line);opacity:.85}#xSQuiz select.sq-mini:hover,#xSQuiz select.sq-mini:focus{opacity:1;color:var(--text)}"
+"#xSQuiz .sq-fsexit{display:none}#xSQuiz .sq-arena.sq-full .sq-fsexit{display:inline-flex;align-items:center;gap:8px;position:fixed;top:12px;right:14px;z-index:8;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid var(--accent);background:var(--surface);color:var(--text);font:700 15px var(--body);cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)}"
+"#xSQuiz .sq-fsexit span{color:var(--accent);font-size:17px}#xSQuiz .sq-fsexit kbd{font:500 12px var(--mono);padding:2px 7px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--muted)}"
+"#xSQuiz .sq-arena.sq-full{position:fixed;inset:0;z-index:1000;margin:0;background:radial-gradient(1200px 600px at 50% 0%,#0f2230 0%,var(--bg) 70%);overflow:auto;padding:clamp(10px,3vh,30px) clamp(8px,2vw,28px);display:flex;flex-direction:column}"
+"#xSQuiz .sq-arena.sq-full .sq-fx{position:fixed}"
+"#xSQuiz .sq-arena.sq-full .sq-stage{width:100%;max-width:1120px;margin:auto auto 0;background:transparent;border-color:transparent}#xSQuiz .sq-arena.sq-full .sq-fsbar{margin-bottom:auto}"
+"#xSQuiz .sq-arena.sq-full .sq-sent{font-size:clamp(20px,3vw,30px)}#xSQuiz .sq-arena.sq-full .sq-opt{min-height:62px;font-size:clamp(18px,2.5vw,23px)}"
+"@keyframes sqWin{0%{box-shadow:0 0 0 0 rgba(61,220,151,0)}30%{box-shadow:0 0 0 3px rgba(61,220,151,.55),0 0 46px rgba(0,178,202,.45)}100%{box-shadow:0 0 26px rgba(61,220,151,.2)}}"
+"@keyframes sqShake{0%,100%{transform:translateX(0)}30%{transform:translateX(-5px)}70%{transform:translateX(5px)}}"
+"@keyframes sqFloat{0%{opacity:0;transform:translateY(14px) scale(.7)}18%{opacity:1;transform:translateY(0) scale(1.12)}100%{opacity:0;transform:translateY(-46px) scale(1)}}"
+"@keyframes sqBump{0%{transform:scale(1)}40%{transform:scale(1.28)}100%{transform:scale(1)}}"
+"@media (max-width:720px){#xSQuiz .sq-opts{grid-template-columns:1fr}#xSQuiz .sq-demo .sq-opts{grid-template-columns:1fr}#xSQuiz .sq-stats,#xSQuiz .sq-big{grid-template-columns:repeat(2,1fr)}#xSQuiz .sq-card,#xSQuiz .sq-stage{padding:12px}#xSQuiz .sq-fb p .sq-k{display:block;min-width:0}#xSQuiz .sq-tools{margin-left:0}#xSQuiz select.sq-sel{width:100%}#xSQuiz .sq-f{width:100%}#xSQuiz .sq-keys{display:none}}"
+"@media (prefers-reduced-motion:reduce){#xSQuiz .sq-q.sq-win,#xSQuiz .sq-q.sq-shake,#xSQuiz .sq-stat.sq-bump b{animation:none}#xSQuiz .sq-float{display:none}#xSQuiz .sq-bar i,#xSQuiz .sq-pbar i{transition:none}}";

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
  isFull=!!on; el.arena.classList.toggle("sq-full",isFull); document.documentElement.style.overflow=isFull?"hidden":"";
  try{
    if(isFull){ var rq=el.arena.requestFullscreen||el.arena.webkitRequestFullscreen; if(rq){ var pr=rq.call(el.arena); if(pr&&pr.catch) pr.catch(function(){}); } }
    else if(document.fullscreenElement||document.webkitFullscreenElement){ var ex=document.exitFullscreen||document.webkitExitFullscreen; if(ex) ex.call(document); }
  }catch(e){}
  root.querySelectorAll("[data-full]").forEach(function(b){ b.setAttribute("aria-pressed",isFull?"true":"false"); b.textContent=isFull?"Vollbild beenden":"Vollbild"; });
}

var CSS2=""
+"#xSQuiz .sq-ex{margin:6px 0 0;font-size:15px}"
+"#xSQuiz .sq-lk{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}"
+"#xSQuiz .sq-lk a{display:inline-flex;align-items:center;min-height:36px;padding:0 12px;border-radius:8px;border:1px solid var(--line);background:var(--surface2);color:var(--accent);font:500 13.5px var(--body);text-decoration:none}"
+"#xSQuiz .sq-lk a:hover{border-color:var(--accent)}"
+"#xSQuiz .sq-qt{font:500 clamp(18px,2.8vw,24px)/1.4 var(--body);color:var(--text);margin:0;overflow-wrap:anywhere}"
+"#xSQuiz .sq-opt{font-family:var(--body);font-weight:500}"
+"#xSQuiz .sq-gh{margin:16px 0 8px;font:600 12.5px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--accent)}";
CSS2+="#xSQuiz .sq-sofa-q .sq-qt{font-size:clamp(20px,3.2vw,30px)}#xSQuiz .sq-sofa-q .sq-opt{cursor:default;min-height:62px;font-size:clamp(17px,2.4vw,22px)}"
+"#xSQuiz .sq-sofa-q.sq-rev .sq-opt:not(.sq-ok){opacity:.35}"
+"#xSQuiz .sq-sofa-tag{display:inline-block;font:600 12.5px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--accent);margin:0 0 8px}"
+"#xSQuiz .sq-sofa-ex{margin-top:14px;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line);border-left:4px solid var(--ok);font-size:clamp(15px,2vw,18px)}"
+"#xSQuiz .sq-sofa-ex b{color:var(--ok)}";
CSS+=CSS2;
CSS+="#xSQuiz{margin-top:0;margin-bottom:8px}#xSQuiz .sq-opts,#xSQuiz .sq-demo .sq-opts{grid-template-columns:1fr;margin-top:0}#xSQuiz .sq-opt{font-size:clamp(16px,2.2vw,19px)}#xSQuiz .sq-sofa-q .sq-opt{font-size:clamp(17px,2.4vw,23px)}#xSQuiz .sq-arena.sq-full .sq-opt{font-size:clamp(18px,2.4vw,24px)}#xSQuiz .sq-demo .sq-opt{font-size:15px;min-height:40px}";

/* ---------- Gelöste Fragen (geloest.js): jede Frage gibt nur einmal Punkte und kommt danach nicht wieder ---------- */
var FREE=false;
function DN(){ return window.GWDone; }
function qid(it){ var d=DN(); return d.id("Which sentence is correct?",it.opts[0]); }
function isDone(it){ return !!DN()&&DN().has(qid(it)); }
function taskId(q){ return qid(q.item); }
function openOf(pool){ return DN()?pool.filter(function(it){ return !isDone(it); }):pool; }
function selPool(){ return items.filter(function(it){ return inSel(it,S.cat); }); }
function fresh(q){ var d=DN(); if(R.free) return false; return d?d.add(taskId(q)):true; }
function doneNote(){ var d=DN(); if(!d) return ""; var p=selPool(); return " <b>"+d.of(p.length-openOf(p).length,p.length,"Aufgaben")+".</b> "+d.T.rule; }
function paintSolved(){
  var T=DN().T; R=null; SC("idle",el.stage);
  el.stage.innerHTML='<div class="sq-start"><h2>Alles <span>gelöst!</span></h2><p>'+T.allText+'</p><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center"><button type="button" class="sq-btn sq-go" data-act="menu">Anderes Thema wählen ↓</button>'+RB()+'<button type="button" class="sq-btn" data-act="free">'+T.free+'</button></div></div>';
  var b=el.stage.querySelector(".sq-go"); try{ if(b) b.focus({preventScroll:true}); }catch(e){}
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
  if(!document.getElementById("sqCss")){ var st=document.createElement("style"); st.id="sqCss"; st.textContent=CSS; document.head.appendChild(st); }
  var co=selOpts();
  function seg(key,opts){ return '<div class="sq-seg" data-seg="'+key+'">'+opts.map(function(o){ return '<button type="button" data-v="'+o[0]+'">'+o[1]+'</button>'; }).join("")+'</div>'; }
  root.innerHTML=''
  +'<div class="sq-arena" id="sqArena"><canvas class="sq-fx" aria-hidden="true"></canvas>'
  +'<button type="button" class="sq-fsexit" data-act="fulloff"><span aria-hidden="true">✕</span> Vollbild beenden <kbd>Esc</kbd></button>'
  +'<button type="button" class="sq-fshint" data-act="fullon"><span aria-hidden="true">⛶</span> Tipp: Wechsle in den Vollbildmodus für mehr Platz und Konzentration.</button>'
  +'<div class="sq-stage" id="sqStage" aria-live="polite"></div>'
  +'<div class="sq-fsbar"><label for="sqCatFs">Thema</label><select class="sq-sel sq-mini" id="sqCatFs">'+co+'</select>'+RB(1)+'<span id="sqFsNote" aria-live="polite"></span></div></div>'
  +'<div class="sq-card" id="sqSetCard" style="scroll-margin-top:84px"><h3 class="sq-h3" style="margin-top:0">Thema wählen</h3><div class="sq-set">'
  +  '<div class="sq-row"><div class="sq-f"><label class="sq-lab" for="sqCat">Was möchtest du üben?</label><select class="sq-sel sq-main" id="sqCat">'+co+'</select></div></div>'
  +  '<div class="sq-row">'
  +    '<div class="sq-f"><span class="sq-lab">Fragen pro Runde</span>'+seg("count",[["5","5"],["10","10"],["15","15"]])+'</div>'
  +    '<div class="sq-f"><span class="sq-lab">Zeitlimit pro Frage</span>'+seg("timer",[["0","Aus"],["20","20 Sekunden"]])+'</div>'
  +  '</div><p class="sq-info" id="sqInfo"></p></div></div>'
  +'<div class="sq-card"><h3 class="sq-h3" style="margin-top:0">Dein Fortschritt</h3><div id="sqProgBox"></div><div data-gwp="sq"></div>'
  +  '<h3 class="sq-h3">Deine Themen (antippen zum Üben)</h3><div id="sqGrid"></div><div id="sqFlags"></div></div>';
  el.arena=root.querySelector("#sqArena"); el.stage=root.querySelector("#sqStage"); FX.c=root.querySelector(".sq-fx");
  el.cat=root.querySelector("#sqCat"); el.catFs=root.querySelector("#sqCatFs"); el.info=root.querySelector("#sqInfo"); el.fsNote=root.querySelector("#sqFsNote");
  el.grid=root.querySelector("#sqGrid"); el.progBox=root.querySelector("#sqProgBox"); el.flags=root.querySelector("#sqFlags");
  el.cat.value=S.cat; el.catFs.value=S.cat;
  el.cat.addEventListener("change",function(){ S.cat=el.cat.value; liveChange(); });
  el.catFs.addEventListener("change",function(){ S.cat=el.catFs.value; liveChange(); });
  root.querySelectorAll(".sq-seg").forEach(function(sg){ sg.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; var k=sg.getAttribute("data-seg"), v=b.getAttribute("data-v"); S[k]=parseInt(v,10); settingsChanged(); }); });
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
function RB(m){ return window.GWRoll?window.GWRoll.btn({cls:m?"":"sq-btn",mini:!!m,label:"Zufallsthema",title:"Würfeln: zufälliges Thema, in dem noch Fragen offen sind"}):""; }
function roll(b){
  var G=window.GWRoll; if(!G) return;
  var v=G.pick("sq",G.vals(el.cat,function(v){ return v==="all"; }),S.cat,function(v){ return openOf(items.filter(function(it){ return inSel(it,v); })).length>0; }); if(v==null) return;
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
  root.querySelectorAll(".sq-seg").forEach(function(sg){ var k=sg.getAttribute("data-seg"); sg.querySelectorAll("button").forEach(function(b){ b.setAttribute("aria-pressed",String(S[k])===b.getAttribute("data-v")?"true":"false"); }); });
  el.info.innerHTML="<b>"+selN(S.cat)+" Aufgaben</b> in dieser Auswahl"+(S.cat==="all"?"":" ("+esc(catLabel(S.cat))+")")+". Du siehst vier Sätze, nur einer ist richtig formuliert. Danach bekommst du eine kurze Erklärung auf Deutsch. Aufgaben, die du noch nicht kannst, kommen häufiger dran.";
  el.info.innerHTML+='<span class="gw-dn">'+doneNote()+'</span>';
}
/* Spielwelt über der Frage: gamescenes.js */
function SC(e,d){ if(window.GWScene) window.GWScene.on("sq",e,d); }
/* Heute fällige Einträge (merke.js): Hinweis auf der Startseite und eigene Runde */
function dueItems(){ var by={}; items.forEach(function(it){ if(!by[it.id]) by[it.id]=it; }); return by; }
function dueBox(){ if(!window.GWDue) return ""; var by=dueItems(); return window.GWDue.box("sq",function(k){ return !!by[k]; },"sq-btn sq-go"); }
function startDue(){ var by=dueItems(), l=window.GWDue.list("sq",function(k){ return !!by[k]; }).slice(0,window.GWDue.ROUND).map(function(k){ var it=by[k]; return makeQ(it); }).filter(Boolean); if(l.length) startRound(l); }
function paintStart(){
  SC("idle",el.stage);
  var n=selN(S.cat), cnt=Math.min(S.count,n);
  el.stage.innerHTML=dueBox()+'<div class="sq-start"><h2>Satz-Check: <span>Spot the Correct Sentence</span></h2>'
  +'<p>Vier Sätze, nur <b>einer ist richtig formuliert</b>. Finde ihn! Es geht quer durch alles, was im IT-Englisch oft schiefgeht: Zeitformen, Gerund oder Infinitiv, Phrasal Verbs, Präpositionen, False Friends, Wortstellung, Fachwortschatz und mehr. Sammle Punkte, baue eine Serie auf und steige im Level auf. Nach jeder Antwort bekommst du eine <b>kurze Erklärung</b>. Keine Lust zu klicken? Im <b>Sofa-Modus</b> laufen die Sätze von selbst.</p>'
  +'<div class="sq-demo" aria-hidden="true"><div class="sq-opts">'
  +['I work in IT support since three years.','I have worked in IT support for three years.','I am working in IT support for three years ago.','I have worked in IT support since three years.'].map(function(t,i){ return '<span class="sq-opt"><kbd>'+LETTERS[i]+'</kbd>'+t+'</span>'; }).join("")+'</div></div>'
  +'<p style="margin-bottom:14px">Gewählt: <b>'+esc(catLabel(S.cat))+'</b> · '+n+' Sätze im Pool · '+cnt+' pro Runde'+(S.timer?' · '+S.timer+' Sekunden pro Frage':'')+'<br><button type="button" class="sq-link" data-act="menu">Thema ändern ↓</button></p>'
  +'<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center"><button type="button" class="sq-btn sq-go" data-act="start">Runde starten</button>'+RB()+'<button type="button" class="sq-btn" data-act="sofa" title="Die Sätze laufen von selbst: 12 Sekunden Frage, 12 Sekunden Auflösung. Für je 5 Minuten gibt es 10 Punkte">🛋 Sofa-Modus</button><button type="button" class="sq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="sq-btn" data-act="sound" aria-pressed="'+(S.sound?"true":"false")+'">Ton: '+(S.sound?"an":"aus")+'</button></div></div>';
}
function startRound(tasks,free){
  sofaStop();
  FREE=!!free&&!tasks;
  var t=tasks||makeTasks(S.count);
  if(!t.length&&!tasks&&!FREE&&DN()&&makeTasks(1,null,true).length){ paintSolved(); return; }
  if(!t.length){ el.stage.innerHTML='<div class="sq-start"><p>Für diese Auswahl gibt es noch keine Fragen. Wähle bitte ein anderes Thema.</p></div>'; return; }
  R={free:FREE,tasks:t,i:0,score:0,streak:0,best:0,ok:0,miss:[],hints:0,fifty:false,state:"ask",done:false,t0:0,picked:null};
  SC("start",t.length); paintTask();
}
function statHtml(){
  var lv=level(P.xp+R.score);
  return '<div class="sq-stats"><div class="sq-stat" id="sqS1"><b>'+nf(R.score)+'</b><span>Punkte</span></div><div class="sq-stat'+(R.streak>=3?" sq-hot":"")+'" id="sqS2"><b>'+R.streak+(R.streak>=3?" 🔥":"")+'</b><span>Serie</span></div><div class="sq-stat"><b>'+R.ok+' / '+R.i+'</b><span>Richtig</span></div><div class="sq-stat"><b style="font-size:clamp(14px,2.6vw,19px);line-height:1.5">'+esc(lv.name)+'</b><span>Level</span></div></div>';
}
function paintTask(){
  SC("ask");
  var q=R.tasks[R.i], it=q.item; R.state="ask"; R.hints=0; R.fifty=false; R.picked=null; R.t0=Date.now();
  var h='<div class="sq-top"><span class="sq-badge">Frage '+(R.i+1)+' / '+R.tasks.length+'</span><span class="sq-badge sq-lf">'+esc(it.topic)+'</span>'
  +'<div class="sq-bar"><i style="width:'+(R.i/R.tasks.length*100)+'%"></i></div>'
  +'<div class="sq-tools"><button type="button" class="sq-btn" data-act="sound" aria-pressed="'+(S.sound?"true":"false")+'">Ton: '+(S.sound?"an":"aus")+'</button><button type="button" class="sq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="sq-btn" data-act="quit">Runde beenden</button></div></div>'
  +statHtml()
  +'<p class="sq-task">Welcher Satz ist <b>richtig formuliert</b>?</p>'
  +(S.timer?'<div class="sq-tbar" aria-hidden="true"><i id="sqTb"></i></div>':'')
  +'<div class="sq-q" id="sqQ"><div class="sq-opts" id="sqOpts">'
  +q.opts.map(function(o,i){ return '<button type="button" class="sq-opt" data-act="opt" data-i="'+i+'"><kbd>'+LETTERS[i]+'</kbd><span>'+esc(o.label)+'</span></button>'; }).join("")
  +'</div><div class="sq-acts" id="sqHints"><button type="button" class="sq-btn" data-act="hintFifty">Tipp: 50:50 (−30 %)</button></div></div>'
  +'<div id="sqFbWrap"></div><p class="sq-keys">Tastatur: <kbd>1</kbd> bis <kbd>4</kbd> oder <kbd>A</kbd> bis <kbd>D</kbd> wählt eine Antwort, <kbd>H</kbd> 50:50, <kbd>Enter</kbd> weiter.</p>';
  el.stage.innerHTML=h;
  if(S.timer) startTimer();
}
function startTimer(rest){
  stopTimer(); var total=S.timer*1000, t0=Date.now()-(rest?Math.max(0,total-rest):0), bar=el.stage.querySelector("#sqTb");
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
  shuffle(wrong).slice(0,2).forEach(function(i){ var b=el.stage.querySelector('.sq-opt[data-i="'+i+'"]'); if(b){ b.classList.add("sq-gone"); b.disabled=true; } });
  var b=el.stage.querySelector('[data-act="hintFifty"]'); if(b) b.disabled=true;
}
function linkHtml(topic){
  var l=links[topic]; if(!l||!l.length) return "";
  return '<div class="sq-lk">'+l.map(function(x){ return '<a href="'+esc(x[1])+'" target="_blank" rel="noopener">'+esc(x[0])+' ↗</a>'; }).join("")+'</div>';
}
function resolve(i){
  if(!R||R.state!=="ask") return; stopTimer();
  var q=R.tasks[R.i], it=q.item, ok=i>=0&&q.opts[i]&&q.opts[i].ok, timeout=i<0, secs=(Date.now()-R.t0)/1000;
  R.state="fb"; R.picked=i;
  if(window.GWWort) GWWort.note(R,"",it.opts[0]);
  var pts=0, mult=1+0.1*Math.min(R.streak,10), speed=0;
  if(ok){
    var f=1-(R.fifty?.3:0);
    if(!R.hints) speed=Math.max(0,Math.round(40*(1-secs/15)));
    pts=Math.round((100*f+speed)*mult); if(!fresh(q)) pts=0; R.score+=pts; R.ok++; R.streak++; if(R.streak>R.best) R.best=R.streak;
  } else { R.streak=0; R.miss.push(it); }
  count(it,!!ok);
  var box=el.stage.querySelector("#sqQ"); box.classList.add(ok?"sq-good":"sq-miss"); box.classList.add(ok?"sq-win":"sq-shake");
  box.querySelectorAll(".sq-opt").forEach(function(b,k){ b.disabled=true; var o=q.opts[k]; if(o.ok) b.classList.add("sq-ok"); else if(k===i) b.classList.add("sq-bad"); else b.classList.add("sq-dim"); });
  var hb=box.querySelector("#sqHints"); if(hb) hb.remove();
  var last=R.i+1>=R.tasks.length, ans=q.opts.filter(function(o){ return o.ok; })[0];
  var fb='<div class="sq-fb'+(ok?"":" sq-bad")+'"><h3>'+(ok?(R.streak>=5?"Starke Serie!":"Richtig!"):timeout?"Zeit abgelaufen":"Nicht ganz")+(ok&&!pts?' <small>'+(R.free?'Wiederholung ohne Punkte':'schon gelöst · keine neuen Punkte')+'</small>':ok?' <small>+'+pts+' Punkte'+(mult>1?' · ×'+mult.toFixed(1):'')+(speed?' · Tempo-Bonus '+speed:'')+'</small>':'')+'</h3>'
  +'<p><span class="sq-k">Richtiger Satz</span><b class="sq-y">'+esc(ans.label)+'</b></p>'
  +(it.ex?'<p class="sq-ex"><span class="sq-k">Erklärung</span>'+esc(it.ex)+'</p>':'')
  +'<p class="sq-next"><button type="button" class="sq-btn sq-go" data-act="next" id="sqNext">'+(last?"Ergebnis ansehen":"Nächste Frage")+'</button> <button type="button" class="sq-link" data-act="flag">Diese Frage ist unklar oder falsch</button></p></div>';
  el.stage.querySelector("#sqFbWrap").innerHTML=fb;
  refreshStats(ok); SC("ans",!!ok);
  if(ok){ burst(R.streak>=5?60:28,box); beep("ok"); floatPts(pts,mult); } else beep("bad");
  var nb=el.stage.querySelector("#sqNext"); try{ if(nb) nb.focus({preventScroll:true}); }catch(e){}
}
function floatPts(pts,mult){
  if(!pts||reduced()) return; var q=el.stage.querySelector("#sqQ"); if(!q) return; var f=document.createElement("div"); f.className="sq-float"; f.innerHTML="+"+pts+(mult>1?"<small>×"+mult.toFixed(1)+"</small>":""); q.style.position="relative"; q.appendChild(f); setTimeout(function(){ if(f.parentNode) f.parentNode.removeChild(f); },1200);
}
function refreshStats(solved){
  var s=el.stage.querySelector(".sq-stats"); if(!s) return; var tmp=document.createElement("div"); tmp.innerHTML=statHtml(); s.innerHTML=tmp.firstChild.innerHTML;
  R.i++; var a=el.stage.querySelector(".sq-stat:nth-child(3) b"); if(a) a.textContent=R.ok+" / "+R.i; R.i--;
  if(solved){ var b=el.stage.querySelector("#sqS1"); if(b){ b.classList.add("sq-bump"); } }
}
function count(it,ok){
  var c=P.c[it.topic]||(P.c[it.topic]={ok:0,n:0}); c.n++; if(ok) c.ok++;
  var r=P.i[it.id]||(P.i[it.id]=[0,0]); var bad=r[1]>r[0]; r[1]++; if(ok) r[0]++; saveProg(); if(window.GWDue) window.GWDue.hit("sq",it.id,ok,bad);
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
  var msg=acc===1?"Alles richtig. Probiere jetzt ein anderes Thema oder die Mischung aus allen Bereichen.":acc>=.8?"Fast alles richtig. Schau dir unten die Fragen an, die noch nicht gepasst haben.":acc>=.5?"Die Hälfte sitzt schon. Wiederhole die Fehler gleich noch einmal, dann bleibt das Wissen im Kopf.":"Dieses Thema braucht noch etwas Übung. Lies die Erklärungen in Ruhe durch und versuche es noch einmal.";
  var h='<div class="sq-res"><h2>'+esc(head)+' <span>'+nf(R.score)+' Punkte</span></h2><p class="sq-msg">'+esc(msg)+(isBest?" <b>Neuer persönlicher Rekord!</b>":"")+(up?" <b>Level-Aufstieg: "+esc(after.name)+"!</b>":"")+'</p>'
  +'<div class="sq-big"><div class="sq-stat"><b>'+R.ok+' / '+n+'</b><span>Richtig</span></div><div class="sq-stat"><b>'+Math.round(acc*100)+' %</b><span>Genauigkeit</span></div><div class="sq-stat"><b>'+R.best+'</b><span>Längste Serie</span></div><div class="sq-stat"><b>'+nf(P.best)+'</b><span>Rekord</span></div></div>'
  +'<div class="sq-xp">'+xpHtml()+'</div>';
  if(R.miss.length){
    h+='<h3 class="sq-h3">Noch einmal ansehen</h3><ul class="sq-again">'+R.miss.map(function(it){ return '<li><b>✔ '+esc(it.opts[0])+'</b>'+esc(it.ex)+' · '+esc(it.topic)+'</li>'; }).join("")+'</ul>';
  }
  h+='<div class="sq-acts">'+(R.miss.length?'<button type="button" class="sq-btn sq-go" data-act="retry">Fehler wiederholen</button>':'')+'<button type="button" class="sq-btn'+(R.miss.length?"":" sq-go")+'" data-act="start">Neue Runde</button>'+RB()+'<button type="button" class="sq-btn" data-act="menu">Thema wechseln</button></div></div>';
  el.stage.innerHTML=h;
  if(acc>=.8){ burst(120); beep("fan"); }
  paintProgress();
  var b=el.stage.querySelector(".sq-go"); try{ if(b) b.focus({preventScroll:true}); }catch(e){}
}
function xpHtml(){
  var lv=level(P.xp), pct=lv.next?Math.min(100,(P.xp-lv.from)/(lv.next-lv.from)*100):100;
  return '<p class="sq-psub">Level <b>'+esc(lv.name)+'</b> · <b>'+nf(P.xp)+'</b> Punkte insgesamt'+(lv.next?' · noch '+nf(lv.next-P.xp)+' bis <b>'+esc(LEVELS[lv.i+1][1])+'</b>':' · höchstes Level erreicht')+'</p><div class="sq-pbar"><i style="width:'+pct+'%"></i></div>';
}
function stars(rec){
  if(!rec||!rec.n) return 0; var a=rec.ok/rec.n;
  return rec.n>=8&&a>=.9?3:rec.n>=5&&a>=.8?2:rec.n>=3&&a>=.6?1:0;
}
function catRec(c){ var r={ok:0,n:0}; topics.forEach(function(t){ if(t.c===c&&P.c[t.t]){ r.ok+=P.c[t.t].ok; r.n+=P.c[t.t].n; } }); return r; }
function paintProgress(){
  if(el.info&&DN()){ var dn=el.info.querySelector(".gw-dn"); if(dn) dn.innerHTML=doneNote(); }
  el.progBox.innerHTML=xpHtml()+'<p class="sq-psub">Gespielte Runden: <b>'+P.rounds+'</b> · Rekord: <b>'+nf(P.best)+'</b> Punkte.</p>';
  function card(val,label,r,total){
    var s=stars(r), pct=r&&r.n?Math.round(r.ok/r.n*100):0;
    return '<button type="button" class="sq-tcard" data-c="'+esc(val)+'" aria-pressed="'+(S.cat===val?"true":"false")+'"><span class="sq-st" aria-label="'+s+' von 3 Sternen">'+"★".repeat(s)+"<u>"+"★".repeat(3-s)+"</u></span>"+esc(label)+'<small>'+(r&&r.n?r.ok+' von '+r.n+' richtig ('+pct+' %)':total+' Fragen · noch nicht geübt')+'</small><span class="sq-mb"><i style="width:'+pct+'%"></i></span></button>';
  }
  var h='<div class="sq-grid"><button type="button" class="sq-tcard" data-c="all" aria-pressed="'+(S.cat==="all"?"true":"false")+'"><b>Alle Themen gemischt</b><small>'+items.length+' Fragen</small></button></div>';
  cats.forEach(function(c){
    var ts=topics.filter(function(t){ return t.c===c; }).sort(function(a,b){ return a.t.localeCompare(b.t); });
    h+='<p class="sq-gh">'+esc(c)+'</p><div class="sq-grid">'+card("c:"+c,"Alles aus „"+c+"“",catRec(c),selN("c:"+c))+ts.map(function(t){ return card("t:"+t.t,t.t,P.c[t.t],topN[t.t]); }).join("")+'</div>';
  });
  el.grid.innerHTML=h;
  paintFlags();
}
function paintFlags(){
  if(!P.fl.length){ el.flags.innerHTML=""; return; }
  el.flags.innerHTML='<h3 class="sq-h3">Gemeldete Fragen</h3><p class="sq-flags">Du hast '+P.fl.length+' Frage'+(P.fl.length===1?"":"n")+' gemeldet: '+esc(P.fl.join(" | "))+'. <button type="button" class="sq-btn" data-act="copyflags" style="min-height:30px">Liste kopieren</button> <button type="button" class="sq-btn" data-act="clearflags" style="min-height:30px">Liste leeren</button></p>';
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
  else if(a==="menu"){ if(isFull) setFull(false); var c=root.querySelector("#sqSetCard"); c.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); try{ el.cat.focus({preventScroll:true}); }catch(x){} }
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
    if(idx>=0){ var o=el.stage.querySelector('.sq-opt[data-i="'+idx+'"]'); if(o&&!o.disabled){ e.preventDefault(); resolve(idx); } }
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
  var b=el.stage.querySelector("#sqSfBar"), c=el.stage.querySelector("#sqSfSec");
  if(b) b.style.width=(left/tot*100)+"%"; if(c) c.textContent=Math.ceil(left/1000);
  if(left<=0){ if(SF.phase==="q"){ SF.phase="a"; SF.t=Date.now(); sofaPaint(); } else sofaAdvance(); }
}
function sofaPaint(){
  var q=SF.tasks[SF.i]; if(!q) return; var it=q.item, rev=SF.phase==="a";
  var h='<div class="sq-top"><span class="sq-badge">🛋 Sofa-Modus</span><span class="sq-badge sq-lf">'+esc(it.topic)+'</span>'
  +'<div class="sq-bar" aria-hidden="true"><i id="sqSfBar" style="width:100%"></i></div><span class="sq-prog" id="sqSfSecWrap"><span id="sqSfSec">'+(rev?SF_A:SF_Q)+'</span> s</span>'
  +'<div class="sq-tools"><button type="button" class="sq-btn" data-act="sofapause" aria-pressed="'+(SF.paused?"true":"false")+'">'+(SF.paused?"Weiter":"Pause")+'</button><button type="button" class="sq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isLabelFull()?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="sq-btn sq-go" data-act="sofaoff" style="min-height:36px;font-size:13.5px;padding:0 14px">Sofa-Modus beenden</button></div></div>'
  +'<p class="sq-task">'+(rev?"Der <b>richtige Satz</b> ist markiert.":"Welcher Satz ist richtig formuliert? Denk kurz nach: In <b>"+SF_Q+" Sekunden</b> kommt die Auflösung.")+'</p>'
  +'<div class="sq-q sq-sofa-q'+(rev?" sq-rev sq-good":"")+'" id="sqQ"><div class="sq-opts">'
  +q.opts.map(function(o,i){ return '<div class="sq-opt'+(rev&&o.ok?" sq-ok":"")+'"><kbd>'+LETTERS[i]+'</kbd><span>'+esc(o.label)+'</span></div>'; }).join("")+'</div></div>';
  if(rev){ var ans=q.opts.filter(function(o){ return o.ok; })[0];
    h+='<div class="sq-sofa-ex"><b>'+esc(ans.label)+'</b>'+(it.ex?'<br>'+esc(it.ex):'')+'</div>'; }
  h+='<p class="sq-keys">Du musst nichts anklicken. Zum Beenden: <b>Sofa-Modus beenden</b> oder <kbd>Esc</kbd>, zum Anhalten <kbd>Leertaste</kbd>.</p>';
  el.stage.innerHTML=h;
}
function isLabelFull(){ return isFull; }
function sofaPause(){ if(!SF.on) return; if(window.GWPause) window.GWPause.clear(el.stage); if(SF.paused){ SF.paused=false; SF.t=Date.now()-(((SF.phase==="q"?SF_Q:SF_A)*1000)-SF.left); } else { SF.paused=true; var tot=(SF.phase==="q"?SF_Q:SF_A)*1000; SF.left=Math.max(0,tot-(Date.now()-SF.t)); } var bt=el.stage.querySelector('[data-act="sofapause"]'); if(bt){ bt.textContent=SF.paused?"Weiter":"Pause"; bt.setAttribute("aria-pressed",SF.paused?"true":"false"); } }
function sofaOff(){ sofaStop(); paintStart(); }
function getJson(u){ return fetch(u,{cache:"no-cache"}).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); }); }
function init(){
  root=document.getElementById(ROOT_ID);
  if(!root||built||loading) return;
  loading=true;
  root.innerHTML='<div class="sq-card" style="margin-top:0"><p class="sq-info">Der Satz-Check wird geladen …</p></div>';
  Promise.all([getJson("spot-quiz.json"),Promise.resolve([])]).then(function(res){
    var d=res[0], rows=res[1]||[];
    topics=d.t; items=[]; cats=[]; catN={}; topN={};
    topics.forEach(function(t){ if(catN[t.c]==null){ catN[t.c]=0; cats.push(t.c); } topN[t.t]=0; });
    d.q.forEach(function(r,n){ var t=topics[r[0]]; if(!t) return; items.push({id:r[0]+"-"+n,topic:t.t,cat:t.c,q:r[1],opts:[r[1],r[2],r[3],r[4]],ex:r[5]||""}); topN[t.t]++; catN[t.c]++; });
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
  }).catch(function(){ loading=false; root.innerHTML='<p class="empty">Der Satz-Check konnte nicht geladen werden. Bitte Seite neu laden.</p>'; });
}
function checkRoute(){ if(location.hash.slice(1).split("?")[0]===ROUTE){ if(built){ if(window.GWDue&&window.GWDue.asked(ROUTE)) startDue(); } else init(); } }
window.addEventListener("hashchange",checkRoute);
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",checkRoute); else checkRoute();

})();
