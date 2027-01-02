/* Zufallskurs (2.1.2027, Kips Wunsch: „once click to create“): baut mit einem Klick einen fertigen Clipkurs im Browser. Keine KI, kein Schlüssel, kein Server.
   Material: gateway/dialogthemen/index.json und <LF>.json (je Themenpool-Thema geprüfte Begriffe mit Erklärung auf Englisch und Deutsch), gateway/lexsent-*.json (Beispielsätze).
   Ein Thema = eine Lektion: Titel, Übersicht, 4 Begriffe, Zusammenfassung; 3 Fragen, die allein aus dem Clip zu beantworten sind. Ein Lernfeld = ein oder mehrere Kapitel.
   Jeder Begriff kommt im Kurs nur einmal vor, deshalb ist auch keine richtige Antwort anderswo eine falsche.
   GWClipRandom.build({pool:"fi"|"all", lessons:Zahl, lfs:Zahl, level, get:Funktion(Adresse)->Promise}) -> Promise(Kurs, Status draft)     GWClipRandom.pick(…) nur die Themen, für „Claude schreibt“ */
(function(root){
"use strict";
var NTH=[["Our first term is","Unser erster Begriff ist:"],["The next term is","Der nächste Begriff ist:"],["Number three is","Nummer drei ist:"],["And our last term is","Und unser letzter Begriff ist:"]];
var OPEN=[["Imagine your first week in a new IT job. A colleague talks about this topic: {t}. What does she mean?","Stell dir deine erste Woche in einem neuen IT-Job vor. Eine Kollegin spricht über dieses Thema: {t}. Was meint sie?"],
  ["You are in a team meeting, and everybody uses the same four words. The topic is {t}. Let us make these words clear.","Du sitzt in einer Teambesprechung, und alle benutzen dieselben vier Wörter. Das Thema ist {t}. Klären wir diese Wörter."],
  ["A customer calls and has a question about this topic: {t}. Which words do you need for a good answer?","Ein Kunde ruft an und hat eine Frage zu diesem Thema: {t}. Welche Wörter brauchst du für eine gute Antwort?"],
  ["Your team leader sends you an e-mail. The subject is {t}. Four terms in it are important.","Deine Teamleitung schickt dir eine E-Mail. Der Betreff ist {t}. Vier Begriffe darin sind wichtig."],
  ["You read a technical document about this topic: {t}. Four terms come up again and again.","Du liest ein technisches Dokument zu diesem Thema: {t}. Vier Begriffe kommen immer wieder vor."]];
var LAST=[["Let us repeat. Today's words are {w}. Say each word aloud, and explain it in one short sentence.","Wiederholen wir. Die Wörter von heute sind {w}. Sprich jedes Wort laut aus und erkläre es in einem kurzen Satz."],
  ["That is it. Remember these words: {w}. Can you use them in a sentence about your own work?","Das war es. Merk dir diese Wörter: {w}. Kannst du sie in einem Satz über deine eigene Arbeit benutzen?"],
  ["Now you know four new terms: {w}. Use them the next time you talk about this topic.","Jetzt kennst du vier neue Begriffe: {w}. Benutze sie, wenn du das nächste Mal über dieses Thema sprichst."]];
var TASK=[{t:"Erkläre es einer Kollegin",steps:["Wähle drei Begriffe aus diesem Kapitel.","Erkläre jeden Begriff laut auf Englisch, in ein oder zwei einfachen Sätzen und ohne nachzusehen.","Vergleiche deine Sätze mit dem Text zum Mitlesen. Was fehlt noch?","Sprich die drei Erklärungen noch einmal ohne Pause."],phrases:[["Let me explain this term.","Ich erkläre dir diesen Begriff."],["In simple words, it means that …","Einfach gesagt bedeutet es, dass …"],["Does that make sense?","Ist das verständlich?"]]},
  {t:"Schreib eine kurze E-Mail",steps:["Such dir zwei Begriffe aus diesem Kapitel aus, die zusammenpassen.","Schreib eine E-Mail mit vier bis sechs Sätzen an einen Kunden, in der beide Begriffe vorkommen.","Lies die E-Mail laut vor und verbessere, was nicht gut klingt."],phrases:[["I am writing to you about …","ich schreibe Ihnen wegen …"],["This is important because …","Das ist wichtig, weil …"],["Please let me know if you have any questions.","Bitte melden Sie sich, wenn Sie Fragen haben."]]},
  {t:"Zwei Begriffe vergleichen",steps:["Wähle zwei Begriffe, die man leicht verwechselt oder die zusammengehören.","Notiere auf Englisch je zwei Stichwörter dazu.","Erkläre laut in etwa einer Minute, was die beiden verbindet und was sie unterscheidet."],phrases:[["The main difference is that …","Der wichtigste Unterschied ist, dass …"],["Both of them are used for …","Beide werden für … verwendet."],["For example, …","Zum Beispiel …"]]},
  {t:"Ein Beispiel aus dem Arbeitsalltag",steps:["Denk an eine Situation in einer IT-Abteilung, zum Beispiel ein Ticket oder ein Gespräch mit einem Kunden.","Beschreibe sie auf Englisch in fünf Sätzen. Benutze mindestens drei Begriffe aus diesem Kapitel.","Erzähl die Situation laut, ohne abzulesen."],phrases:[["Last week, we had a problem with …","Letzte Woche hatten wir ein Problem mit …"],["First, we checked …","Zuerst haben wir … geprüft."],["In the end, we solved it by …","Am Ende haben wir es gelöst, indem wir …"]]}];
function rnd(n){ return Math.floor(Math.random()*n); }
function mix(a){ a=a.slice(); for(var i=a.length-1,j,x;i>0;i--){ j=rnd(i+1); x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
function and(a,w){ return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" "+w+" "+a[a.length-1]; }
function low(s){ return String(s).toLowerCase(); }
function norm(s){ return low(s).replace(/[^a-z0-9äöüß]+/g," ").trim(); }
/* ein Titel, der auch allein gut klingt: möglichst ein kurzer, sonst gekürzt */
function nice(a){ var x=a.filter(function(l){ return l.t.length<=34&&!/ and .* and |:/.test(l.t); })[0]||a[0]; return x.t.length<=34?x.t:short(x.t); }
function short(t){ var a=t.split(/:|,| \(/)[0].trim(); return a.length>40?a.split(/ (?:and|for|in|with|of|versus) /)[0].trim():a; }
function fi(id){ return /^LF\d/.test(id); }
function order(a){ return a.slice().sort(function(a,b){ return a.id.localeCompare(b.id,"en",{numeric:true}); }); }
/* zufällige Lernfelder und ihre Kernthemen: [{id, name, t:[[n, Titel]]}], zusammen "lessons" Themen */
function pick(I,o){
  var L=mix(I.l.filter(function(l){ return o.pool==="all"||fi(l[0]); })).map(function(l){ return {id:l[0],name:l[1],t:mix(l[3].filter(function(t){ return t[0]==="core"; })).map(function(t){ return [t[1],t[2]]; })}; });
  /* LF10a bis LF12a (Anwendungsentwicklung) und LF10b bis LF12b (Systemintegration) nicht zusammen in einem Kurs */
  var ab=Math.random()<.5?/^LF1[0-2]a$/:/^LF1[0-2]b$/; L=L.filter(function(l){ return !ab.test(l.id); });
  /* als Reserve zuerst die Lernfelder 1 bis 12: Sie haben die meisten Begriffe */
  var a=L.slice(0,o.lfs), r=L.slice(o.lfs); return a.concat(r.filter(function(l){ return fi(l.id); }),r.filter(function(l){ return !fi(l.id); }));
}
function build(o){
  var get=o.get;
  return get("gateway/dialogthemen/index.json").then(function(I){
    var all=pick(I,o), n=Math.min(o.lfs,all.length);
    /* reicht das Material nicht für die gewünschte Länge, kommt ein weiteres Lernfeld dazu */
    function go(){ var L=order(all.slice(0,n)); return load(L).then(function(M){ var c=null; try{ c=make(L,M,o); }catch(e){} var have=c?c.chapters.reduce(function(a,k){ return a+k.lessons.length; },0):0; if(have<o.lessons&&n<all.length&&n<o.lfs+8){ n++; return go(); } if(!c) throw new Error("no material"); return c; }); }
    function load(L){ return Promise.all(L.map(function(l){ var s=/^(LF\d\w*|BM|ZQ)/.exec(l.id); return Promise.all([get("gateway/dialogthemen/"+l.id+".json"),s?get("gateway/lexsent-"+s[1]+".json").catch(function(){ return null; }):null]); })); }
    return go();
  });
}
function make(L,M,o){
  var used={}, defs={}, chapters=[], ids={}, names=[], topics=[], left=o.lessons, nt=0, tasks=mix(TASK), opens=mix(OPEN), lasts=mix(LAST), n=0;
  L.forEach(function(l,li){
    var want=Math.round(left/(L.length-li)), W=M[li][0].w, T=M[li][0].t, S=M[li][1]?M[li][1].s:{}, done=[];
    l.t.some(function(t){
      if(done.length>=want) return true; var x=T["core-"+t[0]]; if(!x) return false;
      var w=[]; mix(x.w).forEach(function(i){ var e=W[i], k=norm(e[0]); if(!k||used[k]||defs[norm(e[2])]||/[=|*<>;]/.test(e[0]+e[1])||e[0].length>40||e[1].length>60||norm(e[2]).indexOf(k)>-1||e[2].split(/\s+/).length>45||w.some(function(y){ var z=norm(y[0]); return norm(y[2])===norm(e[2])||z.indexOf(k)>-1||k.indexOf(z)>-1||low(y[1])===low(e[1]); })) return; if(w.length<4) w.push(e); });
      if(w.length<4) return false;
      w.forEach(function(e){ used[norm(e[0])]=1; defs[norm(e[2])]=1; });
      done.push(lesson(t[1],w,S)); return false;
    });
    if(!done.length) return; left-=done.length; names.push(l); done.forEach(function(d){ topics.push([l.id,d.t]); });
    var p=Math.ceil(done.length/6), i; for(i=0;i<p;i++){ var k=done.slice(Math.round(i*done.length/p),Math.round((i+1)*done.length/p)); chapters.push({t:nice(k)+(k.length>2?" and More":""),de:l.name+(p>1?", Teil "+(i+1):""),lessons:k,task:JSON.parse(JSON.stringify(tasks[nt++%tasks.length]))}); }
  });
  function lesson(title,w,S){
    var ti=title.length>60?short(title):title, a=w.map(function(e){ return e[0]; }), b=opens[n%opens.length], c=lasts[n%lasts.length], g=w.map(function(e){ return e[1]; }), id=root.GWClipFormat.slug(title)||"lesson", r=id, k=2; n++; while(ids[r]) r=id+"-"+k++; ids[r]=1;
    var sc=[{show:"title: "+ti,en:b[0].replace("{t}",title),de:b[1].replace("{t}","„"+title+"“")},{show:"hub: *"+(ti.length<=26?ti:"4 terms")+"* > "+(a.every(function(x){ return x.length<=24&&!/,/.test(x); })?a.join(", "):"word 1, word 2, word 3, word 4"),en:"You will hear four terms: "+and(a,"and")+". Listen first. The German words are in the subtitles.",de:"Du hörst vier Begriffe: "+and(g,"und")+". Hör zuerst zu. Die deutschen Wörter stehen in den Untertiteln."}];
    if(/word 1/.test(sc[1].show)) sc[1].show="list: "+a.join(" | ");
    w.forEach(function(e,i){ var s=S[low(e[0])], ex=s?s.replace("{}",/^\{\}/.test(s)?e[0].charAt(0).toUpperCase()+e[0].slice(1):e[0]):""; if(ex.length>80||/[|*]/.test(ex)) ex=""; sc.push({show:ex&&i%2?"title: "+e[0]+" | "+ex:"term: "+e[0]+" = "+e[1],en:NTH[i][0]+" "+e[0]+". "+e[2],de:NTH[i][1]+" "+e[1]+". "+e[3]}); });
    sc.push({show:"list: "+a.join(" | "),en:c[0].replace("{w}",and(a,"and")),de:c[1].replace("{w}",and(a,"und"))});
    function q(text,right,wrong,why){ var x=mix([right].concat(wrong)); return {q:text,o:x,a:x.indexOf(right),e:why}; }
    return {id:r,t:title,de:and(g.slice(0,3),"und"),scenes:sc,terms:w.map(function(e){ return [e[0],e[1]]; }),quiz:[
      q("Which term fits this explanation? “"+w[0][2]+"”",w[0][0],[w[2][0],w[3][0]],"The explanation describes “"+w[0][0]+"” ("+w[0][1]+")."),
      q("What is the English term for “"+w[1][1]+"”?",w[1][0],[w[2][0],w[3][0]],"“"+w[1][1]+"” is “"+w[1][0]+"” in English."),
      q("Which explanation fits the term “"+w[2][0]+"”?",w[2][2],[w[0][2],w[1][2]],"“"+w[2][0]+"” is “"+w[2][1]+"” in German.")]};
  }
  var all=[]; chapters.forEach(function(k){ all=all.concat(k.lessons); }); if(!all.length) throw new Error("no material");
  var A=nice(all), B=nice(all.slice().reverse()), lf=names.map(function(l){ return l.id; }), list=lf.length>5?lf.length+" Lernfeldern und Modulen":and(lf,"und"), d=new Date();
  return {title:(A===B?"IT Mix: "+A:"From "+A+" to "+B).slice(0,90),title_de:("IT-Mix aus "+list+": "+all.length+" Themen in kurzen Clips").slice(0,110),status:"draft",date:d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2),lf:lf.join(" + "),level:o.level||"A2–B1",
    teaser:all.length+" kurze Clips, bunt gemischt aus "+list+": In jedem Clip lernst du vier Fachbegriffe, einfach auf Englisch erklärt und mit deutschen Untertiteln.",
    learn:[all.length*4+" IT-Begriffe auf Englisch verstehen und übersetzen","Fachbegriffe mit einfachen Worten auf Englisch erklären","zu jedem Thema die wichtigsten Wörter aktiv benutzen","Themen aus verschiedenen Bereichen miteinander verbinden"],
    needs:["Englisch ab "+(o.level||"A2").slice(0,2),"Keine IT-Vorkenntnisse"],about:"Dieser Kurs mischt Themen aus "+and(names.map(function(l){ return l.id+" ("+l.name+")"; }),"und")+". Jede Lektion stellt ein Thema mit vier Begriffen vor. Danach wiederholst du die Wörter und beantwortest drei Fragen. Am Ende jedes Kapitels wartet eine kurze Sprech- oder Schreibaufgabe.",
    topics:topics.slice(0,root.GWClipFormat.MAXT),chapters:chapters};
}
var api={build:build,pick:pick,rnd:rnd,mix:mix};
if(typeof module!=="undefined"&&module.exports){ root.GWClipFormat=require("../format.js"); module.exports=api; } else root.GWClipRandom=api;
})(typeof window!=="undefined"?window:globalThis);
