(function(){
"use strict";
/* Tipptrainer: Tipp- und Rechtschreibtraining mit Begriffen aus dem Fachwortschatz (lexicon.json).
   Baut sich in #xTipp auf, sobald die Seite #tipptrainer geöffnet wird. Alle Klassen beginnen mit "tt-". */

var ROOT_ID="xTipp", ROUTE="tipptrainer", MAXLEN=30, BEST_KEY="ttBest1", SET_KEY="ttSet1";

/* ---------- Tastatur-Layouts: [Zeichen, Zeichen mit Shift] oder Sondertaste {k,l,w} ---------- */
function letters(s){ return s.split("").map(function(c){ return [c,c.toUpperCase()]; }); }
var LAYOUTS={
  de:{name:"QWERTZ",rows:[
    [["^","°"],["1","!"],["2","\""],["3","§"],["4","$"],["5","%"],["6","&"],["7","/"],["8","("],["9",")"],["0","="],["ß","?"],["´","`"],{k:"Backspace",l:"⌫",w:2}],
    [{k:"Tab",l:"Tab",w:1.5}].concat(letters("qwertzuiopü"),[["+","*"],{k:"Enter",l:"Enter",w:1.5}]),
    [{k:"CapsLock",l:"Caps",w:1.75}].concat(letters("asdfghjklöä"),[["#","'"],{k:"Enter2",l:"",w:1.25}]),
    [{k:"ShiftL",l:"Shift",w:1.25},["<",">"]].concat(letters("yxcvbnm"),[[",",";"],[".",":"],["-","_"],{k:"ShiftR",l:"Shift",w:2.75}]),
    [{k:"",l:"",w:4,gap:1},{k:" ",l:"Leertaste",w:7},{k:"",l:"",w:4,gap:1}]
  ]},
  us:{name:"QWERTY",rows:[
    [["`","~"],["1","!"],["2","@"],["3","#"],["4","$"],["5","%"],["6","^"],["7","&"],["8","*"],["9","("],["0",")"],["-","_"],["=","+"],{k:"Backspace",l:"⌫",w:2}],
    [{k:"Tab",l:"Tab",w:1.5}].concat(letters("qwertyuiop"),[["[","{"],["]","}"],["\\","|",1.5]]),
    [{k:"CapsLock",l:"Caps",w:1.75}].concat(letters("asdfghjkl"),[[";",":"],["'","\""],{k:"Enter",l:"Enter",w:2.25}]),
    [{k:"ShiftL",l:"Shift",w:2.25}].concat(letters("zxcvbnm"),[[",","<"],[".",">"],["/","?"],{k:"ShiftR",l:"Shift",w:2.75}]),
    [{k:"",l:"",w:4,gap:1},{k:" ",l:"Space",w:7},{k:"",l:"",w:4,gap:1}]
  ]}
};

var PRAISE_FAST=["Fast and flawless!","Lightning fast!","Quick and clean!","Speedy and spot on!"];
var PRAISE_CLEAN=["Perfect spelling!","Flawless!","Spot on!","Not a single typo!","Clean work!"];
var PRAISE_NEAR=["Nearly perfect!","So close!","Good recovery!","Well saved!"];
var PRAISE_DONE=["You got there!","Tricky one – done!","Good effort!","That one is hard – well done!"];
var ZONES=[[0,"Einsteiger"],[15,"Solide"],[30,"Flott"],[45,"Schnell"],[60,"Profi"]], GMAX=75;

var S={lfs:["LF1"],cat:"",len:"m",count:10,mode:"copy",layout:"de",guide:true,cs:true,sound:false,pick:"all",kind:"lex",g:"z:*",glf:"*",arena:"on"};
var PROG_KEY="ttProg1", P={v:1,m:{},h:{},gm:{},gh:{},n:{rounds:0,words:0,gaps:0},round:null};
var FX={c:null,ctx:null,p:[],raf:0,w:0,h:0}, FXC=["#00B2CA","#3DDC97","#FFD166","#E8F0F5","#7AE7F5"], AC=null, isFull=false, nativeFull=false;
var oneLang="en", fitT=0, PLUS_LFS=["LF1","LF2","LF3","LF4","LF5","LF6","LF7","LF8","LF9","LF10a","LF11a","LF12a","LF10b","LF11b","LF12b","BM","ZQ"], PLUS={}, INFO=null, DATA=null, root=null, built=false, loading=false;
var R=null;            /* laufende Runde */
var keyEls={}, charMap={}, el={};
var HIGH=0; /* Highscore vor Beginn der Runde, für die Anzeige in der Arena */
var prevVal="", peekT=0, nextT=0, flashT={};

function esc(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function now(){ return (window.performance&&performance.now)?performance.now():Date.now(); }
function reduced(){ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
function load(k){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch(e){ return null; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function fmt(n,d){ return n.toFixed(d==null?0:d).replace(".",","); }

/* Arena-Kulisse (tipparena.js): nur Meldungen, das Spiel läuft auch ohne sie. */
function AR(n,d){ try{ if(window.GWArena) window.GWArena.on(n,d); }catch(e){} }

/* ---------- Styles ---------- */
var CSS=""
+"#xTipp{--tt-bad:#FF7A7A;--tt-key:var(--surface2)}"
+"#xTipp .tt-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px}"
+"#xTipp .tt-set{display:grid;gap:14px}"
+"#xTipp .tt-row{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:flex-end}"
+"#xTipp .tt-f{display:flex;flex-direction:column;gap:6px;min-width:0;max-width:100%}#xTipp .tt-set,#xTipp .tt-row{min-width:0}#xTipp select.tt-sel{width:340px}"
+"#xTipp .tt-lab{font:600 12px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}"
+"#xTipp .tt-chips{display:flex;flex-wrap:wrap;gap:6px}"
+"#xTipp .tt-chip{font:500 13px var(--mono);min-height:36px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:var(--surface2);color:var(--text);cursor:pointer}"
+"#xTipp .tt-chip:hover{border-color:var(--accent)}"
+"#xTipp .tt-chip[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600}"
+"#xTipp .tt-seg{display:inline-flex;flex-wrap:wrap;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:3px;gap:2px}"
+"#xTipp .tt-seg button{font:500 13.5px var(--body);min-height:36px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}"
+"#xTipp .tt-seg button:hover{color:var(--text)}"
+"#xTipp .tt-seg button[aria-pressed=true]{background:var(--surface2);color:var(--text);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xTipp select.tt-sel{font:400 14px var(--body);min-height:40px;max-width:100%;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text)}"
+"#xTipp .tt-chk{display:inline-flex;align-items:center;gap:8px;font-size:14px;min-height:36px;cursor:pointer}"
+"#xTipp .tt-chk input{width:18px;height:18px;accent-color:var(--accent)}"
+"#xTipp .tt-info{margin:0;font-size:13.5px;color:var(--muted)}"
+"#xTipp .tt-info b{color:var(--text);font-weight:600}"
+"#xTipp .tt-stage{position:relative;margin-top:16px;padding:18px 16px 16px;background:var(--surface);border:1px solid var(--line);border-radius:14px}"
+"#xTipp .tt-stage.tt-focus{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xTipp .tt-top{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between}"
+"#xTipp .tt-prog{font:500 13px var(--mono);color:var(--muted)}"
+"#xTipp .tt-bar{flex:1 1 140px;height:6px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;min-width:100px}"
+"#xTipp .tt-bar i{display:block;height:100%;width:0;background:var(--accent);transition:width .25s}"
+"#xTipp .tt-wordbox{position:relative;margin-top:14px;min-height:132px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px 8px;border-radius:12px;background:var(--bg);border:1px solid var(--line);cursor:text;text-align:center}"
+"#xTipp .tt-inp{position:absolute;inset:0;width:100%;height:100%;opacity:0;border:0;padding:0;margin:0;font-size:16px;cursor:text;caret-color:transparent;background:transparent;color:transparent}"
+"#xTipp .tt-word{font:500 clamp(24px,5.2vw,44px)/1.25 var(--mono);letter-spacing:.02em;display:flex;flex-wrap:wrap;justify-content:center;gap:0 .55em;max-width:100%}"
+"#xTipp .tt-w{display:inline-flex;white-space:nowrap}"
+"#xTipp .tt-c{position:relative;display:inline-block;min-width:.62em;border-bottom:3px solid transparent;color:var(--text)}"
+"#xTipp .tt-c.tt-done{color:var(--ok)}"
+"#xTipp .tt-c.tt-cur{border-bottom-color:var(--accent)}"
+"#xTipp .tt-c.tt-hide{color:var(--muted)}"
+"#xTipp .tt-c.tt-hint{color:var(--accent)}"
+"#xTipp .tt-c.tt-err{border-bottom-color:var(--tt-bad);animation:ttShake .22s}"
+"#xTipp .tt-spc{align-self:flex-end;font:500 .5em var(--mono);color:var(--muted);border-bottom:3px solid transparent;padding:0 .1em .2em}"
+"#xTipp .tt-spc.tt-cur{border-bottom-color:var(--accent);color:var(--accent)}"
+"#xTipp .tt-spc.tt-done{color:var(--ok)}"
+"#xTipp .tt-de{font-size:15px;color:var(--muted);max-width:60ch}"
+"#xTipp .tt-de b{font-weight:500;color:var(--text)}"
+"#xTipp .tt-tap{position:absolute;left:50%;top:-14px;transform:translateX(-50%);pointer-events:none;font:600 13px var(--display);padding:6px 14px;border-radius:999px;background:var(--accent);color:var(--accent-ink);white-space:nowrap}"
+"#xTipp .tt-focus .tt-tap{display:none}"
+"#xTipp .tt-tools{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;pointer-events:none}#xTipp .tt-tools>*{pointer-events:auto}"
+"#xTipp .tt-btn{font:500 13.5px var(--body);min-height:36px;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:var(--surface2);color:var(--text);cursor:pointer}"
+"#xTipp .tt-btn:hover{border-color:var(--accent)}"
+"#xTipp .tt-btn.tt-go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600;min-height:44px;padding:0 20px;font-size:15px}"
+"#xTipp .tt-stats{margin-top:14px}#xTipp .tt-kb{margin-top:10px!important}#xTipp .tt-fb{min-height:26px;margin:10px 0 0;text-align:center;font:600 16px var(--display);color:var(--ok)}"
+"#xTipp .tt-fb.tt-soft{color:var(--accent)}"
+"#xTipp .tt-fb.tt-note{color:var(--muted);font:400 14px var(--body)}"
+"#xTipp .tt-caps{margin:8px 0 0;text-align:center;font-size:13.5px;color:var(--tt-bad)}"
+"#xTipp .tt-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px}"
+"#xTipp .tt-stat{padding:10px 8px;border-radius:12px;background:var(--bg);border:1px solid var(--line);text-align:center;min-width:0}"
+"#xTipp .tt-stat b{display:block;font:500 clamp(22px,4.6vw,30px)/1.1 var(--mono);color:var(--accent)}"
+"#xTipp .tt-stat span{display:block;margin-top:4px;font-size:12.5px;color:var(--muted)}"
+"#xTipp .tt-kb{margin:16px auto 0;max-width:780px;padding:8px;border-radius:12px;background:var(--bg);border:1px solid var(--line);display:grid;gap:clamp(2px,.6vw,5px);user-select:none}"
+"#xTipp .tt-kr{display:flex;gap:clamp(2px,.6vw,5px)}"
+"#xTipp .tt-k{flex:1 1 0;min-width:0;height:clamp(26px,6vw,48px);display:flex;align-items:center;justify-content:center;position:relative;border-radius:clamp(4px,1vw,8px);background:var(--tt-key);border:1px solid var(--line);color:var(--text);font:500 clamp(10px,2.2vw,16px) var(--mono);overflow:hidden;transition:background .12s,border-color .12s,transform .08s}"
+"#xTipp .tt-k.tt-sp{font-size:clamp(8px,1.6vw,12px);color:var(--muted)}"
+"#xTipp .tt-k.tt-void{visibility:hidden}"
+"#xTipp .tt-k small{position:absolute;top:1px;left:4px;font-size:.62em;color:var(--muted)}"
+"#xTipp .tt-k.tt-home::after{content:'';position:absolute;bottom:4px;left:50%;width:28%;height:2px;margin-left:-14%;border-radius:2px;background:var(--muted)}"
+"#xTipp .tt-k.tt-next{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent) inset;color:var(--accent)}"
+"#xTipp .tt-k.tt-down{transform:translateY(1px);background:var(--line)}"
+"#xTipp .tt-k.tt-hit{background:var(--ok);border-color:var(--ok);color:#04261A;box-shadow:none;transform:translateY(1px)}"
+"#xTipp .tt-k.tt-hit small,#xTipp .tt-k.tt-miss small{color:inherit}"
+"#xTipp .tt-k.tt-miss{background:var(--tt-bad);border-color:var(--tt-bad);color:#2B0707;box-shadow:none}"
+"#xTipp .tt-legend{display:flex;flex-wrap:wrap;gap:6px 16px;justify-content:center;margin:10px 0 0;font-size:12.5px;color:var(--muted)}"
+"#xTipp .tt-legend i{display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;margin-right:6px;border:1px solid var(--line)}"
+"#xTipp .tt-res{margin-top:0;scroll-margin-top:84px}"
+"#xTipp .tt-more>summary{cursor:pointer;font:600 12px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--accent);min-height:36px;display:flex;align-items:center;gap:8px;list-style:none}"
+"#xTipp .tt-more>summary::-webkit-details-marker{display:none}"
+"#xTipp .tt-more>summary::before{content:'+';font:500 16px var(--mono)}"
+"#xTipp .tt-more[open]>summary::before{content:'–'}"
+"#xTipp .tt-more .tt-set{margin-top:8px}"
+"#xTipp .tt-res h2{font:700 clamp(22px,4vw,30px)/1.15 var(--display);margin:0 0 6px}"
+"#xTipp .tt-res h2 span{color:var(--accent)}"
+"#xTipp .tt-msg{margin:0 0 14px;font-size:16px;max-width:70ch}"
+"#xTipp .tt-big{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}"
+"#xTipp .tt-gauge{margin:18px 0 4px}"
+"#xTipp .tt-gtrack{position:relative;height:14px;border-radius:999px;background:linear-gradient(90deg,#1b3a4a 0%,#0f6f80 40%,var(--accent) 70%,var(--ok) 100%);border:1px solid var(--line)}"
+"#xTipp .tt-gmark{position:absolute;top:-7px;width:4px;height:28px;margin-left:-2px;border-radius:2px;background:var(--text);box-shadow:0 0 0 2px var(--bg)}"
+"#xTipp .tt-gzones{position:relative;height:38px;margin-top:6px;font-size:12px;color:var(--muted)}"
+"#xTipp .tt-gzones span{position:absolute;top:0;white-space:nowrap;padding-left:5px;border-left:1px solid var(--line);line-height:1.35}"
+"#xTipp .tt-gzones span b{display:block;font:500 11.5px var(--mono);color:var(--muted)}"
+"#xTipp .tt-gzones span.tt-on{color:var(--text);font-weight:600;border-left-color:var(--accent)}"
+"#xTipp .tt-expl{margin:8px 0 0;font-size:13.5px;color:var(--muted);max-width:75ch}"
+"#xTipp .tt-again{margin:18px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}"
+"#xTipp .tt-again li{padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);font-size:13.5px;color:var(--muted);min-width:0;overflow-wrap:anywhere}"
+"#xTipp .tt-again li b{display:block;font:500 16px var(--mono);color:var(--text)}"
+"#xTipp .tt-again li em{font-style:normal;color:var(--tt-bad)}"
+"#xTipp h3.tt-h3{font:600 14px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:22px 0 0}"
+"#xTipp .tt-acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}"
+"#xTipp .tt-arena{position:relative}"
+"#xTipp .tt-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}"
+"#xTipp .tt-arena.tt-full{position:fixed;inset:0;z-index:1000;background:radial-gradient(1200px 600px at 50% 0%,#0f2230 0%,var(--bg) 70%);overflow:auto;padding:clamp(8px,2vh,22px) clamp(8px,2vw,28px);display:flex;flex-direction:column}"
+"#xTipp .tt-arena.tt-full .tt-fx{position:fixed}"
+"#xTipp .tt-arena.tt-full .tt-stage,#xTipp .tt-arena.tt-full .tt-res{width:100%;max-width:1180px;margin:auto}"
+"#xTipp .tt-arena.tt-full .tt-stage{background:transparent;border-color:transparent;box-shadow:none}"
+"#xTipp .tt-arena.tt-full .tt-kb{max-width:1100px}"
+"#xTipp .tt-arena.tt-full .tt-k{height:clamp(22px,min(4.8vh,8.5vw),58px);font-size:clamp(10px,min(2.3vh,3.2vw),20px)}#xTipp .tt-arena.tt-full .tt-k.tt-sp{font-size:clamp(8px,min(1.6vh,1.7vw),14px)}#xTipp .tt-arena.tt-full .tt-legend{display:none}"
+"#xTipp .tt-arena.tt-full .tt-word{font-size:clamp(26px,6vh,56px)}"
+"#xTipp .tt-arena.tt-full .tt-wordbox{min-height:clamp(100px,15vh,180px)}"
+"#xTipp .tt-fsbar{display:none;margin-top:10px;justify-content:center;align-items:center;gap:8px;font-size:12.5px;color:var(--muted)}"
+"#xTipp .tt-arena.tt-full .tt-fsbar{display:flex}"
+"#xTipp select.tt-mini{width:auto;max-width:min(420px,80vw);min-height:32px;font-size:13px;padding:0 8px;background:transparent;color:var(--muted);border-color:var(--line);opacity:.75}"
+"#xTipp select.tt-mini:hover,#xTipp select.tt-mini:focus{opacity:1;color:var(--text);border-color:var(--accent)}"
+"#xTipp select.tt-mini option{background:var(--surface);color:var(--text)}"
+"#xTipp .tt-ibox{display:none}"
+"#xTipp .tt-arena.tt-full .tt-ibox{display:block;margin-top:10px;padding:12px 16px;border-radius:12px;background:var(--surface);border:1px solid var(--line);border-left:4px solid var(--accent);text-align:left}"
+"#xTipp .tt-ihead{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;margin-bottom:6px}#xTipp .tt-iterm{margin-right:auto}#xTipp .tt-ilinks{display:flex;align-items:center;gap:8px;flex:0 0 auto}#xTipp .tt-ibox a.tt-iyt{display:inline-flex;align-items:center;justify-content:center;min-width:36px;min-height:32px;border-radius:8px;text-decoration:none}#xTipp .tt-ibox a.tt-iyt:hover{background:var(--surface2)}#xTipp .tt-ibox a.tt-imore{display:inline-flex;align-items:center;min-height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--accent);color:var(--accent);font:600 13px var(--body);text-decoration:none;white-space:nowrap}#xTipp .tt-ibox a.tt-imore:hover{background:var(--accent);color:var(--accent-ink)}"
+"#xTipp .tt-iterm{font:600 clamp(16px,2.4vh,20px) var(--display);color:var(--accent);overflow-wrap:anywhere}"
+"#xTipp .tt-iterm span{color:var(--text);font-weight:500}"
+"#xTipp .tt-imeta{font:500 12px var(--mono);color:var(--muted)}#xTipp .tt-imeta i{font-style:normal;margin-left:10px;opacity:.8}"
+"#xTipp .tt-icols{display:grid;grid-template-columns:1fr 1fr;gap:8px 28px}"
+"#xTipp .tt-ien{margin:0;font:400 calc(clamp(17px,2.35vh,21px)*var(--tt-s,1))/1.4 var(--body);color:var(--text)}"
+"#xTipp .tt-ide{margin:0;font:400 calc(clamp(16px,2.2vh,19px)*var(--tt-s,1))/1.4 var(--body);color:#B9C9D6}#xTipp .tt-ien .tt-ilab,#xTipp .tt-ide .tt-ilab{display:block;margin:0 0 2px}"
+"#xTipp .tt-iex{margin:6px 0 0;font:400 calc(clamp(15px,2.2vh,18px)*var(--tt-s,1))/1.4 var(--body);color:var(--muted)}"
+"#xTipp .tt-iex b{color:var(--text);font-weight:600}"
+"#xTipp .tt-ilab{font:600 11px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-right:8px}"
+"#xTipp .tt-ibox a{color:var(--accent);text-decoration:underline;font-size:14px;white-space:nowrap}"
+"#xTipp .tt-arena.tt-full .tt-de{display:none}"
+"#xTipp .tt-arena.tt-full .tt-wordbox{padding-top:10px;padding-bottom:10px;gap:8px}"
+"#xTipp .tt-arena.tt-full .tt-stats{margin-top:10px;gap:8px}"
+"#xTipp .tt-arena.tt-full .tt-stat{display:flex;align-items:baseline;justify-content:center;gap:10px;padding:7px 8px}"
+"#xTipp .tt-arena.tt-full .tt-stat b{font-size:clamp(18px,3vh,24px)}#xTipp .tt-arena.tt-full .tt-stat span{margin:0}"
+"#xTipp .tt-arena.tt-full .tt-fb{margin-top:8px}"
+"@media (max-width:720px){#xTipp .tt-icols{grid-template-columns:1fr}}"
+"#xTipp .tt-arena.tt-full{overflow:hidden;height:100vh;height:100dvh}"
+"#xTipp .tt-arena.tt-full .tt-stage{display:flex;flex-direction:column;justify-content:center;height:100%;min-height:0;margin:0 auto;padding:0}"
+"#xTipp .tt-arena.tt-full .tt-stage>*{flex:0 0 auto}"
+"#xTipp .tt-arena.tt-full .tt-stage>.tt-kb{width:100%;align-self:center}"
+"#xTipp .tt-arena.tt-full .tt-stage>.tt-ibox{flex:0 1 auto;min-height:0;overflow:hidden}"
+"#xTipp .tt-arena.tt-full .tt-stage>.tt-ibox.tt-scrolly{overflow-y:auto}"
+"#xTipp .tt-arena.tt-full .tt-res{max-height:100%;overflow:auto}"
+"#xTipp .tt-arena.tt-full.tt-loose{overflow:auto}"
+"#xTipp .tt-arena.tt-full.tt-loose .tt-stage{height:auto;justify-content:flex-start}"
+"#xTipp .tt-arena.tt-full.tt-loose .tt-stage>.tt-ibox{flex:0 0 auto;max-height:46vh;overflow-y:auto}"
+"#xTipp .tt-arena.tt-full .tt-stats{grid-template-columns:repeat(4,1fr) minmax(320px,2.6fr)}"
+"#xTipp .tt-arena.tt-full .tt-fsbar{margin:0;min-width:0}"
+"#xTipp .tt-arena.tt-full .tt-fsbar label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}"
+"#xTipp .tt-arena.tt-full .tt-fsbar select{flex:1 1 0;width:auto;min-width:0;max-width:none;min-height:100%}#xTipp #ttCat2:disabled{opacity:.55}"
+"#xTipp .tt-ilang{display:none;font:500 12.5px var(--body);min-height:28px;padding:0 10px;border-radius:999px;border:1px solid var(--accent);background:transparent;color:var(--accent);cursor:pointer}"
+"#xTipp .tt-ibox.tt-one .tt-ilang{display:inline-flex;align-items:center}"
+"#xTipp .tt-ibox.tt-one .tt-icols{grid-template-columns:1fr}"
+"#xTipp .tt-ibox.tt-one[data-lang=en] .tt-ide,#xTipp .tt-ibox.tt-one[data-lang=de] .tt-ien{display:none}"
+"#xTipp .tt-ibox.tt-one .tt-imeta i{display:none}"
+"@media (max-width:720px){#xTipp .tt-arena.tt-full .tt-stats{grid-template-columns:repeat(4,1fr)}#xTipp .tt-arena.tt-full .tt-fsbar{grid-column:1/-1}#xTipp .tt-arena.tt-full .tt-stat{flex-direction:column;align-items:center;gap:0;padding:4px 2px}#xTipp .tt-arena.tt-full .tt-stat span{font-size:10.5px}#xTipp .tt-arena.tt-full .tt-top{gap:6px}#xTipp .tt-arena.tt-full .tt-btn{min-height:32px;padding:0 10px;font-size:12.5px}#xTipp .tt-arena.tt-full .tt-fb{min-height:20px;font-size:14px;margin-top:6px}}"
+"#xTipp .tt-nav{position:absolute;top:50%;z-index:3;width:44px;height:44px;margin-top:-22px;border-radius:999px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:500 26px/1 var(--body);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0 0 3px}"
+"#xTipp .tt-nav-l{left:10px}#xTipp .tt-nav-r{right:10px}"
+"#xTipp .tt-nav:hover:not(:disabled){border-color:var(--accent);color:var(--accent)}"
+"#xTipp .tt-nav:disabled{opacity:.25;cursor:default}"
+"#xTipp .tt-wordbox{padding-left:60px;padding-right:60px}"
+"#xTipp .tt-wordbox.tt-review{border-style:dashed;border-color:var(--accent)}"
+"#xTipp .tt-wordbox.tt-review .tt-tap{display:none}"
+"@media (max-width:720px){#xTipp .tt-nav{width:36px;height:36px;margin-top:-18px;font-size:22px}#xTipp .tt-nav-l{left:4px}#xTipp .tt-nav-r{right:4px}#xTipp .tt-wordbox{padding-left:42px;padding-right:42px}}"
+"#xTipp .tt-fshint{display:block;width:100%;max-width:780px;margin:14px auto 0;padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:rgba(0,178,202,.10);color:var(--text);font:700 17.5px/1.35 var(--body);text-align:center;cursor:pointer}"
+"#xTipp .tt-fshint span{color:var(--accent);margin-right:6px}"
+"#xTipp .tt-fshint:hover{background:var(--accent);color:var(--accent-ink)}#xTipp .tt-fshint:hover span{color:inherit}"
+"#xTipp .tt-arena.tt-full .tt-fshint{display:none}"
+"@media (max-width:720px){#xTipp .tt-fshint{font-size:16px}}"
+"#xTipp .tt-pline{font-size:16px}#xTipp .tt-pline b{color:var(--accent)}"
+"#xTipp .tt-pbar{height:10px;margin:8px 0;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden}"
+"#xTipp .tt-pbar i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--ok));min-width:0;transition:width .3s}"
+"#xTipp .tt-psub{margin:0;font-size:13.5px;color:var(--muted)}#xTipp .tt-psub b{color:var(--text);font-weight:600}"
+"#xTipp textarea.tt-code{width:100%;margin:6px 0;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:500 13px/1.4 var(--mono);word-break:break-all;resize:vertical}"
+"#xTipp .tt-onlyfull{display:none}#xTipp .tt-arena.tt-full .tt-onlyfull{display:inline-flex;align-items:center}"
+"#xTipp .tt-btn[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}"
+"#xTipp .tt-wordbox.tt-win{animation:ttWin .6s ease-out}"
+"#xTipp .tt-wordbox.tt-gold{animation:ttGold .7s ease-out}"
+"#xTipp .tt-word.tt-pop .tt-c{animation:ttPop .42s cubic-bezier(.2,1.6,.4,1) both}"
+"#xTipp .tt-float{position:absolute;left:50%;top:-26px;z-index:3;pointer-events:none;white-space:nowrap;font:700 clamp(18px,3.4vw,28px) var(--display);color:#FFD166;text-shadow:0 0 18px rgba(255,209,102,.55);animation:ttFloat 1s ease-out forwards}"
+"#xTipp .tt-float small{font:600 .6em var(--display);letter-spacing:.12em;color:var(--ok);margin-left:.6em}"
+"#xTipp .tt-stat.tt-bump b{animation:ttBump .35s ease-out}"
+"#xTipp .tt-stat.tt-hot{border-color:#FFD166}#xTipp .tt-stat.tt-hot b{color:#FFD166}"
+"@keyframes ttWin{0%{box-shadow:0 0 0 0 rgba(61,220,151,.0);border-color:var(--ok)}30%{box-shadow:0 0 0 3px rgba(61,220,151,.55),0 0 46px rgba(0,178,202,.45)}100%{box-shadow:0 0 0 0 rgba(61,220,151,0)}}"
+"@keyframes ttGold{0%{border-color:#FFD166}30%{box-shadow:0 0 0 3px rgba(255,209,102,.7),0 0 70px rgba(255,209,102,.45)}100%{box-shadow:0 0 0 0 rgba(255,209,102,0)}}"
+"@keyframes ttPop{0%{transform:translateY(0) scale(1)}40%{transform:translateY(-.28em) scale(1.25);color:#fff;text-shadow:0 0 16px var(--ok)}100%{transform:none}}"
+"@keyframes ttFloat{0%{opacity:0;transform:translate(-50%,14px) scale(.7)}18%{opacity:1;transform:translate(-50%,0) scale(1.12)}100%{opacity:0;transform:translate(-50%,-46px) scale(1)}}"
+"@keyframes ttBump{0%{transform:scale(1)}40%{transform:scale(1.28)}100%{transform:scale(1)}}"
+"@media (prefers-reduced-motion:reduce){#xTipp .tt-wordbox.tt-win,#xTipp .tt-wordbox.tt-gold,#xTipp .tt-word.tt-pop .tt-c,#xTipp .tt-stat.tt-bump b{animation:none}#xTipp .tt-float{display:none}}"
+"#xTipp .tt-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}"
+"@keyframes ttShake{0%,100%{transform:translateX(0)}30%{transform:translateX(-4px)}70%{transform:translateX(4px)}}"
+"@media (max-width:720px){#xTipp .tt-big,#xTipp .tt-stats{grid-template-columns:repeat(2,1fr)}#xTipp .tt-card,#xTipp .tt-stage{padding:12px}#xTipp .tt-kb{padding:5px}#xTipp .tt-gzones span b{display:none}}"
+"@media (prefers-reduced-motion:reduce){#xTipp .tt-c.tt-err{animation:none}#xTipp .tt-k,#xTipp .tt-bar i{transition:none}}"
/* Grammatik-Lücken */
+"#xTipp .tt-kind{display:flex;justify-content:center;margin:0 0 12px}#xTipp .tt-kind .tt-seg button{min-height:40px;padding:0 16px;font-size:14.5px;font-weight:600}"
+"#xTipp .tt-gonly{display:none!important}#xTipp.tt-g .tt-gonly{display:revert!important}#xTipp.tt-g .tt-lexonly{display:none!important}"
+"#xTipp .tt-word.tt-sent{display:block;font:500 clamp(18px,3.1vw,29px)/1.6 var(--body);letter-spacing:0;max-width:44ch;overflow-wrap:anywhere}"
+"#xTipp .tt-arena.tt-full .tt-word.tt-sent{font-size:clamp(19px,4vh,36px);max-width:48ch}"
+"#xTipp .tt-gde{display:none}"
+"#xTipp .tt-arena.tt-full .tt-gde:not(:empty){display:block;max-width:min(100%,78ch);margin:0 auto;padding:5px 14px;border-radius:10px;background:rgba(185,201,214,.07);font:400 clamp(15.5px,2.6vh,22px)/1.35 var(--body);color:#D5E0E8;overflow-wrap:anywhere;text-wrap:balance}"
+"#xTipp .tt-gde .tt-ilab{font-size:10.5px;vertical-align:.12em}"
+"@media (max-height:620px),(max-width:720px){#xTipp .tt-arena.tt-full .tt-gde:not(:empty){font-size:15px;padding:3px 10px}}"
+"#xTipp .tt-gs{color:var(--text)}"
+"#xTipp .tt-gap{display:inline-flex;align-items:baseline;white-space:nowrap;margin:0 .22em;padding:0 .18em;font-family:var(--mono);border-radius:6px;background:rgba(0,178,202,.10)}"
+"#xTipp .tt-gap .tt-c{min-width:.66em;text-align:center}"
+"#xTipp .tt-gap .tt-c.tt-hide{border-bottom-color:var(--muted)}#xTipp .tt-gap .tt-c.tt-hide.tt-cur{border-bottom-color:var(--accent)}"
+"#xTipp .tt-gap .tt-spc{align-self:auto;font-size:.55em;padding:0 .25em}"
+"#xTipp .tt-ghint{font-size:clamp(14.5px,2.1vh,17px);color:var(--muted);max-width:64ch}#xTipp .tt-ghint b{color:var(--text);font-weight:600}"
+"#xTipp .tt-ghint .tt-opt{display:inline-block;margin:2px 3px;padding:2px 10px;border-radius:999px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:500 .95em var(--mono)}"
+"#xTipp .tt-ghint .tt-opt.tt-cut{opacity:.4;text-decoration:line-through}"
+"#xTipp .tt-gtip{font-size:clamp(14px,2vh,16px);color:var(--text);max-width:68ch;padding:8px 12px;border-radius:10px;border:1px dashed var(--accent);background:rgba(0,178,202,.07);text-align:left}"
+"#xTipp .tt-gtip b{color:var(--accent)}#xTipp .tt-gtip:empty,#xTipp.tt-g .tt-gtip:empty{display:none!important}"
+"#xTipp .tt-ig{margin:0;font:400 calc(clamp(15px,2.1vh,18px)*var(--tt-s,1))/1.4 var(--body);color:var(--text)}#xTipp .tt-ig+.tt-ig{margin-top:4px}#xTipp .tt-ig .tt-ilab{display:inline}"
+"#xTipp input.tt-gq{font:400 14px var(--body);min-height:40px;width:340px;max-width:100%;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text)}"
+"#xTipp .tt-again li b i{font-style:normal;color:var(--ok)}";

/* ---------- Daten ---------- */
function typable(t){ for(var i=0;i<t.length;i++){ if(!charMap[t.charAt(i)]) return false; } return true; }
function pool(){
  var out=[], seen={}, lim=S.len==="s"?8:(S.len==="m"?16:MAXLEN);
  (DATA.lfs||[]).forEach(function(lf){
    if(S.lfs.indexOf(lf.id)<0) return;
    (lf.cats||[]).forEach(function(c){
      if(S.lfs.length===1&&S.cat&&c.c!==S.cat) return;
      (c.t||[]).forEach(function(t){
        var w=String(t[0]||"").normalize("NFC").replace(/\s+/g," ").trim();
        if(w.length<3||w.length>lim||seen[w.toLowerCase()]||!typable(w)) return;
        seen[w.toLowerCase()]=1; out.push({t:w,d:String(t[1]||""),lf:lf.id,c:c.c,k:String(t[0]||""),hk:hsh(w)});
      });
    });
  });
  return out;
}
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), x=a[i]; a[i]=a[j]; a[j]=x; } return a; }

/* ---------- Grammatik-Lücken: Zeitformen (window.GWTense aus tensetrainer.js) und alle Grammatikthemen der Grammatik-Seite
   (window.GWGrammar aus index.html; Aufgaben aus grammar-ws.json, ergänzende Lückensätze aus grammar-gaps.json) ---------- */
function GM(){ return S.kind==="gram"; }
function mem(){ return GM()||S.mode==="mem"; }
function csOn(){ return S.cs&&!GM(); }
function pm(){ return GM()?P.gm:P.m; }
function ph(){ return GM()?P.gh:P.h; }
function GT(){ return window.GWTense||null; }
function GG(){ return window.GWGrammar||null; }
var GR=null, GRS=0, GCB=[], UC={}, GPC={k:"",v:[]}, GQ="";
function pad3(n){ return ("000"+n).slice(-3); }
function needUnits(){ return /^[ub]:/.test(S.g); }
function gramLoad(cb){
  if(GRS===2||GRS===3){ cb(); return; }
  GCB.push(cb); if(GRS===1) return; GRS=1;
  function gj(u){ return fetch(u).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }); }
  Promise.all([gj("grammar-ws.json"),gj("grammar-gaps.json").catch(function(){ return {u:{}}; })]).then(function(a){
    GR={}; var k;
    for(k in a[0].u) GR[k]=a[0].u[k].slice();
    for(k in a[1].u) GR[k]=(a[1].u[k]||[]).concat(GR[k]||[]);
    GRS=2;
  }).catch(function(){ GRS=3; }).then(function(){ GPC.k=""; var c=GCB; GCB=[]; c.forEach(function(f){ try{ f(); }catch(e){} }); });
}
/* Aus einer Aufgabe [Frage, richtig, falsch, falsch, falsch] wird ein Lückensatz: entweder hat die Frage schon genau eine Lücke,
   oder die vier Antwortsätze unterscheiden sich nur an einer Stelle. */
function gapRow(it){
  var q=it[0], opts=it.slice(1).map(function(x){ return String(x).replace(/[\u2018\u2019]/g,"'"); }), text="";
  if(typeof q==="string"){
    var m=q.match(/_{3,}/g); if(!m||m.length!==1) return null;
    text=q.replace(/^(?:Which|What|Choose|Complete|Fill)[^?:_]*[?:]\s+(?=.*_{3,})/i,"").replace(/_{3,}/,"@@");
  } else {
    var pmk=opts.map(function(x){ var k=/[.?!]+$/.exec(x); return k?k[0]:""; }); if(pmk.some(function(z){ return z!==pmk[0]; })) return null;
    var tk=opts.map(function(x,i){ return x.slice(0,x.length-pmk[i].length).split(" "); }), min=Math.min.apply(null,tk.map(function(t){ return t.length; })), a=0, b=0;
    while(a<min&&tk.every(function(t){ return t[a]===tk[0][a]; })) a++;
    while(b<min-a&&tk.every(function(t){ return t[t.length-1-b]===tk[0][tk[0].length-1-b]; })) b++;
    if(a+b<2) return null;
    var mids=tk.map(function(t){ return t.slice(a,t.length-b).join(" "); });
    if(mids.some(function(z){ return !z||z.split(" ").length>4; })) return null;
    var tail=""; while(/[,;:]$/.test(mids[0])&&mids.every(function(z){ return z.length>1&&z.slice(-1)===mids[0].slice(-1); })){ tail=mids[0].slice(-1)+tail; mids=mids.map(function(z){ return z.slice(0,-1); }); }
    text=tk[0].slice(0,a).concat(["@@"+tail],b?tk[0].slice(tk[0].length-b):[]).join(" ")+pmk[0]; opts=mids;
  }
  var nz=opts.map(function(o){ return o.replace(/\s+/g," ").trim().toLowerCase(); });
  if(opts.some(function(o,i){ return !nz[i]||o.length>MAXLEN||nz.indexOf(nz[i])!==i; })) return null;
  if(!typable(opts[0])) return null;
  return {text:text,ans:opts[0].replace(/\s+/g," ").trim(),opts:opts};
}
function unitRows(n){
  if(UC[n]) return UC[n];
  var o=[]; ((GR&&GR[n])||[]).forEach(function(it){ var g=gapRow(it); if(g) o.push({u:n,text:g.text,ans:g.ans,opts:g.opts,hk:hsh("u|"+n+"|"+g.text+"|"+g.ans)}); });
  UC[n]=o; return o;
}
function unitOf(n){ var G=GG(), u=null; if(G&&G.U) G.U.forEach(function(x){ if(x[0]===n) u=x; }); return u; }
function tenseIds(){
  var T=GT(); if(!T) return [];
  if(S.g==="z:*") return T.T.map(function(t){ return t.id; });
  if(S.g==="z:act"||S.g==="z:pas") return T.T.filter(function(t){ return t.v===(S.g==="z:act"?"a":"p"); }).map(function(t){ return t.id; });
  var id=S.g.slice(2); return T.by[id]?[id]:[];
}
function unitNos(){
  var G=GG(); if(!G||!G.U) return [];
  if(S.g.indexOf("u:")===0){ var n=parseInt(S.g.slice(2),10); return unitOf(n)?[n]:[]; }
  var b=(G.BK||[])[parseInt(S.g.slice(2),10)]; if(!b) return [];
  return G.U.filter(function(u){ return u[0]>=b[2]&&u[0]<=b[3]; }).map(function(u){ return u[0]; });
}
/* alle Lücken der Auswahl (leichte Einträge; der Satz selbst entsteht erst in gramItem) */
function gramPool(){
  var key=S.g+"|"+S.glf+"|"+GRS; if(GPC.k===key) return GPC.v;
  var out=[], T=GT();
  if(S.g.indexOf("z:")===0){
    if(T){ var lfs=T.lfs.map(function(l){ return l[0]; }); if(S.glf!=="*"&&T.bank[S.glf]) lfs=[S.glf];
      tenseIds().forEach(function(tid){ lfs.forEach(function(lf){ (T.bank[lf]||[]).forEach(function(it,i){ ["pos","neg"].forEach(function(f){ out.push({z:tid,lf:lf,i:i,f:f,hk:hsh("z|"+tid+"|"+lf+"|"+i+"|"+f)}); }); }); }); }); }
  } else if(GRS===2){ unitNos().forEach(function(n){ unitRows(n).forEach(function(r){ out.push(r); }); }); }
  GPC={k:key,v:out}; return out;
}
/* did not / didn't, will not / won't, cannot / can't: beide Schreibweisen zählen (außer die andere Form steht als falsche Auswahl da) */
function altForms(ans,block){
  var o=[], a=ans, m={};
  var c=a.replace(/\bwill not\b/i,"won't").replace(/\bcannot\b/i,"can't").replace(/\b(is|are|was|were|has|have|had|does|do|did|would|could|should)\s+not\b/i,"$1n't");
  var l=a.replace(/\bwon't\b/i,"will not").replace(/\bcan't\b/i,"cannot").replace(/\b(is|are|was|were|has|have|had|does|do|did|would|could|should)n't\b/i,"$1 not");
  (block||[]).forEach(function(x){ m[String(x).toLowerCase()]=1; });
  [c,l].forEach(function(x){ if(x!==a&&!m[x.toLowerCase()]&&o.indexOf(x)<0&&typable(x)) o.push(x); });
  return o;
}
function gramItem(d){
  var T=GT();
  if(d.z){
    if(!T) return null;
    var it=T.bank[d.lf][d.i], t=T.by[d.z]; if(!it||!t) return null;
    var tm=T.times[t.b], tx=tm[Math.floor(Math.random()*tm.length)], g=T.gen(it,d.z,d.f,tx);
    var subj=t.v==="p"?it[3]:it[0], vg=g.vg.join(" "), pre=subj+" "+vg+" ";
    if(g.plain.indexOf(pre)!==0||!typable(vg)) return null;
    return {t:vg,alts:altForms(vg),d:"",lf:d.lf,c:T.label(d.z),k:d.hk,hk:d.hk,hint:0,solved:false,
      g:{z:d.z,f:d.f,i:d.i,tm:tx,pre:subj.charAt(0).toUpperCase()+subj.slice(1)+" ",post:" "+g.plain.slice(pre.length)+".",verb:it[2]}};
  }
  var u=unitOf(d.u), parts=d.text.split("@@"), G=GG();
  return {t:d.ans,alts:altForms(d.ans,d.opts.slice(1)),d:"",lf:"",c:"Unit "+pad3(d.u)+" · "+(u?u[1]:""),k:d.hk,hk:d.hk,hint:0,solved:false,
    g:{u:d.u,pre:parts[0],post:parts[1]||"",opts:shuffle(d.opts.slice()),cut:[],lv:(G&&G.lv)?G.lv(d.u):""}};
}
function gramSelect(){
  var all=shuffle(gramPool().slice()), list=all, out=[];
  if(S.pick==="hard") list=all.filter(function(x){ return P.gh[x.hk]; });
  else if(S.pick==="new"){ var a=[], b=[]; all.forEach(function(x){ (P.gm[x.hk]?b:a).push(x); }); list=a.concat(b); }
  for(var i=0;i<list.length&&out.length<S.count;i++){ var it=gramItem(list[i]); if(it) out.push(it); }
  return out;
}
function gramName(v){
  var T=GT(), G=GG(); v=v||S.g;
  if(v==="z:*") return "Alle Zeitformen gemischt";
  if(v==="z:act") return "Alle Zeitformen im Aktiv";
  if(v==="z:pas") return "Alle Zeitformen im Passiv";
  if(v.indexOf("z:")===0) return T&&T.by[v.slice(2)]?T.label(v.slice(2)):"Zeitform";
  if(v.indexOf("b:")===0){ var b=G&&G.BK&&G.BK[parseInt(v.slice(2),10)]; return b?("Alle Themen: "+b[0]+" ("+b[1]+")"):"Grammatik"; }
  var u=unitOf(parseInt(v.slice(2),10)); return u?("Unit "+pad3(u[0])+" · "+u[1]):"Grammatik";
}
/* Auswahlliste: jede Zeitform und jedes Grammatikthema einzeln, mit Suchfilter (Wort oder Nummer) */
function gramOpts(q){
  var T=GT(), G=GG(), h="", f=String(q||"").toLowerCase().trim();
  function o(v,l){ return (!f||l.toLowerCase().indexOf(f)>-1||v===S.g)?'<option value="'+esc(v)+'"'+(v===S.g?" selected":"")+'>'+esc(l)+'</option>':""; }
  function grp(l,x){ return x?'<optgroup label="'+esc(l)+'">'+x+'</optgroup>':""; }
  if(T){
    h+=grp("Zeitformen · gemischt",o("z:*","Alle 22 Zeitformen gemischt")+o("z:act","Alle 13 Zeitformen im Aktiv")+o("z:pas","Alle 9 Zeitformen im Passiv"));
    h+=grp("Zeitformen · Aktiv",T.T.filter(function(t){ return t.v==="a"; }).map(function(t){ return o("z:"+t.id,t.n); }).join(""));
    h+=grp("Zeitformen · Passiv",T.T.filter(function(t){ return t.v==="p"; }).map(function(t){ return o("z:"+t.id,t.n+" (Passiv)"); }).join(""));
  }
  if(G&&G.U) (G.BK||[]).forEach(function(b,bi){
    h+=grp("Grammatik · "+b[0]+" · "+b[1]+" · Units "+pad3(b[2])+"–"+pad3(Math.min(b[3],G.U[G.U.length-1][0])),
      o("b:"+bi,"Alle Themen in "+b[0]+" gemischt")+G.U.filter(function(u){ return u[0]>=b[2]&&u[0]<=b[3]; }).map(function(u){ return o("u:"+u[0],pad3(u[0])+" · "+u[1]+(G.lv?" · "+G.lv(u[0]):"")); }).join(""));
  });
  return h;
}
function gramOrder(){ var T=GT(), G=GG(), o=[]; if(T) T.T.forEach(function(t){ o.push("z:"+t.id); }); if(G&&G.U) G.U.forEach(function(u){ o.push("u:"+u[0]); }); return o; }
function fullSent(w){ return w.g.pre+w.t+w.g.post; }
function optLabel(x){ return x==="-"?"- (kein Wort)":x; }
function hintHtml(w){
  var g=w.g, T=GT();
  if(g.z){ var t=T&&T.by[g.z]; return 'Verb: <b>'+esc(g.verb)+'</b> · Zeitform: <b>'+esc(t?t.n:"")+'</b>'+(t&&t.v==="p"?' · <b>Passiv</b>':'')+(g.f==="neg"?' · <b>verneint (not)</b>':''); }
  return 'Zur Auswahl: '+g.opts.map(function(x){ return '<span class="tt-opt'+(g.cut.indexOf(x)>-1?" tt-cut":"")+'">'+esc(optLabel(x))+'</span>'; }).join(" ");
}
function paintHint(){
  if(!el.gh) return;
  var w=GM()&&R&&R.state!=="empty"?curItem():null;
  el.gh.innerHTML=w&&w.g?hintHtml(w):"";
  el.gt.innerHTML=w&&w.g&&w.tip&&!reviewing()?w.tip:"";
  if(el.tipB){ var cur=w&&!reviewing()&&R.state==="run"; el.tipB.disabled=!cur||w.hint>=3||w.solved; el.tipB.textContent="💡 Tipp"+(w&&w.hint?" ("+w.hint+"/3)":""); el.solveB.disabled=!cur||w.solved; }
}
function revealSome(w,fn){ for(var i=R.pos;i<w.t.length;i++){ if(w.t.charAt(i)!==" "&&fn(i)) R.revealed[i]=1; } }
/* Tipps in drei Stufen; jeder Tipp kostet Punkte, und die Lücke zählt nicht mehr als „fehlerfrei“ */
function tip(){
  if(!GM()||!R||R.state!=="run"||reviewing()) return;
  var w=R.items[R.i]; if(!w||!w.g||w.hint>=3||w.solved) return;
  w.hint++; w.peek++;
  var T=GT(), n=w.t.split(" ").length, cnt="Die Lösung hat <b>"+n+(n===1?" Wort":" Wörter")+"</b>.";
  if(w.hint===1){
    if(w.g.z&&T&&T.formula){ var inf=(T.info||{})[T.by[w.g.z].b]||{}; w.tip="<b>Tipp 1 · Bauplan:</b> "+esc(T.formula(w.g.z,w.g.f))+(inf.use?"<br><b>Verwendung:</b> "+esc(inf.use):"")+"<br>"+cnt; }
    else if(w.g.opts){ w.g.cut=w.g.opts.filter(function(x){ return x.toLowerCase()!==w.t.toLowerCase()&&w.alts.concat([w.t]).map(function(y){ return y.toLowerCase(); }).indexOf(x.toLowerCase())<0; }).slice(0,2); w.tip="<b>Tipp 1:</b> Zwei falsche Formen sind jetzt durchgestrichen. "+cnt; }
    else w.tip="<b>Tipp 1:</b> "+cnt;
  } else if(w.hint===2){
    revealSome(w,function(i){ return i===0||w.t.charAt(i-1)===" "; });
    w.tip="<b>Tipp 2:</b> Der erste Buchstabe "+(n===1?"des Wortes":"jedes Wortes")+" ist jetzt sichtbar. "+cnt;
  } else {
    var k=0; revealSome(w,function(i){ return (k++)%2===0; });
    w.tip="<b>Tipp 3:</b> Jetzt siehst du jeden zweiten Buchstaben. Wenn du nicht weiterkommst, klicke auf „Lösung zeigen“.";
  }
  paintWord(); paintHint(); el.inp.focus();
}
function solve(){
  if(!GM()||!R||R.state!=="run"||reviewing()) return;
  var w=R.items[R.i]; if(!w||!w.g||w.solved) return;
  w.solved=true; w.peek++; R.masked=false;
  w.tip="<b>Lösung:</b> "+esc(w.g.pre)+"<b>"+esc(w.t)+"</b>"+esc(w.g.post)+"<br>Tippe die Lösung jetzt einmal selbst ab, dann geht es weiter. Diese Lücke kommt unter „Meine Fehler“ noch einmal.";
  paintWord(); paintHint(); el.inp.focus();
}
/* ---------- Deutsche Übersetzung des ganzen Lückensatzes (nur im Vollbild, #ttGde unter dem Satz) ----------
   Zeitformen: tense-de.json = {verbs:{Infinitiv:[3. Person Präsens, Präteritum, Partizip II, trennbare Vorsilbe]},
   times:{Zeitform:{englische Zeitangabe:[Adverbial, Häufigkeit/Dauer, Nebensatz am Ende]}},
   bank:{Lernfeld:[[Subjekt, s|p, von-Angabe, Verb, Objekt im Akkusativ, Objekt im Nominativ (leer = gleich), s|p, verneintes unbestimmtes Objekt]]}},
   gleiche Reihenfolge wie BANK in tensetrainer.js. Verben auf -ieren brauchen keinen Eintrag.
   Grammatikthemen: gramde-<Bereich 0–5>.json = {d:{<hk der Lücke>:"deutscher Satz"}}; fehlt die Datei oder der Eintrag, bleibt die Zeile leer. */
var TDE=null, TDES=0, GDE={};
function deJson(u,ok,fail){ fetch(u).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).then(ok).catch(fail); }
function tenseDe(lf,i,tid,form,time){
  var D=TDE, T=GT(), t=T&&T.by[tid]; if(!D||!t) return "";
  var it=(D.bank[lf]||[])[i], tm=(D.times[t.b]||{})[time]; if(!it||!tm) return "";
  var inf=it[3], v=D.verbs[inf]||(/ieren$/.test(inf)?[inf.slice(0,-2)+"t",inf.slice(0,-2)+"te",inf.slice(0,-2)+"t",""]:null); if(!v) return "";
  var pas=t.v==="p", neg=form==="neg", b=t.b, pl=(pas?it[6]:it[1])==="p", pfx=v[3]||"";
  var pres=pl?(pfx?inf.slice(pfx.replace(/ /g,"").length):inf):v[0], prat=pl?v[1]+(/e$/.test(v[1])?"n":"en"):v[1], pp=v[2], wd=pl?"werden":"wird", fin, end;
  if(pas){
    if(b==="ps"||b==="pc"||b==="gt"){ fin=wd; end=pp; }
    else if(b==="pas"||b==="pac"){ fin=pl?"wurden":"wurde"; end=pp; }
    else if(b==="pp"){ fin=pl?"sind":"ist"; end=pp+" worden"; }
    else if(b==="pap"){ fin=pl?"waren":"war"; end=pp+" worden"; }
    else if(b==="fs"){ fin=wd; end=pp+" werden"; }
    else if(b==="fp"){ fin=wd; end=pp+" worden sein"; }
    else return "";
  } else {
    if(b==="ps"||b==="pc"||b==="gt"||b==="ppc"){ fin=pres; end=pfx; }
    else if(b==="pas"||b==="pac"){ fin=prat; end=pfx; }
    else if(b==="pp"){ fin=pl?"haben":"hat"; end=pp; }
    else if(b==="pap"||b==="papc"){ fin=pl?"hatten":"hatte"; end=pp; }
    else if(b==="fs"||b==="fc"||b==="fpc"){ fin=wd; end=inf; }
    else if(b==="fp"){ fin=wd; end=pp+" haben"; }
    else return "";
  }
  var a=tm[0], f=tm[1], c=tm[2], run=(b==="pac"||b==="fc")?"gerade":"", dur=b==="ppc"||b==="papc"||b==="fpc", mid;
  if(pas) mid=neg?[a,run,dur?"noch":"","nicht",f,it[2]]:[a,run,dur?"schon":"",f,it[2]];
  else if(!neg) mid=[a,run,dur?"schon":"",f,it[4]];
  else if(it[7]) mid=[a,run,f,it[7]];
  else mid=[it[4],a,run,dur?"noch":"","nicht",f];
  var s=[pas?(it[5]||it[4]):it[0],fin].concat(mid,[end]).filter(Boolean).join(" ");
  return s.charAt(0).toUpperCase()+s.slice(1)+(c?", "+c:"")+".";
}
function areaOf(n){ var G=GG(), k=-1; if(G&&G.BK) G.BK.forEach(function(b,i){ if(n>=b[2]&&n<=b[3]) k=i; }); return k; }
function deText(w){
  if(!w||!w.g) return "";
  if(w.g.z){
    if(!TDES){ TDES=1; deJson("tense-de.json",function(x){ TDE=x; TDES=2; paintDe(); },function(){ TDES=3; }); }
    return (TDES===2&&w.g.tm&&w.g.i!=null)?tenseDe(w.lf,w.g.i,w.g.z,w.g.f,w.g.tm):"";
  }
  var k=areaOf(w.g.u); if(k<0) return "";
  if(GDE[k]===undefined){ GDE[k]=null; deJson("gramde-"+k+".json",function(x){ GDE[k]=(x&&x.d)||{}; paintDe(); },function(){ GDE[k]={}; }); }
  return (GDE[k]&&GDE[k][w.hk])||"";
}
function paintDe(){
  if(!el.gde) return;
  var w=(isFull&&GM()&&R&&R.state!=="empty")?curItem():null, t=deText(w), h=t?'<span class="tt-ilab">Deutsch</span> '+esc(t):"";
  if(el.gde.innerHTML!==h){ el.gde.innerHTML=h; if(isFull) fitSoon(); }
}
function gramLabelDe(w){ return esc(w.c)+(w.g.lv?" · "+esc(w.g.lv):"")+(w.lf?" · "+esc(w.lf):""); }
function gramEx(w){ var T=GT(), G=GG(); if(w.g.z) return T&&T.ex?T.ex(w.g.z):""; var u=unitOf(w.g.u); return u&&G&&G.ex?G.ex(u):""; }
function gramYt(w){ var T=GT(), q; if(w.g.z){ var t=T&&T.by[w.g.z]; q=(t?t.n:"")+(t&&t.v==="p"?" passive":""); } else { var u=unitOf(w.g.u); q=String(u?u[1]:"").replace(/[()–…\/:]+/g," ").replace(/\s+\d+$/,"").replace(/\s+/g," ").trim(); }
  return "https://www.youtube.com/results?hl=en&gl=US&search_query="+encodeURIComponent(q+" English grammar explained"); }
function paintGramInfo(){
  var w=curItem(), T=GT(), open=reviewing()||w.solved, ex=gramEx(w);
  var h='<div class="tt-ihead"><div class="tt-iterm">'+esc(w.c)+'</div><div class="tt-imeta">'+(w.g.z?esc(w.lf):("Niveau "+esc(w.g.lv||"")))+'</div><div class="tt-ilinks">'
    +'<a class="tt-iyt" href="'+esc(gramYt(w))+'" target="_blank" rel="noopener" title="YouTube-Videos zu diesem Grammatikthema suchen" aria-label="YouTube-Videos zu '+esc(w.c)+' suchen (neuer Tab)">'+YT_ICON+'</a>'
    +(ex?'<a class="tt-imore" href="'+esc(ex)+'" target="_blank" rel="noopener" title="Kurze Erklärung auf Englisch und Deutsch bei Duck.ai (kostenlos, ohne Anmeldung)" aria-label="Erklärung zu '+esc(w.c)+' bei Duck.ai (neuer Tab)">📖 Erklärung ↗</a>':'')
    +'</div></div>';
  if(w.g.z&&T&&T.formula){
    var inf=(T.info||{})[T.by[w.g.z].b]||{};
    h+='<p class="tt-ig"><span class="tt-ilab">Bauplan</span>'+esc(T.formula(w.g.z,w.g.f))+'</p>'
      +(inf.use?'<p class="tt-ig"><span class="tt-ilab">Verwendung</span>'+esc(inf.use)+'</p>':'')
      +(inf.sig?'<p class="tt-ig"><span class="tt-ilab">Signalwörter</span>'+esc(inf.sig)+'</p>':'')
      +(inf.err?'<p class="tt-ig"><span class="tt-ilab">Achtung</span>'+esc(inf.err)+'</p>':'');
  } else {
    h+='<p class="tt-ig"><span class="tt-ilab">Aufgabe</span>Tippe die Form, die in die Lücke passt. Nur eine der Formen in der Auswahl ist richtig. Mit „💡 Tipp“ bekommst du Hilfe in drei Stufen, mit „📖 Erklärung“ eine kurze Erklärung dieses Grammatikthemas auf Englisch und Deutsch.</p>';
  }
  if(open) h+='<p class="tt-iex"><span class="tt-ilab">Lösung</span>'+esc(w.g.pre)+'<b>'+esc(w.t)+'</b>'+esc(w.g.post)+'</p>';
  el.ibox.innerHTML=h; el.ibox.setAttribute("data-lang",oneLang);
  fitInfo();
}
function applyKind(){
  root.classList.toggle("tt-g",GM());
  root.querySelectorAll('[data-seg="kind"] button').forEach(function(x){ x.setAttribute("aria-pressed",String(x.getAttribute("data-v")===S.kind)); });
  var a=root.querySelector("#ttLfsL"), b=root.querySelector("#ttCatL"), l2=root.querySelector("#ttLfs2L");
  if(a) a.textContent=GM()?"Zeitform oder Grammatikthema":"Lernfeld";
  if(b) b.textContent=GM()?"Lernfeld (für die Zeitformen-Sätze)":"Thema";
  if(l2) l2.textContent=GM()?"Grammatikthema":"Lernfeld";
  el.lfs2.title=GM()?"Zeitform oder Grammatikthema wechseln":"Lernfeld wechseln"; el.cat2.title=GM()?"Lernfeld wechseln":"Thema wechseln";
  var hb=root.querySelector('[data-seg="count"]'); if(hb&&hb.previousSibling) hb.previousSibling.textContent=GM()?"Lücken pro Runde":"Wörter pro Runde";
  chips(); cats();
}

/* ---------- Tastatur ---------- */
function buildKeyboard(){
  var lay=LAYOUTS[S.layout]||LAYOUTS.de, h="";
  keyEls={}; charMap={};
  lay.rows.forEach(function(row,ri){
    h+='<div class="tt-kr">';
    row.forEach(function(k,ci){
      var id="k"+ri+"_"+ci;
      if(Array.isArray(k)){
        var isL=k[0].toLowerCase()!==k[0].toUpperCase()&&k[1]===k[0].toUpperCase();
        charMap[k[0]]={id:id,shift:false,col:ci}; charMap[k[1]]={id:id,shift:true,col:ci};
        h+='<div class="tt-k'+((k[0]==="f"||k[0]==="j")?" tt-home":"")+'" data-id="'+id+'" style="flex-grow:'+(k[2]||1)+'">'+(isL?esc(k[1]):('<small>'+esc(k[1])+'</small>'+esc(k[0])))+'</div>';
      } else {
        if(k.k===" ") charMap[" "]={id:id,shift:false,col:7};
        h+='<div class="tt-k tt-sp'+(k.gap?" tt-void":"")+'" data-id="'+id+'" data-key="'+esc(k.k)+'" style="flex-grow:'+k.w+'">'+esc(k.l)+'</div>';
      }
    });
    h+='</div>';
  });
  el.kb.innerHTML=h;
  el.kb.querySelectorAll(".tt-k").forEach(function(n){ keyEls[n.getAttribute("data-id")]=n; var dk=n.getAttribute("data-key"); if(dk) keyEls["key:"+dk]=n; });
}
function flash(node,cls,ms){
  if(!node) return; var id=node.getAttribute("data-id")+cls;
  node.classList.add(cls); clearTimeout(flashT[id]);
  flashT[id]=setTimeout(function(){ node.classList.remove(cls); },ms||170);
}
function showNext(){
  el.kb.querySelectorAll(".tt-next").forEach(function(n){ n.classList.remove("tt-next"); });
  if(!S.guide||!R||R.state!=="run"||reviewing()) return;
  var w=R.items[R.i]; if(!w) return;
  if(GM()&&!w.solved&&!R.revealed[R.pos]) return;
  var ch=w.t.charAt(R.pos), m=charMap[ch]||(csOn()?null:charMap[ch.toLowerCase()]);
  if(!csOn()&&m&&ch!==" ") m=charMap[ch.toLowerCase()]||m;
  if(!m) return;
  if(keyEls[m.id]) keyEls[m.id].classList.add("tt-next");
  if(m.shift){ var sh=keyEls["key:"+(m.col>6?"ShiftL":"ShiftR")]; if(sh) sh.classList.add("tt-next"); }
}

/* ---------- Effekte ---------- */
function fxSize(){
  if(!FX.c) return false;
  var w=FX.c.clientWidth, h=FX.c.clientHeight, d=Math.min(2,window.devicePixelRatio||1);
  if(!w||!h) return false;
  if(w!==FX.w||h!==FX.h){ FX.w=w; FX.h=h; FX.c.width=Math.round(w*d); FX.c.height=Math.round(h*d); FX.ctx.setTransform(d,0,0,d,0,0); }
  return true;
}
function fxBurst(node,n,power,gold){
  if(reduced()||!node||!fxSize()) return;
  var o=FX.c.getBoundingClientRect(), r=node.getBoundingClientRect(), x=r.left+r.width/2-o.left, y=r.top+r.height/2-o.top;
  for(var i=0;i<n;i++){
    var a=Math.random()*Math.PI*2, v=(0.4+Math.random())*power;
    FX.p.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-power*0.45,l:1,d:0.014+Math.random()*0.02,s:2+Math.random()*3.5,c:gold&&Math.random()<0.6?"#FFD166":FXC[Math.floor(Math.random()*FXC.length)],sq:Math.random()<0.5});
  }
  if(FX.p.length>700) FX.p.splice(0,FX.p.length-700);
  if(!FX.raf) FX.raf=requestAnimationFrame(fxTick);
}
function fxTick(){
  var c=FX.ctx; FX.raf=0; c.clearRect(0,0,FX.w,FX.h);
  var keep=[];
  for(var i=0;i<FX.p.length;i++){
    var p=FX.p[i]; p.vy+=0.16; p.vx*=0.985; p.x+=p.vx; p.y+=p.vy; p.l-=p.d;
    if(p.l<=0||p.y>FX.h+20) continue;
    c.globalAlpha=Math.min(1,p.l*1.4); c.fillStyle=p.c;
    if(p.sq) c.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s); else { c.beginPath(); c.arc(p.x,p.y,p.s/2,0,6.283); c.fill(); }
    keep.push(p);
  }
  c.globalAlpha=1; FX.p=keep;
  if(keep.length) FX.raf=requestAnimationFrame(fxTick);
}
function floater(txt,sub){
  if(reduced()) return;
  var f=document.createElement("div"); f.className="tt-float"; f.setAttribute("aria-hidden","true");
  f.textContent=txt; if(sub){ var sm=document.createElement("small"); sm.textContent=sub; f.appendChild(sm); }
  el.box.appendChild(f); setTimeout(function(){ if(f.parentNode) f.parentNode.removeChild(f); },1050);
}
function anim(node,cls,ms){ if(!node) return; node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); setTimeout(function(){ node.classList.remove(cls); },ms); }
function ensureAC(){
  if(!S.sound) return;
  try{ if(!AC){ var C=window.AudioContext||window.webkitAudioContext; if(C) AC=new C(); } if(AC&&AC.state==="suspended") AC.resume(); }catch(e){ AC=null; }
}
function tone(f,t0,dur,type,vol){
  if(!S.sound||!AC) return;
  try{
    var o=AC.createOscillator(), g=AC.createGain(), t=AC.currentTime+t0;
    o.type=type||"triangle"; o.frequency.value=f;
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol||0.07,t+0.012); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+dur+0.03);
  }catch(e){}
}
function soundBtn(){ if(!el.sound) return; el.sound.setAttribute("aria-pressed",String(!!S.sound)); el.sound.textContent=S.sound?"🔊 Sound an":"🔇 Sound aus"; }
function setFull(on){
  isFull=!!on; el.arena.classList.toggle("tt-full",isFull);
  el.full.textContent=isFull?"Vollbild beenden":"⛶ Vollbild"; el.full.setAttribute("aria-pressed",String(isFull));
  try{ document.documentElement.style.overflow=isFull?"hidden":""; }catch(e){}
  if(isFull){
    try{ var rq=el.arena.requestFullscreen||el.arena.webkitRequestFullscreen; if(rq){ var pr=rq.call(el.arena); if(pr&&pr.catch) pr.catch(function(){}); } }catch(e){}
  } else {
    nativeFull=false;
    try{ if(document.fullscreenElement||document.webkitFullscreenElement){ (document.exitFullscreen||document.webkitExitFullscreen).call(document); } }catch(e){}
  }
  FX.w=0; setTimeout(function(){ FX.w=0; },300); paintDe(); fitSoon();
  if(R&&R.state!=="done"&&!el.stage.hidden) el.inp.focus();
}
function onFsChange(){
  var fe=document.fullscreenElement||document.webkitFullscreenElement;
  fitSoon();
  if(fe===el.arena) nativeFull=true;
  else if(nativeFull&&isFull) setFull(false);
}

