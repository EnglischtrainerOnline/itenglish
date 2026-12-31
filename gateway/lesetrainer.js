/* Lesetrainer (#page-lesetrainer, Container #lrApp): englischen Text lesen, unbekannte Wörter anklicken, sofort die deutsche Übersetzung sehen und als Wortliste speichern.
   Text: eingefügt, Datei oder Link (textsource.js). Jedes Wort ist ein <span class="lr-w" data-i>, übersetzte Stellen stehen in <ruby class="lr-m">.
   Übersetzung, der Reihe nach: 1 Fachbegriffe des Vokabeltrainers (lexicon.json), 2 Wörterbuch wb/xx.json (tools/build_dictionary.py), 3 Übersetzer im Browser (Translator, Chrome und Edge am Computer),
   4 MyMemory (api.mymemory.translated.net), erst nach Zustimmung (lrSet1.o). Kennt der Browser-Übersetzer den Satz, wählt er auch die passende Bedeutung aus (byContext).
   Eine Runde hat höchstens MAX Einträge, danach wandern sie in die Sammlung. W = alle Einträge: {n Nummer, w Stelle im Text, b Grundform, d Deutsch, g Bedeutungen, s Satz, k Text, f/t erstes/letztes Wort, r in dieser Runde, x Fachbegriff}.
   Dokument: Jeder Eintrag steht sofort in „Mein Dokument“, nach Texten geordnet, mit Titel und Quelle (SRC[k] = {t Titel, s Quelle, d Datum}; die Quelle lässt sich dort ändern).
   Beispielsätze im Dokument (e.ex = [Englisch, Deutsch, Tatoeba-Nachweis]): Niveau B1–B2 mit Übersetzung, aus ex/xx.json (tools/build_examples.py), passend zur gewählten Bedeutung.
   Speicher (nur im Browser): lrTexts1, lrList1, lrSrc1, lrSet1. */
(function(){
"use strict";
var root=document.getElementById("lrApp"); if(!root) return;
var X=window.GWText,MAX=12,PHR=12,LIMIT=120000,KEEP=6,CAP=600,KT="lrTexts1",KL="lrList1",KS="lrSet1",KQ="lrSrc1";
function $(s){ return root.querySelector(s); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function svg(d,f){ return '<svg viewBox="0 0 24 24" fill="'+(f?"currentColor":"none")+'" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'; }
var I={say:svg("M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"),x:svg("M6 6l12 12M18 6L6 18"),full:svg("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5")};
function load(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)||"null"); return v||d; }catch(e){ return d; } }
function put(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); return true; }catch(e){ return false; } }

var DEMO=[
["A2–B1 · The slow computer","Tom works at the IT service desk of a small company. This morning, a colleague from the accounting department sends him a ticket. Her computer is very slow, and she cannot open her spreadsheets.\n\nTom checks the computer remotely. He opens the task manager and sees that the memory is almost full. Many programs start automatically when the computer boots, and most of them are not necessary.\n\nHe disables these programs and installs the missing updates. Then he restarts the computer. It takes only thirty seconds until everything is ready.\n\nFinally, Tom writes down the solution in the knowledge base. If another employee has the same issue, his team can solve it much faster."],
["B1–B2 · A lesson about backups","Last year, a mid-sized logistics company learned an expensive lesson. An employee opened an attachment that looked like an ordinary invoice. Within a few hours, ransomware had encrypted most of the files on the company network.\n\nThe administrators stayed calm at first because they had set up a daily backup. However, the backup server was permanently connected to the same network, so the attackers had encrypted the backups as well.\n\nIn the end, the team was able to restore most of the data from an older external drive. Nevertheless, two weeks of work were lost, and the warehouse had to rely on paper lists for several days.\n\nToday, the company keeps an additional offline copy in a different building. The administrators also carry out a restore test every month, since a backup that nobody has tested is little more than a hope."]
];

/* ---------- Zustand ---------- */
var set=load(KS,{}); if(!(set.f>=16&&set.f<=40)) set.f=20;
var texts=load(KT,[]); if(!Array.isArray(texts)) texts=[]; texts=texts.filter(function(t){ return t&&typeof t.x==="string"&&t.x&&t.k; });
var W=load(KL,[]); if(!Array.isArray(W)) W=[]; W=W.filter(function(e){ return e&&e.b&&e.n; });
var SRC=load(KQ,{}); if(typeof SRC!=="object"||Array.isArray(SRC)) SRC={};
function saveS(){ Object.keys(SRC).forEach(function(k){ if(!(doc&&doc.k===k)&&!texts.some(function(t){ return t.k===k; })&&!W.some(function(e){ return e.k===k; })) delete SRC[k]; }); put(KQ,SRC); }
var num=W.reduce(function(a,e){ return Math.max(a,e.n); },0),doc=null,TK=[],EL=[],cur=0,sel=null,busy=0,editing=null,online=0;
function saveW(){ put(KL,W.map(function(e){ var o={}; Object.keys(e).forEach(function(k){ if(k!=="p"&&k!=="xl") o[k]=e[k]; }); return o; })); }
function saveT(){ while(!put(KT,texts)&&texts.length>1) texts.pop(); }
function round(){ return W.filter(function(e){ return e.r; }); }
function by(n){ return W.filter(function(e){ return e.n===+n; })[0]; }
function hash(s){ var h=5381; for(var i=0;i<s.length;i++) h=(h*33^s.charCodeAt(i))>>>0; return h.toString(36)+s.length.toString(36); }

