/* Voice editor for the owner of the Gateway. Loaded by suche.js only on devices where it was set up (or with ?trainer in the address).
   This file holds no secret and gives nobody any rights. The lock is GitHub: a change is only accepted with the owner's own access key,
   checked by GitHub and again by .github/workflows/voice-edit.yml. The key is stored on this device only, encrypted with his password.
   Path of a request: this panel -> GitHub workflow "Voice edit" -> Claude edits, the check runs, the website is rebuilt -> answer in branch "voice-edits". */
(function(){
"use strict";
if(window.GWEditor) return;
var D=document, W=window, BASE=D.currentScript.src.replace(/editor\.js.*$/,""), OWNER="EnglischtrainerOnline", REPO="itenglish", API="https://api.github.com", R=API+"/repos/"+OWNER+"/"+REPO, FLOW=R+"/actions/workflows/voice-edit.yml";
var VAULT="gwEdVault", LANG="gwEdLang", TOK="gwEdKey", LOG="gwEdLog", JOB="gwEdJob", OPEN="gwEdOpen";
var KEYURL="https://github.com/settings/personal-access-tokens/new?name=Gateway+voice+editor&description=Voice+editor+of+the+IT+English+Gateway&target_name="+OWNER+"&expires_in=365&actions=write&contents=read";
function ls(s,k,v){ try{ if(v===undefined) return s.getItem(k); if(v===null) s.removeItem(k); else s.setItem(k,v); }catch(e){} return null; }
function L(k,v){ return ls(localStorage,k,v); } function S(k,v){ return ls(sessionStorage,k,v); }
function J(t,d){ try{ return JSON.parse(t)||d; }catch(e){ return d; } }
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function wait(ms){ return new Promise(function(r){ setTimeout(r,ms); }); }

/* ---- key: AES-GCM, password through PBKDF2 ---- */
function b64(b){ return btoa(String.fromCharCode.apply(null,new Uint8Array(b))); }
function un64(s){ return Uint8Array.from(atob(s),function(c){ return c.charCodeAt(0); }); }
function derive(pw,salt){ return crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]).then(function(k){ return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:salt,iterations:600000},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]); }); }
function seal(token,pw){ var s=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)); return derive(pw,s).then(function(k){ return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},k,new TextEncoder().encode(token)); }).then(function(c){ L(VAULT,JSON.stringify({s:b64(s),i:b64(iv),c:b64(c)})); }); }
function unseal(pw){ var v=J(L(VAULT),{}); return derive(pw,un64(v.s)).then(function(k){ return crypto.subtle.decrypt({name:"AES-GCM",iv:un64(v.i)},k,un64(v.c)); }).then(function(b){ return new TextDecoder().decode(b); }); }

function call(url,opt,token){
  opt=opt||{}; opt.cache="no-store"; opt.headers={Accept:"application/vnd.github+json",Authorization:"Bearer "+(token||S(TOK))};
  return fetch(url,opt).then(function(r){
    if(r.ok) return r.status===204?null:r.text().then(function(t){ return t?JSON.parse(t):null; });
    var e=new Error(r.status===401?"GitHub does not accept this key any more. It may have expired. Create a new one under Settings.":r.status===403?"The key is missing a permission. It needs Actions: Read and write, and Contents: Read-only, for the repository "+REPO+".":"GitHub answered with error "+r.status+"."); e.status=r.status; throw e;
  },function(){ throw new Error("No connection to GitHub."); });
}
function owner(token){ return call(API+"/user",{},token).then(function(u){ if(!u||u.login.toLowerCase()!==OWNER.toLowerCase()) throw new Error("This key belongs to another GitHub account. Only the owner of the Gateway can edit it."); return call(FLOW,{},token); }); }

