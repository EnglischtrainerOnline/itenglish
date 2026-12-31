/* Blog-Studio: the owner's tool for blog entries (blog/studio/). Students never need this page, and it is in no menu.
   Like the voice editor (editor.js), this file holds no secret and gives nobody any rights. The lock is GitHub: a request is only accepted
   with the owner's own access key, checked by GitHub and again by .github/workflows/blog.yml. The key is the one of the voice editor,
   stored on this device only, encrypted with his password (same vault, so one setup serves both tools).
   Path of a request: this page -> GitHub workflow "Blog" -> Claude writes blog/posts/<name>.json (tools/blog/RULES.md), tools/blog/run.py checks,
   builds and publishes -> answer in branch "voice-edits". Categories: keep CATS in step with tools/blog_pages.py and blog/quick.js (the quick tool on every page). */
(function(){
"use strict";
const D=document, W=window, BASE=D.currentScript.src.replace(/blog\/studio\/studio\.js.*$/,""), OWNER="EnglischtrainerOnline", REPO="itenglish", API="https://api.github.com", R=API+"/repos/"+OWNER+"/"+REPO, FLOW=R+"/actions/workflows/blog.yml";
const VAULT="gwEdVault", TOK="gwEdKey", JOB="gwBlogJob", DRAFT="gwBlogForm", LANG="gwEdLang", HOW="gwBlogHow";
const CATS=[["lernfeld","Lernfeld","A topic from the Themenpool, explained simply"],["recherche","Recherche","A closer look at a topic, with web research and sources"],["anleitung","Anleitung (tutorial)","Step by step: try something out"],["grammatik","Grammatik","One grammar point with IT examples"],["wortschatz","Wortschatz","A word field, collocations or phrases"],["lerntipps","Lerntipps","How to learn English better"],["pruefung","Prüfung","IHK exam preparation"],["geschichte","Computergeschichte","Computer history"],["technik","Technik & Trends","Current technology, explained for learners"],["virtlantis","Virtlantis","News and guides from the virtual world"],["gateway","Neues im Gateway","New pages and tools on this website"],["kurs","Aus dem Kurs","Notes from course life (no student names)"]];
const CAT=Object.fromEntries(CATS.map(c=>[c[0],c[1].replace(/ \(.*/,"")]));
const HINT={lernfeld:"e.g. Subnetting for beginners, or pick a Themenpool topic below",recherche:"e.g. What is post-quantum cryptography and why do admins care?",anleitung:"e.g. Your first Git commit, step by step",grammatik:"e.g. Passive voice in technical documentation",wortschatz:"e.g. 12 collocations for talking about backups",lerntipps:"e.g. How to learn vocabulary in 10 minutes a day",pruefung:"e.g. How to read the English text in the AP1 exam",geschichte:"e.g. The story of the first computer bug",technik:"e.g. Wi-Fi 7 in plain English",virtlantis:"e.g. A first visit to Virtlantis: what to do on arrival",gateway:"e.g. New: the Schreibtrainer, and how to use it",kurs:"e.g. What we practiced this week: support calls"};
const $=(s,r)=>(r||host).querySelector(s), host=D.getElementById("studio");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ls=(s,k,v)=>{ try{ if(v===undefined) return s.getItem(k); if(v===null) s.removeItem(k); else s.setItem(k,v); }catch(e){} return null; };
const L=(k,v)=>ls(localStorage,k,v), S=(k,v)=>ls(sessionStorage,k,v), J=(t,d)=>{ try{ return JSON.parse(t)||d; }catch(e){ return d; } };
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)), text64=s=>new TextDecoder().decode(un64(s.replace(/\s/g,"")));
if(!host) return;

/* ---- key (same vault as editor.js: AES-GCM, password through PBKDF2) ---- */
function unseal(pw){ const v=J(L(VAULT),{}); return crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]).then(k=>crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:un64(v.s),iterations:600000},k,{name:"AES-GCM",length:256},false,["decrypt"])).then(k=>crypto.subtle.decrypt({name:"AES-GCM",iv:un64(v.i)},k,un64(v.c))).then(b=>new TextDecoder().decode(b)); }
function call(url,opt){
  opt=opt||{}; opt.cache="no-store"; opt.headers={Accept:"application/vnd.github+json",Authorization:"Bearer "+S(TOK)};
  return fetch(url,opt).then(r=>{
    if(r.ok) return r.status===204?null:r.text().then(t=>t?JSON.parse(t):null);
    const e=new Error(r.status===401?"GitHub does not accept this key any more. It may have expired. Create a new one in the voice editor (Settings).":r.status===403?"The key is missing a permission. It needs Actions: Read and write, and Contents: Read-only, for the repository "+REPO+".":r.status===404?"Not found on GitHub.":"GitHub answered with error "+r.status+"."); e.status=r.status; throw e;
  },()=>{ throw new Error("No connection to GitHub."); });
}
const file=(path,ref)=>call(R+"/contents/"+path+"?ref="+(ref||"main")).then(f=>J(text64(f.content),null));

