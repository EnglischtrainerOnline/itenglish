(function(){
"use strict";
/* Mini-Präsentation-Prompt-Generator (Seite "Präsentieren"): erstellt einen kopierfertigen Prompt für ChatGPT, Claude, Copilot, Gemini & Co. */

function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}

var LEVELS={
  a:{bl:"Every bullet is a short phrase or one short sentence of at most 8 words, in simple sentence patterns.",txt:"CEFR A1-A2: very simple, short sentences (5 to 9 words), basic everyday words plus only the essential technical terms, present simple and simple past only. Explain each technical term in very simple words."},
  b:{bl:"Every bullet is a short phrase or one short sentence of at most 12 words.",txt:"CEFR B1-B2: clear, natural sentences (8 to 16 words), common workplace vocabulary and the key technical terms, linking words (because, but, so, however, for example) and some comparison and cause-and-effect language."},
  c:{bl:"Every bullet is a short phrase or one concise sentence of at most 16 words.",txt:"CEFR C1-C2: precise, fluent, professional language, specialized terminology, nuanced arguments, varied sentence structures and idiomatic collocations, as used in expert presentations."}
};

var MIN_N=1,MAX_N=100,DEF_N=8;
var TOPICS=[
  {id:"what",pri:1,ord:1,t:"What is it? A clear definition, short background and why the topic matters today."},
  {id:"history",pri:11,ord:2,t:"History and development: key milestones and how the technology or concept has changed over time."},
  {id:"components",pri:5,ord:3,t:"Main components: the key parts, terms or building blocks and what each one does."},
  {id:"how",pri:2,ord:4,t:"How it works: the process or workflow step by step, in logical order, with a concrete example."},
  {id:"types",pri:6,ord:5,t:"Types and comparison: the main types, versions or alternatives, compared in a small table (3 to 4 rows, 3 columns)."},
  {id:"security",pri:7,ord:6,t:"Security, data protection and rules: relevant risks, protective measures and legal points (for example GDPR/DSGVO), as far as they apply to this topic."},
  {id:"use",pri:3,ord:7,t:"Real-life use: 3 realistic workplace scenarios (for example for a system integration specialist, a software developer and a support technician) and one everyday example."},
  {id:"case",pri:8,ord:8,t:"Worked example or case study: one realistic scenario from start to finish, including a problem and its solution."},
  {id:"practice",pri:10,ord:9,t:"Best practices and common mistakes: what professionals do and what beginners often get wrong."},
  {id:"advlim",pri:4,ord:10,t:"Advantages, limitations and risks: a balanced view, with security, cost or practical problems."},
  {id:"trends",pri:9,ord:11,t:"Current trends and future developments: only well-established developments, no guesses."},
  {id:"myths",pri:12,ord:12,t:"Myths and facts: 4 common misunderstandings about the topic, each one corrected."},
  {id:"vocab",pri:13,ord:13,t:"Key vocabulary in context: 8 to 10 important terms, each with a short definition and an example sentence."}
];
/* Ab 16 Folien: jedes Thema wird ein Kapitel mit mehreren Folien (eine Idee pro Folie). Reihenfolge = Wichtigkeit. Zusammen mindestens MAX_N-2 Einträge. */
var PARTS={
  what:["What is it?",["clear definition in one sentence","why it matters today","the problem it solves","who works with it","where it fits in an IT system","an everyday comparison","related terms that people confuse","quick check: 3 questions for the audience"]],
  history:["History and development",["the starting point","key milestones as a timeline","what came before it","an important turning point","how work has changed because of it","then and now in a small table"]],
  components:["Main components",["overview diagram of all parts","first key component","second key component","third key component","fourth key component","how the parts work together","what happens if one part fails","hardware, software and people involved"]],
  how:["How it works",["overview of the whole process","step 1: the start or input","step 2: the main processing","step 3: the result or output","a concrete example step by step","what happens in the background","settings that influence the process","errors in the process and how to notice them","the process as a labelled diagram"]],
  types:["Types and comparison",["overview of the main types","first type in detail","second type in detail","third type in detail","comparison table","alternatives to this technology","how to choose the right type","an example decision with reasons"]],
  security:["Security, data protection and rules",["the most important risks","protective measures","data protection (GDPR/DSGVO), if relevant","access rights and responsibilities","a typical security incident","how to react to an incident","security checklist"]],
  use:["Real-life use",["scenario: system integration specialist","scenario: software developer","scenario: support technician","an everyday example","use in a small company","use in a large company","explaining it to a customer in simple words","typical tools and products"]],
  "case":["Case study",["the company and its situation","the problem","possible solutions compared","the chosen solution and the reasons","implementation step by step","testing the solution","the result","lessons learned"]],
  practice:["Best practices and common mistakes",["the most important best practices","common beginner mistakes","how to avoid these mistakes","planning and preparation","documentation","maintenance and updates","troubleshooting step by step","checklist for daily work"]],
  advlim:["Advantages, limitations and risks",["main advantages","main limitations","costs and effort","technical risks","effects on users and employees","energy use and sustainability","advantages and limitations in a table","when not to use it"]],
  trends:["Trends and future",["current developments","the role of automation and AI, if relevant","changes for IT jobs","useful skills for the future","open questions and challenges","discussion: what do you expect?"]],
  myths:["Myths and facts",["first myth and the fact","second myth and the fact","third myth and the fact","fourth myth and the fact","why these myths exist","true or false quiz for the audience"]],
  vocab:["Key vocabulary in context",["the most important nouns with definitions","important verbs with example sentences","useful collocations","abbreviations and what they mean","terms that are easy to confuse","phrases for explaining the topic to a customer","a short workplace dialogue with key terms","vocabulary quiz for the audience"]]
};
function longPlan(n){
  var c=n-2,cnt={},by=TOPICS.slice().sort(function(a,b){return a.pri-b.pri;}),moved=true;
  TOPICS.forEach(function(x){cnt[x.id]=0;});
  while(c>0&&moved){moved=false;by.forEach(function(x){if(c>0&&cnt[x.id]<PARTS[x.id][1].length){cnt[x.id]++;c--;moved=true;}});}
  return TOPICS.slice().sort(function(a,b){return a.ord-b.ord;}).map(function(x){return {id:x.id,t:x.t,name:PARTS[x.id][0],parts:PARTS[x.id][1].slice(0,cnt[x.id])};});
}
function art(x){return (x===8||x===11||x===18||(x>=80&&x<90))?"an":"a";}
function clampN(n){n=parseInt(n,10);if(isNaN(n))n=DEF_N;return Math.max(MIN_N,Math.min(MAX_N,n));}
function minutes(n){return [Math.round(n*1.25),Math.round(n*1.9)];}
function words(n){return [Math.round(n*125/50)*50,Math.round(n*175/50)*50];}
function plan(n){
  var c=n-2;
  return TOPICS.slice().sort(function(a,b){return a.pri-b.pri;}).slice(0,c).sort(function(a,b){return a.ord-b.ord;});
}

function buildPrompt(topic,o){
  var lv=LEVELS[o.level]||LEVELS.b;
  var n=clampN(o.n),m=minutes(n),w=words(n),list=plan(n),c=n-2,big=c>TOPICS.length;
  var one=n===1,tiny=n<=2,all=one?"1 slide":n+" slides",range=one?"Slide 1":"Slide 1 to Slide "+n;
  var body=one?"The slide":n===2?"Both slides":n===3?"Slide 2":"Slides 2 to "+(n-1);
  var dur=m[0]+" to "+m[1]+" minute";
  topic=String(topic||"").replace(/\s+/g," ").trim();
  var src=(o.src&&o.src.text&&window.SourceUpload)?window.SourceUpload.promptBlock(o.src):"";
  if(!topic)topic=src?"The main subject of the SOURCE MATERIAL at the end of this prompt.":"[HIER DEIN THEMA EINFÜGEN]";
  else if(src)topic+="\n(Base the presentation on the SOURCE MATERIAL at the end of this prompt.)";
  var notes=o.notes==="y";
  var file=o.format==="pptx"||o.format==="gslides";
  var gs=o.format==="gslides";
  var task;
  var lead="Create "+art(n)+" "+n+"-slide presentation about the topic below that is detailed enough for "+art(m[0])+" "+dur+" talk.";
  var noLink="Important: never invent or guess a link. Only give me links to files that really exist, and check that each link works. If I have to sign in or allow access first, tell me what to do.";
  var pptxSpec="a PowerPoint file (.pptx, 16:9, standard fonts such as Arial, standard shapes, tables and text boxes, so that nothing breaks in Google Slides or PowerPoint for the web), built with your code tool (for example Python with python-pptx)";
  if(gs){
    task=lead+" The student chose Google Slides, so give it to me in two ways and let me choose:\n"+
    "1. DOWNLOAD: the presentation as "+pptxSpec+". Google Slides opens and saves this format. Show me a preview and give me the download link.\n"+
    "2. OPEN IN THE CLOUD: Google Slides at https://docs.google.com/presentation. If you are Gemini or another tool that creates Google Slides natively, create the presentation directly in my Google account and give me a clickable link that starts with https://docs.google.com/presentation/. For every other tool (for example ChatGPT or Copilot): do not use any Google Drive, Google Slides or other connector or app, and do not try to import, convert or upload the file yourself. Instead, write these steps for me: (a) open https://docs.google.com/presentation and sign in with my Google account, (b) click the folder icon (\"Open file picker\") and use the Upload tab to select the .pptx file, (c) the presentation opens in Google Slides in the cloud and is saved in my Google Drive, (d) I can download it again at any time in Google Slides with File > Download.\n"+
    noLink+"\n"+
    "Never write that an import or a connection was unsuccessful. If you cannot create files at all, write the complete slide content as a clearly structured outline ("+range+").";
  }else if(file){
    task=lead+" The student chose PowerPoint, so give it to me in two ways and let me choose:\n"+
    "1. DOWNLOAD: the presentation as "+pptxSpec+". Show me a preview and give me the download link.\n"+
    "2. OPEN IN THE CLOUD: PowerPoint for the web at https://powerpoint.cloud.microsoft. If you have a native Microsoft OneDrive or Microsoft 365 tool, save the presentation in my OneDrive and give me a clickable link that opens it online. For every other tool (for example ChatGPT): do not use any connector or app and do not try to upload the file yourself. Instead, write these steps for me: (a) open https://powerpoint.cloud.microsoft and sign in with my Microsoft account (a free account is enough), (b) choose the option to upload or open a file from my device and select the .pptx file, (c) the presentation opens in PowerPoint for the web in the cloud and is saved in my OneDrive, (d) I can download it again at any time in PowerPoint for the web with File > Download a Copy.\n"+
    noLink+"\n"+
    "Never write that an upload or a connection was unsuccessful. If you cannot create files at all, write the complete slide content as a clearly structured outline ("+range+").";
  }else{
    task="Write the complete content for "+art(n)+" "+n+"-slide presentation about the topic below that is detailed enough for "+art(m[0])+" "+dur+" talk. Do not create a file. Answer as a clearly structured outline ("+range+") that I can copy into PowerPoint, Google Slides, Gamma or Canva. For each slide, also describe in one line the table, diagram or picture that belongs on it, in square brackets, for example [Visual: diagram of the three layers].";
  }
  var struct;
  if(one)struct="1. The topic at a glance: the topic as the title, a clear definition as the key message, how it works in short, one realistic workplace example, one advantage and one limitation. Add my name as a placeholder [Your name] in small text.\n";
  else if(n===2)struct="1. What is it and how does it work? The topic as the title, my name as a placeholder [Your name] in small text, a clear definition and the most important steps or parts.\n2. Use and evaluation: one realistic workplace example, one advantage, one limitation, one key takeaway and one discussion question for the audience.\n";
  else{
  struct="1. Title and agenda: the topic as the title, a one-sentence subtitle, my name as a placeholder [Your name], and "+(n===3?"one sentence that says what the talk is about":"a numbered agenda of the "+(big?TOPICS.length+" sections":c+" content slides")+" that follow")+".\n";
  if(big){
    var no=2;
    longPlan(n).forEach(function(x){
      if(x.parts.length===1){struct+="Section: "+x.name+"\n"+(no++)+". "+x.t+"\n";return;}
      struct+="Section: "+x.name+"\n";
      x.parts.forEach(function(p){struct+=(no++)+". "+p.charAt(0).toUpperCase()+p.slice(1)+"\n";});
    });
  }else list.forEach(function(x,k){struct+=(k+2)+". "+(n===3?"What is it and how does it work? A clear definition, why the topic matters today, how it works in short and one realistic workplace example.":x.t)+"\n";});
  struct+=n+". Summary and discussion: "+(n<5?"2 key takeaways, 1 discussion question":"4 key takeaways, 3 discussion questions")+" for the audience and the names of 2 or 3 reliable places to read more (official documentation or well-known organizations, names only, no links unless you are certain they exist).\n";
  }
  var hasTrends=list.some(function(x){return x.id==="trends";}),hasAdv=list.some(function(x){return x.id==="advlim";});
  return ""+
"TASK\n"+task+"\n\n"+
"TOPIC\n"+topic+"\n\n"+
"AUDIENCE AND LANGUAGE\n"+
"- I am a German-speaking learner of English preparing a talk of "+m[0]+" to "+m[1]+" minutes about an IT topic. The audience is my class and my trainer.\n"+
"- Language level: "+lv.txt+"\n"+
"- All slide text"+(notes?" and speaker notes":"")+" are in English (American spelling).\n"+
"- Keep every technical statement accurate and specific. Do not invent numbers, statistics, quotes, dates or sources. If you are not sure about a fact, leave it out.\n\n"+
"BALANCE BETWEEN INFORMATION AND DESIGN (very important)\n"+
"- The overall content must be extensive enough for a real talk of "+m[0]+" to "+m[1]+" minutes. At the same time, no slide may be overloaded with text.\n"+
"- Aim for a good balance between information, readability and attractive design: a viewer should be able to take in a slide in about 15 to 20 seconds, and it should look clean and professional.\n"+
(notes?"- Put the detailed explanations, examples and numbers into the speaker notes. The slide itself shows only the key points: a short title, one key message, 3 to 5 short bullets and one simple visual element. Keep the text on each slide to about 60 words at most.\n":
"- Because there are no speaker notes, the slides have to carry the information. Even so, use short phrases, at most 5 bullets per slide, one simple visual element, and about 90 words at most on a slide. Choose the most important facts and leave out the rest instead of making the text longer.\n")+
"- Use plenty of white space. Never write paragraphs on a slide. If a slide looks crowded, cut words or the least important point (the number of slides stays the same).\n\n"+
"SLIDE STRUCTURE (exactly "+all+")\n"+struct+"\n"+
(big?
"LONG PRESENTATION\n"+
"- Create one separate slide for every number above. Do not merge, skip or add slides. If a slide idea does not fit my topic, replace it with a closely related idea and keep the number.\n"+
"- Show the section name in small text on every slide. Do not add extra section title slides.\n"+
(file?
"- Work in batches of about 10 slides: write the full content of each batch, add it to the same file and continue until slide "+n+". Do not shorten the later slides. At the end, count the slides: the file must have exactly "+n+".\n"+
"- If you reach a limit before the end, give me the file with the finished slides, tell me the last slide number and wait. When I write \"continue\", add the next slides to the same file.\n":
"- If everything does not fit into one answer, stop after a complete slide, tell me the last slide number and wait. When I write \"continue\", go on with the next slide until slide "+n+". Do not shorten the later slides.\n")+"\n":"")+
"CONTENT RULES\n"+
"- "+body+": a short title, one key message sentence in bold, then "+(notes?"3 to 5":"4 to 5")+" bullet points. "+lv.bl+" Each bullet gives a real fact, a definition, an example or a cause and effect, not a vague phrase.\n"+
"- "+body+(n>3||n===2?" also have":" also has")+" one extra element"+(n>3||n===2?" each":"")+" that is simple and easy to read: a small table (maximum 4 rows), a labelled mini diagram, a short step list or an \"Example\" box with one concrete scenario.\n"+
(hasTrends||!hasAdv?"":"- On the advantages and risks slide, mention one current development in the field.\n")+
(tiny?"":"- Slide 1 and slide "+n+" may be shorter, but still complete.\n")+
"- Use real technical terms and natural collocations that I can reuse when speaking. "+(one?"":"Do not repeat the same information on different slides.")+"\n"+
(notes?
"- Speaker notes for every slide: write full sentences that I can read aloud. "+(tiny?"":body+": 120 to 180 words"+(n>3?" each":"")+". Slides 1 and "+n+": "+(n<8?"100 to 150":"70 to 100")+" words each. ")+"Together the notes must make about "+w[0].toLocaleString("en-US")+" to "+w[1].toLocaleString("en-US")+" words, so that the talk lasts "+m[0]+" to "+m[1]+" minutes. Write them at my language level. "+(one?"Start with a presentation phrase (for example \"Today I would like to talk about ...\") and finish with a short closing sentence.":"Start the notes of each slide with a different presentation phrase (for example \"Let me start with ...\", \"Moving on to ...\", \"Another important point is ...\", \"To sum up ...\"), and add a short transition sentence to the next slide.")+"\n":
"- Because there are no speaker notes, the slides must carry enough information on their own to support a "+m[0]+" to "+m[1]+" minute talk.\n")+
"- At the end, add a \"Key terms\" list with "+(tiny?"5 to 6":"10 to 12")+" important English terms from the talk and their German translations, in the format: english term = deutsche Übersetzung.\n"+
"- Check grammar, spelling, consistency and technical accuracy before you give me the result.\n\n"+
(file?
"DESIGN\n"+
"- 16:9, dark background (dark navy or near-black), white text, one cyan accent colour (#00B2CA) for titles, table headers and bullet markers.\n"+
"- Use a clean, balanced grid with generous margins and white space: title at the top, key message below it, bullets on the left (about 55% of the width), and the table, diagram or example box on the right. Titles at least 32 pt, bullets at least 20 pt, table text at least 16 pt. Never go below these sizes: if the text does not fit, shorten the wording or move detail into the notes.\n"+
"- Make sure that no text is cut off or overlaps. Check the preview of every slide, and fix any problem (crowded text, tiny fonts, overlaps) before you give me the file.\n"+
"- Compatibility with Google Slides and PowerPoint for the web (this is important, so that the file opens without errors): use only the font Arial. Use only simple elements: text boxes, plain rectangles and rounded rectangles, lines, arrows and real tables. Do not use SmartArt, charts or grouped shapes, gradients, shadows, transparency, WordArt or other text effects, animations, slide transitions, embedded fonts, videos, sounds or links to external files. Do not use rotated or vertical text. Set every font size explicitly and do not rely on auto-fit. Use only the default 16:9 slide size and the standard layouts. After saving, re-open the file with your code tool and check that "+(one?"the slide loads":"all "+n+" slides load")+" without errors.\n"+
"- Keep it clean: no stock photos, no clip art, no watermark. Build diagrams and tables from simple shapes and real table objects, and add a small slide number.\n"+
(notes?"- Put the speaker notes into the speaker notes field of each slide.\n":"")+"\n":"")+
"FINAL ANSWER\n"+
(gs?"Give me both options first, with these labels: \"Download\" (the .pptx download link) and \"Open in Google Slides (cloud)\" (the Google Slides link, or the link https://docs.google.com/presentation with the upload steps). Then give me the Key terms list.":file?"Give me both options first, with these labels: \"Download\" (the .pptx download link) and \"Open in PowerPoint (cloud)\" (the online link, or the link https://powerpoint.cloud.microsoft with the upload steps). Then give me the Key terms list.":"Give me the "+(one?"slide":n+" slides")+", then the Key terms list.")+(src?"\n\n"+src:"");
}

function init(){
  var root=document.getElementById("xMiniPraes");
  if(!root||root.dataset.ready)return;
  root.dataset.ready="1";
  var st={level:"b",notes:"y",format:"pptx",n:DEF_N,src:null};

  function seg(id,opts,cur){return '<div class="seg" id="'+id+'" role="group">'+opts.map(function(o){return '<button type="button" data-v="'+o[0]+'" aria-pressed="'+(o[0]===cur)+'">'+esc(o[1])+'</button>';}).join("")+'</div>';}
  var lab='style="margin:0 0 4px"';
  root.innerHTML=
  '<h2 class="sec" style="margin-top:0">Mini-Präsentation mit oder ohne KI vorbereiten</h2>'+
  '<p class="hint" style="margin-top:0">Gib ein IT-Thema ein. Du bekommst einen fertigen Prompt für eine informationsreiche Präsentation. Standard sind 8 Folien (ca. 10 bis 15 Minuten); möglich sind 1 bis 100 Folien. Kopiere ihn und füge ihn in dein KI-Tool ein.</p>'+
  '<h3 class="xh3">1. Thema eingeben</h3>'+
  '<div class="search"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="mpTopic" type="text" maxlength="80" placeholder="z. B. Firewall, Cloud computing, Phishing, Subnetting …" autocomplete="off" aria-label="Thema für die Präsentation"></div>'+
  '<h3 class="xh3">2. Einstellungen wählen</h3>'+
  '<div style="display:flex;flex-wrap:wrap;gap:14px 22px">'+
    '<div><div class="hint" '+lab+'>Sprachniveau</div>'+seg("mpLevel",[["a","A1–A2"],["b","B1–B2"],["c","C1–C2"]],"b")+'</div>'+
    '<div><div class="hint" '+lab+'>Sprechtext (Notizen)</div>'+seg("mpNotes",[["y","Mit Sprechtext"],["n","Ohne"]],"y")+'</div>'+
    '<div><div class="hint" '+lab+'>Anzahl der Folien (1–100)</div><div style="display:flex;align-items:center;gap:8px"><button type="button" class="btn" id="mpMinus" aria-label="Eine Folie weniger" style="min-width:42px">−</button><input id="mpN" type="number" inputmode="numeric" min="'+MIN_N+'" max="'+MAX_N+'" value="'+DEF_N+'" aria-label="Anzahl der Folien" style="width:64px;text-align:center;font:inherit;padding:8px 6px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--text)"><button type="button" class="btn" id="mpPlus" aria-label="Eine Folie mehr" style="min-width:42px">+</button></div><div class="hint" id="mpDur" style="margin:4px 0 0" aria-live="polite"></div></div>'+
    '<div><div class="hint" '+lab+'>Ergebnis</div>'+seg("mpFormat",[["pptx","PowerPoint"],["gslides","Google Slides"],["text","Nur Text"]],"pptx")+'</div>'+
  '</div>'+
  '<p class="hint" id="mpLong" hidden style="margin:12px 0 0"><b>Lange Präsentation:</b> Viele KI-Tools schaffen so viele Folien nicht in einer Antwort. Wenn dein Tool vorher stoppt, schreib „continue“, bis alle Folien fertig sind. Zähle am Ende die Folien.</p>'+
  '<h3 class="xh3">3. Prompt kopieren</h3>'+
  '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">'+
    '<button type="button" class="btn key" id="mpCopy" style="min-height:46px;padding:10px 22px;font-size:16px">Prompt kopieren</button>'+
    '<span class="hint" id="mpStatus" role="status" aria-live="polite" style="margin:0"></span>'+
  '</div>'+
  '<h3 class="xh3">4. In dein KI-Tool einfügen</h3>'+
  '<p class="hint" style="margin-top:0">Öffne ein KI-Tool, füge den Prompt ein (Strg+V) und sende ihn ab. Du bekommst die gewählte Anzahl Folien (mit Sprechtext, wenn du ihn gewählt hast) als Online-Link und als Datei zum Herunterladen, oder als Text.</p>'+
  '<div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 14px">'+
    '<a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT öffnen</a>'+
    '<a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Claude öffnen</a>'+
    '<a class="btn" href="https://copilot.microsoft.com/" target="_blank" rel="noopener">Copilot öffnen</a>'+
    '<a class="btn" href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini öffnen</a>'+
    '<a class="btn" href="https://gamma.app/" target="_blank" rel="noopener">Gamma öffnen</a>'+
    '<a class="btn" href="https://www.napkin.ai/" target="_blank" rel="noopener">Napkin öffnen</a>'+
  '</div>'+
  '<p class="hint"><b>Online öffnen oder herunterladen:</b> Bei „Google Slides“ bekommst du die Präsentation zum Herunterladen und die Möglichkeit, sie in der Cloud auf <a href="https://docs.google.com/presentation" target="_blank" rel="noopener">docs.google.com/presentation</a> zu öffnen. Bei „PowerPoint“ bekommst du die Präsentation zum Herunterladen und die Möglichkeit, sie in der Cloud auf <a href="https://powerpoint.cloud.microsoft" target="_blank" rel="noopener">powerpoint.cloud.microsoft</a> zu öffnen. Die Datei ist in beiden Fällen eine .pptx-Datei, denn Google Slides öffnet und speichert dieses Format.</p>'+
  '<p class="hint"><b>Tipp:</b> ChatGPT (Code-Funktion) und Claude (mit aktivierter Dateierstellung) können PowerPoint-Dateien erstellen. Einen fertigen Online-Link gibt es nur, wenn dein KI-Tool mit deinem Google- oder Microsoft-Konto verbunden ist (zum Beispiel Gemini). Sonst bekommst du von der KI die Schritte, wie du die Datei selbst auf docs.google.com/presentation oder powerpoint.cloud.microsoft hochlädst und dort online öffnest. ChatGPT meldet manchmal „Native Google Slides import unsuccessful“; der Prompt verbietet ihm deshalb den automatischen Import. Meldet dein Tool trotzdem einen Fehler, schreib ihm: „Gib mir nur die PPTX-Datei.“ Ist der Download-Link abgelaufen, schreib: „Bitte erstelle die Datei neu.“ Wenn dein Tool gar keine Datei liefert, wähle oben „Nur Text“. Prüfe, ob die Links wirklich funktionieren, KI-Tools erfinden manchmal Links. Prüfe Fakten und Sprache immer selbst, und übe die Präsentation laut.</p>'+
  '<p class="hint"><b>Gamma und Napkin:</b> Das sind eigene Präsentations- und Grafik-Tools mit Konto. Wähle oben „Nur Text“, kopiere den Prompt und füge ihn dort ein. Gamma baut daraus Folien, Napkin macht aus Text Diagramme und Grafiken. Die Funktionen und Gratis-Limits ändern sich, schau auf der jeweiligen Website nach.</p>'+
  '<details style="margin-top:10px"><summary style="cursor:pointer;color:var(--accent)">Prompt anzeigen</summary>'+
  '<textarea id="mpOut" rows="14" readonly aria-label="Fertiger Prompt" style="width:100%;margin-top:8px;font:13px/1.5 var(--mono,monospace);padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--text)"></textarea></details>';

  var $=function(id){return document.getElementById(id);};
  function refresh(){$("mpOut").value=buildPrompt($("mpTopic").value,st);}
  function bindSeg(id,key){
    var s=$(id);
    s.addEventListener("click",function(e){
      var b=e.target.closest("button");if(!b)return;
      s.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
      st[key]=b.getAttribute("data-v");refresh();
    });
  }
  bindSeg("mpLevel","level");bindSeg("mpNotes","notes");bindSeg("mpFormat","format");
  function setN(v){st.n=clampN(v);$("mpN").value=st.n;var m=minutes(st.n);$("mpDur").textContent=st.n+(st.n===1?" Folie":" Folien")+" · ca. "+m[0]+"–"+m[1]+" Minuten";$("mpMinus").disabled=st.n<=MIN_N;$("mpPlus").disabled=st.n>=MAX_N;$("mpLong").hidden=st.n<=15;refresh();}
  $("mpMinus").addEventListener("click",function(){setN(st.n-1);});
  $("mpPlus").addEventListener("click",function(){setN(st.n+1);});
  $("mpN").addEventListener("change",function(){setN($("mpN").value);});
  $("mpTopic").addEventListener("input",refresh);
  $("mpTopic").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();$("mpCopy").click();}});
  var srcW=document.createElement("div");srcW.innerHTML='<h2 class="sec" style="margin-top:28px">Oder: Eigene Datei als Grundlage</h2><div id="mpSrc"></div>';root.appendChild(srcW);
  if(window.SourceUpload)window.SourceUpload.mount($("mpSrc"),{lang:"de",maxChars:18000,onChange:function(r){st.src=r;refresh();}});
  setN(DEF_N);

  var timer=null;
  function msg(t,err){var s=$("mpStatus");s.textContent=t;s.style.color=err?"#FF7A8A":"var(--ok)";clearTimeout(timer);timer=setTimeout(function(){s.textContent="";},6000);}
  function legacy(){
    var o=$("mpOut"),d=o.closest("details"),was=d.open;d.open=true;
    try{o.focus();o.select();o.setSelectionRange(0,o.value.length);var r=document.execCommand("copy");o.blur();d.open=was;return r;}catch(e){d.open=was;return false;}
  }
  function manual(){var d=$("mpOut").closest("details");d.open=true;$("mpOut").focus();$("mpOut").select();msg("Der Prompt ist unten markiert. Kopiere ihn mit Strg+C (am Handy: lange tippen, „Kopieren“).",true);}
  function ok(){var t=$("mpTopic").value.trim()||(st.src&&st.src.text);if(t&&window.GWAkt)window.GWAkt.add("mp-"+window.GWAkt.day(),10,"Präsentation vorbereitet");msg(t?"Kopiert ✓ Jetzt in dein KI-Tool einfügen.":"Kopiert. Ersetze noch [HIER DEIN THEMA EINFÜGEN] durch dein Thema.");}
  $("mpCopy").addEventListener("click",function(){
    refresh();var p=$("mpOut").value;
    try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(p).then(ok,function(){if(legacy())ok();else manual();});return;}}catch(e){}
    if(legacy())ok();else manual();
  });
}

if(typeof module!=="undefined"&&module.exports){module.exports={buildPrompt:buildPrompt,longPlan:longPlan};}
else{
  var done=false;
  function go(){if(!done&&location.hash.slice(1).split("?")[0]==="praesentieren"){done=true;init();}}
  window.addEventListener("hashchange",go);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
}
})();