/* ---- panel ---- */
var host=D.createElement("div"), root=host.attachShadow({mode:"closed"}), $=function(s){ return root.querySelector(s); };
host.id="gwEditor"; host.style.cssText="all:initial;position:fixed;z-index:2147483000;left:0;bottom:0";
var MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
root.innerHTML='<style>:host{color-scheme:dark}*{box-sizing:border-box}[hidden]{display:none!important}button,input,textarea,a{font:inherit;color:inherit}'+
'.tab{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));width:52px;height:52px;border-radius:50%;border:1px solid #00B2CA;background:#0b141d;color:#3fd3e6;display:grid;place-items:center;cursor:pointer}.tab svg,.mic svg{width:24px;height:24px}.tab.busy{animation:p 1.4s infinite}@keyframes p{50%{background:#0c4a55}}'+
'.box{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));width:min(420px,calc(100vw - 28px));max-height:min(680px,calc(100dvh - 28px));overflow:auto;background:#0e1722;color:#E8F0F5;border:1px solid #29455a;border-radius:16px;font:400 16px/1.45 Outfit,system-ui,sans-serif;padding:14px 16px 16px;box-shadow:0 18px 50px #000a}'+
'.hd{display:flex;align-items:center;gap:4px;margin:0 0 8px}.hd b{flex:1;font-weight:600;font-size:18px}.hd button{border:0;background:none;min-width:44px;height:44px;padding:0 8px;border-radius:10px;cursor:pointer;color:#a5b7c4;font-size:15px}.hd button:hover{background:#17232F;color:#fff}'+
'p{margin:0 0 10px;color:#b9c9d4}ol{margin:0 0 10px;padding-left:22px;color:#b9c9d4}li{margin:0 0 8px}a{color:#5fdcec}label{display:block;margin:0 0 10px;color:#b9c9d4;font-size:15px}input,textarea{display:block;width:100%;margin-top:4px;background:#080f16;border:1px solid #2b465a;border-radius:10px;padding:10px 12px;font-size:16px;color:#fff}textarea{min-height:104px;resize:vertical;margin:0 0 10px}'+
'.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.b{min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid #2f4d62;background:#142130;cursor:pointer}.b:hover{border-color:#00B2CA}.go{background:#00B2CA;border-color:#00B2CA;color:#04141a;font-weight:600}.b:disabled{opacity:.5;cursor:default}'+
'.mic{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;margin:0 0 10px;font-weight:600}.mic.on{background:#c73b4a;border-color:#c73b4a;color:#fff}.mark{display:flex;gap:8px;align-items:center;margin:0 0 10px;padding:4px 4px 4px 12px;background:#0b2a32;border-radius:10px;font-size:15px}.mark span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mark button{border:0;background:none;width:44px;height:40px;cursor:pointer}'+
'.st{margin:0 0 10px;padding:10px 12px;border-radius:10px;background:#0b2a32;white-space:pre-wrap;overflow-wrap:anywhere}.st.bad{background:#3a1820}.st:empty{display:none}.lg{margin:14px 0 0;padding:0;list-style:none;border-top:1px solid #22394b}.lg li{margin:0;padding:10px 0;border-bottom:1px solid #1b2936;overflow-wrap:anywhere}.lg b{display:block;font-weight:500;color:#fff}.lg .b{margin-top:6px}:focus-visible{outline:2px solid #fff;outline-offset:2px}'+
'.pk{position:fixed;pointer-events:none;border:3px solid #ffb84d;border-radius:6px;background:#ffb84d22}.tip{position:fixed;left:50%;top:12px;transform:translateX(-50%);background:#ffb84d;color:#1c1200;padding:10px 16px;border-radius:10px;font:600 16px/1.3 Outfit,system-ui,sans-serif;width:max-content;max-width:92vw}@media(prefers-reduced-motion:reduce){.tab.busy{animation:none}}@media print{.tab,.box{display:none}}</style>'+
'<button class="tab" type="button" aria-label="Open the voice editor" title="Voice editor">'+MIC+'</button><section class="box" role="dialog" aria-label="Voice editor" hidden></section><div class="pk" hidden></div><div class="tip" hidden>Tap the part you mean. Esc cancels.</div>';
var tab=$(".tab"), box=$(".box"), draft="", mark=null, view="";