/* ---- views ---- */
let posts=[], topics=[], cur=null, note=["",0], rec=null;
function say(t,bad){ note=[t||"",bad?1:0]; const s=$("#bsSay"); if(s){ s.textContent=note[0]; s.classList.toggle("bad",!!note[1]); s.hidden=!note[0]; } }
function gate(){
  if(!W.crypto||!crypto.subtle){ host.innerHTML='<p class="bs-card">This browser cannot open the Studio. Use a current version of Chrome, Edge, Firefox or Safari.</p>'; return; }
  if(!L(VAULT)){
    host.innerHTML='<div class="bs-card"><h2>Before your first blog entry: connect this device (once)</h2><p class="hint">Only for the owner of the Gateway. The Studio uses the same access key as your voice editor. If the voice editor already works on this device, you will not see this step.</p><ol class="bs-steps"><li><b>Open the setup.</b> '+(/[?&]trainer\b/.test(location.search)?'The voice editor panel is open at the bottom right of this page (the round microphone button opens it again).':'Tap this button: <a class="btn key" href="blog/studio/?trainer">Open the setup</a>')+'</li><li><b>Create your access key on GitHub</b> with the link in that panel, paste it there, and choose a password for this device.</li><li><b>Done.</b> This page continues by itself as soon as the key is saved.</li></ol><p><a class="btn" href="blog/">Back to the blog</a></p></div>';
    const t=setInterval(()=>{ if(L(VAULT)){ clearInterval(t); gate(); } },1000); return;
  }
  if(!S(TOK)){
    host.innerHTML='<form class="bs-card" id="bsUnlock"><h2>Unlock the Studio to write a blog entry</h2><p class="hint">Enter the password you chose for the voice editor on this device. After that you can write, revise and publish entries.</p><input type="text" autocomplete="username" value="Gateway voice editor" hidden><label>Password of the voice editor on this device<input name="p" type="password" autocomplete="current-password" required></label><p class="bs-say bad" id="bsSay" hidden></p><button class="btn key">Unlock</button></form>';
    $("#bsUnlock").addEventListener("submit",e=>{ e.preventDefault(); const f=e.target; unseal(f.p.value).then(k=>{ S(TOK,k); main(); },()=>{ f.p.value=""; say("Wrong password.",1); }); });
    $("#bsUnlock input[name=p]").focus({preventScroll:true}); return;
  }
  main();
}
function main(){
  const d=Object.assign({cat:"lernfeld",level:"A2–B1",lang:"en",len:"m",vocab:1,quiz:1,talk:1,links:1,research:0,publish:0,topic:"",notes:"",lf:"",lft:""},J(S(DRAFT),{}));
  const ck=(k,l,h)=>'<label class="bs-ck"><input type="checkbox" name="'+k+'"'+(d[k]?" checked":"")+'> <span>'+l+(h?' <small>'+h+'</small>':"")+'</span></label>';
  const op=(v,l,c)=>'<option value="'+esc(v)+'"'+(c===v?" selected":"")+'>'+esc(l)+'</option>';
  host.innerHTML='<div class="bs-top"><p class="hint">Unlocked on this device.</p><button type="button" class="btn" data-a="lock">Lock</button></div>'+
  '<details class="bs-card bs-how" id="bsHow"'+(L(HOW)?"":" open")+'><summary>How to create a blog entry</summary><ol class="bs-steps"><li><b>Say what it is about.</b> Choose the kind of entry and type a topic below. One line is enough, for example "Subnetting for beginners".</li><li><b>Tap "Write with Claude".</b> Claude writes the entry in 2 to 5 minutes. Keep this page open and watch the status line.</li><li><b>Read the draft.</b> It appears on this page. Nobody else sees it on the website yet.</li><li><b>Publish it, or ask for changes.</b> "Publish" puts it on the blog within about a minute. "Revise with Claude" changes it as you say.</li></ol><div class="bs-row"><button type="button" class="btn" data-a="example">Fill in an example for me</button><span class="hint">Drafts and published entries are listed at the bottom, under "All entries".</span></div></details>'+
  '<p class="bs-say" id="bsSay" role="status" hidden></p>'+
  '<div id="bsView" hidden></div>'+
  '<form class="bs-card" id="bsForm"><h2>New blog entry</h2><p class="bs-n"><b>1</b> What kind of entry, and for whom?</p>'+
    '<div class="bs-grid"><label>Kind of entry<select name="cat">'+CATS.map(c=>op(c[0],c[1]+": "+c[2],d.cat)).join("")+'</select></label>'+
    '<label>Level<select name="level">'+["A1–A2","A2–B1","B1–B2","C1–C2"].map(v=>op(v,v,d.level)).join("")+'</select></label>'+
    '<label>Language of the text<select name="lang">'+op("en","English (students practice reading)",d.lang)+op("de","German",d.lang)+'</select></label>'+
    '<label>Length<select name="len">'+op("s","Short: about 250 words, 2 minutes",d.len)+op("m","Medium: about 500 words, 4 minutes",d.len)+op("l","Long: about 900 words, 7 minutes",d.len)+'</select></label></div>'+
    '<p class="bs-n"><b>2</b> What is it about?</p><label>Topic or working title (the only field you must fill in)<input name="topic" type="text" maxlength="200" required value="'+esc(d.topic)+'"></label>'+
    '<div class="bs-grid"><label>Lernfeld (optional)<select name="lf"><option value="">No Lernfeld</option></select></label><label>Themenpool topic (optional)<select name="lft" disabled><option value="">Choose a Lernfeld first</option></select></label></div>'+
    '<p class="bs-n"><b>3</b> Anything else? (optional)</p><label>Key points, angle, links to mention, anything Claude should know<textarea name="notes" rows="5" maxlength="6000">'+esc(d.notes)+'</textarea></label>'+
    '<div class="bs-row"><button type="button" class="btn" data-a="mic" data-for="notes" aria-pressed="false">Speak the notes</button><button type="button" class="btn" data-a="lang">'+(lang()==="en-US"?"Speaking English":"Speaking German")+'</button></div>'+
    '<fieldset><legend>Add to the entry</legend>'+ck("vocab","Vocabulary list","English = German")+ck("quiz","Questions with solutions")+ck("talk","Conversation questions for class")+ck("links","Links to matching Gateway pages")+ck("research","Web research with sources","current facts are looked up and linked")+'</fieldset>'+
    '<fieldset><legend>When it is written</legend>'+ck("publish","Publish at once","otherwise it stays a draft until you have read it")+'</fieldset>'+
    '<p class="bs-n"><b>4</b> Start</p><div class="bs-row"><button class="btn key bs-big" id="bsGo">Write with Claude</button><span class="hint">Takes about 2 to 5 minutes. The draft then appears at the top of this page.</span></div></form>'+
  '<section class="bs-card" id="entries"><div class="bs-top"><h2>All entries</h2><button type="button" class="btn" data-a="reload">Reload list</button></div><div id="bsList"><p class="hint">Loading …</p></div></section>';
  const f=$("#bsForm"); say(note[0],note[1]);
  const keep=()=>{ const o={}; ["cat","level","lang","len","topic","lf","lft","notes"].forEach(k=>o[k]=f[k].value); ["vocab","quiz","talk","links","research","publish"].forEach(k=>o[k]=f[k].checked?1:0); S(DRAFT,JSON.stringify(o)); return o; };
  const hint=()=>{ f.topic.placeholder=HINT[f.cat.value]||""; };
  f.addEventListener("input",keep); f.cat.addEventListener("change",()=>{ hint(); if(f.cat.value==="recherche"||f.cat.value==="technik") f.research.checked=true; keep(); }); hint();
  f.lf.addEventListener("change",()=>{ fillTopics(f,""); keep(); });
  f.lft.addEventListener("change",()=>{ if(f.lft.value&&!f.topic.value.trim()) f.topic.value=f.lft.value; keep(); });
  f.addEventListener("submit",e=>{ e.preventDefault(); const o=keep(); if(!o.topic.trim()){ say("Enter a topic first.",1); return; }
    send("write","",{topic:o.topic.trim(),category:o.cat,level:o.level,lang:o.lang,length:o.len,lf:o.lf,lernfeld_topic:o.lft,notes:o.notes.trim(),extras:{vocab:!!o.vocab,quiz:!!o.quiz,talk:!!o.talk,links:!!o.links,research:!!o.research},publish:!!o.publish},o.topic.trim()); });
  loadTopics().then(()=>{ const lfs=[...new Set(topics.map(t=>t.lf))]; f.lf.insertAdjacentHTML("beforeend",lfs.map(x=>op(x,x,d.lf)).join("")); fillTopics(f,d.lft); });
  $("#bsHow").addEventListener("toggle",e=>L(HOW,e.target.open?null:"1"));
  busy(!!S(JOB)); const got=list(); if(cur) view(cur.slug,cur.post);
  /* blog/studio/#name opens that entry ("Revise this entry" on its page), #entries jumps to the list */
  const h=location.hash.slice(1); if(h&&!cur&&got) got.then(()=>{ if(h==="entries") $("#entries").scrollIntoView(); else if(posts.some(p=>p.slug===h)) open(h); });
}
function loadTopics(){ return topics.length?Promise.resolve():fetch(BASE+"gateway/topics.json").then(r=>r.json()).then(t=>{ topics=t; },()=>{}); }
function fillTopics(f,sel){ const l=topics.filter(t=>t.lf===f.lf.value); f.lft.disabled=!l.length; f.lft.innerHTML='<option value="">'+(l.length?"No single topic":"Choose a Lernfeld first")+'</option>'+l.map(t=>'<option value="'+esc(t.t)+'"'+(t.t===sel?" selected":"")+'>'+esc(t.t)+'</option>').join(""); }
function busy(on){ host.classList.toggle("busy",on); [].forEach.call(host.querySelectorAll("#bsGo,[data-job]"),b=>{ b.disabled=on; }); }