/* ---------- Runde ---------- */
function hsh(t){ var h=2166136261, x=String(t).toLowerCase(); for(var i=0;i<x.length;i++){ h^=x.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36); }
function loadProg(){
  var d=load(PROG_KEY);
  if(d&&typeof d==="object"){ P.m=(d.m&&typeof d.m==="object")?d.m:{}; P.h=(d.h&&typeof d.h==="object")?d.h:{}; P.gm=(d.gm&&typeof d.gm==="object")?d.gm:{}; P.gh=(d.gh&&typeof d.gh==="object")?d.gh:{}; P.n={rounds:(d.n&&d.n.rounds)|0,words:(d.n&&d.n.words)|0,gaps:(d.n&&d.n.gaps)|0}; P.round=d.round||null; }
}
function saveProg(){ save(PROG_KEY,P); }
function snapRound(){
  if(!R||R.state==="empty"||R.state==="done"||R.i<=0||R.i>=R.items.length){ P.round=null; return; }
  P.round={kind:S.kind,items:R.items.map(function(x){ var o={t:x.t,d:x.d,lf:x.lf,c:x.c,k:x.k,hk:x.hk,err:x.err,peek:x.peek,pts:x.pts||0}; if(x.g){ o.g=x.g; o.alts=x.alts; o.hint=x.hint|0; o.solved=!!x.solved; } return o; }),i:R.i,ok:R.ok,bad:R.bad,chars:R.chars,ms:R.ms,score:R.score,streak:R.streak,best:R.best,perfect:R.perfect,retry:R.retry};
}
function selectWords(){
  if(GM()) return gramSelect();
  var all=shuffle(pool());
  if(S.pick==="hard") return all.filter(function(x){ return P.h[hsh(x.t)]; }).slice(0,S.count);
  if(S.pick==="new"){ var a=[], b=[]; all.forEach(function(x){ (P.m[hsh(x.t)]?b:a).push(x); }); return a.concat(b).slice(0,S.count); }
  return all.slice(0,S.count);
}
function progUi(){
  AR("prog");
  if(!el.prog2||!DATA) return;
  if(GM()){
    var gp=gramPool(), gn=gp.length, gm=0, gh=0; gp.forEach(function(x){ if(P.gm[x.hk]) gm++; if(P.gh[x.hk]) gh++; });
    var gt=Object.keys(P.gm).length, gpct=gn?Math.round(gm/gn*100):0, gb=load(BEST_KEY)||{};
    el.prog2.innerHTML='<div class="tt-pline"><b>'+gm.toLocaleString("de-DE")+' von '+gn.toLocaleString("de-DE")+'</b> Lücken dieser Auswahl ohne Fehler und ohne Tipp gelöst ('+gpct+' %)</div>'
      +'<div class="tt-pbar" role="img" aria-label="'+gpct+' Prozent der Auswahl gelöst"><i style="width:'+gpct+'%"></i></div>'
      +'<div class="tt-psub">Grammatik insgesamt: <b>'+gt.toLocaleString("de-DE")+'</b> Lücken fehlerfrei · <b>'+gh+'</b> '+(gh===1?'Lücke':'Lücken')+' zum Wiederholen in dieser Auswahl · <b>'+P.n.rounds+'</b> '+(P.n.rounds===1?'Runde':'Runden')+' · <b>'+(P.n.gaps|0).toLocaleString("de-DE")+'</b> Lücken getippt'+(gb.gscore?' · Highscore <b>'+gb.gscore.toLocaleString("de-DE")+'</b>':'')+'</div>';
    var ghb=root.querySelector('[data-seg="pick"] [data-v="hard"]'); if(ghb) ghb.textContent="Meine Fehler ("+gh+")";
    return;
  }
  var pl=pool(), n=pl.length, m=0, h=0;
  pl.forEach(function(x){ var k=hsh(x.t); if(P.m[k]) m++; if(P.h[k]) h++; });
  var tot=Object.keys(P.m).length, best=load(BEST_KEY)||{}, pct=n?Math.round(m/n*100):0;
  el.prog2.innerHTML='<div class="tt-pline"><b>'+m.toLocaleString("de-DE")+' von '+n.toLocaleString("de-DE")+'</b> Begriffen dieser Auswahl fehlerfrei getippt ('+pct+' %)</div>'
    +'<div class="tt-pbar" role="img" aria-label="'+pct+' Prozent der Auswahl fehlerfrei getippt"><i style="width:'+pct+'%"></i></div>'
    +'<div class="tt-psub">Insgesamt: <b>'+tot.toLocaleString("de-DE")+'</b> Begriffe fehlerfrei · <b>'+h+'</b> '+(h===1?'Fehlerwort':'Fehlerwörter')+' in dieser Auswahl · <b>'+P.n.rounds+'</b> '+(P.n.rounds===1?'Runde':'Runden')+' · <b>'+P.n.words.toLocaleString("de-DE")+'</b> Wörter getippt'
    +(best.wpm?' · Bestwert <b>'+fmt(best.wpm,1)+'</b> WPM':'')+(best.score?' · Highscore <b>'+best.score.toLocaleString("de-DE")+'</b>':'')+'</div>';
  var hb=root.querySelector('[data-seg="pick"] [data-v="hard"]'); if(hb) hb.textContent="Meine Fehlerwörter ("+h+")";
}
/* Fortschritt sichern, laden und löschen: gemeinsame Leiste aus progress.js (data-gwp="tt"); alte TT1-Codes werden dort weiter gelesen. */
function newRound(list,resume){
  var sofaWas=!!(SOFA&&SOFA.on()); if(sofaWas){ SOFA.stop(); el.sofa.hidden=true; }
  clearTimeout(peekT); clearTimeout(nextT); nextT=0; unhold();
  if(!list&&GM()&&needUnits()&&GRS<2){ gramLoad(function(){ if(GM()&&needUnits()) newRound(); else info(); }); }
  var p=list||selectWords();
  R={items:p.map(function(x){ var o={t:x.t,d:x.d,lf:x.lf,c:x.c,k:x.k,hk:x.hk||hsh(x.t),err:0,peek:0,t0:0,t1:0}; if(x.g){ o.g=x.g; o.alts=(x.alts||[]).slice(); o.hint=0; o.solved=false; o.tip=""; if(o.g.cut) o.g.cut=[]; } return o; }),i:0,pos:0,state:p.length?"run":"empty",
     view:0,pauseAt:0,ok:0,bad:0,chars:0,ms:0,score:0,streak:0,best:0,perfect:0,posErr:0,masked:false,revealed:{},retry:!!list};
  if(resume){ ["ok","bad","chars","ms","score","streak","best","perfect"].forEach(function(k){ R[k]=resume[k]||0; }); R.i=Math.min(resume.i|0,R.items.length-1); R.retry=!!resume.retry; R.items.forEach(function(x,j){ var o=resume.items[j]||{}; x.err=o.err|0; x.peek=o.peek|0; x.pts=o.pts|0; if(x.g&&j<R.i){ x.hint=o.hint|0; x.solved=!!o.solved; } }); }
  else { P.round=null; saveProg(); }
  HIGH=(load(BEST_KEY)||{})[GM()?"gscore":"score"]|0;
  el.res.hidden=true; el.res.innerHTML=""; el.stage.hidden=false;
  prevVal=""; el.inp.value="";
  showWord(); stats(); info(); AR("round");
  if(sofaWas) sofaGo();
}
function info(){
  if(!DATA) return;
  if(GM()){ var gn=gramPool().length; el.info.innerHTML='<b>'+esc(gramName())+'</b> · '+((needUnits()&&GRS<2)?'Aufgaben werden geladen …':('<b>'+gn.toLocaleString("de-DE")+'</b> Lückensätze'+(S.g.indexOf("z:")===0?' (positive und verneinte Sätze; Fragen übst du unter <a href="#tensetrainer">Zeitformen</a>)':''))); progUi(); return; }
  var n=pool().length, names=[];
  (DATA.lfs||[]).forEach(function(lf){ if(S.lfs.indexOf(lf.id)>-1) names.push(lf.id); });
  var one=S.lfs.length===1?(DATA.lfs.filter(function(l){ return l.id===S.lfs[0]; })[0]||{}):null;
  el.info.innerHTML=(one?('<b>'+esc(one.id)+'</b> · '+esc(String(one.name||"").replace(/^(FIAE|FISI):\s*/,"$1 · "))):'<b>Alle Lernfelder</b>')+' · <b>'+n.toLocaleString("de-DE")+'</b> passende Begriffe';
  progUi();
}
function reviewing(){ return !!R&&R.items.length>0&&(R.state==="done"||R.view<R.i); }
function curItem(){ return R?R.items[reviewing()?R.view:R.i]:null; }
function navUi(){
  if(!el.prev) return;
  var n=R?R.items.length:0, last=R?(R.state==="done"?n-1:R.i):0, v=R?(reviewing()?R.view:R.i):0;
  el.prev.disabled=!R||n===0||v<=0||R.state==="pause";
  el.next.disabled=!R||n===0||v>=last||R.state==="pause";
  el.toRes.hidden=!(R&&R.state==="done");
  el.box.classList.toggle("tt-review",reviewing());
}
function paintReview(){
  var w=R.items[R.view], n=R.items.length;
  clearTimeout(peekT);
  el.prog.textContent="Rückblick: "+(w.g?"Lücke ":"Wort ")+(R.view+1)+" von "+n;
  el.de.innerHTML=w.g?gramLabelDe(w):(w.d?('Deutsch: <b>'+esc(w.d)+'</b>'):"");
  el.show.hidden=true;
  el.inp.setAttribute("aria-label","Rückblick: "+(w.g?fullSent(w):w.t)+(w.d?", auf Deutsch "+w.d:"")+". Pfeiltasten links und rechts wechseln "+(w.g?"den Satz.":"das Wort."));
  var res=w.g?(w.solved?"Lösung angezeigt":((w.err?(w.err+" Tippfehler"):"")+(w.err&&w.hint?", ":"")+(w.hint?(w.hint+(w.hint===1?" Tipp":" Tipps")):"")||"ohne Fehler und ohne Tipp gelöst")):(w.err?(w.err+" Tippfehler"):(w.peek?"nachgeschaut":"fehlerfrei getippt"));
  feedback("Rückblick · "+res+(w.pts?" · +"+w.pts+" Punkte":"")+(R.state==="done"?"":" · Tippe einfach weiter, um "+(w.g?"zur aktuellen Lücke":"zum aktuellen Wort")+" zurückzukehren."),"tt-note");
  paintWord(); paintInfo(); paintHint(); navUi();
}
function headLine(w){
  el.prog.textContent=(w.g?"Lücke ":"Wort ")+(R.i+1)+" von "+R.items.length+(R.retry?" · Wiederholung":"");
  el.de.innerHTML=w.g?gramLabelDe(w):(w.d?('Deutsch: <b>'+esc(w.d)+'</b>'):"");
  el.inp.setAttribute("aria-label",w.g?("Tippfeld. Tippe die Form, die in die Lücke passt: "+w.g.pre+" Lücke "+w.g.post):(S.mode==="copy"?("Tippfeld. Tippe: "+w.t):("Tippfeld. Tippe das englische Wort für: "+(w.d||"das gezeigte Wort"))));
  el.show.hidden=!!w.g||S.mode!=="mem";
}
function backToCurrent(){
  if(!R||R.state==="done"||R.view>=R.i){ return; }
  R.view=R.i;
  var w=R.items[R.i];
  if(w&&w.t0&&R.pauseAt){ var d=now()-R.pauseAt; w.t0+=d; if(w.t1) w.t1+=d; }
  R.pauseAt=0;
  headLine(w);
  feedback(w.g?"Weiter geht es mit der aktuellen Lücke.":"Weiter geht es mit dem aktuellen Wort.","tt-note");
  if(w.g) R.masked=!w.solved; else if(S.mode==="mem"&&R.pos===0) R.masked=false;
  paintWord(); paintInfo(); paintHint(); navUi();
  if(!w.g&&S.mode==="mem"&&R.pos===0&&document.activeElement===el.inp) startPeek();
}
function nav(d){
  release();
  if(!R||!R.items.length||R.state==="pause"||R.state==="empty") return;
  var last=R.state==="done"?R.items.length-1:R.i, v=reviewing()?R.view:R.i, nv=Math.max(0,Math.min(last,v+d));
  if(nv===v) return;
  if(R.state!=="done"&&v===R.i&&nv<R.i){ R.pauseAt=now(); if(mem()&&R.pos===0){ clearTimeout(peekT); R.masked=true; } }
  if(R.state!=="done"&&nv===R.i){ backToCurrent(); return; }
  R.view=nv; paintReview();
}
function sentHtml(w,rv){
  var t=w.t, pos=rv?t.length:R.pos, masked=rv?false:R.masked, h='<span class="tt-gs">'+esc(w.g.pre)+'</span><span class="tt-gap">';
  for(var i=0;i<t.length;i++){
    var ch=t.charAt(i), done=i<pos, cur=i===pos, cls=done?" tt-done":(cur?" tt-cur":""), show=esc(ch);
    if(ch===" "){ h+='<span class="tt-spc'+cls+'" aria-hidden="true">'+(done?"&nbsp;":"␣")+'</span>'; continue; }
    if(!done){ if(!masked||R.revealed[i]) cls+=" tt-hint"; else { show="&nbsp;"; cls+=" tt-hide"; } }
    h+='<span class="tt-c'+cls+'" data-i="'+i+'">'+show+'</span>';
  }
  return h+'</span><span class="tt-gs">'+esc(w.g.post)+'</span>';
}
function wordHtml(){
  var rv=reviewing(), w=R.items[rv?R.view:R.i], h='<span class="tt-w">', t=w.t, pos=rv?t.length:R.pos, masked=rv?false:R.masked;
  if(w.g) return sentHtml(w,rv);
  for(var i=0;i<t.length;i++){
    var ch=t.charAt(i), done=i<pos, cur=i===pos, cls=done?" tt-done":(cur?" tt-cur":"");
    if(ch===" "){ h+='</span><span class="tt-spc'+cls+'" aria-hidden="true">'+(done?"&nbsp;":"␣")+'</span><span class="tt-w">'; continue; }
    var show=ch;
    if(!done&&masked){ if(R.revealed[i]){ cls+=" tt-hint"; } else { show="•"; cls+=" tt-hide"; } }
    h+='<span class="tt-c'+cls+'" data-i="'+i+'">'+esc(show)+'</span>';
  }
  return h+'</span>';
}
function duck(t){ return "https://duck.ai/?q="+encodeURIComponent("Erkläre den IT-Fachbegriff \""+t+"\" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Verwende einfache Sätze, bleibe fachlich korrekt und füge in jeder Sprache einen kurzen Beispielsatz hinzu."); }
function plainTerm(t){ return String(t).replace(/\s*\([^)]*\)\s*$/,"")||String(t); }
function topicHint(w){
  var q=(String(w.t).match(/\(([^)]*)\)\s*$/)||[])[1]||"";
  if(q) return q;
  if(plainTerm(w.t).split(/\s+/).length>2) return "";
  return String(w.c||"").replace(/\s+in depth$/i,"").split(/,| and /)[0].trim();
}
function ytOk(w){
  var t=plainTerm(w.t);
  return !/[?!]/.test(t)&&t.split(/\s+/).length<=5&&!/^(how|what|why|when|where|who|which|can|could|would|please|you|we|i|let|do|did|is|are)\b/i.test(t);
}
function ytLink(w){
  var h=topicHint(w), t=plainTerm(w.t);
  if(h&&t.toLowerCase().indexOf(h.toLowerCase())>-1) h="";
  return "https://www.youtube.com/results?hl=en&gl=US&search_query="+encodeURIComponent(t+(h?" "+h:"")+" explained");
}
function duckMore(w){
  var h=topicHint(w)||String(w.c||"");
  return "https://duck.ai/?q="+encodeURIComponent("Erkläre den IT-Fachbegriff \""+plainTerm(w.t)+"\""+(h?" (Themenbereich: "+h+")":"")+" ausführlich und verständlich auf dem Sprachniveau A2–B1. Gib die gesamte Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Gehe in jeder Sprache auf diese Punkte ein: 1. Was ist das? 2. Wie funktioniert es? 3. Wofür wird es in der Praxis verwendet? 4. Ein konkretes Beispiel aus dem IT-Arbeitsalltag. 5. Verwandte oder leicht zu verwechselnde Begriffe und der Unterschied. 6. Drei nützliche englische Beispielsätze mit dem Begriff, jeweils mit deutscher Übersetzung. Verwende einfache Sätze und bleibe fachlich korrekt.");
}
var YT_ICON='<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" focusable="false"><path fill="#FF4E45" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>';
function paintInfo(){
  paintDe();
  if(!el.ibox) return;
  if(!R||R.state==="empty"||!curItem()){ el.ibox.innerHTML=""; return; }
  if(curItem().g){ paintGramInfo(); return; }
  var w=curItem(), hide=S.mode==="mem"&&!reviewing(), pl=PLUS[w.lf], pending=false;
  if(pl===undefined&&PLUS_LFS.indexOf(w.lf)>-1){
    PLUS[w.lf]=null; pending=true;
    (function(id){ fetch("lexplus-"+id+".json").then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).then(function(x){ PLUS[id]=(x&&x.d)||{}; paintInfo(); }).catch(function(){ PLUS[id]={}; paintInfo(); }); })(w.lf);
  } else if(pl===null) pending=true;
  var inf=(pl&&(pl[w.k]||pl[w.t]))||(INFO?(INFO[w.k]||INFO[w.t]||INFO[w.k.toLowerCase()]||INFO[w.t.toLowerCase()]):null);
  var rx=new RegExp(w.t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi");
  function m(x){ return hide?String(x).replace(rx,"•••"):String(x); }
  var h='<div class="tt-ihead"><div class="tt-iterm">'+(hide?"•••":esc(w.t))+(w.d?' <span>= '+esc(w.d)+'</span>':'')+'</div><div class="tt-imeta">'+esc(w.lf)+(w.c?' · '+esc(w.c):'')+'</div><div class="tt-ilinks"><button type="button" class="tt-ilang" data-act="lang">'+(oneLang==="en"?"Deutsch anzeigen":"Show English")+'</button>'
    +(hide?'':((ytOk(w)?'<a class="tt-iyt" href="'+esc(ytLink(w))+'" target="_blank" rel="noopener" title="YouTube-Videos zu diesem Begriff suchen" aria-label="YouTube-Videos zu '+esc(plainTerm(w.t))+' suchen (neuer Tab)">'+YT_ICON+'</a>':'')
      +'<a class="tt-imore" href="'+esc(duckMore(w))+'" target="_blank" rel="noopener" title="Ausführliche Erklärung auf Englisch und Deutsch bei Duck.ai" aria-label="Mehr Infos zu '+esc(plainTerm(w.t))+' bei Duck.ai (neuer Tab)">Mehr Infos ↗</a>'))
    +'</div></div>';
  if(inf&&inf[0]){
    h+='<div class="tt-icols"><p class="tt-ien"><span class="tt-ilab">English</span>'+esc(m(inf[0]))+'</p><p class="tt-ide"><span class="tt-ilab">Deutsch</span>'+esc(inf[1]||"")+'</p></div>';
    if(inf[2]){ var ex=esc(m(inf[2])).split("{}"); h+='<p class="tt-iex"><span class="tt-ilab">Beispiel</span>'+ex.join(hide?"_____":'<b>'+esc(w.t.replace(/\s*\([^)]*\)\s*$/,"")||w.t)+'</b>')+'</p>'; }
  } else {
    h+='<p class="tt-ide">'+((INFO&&!pending)?'Für diesen Begriff gibt es hier noch keine Erklärung. <a href="'+esc(duck(w.t))+'" target="_blank" rel="noopener">Erklärung bei Duck.ai ↗</a>':'Erklärung wird geladen …')+'</p>';
  }
  el.ibox.innerHTML=h; el.ibox.setAttribute("data-lang",oneLang);
  fitInfo();
}
function fitInfo(){
  var b=el.ibox; if(!b) return;
  b.style.removeProperty("--tt-s"); b.classList.remove("tt-one","tt-scrolly"); el.arena.classList.remove("tt-loose");
  if(!isFull||!b.firstChild||el.stage.hidden) return;
  if(b.clientHeight<96){ el.arena.classList.add("tt-loose"); return; }
  function over(){ return b.scrollHeight>b.clientHeight+1; }
  var sc=[1,0.94,0.88,0.82,0.76], i;
  for(i=0;i<sc.length;i++){ b.style.setProperty("--tt-s",sc[i]); if(!over()) return; }
  b.classList.add("tt-one");
  for(i=0;i<sc.length;i++){ b.style.setProperty("--tt-s",sc[i]); if(!over()) return; }
  b.classList.add("tt-scrolly");
}
function fitSoon(){ clearTimeout(fitT); fitInfo(); fitT=setTimeout(fitInfo,360); }
function paintWord(){ var w=curItem(); el.word.classList.toggle("tt-sent",!!(w&&w.g)); el.word.innerHTML=wordHtml(); showNext(); }
function showWord(){
  if(R.state==="empty"){
    el.word.classList.remove("tt-sent"); paintHint();
    el.word.innerHTML='<span class="tt-de">'+(GM()?((needUnits()&&GRS<2)?'Die Grammatikaufgaben werden geladen …':(GRS===3&&needUnits()?'Die Grammatikaufgaben konnten nicht geladen werden. Bitte lade die Seite neu.':(S.pick==="hard"?'In dieser Auswahl gibt es gerade keine Lücken zum Wiederholen. Sehr gut! Wähle unter „Begriffe“ wieder „Alle“ oder „Neue zuerst“.':'Für diese Auswahl gibt es keine Lückensätze. Wähle bitte eine andere Zeitform oder ein anderes Grammatikthema.'))):S.pick==="hard"?'In dieser Auswahl gibt es gerade keine Fehlerwörter. Sehr gut! Wähle unter „Begriffe“ wieder „Alle“ oder „Neue zuerst“.':'Für diese Auswahl gibt es keine passenden Begriffe. Wähle eine andere Wortlänge oder ein anderes Lernfeld.')+'</span>';
    el.de.textContent=""; el.prog.textContent=(GM()?"Lücke":"Wort")+" 0 von 0"; el.bar.style.width="0"; showNext(); paintInfo(); navUi(); return;
  }
  var w=R.items[R.i];
  R.view=R.i; R.pauseAt=0;
  R.pos=0; R.posErr=0; R.revealed={}; R.masked=!!w.g; prevVal=""; el.inp.value="";
  if(w.g){ w.hint=0; w.solved=false; w.tip=""; if(w.g.cut) w.g.cut=[]; }
  el.bar.style.width=(R.i/R.items.length*100)+"%";
  headLine(w);
  paintWord(); paintInfo(); paintHint(); navUi();
  if(!w.g&&S.mode==="mem"&&document.activeElement===el.inp) startPeek();
}
function startPeek(){
  clearTimeout(peekT);
  if(!R||R.state!=="run"||GM()||S.mode!=="mem"||R.pos>0||reviewing()) return;
  R.masked=false; paintWord();
  var w=R.items[R.i];
  peekT=setTimeout(mask,1400+w.t.length*130);
}
function mask(){ clearTimeout(peekT); if(!R||R.state!=="run"||GM()||S.mode!=="mem"||reviewing()) return; R.masked=true; paintWord(); }
function peekAgain(){
  if(!R||R.state!=="run"||GM()||S.mode!=="mem"||reviewing()) return;
  var w=R.items[R.i]; w.peek++; R.masked=false; paintWord();
  clearTimeout(peekT); peekT=setTimeout(mask,1400+w.t.length*130);
  el.inp.focus();
}
function liveWpm(){
  var chars=R.chars, ms=R.ms, w=R.items[R.i];
  if(R.state==="run"&&w&&w.t0&&R.pos>1){ chars+=R.pos-1; ms+=(R.pauseAt||now())-w.t0; }
  return ms>300?(chars/5)/(ms/60000):0;
}
function acc(){ var n=R.ok+R.bad; return n?R.ok/n*100:100; }
function stats(){
  var w=liveWpm(), m=Math.max(1,Math.min(R.streak,5));
  el.sWpm.textContent=w?fmt(w):"–";
  el.sAcc.textContent=(R.ok+R.bad)?fmt(acc())+" %":"–";
  el.sScore.textContent=R.score.toLocaleString("de-DE");
  el.sStreak.textContent="×"+m;
  el.sStreak.parentNode.classList.toggle("tt-hot",m>=3);
}
function feedback(txt,cls){ el.fb.className="tt-fb"+(cls?" "+cls:""); el.fb.textContent=txt; }