function head(t,set){ return '<div class="hd"><b>'+t+'</b>'+(set?'<button type="button" data-a="settings">Settings</button><button type="button" data-a="lock">Lock</button>':"")+'<button type="button" data-a="close" aria-label="Close">✕</button></div>'; }
function show(v){
  stop(); view=v; box.hidden=false; tab.hidden=true; S(OPEN,"1");
  if(v==="setup") box.innerHTML=head("Set up the voice editor")+'<p>Only for the owner of the Gateway. You do this once on each device.</p><ol><li><a href="'+esc(KEYURL)+'" target="_blank" rel="noopener">Create your access key on GitHub</a>. Under "Repository access" choose "Only select repositories" and then <b>'+REPO+'</b>. The permissions are already filled in.</li><li>Paste the key here and choose a password for this device.</li></ol><form><label>Access key<input name="k" type="password" autocomplete="off" required placeholder="github_pat_…"></label><label>Password for this device (at least 8 characters)<input name="p" type="password" autocomplete="new-password" minlength="8" required></label><div class="st" role="status"></div><button class="b go">Check and save</button></form>';
  else if(v==="unlock") box.innerHTML=head("Voice editor")+'<form><input type="text" autocomplete="username" value="Gateway voice editor" hidden><label>Password<input name="p" type="password" autocomplete="current-password" required></label><div class="st" role="status"></div><div class="row"><button class="b go">Unlock</button><button type="button" class="b" data-a="forget">Remove from this device</button></div></form>';
  else if(v==="settings") box.innerHTML=head("Settings")+'<p>Your access key is stored on this device only, encrypted with your password.</p><div class="row"><button type="button" class="b" data-a="back">Back</button><button type="button" class="b" data-a="forget">Remove from this device</button><button type="button" class="b" data-a="setup">Enter a new key</button></div><p style="margin-top:12px"><a href="https://github.com/'+OWNER+"/"+REPO+'/actions/workflows/voice-edit.yml" target="_blank" rel="noopener">All voice edits on GitHub</a></p>';
  else main();
  var f=box.querySelector("form"); if(f){ f.addEventListener("submit",submit); var i=f.querySelector("input:not([hidden])"); if(i) i.focus({preventScroll:true}); }
}
function say(t,bad){ var s=$(".st"); if(s){ s.textContent=t||""; s.classList.toggle("bad",!!bad); } }
function submit(e){
  e.preventDefault(); var f=e.target,b=f.querySelector(".go"),pw=f.p.value; b.disabled=true;
  if(view==="setup"){ var k=f.k.value.trim(); say("Checking the key with GitHub …"); owner(k).then(function(){ return seal(k,pw); }).then(function(){ S(TOK,k); show("main"); }).catch(function(x){ b.disabled=false; say(x.message,1); }); }
  else unseal(pw).then(function(k){ S(TOK,k); show("main"); resume(); },function(){ b.disabled=false; f.p.value=""; say("Wrong password.",1); });
}
function lang(){ return L(LANG)||"en-US"; }
function main(){
  var log=J(S(LOG),[]), busy=!!S(JOB);
  box.innerHTML=head("Voice editor",1)+'<button type="button" class="b mic" data-a="mic" aria-pressed="false">'+MIC+'<span>Speak</span></button><textarea aria-label="Your change" placeholder="Say or type what should change on this page."></textarea>'+(mark?'<div class="mark"><span>Marked: '+esc(mark.text||mark.tag)+'</span><button type="button" data-a="unmark" aria-label="Remove the mark">✕</button></div>':"")+
  '<div class="st" role="status"></div><div class="row"><button type="button" class="b go" data-a="send"'+(busy?" disabled":"")+'>Send to Claude</button><button type="button" class="b" data-a="pick">Mark a spot</button><button type="button" class="b" data-a="lang">'+(lang()==="en-US"?"Speaking English":"Speaking German")+'</button></div>'+
  (log.length?'<ul class="lg">'+log.slice().reverse().map(function(x,i){ var n=log.length-1-i; return '<li><b>'+esc(x.q)+'</b>'+esc(x.a)+(x.c&&!x.u&&!busy?'<br><button type="button" class="b" data-a="undo" data-n="'+n+'">Undo</button>':"")+'</li>'; }).join("")+'</ul>':"");
  var t=$("textarea"); t.value=draft; t.addEventListener("input",function(){ draft=t.value; if(rec){ stop(); } });
  if(lastSay) say(lastSay[0],lastSay[1]);
}
var lastSay=null; function note(t,bad){ lastSay=t?[t,bad]:null; if(view==="main") say(t,bad); }

