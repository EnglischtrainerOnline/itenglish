/* Course Studio (2.1.2027): the trainer's tool for Clipkurse. Everything is made and kept in this browser first: outline, lessons, questions, preview. That part needs no key and no account.
   Two ways to get the texts: (1) copy a ready prompt into any AI chat and paste the answer, (2) "Claude in the background": GitHub workflow "Clipkurs" (.github/workflows/clipkurs.yml), which sends the finished course back to this page.
   Publishing goes through the same workflow. It accepts only the owner's access key, checked by GitHub. The key is the one of the voice editor and the Blog-Studio (vault gwEdVault, encrypted with his password).
   Format and checks: clipkurse/format.js. Rules for the texts (also part of every prompt): clipkurse/studio/regeln.txt. Preview: GWClip.mount in clipkurse/clip.js.
   Storage: gwClipDrafts1 {d: {id: {c: course, f: form, base: name of the live course or "", t: time}}, cur}. The page is in no menu. */
(function(){
"use strict";
var D=document, W=window, F=W.GWClipFormat, X=D.getElementById("cs"), KEY="gwClipDrafts1", OWNER="EnglischtrainerOnline", REPO="itenglish", R="https://api.github.com/repos/"+OWNER+"/"+REPO, FLOW=R+"/actions/workflows/clipkurs.yml", VAULT="gwEdVault", TOK="gwEdKey", JOB="gwClipJob";
if(!X||!F) return;
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function $(s,r){ return (r||X).querySelector(s); }
function $$(s,r){ return [].slice.call((r||X).querySelectorAll(s)); }
function J(t,d){ try{ return JSON.parse(t)||d; }catch(e){ return d; } }
function LS(k,v){ try{ if(v===undefined) return localStorage.getItem(k); if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); return true; }catch(e){ return v===undefined?null:false; } }
function SS(k,v){ try{ if(v===undefined) return sessionStorage.getItem(k); if(v===null) sessionStorage.removeItem(k); else sessionStorage.setItem(k,v); }catch(e){} return null; }
function today(){ var d=new Date(); return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2); }
function wait(ms){ return new Promise(function(r){ setTimeout(r,ms); }); }
function norm(s){ return String(s||"").toLowerCase().replace(/[^a-z0-9äöüß]+/g," ").trim(); }
function cut(s,sep){ var i=s.indexOf(sep); return i<0?[s.trim(),""]:[s.slice(0,i).trim(),s.slice(i+sep.length).trim()]; }

var ST=J(LS(KEY),{}), step=1, live=[], topics=[], rules="", PV=null, ed=null, msg=["",0], sure="";
if(!ST.d||typeof ST.d!=="object") ST.d={};
function cur(){ return ST.d[ST.cur]; }
function keep(){ var d=cur(); if(d) d.t=Date.now(); if(LS(KEY,JSON.stringify(ST))===false) say("This browser could not save the draft (storage is full or blocked). Save the course as a file in step 4.",1); }
function fresh(f){ return {c:{title:"",title_de:"",status:"draft",date:today(),lf:"",level:"A2–B1",teaser:"",learn:[],needs:[],about:"",chapters:[]},f:Object.assign({topic:"",size:"m",notes:"",task:1,research:0,lft:""},f),base:"",t:Date.now()}; }
function add(d){ var id="c"+Date.now().toString(36)+Math.random().toString(36).slice(2,5); ST.d[id]=d; ST.cur=id; ed=null; keep(); return d; }
function name(d){ return d.c.title||d.f.topic||"New course"; }
function lessons(c){ var a=[]; c.chapters.forEach(function(k,i){ k.lessons.forEach(function(l,j){ a.push({k:k,i:i,l:l,j:j}); }); }); return a; }
function ready(l){ return !F.checkLesson(l).length; }
function say(t,bad){ msg=[t||"",bad?1:0]; var s=$("#csSay"); if(s){ s.textContent=msg[0]; s.hidden=!msg[0]; s.classList.toggle("bad",!!msg[1]); } }
function copy(t,ok){ var done=function(){ say(ok); }; if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done,old); else old(); function old(){ var a=D.createElement("textarea"); a.value=t; a.style.cssText="position:fixed;top:0;opacity:0"; D.body.appendChild(a); a.select(); var y=false; try{ y=D.execCommand("copy"); }catch(e){} a.remove(); if(y) done(); else say("Copying was blocked by the browser.",1); } }
/* destructive buttons need a second tap */
function twice(b,k,t){ if(sure===k){ sure=""; return true; } sure=k; b.textContent=t||"Tap again to confirm"; b.classList.add("warn"); return false; }

