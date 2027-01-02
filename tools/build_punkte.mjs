/* Punkte auf jeder Seite (31.12.2026, Kips Wunsch): baut den Ordner punkte/ für seitenpunkte.js.
   Aufruf im Hauptordner:   node tools/build_punkte.mjs          (mit --liste zeigt es zu jeder Seite die zugeordneten Themen, mit --check prüft es nur)
   Nötig nach jeder Änderung an den Fragensammlungen (gateway/q-*.json, grammar-ws.json, research-quiz.json, history-quiz.json, spot-quiz.json)
   und wenn eine Seite dazukommt (eine Zeile in SEITEN). tools/check_site.py meldet einen veralteten Stand.

   Was entsteht:
     punkte/seiten.json   {v, n: Fragen im ganzen Gateway, lfs: Lernfelder, p: {Seite: [Stücke]}}
     punkte/t-<LF>.json   {c1: "Kennungen …", e3: …}   je Thema die Kennungen aller Fragen, 7 Zeichen je Frage, ohne Trennzeichen
     punkte/g.json, r.json, h.json, f.json, l.json   dasselbe je Grammatik-Unit, Recherche-Thema, Geschichtsthema, Fehler-Thema, Lernfeld im Wortlisten-Quiz
     punkte/neu.json      {n: Quizze mit Punkten, f: Fragen im ganzen Gateway, d: {Tag: n am Ende des Tages}} für die Zeile „Quizze mit Punkten“ auf der Startseite (2.1.2027, Kips Wunsch).
                          Ein Quiz = ein Thema mit Fragen in den Sammlungen oben, eine Lernziele-Karte mit Fragen (lernziele/fragen/), ein Thema mit Phrasen-Quiz (gateway/phrasen/) oder ein veröffentlichter Blogbeitrag mit Quiz. Der Tag gilt für Wien.
                          Aus d rechnet index.html „+x neu“ (höchstens die letzten sieben Tage). Ein neuer Tag kommt nur dazu, wenn sich n ändert.
     punkte/alle.txt      alle Kennungen des Gateways hintereinander (für Seiten ohne eigenes Thema: Startseite, Themenpool, Quiz …)
   Kennung = GWDone.id(Frage, richtige Antwort) aus geloest.js, genau wie quiz/quiz.js sie bildet. Dieselben Filter wie dort (4 verschiedene Antworten, keine doppelte Frage),
   damit „gelöst / offen“ auf der Seite und im Quiz dieselben Zahlen zeigen.
   Stück = "t:LF1:c3" (ein Thema), "t:LF1:*" (ganzes Lernfeld), "g:12", "r:5", "h:7", "f:3", "g:*" (ganze Sammlung), "*" (ganzes Gateway). */
import fs from "fs";
import vm from "vm";

const LISTE=process.argv.includes("--liste");
const CHECK=process.argv.includes("--check");   /* nichts schreiben, nur prüfen, ob punkte/ zum Stand der Fragen passt (für tools/check_site.py) */
let alt=0;
function w(f,t){ if(!CHECK){ fs.writeFileSync(f,t); return; } if(!fs.existsSync(f)||fs.readFileSync(f,"utf8")!==t) alt++; }
const J=f=>JSON.parse(fs.readFileSync(f,"utf8"));

/* GWDone.id aus geloest.js holen, damit hier nie eine zweite Fassung der Kennung entsteht */
const box={window:{addEventListener(){},dispatchEvent(){}},localStorage:{getItem(){return null;},setItem(){}},CustomEvent:function(){},setTimeout,clearTimeout,Set,Math,JSON,String,Array};
vm.createContext(box); vm.runInContext(fs.readFileSync("geloest.js","utf8"),box);
const id=box.window.GWDone.id;

