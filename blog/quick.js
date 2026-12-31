/* Quick blog tool of the owner: the round "Blog" button above the voice editor's microphone, on every page of the Gateway.
   Loaded by suche.js only on devices where the voice editor was set up (or with ?trainer in the address). Students never load it.
   Like editor.js and blog/studio/studio.js, this file holds no secret and gives nobody any rights. The lock is GitHub: a request is only
   accepted with the owner's own access key, checked by GitHub and again by .github/workflows/blog.yml. The key is the one of the voice
   editor (same vault, same password).
   What it adds to the Studio: one line per topic, several lines are written one after the other (the waiting list), and the request, the
   waiting list and the results stay while he moves from page to page (localStorage, shared by all tabs of this browser).
   Path of a request: this panel -> GitHub workflow "Blog" -> Claude writes blog/posts/<name>.json (tools/blog/RULES.md), tools/blog/run.py
   checks, builds and publishes -> answer in branch "voice-edits". Categories: keep CATS in step with tools/blog_pages.py and studio.js. */
(function(){
"use strict";
if(window.GWBlogQuick) return; window.GWBlogQuick=1;
const D=document, W=window, BASE=D.currentScript.src.replace(/blog\/quick\.js.*$/,""), OWNER="EnglischtrainerOnline", REPO="itenglish", API="https://api.github.com", R=API+"/repos/"+OWNER+"/"+REPO, FLOW=R+"/actions/workflows/blog.yml";
const VAULT="gwEdVault", TOK="gwEdKey", LANG="gwEdLang", JOB="gwBlogQJob", QUEUE="gwBlogQueue", LOG="gwBlogQLog", SET="gwBlogQSet", FORM="gwBlogQForm", OPEN="gwBlogQOpen", MAXQ=20;
const CATS=[["auto","Claude chooses"],["lernfeld","Lernfeld"],["recherche","Recherche"],["anleitung","Anleitung (tutorial)"],["grammatik","Grammatik"],["wortschatz","Wortschatz"],["lerntipps","Lerntipps"],["pruefung","Prüfung"],["geschichte","Computergeschichte"],["technik","Technik & Trends"],["virtlantis","Virtlantis"],["gateway","Neues im Gateway"],["kurs","Aus dem Kurs"]];
const ls=(s,k,v)=>{ try{ if(v===undefined) return s.getItem(k); if(v===null) s.removeItem(k); else s.setItem(k,v); }catch(e){} return null; };
const L=(k,v)=>ls(localStorage,k,v), S=(k,v)=>ls(sessionStorage,k,v), J=(t,d)=>{ try{ return JSON.parse(t)||d; }catch(e){ return d; } };
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const job=()=>J(L(JOB),null), queue=()=>J(L(QUEUE),[]), putQueue=q=>L(QUEUE,q.length?JSON.stringify(q):null), log=()=>J(L(LOG),[]);

/* ---- key (same vault as editor.js: AES-GCM, password through PBKDF2) ---- */
function unseal(pw){ const v=J(L(VAULT),{}); return crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]).then(k=>crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:un64(v.s),iterations:600000},k,{name:"AES-GCM",length:256},false,["decrypt"])).then(k=>crypto.subtle.decrypt({name:"AES-GCM",iv:un64(v.i)},k,un64(v.c))).then(b=>new TextDecoder().decode(b)); }
function call(url,opt){
  opt=opt||{}; opt.cache="no-store"; opt.headers={Accept:"application/vnd.github+json",Authorization:"Bearer "+S(TOK)};
  return fetch(url,opt).then(r=>{
    if(r.ok) return r.status===204?null:r.text().then(t=>t?JSON.parse(t):null);
    const e=new Error(r.status===401?"GitHub does not accept this key any more. It may have expired. Create a new one in the voice editor (Settings).":r.status===403?"The key is missing a permission. It needs Actions: Read and write, and Contents: Read-only, for the repository "+REPO+".":r.status===404?"Not found on GitHub.":"GitHub answered with error "+r.status+"."); e.status=r.status; throw e;
  },()=>{ throw new Error("No connection to GitHub."); });
}