box.addEventListener("click",function(e){
  var b=e.target.closest("[data-a]"); if(!b) return; var a=b.dataset.a;
  if(a==="close"){ stop(); box.hidden=true; tab.hidden=false; S(OPEN,null); }
  else if(a==="settings"||a==="setup") show(a);
  else if(a==="back") show("main");
  else if(a==="lock"){ S(TOK,null); S(LOG,null); show("unlock"); }
  else if(a==="forget"){ if(b.dataset.sure){ [TOK,LOG,JOB].forEach(function(k){ S(k,null); }); L(VAULT,null); show("setup"); } else { b.dataset.sure=1; b.textContent="Tap again to remove"; } }
  else if(a==="mic") rec?stop():listen();
  else if(a==="lang"){ stop(); L(LANG,lang()==="en-US"?"de-DE":"en-US"); main(); }
  else if(a==="unmark"){ mark=null; main(); }
  else if(a==="pick") pick();
  else if(a==="send") send("edit");
  else if(a==="undo") send("undo",+b.dataset.n);
});
tab.addEventListener("click",function(){ show(!L(VAULT)?"setup":!S(TOK)?"unlock":"main"); });
/* Games and typing trainers on the page must not react to keys typed here */
["keydown","keypress","keyup"].forEach(function(t){ W.addEventListener(t,function(e){ if(e.target===host) e.stopImmediatePropagation(); },true); });

/* ---- voice ---- */
var rec=null, SR=W.SpeechRecognition||W.webkitSpeechRecognition;
function micState(on){ var m=$(".mic"); if(m){ m.classList.toggle("on",on); m.setAttribute("aria-pressed",on); m.querySelector("span").textContent=on?"Listening. Tap to stop":"Speak"; } }
function join(a,b){ a=a.replace(/\s+$/,""); b=b.trim(); return a&&b?a+" "+b:a||b; }
function listen(){
  if(!SR){ note("This browser has no speech recognition. Use the microphone on your keyboard, or open the page in Chrome, Edge or Safari.",1); $("textarea").focus(); return; }
  var me=rec=new SR(), base=draft; me.lang=lang(); me.interimResults=true; me.continuous=!/Android/i.test(navigator.userAgent); note("");
  me.onresult=function(e){ if(rec!==me) return; var s="",i; for(i=0;i<e.results.length;i++) s=join(s,e.results[i][0].transcript); draft=join(base,s); var t=$("textarea"); if(t){ t.value=draft; t.scrollTop=t.scrollHeight; } };
  me.onerror=function(e){ if(rec!==me||e.error==="no-speech"||e.error==="aborted") return; stop(); note(e.error==="not-allowed"||e.error==="service-not-allowed"?"The microphone is blocked. Allow it for this website in the browser, then tap Speak again.":e.error==="audio-capture"?"No microphone was found.":"Speech recognition stopped ("+e.error+"). Tap Speak to go on.",1); };
  me.onend=function(){ if(rec!==me) return; base=draft; setTimeout(function(){ if(rec===me) try{ me.start(); }catch(x){ stop(); } },150); };
  try{ me.start(); micState(true); }catch(x){ stop(); }
}
function stop(){ var r=rec; rec=null; micState(false); if(r) try{ r.stop(); }catch(e){} }

