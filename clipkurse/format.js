/* Clipkurse: das Format eines Kurses (2.1.2027). Eine Datei für alle: Kursseite (clip.js), Kurs-Studio (studio/studio.js), Bau der Seiten (tools/clip_pages.py über node) und GitHub (tools/clip/clip_run.py).
   Ein Kurs = clipkurse/kurse/<name>.json:
     topics?[[Bereich, Titel]] = Themen aus dem Gateway, auch gemischt: ["LF4","Firewalls"], ["LF9",""] (ganzes Lernfeld), ["Grammatik","Unit 5: …"]; lf = alle Lernfelder daraus, mit " + " verbunden ("LF4 + LF9")
     title, title_de, status (draft|published), date, updated?, lf, level, teaser, learn[], needs[], about   (Texte der Kursseite auf Deutsch)
     chapters[{t, de, lessons[{id, t, de, scenes[{show, en, de}], terms[[en, de]], quiz[{q, o[], a, e}]}], task?{t, steps[], phrases[[en, de]]}}], sources?[{t, u}]
   show = was auf der Bühne zu sehen ist, als eine Zeile Text (siehe KINDS). *Sterne* heben einen Teil hervor.
   Grenzen: bis zu MAXC Kapitel mit je bis zu MAXK Lektionen, zusammen höchstens MAXL.
   Lange Kurse: Liegen neben der Datei fertige Kapitel (ch-01.json, ch-02.json …, je ein Objekt {t, de, lessons, task?}), setzt der Aufruf von Hand sie zuerst in den Kurs ein und löscht sie.
   Aufruf von Hand:  node clipkurse/format.js clipkurse/kurse/<name>.json …   Regeln für den Inhalt: clipkurse/studio/regeln.txt */