const NOSHUF=/\b(of the above|of these answers|of the options)\b|^(both|neither) [A-D]\b/i;
/* ---------- Fragensammlungen lesen: BANK[Sammlung][Schlüssel] = {t: Titel, ids: [...]} ---------- */
const BANK={t:{},g:{},r:{},h:{},f:{},v:{},w:{},x:{},o:{},y:{},i:{},l:{}}, LFS=[];
function take(list){ const seen=new Set(), out=[]; for(const [q,o] of list){ if(new Set(o).size!==4) continue; const k=q+"|"+o[0]; if(seen.has(k)) continue; seen.add(k); out.push(id(q,o[0])); } return out; }
for(const f of fs.readdirSync("gateway").filter(f=>/^q-.+\.json$/.test(f)).sort()){
  const d=J("gateway/"+f); LFS.push(d.lf);
  for(const t of d.topics){
    const qs=t.q.filter(q=>q.o&&q.o.length===4&&!q.o.some(o=>NOSHUF.test(o))).map(q=>[q.q,[q.o[q.a]].concat(q.o.filter((_,i)=>i!==q.a))]);
    BANK.t[d.lf+":"+t.s.charAt(0)+t.n]={t:t.t,ids:take(qs)};
  }
}
/* A1 und C1–C2 (tools/build_niveau.py): eigene Themen mit den Schlüsseln LF1:c3a und LF1:c3c */
for(const lf of J("gateway/niveau/index.json").lfs) for(const t of J("gateway/niveau/"+lf+".json").topics)
  BANK.t[lf+":"+t.s.charAt(0)+t.n+t.v]={t:t.t,ids:take(t.q.map(q=>[q.q,[q.o[q.a]].concat(q.o.filter((_,i)=>i!==q.a))]))};
{ const G=J("gateway/grammar-ws.json").u, T=J("blog/gen/index.json").g;
  for(const x of T){ const it=G[x[0]]; if(!it) continue; BANK.g[x[0]]={t:x[1],ids:take(it.map(y=>[typeof y[0]==="number"?"Which sentence is correct?":y[0],y.slice(1,5)]))}; } }
for(const [k,f] of [["r","research"],["h","history"],["f","spot"],["v","gaming"],["w","tutorial"],["x","rfc"],["o","original"],["y","kali"],["i","linux"]]){
  const M=J("gateway/"+f+"-quiz.json");
  M.t.forEach((t,i)=>{ BANK[k][i]={t:t.t+" ["+t.c+"]",ids:take(M.q.filter(q=>q[0]===i).map(q=>k==="f"?["Which sentence is correct?",q.slice(1,5)]:[q[1],q.slice(2,6)]))}; });
}

/* Quiz der Seite Wortlisten (B2–C1, nur Kollokationen), je Lernfeld und Modul; Kennung wie in gateway/wortlisten.js. Zählt nur auf dieser Seite, nicht bei „Fragen im ganzen Gateway“ (das Zufallsquiz kennt diese Fragen nicht). */
{ const M=J("gateway/wortlisten-quiz.json"); for(const k of Object.keys(M.s)) BANK.l[k]={t:k,ids:M.s[k].map(i=>id("wk|"+M.q[i][1].toLowerCase(),""))}; }

/* ---------- Welche Seite bekommt welche Fragen ----------
   Schlüssel = Adresse ab dem Hauptordner; Seiten im Haupt-Gateway: "gateway/#<Seite>" (Name wie in GWPages.route).
   Wert: Liste aus  "*"  |  "g:*"  |  ["t", /Muster im Titel/]  |  "t:LF1:*"  |  "=andere Seite" (dieselben Fragen wie dort).
   Nicht genannte Seiten: Themenseiten und Lernfeld-Seiten (thema/…), Quiz mit Code und Blogbeiträge erkennt seitenpunkte.js selbst; alles andere bekommt "*". */