/* ---------- outline as text <-> course ---------- */
function outline(c){
  var t=["TITLE: "+c.title+(c.title_de?" = "+c.title_de:""),"TEASER: "+c.teaser]; c.learn.forEach(function(x){ t.push("LEARN: "+x); }); c.needs.forEach(function(x){ t.push("NEEDS: "+x); }); t.push("ABOUT: "+c.about); (c.sources||[]).forEach(function(s){ t.push("SOURCE: "+s.t+" = "+s.u); });
  c.chapters.forEach(function(k){ t.push("","# "+k.t+(k.de?" = "+k.de:"")); k.lessons.forEach(function(l){ t.push("- "+l.t+(l.de?" = "+l.de:"")); }); }); return t.join("\n");
}
function parse(text){
  var o={title:"",title_de:"",teaser:"",learn:[],needs:[],about:"",sources:[],chapters:[]}, k=null, last="", m;
  String(text).replace(/\r/g,"").split("\n").forEach(function(z){
    z=z.replace(/\*\*/g,"").trim(); if(!z||/^```/.test(z)||/^-{3,}$/.test(z)) return;
    if(m=/^(TITLE|TEASER|LEARN|NEEDS|ABOUT|SOURCE)\s*:\s*(.*)$/i.exec(z)){ var a=m[1].toUpperCase(), v=m[2].trim(), p; last=a; if(!v) return;
      if(a==="TITLE"){ p=cut(v," = "); o.title=p[0]; o.title_de=p[1]; } else if(a==="TEASER") o.teaser=v; else if(a==="ABOUT") o.about=v; else if(a==="LEARN") o.learn.push(v); else if(a==="NEEDS") o.needs.push(v); else { p=cut(v," = "); o.sources.push({t:p[0],u:p[1]}); } return; }
    if(m=/^#+\s*(?:(?:chapter|kapitel)\s*\d+\s*[:.–-]\s*|\d+\.\s*)?(.+)$/i.exec(z)){ var q=cut(m[1]," = "); k={t:q[0],de:q[1],lessons:[]}; o.chapters.push(k); last=""; return; }
    if(k&&(m=/^(?:[-*•]|\d+[.)])\s+(?:(?:lesson|lektion)\s*\d+\s*[:.–-]\s*)?(.+)$/i.exec(z))){ var r=cut(m[1]," = "); k.lessons.push({t:r[0],de:r[1]}); return; }
    if(last==="ABOUT") o.about+=(o.about?" ":"")+z;
  });
  return o;
}
/* put the outline into the course; lessons keep their content: first by title, then by position if the old title is gone. Returns the number of written lessons that would be lost. */
function merge(c,o,test){
  var old=lessons(c), used=[], names={}, lost, out;
  o.chapters.forEach(function(k){ k.lessons.forEach(function(l){ names[norm(l.t)]=1; }); });
  function take(f){ var x=old.filter(function(y){ return used.indexOf(y)<0&&f(y); })[0]; if(x) used.push(x); return x&&x.l; }
  o.chapters.forEach(function(k){ k.lessons.forEach(function(l){ l.src=take(function(y){ return norm(y.l.t)===norm(l.t); }); }); });
  out=o.chapters.map(function(k,i){ var ok=c.chapters.filter(function(z){ return norm(z.t)===norm(k.t); })[0]||(c.chapters[i]&&!o.chapters.some(function(z){ return norm(z.t)===norm(c.chapters[i].t); })?c.chapters[i]:null), n={t:k.t,de:k.de,lessons:k.lessons.map(function(l,j){ var s=l.src||take(function(y){ return y.i===i&&y.j===j&&!names[norm(y.l.t)]; }), z=s?JSON.parse(JSON.stringify(s)):{scenes:[],terms:[],quiz:[]}; z.t=l.t; z.de=l.de||z.de||""; return z; })}; if(ok&&ok.task) n.task=ok.task; return n; });
  lost=old.filter(function(y){ return used.indexOf(y)<0&&y.l.scenes&&y.l.scenes.length; }).length;
  if(test) return lost;
  ["title","title_de","teaser","about"].forEach(function(x){ if(o[x]) c[x]=o[x]; }); if(o.learn.length) c.learn=o.learn; if(o.needs.length) c.needs=o.needs; if(o.sources.length) c.sources=o.sources; else delete c.sources; c.chapters=out; ids(c); return lost;
}
function ids(c){ var h={}; lessons(c).forEach(function(x){ if(x.l.id&&!h[x.l.id]) h[x.l.id]=1; else x.l.id=""; }); lessons(c).forEach(function(x){ if(x.l.id) return; var b=F.slug(x.l.t)||"lesson", s=b, n=2; while(h[s]) s=b+"-"+n++; x.l.id=s; h[s]=1; }); }

/* ---------- prompts ---------- */
var SIZE={s:["Small: 2 chapters, about 6 lessons","2 chapters with 3 lessons each"],m:["Medium: 3 chapters, about 12 lessons","3 chapters with 4 lessons each"],l:["Large: 5 chapters, about 20 lessons","5 chapters with 4 lessons each"]};
function about(d){ var f=d.f; return "Topic: "+f.topic+"\nLevel of English: "+d.c.level+(d.c.lf?"\nLernfeld (German IT curriculum): "+d.c.lf:"")+(f.lft?"\nTopic in the Lernfeld: "+f.lft:"")+(f.notes?"\nNotes from the trainer: "+f.notes:""); }
function pOutline(d){ return rules+"\n\nYOUR TASK\nPlan a course. Write only the outline, no lessons yet.\n"+about(d)+"\nSize: "+SIZE[d.f.size][1]+(d.f.research?"\nSearch the web for reliable facts first and name 2 to 5 sources.":"")+"\n\nAnswer with exactly this format and nothing else. English titles come first, then \" = \" and the German title. TEASER, LEARN, NEEDS and ABOUT are in German.\n\nTITLE: English course title = Deutscher Kurstitel\nTEASER: one or two German sentences (60 to 220 characters) that make a student curious\nLEARN: a skill in German, for example: erklären, was ein Switch tut\nLEARN: (4 to 6 of these lines)\nNEEDS: Englisch ab "+d.c.level.slice(0,2)+"\nABOUT: two or three German sentences about the idea and the order of the course\n"+(d.f.research?"SOURCE: Title of the page = https://full-address\n":"")+"\n# First chapter = Erstes Kapitel\n- First lesson = Erste Lektion\n- Second lesson = Zweite Lektion\n"; }
function pChapter(d,i){ var c=d.c, k=c.chapters[i], rest=[]; lessons(c).forEach(function(x){ if(x.i!==i) (x.l.quiz||[]).forEach(function(q){ rest.push(q.o[q.a]); }); });
  return rules+"\n\nTHE COURSE\n"+about(d)+"\n\n"+outline(c)+"\n\nYOUR TASK\nWrite all "+k.lessons.length+" lessons of chapter "+(i+1)+", \""+k.t+"\"."+(d.f.task?" Add a practice task for the end of the chapter: something students can do alone in 10 to 20 minutes, without special software or an account. \"steps\" are in German, \"phrases\" are useful English sentences with their German translation.":"")+(rest.length?"\nThese are right answers in other chapters. Do not use them as wrong answers: "+rest.join(" | "):"")+"\n\nAnswer with valid JSON only, no other text. Use straight double quotes. Inside a text, write a quotation mark as \\\" and a line break as \\n.\n"+JSON.stringify({lessons:[{t:"exact English title from the outline",scenes:[{show:"title: ...",en:"...",de:"..."}],terms:[["english collocation","deutsche Übersetzung"]],quiz:[{q:"...?",o:["...","...","..."],a:0,e:"..."}]}],task:d.f.task?{t:"Titel auf Deutsch",steps:["..."],phrases:[["...","..."]]}:undefined},null,1); }
/* answer of an AI chat -> chapter i (or a whole course) */
function paste(d,i,text){
  var a=text.indexOf("{"), b=text.lastIndexOf("}"), o, k=d.c.chapters[i], n=0; if(a<0||b<a) return "There is no JSON in this text. Copy the whole answer, from the first { to the last }.";
  try{ o=JSON.parse(text.slice(a,b+1)); }catch(e){ try{ o=JSON.parse("["+text.slice(a,b+1)+"]"); }catch(x){ return "The answer is not complete or has a typing error in the JSON ("+e.message+"). Ask the AI: \"Send the complete answer again as valid JSON.\""; } }
  if(Array.isArray(o)) o={lessons:o}; if(o.chapters&&o.chapters[i]) o=o.chapters[i]; if(!Array.isArray(o.lessons)) return "The answer has no \"lessons\".";
  o.lessons.forEach(function(x,j){ if(!x||typeof x!=="object") return; var l=k.lessons.filter(function(y){ return norm(y.t)===norm(x.t); })[0]||k.lessons[j]; if(!l) return; ["scenes","terms","quiz"].forEach(function(f){ if(Array.isArray(x[f])) l[f]=x[f]; });
    l.scenes=l.scenes.filter(Boolean).map(function(s){ return {show:String(s.show||""),en:String(s.en||""),de:String(s.de||"")}; }); l.terms=l.terms.filter(Array.isArray).map(function(t){ return [String(t[0]||""),String(t[1]||"")]; }); l.quiz=l.quiz.filter(Boolean).map(function(q){ return {q:String(q.q||""),o:(Array.isArray(q.o)?q.o:[]).map(String),a:+q.a||0,e:String(q.e||"")}; }); n++; });
  if(o.task&&typeof o.task==="object"&&d.f.task) k.task={t:String(o.task.t||""),steps:(o.task.steps||[]).map(String),phrases:(o.task.phrases||[]).filter(Array.isArray).map(function(p){ return [String(p[0]||""),String(p[1]||"")]; })};
  keep(); return n?"":"No lesson of this chapter was found in the answer.";
}

/* ---------- text fields of a lesson ---------- */
function tPairs(a){ return (a||[]).map(function(p){ return p[0]+" = "+p[1]; }).join("\n"); }
function pPairs(t){ return t.split("\n").map(function(z){ return z.trim(); }).filter(Boolean).map(function(z){ return cut(z," = "); }); }
function tQuiz(a){ return (a||[]).map(function(q){ return "? "+q.q+"\n"+q.o.map(function(o,i){ return (i===q.a?"+ ":"- ")+o; }).join("\n")+"\n! "+q.e; }).join("\n\n"); }
function pQuiz(t){ var a=[], q=null; t.split("\n").forEach(function(z){ z=z.trim(); var c=z.charAt(0), v=z.slice(1).trim(); if(c==="?"){ q={q:v,o:[],a:-1,e:""}; a.push(q); } else if(q&&(c==="+"||c==="-")){ if(c==="+") q.a=q.o.length; q.o.push(v); } else if(q&&c==="!") q.e=v; }); return a; }
function tTask(t){ return t?"TASK: "+t.t+"\n"+t.steps.map(function(s){ return "STEP: "+s; }).join("\n")+((t.phrases||[]).length?"\n"+t.phrases.map(function(p){ return "PHRASE: "+p[0]+" = "+p[1]; }).join("\n"):""):""; }
function pTask(v){ var t={t:"",steps:[],phrases:[]}, m; v.split("\n").forEach(function(z){ if(m=/^\s*(TASK|STEP|PHRASE)\s*:\s*(.+)$/i.exec(z)){ var k=m[1].toUpperCase(); if(k==="TASK") t.t=m[2].trim(); else if(k==="STEP") t.steps.push(m[2].trim()); else t.phrases.push(cut(m[2]," = ")); } }); return t.t||t.steps.length?t:null; }

/* ---------- screens ---------- */
function op(v,l,c){ return '<option value="'+esc(v)+'"'+(String(c)===String(v)?" selected":"")+'>'+esc(l)+'</option>'; }
function ck(k,l,h,on){ return '<label class="cs-ck"><input type="checkbox" name="'+k+'"'+(on?" checked":"")+'><span>'+l+(h?' <small>'+h+'</small>':"")+'</span></label>'; }
var CHATS='<span class="cs-chats">Then open <a href="https://claude.ai/new" target="_blank" rel="noopener" data-noakt>Claude</a>, <a href="https://chatgpt.com/" target="_blank" rel="noopener" data-noakt>ChatGPT</a>, <a href="https://gemini.google.com/app" target="_blank" rel="noopener" data-noakt>Gemini</a> or <a href="https://duck.ai/" target="_blank" rel="noopener" data-noakt>Duck.ai</a>, paste the prompt and send it.</span>';
function paint(top){
  if(PV){ PV.stop(); PV=null; } sure=""; var d=cur();
  X.innerHTML='<p class="cs-say" id="csSay" role="status" hidden></p>'+(d?head(d)+[null,s1,s2,s3,s4][step](d):home());
  say(msg[0],msg[1]); busy(); if(d&&step===3&&ed) stages(); if(top) X.scrollIntoView({block:"start"});
}
function home(){
  var k=Object.keys(ST.d).sort(function(a,b){ return ST.d[b].t-ST.d[a].t; });
  return '<section class="cs-card"><h2>Make a course in four steps</h2><ol class="cs-how"><li><b>Idea.</b> Topic, level, size.</li><li><b>Outline.</b> An AI suggests chapters and lessons, or you type them yourself.</li><li><b>Lessons.</b> The AI writes each chapter. You can change every picture, sentence and question.</li><li><b>Preview and publish.</b> Play the course exactly as students will see it, then put it online.</li></ol><div class="cs-row"><button type="button" class="btn key" data-a="new">New course</button><button type="button" class="btn" data-a="load">Open a course file</button><input type="file" id="csFile" accept=".json,application/json" hidden></div></section>'+
    (k.length?'<section class="cs-card"><h2>Drafts on this device</h2><ul class="cs-list">'+k.map(function(i){ var d=ST.d[i], a=lessons(d.c), r=a.filter(function(x){ return ready(x.l); }).length; return '<li><div><b>'+esc(name(d))+'</b><small>'+(a.length?r+" of "+a.length+" lessons ready":"No outline yet")+(d.base?" · changes to a live course":"")+'</small></div><div class="cs-row"><button type="button" class="btn" data-a="open" data-i="'+i+'">Continue</button><button type="button" class="btn" data-a="drop" data-i="'+i+'">Delete draft</button></div></li>'; }).join("")+'</ul></section>':"")+
    '<section class="cs-card"><h2>Courses on the website</h2>'+(live.length?'<ul class="cs-list">'+live.map(function(c){ return '<li><div><b>'+esc(c.title)+'</b><small>'+(c.status==="published"?"Online":"Offline")+' · '+c.n+' lessons · '+esc(c.level)+(c.lf?" · "+esc(c.lf):"")+'</small></div><div class="cs-row"><button type="button" class="btn" data-a="edit" data-s="'+esc(c.slug)+'">Edit</button>'+(c.status==="published"?'<a class="btn" href="clipkurse/'+esc(c.slug)+'/">View</a><button type="button" class="btn" data-job data-a="unpublish" data-s="'+esc(c.slug)+'">Take offline</button>':'<button type="button" class="btn" data-job data-a="delete" data-s="'+esc(c.slug)+'">Delete for good</button>')+'</div></li>'; }).join("")+'</ul>':'<p class="hint">None yet.</p>')+'</section>';
}
function head(d){ var n=["Idea","Outline","Lessons","Preview and publish"]; return '<div class="cs-top"><button type="button" class="btn" data-a="home">‹ All courses</button><b>'+esc(name(d))+'</b></div><nav class="cs-steps" aria-label="Steps">'+n.map(function(t,i){ var off=i>1&&!d.c.chapters.length; return '<button type="button" data-a="step" data-n="'+(i+1)+'"'+(step===i+1?' aria-current="step"':"")+(off?" disabled":"")+'><i>'+(i+1)+'</i>'+t+'</button>'; }).join("")+'</nav>'; }
function s1(d){
  var f=d.f, c=d.c, lf=topics.map(function(t){ return t.lf; }).filter(function(x,i,a){ return a.indexOf(x)===i; });
  return '<form class="cs-card" id="csIdea"><h2>What is the course about?</h2><label>Topic (the only field you must fill in)<input type="text" name="topic" maxlength="200" required value="'+esc(f.topic)+'" placeholder="e.g. How backups work, for complete beginners"></label>'+
    '<div class="cs-grid"><label>Level<select name="level">'+F.LEVELS.map(function(v){ return op(v,v,c.level); }).join("")+'</select></label><label>Size<select name="size">'+Object.keys(SIZE).map(function(k){ return op(k,SIZE[k][0],f.size); }).join("")+'</select></label><label>Lernfeld (optional)<select name="lf"><option value="">No Lernfeld</option>'+lf.map(function(v){ return op(v,v,c.lf); }).join("")+'</select></label><label>Themenpool topic (optional)<select name="lft"><option value="">'+(c.lf?"No single topic":"Choose a Lernfeld first")+'</option>'+topics.filter(function(t){ return t.lf===c.lf; }).map(function(t){ return op(t.t,t.t,f.lft); }).join("")+'</select></label></div>'+
    '<label>Notes for the AI (optional)<textarea name="notes" rows="4" maxlength="4000" placeholder="Key points, examples you like, what to leave out, grammar to practice">'+esc(f.notes)+'</textarea></label>'+
    ck("task","Practice task after every chapter","a small hands-on project",f.task)+ck("research","Web research with sources","for topics that change quickly",f.research)+
    '<div class="cs-row"><button class="btn key">Next: outline</button></div></form>';
}
function s2(d){
  var has=d.c.chapters.length, t=has||d.c.title?outline(d.c):"";
  return '<section class="cs-card"><h2>Get an outline</h2><div class="cs-ways"><div><h3>With any AI chat</h3><p>Works right away, also with free tools.</p><div class="cs-row"><button type="button" class="btn key" data-a="pOut">Copy the prompt</button></div><p class="hint">'+CHATS+' Paste the answer into the field below.</p></div><div><h3>With Claude in the background</h3><p>Claude plans the course and writes all lessons. The finished draft then appears here. This takes a while, depending on the size.</p><div class="cs-row"><button type="button" class="btn" data-job data-a="auto">Write the whole course</button></div><p class="hint">Needs your access key, the same one as for the voice editor.</p></div></div>'+(d.c.lf?'<div class="cs-row"><button type="button" class="btn" data-a="pool">Use the core topics of '+esc(d.c.lf)+' as lessons</button></div>':"")+'</section>'+
    '<section class="cs-card"><h2>Your outline</h2><p class="hint"># starts a chapter, - starts a lesson. English title, then = and the German title. Move, rename, add or delete lines as you like. Lessons that are already written keep their content.</p><textarea id="csOut" class="cs-mono" rows="22" spellcheck="false" placeholder="TITLE: How Backups Work = Wie Backups funktionieren&#10;TEASER: …&#10;LEARN: …&#10;NEEDS: …&#10;ABOUT: …&#10;&#10;# Why Backups Matter = Warum Backups wichtig sind&#10;- One Bad Morning = Ein schlechter Morgen">'+esc(t)+'</textarea><p class="hint" id="csCount"></p><div class="cs-row"><button type="button" class="btn key" data-a="useOut">Save and go to the lessons</button></div></section>';
}
function s3(d){
  return '<p class="hint">For each chapter: copy the prompt, paste the AI answer. Then open a lesson to change anything.</p>'+d.c.chapters.map(function(k,i){ var r=k.lessons.filter(ready).length;
    return '<section class="cs-card"><div class="cs-hd"><h2>'+(i+1)+". "+esc(k.t)+'</h2><span class="cs-st'+(r===k.lessons.length?" ok":"")+'">'+r+" of "+k.lessons.length+' ready</span></div>'+
      '<details class="cs-in"'+(r<k.lessons.length?" open":"")+'><summary>Write this chapter with an AI chat</summary><div class="cs-row"><button type="button" class="btn'+(r<k.lessons.length?" key":"")+'" data-a="pCh" data-i="'+i+'">Copy the prompt for chapter '+(i+1)+'</button></div><p class="hint">'+CHATS+'</p><label>Paste the whole answer here<textarea class="cs-mono" rows="3" data-paste="'+i+'" spellcheck="false"></textarea></label><div class="cs-row"><button type="button" class="btn" data-a="paste" data-i="'+i+'">Put it into the chapter</button></div></details>'+
      '<ul class="cs-list">'+k.lessons.map(function(l,j){ var E=F.checkLesson(l), o=ed&&ed[0]===i&&ed[1]===j; return '<li'+(o?' class="open"':"")+'><div><b>'+esc(l.t)+'</b><small class="'+(E.length?l.scenes.length?"bad":"":"ok")+'">'+(E.length?l.scenes.length?esc(E[0])+(E.length>1?" (and "+(E.length-1)+" more)":""):"Not written yet":l.scenes.length+" scenes, about "+Math.round(F.secs(l))+" seconds, "+l.quiz.length+" questions")+'</small></div><div class="cs-row"><button type="button" class="btn" data-a="les" data-i="'+i+'" data-j="'+j+'">'+(o?"Close":l.scenes.length?"Edit":"Write it myself")+'</button></div>'+(o?lesson(l):"")+'</li>'; }).join("")+'</ul>'+
      '<details class="cs-in"><summary>Practice task'+(k.task?": "+esc(k.task.t):" (none)")+'</summary><textarea class="cs-mono" rows="7" data-task="'+i+'" placeholder="TASK: Titel auf Deutsch&#10;STEP: Erster Schritt&#10;STEP: Zweiter Schritt&#10;PHRASE: Useful sentence = Nützlicher Satz">'+esc(tTask(k.task))+'</textarea><p class="hint">Leave it empty for no task.</p></details></section>'; }).join("")+
    '<div class="cs-row"><button type="button" class="btn key" data-a="step" data-n="4">Next: preview</button><button type="button" class="btn" data-job data-a="fill">Let Claude write the missing lessons in the background</button></div>';
}
function lesson(l){
  return '<div class="cs-ed"><div class="cs-grid"><label>English title<input type="text" data-f="t" value="'+esc(l.t)+'"></label><label>German title<input type="text" data-f="de" value="'+esc(l.de)+'"></label></div><h3>Scenes</h3><ol class="cs-sc">'+l.scenes.map(function(s,n){
    return '<li><div class="cs-pv"><div class="ck-pic" data-pv="'+n+'"></div><p class="cs-er" data-er="'+n+'"></p><div class="cs-row"><button type="button" class="btn" data-a="up" data-n="'+n+'" aria-label="Move scene '+(n+1)+' up"'+(n?"":" disabled")+'>↑</button><button type="button" class="btn" data-a="down" data-n="'+n+'" aria-label="Move scene '+(n+1)+' down"'+(n<l.scenes.length-1?"":" disabled")+'>↓</button><button type="button" class="btn" data-a="delSc" data-n="'+n+'">Delete</button></div></div>'+
      '<div><label>Picture<select data-kind="'+n+'"><option value="">Change the kind of picture …</option>'+Object.keys(F.KINDS).map(function(k){ return op(k,F.KINDS[k][0],""); }).join("")+'</select><textarea class="cs-mono" rows="2" data-sc="'+n+'" data-k="show" spellcheck="false">'+esc(s.show)+'</textarea></label><label>Spoken text (English)<textarea rows="3" data-sc="'+n+'" data-k="en" lang="en">'+esc(s.en)+'</textarea></label><label>German subtitles<textarea rows="3" data-sc="'+n+'" data-k="de" lang="de">'+esc(s.de)+'</textarea></label></div></li>'; }).join("")+'</ol><div class="cs-row"><button type="button" class="btn" data-a="addSc">+ Add a scene</button></div>'+
    '<div class="cs-grid"><label>Words: english = deutsch, one per line<textarea class="cs-mono" rows="9" data-f="terms">'+esc(tPairs(l.terms))+'</textarea></label><label>Questions: ? question, + right answer, - wrong answer, ! explanation<textarea class="cs-mono" rows="14" data-f="quiz">'+esc(tQuiz(l.quiz))+'</textarea></label></div><p class="cs-er" id="csLe"></p></div>';
}
function el(){ var d=cur(); return d&&ed&&d.c.chapters[ed[0]]&&d.c.chapters[ed[0]].lessons[ed[1]]; }
function stages(){ var l=el(); if(!l) return; l.scenes.forEach(function(s,n){ stage(s,n); }); lerr(l); }
function stage(s,n){ var p=$('[data-pv="'+n+'"]'), r=F.parseShow(s.show); if(p) W.GWClip.render(p,s.show); $('[data-er="'+n+'"]').textContent=r.err&&r.k?r.err:""; }
function lerr(l){ var e=F.checkLesson(l), b=$("#csLe"); b.textContent=e.length?"Still to do: "+e.join("; "):""; }
function s4(d){
  var r=F.check(d.c), a=lessons(d.c), ok=!r.err.length;
  return '<section class="cs-card"><h2>'+(ok?"Ready to publish":"Not finished yet")+'</h2>'+(ok?'<p>'+a.length+' lessons, about '+Math.max(1,Math.round(a.reduce(function(n,x){ return n+F.secs(x.l,F.TEMPO); },0)/60))+' minutes of clips.</p>':'<ul class="cs-errs">'+r.err.slice(0,15).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+(r.err.length>15?'<li>and '+(r.err.length-15)+' more</li>':"")+'</ul>')+
    (r.warn.length?'<details class="cs-in"><summary>'+r.warn.length+(r.warn.length===1?" suggestion":" suggestions")+' (you can publish anyway)</summary><ul class="cs-errs">'+r.warn.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</ul></details>':"")+
    '<div class="cs-row"><button type="button" class="btn key" data-job data-a="publish"'+(ok?"":" disabled data-off")+'>'+(d.base?"Publish the changes":"Publish on the website")+'</button><button type="button" class="btn" data-a="save">Save as a file</button></div><p class="hint">Publishing needs your access key. Without it, save the course as a file and send it to Claude in a chat: "Publish this Clipkurs on the Gateway."</p></section>'+
    (a.some(function(x){ return ready(x.l); })?'<section class="cs-card"><h2>Ask Claude for changes</h2><label>What should change in this course?<textarea id="csRev" rows="3" maxlength="4000" placeholder="e.g. Make chapter 2 easier. Use more examples from a help desk. Add a lesson about passwords."></textarea></label><div class="cs-row"><button type="button" class="btn" data-job data-a="revise">Revise with Claude in the background</button></div></section><section class="cs-card"><h2>Preview</h2><p class="hint">This is what students see. Points and progress are not counted here. Lessons that are not finished stay closed.</p><div id="csPrev" lang="de"></div></section>':"");
}
function preview(){ var b=$("#csPrev"), d=cur(); if(b) PV=W.GWClip.mount({root:b,id:"vorschau",course:JSON.parse(JSON.stringify(d.c)),preview:true}); }
function show(n,top){ step=n; paint(top!==false); if(step===4) preview(); if(step===2) count(); }
function count(){ var o=parse($("#csOut").value), n=o.chapters.reduce(function(a,k){ return a+k.lessons.length; },0), m=[]; if(!o.title) m.push("TITLE"); if(!o.teaser) m.push("TEASER"); if(o.learn.length<3) m.push("3 lines with LEARN"); if(!o.needs.length) m.push("NEEDS"); if(!o.about) m.push("ABOUT"); $("#csCount").textContent=o.chapters.length+(o.chapters.length===1?" chapter, ":" chapters, ")+n+(n===1?" lesson":" lessons")+(m.length&&n?". Still missing for the course page: "+m.join(", ")+".":"."); return [o,n]; }

/* ---------- events ---------- */
X.addEventListener("submit",function(e){ e.preventDefault(); if(e.target.id==="csIdea"){ var d=cur(); if(!d.f.topic.trim()) return; say(""); show(2); } });
X.addEventListener("input",function(e){
  var t=e.target, d=cur(), l=el(); if(!d) return;
  if(t.form&&t.form.id==="csIdea"){ var n=t.name; if(n==="level"||n==="lf") d.c[n]=t.value; else d.f[n]=t.type==="checkbox"?(t.checked?1:0):t.value; if(n==="lf"){ d.f.lft=""; keep(); paint(); return; } if(n==="lft"&&t.value&&!d.f.topic.trim()){ d.f.topic=t.value; t.form.topic.value=t.value; } keep(); return; }
  if(t.id==="csOut"){ count(); return; }
  if(t.dataset.task!=null){ var k=d.c.chapters[+t.dataset.task], v=pTask(t.value); if(v) k.task=v; else delete k.task; keep(); return; }
  if(!l) return;
  if(t.dataset.kind!=null){ if(!t.value) return; var i=+t.dataset.kind; l.scenes[i].show=F.KINDS[t.value][1]; $('[data-sc="'+i+'"][data-k="show"]').value=l.scenes[i].show; t.value=""; stage(l.scenes[i],i); }
  else if(t.dataset.sc!=null){ var j=+t.dataset.sc; l.scenes[j][t.dataset.k]=t.value; if(t.dataset.k==="show") stage(l.scenes[j],j); }
  else if(t.dataset.f==="terms") l.terms=pPairs(t.value); else if(t.dataset.f==="quiz") l.quiz=pQuiz(t.value); else if(t.dataset.f) l[t.dataset.f]=t.value; else return;
  lerr(l); keep();
});
X.addEventListener("change",function(e){ if(e.target.id!=="csFile"||!e.target.files[0]) return; e.target.files[0].text().then(function(t){ var c=J(t,null); if(!c||!Array.isArray(c.chapters)){ say("This file is not a course.",1); return; } take(c,""); }); });
function take(c,base){ var d=fresh({topic:c.title||"",task:c.chapters.some(function(k){ return k&&k.task; })?1:0}), b=d.c; c.chapters=c.chapters.filter(function(k){ return k&&Array.isArray(k.lessons); }); Object.keys(b).forEach(function(k){ if(c[k]==null) c[k]=b[k]; }); lessons(c).forEach(function(x){ ["scenes","terms","quiz"].forEach(function(f){ if(!Array.isArray(x.l[f])) x.l[f]=[]; }); }); ids(c); d.c=c; d.base=base; add(d); say(""); show(4); }
function edit(s){ var k=Object.keys(ST.d).filter(function(i){ return ST.d[i].base===s; })[0]; if(k){ ST.cur=k; say("You already started changes to this course on this device. Here they are."); show(4); return; } fetch("clipkurse/kurse/"+s+".json",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(c){ take(c,s); },function(){ say("The course could not be loaded.",1); }); }
X.addEventListener("click",function(e){
  var b=e.target.closest("[data-a]"), d=cur(), a, l, i, n, t, o; if(!b||b.disabled) return; if(b.closest("#csPrev")) return; a=b.dataset.a;
  if(a==="new"){ add(fresh()); say(""); show(1); }
  else if(a==="home"){ ST.cur=""; ed=null; keep(); LS(KEY,JSON.stringify(ST)); say(""); list(); paint(true); }
  else if(a==="open"){ ST.cur=b.dataset.i; ed=null; d=cur(); say(""); show(!d.c.chapters.length?(d.f.topic?2:1):lessons(d.c).every(function(x){ return ready(x.l); })?4:3); }
  else if(a==="drop"){ if(twice(b,"d"+b.dataset.i)){ delete ST.d[b.dataset.i]; LS(KEY,JSON.stringify(ST)); paint(); } }
  else if(a==="load") $("#csFile").click();
  else if(a==="edit") edit(b.dataset.s);
  else if(a==="step"){ if(step===2&&!useOut(b)) return; show(+b.dataset.n); }
  else if(a==="pOut") copy(pOutline(d),"The prompt is copied. Paste it into your AI chat.");
  else if(a==="pCh") copy(pChapter(d,+b.dataset.i),"The prompt for chapter "+(+b.dataset.i+1)+" is copied. Paste it into your AI chat.");
  else if(a==="pool"){ t=topics.filter(function(x){ return x.lf===d.c.lf&&x.s==="core"; }); o=$("#csOut"); o.value=(o.value.trim()?o.value.replace(/\n*#[\s\S]*$/,""):"TITLE: "+(d.f.topic||d.c.lf)+"\nTEASER: \nLEARN: \nNEEDS: Englisch ab "+d.c.level.slice(0,2)+"\nABOUT: ")+"\n"; for(i=0,n=1;i<t.length;i+=5) o.value+="\n# Part "+(n++)+" = Teil "+(n-1)+"\n"+t.slice(i,i+5).map(function(x){ return "- "+x.t; }).join("\n")+"\n"; count(); o.scrollIntoView({block:"center"}); say("These are the "+t.length+" core topics of "+d.c.lf+". Delete the lines you do not need and give the chapters names."); }
  else if(a==="useOut"){ if(useOut(b)) show(3); }
  else if(a==="paste"){ i=+b.dataset.i; t=$('[data-paste="'+i+'"]').value; if(!t.trim()){ say("Paste the answer of the AI first.",1); return; } o=paste(d,i,t); if(o) say(o,1); else { n=d.c.chapters[i].lessons.filter(ready).length; ed=null; paint(); say("Chapter "+(i+1)+": "+n+" of "+d.c.chapters[i].lessons.length+" lessons are ready."+(n<d.c.chapters[i].lessons.length?" The list shows what is still missing.":"")); } }
  else if(a==="les"){ i=+b.dataset.i; n=+b.dataset.j; o=ed&&ed[0]===i&&ed[1]===n; ed=o?null:[i,n]; l=el(); if(l&&!l.scenes.length){ l.scenes=[{show:"title: "+l.t.slice(0,60),en:"",de:""}]; keep(); } say(""); paint(); b=$('[data-a="les"][data-i="'+i+'"][data-j="'+n+'"]'); b.closest("li").scrollIntoView({block:"start"}); b.focus({preventScroll:true}); }
  else if(a==="addSc"||a==="delSc"||a==="up"||a==="down"){ l=el(); n=+b.dataset.n; if(a==="addSc") l.scenes.push({show:"list: First point | Second point",en:"",de:""}); else if(a==="delSc"){ if(!twice(b,"s"+n)) return; l.scenes.splice(n,1); } else { o=a==="up"?n-1:n+1; t=l.scenes[n]; l.scenes[n]=l.scenes[o]; l.scenes[o]=t; } keep(); i=W.scrollY; paint(); W.scrollTo(0,i); }
  else if(a==="save"){ o=D.createElement("a"); o.href=URL.createObjectURL(new Blob([JSON.stringify(d.c,null,1)+"\n"],{type:"application/json"})); o.download=(F.slug(name(d))||"course")+".json"; D.body.appendChild(o); o.click(); o.remove(); say("The course is saved in your downloads."); }
  else if(a==="auto") withKey(function(){ var z=parse($("#csOut").value); if(z.chapters.length) merge(d.c,z); keep(); job("write",d,""); });
  else if(a==="fill") withKey(function(){ job("write",d,""); });
  else if(a==="revise"){ t=$("#csRev").value.trim(); if(!t){ say("Write what should change first.",1); return; } withKey(function(){ job("revise",d,t); }); }
  else if(a==="publish") withKey(function(){ job("publish",d,""); });
  else if(a==="unpublish"||a==="delete"){ if(twice(b,a+b.dataset.s)){ t=b.dataset.s; withKey(function(){ job(a,null,t); }); } }
});
function useOut(b){ var d=cur(), r=count(), o=r[0], lost; if(!r[1]){ if(d.c.chapters.length||b.dataset.a==="useOut"){ say("The outline needs at least one chapter (#) with one lesson (-).",1); return false; } return true; } lost=merge(d.c,o,true); if(lost&&!twice(b,"lost","Tap again: "+lost+(lost===1?" written lesson":" written lessons")+" will be removed")) return false; merge(d.c,o); ed=null; keep(); say(""); return true; }
function paintKeep(){ paint(); if(cur()&&step===4) preview(); if(cur()&&step===2) count(); }

/* ---------- access key (same vault as editor.js) and GitHub ---------- */
function un64(s){ return Uint8Array.from(atob(s),function(c){ return c.charCodeAt(0); }); }
function unseal(pw){ var v=J(LS(VAULT),{}), S=crypto.subtle; return S.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]).then(function(k){ return S.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:un64(v.s),iterations:600000},k,{name:"AES-GCM",length:256},false,["decrypt"]); }).then(function(k){ return S.decrypt({name:"AES-GCM",iv:un64(v.i)},k,un64(v.c)); }).then(function(b){ return new TextDecoder().decode(b); }); }
function withKey(go){
  if(SS(JOB)) return; if(SS(TOK)){ go(); return; }
  var old=D.getElementById("csKey"); if(old) old.remove(); var g=D.createElement("dialog"); g.id="csKey"; g.className="cs-dlg"; g.lang="en";
  g.innerHTML=LS(VAULT)?'<form><h2>Unlock</h2><p>Enter the password you chose for the voice editor on this device.</p><input type="text" autocomplete="username" value="Gateway voice editor" hidden><label>Password<input type="password" name="p" autocomplete="current-password" required></label><p class="cs-er" role="alert"></p><div class="cs-row"><button class="btn key">Unlock</button><button type="button" class="btn" data-x>Cancel</button></div></form>'
    :'<h2>Connect this device once</h2><p>Publishing and "Claude in the background" need your access key for GitHub. It is the same key as for your voice editor and your Blog-Studio. Your draft is saved and will still be here.</p><ol class="cs-how"><li><a href="clipkurse/studio/?trainer">Open this page with the setup panel</a>. It appears at the bottom right.</li><li>Create the key with the link in the panel, paste it there and choose a password.</li><li>Come back to your draft and tap the button again.</li></ol><div class="cs-row"><button type="button" class="btn" data-x>Close</button></div>';
  D.body.appendChild(g); g.showModal(); g.addEventListener("click",function(e){ if(e.target===g||e.target.closest("[data-x]")) g.close(); }); g.addEventListener("close",function(){ g.remove(); });
  var f=g.querySelector("form"); if(f) f.addEventListener("submit",function(e){ e.preventDefault(); unseal(f.p.value).then(function(k){ SS(TOK,k); g.close(); go(); },function(){ f.p.value=""; g.querySelector(".cs-er").textContent="Wrong password."; }); });
}
function call(u,o){ o=o||{}; o.cache="no-store"; o.headers={Accept:"application/vnd.github+json",Authorization:"Bearer "+SS(TOK)}; return fetch(u,o).then(function(r){ if(r.ok) return r.status===204?null:r.text().then(function(t){ return t?JSON.parse(t):null; }); if(r.status===401) SS(TOK,null); var e=new Error(r.status===401?"GitHub does not accept this key any more. Create a new one in the voice editor (Settings).":r.status===403?"The key is missing a permission. It needs Actions: Read and write, and Contents: Read-only.":r.status===404?"Not found on GitHub.":"GitHub answered with error "+r.status+"."); e.status=r.status; throw e; },function(){ throw new Error("No connection to GitHub."); }); }
/* course as gzip + base64: a request to GitHub may hold 65,535 characters */
function pack(c){ var s=JSON.stringify(c); if(!W.CompressionStream) return Promise.reject(new Error("This browser is too old to send the course. Save it as a file instead.")); return new Response(new Blob([s]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer().then(function(b){ var u=new Uint8Array(b), t="", i; for(i=0;i<u.length;i+=8192) t+=String.fromCharCode.apply(null,u.subarray(i,i+8192)); return btoa(t); }); }
function busy(){ var on=!!SS(JOB); X.classList.toggle("busy",on); $$("[data-job]").forEach(function(b){ b.disabled=on||b.hasAttribute("data-off"); }); }
function job(mode,d,text){
  var s=mode==="unpublish"||mode==="delete"?text:"", j={rid:"k"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8),mode:mode,id:d?ST.cur:"",slug:s,t:Date.now()}, n=2;
  if(mode==="publish"){ s=d.base||F.slug(d.c.title); while(!d.base&&live.some(function(c){ return c.slug===s; })) s=F.slug(d.c.title).slice(0,56)+"-"+n++; j.slug=s; }
  SS(JOB,JSON.stringify(j)); busy(); say("Sending …");
  (d?pack(d.c):Promise.resolve("")).then(function(z){ var q={rid:j.rid,mode:mode}; if(z) q.data=z; if(j.slug) q.slug=j.slug; if(mode==="write"||mode==="revise") q.brief=JSON.stringify({about:about(d),size:SIZE[d.f.size][1],task:!!d.f.task,research:!!d.f.research,request:text}); if(JSON.stringify(q).length>65000) throw new Error("This course is too big to send. Save it as a file instead."); return call(FLOW+"/dispatches",{method:"POST",body:JSON.stringify({ref:"main",inputs:q})}); }).then(function(){ follow(j); },function(e){ SS(JOB,null); busy(); say(e.status===404?"GitHub cannot find the Clipkurs workflow, or the key has no access to it.":e.message,1); });
}
var on="";
function follow(j){
  if(on===j.rid) return; on=j.rid; busy(); say("Waiting for GitHub to start …"); var run=0, miss=0, WHAT={write:"Claude is writing",revise:"Claude is revising"}[j.mode]||"Working";
  function sec(){ var s=Math.round((Date.now()-j.t)/1000); return " ("+Math.floor(s/60)+":"+("0"+s%60).slice(-2)+")"; }
  function round(){ return (run?call(R+"/actions/runs/"+run+"/jobs").then(function(x){ var k=x.jobs[0]; if(!k) return; if(k.status==="completed") return answer(k.conclusion,0); say(WHAT+" …"+sec()+(j.mode==="write"?" You can leave this page open and do something else.":"")); }):call(FLOW+"/runs?event=workflow_dispatch&per_page=15").then(function(x){ var r=x.workflow_runs.filter(function(r){ return (r.display_title||"").indexOf(j.rid)>-1; })[0]; if(r) run=r.id; else if(Date.now()-j.t>180000) return done({status:"failed",text:"GitHub did not start the request. Please send it again."}); }))
    .then(function(x){ miss=0; return x; },function(e){ if(e.status===401||e.status===403||++miss>8) return done({status:"failed",text:e.message}); }).then(function(x){ if(!x) return wait(4000).then(round); }); }
  function answer(end,k){ return call(R+"/contents/"+j.rid+".json?ref=voice-edits").then(function(f){ return J(new TextDecoder().decode(un64(f.content.replace(/\s/g,""))),{}); }).then(done,function(){ return k<4?wait(2000).then(function(){ return answer(end,k+1); }):done({status:"failed",text:end==="skipped"?"GitHub refused the request: only the owner of the Gateway can start it.":"No answer came back. Look at the log: github.com/"+OWNER+"/"+REPO+"/actions"}); }); }
  function done(a){
    SS(JOB,null); on=""; busy(); var d=ST.d[j.id], good=a.status==="done";
    if(good&&a.course&&d){ take2(d,a.course); ST.cur=j.id; keep(); show(4); }
    if(good&&j.mode==="publish"&&d){ delete ST.d[j.id]; ST.cur=""; LS(KEY,JSON.stringify(ST)); paint(true); }
    say(a.status==="question"?"Claude asks: "+a.text:a.text||"Something went wrong.",!good&&a.status!=="question"&&a.status!=="nochange");
    if(good&&a.site) up(j,a.text,0); list(); return true;
  }
  function up(j,t,i){ fetch("clipkurse/stand.json?"+j.rid+i,{cache:"no-store"}).then(function(r){ return r.json(); }).then(function(x){ return x.rid===j.rid; },function(){ return false; }).then(function(y){ if(msg[0]!==t) return; if(y){ say(t+" The website is updated."+(j.mode==="publish"?" Address: "+new URL("clipkurse/"+j.slug+"/",D.baseURI).href:"")); list(); } else if(i<60) wait(5000).then(function(){ up(j,t,i+1); }); }); }
  round();
}
function take2(d,c){ ids(c); c.status="draft"; c.date=d.c.date; d.c=c; }
function list(){ return fetch("clipkurse/alle.json",{cache:"no-cache"}).then(function(r){ return r.json(); }).then(function(a){ live=a; if(!cur()) paintKeep(); },function(){}); }

/* ---------- start ---------- */
Promise.all([fetch("clipkurse/studio/regeln.txt",{cache:"no-cache"}).then(function(r){ return r.text(); }),fetch("gateway/topics.json").then(function(r){ return r.json(); }).catch(function(){ return []; }),list()]).then(function(a){
  rules=a[0].trim(); topics=a[1]; var h=location.hash.slice(1), d; if(h&&h!=="inhalt"){ edit(h); } else if(d=cur()) show(!d.c.chapters.length?(d.f.topic?2:1):3,false); else paint();
  var j=J(SS(JOB),null); if(j&&SS(TOK)) follow(j);
},function(){ X.innerHTML='<p>The Studio could not be loaded. Check your connection and reload the page.</p>'; });
})();