/* ---- mark a spot on the page ---- */
function pick(){
  stop(); var o=$(".pk"), tip=$(".tip"), cur=null; box.hidden=true; tip.hidden=false;
  function over(e){ var el=D.elementFromPoint(e.clientX,e.clientY); if(!el||el===host) return; cur=el; var r=el.getBoundingClientRect(); o.hidden=false; o.style.cssText="left:"+(r.left-3)+"px;top:"+(r.top-3)+"px;width:"+(r.width+6)+"px;height:"+(r.height+6)+"px"; }
  function eat(e){ e.preventDefault(); e.stopImmediatePropagation(); if(e.type==="pointerdown"&&e.pointerType==="mouse") over(e); }
  function click(e){ eat(e); over(e); if(cur){ var p=[],n=cur; while(n&&n!==D.body&&p.length<5){ p.unshift(n.tagName.toLowerCase()+(n.id?"#"+n.id:"")+(typeof n.className==="string"&&n.className.trim()?"."+n.className.trim().split(/\s+/).slice(0,2).join("."):"")); n=n.parentElement; } mark={tag:cur.tagName.toLowerCase(),path:p.join(" > "),text:(cur.innerText||cur.getAttribute("alt")||cur.getAttribute("aria-label")||"").trim().slice(0,600),html:cur.outerHTML.slice(0,1500)}; } end(); }
  function key(e){ if(e.key==="Escape"){ eat(e); end(); } }
  function end(){ ["pointerdown","pointerup","mousedown","mouseup"].forEach(function(t){ W.removeEventListener(t,eat,true); }); W.removeEventListener("pointermove",over,true); W.removeEventListener("click",click,true); W.removeEventListener("keydown",key,true); o.hidden=tip.hidden=true; box.hidden=false; main(); }
  setTimeout(function(){ ["pointerdown","pointerup","mousedown","mouseup"].forEach(function(t){ W.addEventListener(t,eat,true); }); W.addEventListener("pointermove",over,true); W.addEventListener("click",click,true); W.addEventListener("keydown",key,true); },0);
}