const SEITEN={
  "":["*"], "gateway/#pool":["*"], "quiz/":["*"], "meilensteine/":["*"], "thema/":["*"], "uebungen/":["*"], "kurse/":["*"], "clipkurse/":["*"], "lernziele/":["*"], "lernziele/fragen/":["*"], "blog/":["*"], "blog/bibliothek/":["*"], "blog/neu/":["*"],
  "automat/":["*"], "gateway/#tests":["*"], "gateway/#arbeitsblatt":["*"], "gateway/#einstufung":["*"], "gateway/#gamezone":["*"], "gateway/#quizzone":["*"], "gateway/#show":["*"], "gateway/#jeopardy":["*"], "tech-arcade/":["*"],
  /* Kursinfos */
  "gateway/#willkommen":[["t",/Introducing Yourself/]],
  "gateway/#aufgaben":[["t",/Teamwork|Collaborating with Shared|Product-Owner Collaboration/]],
  "gateway/#selbstlernen":[["t",/Time Management|Learning Journals|Lifelong Learning|Language Learning/]],
  "gateway/#zusammenfassungen":[["t",/Meeting Minutes|Notes and Summaries|Quick Summaries|Documentation Summaries/]],
  "gateway/#notes":[["t",/IT Workplace Vocabulary|Status Updates, and Solution Notes|Documenting Tasks/]],
  "gateway/#praesentationen":[["t",/Presentation Software|Creating Clear Presentations|Presenting Your Company|Presenting Products/]],
  "gateway/#praesentieren":[["t",/Short Technical Presentation|Technical and Business Presentations|Presenting Project Results|Business Results Presentations/]],
  "gateway/#impressum":[["t",/Copyright|Licen[cs]/]],
  "gateway/#datenschutz":[["t",/GDPR|Data Security Versus Data Privacy|Data Subject Rights|International Privacy/],["r",/Data & Privacy Protection/]],
  "gateway/#durchsagen":[["t",/Managing Calendars|Short Meetings in English|Budget and Schedule Planning/]],
  /* Lernwerkzeuge */
  "gateway/#lerntools":[["r",/Office Suites|Workflow Automation|Open vs Closed Software/],["t",/Learning Management Systems/]],
  "gateway/#lerntipps":[["t",/Career Development and Lifelong Learning|AI in Language Learning/],["r",/IT Certifications in Germany/]],
  "gateway/#mindmap":[["t",/Diagrams|Flowcharts|Visualizing Work/]],
  "gateway/#vocabviz":[["t",/Data Visualization/],["r",/Data Visualization/]],
  "gateway/#techclouds":[["r",/Cloud Computing|Cloud Networking|Edge Computing|Software as a Service/]],
  "gateway/#vorleser":[["t",/Active Listening/],["r",/IT Support - Helpdesk/]],
  "gateway/#lesetrainer":[["t",/Reading Technical Documentation|Reading Short Code|Reading Business Charts/]],
  "gateway/#schreibtrainer":[["t",/Writing a Professional IT Profile|Writing a Cover Letter|Writing Tickets|Clear Git Commit Messages/]],
  "gateway/#gespraeche":[["t",/Phone Support Calls|Professional Conversation|Difficult Conversations|Explaining a Problem and a Solution|Introducing Yourself|Making Appointments|Greeting Visitors/]],
  "gateway/#dialoge":[["t",/Phone Support Calls|Answering the Phone|Professional Conversation|Difficult Conversations|Complaint Conversations/]],
  "gateway/#hoertrainer":[["t",/Business Phone Calls and Voicemail|Telephone and Video Calls|Online Meeting Etiquette/]],
  "gateway/#heute":[["t",/Explaining a Problem and a Solution|Giving Step-by-Step Instructions|Describing Hardware and Software/]],
  "gateway/#praxislabor":[["t",/Troubleshoot/]],
  "gateway/#terminal":[["t",/PowerShell|Shell|Command Line/],["r",/Linux Terminal Tools|Windows PowerShell/]],
  "gateway/#prompt-generator":[["t",/Prompt/]],
  "gateway/#prompts":[["r",/Artificial Intelligence|Machine Learning|Deep Learning/],["t",/Basics of AI and Machine Learning/]],
  "gateway/#tutorials":["w:*",["r",/\[Entwicklung & DevOps\]/]],
  "gateway/#rfc":["x:*"],
  "gateway/#originale":["o:*"],
  "gateway/#kali":["y:*"],
  "gateway/#linux":["i:*"],
  "gateway/#gaming":["v:*",["r",/\[Games & virtuelle Welten\]/],["h",/\[Spiele & Interactive Fiction\]|\[Spieleentwickler\]/],["t",/Game/]],
  "gateway/#virtual-world":[["t",/Virtual Reality|Metaverse|Virtual Worlds/]],
  "gateway/#discord":[["t",/Remote Collaboration Tools|Office, Hybrid, and Remote Work|Secure Messaging/],["r",/Social Networks/]],
  "gateway/#chillzone":[["r",/AI Music|OBS Studio|Tech Influencers|Wearable Tech|Smart Homes/]],
  "gateway/#edutainment":[["r",/Green Screens|History of Computers|History of the Internet|Computer Ethics/]],
  "gateway/#pruefung":[["t",/\bIHK\b/]],
  /* Sprache */
  "gateway/#sprache":[["f",/./]],
  "gateway/#fehler":[["f",/./]],
  "gateway/#grammar":["g:*"],
  "gateway/#recherche":["r:*"],
  "gateway/#computergeschichte":["h:*"],
  "gateway/#email":[["t",/Emails/]],
  "gateway/#phrasen":[["t",/Small Talk|Giving and Receiving Feedback|Asking Employers Smart Questions|Constructive Feedback/]],
  "gateway/#phrasal":[["g",/Phrasal/]],
  "gateway/#linking":[["g",/And, But, Or, So|Although|Connecting Ideas|Conjunctions/]],
  "gateway/#wortlisten":["l:*"],
  "gateway/#lexicon":[["t",/Terminology/]],
  "gateway/#lernpfad":[["g",/^(Am \/ Is \/ Are|Have Got|There Is|This, That|A \/ An|Plural)/]],
  "gateway/#tipptrainer":[["r",/Computer Peripherals|Hardware Essentials/],["t",/Keyboard Access/]],
  "gateway/#tensetrainer":[["g",/^(Present Simple|Present Continuous|Past Simple|Past Continuous)/]],
  "gateway/#zeitentafel":[["g",/^(Present Perfect|Past Perfect|Future|Will |Be Going To)/]],
  "gateway/#satzbau":[["g",/Word Order|^Question|Subject And Object Questions/]],
  /* eigene Teile */
  "live-captioner/":[["t",/Accessib/]],
  "roadmap-generator/":[["t",/Career Paths|Careers and Certifications/],["r",/IT Jobs & Freelancing/]],
  "spickzettel-generator/":[["t",/Software Documentation and Change|Source Code Documentation|Configuration and Operating Documentation/]],
  "tech-news/":[["r",/Tech Innovation|Emerging & Future Tech|Big Tech Companies/],["t",/Cybersecurity Trends/]],
  "tech-term-cards/":[["r",/Computer Hardware|Memory & Storage|Computer Types|RAID Systems/]],
  "tech-term-hoops/":[["r",/Graphics Cards|Computer Building|Overclocking|Raspberry Pi/]],
  "tech-term-maze/":[["r",/Malware & Viruses|Cybersecurity|Encryption|Ethical Hacking/]],
  /* Übungsseiten: dieselben Fragen wie das Werkzeug im Gateway */
  "uebungen/dialogtrainer/":["=gateway/#dialoge"], "uebungen/e-mail-trainer/":["=gateway/#email"], "uebungen/einstufungstest/":["*"], "uebungen/englischtexte/":["=gateway/#lesetrainer"],
  "uebungen/fallpruefung/":["=gateway/#pruefung"], "uebungen/grammatik/":["g:*"], "uebungen/haeufige-fehler/":["=gateway/#fehler"], "uebungen/hoertrainer/":["=gateway/#hoertrainer"],
  "uebungen/it-vokabeln/":["=gateway/#lexicon"], "uebungen/muendliche-pruefung/":["=gateway/#pruefung"], "uebungen/phrasal-verbs/":["=gateway/#phrasal"], "uebungen/praxislabor/":["=gateway/#praxislabor"],
  "uebungen/prompt-generator/":["=gateway/#prompt-generator"], "uebungen/pruefungstrainer/":["=gateway/#pruefung"], "uebungen/redemittel/":["=gateway/#phrasen"], "uebungen/verbindungswoerter/":["=gateway/#linking"],
  "uebungen/zeitentafel/":["=gateway/#zeitentafel"]
};
const MIN=30;   /* so viele Fragen muss jede Seite mindestens haben */