/* ---------- Wörterbuch ---------- */
var WB={};
function bucket(w){ var h=0; for(var i=0;i<w.length;i++) h=(Math.imul(h,31)+w.charCodeAt(i))>>>0; return ("0"+((h^(h>>>8)^(h>>>16))&255).toString(16)).slice(-2); }
function wb(w){ var b=bucket(w); if(!WB[b]) WB[b]=fetch("wb/"+b+".json").then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).catch(function(e){ delete WB[b]; throw e; }); return WB[b]; }
function own(o,k){ return Object.prototype.hasOwnProperty.call(o,k)?o[k]:null; }
/* Eintrag zu einem Wort oder Ausdruck; ~ = unregelmäßige Form */
function look(k){ return wb(k.split(" ")[0]).then(function(o){ return {e:own(o,k),i:own(o,"~"+k)}; }); }
function low(s){ return s.toLowerCase().replace(/[’`]/g,"'"); }
var ASIS=" news is has was does goods customs always perhaps besides less across sometimes this its yes us gas bus alias status as plus means thanks politics physics mathematics economics electronics series species process access address business analysis basis focus virus campus bonus canvas ";
/* mögliche Grundformen: [Form, Art] */
function forms(w){ var a=[],m; w=w.replace(/'s$|s'$/,function(x){ return x==="s'"?"s":""; });
  function add(x,t){ if(x.length>1) a.push([x,t]); }
  if(/s$/.test(w)&&!/(ss|us|is)$/.test(w)&&ASIS.indexOf(" "+w+" ")<0){ if(/ies$/.test(w)) add(w.slice(0,-3)+"y","s"); if(/(s|x|z|ch|sh|o)es$/.test(w)) add(w.slice(0,-2),"s"); add(w.slice(0,-1),"s"); if(/ves$/.test(w)){ add(w.slice(0,-3)+"f","s"); add(w.slice(0,-3)+"fe","s"); } }
  if((m=/^(.{2,})(ed|ing)$/.exec(w))){ var t=m[2]==="ed"?"d":"g",b=m[1]; if(/(.)\1$/.test(b)&&!/(ss|ll|zz|ff)$/.test(b)) add(b.slice(0,-1),t); add(b+"e",t); add(b,t); if(/ll$/.test(b)) add(b.slice(0,-1),t); if(t==="d"&&/i$/.test(b)) add(b.slice(0,-1)+"y",t); if(t==="g"&&/y$/.test(b)) add(b.slice(0,-1)+"ie",t); }
  if((m=/^(.{3,})(er|est)$/.exec(w))){ var c=m[1]; if(/i$/.test(c)) add(c.slice(0,-1)+"y","c"); if(/(.)\1$/.test(c)) add(c.slice(0,-1),"c"); add(c+"e","c"); add(c,"c"); }
  return a; }
var SUBJ=" i you we they to will would can could may might must should shall do does did not don't doesn't didn't won't can't cannot let's please who he she it which that people users and or then also always never often usually automatically ",
 BE=" is are was were be been being am 's 're 'm get gets got keep keeps kept has have had already ",
 DET=" the a an this these those my your his her its our their of in on for with from by no each every some any many several few one two three another other all most more first second last next new without between under over about into during per via ";
/* Wortart aus der Umgebung raten: v, n, a oder "" */
function guess(f,t){ var p=TK[f-1],nx=TK[t+1],w=low(TK[f].w),q=p&&p.n===TK[f].n?low(p.w):"",adj=nx&&nx.n===TK[f].n&&/^\s$/.test(nx.g)&&!/^(of|in|on|for|and|or|is|are|was|were|to|with|from|by|at|as|that|which|has|have|had|can|will|must)$/.test(low(nx.w));
  q=" "+q+" "; if(q==="  ") return "";
  if(q===" to "||(SUBJ.indexOf(q)>=0&&!/^ (and|or|that|it|he|she|which|who) $/.test(q))) return /ing$/.test(w)?"":"v";
  if(/^ (it|he|she|which|who|that) $/.test(q)&&/(s|ed)$/.test(w)) return "v";
  if(BE.indexOf(q)>=0) return /(ing|ed|en)$/.test(w)?"v":"a";
  if(DET.indexOf(q)>=0) return adj?"a":"n";
  if(/s$/.test(w)&&nx&&nx.n===TK[f].n&&(/^(the|a|an|this|these|his|her|its|their|our|my|your|it|them|him|us|me|down|up|that)$/.test(low(nx.w))||(/^[A-Z][a-z]+$/.test(p.w)&&/^(at|as|in|on|for|with|to)$/.test(low(nx.w))))) return "v";
  if((!nx||nx.n!==TK[f].n||!/^\s$/.test(nx.g))&&!/(ing|ed|ly|s)$/.test(w)) return "n";
  return ""; }
/* [[Art, [deutsch…]], …] -> flache Liste mit der passenden Wortart zuerst */
function order(g,want){ var o=want?g.filter(function(x){ return x[0]===want; }).concat(g.filter(function(x){ return x[0]!==want; })):g.slice(); if(want==="a"&&g.length&&g[0][0]!=="a"&&!g.some(function(x){ return x[0]==="a"; })) o=order(g,"n"); return o; }
function merge(a,b){ var seen={},out=[]; (a||[]).concat(b||[]).forEach(function(x){ var l=x[1].filter(function(d){ var k=d.toLowerCase(); if(seen[k]) return false; seen[k]=1; return true; }); if(l.length) out.push([x[0],l]); }); return out; }

/* Fachbegriffe des Vokabeltrainers */
var LEX=null,LXN=1,LEXP=null;
function norm(s){ return low(String(s)).replace(/\s*\([^)]*\)\s*$/,"").replace(/[^a-z0-9+#äöüß]+/g," ").trim(); }
function lex(){ return LEXP||(LEXP=fetch("lexicon.json").then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){ LEX=Object.create(null); d.lfs.forEach(function(l){ l.cats.forEach(function(c){ c.t.forEach(function(x){ var k=norm(x[0]); if(!k||!x[1]) return; LXN=Math.max(LXN,k.split(" ").length); (LEX[k]=LEX[k]||[]).push({t:x[0],d:x[1],lf:l.id,c:c.c}); }); }); }); }).catch(function(){ LEXP=null; LEX=LEX||Object.create(null); })); }
function term(s){ if(!LEX) return null; var k=norm(s),e=LEX[k]; if(!e&&/[^s]s$/.test(k)) e=LEX[k.slice(0,-1)]||(/ies$/.test(k)?LEX[k.slice(0,-3)+"y"]:null)||(/(ss|x|ch|sh)es$/.test(k)?LEX[k.slice(0,-2)]:null); if(!e) return null; var up=/^[A-ZÄÖÜ][A-Z0-9ÄÖÜ&/-]+$/; return e.filter(function(q){ return /^[a-z0-9]/i.test(q.t)&&(!up.test(q.t)||s===s.toUpperCase()); })[0]||null; }
/* gleiche Bedeutung wie im Wörterbuch? */
function agree(d,g){ function n(x){ return x.toLowerCase().replace(/\/(in|r|innen)\b|\([^)]*\)/g,"").trim(); } var a=n(d).split(/\s*[;,]\s*/); return g.some(function(x){ return x[1].some(function(y){ y=n(y); return a.some(function(z){ return z===y||(y.length>4&&z.indexOf(y)>=0)||(z.length>4&&y.indexOf(z)>=0); }); }); }); }
/* Fachbegriff aus mehreren Wörtern, in dem Wort i steht */
function around(i){ if(!LEX) return null; for(var n=Math.min(5,LXN);n>1;n--) for(var a=Math.max(0,i-n+1);a<=i;a++){ var z=a+n-1; if(z>=TK.length||!joined(a,z)) continue; if(/^(the|a|an|to|of|is|are|and|or|in|on)$/i.test(TK[a].w)) continue; var t=term(text(a,z)); if(t) return [a,z,t]; } return null; }
function joined(a,z){ if(TK[a].n!==TK[z].n) return false; for(var i=a+1;i<=z;i++) if(!/^[ -]$/.test(TK[i].g)) return false; return true; }
function text(a,z){ var s=""; for(var i=a;i<=z;i++) s+=(i>a?TK[i].g:"")+TK[i].w; return s.replace(/\s+/g," "); }

/* Partikelverb (set up, write down): [erstes, letztes Wort] oder null */
var PART=/^(up|down|out|off|away|back)$/i;
function phrasal(i){ var a=PART.test(TK[i].w)?i-1:i; if(a<0||a+1>=TK.length||!PART.test(TK[a+1].w)||!joined(a,a+1)||at(a)||at(a+1)) return Promise.resolve(null); return phrase(text(a,a+1)).then(function(r){ return r&&r.g[0][0]==="v"?[a,a+1]:null; },function(){ return null; }); }
/* ein Wort: Promise {b, g} */
function word(w,want){ var k=low(w).replace(/^'+|'+$/g,""),fs=forms(k);
  return Promise.all([look(k)].concat(fs.map(function(f){ return look(f[0]); }))).then(function(r){
    var me=r[0].e,ir=r[0].i,best=null;
    for(var i=0;i<fs.length&&!best;i++){ var e=r[i+1].e,t=fs[i][1]; if(e&&(t==="s"?e.some(function(x){ return x[0]==="n"||x[0]==="v"; }):t==="c"?!(me&&(ir||me.some(function(x){ return x[0]==="n"||x[0]==="d"; })))&&e.some(function(x){ return x[0]==="a"||x[0]==="d"; }):e.some(function(x){ return x[0]==="v"; }))) best={b:fs[i][0],g:e,t:t}; }
    if(ir&&ir!==k) return look(ir).then(function(q){ var g=(q.e||[]); g=g.filter(function(x){ return x[0]==="v"; }).concat(g.filter(function(x){ return x[0]!=="v"; })); return {b:ir,g:merge(order(g,want==="v"?"v":""),me)}; });
    if(best&&me&&best.t!=="s"){ var a=me.some(function(x){ return x[0]==="a"; }),n=me.some(function(x){ return x[0]==="n"; });
      if((a&&best.t==="d"&&(want==="a"||want==="n"))||(a&&best.t==="g")||(a&&best.t==="c"&&!best.g.length)||(n&&best.t==="g"&&want!=="v")) return {b:k,g:order(me,a?"a":"n")};
      return {b:best.b,g:merge(order(best.g,best.t==="c"?"a":"v"),me)}; }
    if(best){ var o=order(best.g,best.t==="s"?want||"":best.t==="c"?"a":"v"); return {b:best.b,g:o}; }
    if(!me&&/-/.test(k)) return look(k.replace(/-/g," ")).then(function(q){ return q.e?{b:k,g:order(q.e,want)}:look(k.replace(/-/g,"")).then(function(z){ return z.e?{b:k,g:order(z.e,want)}:null; }); });
    return me?{b:k,g:order(me,want)}:null; }); }
/* fester Ausdruck im Wörterbuch, erstes und letztes Wort auch in der Grundform */
function phrase(s){ var a=low(s).split(" "); if(a.length>3) return Promise.resolve(null); var tries=[a.join(" ")];
  forms(a[0]).forEach(function(f){ tries.push([f[0]].concat(a.slice(1)).join(" ")); }); forms(a[a.length-1]).forEach(function(f){ if(f[1]==="s") tries.push(a.slice(0,-1).concat(f[0]).join(" ")); });
  return look(a[0]).then(function(r){ if(r.i) tries.push([r.i].concat(a.slice(1)).join(" ")); return Promise.all(tries.map(look)); }).then(function(r){ for(var i=0;i<r.length;i++) if(r[i].e) return {b:tries[i],g:r[i].e}; return null; }); }

/* ---------- Übersetzer im Browser und online ---------- */
var TR=null,TRstate="",OPT={sourceLanguage:"en",targetLanguage:"de"};
function native(start){ if(TR) return TR; if(!TRcan()) return null;
  if(!start&&TRstate!=="available") return null;
  TR=new Promise(function(ok,no){ var t=0,o=Object.assign({},OPT);           /* 15 s ohne Fortschritt beim Sprachpaket: aufgeben, dann hilft MyMemory */
    function wait(){ clearTimeout(t); t=setTimeout(function(){ no(new Error("slow")); },15000); }
    o.monitor=function(m){ m.addEventListener("downloadprogress",function(e){ wait(); var b=card.querySelector("[data-a=sent]:disabled"); if(b&&e.loaded<1) b.textContent="Sprachpaket: "+Math.round(e.loaded*100)+" %"; }); };
    wait(); window.Translator.create(o).then(function(x){ clearTimeout(t); ok(x); },no); }); TR.catch(function(){ TR=null; TRstate="unavailable"; }); return TR; }
if("Translator" in window) try{ window.Translator.availability(OPT).then(function(a){ TRstate=a; },function(){}); }catch(e){}
function mymem(s){ var q=s,enc=window.TextEncoder?new TextEncoder():null; if(enc) while(enc.encode(q).length>490) q=q.replace(/\s*\S+$/,"");
  return fetch("https://api.mymemory.translated.net/get?langpair=en|de&q="+encodeURIComponent(q),{credentials:"omit",referrerPolicy:"no-referrer"}).then(function(r){ return r.json(); }).then(function(j){ var t=j&&j.responseData&&j.responseData.translatedText; if(!t||+j.responseStatus!==200||/^MYMEMORY WARNING/i.test(t)) throw new Error("quota"); var d=document.createElement("textarea"); d.innerHTML=t; return d.value.trim()+(q!==s?" …":""); }); }
/* Text übersetzen; ohne Zustimmung nur mit dem Übersetzer im Browser */
function tr(s,click){ var n=native(click); if(n) return n.then(function(t){ return t.translate(s); }).then(function(d){ return d.trim(); }).catch(function(){ TR=null; TRstate="unavailable"; return tr(s,click); });
  return set.o?mymem(s):Promise.reject(new Error("ask")); }
/* Übersetzer im Browser bereit: Satz übersetzen und die Bedeutung nehmen, die darin vorkommt */
function stem(d){ var l=d.toLowerCase().replace(/^(sich|etw\.|jdn\.|jdm\.|auf|an|in|von|der|die|das|ein|eine) /g,"").split(/[ ,(]/)[0].replace(/(ieren|en|ern|eln|n|e|er)$/,""); return l.length>3?l:""; }
function byContext(e){ if(e.x||e.own||!e.s||!native()) return; tr(e.s).then(function(d){ e.p=d; if(!by(e.n)) return; var l=" "+d.toLowerCase(),hit=""; if(!e.own&&(e.g||[]).length){ var all=[]; e.g.forEach(function(x){ all=all.concat(x[1]); }); if(!stem(e.d)||l.indexOf(stem(e.d))<0) for(var i=0;i<all.length&&!hit;i++){ var s=stem(all[i]); if(s&&l.indexOf(s)>=0) hit=all[i]; } if(hit) e.d=hit; } changed(e); },function(){}); }

/* ---------- Oberfläche ---------- */
var st=document.createElement("style"); st.textContent=
"#lrApp{margin-top:22px;scroll-margin-top:84px}#lrApp [hidden]{display:none!important}.lr-c{border:1px solid var(--line);border-radius:18px;background:var(--surface);padding:20px}.lr-c h2{font:600 21px/1.25 var(--display);margin:0 0 4px}.lr-c h3{font:600 17px/1.3 var(--display);margin:0}.lr-c p{margin:0}.lr-mut{color:var(--muted);font-size:14.5px;line-height:1.5}"
+".lr-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:8px 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface2);color:var(--text);font:600 15px/1.2 var(--body);cursor:pointer;touch-action:manipulation;text-decoration:none}.lr-b:hover{border-color:var(--accent)}.lr-b svg{width:20px;height:20px;flex:none}.lr-b:disabled{opacity:.45;cursor:default}.lr-go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.lr-go:hover{filter:brightness(1.1)}.lr-i{width:44px;padding:0;flex:none}"
+".lr-tabs{display:flex;gap:4px;margin:16px 0 14px;border-bottom:1px solid var(--line)}.lr-tabs button{min-height:46px;padding:8px 16px;border:0;border-bottom:3px solid transparent;margin-bottom:-1px;background:none;color:var(--muted);font:600 16px/1.2 var(--body);cursor:pointer}.lr-tabs button[aria-selected=true]{color:var(--text);border-bottom-color:var(--accent)}"
+".lr-in{width:100%;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--text);font:400 17px/1.55 var(--body);padding:12px 14px}textarea.lr-in{min-height:210px;resize:vertical;display:block}.lr-in::placeholder{color:var(--muted);opacity:.85}.lr-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.lr-pane>.lr-row,.lr-pane>.lr-mut{margin-top:12px}.lr-lk{display:grid;grid-template-columns:1fr auto;gap:10px}"
+".lr-drop{border:2px dashed var(--line);border-radius:14px;padding:34px 16px;text-align:center;background:var(--bg)}.lr-drop.over{border-color:var(--accent)}.lr-drop p{margin-top:10px}.lr-msg{margin-top:12px!important;font-weight:600}.lr-msg.err{color:#FF9A8F}.lr-msg:empty{display:none}"
+".lr-sub{margin-top:22px}.lr-sub ul{display:grid;gap:8px;margin:8px 0 0;padding:0;list-style:none}.lr-sub li{display:flex;gap:8px}.lr-sub li>button:first-child{flex:1;min-width:0;justify-content:space-between;font-weight:500}.lr-sub b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lr-sub small{color:var(--muted);white-space:nowrap;font-size:13.5px}"
+".lr-hd{display:flex;flex-wrap:wrap;gap:10px 16px;justify-content:space-between;align-items:flex-start;margin-bottom:12px}.lr-hd>div:first-child{flex:1 1 260px;min-width:0}.lr-hd h2{overflow-wrap:anywhere}"
+".lr-gr{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(300px,1fr);gap:16px;align-items:start}"
+".lr-tx{position:relative;height:min(72vh,720px);overflow:auto;overscroll-behavior:contain;border:1px solid var(--line);border-radius:14px;background:var(--bg);padding:14px clamp(14px,3vw,34px) 24px;line-height:2.35;font-weight:400}.lr-tx p{margin:0 auto .5em;max-width:36em;overflow-wrap:break-word;content-visibility:auto;contain-intrinsic-size:auto 120px}.lr-tx:focus-visible{outline-offset:-2px}"
+".lr-w{cursor:pointer;border-radius:5px;padding:.06em 0}.lr-w:hover{background:color-mix(in srgb,var(--accent) 28%,transparent)}.lr-w.cur{outline:2px solid var(--accent);outline-offset:1px}"
+".lr-m{background:color-mix(in srgb,var(--accent) 22%,transparent);border-radius:5px;box-shadow:inset 0 -2px 0 var(--accent);cursor:pointer;ruby-position:over;ruby-align:center}ruby.lr-m{white-space:nowrap;overflow-wrap:normal}.lr-m.old{background:none;box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--accent) 50%,transparent)}.lr-m.on{background:color-mix(in srgb,var(--accent) 46%,transparent)}.lr-m rt{font:600 .66em/1.15 var(--body);color:var(--accent);user-select:none;-webkit-user-select:none;padding:0 .3em;letter-spacing:0}.lr-m.old rt{opacity:.75}"
+".lr-sd{display:grid;gap:14px;max-height:min(72vh,720px);overflow:auto;overscroll-behavior:contain;min-width:0}.lr-k{border:1px solid var(--line);border-radius:14px;background:var(--bg);padding:14px 16px;min-width:0}.lr-k:focus{outline:none}"
+".lr-en{display:flex;align-items:center;gap:10px;font:600 19px/1.3 var(--display);overflow-wrap:anywhere}.lr-en span{flex:1;min-width:0}.lr-en small{display:block;font:400 13.5px/1.4 var(--body);color:var(--muted)}.lr-de{font:700 27px/1.25 var(--display);color:var(--accent);margin:4px 0 10px!important;overflow-wrap:anywhere}.lr-lab{display:block;font:600 13.5px/1.3 var(--body);color:var(--muted);margin:12px 0 6px}"
+".lr-ch{display:flex;flex-wrap:wrap;gap:7px}.lr-ch button{min-height:36px;padding:5px 12px;border:1px solid var(--line);border-radius:999px;background:var(--surface2);color:var(--text);font:500 15px/1.25 var(--body);cursor:pointer;text-align:left}.lr-ch button:hover{border-color:var(--accent)}.lr-ch button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}"
+".lr-s{border-left:3px solid var(--line);padding-left:10px;font-size:15.5px;line-height:1.5;overflow-wrap:anywhere}.lr-s b{color:var(--accent)}.lr-s+.lr-s{margin-top:6px!important}.lr-k .lr-row{margin-top:12px}.lr-k .gwi{margin-top:12px;padding:10px 12px}.lr-k .gwi-cols{grid-template-columns:1fr}.lr-k .gwi-en{font-size:16px}.lr-k .gwi-de,.lr-k .gwi-ex{font-size:15.5px}"
+".lr-cnt{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.lr-cnt b{font:600 16px/1.2 var(--mono);color:var(--accent)}.lr-dots{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;margin:9px 0 4px}.lr-dots i{height:7px;border-radius:4px;background:var(--line)}.lr-dots i.y{background:var(--accent)}"
+".lr-l{margin:8px 0 0;padding:0;list-style:none}.lr-l li{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1.15fr) auto;gap:4px 7px;align-items:center;border-top:1px solid var(--line);padding:4px 0}.lr-l li:first-child{border-top:0}.lr-l .e{border:0;background:none;color:var(--text);font:600 15.5px/1.3 var(--body);text-align:left;padding:7px 0;cursor:pointer;overflow-wrap:anywhere}.lr-l .e:hover{color:var(--accent)}.lr-l input{width:100%;min-width:0;border:1px solid transparent;border-radius:8px;background:none;color:var(--text);font:400 15.5px/1.3 var(--body);padding:7px 6px}.lr-l input:hover,.lr-l input:focus{border-color:var(--line);background:var(--surface2)}.lr-l .d{width:34px;height:34px;padding:0;border:0;border-radius:8px;background:none;color:var(--muted);cursor:pointer}.lr-l .d:hover{color:#FF9A8F}.lr-l .d svg{width:17px;height:17px}"
+".lr-ask{border:1px solid var(--accent);border-radius:12px;padding:12px 14px;margin-top:10px}.lr-ask p+.lr-row{margin-top:10px}.lr-full{border-color:var(--accent)}.lr-chk{display:flex;gap:9px;align-items:center;margin-top:12px;font-size:15px;cursor:pointer}.lr-chk input{width:20px;height:20px;accent-color:var(--accent)}"
+".lr-src1{display:block;margin-top:12px;font:600 14.5px/1.4 var(--body);color:var(--muted)}.lr-src1 input{margin-top:6px;font-size:16px}.lr-opt{gap:4px 22px!important}.lr-opt .lr-chk{margin-top:0}"
+".lr-paper{margin-top:14px;max-height:460px;overflow:auto;background:#FBFCFD;color:#16222B;border-radius:6px;padding:26px clamp(14px,4vw,44px) 30px;box-shadow:0 10px 30px rgba(0,0,0,.35)}#lrSave .lr-paper h3{font-size:22px;color:#16222B}.lr-paper>p{color:#51626E;font-size:15px}.lr-paper h4{margin:20px 0 4px;padding-bottom:4px;border-bottom:1px solid #B8C4CC;font:600 18px/1.3 var(--display);color:#16222B;overflow-wrap:anywhere}.lr-qs{display:flex;gap:6px;align-items:center;font-size:15px}.lr-qs input,.lr-paper .lr-l input{color:#16222B}.lr-qs input{flex:1;min-width:0;border:1px solid transparent;border-radius:8px;background:none;font:400 15px/1.3 var(--body);padding:6px}.lr-qs input:hover,.lr-qs input:focus,.lr-paper .lr-l input:hover,.lr-paper .lr-l input:focus{border-color:#8FA3AF;background:#fff}.lr-paper .lr-l li{border-color:#DCE3E7}.lr-paper .lr-l .e{color:#00647C;font-weight:600;font-size:17px}.lr-paper .lr-l .e:hover{text-decoration:underline}.lr-paper .lr-l input{font-size:17px}.lr-paper .lr-l .e small{font-weight:400;font-size:14.5px;color:#51626E}.lr-paper .lr-l .d{color:#6B7C87}.lr-paper .lr-l .d:hover{color:#C2283A}.lr-paper .lr-l .x{grid-column:1/-1;font-size:15.5px;line-height:1.45;overflow-wrap:anywhere}.lr-paper .lr-l b.x{font-weight:700}.lr-paper .lr-l i.x{font-style:italic;font-weight:400;padding-bottom:8px}.lr-paper .lr-cr{margin-top:18px;font-size:13.5px;line-height:1.45}"
+".lr-sv{margin-top:16px}.lr-sv .lr-row{margin-top:10px}#lrMark{position:sticky;bottom:8px;float:right;z-index:3;box-shadow:0 6px 22px rgba(0,0,0,.45)}"
+"#lrApp.full{position:fixed;inset:0;z-index:7000;margin:0;background:var(--bg);overflow:auto}#lrApp.full .lr-rd{min-height:100%;border:0;border-radius:0;padding:12px clamp(12px,2vw,28px) 64px}#lrApp.full .lr-tx,#lrApp.full .lr-sd{height:calc(100vh - 150px);max-height:none}#lrApp.full .lr-ed,#lrApp.full .lr-sv,#lrApp.full .lr-tip{display:none}"
+"@media(max-width:900px){.lr-gr{grid-template-columns:minmax(0,1fr);gap:12px}.lr-tx{height:42vh;min-height:230px}.lr-sd{max-height:none;overflow:visible}#lrApp.full .lr-tx{height:52vh}#lrApp.full .lr-sd{height:auto}}"
+"@media(max-width:600px){.lr-l input{font-size:14.5px;padding:7px 3px}.lr-l{margin-top:4px}.lr-c{padding:16px 12px}.lr-tabs button{flex:1;padding:8px 6px;font-size:15px}.lr-lk{grid-template-columns:1fr}.lr-hd .lr-row{gap:6px}.lr-hd .lr-b{padding:8px 10px;font-size:14px}.lr-hd .lr-i{padding:0}#lrApp{scroll-margin-top:152px}.lr-sub small{display:none}.lr-sv .lr-b{flex:1 1 44%}}";
document.head.appendChild(st);
root.innerHTML=
'<div class="lr-c lr-src"><h2>Welchen englischen Text möchtest du lesen?</h2><p class="lr-mut">Zum Beispiel einen Fachartikel, eine Anleitung oder eine E-Mail.</p>'
+'<div class="lr-tabs" role="tablist" aria-label="Quelle des Texts">'+[["paste","Einfügen"],["file","Hochladen"],["link","Link"]].map(function(t,i){ return '<button type="button" role="tab" id="lrT-'+t[0]+'" aria-controls="lrP-'+t[0]+'" data-tab="'+t[0]+'" aria-selected="'+!i+'" tabindex="'+(i?-1:0)+'">'+t[1]+'</button>'; }).join("")+'</div>'
+'<div class="lr-pane" role="tabpanel" id="lrP-paste" aria-labelledby="lrT-paste"><textarea class="lr-in" id="lrText" lang="en" aria-label="Englischer Text" placeholder="Kopiere einen englischen Text und füge ihn hier ein …" spellcheck="false"></textarea><label class="lr-src1">Quelle des Texts (freiwillig, steht später im Dokument)<input class="lr-in" id="lrFrom" type="text" maxlength="300" autocomplete="off" placeholder="z. B. Link, Buch und Seite oder Name der Zeitschrift"></label><div class="lr-row"><button type="button" class="lr-b lr-go" data-a="use">Text öffnen</button><button type="button" class="lr-b" data-a="clear">Feld leeren</button></div></div>'
+'<div class="lr-pane" role="tabpanel" id="lrP-file" aria-labelledby="lrT-file" hidden><div class="lr-drop"><button type="button" class="lr-b lr-go" data-a="pick">Datei wählen</button><p class="lr-mut">oder hierher ziehen: PDF, Word (.docx) oder Textdatei (.txt, .md)</p></div><input type="file" id="lrFile" accept=".pdf,.docx,.txt,.md" aria-label="Datei wählen" hidden><p class="lr-mut">Die Datei wird nur in deinem Browser gelesen und nicht hochgeladen.</p></div>'
+'<form class="lr-pane" role="tabpanel" id="lrP-link" aria-labelledby="lrT-link" hidden novalidate><div class="lr-lk"><input class="lr-in" id="lrUrl" type="url" inputmode="url" autocomplete="off" aria-label="Link zum Text" placeholder="https://…"><button type="submit" class="lr-b lr-go">Text holen</button></div><p class="lr-mut">Für öffentliche Webseiten, Wikipedia-Artikel, freigegebene Google Docs und PDF-Links. Webseiten holt der Dienst Jina Reader. Er bekommt dafür den Link, also bitte keine privaten Links verwenden.</p></form>'
+'<p class="lr-msg" id="lrMsg" role="status"></p><div class="lr-sub" id="lrLast"></div>'
+'<div class="lr-sub"><h3>Beispieltexte</h3><ul>'+DEMO.map(function(d,i){ return '<li><button type="button" class="lr-b" data-demo="'+i+'"><b lang="en">'+esc(d[0])+'</b><small>'+X.words(d[1])+' Wörter</small></button></li>'; }).join("")+'</ul></div></div>'
+'<div class="lr-c lr-rd" hidden><div class="lr-hd"><div><h2 id="lrTitle" lang="en" tabindex="-1"></h2><p class="lr-mut lr-tip">Klicke ein Wort an: Die Übersetzung erscheint sofort. Für einen Ausdruck markierst du mehrere Wörter mit der Maus oder dem Finger.</p></div><div class="lr-row"><button type="button" class="lr-b lr-i" data-a="fless" aria-label="Schrift kleiner">A−</button><button type="button" class="lr-b lr-i" data-a="fmore" aria-label="Schrift größer">A+</button><button type="button" class="lr-b lr-ed" data-a="edit">Bearbeiten</button><button type="button" class="lr-b lr-ed" data-a="new">Anderer Text</button><button type="button" class="lr-b" data-a="full" id="lrFullB"></button></div></div>'
+'<div class="lr-gr"><div class="lr-tx" id="lrTx" lang="en" tabindex="0" role="region" aria-label="Text. Mit den Pfeiltasten von Wort zu Wort, mit Enter übersetzen, mit Umschalt und Pfeil mehrere Wörter wählen."></div>'
+'<div class="lr-sd"><div class="lr-k" id="lrCard" tabindex="-1" aria-live="polite"></div><div class="lr-k" id="lrRound"></div></div></div></div>'
+'<div class="lr-c lr-sv" id="lrSave"></div><div id="lrQuiz"></div>';
var src=$(".lr-src"),rd=$(".lr-rd"),ta=$("#lrText"),fi=$("#lrFile"),url=$("#lrUrl"),msg=$("#lrMsg"),tx=$("#lrTx"),card=$("#lrCard"),drop=$(".lr-drop");
function say(t,err){ msg.textContent=t||""; msg.classList.toggle("err",!!err); }

/* ---------- Text öffnen ---------- */
function tab(n,foc){ [].forEach.call(root.querySelectorAll("[data-tab]"),function(b){ var on=b.dataset.tab===n; b.setAttribute("aria-selected",on); b.tabIndex=on?0:-1; $("#lrP-"+b.dataset.tab).hidden=!on; if(on&&foc) b.focus(); }); busy++; say(""); }
/* from: Quelle als Text; ohne Angabe bleibt eine schon bekannte Quelle stehen */
function open(x,title,old,from){ x=X.tidy(x).trim(); if(!/[a-z]{2}/i.test(x)){ say("Hier ist noch kein Text.",true); return false; } if(X.langOf(x)==="de"){ say("Dieser Text ist auf Deutsch. Der Lesetrainer übersetzt englische Texte ins Deutsche.",true); return false; }
  var cut=x.length>LIMIT; if(cut) x=x.slice(0,LIMIT).replace(/\s+\S*$/,""); var k=hash(x);
  texts=texts.filter(function(t){ return t!==old&&t.k!==k; }); doc={x:x,k:k,t:title||X.titleOf(x)}; texts.unshift(doc); texts=texts.slice(0,KEEP); saveT(); var sr=SRC[k]||(old&&SRC[old.k]&&{s:SRC[old.k].s,d:SRC[old.k].d})||{s:"Eingefügter Text",d:nice()}; if(from) sr={s:from,d:nice()}; sr.t=doc.t; SRC[k]=sr; saveS(); editing=null; sel=null; lex(); say("");
  build(); src.hidden=true; rd.hidden=false; $("#lrTitle").textContent=doc.t; tx.style.fontSize=set.f+"px"; W.forEach(function(e){ if(e.k===k) mark(e); }); show(null); lists(); if(cut) note("Der Text war sehr lang und wurde gekürzt."); try{ $("#lrTitle").focus({preventScroll:true}); }catch(e){} root.scrollIntoView({block:"start"}); return true; }
var SN=0;
function build(){ TK=[]; cur=0; var h=""; X.paras(doc.x).forEach(function(p,pi){ h+="<p>"; X.sents(p,"en").forEach(function(s){ var at=0,g=" ",sn=++SN; s.split(/((?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w-]+\.[\w.]+)/).forEach(function(part,odd){ if(odd%2){ h+=esc(part); g="\n"; return; }
      var rx=/[A-Za-zÀ-ž0-9]+(?:['’.&-](?=[A-Za-zÀ-ž0-9])[A-Za-zÀ-ž0-9]+)*(?:\+\+|#(?!\w))?/g,m; at=0; while((m=rx.exec(part))){ var b=part.slice(at,m.index); g+=b; h+=esc(b); if(/[A-Za-zÀ-ž]/.test(m[0])){ h+='<span class="lr-w" data-i="'+TK.length+'">'+esc(m[0])+"</span>"; TK.push({w:m[0],g:g.replace(/\s+/g," "),p:pi,s:s.trim(),n:sn}); g=""; } else { h+=esc(m[0]); g+=m[0]; } at=m.index+m[0].length; } h+=esc(part.slice(at)); g+=part.slice(at); }); }); h+="</p>"; });
  tx.innerHTML=h; tx.scrollTop=0; EL=[].slice.call(tx.querySelectorAll(".lr-w")); }
function back(){ full(false); rd.hidden=true; src.hidden=false; last(); lists(); say(""); root.scrollIntoView({block:"start"}); }
function last(){ var l=$("#lrLast"); l.hidden=!texts.length; l.innerHTML='<h3>Zuletzt gelesen</h3><ul>'+texts.map(function(t,i){ var n=W.filter(function(e){ return e.k===t.k; }).length; return '<li><button type="button" class="lr-b" data-last="'+i+'"><b lang="en">'+esc(t.t)+'</b><small>'+(n?n+(n===1?" Wort":" Wörter")+" übersetzt":"")+'</small></button><button type="button" class="lr-b lr-i" data-del="'+i+'" aria-label="Aus der Liste löschen: '+esc(t.t)+'">'+I.x+'</button></li>'; }).join("")+'</ul>'; }
function from(p){ var my=++busy; p.then(function(r){ if(my===busy) open(r.x,r.t,null,r.u||(r.f?"Datei: "+r.f:"")); },function(e){ if(my===busy) say(e.message,true); }); }

/* ---------- Markierungen im Text ---------- */
function ruby(e){ return tx.querySelector('.lr-m[data-n="'+e.n+'"]'); }
function mark(e){ if(!doc||e.k!==doc.k||!EL[e.f]||!EL[e.t]) return; var r=ruby(e); if(!r){ for(var i=e.f;i<=e.t;i++) if(EL[i].closest(".lr-m")) return; r=document.createElement(e.t-e.f>1?"span":"ruby"); r.className="lr-m"; r.dataset.n=e.n; EL[e.f].parentNode.insertBefore(r,EL[e.f]); var nx=r.nextSibling,end=EL[e.t]; while(nx){ var c=nx; nx=nx.nextSibling; r.appendChild(c); if(c===end) break; } if(r.tagName==="RUBY") r.appendChild(document.createElement("rt")).lang="de"; }
  var rt=r.querySelector("rt"); if(rt){ var d=e.d||(e.wait?"…":"?"); rt.textContent=d.length>26?d.slice(0,25)+"…":d; } r.classList.toggle("old",!e.r); r.classList.toggle("on",sel===e); }
function unmark(e){ var r=doc&&ruby(e); if(!r) return; var rt=r.querySelector("rt"); if(rt) rt.remove(); while(r.firstChild) r.parentNode.insertBefore(r.firstChild,r); r.remove(); tx.normalize(); }
function at(i){ var r=EL[i]&&EL[i].closest(".lr-m"); return r?by(r.dataset.n):null; }

/* ---------- Übersetzen ---------- */
function pick(f,t,exact){ var i,e; for(i=f;i<=t;i++){ e=at(i); if(e&&(f===t||(e.f===f&&e.t===t))) return show(e); }
  if(round().length>=MAX){ show(null,true); return; }
  for(i=f;i<=t;i++) if((e=at(i))) kill(e,true);
  Promise.all([exact||f!==t?null:phrasal(f),lex()]).then(function(q){ var hit=null; if(q[0]){ f=q[0][0]; t=q[0][1]; } if(!exact&&f===t){ hit=around(f); if(hit){ for(i=hit[0];i<=hit[1];i++) if(at(i)) hit=null; } if(hit){ f=hit[0]; t=hit[1]; } }
    if(at(f)||round().length>=MAX) return; var w=text(f,t),x=hit?hit[2]:term(w);
    e={n:++num,w:w,b:w,d:"",g:[],s:TK[f].s,k:doc.k,q:doc.t,f:f,t:t,r:1,wait:1}; W.push(e); while(W.length>CAP){ var o=W.filter(function(a){ return !a.r; })[0]; if(!o) break; kill(o,true); }
    sel=e; mark(e); show(e); lists();
    var want=f===t?guess(f,t):"",p=f===t?word(w,want):phrase(w);
    return p.catch(function(){ e.net=1; return null; }).then(function(r){ var g=r?r.g:[];
      if(x){ var clash=f===t&&g.length&&!agree(x.d,want==="v"?g.filter(function(y){ return y[0]==="v"; }):g); if(!clash){ e.x={t:x.t,d:x.d,lf:x.lf,c:x.c}; e.b=x.t.replace(/\s*\([^)]*\)\s*$/,""); if(f===t&&g.length&&g[0][0]===(want||g[0][0])&&agree(g[0][1][0],[["t",[x.d]]])){ } else g=merge([["t",[x.d]]],g); } else g=merge(g,[["t",[x.d]]]); }
      if(!e.x) e.b=r?r.b:/^[A-Z][a-z]+$/.test(w)&&f&&TK[f].g===" "?w:low(w)===w||f===t&&/^[A-Z][a-z]+$/.test(w)?low(w):w; e.g=g; if(!e.own) e.d=g.length?g[0][1][0]:""; delete e.wait;
      if(!e.d) return ask(e); changed(e); byContext(e); more(e); }); }); }
/* kein Eintrag gefunden: Übersetzer fragen */
function ask(e,click){ e.wait=1; delete e.need; changed(e); return tr(e.w,click).then(function(d){ if(!e.own) e.d=d.toLowerCase()===e.w.toLowerCase()?e.w:d; e.on=1; },function(x){ if(x.message==="ask") e.need=1; else e.bad=1; }).then(function(){ delete e.wait; changed(e); }); }
/* feste Ausdrücke, die mit diesem Wort beginnen oder enden (back up, rely on) */
function more(e){ if(e.f!==e.t) return; var a=[[e.f,e.f+1],[e.f-1,e.f],[e.f,e.f+2]].filter(function(q){ return q[0]>=0&&q[1]<TK.length&&joined(q[0],q[1])&&!/^(the|a|an|and|or|is|are|was|were|this|that|his|her|its|their|our|your|my)$/i.test(TK[q[0]].w)&&!/^(the|a|an|and|or|is|are|this|that)$/i.test(TK[q[1]].w); });
  Promise.all(a.map(function(q){ return phrase(text(q[0],q[1])).catch(function(){ return null; }); })).then(function(r){ e.m=[]; r.forEach(function(x,i){ if(x) e.m.push([a[i][0],a[i][1],x.b,x.g[0][1][0]]); }); if(e.m.length&&sel===e&&by(e.n)) show(e); }); }
function changed(e){ if(!by(e.n)) return; mark(e); saveW(); if(sel===e) show(e); lists(); }
function kill(e,quiet){ unmark(e); W=W.filter(function(a){ return a!==e; }); if(sel===e) sel=null; if(!quiet){ saveW(); show(null); lists(); } }

var ART={t:"Fachbegriff",n:"Nomen",v:"Verb",a:"Adjektiv",d:"Adverb",x:"Weitere"};
function duck(e){ return "https://duck.ai/?q="+encodeURIComponent('Erkläre den englischen Ausdruck "'+e.b+'" kurz und verständlich auf dem Sprachniveau A2–B1. Er steht in diesem Satz: "'+e.s.slice(0,300)+'". Erkläre zuerst auf Englisch und danach auf Deutsch, was er in diesem Satz bedeutet. Nenne die passende deutsche Übersetzung und gib zwei weitere englische Beispielsätze aus dem IT-Alltag mit Übersetzung.'); }
function sent(e){ var s=esc(e.s),w=esc(e.w),i=s.indexOf(w); return i<0?s:s.slice(0,i)+"<b>"+w+"</b>"+s.slice(i+w.length); }
function show(e,fullNow){ var old=sel; sel=e; if(old&&old!==e) mark(old); if(e) mark(e);
  if(!e){ var n=round().length; card.classList.toggle("lr-full",!!fullNow); card.innerHTML=fullNow||n>=MAX?'<h3>12 von 12: Diese Runde ist voll</h3><p class="lr-mut" style="margin-top:6px">Die Wörter stehen schon in deinem Dokument. Jetzt kannst du die nächsten 12 übersetzen.</p><div class="lr-row"><button type="button" class="lr-b lr-go" data-a="next">Nächste Runde starten</button></div>':'<h3>Klicke ein Wort im Text an</h3><p class="lr-mut" style="margin-top:6px">Hier siehst du dann die Übersetzung, andere Bedeutungen und bei Fachbegriffen eine Erklärung.</p>'; return; }
  card.classList.remove("lr-full");
  var h='<div class="lr-en"><span lang="en">'+esc(e.b)+(low(e.w)!==low(e.b)?'<small lang="de">im Text: '+esc(e.w)+'</small>':"")+'</span>'+(window.speechSynthesis?'<button type="button" class="lr-b lr-i" data-a="speak" aria-label="Anhören: '+esc(e.b)+'">'+I.say+'</button>':"")+'<button type="button" class="lr-b lr-i" data-rm="'+e.n+'" aria-label="Aus der Liste entfernen: '+esc(e.b)+'">'+I.x+'</button></div>';
  h+='<p class="lr-de" lang="de">'+(e.wait?"…":e.d?esc(e.d):"Keine Übersetzung gefunden")+'</p>';
  if(!e.x&&e.f===e.t&&/^[A-Z][a-z]+$/.test(e.w)&&e.s.indexOf(e.w)>0&&!e.own) h+='<p class="lr-mut">Großgeschrieben mitten im Satz: Vielleicht ist das ein Name.</p>';
  if(e.on) h+='<p class="lr-mut">Automatisch übersetzt. Prüfe, ob es zum Satz passt.</p>';
  if(e.need||e.askS) h+='<div class="lr-ask"><p>'+(e.need?"„"+esc(e.w)+"“ steht nicht im Wörterbuch. ":"")+(TRcan()?'Dein Browser kann das selbst übersetzen. Beim ersten Mal lädt er dafür ein Sprachpaket.':'Soll der Dienst MyMemory übersetzen? Er bekommt dafür nur '+(e.need?"diesen Ausdruck":"diesen Satz")+' und deine IP-Adresse. Deine Zustimmung gilt auch für die nächsten Wörter.')+'</p><div class="lr-row"><button type="button" class="lr-b lr-go" data-a="yes">'+(TRcan()?"Übersetzen":"Ja, online übersetzen")+'</button></div></div>';
  if(e.bad) h+='<p class="lr-mut">Der Online-Dienst antwortet gerade nicht oder das Tageslimit ist erreicht. Frage Duck.ai oder trage die Übersetzung in der Liste selbst ein.</p>';
  if(e.net&&!e.d) h+='<p class="lr-mut">Das Wörterbuch konnte nicht geladen werden. Prüfe deine Internetverbindung.</p>';
  if((e.g||[]).length>1||((e.g||[])[0]&&e.g[0][1].length>1)) h+=e.g.slice(0,4).map(function(x){ return '<span class="lr-lab">'+ART[x[0]]+'</span><div class="lr-ch" lang="de">'+x[1].map(function(d){ return '<button type="button" data-d="'+esc(d)+'" aria-pressed="'+(d===e.d)+'">'+esc(d)+"</button>"; }).join("")+"</div>"; }).join("");
  if((e.m||[]).length) h+='<span class="lr-lab">Gehört das Wort hier zu einem Ausdruck?</span><div class="lr-ch">'+e.m.map(function(m){ return '<button type="button" data-ph="'+m[0]+","+m[1]+'"><span lang="en">'+esc(m[2])+'</span> = <span lang="de">'+esc(m[3])+"</span></button>"; }).join("")+"</div>";
  if(e.f!==e.t&&e.t-e.f<5) h+='<span class="lr-lab">Nur ein Wort übersetzen</span><div class="lr-ch" lang="en">'+TK.slice(e.f,e.t+1).map(function(k,i){ return e.k===(doc&&doc.k)?'<button type="button" data-one="'+(e.f+i)+'">'+esc(k.w)+"</button>":""; }).join("")+"</div>";
  if(e.x) h+='<div id="lrInfo"></div>';
  h+='<span class="lr-lab">Satz im Text</span><p class="lr-s" lang="en">'+sent(e)+"</p>"+(e.p?'<p class="lr-s" lang="de">'+esc(e.p)+"</p>":"");
  h+='<div class="lr-row">'+(e.p||e.askS?"":'<button type="button" class="lr-b" data-a="sent"'+(e.ps?" disabled":"")+'>'+(e.ps?"Wird übersetzt …":"Satz übersetzen")+"</button>")+(e.x?"":'<a class="lr-b" href="'+esc(duck(e))+'" target="_blank" rel="noopener">Duck.ai fragen ↗</a>')+"</div>";
  card.innerHTML=h; if(e.x&&window.GWInfo) GWInfo.show($("#lrInfo"),e.x); }
function TRcan(){ return !!TR||TRstate==="available"||TRstate==="downloadable"||TRstate==="downloading"; }
function sentence(e,click){ delete e.askS; e.ps=1; show(e); tr(e.s,click).then(function(d){ e.p=d; },function(x){ if(x.message==="ask") e.askS=1; else e.bad=1; }).then(function(){ delete e.ps; if(sel===e) show(e); }); }

/* ---------- Beispielsätze B1–B2 ---------- */
var XB={},XW=[];
function xb(w){ var b=bucket(w); if(!XB[b]) XB[b]=fetch("ex/"+b+".json").then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).catch(function(e){ delete XB[b]; throw e; }); return XB[b]; }
function fold(s){ return s.toLowerCase().replace(/ä/g,"a").replace(/ö/g,"o").replace(/ü/g,"u"); }
function exStem(d){ d=fold(d).replace(/\([^)]*\)/g," ").trim().replace(/^(?:(?:sich|etw\.|jdn\.|jdm\.|der|die|das|ein|eine|zu|auf|an|in|von) )+/,"").split(/[ ,;\/(]/)[0]; var x=d.replace(/(ieren|en|ern|eln|n|e|er|es)$/,""); return x.length>2?x:d.length>2?d:""; }
/* erster Schlüssel mit Sätzen; davon der Satz, dessen Übersetzung die gewählte Bedeutung enthält */
function exFind(keys,d){ keys=keys.filter(function(k,i){ return k&&keys.indexOf(k)===i; }); return Promise.all(keys.map(function(k){ return xb(k.split(" ")[0]).then(function(o){ return own(o,k); }); })).then(function(r){ var st=String(d||"").split(/[;,\/]/).map(exStem).filter(Boolean),one=null;
  for(var i=0;i<r.length;i++) for(var j=0;r[i]&&j<r[i].length;j++){ var t=" "+fold(r[i][j][1]); if(!one) one=r[i][j]; if(st.some(function(q){ return t.indexOf((q.length<5?" ":"")+q)>=0; })) return r[i][j]; } return one; }); }
var SMALL=/^(the|a|an|and|or|but|of|to|in|on|at|for|with|from|by|as|is|are|was|were|be|been|it|its|this|that|these|those|he|she|they|we|you|i|his|her|their|our|your|my|not|do|does|did|has|have|had|will|can|up|out|down|off)$/;
function exFor(e){ var w=low(e.w),b=low(e.b); return exFind([b,norm(e.b),w,norm(e.w)].concat(/\s/.test(w)?[]:forms(w).map(function(f){ return f[0]; })),e.d).then(function(x){ if(x) return x;
    var p=norm(e.w).split(" ").filter(function(q){ return q.length>2&&!SMALL.test(q); }).sort(function(m,n){ return n.length-m.length; }); if(norm(e.w).indexOf(" ")<0) return null;   /* Ausdruck: Satz mit dem längsten Teil daraus, sonst mit dem längsten Wort */
    var t=norm(e.w).split(" "),g=[]; for(var n=Math.min(4,t.length-1);n>1;n--) for(var i=0;i+n<=t.length;i++) if(!SMALL.test(t[i])) g.push(t.slice(i,i+n).join(" "),t.slice(i,i+n).join(" ").replace(/([^s])s$/,"$1")); p=g.concat(p);
    return p.reduce(function(a,q){ return a.then(function(y){ return y||exFind([q].concat(/ /.test(q)?[]:forms(q).map(function(f){ return f[0]; })),e.d); }); },Promise.resolve(null)); }).then(function(x){ if(x) return x; var m=/\s/.test(e.w);
    return m?['The expression "'+e.w+'" was new to me, so I wrote it down.',"Der Ausdruck „"+e.w+"“ war mir neu, deshalb schrieb ich ihn auf."]:['I looked up the word "'+e.w+'" because I had never seen it before.',"Ich schlug das Wort „"+e.w+"“ nach, weil ich es noch nie gesehen hatte."]; }); }
/* fehlende oder nicht mehr passende Sätze holen */
function exAll(){ W.forEach(function(e){ var k=e.b+"|"+e.d; if(e.wait||e.xk===k||e.xl===k) return; e.xl=k; var p=exFor(e).then(function(x){ if(e.xl!==k) return; e.ex=x; e.xk=k; delete e.xl; saveW(); later(); },function(){ setTimeout(function(){ if(e.xl===k) delete e.xl; },4000); }).then(function(){ XW=XW.filter(function(q){ return q!==p; }); }); XW.push(p); }); }
function credits(){ var o={}; if(!set.nx) items().forEach(function(e){ if(e.ex&&e.ex[2]) o[e.ex[2]]=1; }); o=Object.keys(o); return o.length?"Beispielsätze von Tatoeba.org (CC BY 2.0 FR): "+o.join("; "):""; }

/* ---------- Listen und Speichern ---------- */
function row(e){ return '<li><button type="button" class="e" lang="en" data-go="'+e.n+'">'+esc(e.b)+'</button><span aria-hidden="true">=</span><input type="text" lang="de" value="'+esc(e.wait?"…":e.d)+'" data-ed="'+e.n+'" aria-label="Deutsche Übersetzung von '+esc(e.b)+'" placeholder="selbst eintragen"><button type="button" class="d" data-rm="'+e.n+'" aria-label="Entfernen: '+esc(e.b)+'">'+I.x+"</button></li>"; }
/* Wort wie im Text; weicht die Grundform ab, steht sie dahinter: encrypted (encrypt) */
function orig(e){ return low(e.w)===low(e.b)?e.b:e.w; }
function base(e){ return low(e.w)===low(e.b)?"":e.b; }
function prow(e){ return '<li><button type="button" class="e" lang="en" data-go="'+e.n+'">'+esc(orig(e))+(base(e)?' <small>('+esc(base(e))+')</small>':"")+'</button><span aria-hidden="true">=</span><input type="text" lang="de" value="'+esc(e.wait?"…":e.d)+'" data-ed="'+e.n+'" aria-label="Deutsche Übersetzung von '+esc(orig(e))+' im Dokument" placeholder="selbst eintragen"><button type="button" class="d" data-rm="'+e.n+'" aria-label="Entfernen: '+esc(orig(e))+'">'+I.x+"</button>"+(set.nx?"":e.ex?'<b class="x" lang="en">'+esc(e.ex[0])+'</b><i class="x" lang="de">'+esc(e.ex[1])+"</i>":'<span class="x">Der Beispielsatz wird geladen …</span>')+"</li>"; }
function lists(){ exAll(); if(document.activeElement&&document.activeElement.dataset&&(document.activeElement.dataset.ed||document.activeElement.dataset.src)) return later(); var r=round(),n=r.length,all=W.length;
  $("#lrRound").innerHTML='<div class="lr-cnt"><h3>Diese Runde</h3><b>'+n+" / "+MAX+'</b></div><div class="lr-dots" aria-hidden="true">'+Array(MAX+1).join("0").split("").map(function(a,i){ return "<i"+(i<n?' class="y"':"")+"></i>"; }).join("")+"</div>"+(n?'<ul class="lr-l">'+r.map(row).join("")+'</ul><div class="lr-row"><button type="button" class="lr-b'+(n>=MAX?" lr-go":"")+'" data-a="next">Nächste Runde</button><button type="button" class="lr-b" data-a="save">Dokument speichern</button></div><p class="lr-mut" style="margin-top:8px">Alle Wörter stehen schon in deinem Dokument.</p>':'<p class="lr-mut">Du kannst bis zu 12 Wörter oder Ausdrücke auf einmal übersetzen.</p>');
  var s=$("#lrSave"),pp=s.querySelector(".lr-paper"),top=pp?pp.scrollTop:0,g=groups(true); s.hidden=!all; if(!all) return; if(pp&&all>lastAll) top=1e6; lastAll=all;
  s.innerHTML='<h2>Mein Dokument: '+all+(all===1?" Eintrag":" Einträge")+'</h2><p class="lr-mut">Jedes Wort, das du anklickst oder markierst, steht sofort hier, mit Übersetzung, Beispielsatz und Quelle des Texts. Speichere das Dokument auf deinem Computer.</p>'
  +'<div class="lr-row"><button type="button" class="lr-b lr-go" data-sv="docx">Als Word-Dokument speichern</button><button type="button" class="lr-b" data-sv="pdf">Als PDF speichern</button><button type="button" class="lr-b" data-sv="csv">CSV (Excel)</button><button type="button" class="lr-b" data-sv="drive">In Google Drive speichern</button><button type="button" class="lr-b" data-sv="copy">Für Quizlet kopieren</button></div><p class="lr-msg" id="lrSvMsg" role="status">'+esc(svMsg[0])+'</p>'
  +'<div class="lr-row lr-opt"><label class="lr-chk"><input type="checkbox" data-a="ex"'+(set.nx?"":" checked")+'>Beispielsätze (B1–B2) mit Übersetzung</label>'+(several()?'<label class="lr-chk"><input type="checkbox" data-a="only"'+(set.only?" checked":"")+'>Nur Wörter aus dem geöffneten Text</label>':"")+'</div>'
  +'<div class="lr-paper" tabindex="0" role="region" aria-label="Vorschau des Dokuments"><h3>Wortliste IT English</h3><p>'+esc(nice())+'</p>'+g.map(function(q){ return '<h4 lang="en">'+esc(q.q)+'</h4><label class="lr-qs"><b>Quelle:</b><input type="text" data-src="'+esc(q.k)+'" maxlength="500" value="'+esc(q.s)+'"></label><ul class="lr-l">'+q.l.map(prow).join("")+"</ul>"; }).join("")+(credits()?'<p class="lr-cr">'+esc(credits())+"</p>":"")+'</div>'
  +'<div class="lr-row"><button type="button" class="lr-b" data-a="wipe">'+(wiping?"Wirklich alles löschen?":"Dokument leeren")+"</button></div>";
  $("#lrSvMsg").classList.toggle("err",!!svMsg[1]); s.querySelector(".lr-paper").scrollTop=top; }
var lastAll=W.length;
/* Quiz mit Punkten zur eigenen Wortliste (31.12.2026, quizbox.js): englisches Wort -> welche deutsche Übersetzung? Ab 4 Einträgen mit Übersetzung.
   Punkte: lrProg1 (Rangliste "lr" = Lesetrainer). Kennung je englischem Wort ("lr|wort"): Jedes Wort zählt einmal, auch wenn es später noch einmal gespeichert wird. */
function quizBar(){ var h=$("#lrQuiz"); if(!h||!window.GWBox) return; var L=[],seen={};
  W.forEach(function(e){ var k=low(orig(e)); if(e.wait||!e.d||seen[k]) return; seen[k]=1; L.push(e); });
  if(L.length<4){ h.innerHTML=""; return; }
  function list(){ var out=[]; L.forEach(function(e){ var d=[],u={}; u[low(e.d)]=1;
      L.slice().sort(function(){ return Math.random()-.5; }).forEach(function(x){ var k=low(x.d); if(d.length<3&&!u[k]&&x!==e){ u[k]=1; d.push(esc(x.d)); } });
      if(d.length===3) out.push({h:1,k:"lr|"+low(orig(e)),q:'<span lang="de">Was bedeutet das auf Deutsch?</span><br><b lang="en">'+esc(orig(e))+'</b>',o:[esc(e.d)].concat(d),a:0,de:true,e:esc(orig(e)+" = "+e.d)}); });
    return out; }
  if(!list().length){ h.innerHTML=""; return; }
  window.GWBox.bar(h,"Quiz zu meiner Wortliste",function(){ return {title:"Meine Wortliste",kick:"Lesetrainer",list:list(),id:"lr-wortliste",pk:"lrProg1"}; },"Einträge"); }
var lists0=lists; lists=function(){ var r=lists0.apply(this,arguments); try{ quizBar(); }catch(e){} return r; };
/* gibt es Wörter aus mehreren Texten, während einer geöffnet ist? */
function several(){ return !!doc&&!rd.hidden&&W.some(function(e){ return e.k===doc.k; })&&W.some(function(e){ return e.k!==doc.k; }); }
var lt=0,wiping=false,svMsg=["",0]; function later(){ clearTimeout(lt); lt=setTimeout(lists,400); }
function told(t,bad){ svMsg=[t,bad]; var m=$("#lrSvMsg"); if(m){ m.textContent=t; m.classList.toggle("err",!!bad); } }
function note(t){ card.innerHTML='<p class="lr-mut">'+esc(t)+"</p>"+card.innerHTML; }
function next(){ W.forEach(function(e){ e.r=0; }); W.forEach(mark); saveW(); show(null); lists(); tx.focus({preventScroll:true}); }
function items(all){ var o=set.only&&several(); return W.filter(function(e){ return (all||!e.wait)&&(!o||e.k===doc.k); }); }
function en(e){ return orig(e)+(base(e)?" ("+base(e)+")":""); }
function de(e){ return e.d||"(noch keine Übersetzung)"; }
function stamp(){ var d=new Date(); return [d.getFullYear(),("0"+(d.getMonth()+1)).slice(-2),("0"+d.getDate()).slice(-2)].join("-"); }
function nice(){ return new Date().toLocaleDateString("de-DE",{day:"numeric",month:"long",year:"numeric"}); }
function plainList(){ return groups().map(function(g){ return g.q+"\nQuelle: "+g.s+"\n\n"+g.l.map(function(e){ return en(e)+" = "+de(e)+(set.nx||!e.ex?"":"\n"+e.ex[0]+"\n"+e.ex[1]+"\n"); }).join("\n"); }).join("\n\n")+(credits()?"\n\n"+credits():""); }
/* Einträge nach Texten: {k, q Titel, s Quelle, l Einträge}, in der Reihenfolge des Anklickens */
function groups(all){ var g=[],ix={}; items(all).forEach(function(e){ var k=e.k,q=SRC[k]||{}; if(!ix[k]) g.push(ix[k]={k:k,q:q.t||e.q||"Text",s:q.s?q.s+(q.d&&!q.own?" ("+q.d+")":""):"nicht angegeben",l:[]}); ix[k].l.push(e); }); return g; }
function drive(){ var title="Wortliste IT English "+stamp(),head="Wortliste IT English, "+nice(),pt=head+"\n\n"+plainList();
  if(window.matchMedia&&matchMedia("(pointer:coarse)").matches&&navigator.canShare){ try{ var f=new File([pt],title+".txt",{type:"text/plain"}); if(navigator.canShare({files:[f]})){ navigator.share({files:[f],title:title}).then(function(){ told("Geteilt. Wenn du „Drive“ gewählt hast, liegt die Liste jetzt in deinem Google Drive."); },function(e){ if(e&&e.name!=="AbortError") told("Teilen ist hier nicht möglich. Nutze Word oder PDF.",1); }); return; } }catch(e){} }
  var ht="<h1>"+esc(head)+"</h1>"+groups().map(function(g){ return "<h2>"+esc(g.q)+"</h2><p>Quelle: "+(/^https?:\/\/\S+/.test(g.s)?g.s.replace(/^(https?:\/\/\S+)(.*)$/,function(a,u,x){ return '<a href="'+esc(u)+'">'+esc(u)+"</a>"+esc(x); }):esc(g.s))+"</p>"+g.l.map(function(e){ return "<p>"+esc(orig(e))+(base(e)?" ("+esc(base(e))+")":"")+" = "+esc(de(e))+(set.nx||!e.ex?"":"<br><b>"+esc(e.ex[0])+"</b><br><i>"+esc(e.ex[1])+"</i>")+"</p>"; }).join(""); }).join("")+(credits()?"<p>"+esc(credits())+"</p>":"");
  if(clip(pt,ht)){ var w=window.open("https://docs.google.com/document/create?title="+encodeURIComponent(title),"_blank"); told((w?"Ein neues Google-Dokument öffnet sich.":"Öffne docs.new in einem neuen Tab.")+" Füge die Liste dort mit Strg+V ein (Mac: Cmd+V). Google speichert sie von selbst in deinem Drive."); } else told("Kopieren ist hier nicht möglich. Speichere die Liste als Word-Datei und lade sie in Drive hoch.",1); }
function clip(pt,ht){ var ok=false; function on(e){ e.preventDefault(); e.stopImmediatePropagation(); e.clipboardData.setData("text/plain",pt); if(ht) e.clipboardData.setData("text/html",ht); ok=true; } var t=document.createElement("textarea"); t.value="x"; t.style.cssText="position:fixed;opacity:0"; document.body.appendChild(t); var a=document.activeElement; t.select(); document.addEventListener("copy",on,true); try{ document.execCommand("copy"); }catch(e){} document.removeEventListener("copy",on,true); t.remove(); if(a&&a.focus) a.focus({preventScroll:true}); return ok; }
function sv(k,again){ if(!items().length) return; if(!again&&!set.nx&&k!=="copy"&&XW.length&&k!=="drive"){ told("Die Beispielsätze werden geladen …"); return void Promise.all(XW).then(function(){ sv(k,1); }); } if(k==="drive") return drive(); var G=groups(),name="Wortliste-"+(G.length===1?G[0].q.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,50).replace(/-$/,"")||"IT-English":"IT-English")+"-"+stamp();
  if(k==="copy"){ told(clip(items().map(function(e){ return e.b+"\t"+e.d; }).join("\n"))?"Kopiert. Füge die Liste bei Quizlet unter „Importieren“ ein.":"Kopieren ist hier nicht möglich.",0); return; }
  if(k==="csv"){ var q=function(s){ s=String(s); if(/^[=+\-@]/.test(s)) s="'"+s; return '"'+s.replace(/"/g,'""')+'"'; },c="\uFEFF"+[["Im Text","Grundform","Deutsch"].concat(set.nx?[]:["Beispielsatz (B1–B2)","Beispielsatz auf Deutsch"],["Text","Quelle"],set.nx?[]:["Nachweis Beispielsatz"])].concat([].concat.apply([],G.map(function(g){ return g.l.map(function(e){ return [orig(e),e.b,e.d].concat(set.nx?[]:e.ex?[e.ex[0],e.ex[1]]:["",""],[g.q,g.s],set.nx?[]:[e.ex&&e.ex[2]?"Tatoeba.org "+e.ex[2]+", CC BY 2.0 FR":""]); }); }))).map(function(r){ return r.map(q).join(";"); }).join("\r\n"),a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([c],{type:"text/csv"})); a.download=name+".csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); },1500); told("Gespeichert: "+name+".csv. Du findest die Datei in deinem Ordner „Downloads“."); return; }
  told("Die Datei wird erstellt …"); var bl=[{k:"h1",r:["Wortliste IT English"]},{k:"p",r:[nice()+", "+items().length+" Einträge"]}]; G.forEach(function(g){ bl.push({k:"h2",r:[g.q]},{k:"p",r:[{t:"Quelle: ",b:1},g.s]}); g.l.forEach(function(e){ bl.push({k:"line",kn:!set.nx&&!!e.ex,r:[{t:orig(e),c:"#00647C"},(base(e)?" ("+base(e)+")":"")+" = "+de(e)]}); if(!set.nx&&e.ex) bl.push({k:"small",kn:1,r:[{t:e.ex[0],b:1}]},{k:"small",r:[{t:e.ex[1],i:1}]}); }); }); if(credits()) bl.push({k:"foot",r:[credits()]}); bl.push({k:"foot",r:["Erstellt mit dem Lesetrainer im IT English Learning Gateway, www.englischtraineronline.com"]});
  (window.GWWorksheet?Promise.resolve():window.GWLazy.need("arbeitsblatt")).then(function(){ window.GWWorksheet.save(k,name,bl,function(t,s){ told(t,s==="bad"); }); }).catch(function(){ told("Die Datei konnte nicht erstellt werden. Prüfe deine Internetverbindung.",1); }); }

/* ---------- Bedienung ---------- */
var isFull=false;
function full(v){ if(v!==isFull){ isFull=v; root.classList.toggle("full",v); document.documentElement.style.overflow=v?"hidden":""; if(v){ if(root.requestFullscreen) root.requestFullscreen().catch(function(){}); } else if(document.fullscreenElement===root) document.exitFullscreen().catch(function(){}); } $("#lrFullB").innerHTML=(isFull?I.x:I.full)+"<span>"+(isFull?"Schließen":"Vollbild")+"</span>"; }
document.addEventListener("fullscreenchange",function(){ if(!document.fullscreenElement&&isFull) full(false); });
function reveal(){ if(window.innerWidth>900) return; var d=card.getBoundingClientRect().top-(window.innerHeight-300); if(d>0) (isFull?root:window).scrollBy({top:d,behavior:"smooth"}); }
/* Auswahl mit Maus oder Finger: [erstes, letztes Wort] */
function range(){ var s=window.getSelection(); if(!s||s.isCollapsed||!s.rangeCount) return null; var r=s.getRangeAt(0); if(!tx.contains(r.commonAncestorContainer)) return null; var a=-1,z=-1;
  for(var i=0;i<EL.length;i++) if(r.intersectsNode(EL[i])){ var q=document.createRange(); q.selectNodeContents(EL[i]); if(r.compareBoundaryPoints(Range.END_TO_START,q)<0&&r.compareBoundaryPoints(Range.START_TO_END,q)>0){ if(a<0) a=i; z=i; } } else if(a>=0) break;
  return a<0?null:[a,z]; }
function take(r){ window.getSelection().removeAllRanges(); if(r[1]-r[0]+1>PHR){ show(null); note("Ein Ausdruck darf höchstens 12 Wörter haben. Markiere eine kürzere Stelle."); return; } cur=r[1]; pick(r[0],r[1],r[0]!==r[1]); reveal(); }
var touch=false;
/* Klick knapp neben ein Wort (große Zeilenabstände): das nächste Wort darüber oder darunter nehmen */
function near(e){ if(!tx.contains(e.target)) return null; for(var i=4;i<=16;i+=4) for(var s=-1;s<=1;s+=2){ var q=document.elementFromPoint(e.clientX,e.clientY+s*i); q=q&&q.closest(".lr-w"); if(q&&tx.contains(q)) return q; } return null; }
tx.addEventListener("pointerdown",function(e){ touch=e.pointerType!=="mouse"; });
tx.addEventListener("pointerover",function(e){ var w=e.target.closest(".lr-w"); if(w&&e.pointerType==="mouse"){ var k=low(w.textContent); wb(k).catch(function(){}); } });
tx.addEventListener("mouseup",function(e){ if(touch||e.button) return; setTimeout(function(){ var r=range(); if(r&&r[0]!==r[1]){ tx.dataset.sel="1"; take(r); setTimeout(function(){ delete tx.dataset.sel; },50); } },0); });
document.addEventListener("selectionchange",function(){ if(!touch||rd.hidden) return; clearTimeout(online); online=setTimeout(function(){ var r=range(),b=$("#lrMark"); if(b) b.remove(); if(r&&r[0]!==r[1]){ b=document.createElement("button"); b.type="button"; b.id="lrMark"; b.className="lr-b lr-go"; b.lang="de"; b.textContent="Markierung übersetzen"; b._r=r; tx.appendChild(b); } },250); });
root.addEventListener("click",function(e){ var b=e.target.closest("button"),w,i;
  if(!b){ w=e.target.closest(".lr-w")||(e.target.closest(".lr-m")?null:near(e)); if(!w){ var m=e.target.closest(".lr-m"); if(m) show(by(m.dataset.n)); return; } if(tx.dataset.sel||(window.getSelection()&&!window.getSelection().isCollapsed)) return; cur=+w.dataset.i; cursor(false); pick(cur,cur); reveal(); return; }
  var D=b.dataset; if(b.id==="lrMark"){ var r=b._r; b.remove(); take(r); return; }
  if(D.a!=="wipe"&&wiping){ wiping=false; lists(); }
  if(D.tab) return tab(D.tab); if(D.demo) return void open(DEMO[+D.demo][1],DEMO[+D.demo][0].replace(/^.* · /,""),null,"Beispieltext aus dem Lesetrainer, IT English Learning Gateway"); if(D.last){ var t=texts[+D.last]; return void open(t.x,t.t,t); } if(D.del){ texts.splice(+D.del,1); saveT(); return last(); }
  if(D.sv) return sv(D.sv); if(D.rm){ var k=by(D.rm); if(k) kill(k); return; } if(D.go){ k=by(D.go); if(k){ show(k); var ru=doc&&ruby(k); if(ru) ru.scrollIntoView({block:"nearest"}); } return; }
  if(D.d!=null&&sel){ sel.d=D.d; sel.own=1; return changed(sel); }
  if(D.ph&&sel){ i=D.ph.split(","); kill(sel,true); return pick(+i[0],+i[1],true); } if(D.one&&sel){ kill(sel,true); return pick(+D.one,+D.one,true); }
  switch(D.a){ case "use": busy++; open(ta.value,editing&&editing.t,editing,$("#lrFrom").value.trim()); break; case "clear": ta.value=""; $("#lrFrom").value=""; editing=null; say(""); ta.focus(); break; case "pick": fi.click(); break;
    case "edit": editing=doc; back(); tab("paste"); ta.value=doc.x; $("#lrFrom").value=SRC[doc.k]&&SRC[doc.k].s!=="Eingefügter Text"?SRC[doc.k].s:""; ta.focus(); break; case "new": editing=null; ta.value=""; $("#lrFrom").value=""; back(); break; case "full": full(!isFull); break;
    case "fless": case "fmore": set.f=Math.max(16,Math.min(40,set.f+(D.a==="fmore"?2:-2))); tx.style.fontSize=set.f+"px"; put(KS,set); break; case "next": next(); break; case "save": sv("docx"); break;
    case "speak": if(sel){ var S=window.speechSynthesis,u=new SpeechSynthesisUtterance(sel.b),v=S.getVoices().filter(function(q){ return /^en[-_]US/i.test(q.lang); }); u.lang="en-US"; if(v[0]) u.voice=v.filter(function(q){ return /natural|google/i.test(q.name); })[0]||v[0]; u.rate=.9; S.cancel(); S.speak(u); } break;
    case "yes": if(sel){ if(!TRcan()){ set.o=1; put(KS,set); } if(sel.need) ask(sel,true); else sentence(sel,true); } break; case "sent": if(sel) sentence(sel,TRstate==="available"); break;
    case "wipe": if(!wiping){ wiping=true; lists(); } else { wiping=false; W.slice().forEach(function(x){ unmark(x); }); W=[]; sel=null; saveW(); saveS(); svMsg=["",0]; show(null); lists(); } break; } });
root.addEventListener("change",function(e){ var a=e.target.dataset.a; if(a==="ex"||a==="only"){ if(a==="ex") set.nx=e.target.checked?0:1; else set.only=e.target.checked?1:0; put(KS,set); lists(); } });
root.addEventListener("input",function(e){ var q=e.target.dataset.src; if(q){ SRC[q]=SRC[q]||{}; SRC[q].s=e.target.value.trim(); SRC[q].own=1; saveS(); return; } var k=e.target.dataset.ed&&by(e.target.dataset.ed); if(k){ k.d=e.target.value; k.own=1; mark(k); saveW(); var p=sel===k&&card.querySelector(".lr-de"); if(p) p.textContent=k.d; } });
function cursor(on){ [].forEach.call(tx.querySelectorAll(".cur"),function(x){ x.classList.remove("cur"); }); if(on&&EL[cur]){ for(var i=Math.min(cur,anchor<0?cur:anchor);i<=Math.max(cur,anchor<0?cur:anchor);i++) EL[i].classList.add("cur"); EL[cur].scrollIntoView({block:"nearest"}); } }
var anchor=-1;
tx.addEventListener("keydown",function(e){ var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0; if(d&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); if(e.shiftKey){ if(anchor<0) anchor=cur; } else anchor=-1; cur=Math.max(0,Math.min(EL.length-1,cur+(tx.querySelector(".cur")?d:0))); cursor(true); } else if(e.key==="Enter"&&tx.querySelector(".cur")){ e.preventDefault(); var a=anchor<0?cur:Math.min(cur,anchor),z=anchor<0?cur:Math.max(cur,anchor); anchor=-1; if(z-a+1>PHR) return take([a,z]); pick(a,z,a!==z); } });
tx.addEventListener("blur",function(){ anchor=-1; cursor(false); });
root.addEventListener("keydown",function(e){ if(e.key==="Escape"&&isFull){ full(false); return; } var t=e.target.closest("[role=tab]"); if(t&&/^Arrow(Left|Right)$/.test(e.key)){ var l=["paste","file","link"],i=(l.indexOf(t.dataset.tab)+(e.key==="ArrowRight"?1:2))%3; e.preventDefault(); tab(l[i],true); } });
$("#lrP-link").addEventListener("submit",function(e){ e.preventDefault(); say("Der Text wird geholt. Das kann bis zu 30 Sekunden dauern …"); from(X.link(url.value)); });
function file(f){ if(f){ say("„"+f.name+"“ wird gelesen …"); from(X.file(f).then(function(r){ r.f=f.name; return r; })); } }
fi.addEventListener("change",function(){ file(fi.files[0]); fi.value=""; });
["dragenter","dragover"].forEach(function(t){ drop.addEventListener(t,function(e){ e.preventDefault(); drop.classList.add("over"); }); }); ["dragleave","drop"].forEach(function(t){ drop.addEventListener(t,function(e){ e.preventDefault(); drop.classList.remove("over"); if(t==="drop") file(e.dataTransfer.files[0]); }); });
window.addEventListener("hashchange",function(){ if(location.hash.slice(1).split("?")[0]!=="lesetrainer") full(false); });
W.forEach(function(e){ delete e.wait; delete e.ps; }); full(false); last(); lists();
})();