function typed(ch){
  if(release()){ el.inp.value=""; prevVal=""; return; }
  if(!R||R.state!=="run") return;
  if(reviewing()){ backToCurrent(); return; }
  if(/\s/.test(ch)) ch=" ";
  var w=R.items[R.i], exp=w.t.charAt(R.pos), t=now();
  if(w.g&&/[\u2018\u2019\u00B4`]/.test(ch)) ch="'";
  if(!w.g&&S.mode==="mem"&&!R.masked){ clearTimeout(peekT); R.masked=true; }
  var good=ch===exp||(!csOn()&&ch.toLowerCase()===exp.toLowerCase());
  if(!good&&w.g&&w.alts&&w.alts.length){
    var pre0=w.t.slice(0,R.pos).toLowerCase();
    for(var ai=0;ai<w.alts.length;ai++){ var al=w.alts[ai];
      if(al.length>R.pos&&al.slice(0,R.pos).toLowerCase()===pre0&&al.charAt(R.pos).toLowerCase()===ch.toLowerCase()){ w.alts.splice(ai,1,w.t); w.t=al; R.revealed={}; good=true; break; } }
  }
  var km=charMap[ch]||charMap[ch.toLowerCase()];
  if(!w.t0){ w.t0=t; if(el.fb.classList.contains("tt-note")) feedback(""); }
  AR("key");
  if(good){
    R.ok++; R.pos++; R.posErr=0; w.t1=t;
    if(km) flash(keyEls[km.id],"tt-hit");
    tone(520+Math.min(R.pos,24)*14,0,0.05,"sine",0.025);
    if(R.pos>=w.t.length){ finishWord(); return; }
    paintWord();
    fxBurst(el.word.querySelector('.tt-c[data-i="'+(R.pos-1)+'"]'),3,1.6,false);
  } else {
    R.bad++; w.err++; R.posErr++; R.streak=0; AR("miss");
    tone(140,0,0.12,"sawtooth",0.04);
    if(km) flash(keyEls[km.id],"tt-miss",260);
    if(mem()&&R.posErr>=2) R.revealed[R.pos]=1;
    paintWord();
    var c=el.word.querySelector('.tt-c[data-i="'+R.pos+'"],.tt-spc.tt-cur'); if(c) c.classList.add("tt-err");
  }
  stats();
}
function finishWord(){
  var w=R.items[R.i], dur=Math.max(0,w.t1-w.t0), n=w.t.length;
  R.chars+=Math.max(0,n-1); R.ms+=dur;
  var wwpm=dur>0?((n-1)/5)/(dur/60000):0, avg=R.ms>0?(R.chars/5)/(R.ms/60000):0;
  var clean=w.err===0&&w.peek===0, mult=1, pts;
  if(clean){ R.perfect++; R.streak++; if(R.streak>R.best) R.best=R.streak; mult=Math.min(R.streak,5); }
  var hk=w.hk||hsh(w.t), M=w.g?P.gm:P.m, H=w.g?P.gh:P.h; if(clean){ M[hk]=1; delete H[hk]; } else { H[hk]=1; delete M[hk]; }
  if(w.g){ P.n.gaps=(P.n.gaps|0)+1; n=Math.max(n,8); } else P.n.words++;
  var fast=clean&&n>3&&(wwpm>=40||(R.i>1&&wwpm>avg*1.15));
  pts=clean?(n*10*mult+Math.round(Math.min(wwpm,120))):Math.max(10,Math.round(n*10/(1+w.err)));
  if(w.g&&!clean) pts=w.solved?0:Math.max(10,Math.round(pts*[1,0.8,0.6,0.4][Math.min(w.hint|0,3)]));
  R.score+=pts; w.pts=pts;
  paintWord(); el.kb.querySelectorAll(".tt-next").forEach(function(x){ x.classList.remove("tt-next"); });
  var msg;
  if(fast) msg=pick(PRAISE_FAST)+" "+fmt(wwpm)+" WPM";
  else if(clean) msg=pick(PRAISE_CLEAN)+(R.streak>=3?" "+R.streak+" in a row!":"");
  else if(w.solved) msg="Lösung abgetippt – beim nächsten Mal klappt es allein.";
  else if(w.g&&w.hint&&!w.err) msg="Solved with a hint – good!";
  else if(w.err<=1) msg=pick(PRAISE_NEAR);
  else msg=pick(PRAISE_DONE);
  feedback(msg+(pts?"  +"+pts:"")+(mult>1?"  (Combo ×"+mult+")":""),clean?"":"tt-soft");
  if(w.g){ w.tip=""; paintHint(); paintInfo(); }
  /* Spezialeffekte */
  var gold=clean&&mult>=3;
  if(!reduced()){
    var cs=el.word.querySelectorAll(".tt-c"), per=clean?Math.max(3,Math.min(9,Math.round(110/cs.length))):2;
    for(var i=0;i<cs.length;i++){ cs[i].style.animationDelay=(i*22)+"ms"; fxBurst(cs[i],per+(gold?3:0),clean?(3.2+mult*0.5):1.8,gold); }
    if(clean) anim(el.word,"tt-pop",500+cs.length*22);
    anim(el.box,gold?"tt-gold":"tt-win",720);
    if(pts) floater("+"+pts,mult>1?"COMBO ×"+mult:(fast?"SPEED BONUS":""));
  }
  anim(el.sScore.parentNode,"tt-bump",380); if(mult>1) anim(el.sStreak.parentNode,"tt-bump",380);
  if(clean){ var base=[523.25,659.25,783.99,1046.5], up=Math.pow(1.0595,Math.min(mult-1,4)*2); for(var k=0;k<(gold?4:3);k++) tone(base[k]*up,k*0.07,0.22,"triangle",0.07); }
  else { tone(392,0,0.16,"triangle",0.06); tone(523.25,0.09,0.2,"triangle",0.06); }
  R.state="pause"; stats(); navUi();
  R.i++; snapRound(); R.i--; saveProg(); progUi();
  el.bar.style.width=((R.i+1)/R.items.length*100)+"%";
  AR("word",{clean:clean,mult:mult,fast:fast});
  nextT=setTimeout(nextWord,w.g?(w.solved?900:1500):(reduced()?380:680));
}

function nextWord(){
  nextT=0; R.i++;
  if(R.i>=R.items.length){ finishRound(); return; }
  R.state="run"; showWord();
}
/* Duck.ai-Link angeklickt (GWPause in sofa.js): Uhr und automatischen Wortwechsel anhalten. Weiter mit dem Knopf oder einfach mit dem Tippen. */
var HOLD=null;
function hold(){
  if(HOLD||!R||el.stage.hidden||(SOFA&&SOFA.on())) return;
  if(R.state==="pause"&&nextT){ clearTimeout(nextT); nextT=0; HOLD="next"; }
  else if(R.state==="run"&&!reviewing()&&R.items[R.i].t0){ R.pauseAt=now(); HOLD="run"; }
  else return;
  window.GWPause.note(el.stage,function(){ release(); el.inp.focus(); },el.box);
}
function release(){
  if(!HOLD) return false; var h=HOLD; unhold();
  if(h==="next"){ nextWord(); return true; }
  var w=R.items[R.i], d=R.pauseAt?now()-R.pauseAt:0; w.t0+=d; if(w.t1) w.t1+=d; R.pauseAt=0;
  return false;
}
function unhold(){ HOLD=null; if(window.GWPause) window.GWPause.clear(el.stage); }
if(window.GWPause) window.GWPause.on(function(){ var pg=el.stage&&el.stage.closest("section.page"); if(pg&&!pg.hidden) hold(); });

function zoneOf(w){ var z=0; for(var i=0;i<ZONES.length;i++){ if(w>=ZONES[i][0]) z=i; } return z; }
function gauge(w){
  var z=zoneOf(w), h='<div class="tt-gauge" role="img" aria-label="Tempo: '+fmt(w)+' Wörter pro Minute, Stufe '+ZONES[z][1]+'"><div class="tt-gtrack"><div class="tt-gmark" style="left:'+Math.min(100,w/GMAX*100).toFixed(1)+'%"></div></div><div class="tt-gzones">';
  ZONES.forEach(function(zn,i){ h+='<span class="'+(i===z?"tt-on":"")+'" style="left:'+(zn[0]/GMAX*100)+'%">'+zn[1]+'<b>'+zn[0]+(i===ZONES.length-1?"+":"–"+ZONES[i+1][0])+'</b></span>'; });
  return h+'</div></div>';
}
function finishRound(){
  R.state="done"; clearTimeout(peekT); R.view=R.items.length-1;
  P.n.rounds++; P.round=null; saveProg(); progUi();
  var w=R.ms>0?(R.chars/5)/(R.ms/60000):0, a=acc(), n=R.items.length, cpm=w*5;
  var miss=R.items.filter(function(x){ return x.err>0||x.peek>0; });
  var best=load(BEST_KEY)||{}, isBest=false;
  var isHigh=false;
  if(a>=90&&w>0&&(!best.wpm||w>best.wpm+0.05)){ isBest=!!best.wpm; best.wpm=Math.round(w*10)/10; best.acc=Math.round(a); }
  var gk=GM(), sk=gk?"gscore":"score", W1=gk?"Lücke":"Wort", WN=gk?"Lücken":"Wörter";
  if(!R.retry&&R.score>(best[sk]||0)){ isHigh=!!best[sk]; best[sk]=R.score; }
  save(BEST_KEY,best);
  var head, msg;
  if(a>=97&&w>=40){ head="Schnell <span>und</span> genau!"; msg="Starke Runde: hohes Tempo und fast jeder Anschlag sitzt. Genau so tippt man im IT-Alltag."; }
  else if(a>=97){ head="Sehr <span>sauber</span> getippt!"; msg="Deine Genauigkeit ist ausgezeichnet. Genauigkeit ist die Basis, das Tempo kommt mit jeder Runde von selbst."; }
  else if(a>=90&&w>=30){ head="Gutes <span>Tempo</span>, gute Trefferquote!"; msg="Du bist flott unterwegs und triffst die meisten Tasten. Mit etwas mehr Ruhe an schwierigen Stellen wird es noch genauer."; }
  else if(a<90&&w>=30){ head="Starkes <span>Tempo</span>!"; msg="Schnell bist du schon. Nimm in der nächsten Runde ein wenig Tempo heraus, dann sitzt auch die Schreibweise – und am Ende bist du sogar schneller."; }
  else if(a>=90){ head="Gut <span>gemacht</span>!"; msg="Du tippst sorgfältig, und das ist die richtige Reihenfolge: erst genau, dann schnell. Bleib dran, das Tempo steigt von allein."; }
  else { head="Runde <span>geschafft</span>!"; msg=gk?"Diese Lücken sind nicht einfach, und du hast jede zu Ende getippt. Jede Runde festigt Grammatik und Rechtschreibung zugleich.":"Diese Begriffe sind nicht einfach, und du hast jeden zu Ende getippt. Jede Runde trainiert Finger und Rechtschreibung zugleich."; }
  if(gk&&R.perfect<n&&a>=90) msg="Grammatik-Runde geschafft: "+R.perfect+" von "+n+" Lücken hast du ohne Fehler und ohne Tipp gelöst. Die übrigen findest du unten und unter „Meine Fehler“.";
  if(R.perfect===n) msg+=" Alle "+n+" "+WN+" ohne einen einzigen Fehler – perfekt!";
  else if(R.best>=5) msg+=" Deine längste Serie: "+R.best+" fehlerfreie "+WN+" hintereinander.";
  if(isBest) msg+=" Und: neuer persönlicher Bestwert beim Tempo!";
  if(isHigh) msg+=" Neuer Highscore: "+R.score.toLocaleString("de-DE")+" Punkte!";
  var h='<div class="tt-card"><h2>'+head+'</h2><p class="tt-msg">'+esc(msg)+'</p>'
    +'<div class="tt-big">'
    +'<div class="tt-stat tt-hot"><b>'+R.score.toLocaleString("de-DE")+'</b><span>Punkte'+(best[sk]&&!R.retry?(' · Highscore '+best[sk].toLocaleString("de-DE")):'')+'</span></div>'
    +'<div class="tt-stat"><b>'+fmt(w)+'</b><span>Wörter pro Minute</span></div>'
    +'<div class="tt-stat"><b>'+fmt(a)+' %</b><span>Genauigkeit</span></div>'
    +'<div class="tt-stat"><b>'+R.perfect+' / '+n+'</b><span>'+WN+' fehlerfrei</span></div>'
    +'<div class="tt-stat"><b>'+R.best+'</b><span>längste Serie</span></div>'
    +'</div>'+gauge(w)
    +'<p class="tt-expl">So wird das Tempo gemessen: 5 Anschläge zählen als 1 Wort. '+fmt(w)+' Wörter pro Minute sind also etwa '+fmt(cpm)+' Anschläge pro Minute. Die Uhr läuft nur, während du tippst – Lesen und Nachdenken '+(gk?'vor dem ersten Buchstaben':'zwischen den Wörtern')+' kosten keine Zeit.'
    +(best.wpm?(' Dein Bestwert (bei mindestens 90 % Genauigkeit): <b style="color:var(--text)">'+fmt(best.wpm,1)+' Wörter pro Minute</b>.'):'')+'</p>'
    +'<p class="tt-expl" style="color:var(--ok)">✓ Dein Fortschritt ist gespeichert: '+(gk?Object.keys(P.gm).length.toLocaleString("de-DE")+' Grammatik-Lücken hast du bisher ohne Fehler und ohne Tipp gelöst.':Object.keys(P.m).length.toLocaleString("de-DE")+' Begriffe hast du bisher fehlerfrei getippt.')+'</p>';
  if(miss.length){
    h+='<h3 class="tt-h3">Diese '+WN+' lohnen eine zweite Runde</h3><ul class="tt-again">';
    miss.forEach(function(x){ h+=x.g?('<li><b>'+esc(x.g.pre)+'<i>'+esc(x.t)+'</i>'+esc(x.g.post)+'</b>'+esc(x.c)+' · <em>'+(x.solved?"Lösung angezeigt":((x.err?(x.err+" Tippfehler"):"")+(x.err&&x.hint?", ":"")+(x.hint?(x.hint+(x.hint===1?" Tipp":" Tipps")):"")))+'</em></li>'):('<li><b>'+esc(x.t)+'</b>'+esc(x.d)+' · <em>'+(x.err?(x.err+" Tippfehler"):"nachgeschaut")+'</em></li>'); });
    h+='</ul>';
  }
  h+='<div class="tt-acts">'+(miss.length?'<button type="button" class="tt-btn tt-go" data-act="retry">'+(miss.length===1?(gk?'Diese Lücke':'Dieses Wort'):'Diese '+miss.length+' '+WN)+' nochmal üben</button>':'')
    +'<button type="button" class="tt-btn'+(miss.length?'':' tt-go')+'" data-act="new">Neue Runde</button><button type="button" class="tt-btn" data-act="review">◀ '+(gk?'Sätze':'Wörter')+' der Runde ansehen</button><button type="button" class="tt-btn tt-onlyfull" data-act="exitfull">✕ Vollbild beenden</button></div></div>';
  el.res.innerHTML=h; el.res.hidden=false; el.stage.hidden=true;
  R.missed=miss; AR("done",{acc:a});
  var b=el.res.querySelector(".tt-go"); if(b){ try{ b.focus({preventScroll:true}); }catch(e){ b.focus(); } }
  if(!isFull) el.res.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"});
  if(!reduced()&&(a>=95||isBest||isHigh)){
    var st=el.res.querySelectorAll(".tt-stat"), rounds=0;
    (function party(){ for(var q=0;q<st.length;q++) fxBurst(st[q],16,5.5,true); if(++rounds<3) setTimeout(party,260); })();
    [523.25,659.25,783.99,1046.5,1318.5].forEach(function(f,q){ tone(f,q*0.09,0.3,"triangle",0.07); });
  }
  el.live.textContent="Runde beendet. "+R.perfect+" von "+n+" fehlerfrei. "+fmt(w)+" Wörter pro Minute, "+fmt(a)+" Prozent Genauigkeit.";
}

/* ---------- Aufbau ---------- */
function seg(name,opts,val){
  return '<div class="tt-seg" role="group" data-seg="'+name+'">'+opts.map(function(o){ return '<button type="button" data-v="'+o[0]+'" aria-pressed="'+(String(val)===String(o[0]))+'">'+o[1]+'</button>'; }).join("")+'</div>';
}
function build(){
  var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
  var canSpeak=false; try{ canSpeak=("speechSynthesis" in window)&&typeof SpeechSynthesisUtterance!=="undefined"; }catch(e){}
  root.innerHTML=''
  +'<div class="tt-arena" id="ttArena"><canvas class="tt-fx" id="ttFx" aria-hidden="true"></canvas>'
  +'<div class="tt-stage" id="ttStage" style="margin-top:0">'
  +'<div class="tt-kind" role="group" aria-label="Was möchtest du üben?">'+seg("kind",[["lex","⌨ Fachbegriffe tippen"],["gram","✍ Grammatik-Lücken"]],S.kind)+'</div>'
  +'<div class="tt-top"><span class="tt-prog" id="ttProg"></span><div class="tt-bar" aria-hidden="true"><i id="ttBar"></i></div><button type="button" class="tt-btn" data-act="sound" id="ttSound" aria-pressed="false">🔇 Sound aus</button><button type="button" class="tt-btn" data-act="full" id="ttFull" aria-pressed="false">⛶ Vollbild</button><button type="button" class="tt-btn" data-act="sofa" title="'+((window.GWSofa&&window.GWSofa.tip)||"").replace("Fragen","Begriffe")+'">🛋 Sofa-Modus</button><button type="button" class="tt-btn" data-act="new">Neue Runde</button></div>'
  +'<div class="tt-wordbox" id="ttBox">'
  +'<input class="tt-inp" id="ttInp" type="text" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="next" aria-describedby="ttHelp">'
  +'<div class="tt-word" id="ttWord" aria-hidden="true"></div>'
  +'<div class="tt-gde" id="ttGde" lang="de"></div>'
  +'<div class="tt-de" id="ttDe"></div>'
  +'<div class="tt-ghint tt-gonly" id="ttGh"></div><div class="tt-gtip tt-gonly" id="ttGt" aria-live="polite"></div>'
  +'<div class="tt-tools">'+(canSpeak?'<button type="button" class="tt-btn tt-lexonly" data-act="say" aria-label="Wort auf Englisch anhören">🔊 Anhören</button>':'')+'<button type="button" class="tt-btn tt-gonly" data-act="tip" id="ttTipB" title="Hilfe in drei Stufen. Jeder Tipp kostet ein paar Punkte.">💡 Tipp</button><button type="button" class="tt-btn tt-gonly" data-act="solve" id="ttSolveB" title="Zeigt die richtige Lösung. Dafür gibt es keine Punkte.">Lösung zeigen</button>'+'<button type="button" class="tt-btn" data-act="peek" id="ttShow" hidden>Wort noch einmal zeigen</button><button type="button" class="tt-btn" data-act="toresult" id="ttToRes" hidden>Zum Ergebnis ▶</button></div>'
  +'<button type="button" class="tt-nav tt-nav-l" id="ttPrev" data-act="prev" aria-label="Vorheriges Wort ansehen" title="Vorheriges Wort (Pfeil links)">‹</button>'
  +'<button type="button" class="tt-nav tt-nav-r" id="ttNext" data-act="next" aria-label="Nächstes Wort ansehen" title="Nächstes Wort (Pfeil rechts)">›</button>'
  +'<span class="tt-tap" aria-hidden="true">▶ Hier klicken und lostippen</span>'
  +'</div>'
  +'<p class="tt-sr" id="ttHelp">Tippe das Wort Buchstabe für Buchstabe. Bei einem falschen Buchstaben bleibt die Markierung stehen, bis der richtige getippt ist.</p>'
  +'<p class="tt-fb tt-note" id="ttFb" aria-live="polite">Tippe das Wort so schnell und genau, wie du kannst. Die Uhr startet mit deinem ersten Anschlag.</p>'
  +'<p class="tt-caps" id="ttCaps" hidden>Hinweis: Die Feststelltaste (Caps Lock) ist aktiv.</p>'
  +'<button type="button" class="tt-fshint" data-act="full"><span aria-hidden="true">⛶</span> Tipp: Wechsle in den Vollbildmodus. Dort siehst du zu jedem Begriff eine Erklärung.</button>'
  +'<div class="tt-kb" id="ttKb" aria-hidden="true"></div>'
  +'<p class="tt-legend" aria-hidden="true"><span><i style="box-shadow:0 0 0 2px var(--accent) inset"></i>nächste Taste</span><span><i style="background:var(--ok)"></i>richtig getippt</span><span><i style="background:var(--tt-bad)"></i>daneben</span></p>'
  +'<div class="tt-stats"><div class="tt-stat"><b id="ttScore">0</b><span>Punkte</span></div><div class="tt-stat"><b id="ttStreak">×1</b><span>Combo</span></div><div class="tt-stat"><b id="ttWpm">–</b><span>Wörter pro Minute</span></div><div class="tt-stat"><b id="ttAcc">–</b><span>Genauigkeit</span></div><div class="tt-fsbar"><label for="ttLfs2" id="ttLfs2L">Lernfeld</label><select class="tt-sel tt-mini" id="ttLfs2" title="Lernfeld wechseln"></select><select class="tt-sel tt-mini" id="ttCat2" title="Thema wechseln" aria-label="Thema"></select></div></div>'
  +'<div class="tt-ibox" id="ttIbox" role="note" aria-label="Erklärung zum aktuellen Begriff"></div>'
  +'</div>'
  +'<div class="tt-res" id="ttRes" hidden></div><div class="tt-sofa" id="ttSofa" hidden></div></div>'
  +'<div class="tt-card tt-set" style="margin-top:16px">'
  +'<div class="tt-row">'
  +'<div class="tt-f"><span class="tt-lab">Was möchtest du üben?</span>'+seg("kind",[["lex","Fachbegriffe tippen"],["gram","Grammatik-Lücken"]],S.kind)+'</div>'
  +'</div><div class="tt-row">'
  +'<div class="tt-f tt-gonly"><label class="tt-lab" for="ttGq">Thema suchen</label><input class="tt-gq" id="ttGq" type="search" autocomplete="off" placeholder="Wort oder Nummer, z. B. passive oder 100"></div>'
  +'<div class="tt-f"><label class="tt-lab" for="ttLfs" id="ttLfsL">Lernfeld</label><select class="tt-sel" id="ttLfs"></select></div>'
  +'<div class="tt-f"><label class="tt-lab" for="ttCat" id="ttCatL">Thema</label><select class="tt-sel" id="ttCat"></select></div>'
  +'</div><div class="tt-row">'
  +'<div class="tt-f tt-lexonly"><span class="tt-lab">Wortlänge</span>'+seg("len",[["s","Kurz"],["m","Mittel"],["l","Alle"]],S.len)+'</div>'
  +'<div class="tt-f"><span class="tt-lab">Wörter pro Runde</span>'+seg("count",[[10,"10"],[20,"20"],[30,"30"]],S.count)+'</div>'
  +'<div class="tt-f tt-lexonly"><span class="tt-lab">Übungsart</span>'+seg("mode",[["copy","Abtippen"],["mem","Aus dem Gedächtnis"]],S.mode)+'</div>'
  +'</div><div class="tt-row">'
  +'<div class="tt-f"><span class="tt-lab">Tastatur</span>'+seg("layout",[["de","QWERTZ (DE/AT)"],["us","QWERTY (US)"]],S.layout)+'</div>'
  +'<label class="tt-chk tt-lexonly"><input type="checkbox" id="ttGuide"'+(S.guide?" checked":"")+'> Nächste Taste anzeigen</label>'
  +'<label class="tt-chk tt-lexonly"><input type="checkbox" id="ttCs"'+(S.cs?" checked":"")+'> Groß-/Kleinschreibung beachten</label>'
  +'</div>'
  +'<p class="tt-info tt-gonly">So geht es: Tippe die Form, die in die Lücke passt. Groß- und Kleinschreibung spielt keine Rolle, und Verneinungen darfst du ausschreiben oder verkürzen (did not oder didn’t). Wenn du nicht weiterkommst: „💡 Tipp“ hilft in drei Stufen, „Lösung zeigen“ zeigt die richtige Antwort, und nach zwei falschen Anschlägen an derselben Stelle erscheint der Buchstabe von selbst.</p>'
  +'<p class="tt-info" id="ttInfo"></p>'
  +'</div>'
  +'<div class="tt-card tt-set" style="margin-top:16px" id="ttProgCard">'
  +'<span class="tt-lab">Dein Fortschritt</span>'
  +'<div id="ttProg2"></div>'
  +'<div class="tt-row"><div class="tt-f"><span class="tt-lab">Begriffe</span>'+seg("pick",[["all","Alle"],["new","Neue zuerst"],["hard","Meine Fehlerwörter"]],S.pick)+'</div></div>'
  +'<div data-gwp="tt"></div>'
  +'</div>'
  +'<p class="tt-sr" id="ttLive" aria-live="polite"></p>';
  el={gde:root.querySelector("#ttGde"),gh:root.querySelector("#ttGh"),gt:root.querySelector("#ttGt"),tipB:root.querySelector("#ttTipB"),solveB:root.querySelector("#ttSolveB"),gq:root.querySelector("#ttGq"),sofa:root.querySelector("#ttSofa"),prog2:root.querySelector("#ttProg2"),lfs:root.querySelector("#ttLfs"),cat:root.querySelector("#ttCat"),info:root.querySelector("#ttInfo"),stage:root.querySelector("#ttStage"),
      prog:root.querySelector("#ttProg"),bar:root.querySelector("#ttBar"),box:root.querySelector("#ttBox"),inp:root.querySelector("#ttInp"),
      word:root.querySelector("#ttWord"),de:root.querySelector("#ttDe"),show:root.querySelector("#ttShow"),fb:root.querySelector("#ttFb"),
      caps:root.querySelector("#ttCaps"),sWpm:root.querySelector("#ttWpm"),sAcc:root.querySelector("#ttAcc"),sStreak:root.querySelector("#ttStreak"),
      kb:root.querySelector("#ttKb"),arena:root.querySelector("#ttArena"),prev:root.querySelector("#ttPrev"),next:root.querySelector("#ttNext"),toRes:root.querySelector("#ttToRes"),ibox:root.querySelector("#ttIbox"),lfs2:root.querySelector("#ttLfs2"),cat2:root.querySelector("#ttCat2"),sScore:root.querySelector("#ttScore"),full:root.querySelector("#ttFull"),sound:root.querySelector("#ttSound"),res:root.querySelector("#ttRes"),live:root.querySelector("#ttLive")};
  FX.c=root.querySelector("#ttFx"); FX.ctx=FX.c.getContext("2d"); soundBtn();
  AR("attach",{el:el,S:S,P:P,persist:persist,reduced:reduced,ac:function(){ return AC; },isFull:function(){ return isFull; },R:function(){ return R; },high:function(){ return HIGH; }});
  buildKeyboard(); applyKind(); bind();
  var pr=P.round;
  if(pr&&(pr.kind||"lex")===S.kind&&Array.isArray(pr.items)&&pr.items.length&&pr.i>0&&pr.i<pr.items.length&&pr.items.every(function(x){ return x&&typeof x.t==="string"&&typable(x.t); })){
    newRound(pr.items,pr);
    feedback("Willkommen zurück! Deine Runde geht bei "+(GM()?"Lücke ":"Wort ")+(R.i+1)+" von "+R.items.length+" weiter.","tt-note");
  } else newRound();
}
function chips(){
  if(GM()){ el.lfs.innerHTML=gramOpts(GQ); el.lfs2.innerHTML=gramOpts(""); return; }
  var all=S.lfs.length!==1;
  el.lfs.innerHTML=el.lfs2.innerHTML='<option value="*"'+(all?" selected":"")+'>Alle Lernfelder</option>'+DATA.lfs.map(function(lf){
    return '<option value="'+esc(lf.id)+'"'+(!all&&S.lfs[0]===lf.id?" selected":"")+'>'+esc(lf.id+" · "+String(lf.name||"").replace(/^(FIAE|FISI):\s*/,"$1 · "))+'</option>'; }).join("");
}
function cats(){
  if(GM()){
    var T=GT(), z=S.g.indexOf("z:")===0;
    if(T&&S.glf!=="*"&&!T.bank[S.glf]) S.glf="*";
    el.cat.innerHTML=el.cat2.innerHTML=z?('<option value="*">Alle Lernfelder</option>'+(T?T.lfs.map(function(l){ return '<option value="'+esc(l[0])+'"'+(l[0]===S.glf?" selected":"")+'>'+esc(l[0]+" · "+l[1])+'</option>'; }).join(""):"")):'<option value="*">Lernfelder gemischt (im Thema enthalten)</option>';
    el.cat.disabled=el.cat2.disabled=!z; return;
  }
  var one=S.lfs.length===1?DATA.lfs.filter(function(l){ return l.id===S.lfs[0]; })[0]:null;
  if(!one){ S.cat=""; el.cat.innerHTML=el.cat2.innerHTML='<option value="">Alle Themen der Auswahl</option>'; el.cat.disabled=el.cat2.disabled=true; return; }
  el.cat.disabled=el.cat2.disabled=false;
  if(!one.cats.some(function(c){ return c.c===S.cat; })) S.cat="";
  el.cat.innerHTML=el.cat2.innerHTML='<option value="">Alle Themen in '+esc(one.id)+'</option>'+one.cats.map(function(c){ return '<option value="'+esc(c.c)+'"'+(c.c===S.cat?" selected":"")+'>'+esc(c.c)+'</option>'; }).join("");
}
function persist(){ save(SET_KEY,S); }
function say(){
  try{
    var w=curItem(); if(!w) return;
    var u=new SpeechSynthesisUtterance(w.t); u.lang="en-US"; u.rate=0.85;
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
  }catch(e){}
  el.inp.focus();
}
function bind(){
  function onLf(e){
    if(GM()){ S.g=e.target.value; GQ=e.target===el.lfs?GQ:""; if(e.target!==el.lfs&&el.gq) el.gq.value=""; chips(); cats(); persist(); newRound(); feedback("Neues Grammatikthema – los geht es mit der ersten Lücke.","tt-note"); if(e.target===el.lfs2) el.inp.focus(); return; }
    var id=e.target.value;
    S.lfs=id==="*"?DATA.lfs.map(function(l){ return l.id; }):[id];
    chips(); cats(); persist(); newRound();
    feedback("Neues Lernfeld – die Uhr startet mit deinem ersten Anschlag.","tt-note");
    if(e.target===el.lfs2) el.inp.focus();
  }
  el.lfs.addEventListener("change",onLf); el.lfs2.addEventListener("change",onLf);
  document.addEventListener("fullscreenchange",onFsChange); document.addEventListener("webkitfullscreenchange",onFsChange);
  el.arena.addEventListener("keydown",function(e){ if(e.key==="Escape"&&isFull&&!nativeFull){ e.preventDefault(); setFull(false); } });
  window.addEventListener("hashchange",function(){ if(isFull&&location.hash.slice(1).split("?")[0]!==ROUTE) setFull(false); });
  window.addEventListener("resize",function(){ FX.w=0; fitSoon(); });
  if(el.gq) el.gq.addEventListener("input",function(){ GQ=el.gq.value; el.lfs.innerHTML=gramOpts(GQ); });
  function onCat(e){ if(GM()){ S.glf=e.target.value; cats(); persist(); newRound(); feedback("Neues Lernfeld – los geht es mit der ersten Lücke.","tt-note"); if(e.target===el.cat2) el.inp.focus(); return; }
    S.cat=e.target.value; cats(); persist(); newRound(); if(e.target===el.cat2){ feedback("Neues Thema – die Uhr startet mit deinem ersten Anschlag.","tt-note"); el.inp.focus(); } }
  el.cat.addEventListener("change",onCat); el.cat2.addEventListener("change",onCat);
  root.addEventListener("click",function(e){
    var sb=e.target.closest(".tt-seg button");
    if(sb){
      var g=sb.parentNode, name=g.getAttribute("data-seg"), v=sb.getAttribute("data-v");
      S[name]=name==="count"?parseInt(v,10):v;
      g.querySelectorAll("button").forEach(function(x){ x.setAttribute("aria-pressed",String(x===sb)); });
      persist();
      if(name==="kind"){ if(SOFA) SOFA.off(); applyKind(); newRound(); feedback(GM()?"Grammatik-Lücken: Tippe die Form, die in die Lücke passt. „💡 Tipp“ hilft dir weiter.":"Tippe das Wort so schnell und genau, wie du kannst. Die Uhr startet mit deinem ersten Anschlag.","tt-note"); if(isFull) el.inp.focus(); }
      else if(name==="layout"){ buildKeyboard(); newRound(); } else newRound();
      return;
    }
    var a=e.target.closest("[data-act]");
    if(!a){ if(e.target.closest("#ttBox")&&!e.target.closest("button,a,select")) el.inp.focus(); return; }
    var act=a.getAttribute("data-act");
    if(act==="sofa"){ sofaGo(); }
    else if(act==="new"){ if(SOFA) SOFA.off(); newRound(); feedback("Neue Runde – die Uhr startet mit deinem ersten Anschlag.","tt-note"); el.inp.focus(); }
    else if(act==="retry"){ var m=(R&&R.missed)||[]; newRound(shuffle(m.slice())); feedback("Zweite Chance für diese Wörter – du schaffst das.","tt-note"); el.inp.focus(); }
    else if(act==="say") say();
    else if(act==="prev"||act==="next"){ nav(act==="prev"?-1:1); el.inp.focus(); }
    else if(act==="review"){ el.res.hidden=true; el.stage.hidden=false; R.view=R.items.length-1; paintReview(); fitSoon(); el.inp.focus(); }
    else if(act==="toresult"){ el.stage.hidden=true; el.res.hidden=false; var rb=el.res.querySelector(".tt-go"); if(rb) rb.focus(); }
    else if(act==="full") setFull(!isFull);
    else if(act==="exitfull") setFull(false);
    else if(act==="lang"){ oneLang=oneLang==="en"?"de":"en"; paintInfo(); }
    else if(act==="sound"){ S.sound=!S.sound; persist(); soundBtn(); ensureAC(); tone(783.99,0,0.18,"triangle",0.07); if(!el.stage.hidden) el.inp.focus(); }
    else if(act==="peek") peekAgain();
    else if(act==="tip") tip();
    else if(act==="solve") solve();
  });
  root.querySelector("#ttGuide").addEventListener("change",function(e){ S.guide=e.target.checked; persist(); showNext(); });
  root.querySelector("#ttCs").addEventListener("change",function(e){ S.cs=e.target.checked; persist(); showNext(); });
  el.inp.addEventListener("focus",function(){ el.stage.classList.add("tt-focus"); if(!GM()&&S.mode==="mem"&&R&&R.state==="run"&&R.pos===0&&!R.masked) startPeek(); });
  el.inp.addEventListener("blur",function(){ el.stage.classList.remove("tt-focus"); });
  el.inp.addEventListener("input",function(){
    var v=el.inp.value, add="";
    if(v.length>prevVal.length&&v.indexOf(prevVal)===0) add=v.slice(prevVal.length);
    else if(v.length>prevVal.length) add=v.slice(-1);
    prevVal=v;
    for(var i=0;i<add.length;i++) typed(add.charAt(i));
    if(v.length>60){ el.inp.value=""; prevVal=""; }
  });
  el.inp.addEventListener("keydown",function(e){
    try{ el.caps.hidden=!(e.getModifierState&&e.getModifierState("CapsLock")); }catch(x){}
    var k=e.key, n=null; ensureAC();
    if(k==="ArrowLeft"||k==="ArrowRight"){ e.preventDefault(); nav(k==="ArrowLeft"?-1:1); return; }
    if(k==="Shift") n=keyEls["key:"+(e.location===2?"ShiftR":"ShiftL")];
    else if(k==="Backspace"||k==="Tab"||k==="CapsLock") n=keyEls["key:"+k];
    else if(k==="Enter"){ n=keyEls["key:Enter"]; e.preventDefault(); }
    if(n) n.classList.add("tt-down");
  });
  el.inp.addEventListener("keyup",function(e){
    try{ el.caps.hidden=!(e.getModifierState&&e.getModifierState("CapsLock")); }catch(x){}
    el.kb.querySelectorAll(".tt-down").forEach(function(n){ n.classList.remove("tt-down"); });
  });
  el.inp.addEventListener("paste",function(e){ e.preventDefault(); });
  el.inp.addEventListener("drop",function(e){ e.preventDefault(); });
}


/* ---------- Sofa-Modus (gemeinsame Logik in sofa.js): Begriff 20 Sekunden, dann Übersetzung und Erklärung ---------- */
var SOFA=null, SQ=[], SFRESH=true, SMOVED=false;
/* Set zu Ende: mit Thema weiter zum nächsten Thema (am Ende des Lernfelds zum nächsten Lernfeld), ohne Thema zum nächsten Lernfeld. */
function sofaStep(){
  if(GM()){ var o=gramOrder(), i=o.indexOf(S.g); if(i<0) return; S.g=o[(i+1)%o.length]; chips(); cats(); persist(); info(); SMOVED=true; return; }
  if(S.lfs.length!==1) return;
  var L=DATA.lfs, li=0; L.forEach(function(l,i){ if(l.id===S.lfs[0]) li=i; });
  var lf=L[li], ci=-1; (lf.cats||[]).forEach(function(c,i){ if(c.c===S.cat) ci=i; });
  if(S.cat&&ci>-1&&ci<lf.cats.length-1) S.cat=lf.cats[ci+1].c;
  else { var nx=L[(li+1)%L.length]; S.lfs=[nx.id]; S.cat=(S.cat&&nx.cats&&nx.cats.length)?nx.cats[0].c:""; }
  chips(); cats(); persist(); info(); SMOVED=true;
}
function sofaInfo(w){
  var pl=PLUS[w.lf];
  if(pl===undefined&&PLUS_LFS.indexOf(w.lf)>-1){
    PLUS[w.lf]=null;
    (function(id){ fetch("lexplus-"+id+".json").then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).then(function(x){ PLUS[id]=(x&&x.d)||{}; }).catch(function(){ PLUS[id]={}; }).then(function(){ paintInfo(); if(SOFA) SOFA.refresh(); }); })(w.lf);
  }
  pl=PLUS[w.lf];
  return (pl&&(pl[w.k]||pl[w.t]))||(INFO?(INFO[w.k]||INFO[w.t]||INFO[w.k.toLowerCase()]||INFO[w.t.toLowerCase()]):null);
}
function sofaNext(){
  if(GM()){
    if(!SQ.length){ if(!SFRESH) sofaStep(); SFRESH=false; SQ=shuffle(gramPool().slice()); }
    var g=null; while(SQ.length&&!g) g=gramItem(SQ.shift());
    if(!g) return null;
    return {tag:g.c+(g.lf?" · "+g.lf:""), task:"Welche Form passt in die Lücke?", taskA:"Hier ist die <b>Lösung</b>.",
      q:esc(g.g.pre)+'<span class="gsf-gap">&nbsp;</span>'+esc(g.g.post)+'<small>'+hintHtml(g).replace(/<span class="tt-opt[^"]*">/g,"<b>").replace(/<\/span>/g,"</b> ·").replace(/ ·$/,"")+'</small>',
      qa:esc(g.g.pre)+'<span class="gsf-gap gsf-fill">'+esc(g.t)+'</span>'+esc(g.g.post),
      ex:function(){ var T=GT(), h='<p><b>'+esc(g.c)+'</b></p>'; if(g.g.z&&T&&T.formula){ var inf=(T.info||{})[T.by[g.g.z].b]||{}; h+='<p><span class="gsf-lab">Bauplan</span>'+esc(T.formula(g.g.z,g.g.f))+'</p>'+(inf.use?'<p><span class="gsf-lab">Verwendung</span>'+esc(inf.use)+'</p>':''); } return h; }};
  }
  if(!SQ.length){ if(!SFRESH) sofaStep(); SFRESH=false; SQ=shuffle(pool()); }
  var w=SQ.shift(); if(!w) return null;
  sofaInfo(w);
  var term='<span class="gsf-term">'+esc(w.t)+'</span>';
  return {tag:w.lf+(w.c?" · "+w.c:""), task:"Was bedeutet dieser Begriff, und wie heißt er auf Deutsch?", taskA:"Hier sind <b>Übersetzung und Erklärung</b>.",
    q:term, qa:term+(w.d?'<small>= <b>'+esc(w.d)+'</b></small>':''),
    ex:function(){
      var inf=sofaInfo(w), h="";
      if(inf&&inf[0]){
        h+='<p><span class="gsf-lab">English</span>'+esc(inf[0])+'</p>';
        if(inf[1]) h+='<p><span class="gsf-lab">Deutsch</span>'+esc(inf[1])+'</p>';
        if(inf[2]) h+='<p><span class="gsf-lab">Beispiel</span>'+esc(inf[2]).split("{}").join('<b>'+esc(plainTerm(w.t))+'</b>')+'</p>';
      } else if(w.d) h+='<p><b>'+esc(w.t)+'</b> = '+esc(w.d)+'</p>';
      return h;
    }};
}
function sofaShow(on){
  if(!el.sofa) return;
  el.sofa.hidden=!on; AR("sofa",on);
  if(on){ el.stage.hidden=true; el.res.hidden=true; }
  else if(R&&R.state==="done"&&el.res.innerHTML){ el.res.hidden=false; el.stage.hidden=true; }
  else el.stage.hidden=false;
}
function sofaGo(){
  SQ=[]; SFRESH=true;
  if(isFull) setFull(false);
  if(!SOFA&&window.GWSofa) SOFA=window.GWSofa.create({host:function(){ return el.sofa; },card:true,next:sofaNext,onOff:function(){ sofaShow(false); if(SMOVED){ SMOVED=false; newRound(); } }});
  if(!SOFA){ return; }
  if(GM()&&needUnits()&&GRS<2){ feedback("Die Grammatikaufgaben werden geladen …","tt-note"); gramLoad(function(){ if(GM()) sofaGo(); }); return; }
  sofaShow(true);
  if(!SOFA.start()){ sofaShow(false); feedback(GM()?"Für diese Auswahl gibt es keine Lückensätze. Wähle bitte ein anderes Grammatikthema.":"Für diese Auswahl gibt es keine Begriffe. Wähle bitte ein anderes Lernfeld oder eine andere Wortlänge.","tt-note"); return; }
  try{ el.arena.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); }catch(e){}
}
function init(){
  root=document.getElementById(ROOT_ID);
  if(!root||built||loading) return;
  loading=true;
  root.innerHTML='<p class="hint">Der Tipptrainer wird geladen …</p>';
  var s=load(SET_KEY); if(s&&typeof s==="object"){ ["len","count","mode","layout","guide","cs","cat","sound","pick","kind","g","glf","arena"].forEach(function(k){ if(s[k]!=null) S[k]=s[k]; }); if(Array.isArray(s.lfs)&&s.lfs.length) S.lfs=s.lfs; }
  if(!LAYOUTS[S.layout]) S.layout="de";
  if(["all","new","hard"].indexOf(S.pick)<0) S.pick="all";
  if(S.kind!=="gram") S.kind="lex"; if(!/^(z:[a-z_*]+|[ub]:\d+)$/.test(String(S.g))) S.g="z:*"; S.glf=String(S.glf||"*");
  loadProg();
  if([10,20,30].indexOf(S.count)<0) S.count=10;
  fetch("lexicon.json").then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).then(function(d){
    DATA=d; var ids=(d.lfs||[]).map(function(l){ return l.id; });
    S.lfs=S.lfs.filter(function(x){ return ids.indexOf(x)>-1; }); if(!S.lfs.length) S.lfs=[ids[0]]; else if(S.lfs.length>1) S.lfs=ids.slice();
    built=true; loading=false; build();
    fetch("lexinfo.json").then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).then(function(x){ INFO=(x&&x.d)||{}; paintInfo(); }).catch(function(){ INFO={}; paintInfo(); });
  }).catch(function(){
    loading=false;
    root.innerHTML='<p class="hint">Der Tipptrainer konnte nicht geladen werden. Bitte lade die Seite neu.</p>';
  });
}
function check(){ if(location.hash.slice(1).split("?")[0]===ROUTE) init(); }
window.GWTipp={gapRow:gapRow,stats:function(){ var o={}; if(GR) Object.keys(GR).forEach(function(k){ o[k]=unitRows(parseInt(k,10)).length; }); return o; },state:function(){ return {S:S,R:R,P:P,GRS:GRS}; }};
window.addEventListener("hashchange",check);
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",check); else check();
})();