function resolve(key,deep){
  const out=[];
  for(const x of SEITEN[key]){
    if(typeof x==="string"){
      if(x.charAt(0)==="="){ if(deep||!SEITEN[x.slice(1)]) throw new Error(key+": "+x); out.push(...resolve(x.slice(1),true)); }
      else out.push(x);
    } else {
      const hits=Object.keys(BANK[x[0]]).filter(k=>x[1].test(BANK[x[0]][k].t));
      if(!hits.length) throw new Error(key+": kein Thema passt zu "+x[1]);
      hits.forEach(k=>out.push(x[0]+":"+k));
    }
  }
  return [...new Set(out)];
}
function idsOf(s){
  if(s==="*") return null;
  const m=/^([tgrhfvwxoyli]):(.+)$/.exec(s), b=m[1], k=m[2];
  if(k==="*") return Object.values(BANK[b]).flatMap(x=>x.ids);
  if(b==="t"&&/:\*$/.test(k)) return Object.keys(BANK.t).filter(y=>y.indexOf(k.slice(0,-1))===0).flatMap(y=>BANK.t[y].ids);
  if(!BANK[b][k]) throw new Error("unbekannt: "+s); return BANK[b][k].ids;
}

const P={};
for(const key of Object.keys(SEITEN)){
  const sl=resolve(key); P[key]=sl;
  if(sl.indexOf("*")<0){
    const n=new Set(sl.flatMap(idsOf)).size;
    if(n<MIN) throw new Error(key+": nur "+n+" Fragen");
    if(LISTE) console.log(key.padEnd(34)+String(n).padStart(6)+"  "+sl.map(s=>{ const m=/^([tgrhfvwxoyli]):(.+)$/.exec(s); return BANK[m[1]][m[2]]?BANK[m[1]][m[2]].t:s; }).join(" | ").slice(0,230));
  }
}