/* ---- the page he is on: a suggestion for the topic, and context for "write about this page" ---- */
function here(){
  const u=location.href.split(/[?#]/)[0], rel=(u.indexOf(BASE)===0?u.slice(BASE.length):location.pathname)+location.hash.replace(/[^#\w-]/g,"").slice(0,60);
  const vis=s=>[].filter.call(D.querySelectorAll(s),x=>x.offsetParent)[0];
  const h=vis("h1")||vis("main h2")||vis("h2"), title=((h&&h.innerText)||D.title.split(" | ")[0]||"").trim().replace(/\s+/g," ").slice(0,160);
  let cat="", lf="";
  if(/^thema\/[^/]+\/[^/]+\//.test(rel)){ cat="lernfeld"; lf=(((vis(".kick")||{}).innerText||"").split("·")[0]||"").trim(); if(!/^[A-Z][\w-]{1,10}$/.test(lf)) lf=""; }
  else if(/^tech-news\//.test(rel)) cat="technik";
  else if(/grammar|grammatik|tense/.test(rel)) cat="grammatik";
  else if(/virtual-world|virtlantis/.test(rel)) cat="virtlantis";
  else if(/pruefung/.test(rel)) cat="pruefung";
  else if(/lexicon|wortschatz|vocab|tech-term/.test(rel)) cat="wortschatz";
  return {rel:rel.slice(0,300),title:title,cat:cat,lf:lf,offer:!!title&&!/^blog\//.test(rel)&&rel!==""};
}

/* ---- panel ---- */
const host=D.createElement("div"), root=host.attachShadow({mode:"closed"}), $=s=>root.querySelector(s);
host.id="gwBlogQuick"; host.style.cssText="all:initial;position:fixed;z-index:2147482990;left:0;bottom:0";
const PEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
root.innerHTML='<style>:host{color-scheme:dark}*{box-sizing:border-box}[hidden]{display:none!important}button,input,textarea,select,a{font:inherit;color:inherit}'+
'.tab{position:fixed;right:14px;bottom:calc(76px + env(safe-area-inset-bottom));width:52px;height:52px;border-radius:50%;border:1px solid #00B2CA;background:#0b141d;color:#3fd3e6;display:grid;place-items:center;align-content:center;cursor:pointer;font:600 11px/1 Outfit,system-ui,sans-serif;padding:0}.tab svg{width:20px;height:20px;margin-bottom:2px}.tab.busy{animation:p 1.4s infinite}@keyframes p{50%{background:#0c4a55}}'+
'.tab i{position:absolute;right:-4px;top:-4px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#00B2CA;color:#04141a;font:700 13px/22px Outfit,system-ui,sans-serif;text-align:center}.tab.new i{background:#ffb84d}'+
'.box{position:fixed;right:14px;bottom:calc(76px + env(safe-area-inset-bottom));width:min(440px,calc(100vw - 28px));max-height:min(700px,calc(100dvh - 90px));overflow:auto;background:#0e1722;color:#E8F0F5;border:1px solid #29455a;border-radius:16px;font:400 16px/1.45 Outfit,system-ui,sans-serif;padding:14px 16px 16px;box-shadow:0 18px 50px #000a}'+
'.hd{display:flex;align-items:center;gap:4px;margin:0 0 8px}.hd b{flex:1;font-weight:600;font-size:18px}.hd button{border:0;background:none;min-width:44px;height:44px;padding:0 8px;border-radius:10px;cursor:pointer;color:#a5b7c4;font-size:15px}.hd button:hover{background:#17232F;color:#fff}'+
'p{margin:0 0 10px;color:#b9c9d4}a{color:#5fdcec}label{display:block;margin:0 0 10px;color:#b9c9d4;font-size:15px}input[type=password],textarea,select{display:block;width:100%;margin-top:4px;background:#080f16;border:1px solid #2b465a;border-radius:10px;padding:10px 12px;font-size:16px;color:#fff}textarea{resize:vertical;min-height:52px}select{padding:10px 8px}'+
'.g{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:8px}.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}.b{min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid #2f4d62;background:#142130;cursor:pointer;text-decoration:none;color:#E8F0F5;display:inline-flex;align-items:center}.b:hover{border-color:#00B2CA}.go{background:#00B2CA;border-color:#00B2CA;color:#04141a;font-weight:600}.b:disabled{opacity:.5;cursor:default}.b.on{background:#c73b4a;border-color:#c73b4a;color:#fff}.big{width:100%;justify-content:center;min-height:52px;font-size:17px}'+
'.chip{width:100%;text-align:left;margin:0 0 10px;border-style:dashed;color:#5fdcec}.chip span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ck{display:flex;gap:10px;align-items:flex-start;min-height:32px}.ck input{width:20px;height:20px;margin:2px 0 0;accent-color:#00B2CA;flex:none}details{margin:0 0 10px}summary{cursor:pointer;color:#b9c9d4;min-height:36px;display:flex;align-items:center}details>div{padding:6px 0 0}'+
'.st{margin:0 0 10px;padding:10px 12px;border-radius:10px;background:#0b2a32;white-space:pre-wrap;overflow-wrap:anywhere}.st.bad{background:#3a1820}.st:empty{display:none}.wq{margin:0 0 10px;padding:10px 12px;border:1px solid #22394b;border-radius:10px}.wq ol{margin:4px 0 8px;padding-left:22px;color:#b9c9d4}.wq .row{margin:0}'+
'.lg{margin:12px 0 0;padding:0;list-style:none;border-top:1px solid #22394b}.lg li{padding:10px 0;border-bottom:1px solid #1b2936;overflow-wrap:anywhere;color:#b9c9d4}.lg b{display:block;font-weight:500;color:#fff}.lg em{font-style:normal;font-size:13px;padding:1px 8px;border:1px solid #2f4d62;border-radius:999px;margin-right:6px}.lg em.ok{border-color:#35c48a;color:#35c48a}.lg em.bad{border-color:#ff8a98;color:#ff8a98}.lg .row{margin:8px 0 0}.ft{margin:12px 0 0;font-size:15px}h3{margin:14px 0 0;font:600 15px/1.3 Outfit,system-ui,sans-serif;color:#b9c9d4}'+
':focus-visible{outline:2px solid #fff;outline-offset:2px}@media(max-width:420px){.g{grid-template-columns:1fr 1fr}.g label:first-child{grid-column:1/-1}}@media(prefers-reduced-motion:reduce){.tab.busy{animation:none}}@media print{.tab,.box{display:none}}</style>'+
'<button class="tab" type="button" aria-label="Write blog entries" title="Write blog entries">'+PEN+'Blog<i hidden></i></button><section class="box" role="dialog" aria-label="Quick blog entries" hidden></section>';
const tab=$(".tab"), box=$(".box"); let view="", stat=["",0], pg=null, fresh=0;

function head(t,lock){ return '<div class="hd"><b>'+t+'</b>'+(lock?'<button type="button" data-a="lock">Lock</button>':"")+'<button type="button" data-a="close" aria-label="Close">✕</button></div>'; }
function show(){
  stop(); box.hidden=false; tab.hidden=true; S(OPEN,"1"); const news=fresh; fresh=0; if(news) setTimeout(toResults,0);
  if(!W.crypto||!crypto.subtle){ view="x"; box.innerHTML=head("Quick blog entries")+'<p>This browser cannot open the blog tool. Use a current version of Chrome, Edge, Firefox or Safari.</p>'; return; }
  if(!L(VAULT)){
    view="setup"; box.innerHTML=head("Quick blog entries")+'<p>Only for the owner of the Gateway. This tool uses the access key of your voice editor.</p><p><b style="color:#fff">Set up the voice editor first:</b> tap the round microphone button below this one and follow its two steps. This panel continues by itself as soon as the key is saved.</p>';
    const t=setInterval(()=>{ if(view!=="setup"||box.hidden) clearInterval(t); else if(L(VAULT)){ clearInterval(t); show(); } },1000); return;
  }
  if(!S(TOK)){
    view="unlock"; box.innerHTML=head("Quick blog entries")+'<form><input type="text" autocomplete="username" value="Gateway voice editor" hidden><label>Password of the voice editor on this device<input name="p" type="password" autocomplete="current-password" required></label><div class="st bad" role="status"></div><button class="b go">Unlock</button></form>'+dyn();
    box.querySelector("form").addEventListener("submit",e=>{ e.preventDefault(); const f=e.target; unseal(f.p.value).then(k=>{ S(TOK,k); show(); resume(); },()=>{ f.p.value=""; $(".st").textContent="Wrong password."; }); });
    box.querySelector("input[name=p]").focus({preventScroll:true}); draw(); return;
  }
  main();
}
function settings(){ return Object.assign({cat:"auto",level:"A2–B1",len:"m",lang:"en",vocab:1,quiz:1,talk:1,links:1,research:0,publish:0},J(L(SET),{})); }
function main(){
  view="main"; const d=settings(), fm=J(S(FORM),{}), h=here();
  const op=(v,l,c)=>'<option value="'+esc(v)+'"'+(c===v?" selected":"")+'>'+esc(l)+'</option>';
  const ck=(k,l)=>'<label class="ck"><input type="checkbox" name="'+k+'"'+(d[k]?" checked":"")+'><span>'+l+'</span></label>';
  box.innerHTML=head("Quick blog entries",1)+
  '<form>'+(h.offer?'<button type="button" class="b chip" data-a="page" title="Add the topic of this page"><span>+ This page: '+esc(h.title)+'</span></button>':"")+
  '<label>Topics: one line for each entry<textarea name="topics" rows="3" maxlength="4000" placeholder="Subnetting for beginners&#10;Passive voice in documentation&#10;A first visit to Virtlantis">'+esc(fm.topics||"")+'</textarea></label>'+
  '<div class="g"><label>Kind<select name="cat">'+CATS.map(c=>op(c[0],c[1],d.cat)).join("")+'</select></label><label>Level<select name="level">'+["A1–A2","A2–B1","B1–B2","C1–C2"].map(v=>op(v,v,d.level)).join("")+'</select></label><label>Length<select name="len">'+op("s","Short",d.len)+op("m","Medium",d.len)+op("l","Long",d.len)+'</select></label></div>'+
  '<label>Notes for Claude (optional, used for every line)<textarea name="notes" rows="2" maxlength="6000" placeholder="Angle, key points, examples. You can also say: write about this page.">'+esc(fm.notes||"")+'</textarea></label>'+
  '<div class="row"><button type="button" class="b" data-a="mic" data-for="topics" aria-pressed="false">Speak topics</button><button type="button" class="b" data-a="mic" data-for="notes" aria-pressed="false">Speak notes</button><button type="button" class="b" data-a="lang">'+(lang()==="en-US"?"Speaking English":"Speaking German")+'</button></div>'+
  '<details><summary>More options</summary><div><label>Language of the text<select name="lang">'+op("en","English, with German support",d.lang)+op("de","German",d.lang)+'</select></label>'+ck("vocab","Vocabulary list")+ck("quiz","Questions with solutions")+ck("talk","Conversation questions for class")+ck("links","Links to matching Gateway pages")+ck("research","Web research with sources")+'</div></details>'+
  ck("publish","Publish at once <small>(otherwise each entry stays a draft until you tap Publish)</small>")+
  '<button class="b go big" data-go></button></form>'+dyn()+
  '<p class="ft"><a href="'+BASE+'blog/studio/">Full Blog-Studio</a> (revise, take offline, delete) · <a href="'+BASE+'blog/">Blog</a></p>';
  const f=box.querySelector("form");
  const keep=()=>{ S(FORM,JSON.stringify({topics:f.topics.value,notes:f.notes.value})); const o={}; ["cat","level","len","lang"].forEach(k=>o[k]=f[k].value); ["vocab","quiz","talk","links","research","publish"].forEach(k=>o[k]=f[k].checked?1:0); L(SET,JSON.stringify(o)); count(); };
  f.addEventListener("input",keep); f.addEventListener("change",keep);
  f.cat.addEventListener("change",()=>{ if(f.cat.value==="recherche"||f.cat.value==="technik"){ f.research.checked=true; keep(); } });
  f.addEventListener("submit",e=>{ e.preventDefault(); add(f); });
  draw();
}
function lines(f){ const seen={}; return f.topics.value.split(/\n+/).map(s=>s.trim().replace(/^(?:[-*•]\s*|\d{1,2}[.)]\s+)(?=\S)/,"").slice(0,200)).filter(s=>s&&!seen[s.toLowerCase()]&&(seen[s.toLowerCase()]=1)); }
function count(){ const f=box.querySelector("form"), b=$("[data-go]"); if(!f||!b||view!=="main") return; const n=lines(f).length, on=!!job()||queue().length>0; b.textContent=(on?"Add to the waiting list":"Write with Claude")+(n>1?" ("+n+" entries)":""); }
/* the part that changes while he works: status, waiting list, results. The form is never redrawn, so nothing he types is lost */
function dyn(){ return '<div class="dyn"></div>'; }
function draw(){
  const j=job(), q=queue(), lg=log(), n=q.length+(j?1:0);
  tab.classList.toggle("busy",!!j); tab.classList.toggle("new",!n&&fresh>0); const bd=tab.querySelector("i"); bd.hidden=!n&&!fresh; bd.textContent=n||fresh||"";
  tab.title=j?"Blog: Claude is working":"Write blog entries";
  const d=$(".dyn"); if(!d) return;
  const act=x=>{ if(!x.slug||x.mode==="delete") return x.s==="done"||x.mode!=="write"?"":'<div class="row"><button type="button" class="b" data-a="again" data-n="'+x.n+'">Put the topic back</button></div>'; return '<div class="row">'+(x.pub?'<a class="b" href="'+BASE+'blog/'+esc(x.slug)+'/">View page</a>':'<button type="button" class="b go" data-a="publish" data-n="'+x.n+'">Publish</button>')+'<a class="b" href="'+BASE+'blog/studio/#'+esc(x.slug)+'">'+(x.pub?"Revise":"Read and revise")+'</a></div>'; };
  d.innerHTML='<div class="st'+(stat[1]?" bad":"")+'" role="status">'+esc(stat[0])+'</div>'+
  (q.length?'<div class="wq"><b>Waiting: '+q.length+'</b><ol>'+q.slice(0,6).map(x=>'<li>'+esc((x.mode==="publish"?"Publish: ":"")+x.label)+'</li>').join("")+(q.length>6?'<li>… and '+(q.length-6)+' more</li>':"")+'</ol><div class="row">'+(!j&&S(TOK)?'<button type="button" class="b go" data-a="next">Continue</button>':"")+'<button type="button" class="b" data-a="clear">Empty the waiting list</button></div></div>':"")+
  (lg.length?'<h3>Results</h3><ul class="lg">'+lg.map((x,i)=>Object.assign({n:i},x)).reverse().map(x=>'<li><b>'+esc(x.title||x.label)+'</b><em class="'+(x.s==="done"?"ok":x.s==="question"?"":"bad")+'">'+(x.s==="done"?(x.mode==="delete"?"Deleted":x.pub?"Published":"Draft"):x.s==="question"?"Claude asks":x.s==="nochange"?"No change":"Not saved")+'</em>'+esc(x.text)+(S(TOK)?act(x):"")+'</li>').join("")+'</ul>':"");
  count();
}
function toResults(){ const d=$(".dyn"); if(d&&!box.hidden) box.scrollTop=Math.max(0,d.offsetTop-60); }
function say(t,bad){ stat=[t||"",bad?1:0]; const s=$(".dyn .st"); if(s){ s.textContent=stat[0]; s.classList.toggle("bad",!!stat[1]); } }

function add(f){
  const d=settings(), t=lines(f), q=queue(), h=here(), notes=f.notes.value.trim();
  if(!t.length){ say("Enter a topic first: one line for each entry.",1); f.topics.focus(); return; }
  if(q.length+t.length>MAXQ){ say("The waiting list holds "+MAXQ+" entries at most. "+q.length+" are waiting.",1); return; }
  t.forEach(x=>{ const own=pg&&pg.line===x; q.push({mode:"write",label:x,brief:{topic:x,category:own&&pg.cat&&d.cat==="auto"?pg.cat:d.cat,level:d.level,lang:d.lang,length:d.len,lf:own?pg.lf:"",lernfeld_topic:own&&pg.lf?x:"",notes:notes,extras:{vocab:!!d.vocab,quiz:!!d.quiz,talk:!!d.talk,links:!!d.links,research:!!d.research},publish:!!d.publish,page:{address:h.rel,title:h.title}}}); });
  putQueue(q); f.topics.value=""; pg=null; S(FORM,JSON.stringify({topics:"",notes:f.notes.value}));
  say(t.length>1?t.length+" entries are on the waiting list. Claude writes them one after the other, about 2 to 5 minutes each. You can close this panel and go on working.":""); draw(); next();
}
box.addEventListener("click",e=>{
  const b=e.target.closest("[data-a]"); if(!b) return; const a=b.dataset.a, f=box.querySelector("form");
  if(a==="close"){ stop(); box.hidden=true; tab.hidden=false; S(OPEN,null); draw(); }
  else if(a==="lock"){ stop(); S(TOK,null); show(); }
  else if(a==="lang"){ stop(); L(LANG,lang()==="en-US"?"de-DE":"en-US"); b.textContent=lang()==="en-US"?"Speaking English":"Speaking German"; }
  else if(a==="mic") rec&&rec.btn===b?stop():listen(b);
  else if(a==="page"){ const h=here(); if(!h.title) return; pg={line:h.title,lf:h.lf,cat:h.cat}; const has=lines(f).some(x=>x.toLowerCase()===h.title.toLowerCase()); if(!has) f.topics.value=(f.topics.value.trim()?f.topics.value.replace(/\s+$/,"")+"\n":"")+h.title; f.dispatchEvent(new Event("input",{bubbles:true})); }
  else if(a==="next"){ say(""); next(); }
  else if(a==="clear"){ if(b.dataset.sure){ putQueue([]); draw(); } else { b.dataset.sure=1; b.textContent="Tap again to empty it"; } }
  else if(a==="publish"||a==="again"){ const x=log()[+b.dataset.n]; if(!x) return;
    if(a==="again"){ if(f){ f.topics.value=(f.topics.value.trim()?f.topics.value.replace(/\s+$/,"")+"\n":"")+x.label; f.dispatchEvent(new Event("input",{bubbles:true})); f.topics.focus(); } }
    else { const q=queue(); if(!q.some(y=>y.mode==="publish"&&y.slug===x.slug)){ q.push({mode:"publish",slug:x.slug,label:x.title||x.label}); putQueue(q); } b.disabled=true; draw(); next(); } }
});
tab.addEventListener("click",show);
W.addEventListener("hashchange",()=>{ const c=$(".chip span"), h=here(); if(c&&h.title) c.textContent="+ This page: "+h.title; });
/* Games and typing trainers on the page must not react to keys typed here */
["keydown","keypress","keyup"].forEach(t=>W.addEventListener(t,e=>{ if(e.target===host) e.stopImmediatePropagation(); },true));

/* ---- dictation ---- */
let rec=null; const SR=W.SpeechRecognition||W.webkitSpeechRecognition;
function lang(){ return L(LANG)||"en-US"; }
function join(a,b,nl){ a=a.replace(/\s+$/,""); b=b.trim(); return a&&b?a+(nl?"\n":" ")+b:a||b; }
function listen(b){
  stop(); const t=box.querySelector('[name="'+b.dataset.for+'"]'), nl=b.dataset.for==="topics";
  if(!SR){ say("This browser has no speech recognition. Use the microphone on your keyboard, or open the page in Chrome, Edge or Safari.",1); t.focus(); return; }
  const me=new SR(); let base=t.value; me.lang=lang(); me.interimResults=true; me.continuous=!/Android/i.test(navigator.userAgent); rec={r:me,btn:b}; say("");
  /* topics: each pause starts a new line, so several topics can be spoken in a row */
  me.onresult=e=>{ if(!rec||rec.r!==me) return; let s="", fin=false; for(let i=0;i<e.results.length;i++){ s=join(s,e.results[i][0].transcript,nl&&fin); fin=e.results[i].isFinal; } t.value=join(base,s,nl); t.dispatchEvent(new Event("input",{bubbles:true})); };
  me.onerror=e=>{ if(!rec||rec.r!==me||e.error==="no-speech"||e.error==="aborted") return; stop(); say(e.error==="not-allowed"||e.error==="service-not-allowed"?"The microphone is blocked. Allow it for this website in the browser, then try again.":e.error==="audio-capture"?"No microphone was found.":"Speech recognition stopped ("+e.error+").",1); };
  me.onend=()=>{ if(!rec||rec.r!==me) return; base=t.value; setTimeout(()=>{ if(rec&&rec.r===me) try{ me.start(); }catch(x){ stop(); } },150); };
  try{ me.start(); b.classList.add("on"); b.setAttribute("aria-pressed","true"); b.dataset.label=b.textContent; b.textContent="Listening. Tap to stop"; }catch(x){ stop(); }
}
function stop(){ const r=rec; rec=null; if(!r) return; r.btn.classList.remove("on"); r.btn.setAttribute("aria-pressed","false"); if(r.btn.dataset.label) r.btn.textContent=r.btn.dataset.label; try{ r.r.stop(); }catch(e){} }

/* ---- send, follow, show. One request runs at a time; the rest waits in QUEUE and is sent when the answer is in ---- */
const DOING={write:"Claude is writing",publish:"Publishing"}, STEP={"Prepare":"Getting ready","Check and publish":"Checking and saving"};
function next(){
  if(job()||!S(TOK)) return; const q=queue(); if(!q.length) return;
  const it=q.shift(); putQueue(q);
  const jb={rid:"b"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8),mode:it.mode,slug:it.slug||"",label:it.label,t:Date.now()};
  const inp={rid:jb.rid,mode:it.mode}; if(it.slug) inp.slug=it.slug; if(it.brief) inp.brief=JSON.stringify(it.brief).slice(0,20000);
  L(JOB,JSON.stringify(jb)); say("Sending: "+it.label+" …"); draw();
  call(FLOW+"/dispatches",{method:"POST",body:JSON.stringify({ref:"main",inputs:inp})}).then(()=>follow(jb),e=>{ L(JOB,null); const r=queue(); r.unshift(it); putQueue(r); say((e.status===404?"GitHub cannot find the Blog workflow, or the key has no access to it.":e.message)+"\nNothing is lost: tap Continue to try again.",1); draw(); });
}
let following="";
function follow(jb){
  if(following===jb.rid) return; following=jb.rid; draw(); say("Waiting for GitHub to start: "+jb.label+" …"); let run=null, miss=0;
  const sec=()=>{ const s=Math.round((Date.now()-jb.t)/1000); return " ("+Math.floor(s/60)+":"+String(s%60).padStart(2,"0")+")"; };
  const mine=()=>{ const c=job(); return !!c&&c.rid===jb.rid; };
  function round(){
    if(!mine()){ following=""; draw(); resume(); return; }   /* another tab got the answer first */
    const p=run?call(R+"/actions/runs/"+run+"/jobs").then(d=>{ const j=d.jobs[0]; if(!j) return; if(j.status==="completed") return answer(j.conclusion,0); const s=(j.steps||[]).filter(s=>s.status==="in_progress")[0]; say(((s&&STEP[s.name])||DOING[jb.mode]||"Working")+": "+jb.label+" …"+sec()); })
      :call(FLOW+"/runs?event=workflow_dispatch&per_page=15").then(d=>{ const r=d.workflow_runs.filter(r=>(r.display_title||"").indexOf(jb.rid)>-1)[0]; if(r) run=r.id; else if(Date.now()-jb.t>180000) return finish({status:"failed",text:"GitHub did not start the request. Put the topic back and send it again."}); });
    return p.then(x=>{ miss=0; return x; },e=>{ if(e.status===401||e.status===403||++miss>8) return finish({status:"failed",text:e.message}); }).then(done=>{ if(!done) return wait(4000).then(round); });
  }
  function answer(end,k){ return call(R+"/contents/"+jb.rid+".json?ref=voice-edits").then(f=>finish(JSON.parse(new TextDecoder().decode(un64(f.content.replace(/\s/g,""))))),()=>k<4?wait(2000).then(()=>answer(end,k+1)):finish({status:"failed",text:end==="skipped"?"GitHub refused the request: only the owner of the Gateway can start it.":"No answer came back. Look at the log on GitHub: github.com/"+OWNER+"/"+REPO+"/actions"})); }
  function finish(a){
    following=""; if(!mine()){ draw(); resume(); return true; }
    L(JOB,null); const lg=log(), p=a.post||null, slug=a.slug||jb.slug||"";
    if(a.status==="done"&&slug) lg.forEach(x=>{ if(x.slug===slug&&p){ x.pub=p.status==="published"; } });
    if(!(jb.mode==="publish"&&a.status==="done"&&lg.some(x=>x.slug===slug&&x.mode==="write")))
      lg.push({label:jb.label,title:p?p.title:"",mode:jb.mode,s:a.status,slug:a.status==="done"?slug:"",pub:!!p&&p.status==="published",text:String(a.text||"").slice(0,500)});
    L(LOG,JSON.stringify(lg.slice(-10)));
    const bad=a.status==="failed"||a.status==="setup"; if(box.hidden) fresh++;
    say(bad||a.status==="question"?"See the newest result below.":queue().length?"":(jb.mode==="publish"||(p&&p.status==="published")?"Published. The blog shows it in about a minute.":"The draft is ready. Read it, or publish it below."),bad);
    draw(); toResults(); if(bad&&(a.status==="setup"||/key|GitHub refused/.test(a.text||""))) return true;   /* a problem with the key would repeat for every waiting entry */
    next(); return true;
  }
  round();
}
function resume(){ const j=job(); if(j&&S(TOK)) follow(j); else draw(); }
W.addEventListener("storage",e=>{ if(e.key===JOB||e.key===QUEUE||e.key===LOG) resume(); });
function init(){ D.body.appendChild(host); draw(); if(S(OPEN)) show(); resume(); }
if(D.body) init(); else D.addEventListener("DOMContentLoaded",init);
})();