function list(){
  const box=$("#bsList"); if(!box) return;
  return file("blog/alle.json").then(a=>{ posts=a||[]; draw(); },e=>{ box.innerHTML='<p class="bs-say bad">'+esc(e.message)+'</p>'; if(e.status===401){ S(TOK,null); } });
}
function draw(){
  const box=$("#bsList"); if(!box) return; const on=!!S(JOB);
  box.innerHTML=posts.length?'<ul class="bs-list">'+posts.map(p=>'<li><div><b>'+esc(p.title)+'</b><small>'+esc(p.date)+' · '+esc(CAT[p.category]||p.category)+(p.lf?' · '+esc(p.lf):"")+' · '+esc(p.level)+'</small></div><span class="bs-st '+(p.status==="published"?"live":"")+'">'+(p.status==="published"?"Published":"Draft")+'</span><div class="bs-row"><button type="button" class="btn" data-a="open" data-s="'+esc(p.slug)+'">Open</button>'+(p.status==="published"?'<a class="btn" href="blog/'+esc(p.slug)+'/">View page</a>':"")+'</div></li>').join("")+'</ul>':'<p class="hint">No entries yet.</p>';
  busy(on);
}
function view(slug,post){
  const v=$("#bsView"); if(!v) return; cur={slug:slug,post:post}; const p=post, live=p.status==="published";
  const quiz=(p.quiz||[]).map(q=>'<li><p class="q">'+esc(q.q)+'</p><ul class="op">'+q.o.map((o,i)=>'<li><b>'+"ABCD"[i]+'</b> '+esc(o)+'</li>').join("")+'</ul><details><summary>Lösung zeigen</summary><p><b>'+"ABCD"[q.a]+'</b> '+esc(q.o[q.a])+(q.e?'<br><span>'+esc(q.e)+'</span>':"")+'</p></details></li>').join("");
  v.hidden=false;
  v.innerHTML='<section class="bs-card bs-prev"><div class="bs-top"><h2>'+(live?"Published entry":"Draft")+'</h2><button type="button" class="btn" data-a="closeview" aria-label="Close the preview">✕ Close</button></div>'+
  '<p class="bmeta"><time>'+esc(p.date)+'</time><span>'+esc(CAT[p.category]||p.category)+'</span>'+(p.lf?'<span>'+esc(p.lf)+'</span>':"")+'<span>Niveau '+esc(p.level)+'</span><span>'+esc(p.minutes)+' Min.</span><span>'+esc(slug)+'</span></p>'+
  '<h3 class="bs-title" lang="'+esc(p.lang)+'">'+esc(p.title)+'</h3><p class="sub">'+esc(p.teaser)+'</p>'+
  '<article class="post" lang="'+esc(p.lang)+'">'+p.html+'</article>'+
  (p.vocab&&p.vocab.length?'<h4>Wortschatz</h4><dl class="voc">'+p.vocab.map(x=>'<div><dt lang="en">'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd></div>').join("")+'</dl>':"")+
  (quiz?'<h4>Fragen</h4><ol class="qs" lang="en">'+quiz+'</ol>':"")+
  (p.talk&&p.talk.length?'<h4>Zum Sprechen im Kurs</h4><ol class="talk" lang="en">'+p.talk.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ol>':"")+
  (p.links&&p.links.length?'<h4>Weiter im Gateway</h4><div class="mat">'+p.links.map(l=>'<a class="btn" href="'+esc(l.u)+'">'+esc(l.t)+'</a>').join("")+'</div>':"")+
  (p.sources&&p.sources.length?'<h4>Quellen</h4><ul class="src">'+p.sources.map(l=>'<li><a href="'+esc(l.u)+'" target="_blank" rel="noopener">'+esc(l.t)+'</a></li>').join("")+'</ul>':"")+
  '<div class="bs-act"><h4>What next?</h4><p class="hint">'+(live?"This entry is on the blog. You can still change it, take it offline or delete it.":"This is a draft: only you can see it here. Happy with it? Tap Publish. Not yet? Say below what should change.")+'</p><div class="bs-row">'+(live?'<a class="btn" href="blog/'+esc(slug)+'/">View page</a><button type="button" class="btn" data-job data-a="unpublish">Take offline (back to draft)</button>':'<button type="button" class="btn key" data-job data-a="publish">Publish</button>')+'<button type="button" class="btn" data-job data-a="delete">Delete</button></div>'+
  '<label>Change something: tell Claude what to revise<textarea id="bsRev" rows="3" maxlength="6000" placeholder="e.g. Make it shorter and easier. Add an example with a printer. Replace question 2."></textarea></label><div class="bs-row"><button type="button" class="btn" data-a="mic" data-for="bsRev" aria-pressed="false">Speak</button><button type="button" class="btn key" data-job data-a="revise">Revise with Claude</button></div></div></section>';
  [].forEach.call(v.querySelectorAll(".post a[href^='http']"),a=>{ a.target="_blank"; a.rel="noopener"; });
  busy(!!S(JOB));
}
host.addEventListener("click",e=>{
  const b=e.target.closest("[data-a]"); if(!b) return; const a=b.dataset.a;
  if(a==="lock"){ stop(); S(TOK,null); cur=null; gate(); }
  else if(a==="reload") list();
  else if(a==="lang"){ stop(); L(LANG,lang()==="en-US"?"de-DE":"en-US"); b.textContent=lang()==="en-US"?"Speaking English":"Speaking German"; }
  else if(a==="mic") rec&&rec.btn===b?stop():listen(b);
  else if(a==="closeview"){ cur=null; $("#bsView").hidden=true; $("#bsView").innerHTML=""; }
  else if(a==="open") open(b.dataset.s);
  else if(a==="example"){ const f=$("#bsForm"); f.cat.value="lernfeld"; f.level.value="A2–B1"; f.lang.value="en"; f.len.value="m"; f.topic.value="Subnetting for beginners: why networks are split into smaller parts"; f.notes.value="Start with a small company that gets a second office. Explain the idea with an everyday comparison. One worked example with a /24 network split into two /25 networks."; f.dispatchEvent(new Event("input",{bubbles:true})); f.topic.scrollIntoView({behavior:"smooth",block:"center"}); say('The form is filled in with an example. Change anything you like, then tap "Write with Claude". It will be saved as a draft, not published.'); }
  else if(a==="publish"||a==="unpublish") send(a,cur.slug,null,cur.post.title);
  else if(a==="delete"){ if(b.dataset.sure) send("delete",cur.slug,null,cur.post.title); else { b.dataset.sure=1; b.textContent="Tap again to delete for good"; } }
  else if(a==="revise"){ const t=$("#bsRev").value.trim(); if(!t){ say("Say or type what should change first.",1); return; } send("revise",cur.slug,{request:t},cur.post.title); }
});

function open(s){ say("Loading the entry …"); return file("blog/posts/"+s+".json").then(p=>{ say(""); view(s,p); $("#bsView").scrollIntoView({behavior:"smooth",block:"start"}); },x=>say(x.message,1)); }

/* ---- dictation ---- */
const SR=W.SpeechRecognition||W.webkitSpeechRecognition;
function lang(){ return L(LANG)||"en-US"; }
function field(b){ const n=b.dataset.for; return D.getElementById(n)||$('[name="'+n+'"]'); }
function join(a,b){ a=a.replace(/\s+$/,""); b=b.trim(); return a&&b?a+" "+b:a||b; }
function listen(b){
  stop(); const t=field(b);
  if(!SR){ say("This browser has no speech recognition. Use the microphone on your keyboard, or open the page in Chrome, Edge or Safari.",1); t.focus(); return; }
  const me=new SR(); let base=t.value; me.lang=lang(); me.interimResults=true; me.continuous=!/Android/i.test(navigator.userAgent); rec={r:me,btn:b}; say("");
  me.onresult=e=>{ if(!rec||rec.r!==me) return; let s=""; for(let i=0;i<e.results.length;i++) s=join(s,e.results[i][0].transcript); t.value=join(base,s); t.dispatchEvent(new Event("input",{bubbles:true})); };
  me.onerror=e=>{ if(!rec||rec.r!==me||e.error==="no-speech"||e.error==="aborted") return; stop(); say(e.error==="not-allowed"||e.error==="service-not-allowed"?"The microphone is blocked. Allow it for this website in the browser, then try again.":e.error==="audio-capture"?"No microphone was found.":"Speech recognition stopped ("+e.error+").",1); };
  me.onend=()=>{ if(!rec||rec.r!==me) return; base=t.value; setTimeout(()=>{ if(rec&&rec.r===me) try{ me.start(); }catch(x){ stop(); } },150); };
  try{ me.start(); b.classList.add("on"); b.setAttribute("aria-pressed","true"); b.dataset.label=b.textContent; b.textContent="Listening. Tap to stop"; }catch(x){ stop(); }
}
function stop(){ const r=rec; rec=null; if(!r) return; r.btn.classList.remove("on"); r.btn.setAttribute("aria-pressed","false"); if(r.btn.dataset.label) r.btn.textContent=r.btn.dataset.label; try{ r.r.stop(); }catch(e){} }

/* ---- send, follow, show ---- */
const DOING={write:"Claude is writing …",revise:"Claude is revising …"}, STEP={"Prepare":"Getting ready …","Claude writes":"","Check and publish":"Checking and saving …"};
function send(mode,slug,brief,label){
  stop(); if(S(JOB)) return;
  const job={rid:"b"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8),mode:mode,slug:slug,label:label||slug,t:Date.now()};
  const inp={rid:job.rid,mode:mode}; if(slug) inp.slug=slug; if(brief) inp.brief=JSON.stringify(brief).slice(0,20000);
  S(JOB,JSON.stringify(job)); busy(true); say("Sending …");
  call(FLOW+"/dispatches",{method:"POST",body:JSON.stringify({ref:"main",inputs:inp})}).then(()=>follow(job),e=>{ S(JOB,null); busy(false); say(e.status===404?"GitHub cannot find the Blog workflow, or the key has no access to it.":e.message,1); });
}
let following="";
function follow(job){
  if(following===job.rid) return; following=job.rid; busy(true); say("Waiting for GitHub to start …"); let run=null, miss=0;
  const sec=()=>{ const s=Math.round((Date.now()-job.t)/1000); return " ("+Math.floor(s/60)+":"+String(s%60).padStart(2,"0")+")"; };
  function round(){
    const p=run?call(R+"/actions/runs/"+run+"/jobs").then(d=>{ const j=d.jobs[0]; if(!j) return; if(j.status==="completed") return answer(j.conclusion,0); const s=(j.steps||[]).filter(s=>s.status==="in_progress")[0]; say(((s&&(STEP[s.name]||DOING[job.mode]))||"Working …")+sec()); })
      :call(FLOW+"/runs?event=workflow_dispatch&per_page=15").then(d=>{ const r=d.workflow_runs.filter(r=>(r.display_title||"").indexOf(job.rid)>-1)[0]; if(r) run=r.id; else if(Date.now()-job.t>180000) return finish({status:"failed",text:"GitHub did not start the request. Please send it again."}); });
    return p.then(x=>{ miss=0; return x; },e=>{ if(e.status===401||e.status===403||++miss>8) return finish({status:"failed",text:e.message}); }).then(done=>{ if(!done) return wait(4000).then(round); });
  }
  function answer(end,k){ return file(job.rid+".json","voice-edits").then(finish,()=>k<4?wait(2000).then(()=>answer(end,k+1)):finish({status:"failed",text:end==="skipped"?"GitHub refused the request: only the owner of the Gateway can start it.":"No answer came back. Look at the log on GitHub: github.com/"+OWNER+"/"+REPO+"/actions"})); }
  function finish(a){
    S(JOB,null); following=""; busy(false);
    const bad=a.status==="failed"||a.status==="setup";
    say(a.status==="question"?"Claude asks: "+a.text:a.text,bad);
    if(a.status==="done"){
      if(job.mode==="write"){ S(DRAFT,null); const f=$("#bsForm"); if(f){ f.topic.value=""; f.notes.value=""; f.publish.checked=false; } }
      if(a.post){ view(a.slug,a.post); $("#bsView").scrollIntoView({behavior:"smooth",block:"start"}); } else { cur=null; const v=$("#bsView"); if(v){ v.hidden=true; v.innerHTML=""; } }
      if(a.site) live(job,a,0);
    }
    list(); return true;
  }
  function live(job,a,i){ fetch(BASE+"blog/stand.json?"+job.rid+i,{cache:"no-store"}).then(r=>r.json()).then(d=>d.rid===job.rid,()=>false).then(y=>{ if(note[0].indexOf(a.text)!==0) return; if(y) say(a.text+"\nThe website is updated."+(a.post&&a.post.status==="published"?" Page: "+BASE+"blog/"+a.slug+"/":"")); else if(i<60) wait(5000).then(()=>live(job,a,i+1)); }); }
  round();
}
gate();
const j=J(S(JOB),null); if(j&&S(TOK)) follow(j);
})();