/* ---- send, follow, show ---- */
function about(){
  var h=[].filter.call(D.querySelectorAll("h1,h2"),function(x){ return x.offsetParent; }).slice(0,8).map(function(x){ return x.innerText.trim().slice(0,90); });
  return {title:D.title,headings:h,selected:String(W.getSelection()||"").slice(0,600),marked:mark,screen:innerWidth+"x"+innerHeight,earlier:J(S(LOG),[]).slice(-4).map(function(x){ return {request:x.q,answer:x.a,undone:!!x.u}; })};
}
function send(mode,n){
  stop(); var log=J(S(LOG),[]), q=draft.trim(), x=log[n]; if(mode==="edit"&&!q){ note("Say or type what should change first.",1); return; }
  if(S(JOB)) return;
  var job={rid:"v"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8),mode:mode,q:mode==="undo"?"Undo: "+x.q:q,n:n,t:Date.now()};
  var inp={rid:job.rid,mode:mode,page:location.href.replace(/[?&]trainer\b[^#]*/,"").slice(0,500)}; if(mode==="edit"){ inp.request=q.slice(0,12000); inp.context=JSON.stringify(about()); } else inp.target=x.c;
  S(JOB,JSON.stringify(job)); main(); note("Sending …");
  call(FLOW+"/dispatches",{method:"POST",body:JSON.stringify({ref:"main",inputs:inp})}).then(function(){ if(mode==="edit"){ draft=""; mark=null; } main(); follow(job); },function(e){ S(JOB,null); main(); note(e.message,1); });
}
var STEP={"Prepare":"Getting ready …","Claude edits":"Claude is editing …","Check and publish":"Checking and publishing …"}, following="";
function follow(job){
  if(following===job.rid) return; following=job.rid; tab.classList.add("busy"); note("Waiting for GitHub to start …"); var run=null, miss=0;
  function sec(){ var s=Math.round((Date.now()-job.t)/1000); return " ("+Math.floor(s/60)+":"+String(s%60).padStart(2,"0")+")"; }
  function round(){
    var p=run?call(R+"/actions/runs/"+run+"/jobs").then(function(d){ var j=d.jobs[0]; if(!j) return; if(j.status==="completed") return answer(j.conclusion); var s=(j.steps||[]).filter(function(s){ return s.status==="in_progress"; })[0]; note((s&&STEP[s.name]||"Working …")+sec()); })
      :call(FLOW+"/runs?event=workflow_dispatch&per_page=15").then(function(d){ var r=d.workflow_runs.filter(function(r){ return (r.display_title||"").indexOf(job.rid)>-1; })[0]; if(r) run=r.id; else if(Date.now()-job.t>180000) return finish({status:"failed",text:"GitHub did not start the change. Please send it again."}); });
    return p.then(function(stop){ miss=0; return stop; },function(e){ if(e.status===401||e.status===403||++miss>8) return finish({status:"failed",text:e.message}); }).then(function(done){ if(!done) return wait(4000).then(round); });
  }
  function answer(end,k){ return call(R+"/contents/"+job.rid+".json?ref=voice-edits").then(function(f){ return finish(JSON.parse(new TextDecoder().decode(un64(f.content.replace(/\s/g,""))))); },function(){ return (k||0)<4?wait(2000).then(function(){ return answer(end,(k||0)+1); }):finish({status:"failed",text:end==="skipped"?"GitHub refused the request: only the owner of the Gateway can start it.":"No answer came back. Look at the log on GitHub (Settings)."}); }); }
  function finish(a){
    if(a.status!=="done"){ close(a); return true; }
    note("Published. The website is being rebuilt …"+sec());
    return live(0).then(function(ok){ close(a); if(!ok){ note(a.text+"\nThe website still needs a minute. Then reload the page."); return true; } return fresh(a.files||[]).then(function(){ S("gwEdSay",a.text); S(OPEN,"1"); location.reload(); return true; }); });
  }
  function live(i){ return fetch(BASE+"voice-edit.json?"+job.rid+i,{cache:"no-store"}).then(function(r){ return r.json(); }).then(function(d){ return d.rid===job.rid; },function(){ return false; }).then(function(y){ return y||(i<60?wait(5000).then(function(){ note("Published. The website is being rebuilt …"+sec()); return live(i+1); }):false); }); }
  /* The browser keeps files for ten minutes: fetch the changed ones again before the page reloads */
  function fresh(files){ var u={}; files.forEach(function(f){ u[BASE+f]=1; }); performance.getEntriesByType("resource").forEach(function(r){ var p=r.name.split(/[?#]/)[0]; if(u[p]) u[r.name]=1; }); return Promise.all(Object.keys(u).slice(0,80).map(function(x){ return fetch(x,{cache:"reload"}).catch(function(){}); })); }
  function close(a){
    var log=J(S(LOG),[]); if(job.mode==="undo"&&a.status==="done"&&log[job.n]) log[job.n].u=1;
    log.push({q:job.q,a:a.text,c:a.status==="done"&&job.mode==="edit"?a.commit:"",u:0}); S(LOG,JSON.stringify(log.slice(-12))); S(JOB,null); following=""; tab.classList.remove("busy");
    if(a.status==="failed"&&job.mode==="edit"&&!draft) draft=job.q;
    lastSay=null; if(view==="main") main(); note(a.status==="question"?"Claude asks: "+a.text:a.text,a.status==="failed"||a.status==="setup");
  }
  round();
}
function resume(){ var j=J(S(JOB),null); if(j&&S(TOK)) follow(j); }
function init(){
  D.body.appendChild(host); var s=S("gwEdSay"); S("gwEdSay",null); if(s) lastSay=[s,0];
  if(/[?&]trainer\b/.test(location.search)||S(OPEN)) tab.click();
  resume();
}
W.GWEditor=1;
if(D.body) init(); else D.addEventListener("DOMContentLoaded",init);
})();