(function(root){
"use strict";
var MAXC=24, MAXK=12, MAXL=120, MAXT=60;
var LEVELS=["A1–A2","A2–B1","B1–B2","C1–C2"];
/* Art: [Name, Beispiel] */
var KINDS={
  title:["Big title","title: What is DNS? | The phone book of the internet"],
  flow:["Steps with arrows","flow: Browser > *DNS server* > Web server"],
  hub:["One thing connected to many","hub: Switch > Laptop, Printer, *Server*"],
  stack:["Layers","stack: Application | *Transport* | Internet | Network access"],
  list:["List","list: Fast | Cheap | *Easy to repair*"],
  vs:["Two things compared","vs: SSD: fast; no moving parts | HDD: slow; cheap"],
  term:["A word and its translation","term: latency = Verzögerung, Latenz"],
  num:["One big number","num: 99.9 % | uptime per year"],
  bars:["Bar chart","bars: SSD = 500 MB/s | HDD = 120 MB/s"],
  talk:["Short dialogue","talk: Mia: The page is down. | Ben: I will check the server."],
  code:["Command and output","code: ping example.com\n---\nReply from 192.0.2.10: time=12ms"],
  src:["Program code (no command prompt)","src: let name = \"Mia\";\nconsole.log(name);\n---\nMia"]
};
function bits(s,sep){ return s.split(sep).map(function(x){ return x.trim(); }).filter(Boolean); }
function item(s){ var on=/\*[^*]+\*/.test(s); return {t:s.replace(/\*([^*]+)\*/g,"$1").trim(),on:on}; }
function parseShow(src){
  var m=/^\s*([a-z]+)\s*:\s*([\s\S]+)$/.exec(String(src==null?"":src)), k, v, a, r;
  if(!m) return {err:"write it as kind: content, for example flow: A > B > C"};
  k=m[1]; v=m[2].trim(); if(!KINDS[k]) return {err:"unknown kind \""+k+"\". Possible: "+Object.keys(KINDS).join(", ")};
  function lim(list,lo,hi,len,what){ if(list.length<lo||list.length>hi) return what+": "+lo+" to "+hi+" are possible, here are "+list.length; var x=list.filter(function(i){ return (i.t||i).length>len; })[0]; return x?"\""+(x.t||x)+"\" is too long (at most "+len+" characters)":""; }
  r={k:k};
  if(k==="code"||k==="src"){ r.k="code"; r.src=k==="src";
    a=v.split(/\n\s*---\s*\n/); r.c=a[0].split("\n"); r.o=a.length>1?a.slice(1).join("\n").split("\n"):[];
    r.err=r.c.length+r.o.length>9?"at most 9 lines fit on the stage":r.c.concat(r.o).some(function(l){ return l.length>56; })?"a line has more than 56 characters":""; return r;
  }
  if(k==="flow"){ r.i=bits(v,">").map(item); r.err=lim(r.i,2,5,30,"steps"); return r; }
  if(k==="hub"){ a=bits(v,">"); if(a.length!==2) return {err:"write hub: Center > A, B, C"}; r.c=item(a[0]); r.i=bits(a[1],",").map(item); r.err=lim([r.c],1,1,26,"center")||lim(r.i,2,5,24,"parts"); return r; }
  a=bits(v,"|");
  if(k==="title"){ r.t=a[0]; r.s=a[1]||""; r.err=a.length>2?"only one | is possible":r.t.length>60||r.s.length>80?"too long (title 60, second line 80 characters)":""; return r; }
  if(k==="num"){ r.t=a[0]; r.s=a[1]||""; r.err=a.length!==2?"write num: 99.9 % | what it is":r.t.length>14||r.s.length>70?"too long (number 14, text 70 characters)":""; return r; }
  if(k==="term"){ a=v.split("="); if(a.length!==2||!a[0].trim()||!a[1].trim()) return {err:"write term: english = deutsch"}; r.t=a[0].trim(); r.s=a[1].trim(); r.err=r.t.length>46||r.s.length>70?"too long":""; return r; }
  if(k==="list"){ r.i=a.map(item); r.err=lim(r.i,2,5,64,"points"); return r; }
  if(k==="stack"){ r.i=a.map(item); r.err=lim(r.i,2,7,40,"layers"); return r; }
  if(k==="vs"){ if(a.length!==2) return {err:"write vs: Left: point; point | Right: point; point"}; r.i=a.map(function(x){ var p=x.indexOf(":"); return p<1?null:{t:item(x.slice(0,p)).t,i:bits(x.slice(p+1),";").map(item)}; }); if(!r.i[0]||!r.i[1]) return {err:"each side needs a title with a colon"}; r.err=lim(r.i,2,2,24,"sides")||lim(r.i[0].i,1,4,46,"points on the left")||lim(r.i[1].i,1,4,46,"points on the right"); return r; }
  if(k==="bars"){ r.i=a.map(function(x){ var p=x.split("="), y=item(p[0]); y.v=(p[1]||"").trim(); y.n=parseFloat(y.v.replace(/,(?=\d{3}\b)/g,"")); return y; }); r.err=r.i.some(function(x){ return !(x.n>=0); })?"write bars: Name = 500 MB/s | Name = 120 MB/s":lim(r.i,2,5,26,"bars"); return r; }
  r.i=a.map(function(x){ var p=x.indexOf(":"); return p<1?null:{w:x.slice(0,p).trim(),t:x.slice(p+1).trim()}; }); if(r.i.some(function(x){ return !x; })) return {err:"write talk: Mia: text | Ben: text"};
  r.err=lim(r.i,2,4,100,"lines"); return r;
}
function words(s){ return (String(s||"").match(/\S+/g)||[]).length; }
/* Dauer in Sekunden beim Sprechtempo 1 (ungefähr 130 Wörter in der Minute, dazu kurze Pausen) */
/* Zeiten im Player, in Sekunden: ein Satz (quiet = ohne Stimme, dann zählt die Lesezeit), die Atempause zwischen zwei Sätzen, der ganze Clip.
   secs(l) ohne Tempo = reine Länge des Textes, für die Prüfung unten; secs(l,TEMPO) = so lange läuft der Clip mit den Standardwerten */
var TEMPO=.7, GAP=2;
function time(t,rate,quiet){ return Math.max(1.5,words(t)/(quiet?1.7:2.4)/rate); }
function breath(rate){ return .5/rate; }
function secs(l,rate){ return (l.scenes||[]).reduce(function(n,s){ return n+(rate?time(s.en,rate)+Math.max(0,(String(s.en).match(/[.!?](\s|$)/g)||[]).length-1)*breath(rate)+GAP:Math.max(3,words(s.en)/2.2)+.6); },0); }
function slug(s){ return String(s||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/&/g," and ").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60).replace(/-+$/,""); }
function str(x){ return typeof x==="string"&&!!x.trim(); }
function pair(p){ return Array.isArray(p)&&p.length===2&&str(p[0])&&str(p[1]); }
function rk(s){ return norm(s)||String(s); }   /* Antworten nur aus Zeichen, z. B. "===" */
function norm(s){ return String(s).toLowerCase().replace(/[^a-z0-9äöüß]+/g," ").trim(); }

/* eine Lektion -> Liste von Fehlern */
function checkLesson(l){
  var E=[], n;
  if(!l||typeof l!=="object") return ["the lesson is empty"];
  if(!str(l.t)) E.push("the English title is missing"); if(!str(l.de)) E.push("the German title is missing");
  n=Array.isArray(l.scenes)?l.scenes.length:0;
  if(!n) return E.concat("the clip has no scenes yet");
  if(n<3||n>10) E.push("a clip has 3 to 10 scenes, here are "+n);
  l.scenes.forEach(function(s,i){ var p="scene "+(i+1)+": "; if(!s||typeof s!=="object"){ E.push(p+"empty"); return; }
    var r=parseShow(s.show); if(r.err) E.push(p+"picture: "+r.err);
    if(!str(s.en)) E.push(p+"the spoken English text is missing"); else if(words(s.en)>60) E.push(p+"the spoken text has "+words(s.en)+" words, at most 60");
    if(!str(s.de)) E.push(p+"the German translation is missing"); });
  if(!Array.isArray(l.terms)||l.terms.length<2||l.terms.length>12||!l.terms.every(pair)) E.push("words: 2 to 12 lines \"english = deutsch\"");
  if(!Array.isArray(l.quiz)||l.quiz.length<2||l.quiz.length>6) E.push("questions: 2 to 6");
  else l.quiz.forEach(function(q,i){ var ok=q&&str(q.q)&&Array.isArray(q.o)&&q.o.length>=3&&q.o.length<=4&&q.o.every(str)&&q.a===Math.floor(q.a)&&q.a>=0&&q.a<q.o.length&&str(q.e); if(!ok) E.push("question "+(i+1)+": it needs a question, 3 or 4 answers, one right answer and an explanation"); else if(q.o.map(norm).some(function(x,j,a){ return a.indexOf(x)!==j; })&&q.o.some(function(x,j,a){ return a.indexOf(x)!==j; })) E.push("question "+(i+1)+": two answers are the same"); });
  return E;
}
/* ganzer Kurs -> {err: muss behoben werden, warn: besser ansehen} */
function check(c){
  var E=[], W=[], ids={}, right={}, L=0, longest=0, Q=0;
  function bad(x){ E.push(x); }
  if(!c||typeof c!=="object"||Array.isArray(c)) return {err:["the file must hold one course"],warn:[]};
  var ok="title title_de status date updated lf level teaser learn needs about chapters sources topics".split(" ");
  Object.keys(c).forEach(function(k){ if(ok.indexOf(k)<0) bad("unknown field "+k); });
  if(!str(c.title)||c.title.length>90||slug(c.title).length<4) bad("TITLE: the English title is missing or too long (at most 90 characters)");
  if(!str(c.title_de)||c.title_de.length>110) bad("TITLE: the German title is missing or too long");
  if(c.status!=="draft"&&c.status!=="published") bad("status: draft or published");
  if(!/^\d{4}-\d\d-\d\d$/.test(c.date||"")) bad("date: write it as 2027-01-02");
  if(c.updated!=null&&!/^\d{4}-\d\d-\d\d$/.test(c.updated)) bad("updated: write it as 2027-01-02");
  if(LEVELS.indexOf(c.level)<0) bad("level: one of "+LEVELS.join(", "));
  if(c.lf!=null&&typeof c.lf!=="string") bad("lf: a Lernfeld or empty");
  if(c.topics!=null&&(!Array.isArray(c.topics)||c.topics.length>MAXT||!c.topics.every(function(t){ return Array.isArray(t)&&t.length===2&&str(t[0])&&typeof t[1]==="string"; }))) bad("topics: up to "+MAXT+" pairs [area, title]");
  if(!str(c.teaser)||c.teaser.length<30||c.teaser.length>240) bad("TEASER: 30 to 240 characters in German");
  if(!Array.isArray(c.learn)||c.learn.length<3||c.learn.length>7||!c.learn.every(str)) bad("LEARN: 3 to 7 lines");
  if(!Array.isArray(c.needs)||!c.needs.length||c.needs.length>4||!c.needs.every(str)) bad("NEEDS: 1 to 4 lines");
  if(!str(c.about)||c.about.length<40) bad("ABOUT: a short German text about the course");
  if(!Array.isArray(c.chapters)||!c.chapters.length||c.chapters.length>MAXC) bad("chapters: 1 to "+MAXC);
  else c.chapters.forEach(function(k,i){ var p="Chapter "+(i+1); if(!k||!str(k.t)||!str(k.de)) bad(p+": the English or German title is missing");
    if(!k||!Array.isArray(k.lessons)||!k.lessons.length||k.lessons.length>MAXK){ bad(p+": 1 to "+MAXK+" lessons"); return; }
    k.lessons.forEach(function(l,j){ L++; var q=p+", lesson "+(j+1)+(l&&l.t?" ("+l.t+")":""); checkLesson(l).forEach(function(x){ bad(q+": "+x); });
      if(!l) return; if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(l.id||"")) bad(q+": id must be lowercase letters, digits and hyphens"); else if(ids[l.id]) bad(q+": the id "+l.id+" exists twice"); ids[l.id]=1;
      var s=Math.round(secs(l)); if(l.scenes&&l.scenes.length&&(s<35||s>200)) W.push(q+": the clip takes about "+s+" seconds. 60 to 120 are ideal.");
      (l.quiz||[]).forEach(function(z){ if(z&&Array.isArray(z.o)&&str(z.o[z.a])){ Q++; right[rk(z.o[z.a])]=1; var m=z.o[z.a].length; if(z.o.every(function(x,n){ return n===z.a||x.length<m; })) longest++; } }); });
    var t=k.task; if(t!=null&&(typeof t!=="object"||!str(t.t)||!Array.isArray(t.steps)||t.steps.length<2||t.steps.length>8||!t.steps.every(str)||t.phrases!=null&&(!Array.isArray(t.phrases)||t.phrases.length>8||!t.phrases.every(pair)))) bad(p+": the practice task needs a title, 2 to 8 steps and up to 8 phrases"); });
  if(L>MAXL) bad("a course has at most "+MAXL+" lessons");
  /* Kips Regel (2.1.2027): Was irgendwo die richtige Antwort ist, soll nirgends als falsche Option stehen. Feste Listen sind ausgenommen, deshalb nur ein Hinweis. */
  (Array.isArray(c.chapters)?c.chapters:[]).forEach(function(k){ (k&&Array.isArray(k.lessons)?k.lessons:[]).forEach(function(l){ (l&&Array.isArray(l.quiz)?l.quiz:[]).forEach(function(z){ if(z&&Array.isArray(z.o)) z.o.forEach(function(o,n){ if(n!==z.a&&right[rk(o)]) W.push("\""+o+"\" is a wrong answer in \""+z.q+"\", but a right answer elsewhere in this course. Better use another wrong answer there."); }); }); }); });
  if(Q>5&&longest>Q*.5) W.push("In "+longest+" of "+Q+" questions the right answer is the longest one. Students notice that.");
  if(c.sources!=null&&(!Array.isArray(c.sources)||c.sources.length>12||!c.sources.every(function(s){ return s&&str(s.t)&&/^https:\/\/[^\s"'<>]+$/.test(s.u||""); }))) bad("SOURCE: each source is a title and a full https address");
  return {err:E,warn:W};
}
var api={MAXC:MAXC,MAXK:MAXK,MAXL:MAXL,MAXT:MAXT,LEVELS:LEVELS,KINDS:KINDS,parseShow:parseShow,checkLesson:checkLesson,check:check,secs:secs,time:time,breath:breath,TEMPO:TEMPO,GAP:GAP,slug:slug,words:words};
if(typeof module!=="undefined"&&module.exports){ module.exports=api;
  if(require.main===module){ var fs=require("fs"), bad=0, list=process.argv.slice(2), out={};
    if(list[0]==="--json"){ list.slice(1).forEach(function(f){ var c; try{ c=JSON.parse(fs.readFileSync(f,"utf8")); out[f]=check(c); out[f].secs=(c.chapters||[]).map(function(k){ return (k.lessons||[]).map(function(l){ return Math.round(secs(l,TEMPO)); }); }); }catch(x){ out[f]={err:[String(x.message)],warn:[],secs:[]}; } }); process.stdout.write(JSON.stringify(out)); }
    else { list.forEach(function(f){ var P=require("path"), dir=P.dirname(f), ch=fs.existsSync(dir)?fs.readdirSync(dir).filter(function(x){ return /^ch-\d\d\.json$/.test(x); }).sort():[], c; if(!ch.length) return;   /* fertige Kapitel einsetzen */
        try{ c=JSON.parse(fs.readFileSync(f,"utf8")); }catch(x){ return; } if(!Array.isArray(c.chapters)) c.chapters=[];
        ch.forEach(function(x){ var p=P.join(dir,x), n=+x.slice(3,5), k; try{ k=JSON.parse(fs.readFileSync(p,"utf8")); }catch(y){ bad++; console.log(p+": not valid JSON: "+y.message); return; }
          if(!k||!Array.isArray(k.lessons)||n<1||n>c.chapters.length+1){ bad++; console.log(p+": this must be one chapter {t, de, lessons}, and the number must be that of a chapter or the next new one"); return; }
          c.chapters[n-1]=Object.assign({},c.chapters[n-1],k); fs.writeFileSync(f,JSON.stringify(c,null,1)+"\n"); fs.unlinkSync(p); console.log("Chapter "+n+" is now in "+f); }); });
      list.forEach(function(f){ var r; try{ r=check(JSON.parse(fs.readFileSync(f,"utf8"))); }catch(x){ r={err:["not valid JSON: "+x.message],warn:[]}; } r.err.forEach(function(x){ bad++; console.log(f+": "+x); }); r.warn.forEach(function(x){ console.log(f+": (hint) "+x); }); }); console.log(bad?bad+" problem(s). Repair them and check again.":"Everything is fine."); process.exit(bad?1:0); } } }
else root.GWClipFormat=api;
})(typeof window!=="undefined"?window:this);