/* ---------- schreiben ---------- */
if(!CHECK) fs.mkdirSync("punkte",{recursive:true});
const all=new Set();
function dump(name,keys,cut){ const o={}; for(const k of keys){ o[cut(k)]=BANK[name.charAt(0)][k].ids.join(""); BANK[name.charAt(0)][k].ids.forEach(x=>all.add(x)); } w("punkte/"+name+".json",JSON.stringify(o)); }
for(const lf of LFS) dump("t-"+lf,Object.keys(BANK.t).filter(k=>k.indexOf(lf+":")===0),k=>k.slice(lf.length+1));
for(const b of ["g","r","h","f","v","w","x","o","y","i"]) dump(b,Object.keys(BANK[b]),k=>k);
w("punkte/l.json",JSON.stringify(Object.fromEntries(Object.entries(BANK.l).map(([k,x])=>[k,x.ids.join("")]))));
w("punkte/alle.txt",[...all].join(""));
w("punkte/seiten.json",JSON.stringify({v:2,n:all.size,lfs:LFS,p:P}));
{ let n=0;
  for(const b of Object.keys(BANK)) if(b!=="l") for(const x of Object.values(BANK[b])) if(x.ids.length) n++;   /* l: wird unten je Wortliste gezählt */
  for(const f of fs.readdirSync("lernziele/fragen").filter(f=>f.endsWith(".json"))) for(const deck of Object.values(J("lernziele/fragen/"+f))) n+=Object.keys(deck).length;
  for(const f of fs.readdirSync("blog/posts").filter(f=>f.endsWith(".json"))){ const p=J("blog/posts/"+f); if(p.status==="published"&&p.quiz&&p.quiz.length) n++; }
  for(const a of J("gateway/phrasen/index.json").a) n+=a[4].filter(t=>t[2]).length;   /* Phrasen-Quiz je Thema (Seite Redemittel, tools/build_phrasen.py) */
  { const w=J("gateway/wortlisten.json"); n+=Object.keys(w.l).length+Object.keys(w.x).length+Object.keys(w.f).length; }   /* je Wortliste ein Quiz, egal in welchem Umfang (Seite Wortlisten) */
  const F="punkte/neu.json", o=fs.existsSync(F)?J(F):{n:-1,f:-1,d:{}};
  if(o.n!==n||o.f!==all.size){
    if(CHECK) alt++;
    else {
      const d=o.d, day=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Vienna"}).format(new Date());
      if(o.n!==n) d[day]=n;
      for(const k of Object.keys(d).sort().slice(0,-40)) delete d[k];
      fs.writeFileSync(F,JSON.stringify({n,f:all.size,d}));
    }
  }
  if(!CHECK) console.log("Quizze mit Punkten: "+n);
}
if(CHECK){ if(alt){ console.log("punkte/ is out of date ("+alt+" files)"); process.exit(1); } console.log("punkte/ is up to date"); process.exit(0); }
console.log("punkte/: "+Object.keys(P).length+" Seiten, "+all.size+" Fragen im Gateway, "+(LFS.length+8)+" Dateien");
