/* Discord im ganzen IT English Gateway. Eine Datei für alle Teile (liegt im Hauptordner), geladen nach discord-config.js.
   Macht: Eintrag "Discord" im Popcorn-Menü, Knopf "Mit der Gruppe besprechen" unter der Überschrift jeder Seite, Dialog mit fertiger englischer Nachricht an die Gruppe,
   für Discord, MS Teams, Virtlantis und WhatsApp (2.1.2027, Kips Wunsch: überall, dauerhaft, immer für die Gruppe). Reiter "Gruppe" rechts in der Mitte auf jeder Seite (.gg-tab, unter dem Würfel; Plätze: siehe reiter.js).
   Sichtbar nur, wenn in discord-config.js ein Einladungslink steht, oder in der Vorschau (gateway/#discord?vorschau, gilt für dieses Browserfenster).
   Elemente mit der Klasse dc-only erscheinen ebenfalls erst dann. Die Seite #discord selbst: gateway/discordpage.js.
   Neue Gateway-Seite: eine Zeile in CTX (Kanal, Sprachkanal, Nachricht). Fehlt sie, gilt DEF. */
(function(){
"use strict";
if(window.GWDiscord) return;
var D=document,R=D.documentElement,C=window.GWDC||{},ch=C.ch||{};
var me=D.currentScript,base=me?me.src.replace(/discord\.js.*$/,""):"",part=(me&&me.getAttribute("data-part"))||"main";
function okInv(u){ return /^https:\/\/(discord\.gg|discord\.com\/invite)\/[\w-]+$/.test(u||"")?u:""; }
var inv=(Date.now()<Date.parse(C.until||"")&&okInv(C.temp))||okInv(C.invite),gid=/^\d{15,22}$/.test(C.guild||"")?C.guild:"";
var prev=false; try{ if(/^#discord\?vorschau/.test(location.hash)) sessionStorage.setItem("dcPrev","1"); prev=!inv&&sessionStorage.getItem("dcPrev")==="1"; }catch(e){}
var on=!!inv||prev,sn=C.name||"Discord",home=gid&&/^\d{15,22}$/.test(C.home||"")?"https://discord.com/channels/"+gid+"/"+C.home:"",chans=prev||(!!gid&&Object.keys(ch).length>0),wid=!!gid&&!!C.widget;
if(on) R.classList.add("dc-on"); if(wid) R.classList.add("dc-wid");

/* Kanäle: Schlüssel → Name auf dem Server. Muss zu tools/discord/bot.py passen. v = Sprachkanal */
var CH={
 announcements:{n:"announcements"},intro:{n:"introduce-yourself"},help:{n:"ask-for-help"},grammar:{n:"grammar-and-vocab"},writing:{n:"writing-feedback"},lernfeld:{n:"lernfeld-talk"},
 exam:{n:"exam-prep"},news:{n:"research-and-tech-news"},lesson:{n:"lesson-talk"},coffee:{n:"coffee-corner"},career:{n:"career-talk"},ideas:{n:"gateway-ideas"},
 lobby:{n:"game-lobby"},daily:{n:"daily-challenge"},
 table:{n:"Speaking Table",v:1},study:{n:"Quiet Study Room",v:1},stage:{n:"Presentation Room",v:1},groupa:{n:"Group Room A",v:1},groupb:{n:"Group Room B",v:1},game1:{n:"Game Room 1",v:1},game2:{n:"Game Room 2",v:1}
};
/* Nachrichten: {p} = Seitenname, {u} = Adresse der Seite. [...] füllen die Studierenden aus */
var M={
 topic:"Hi everyone! I am working on this topic: [topic]\n\nI understand that [one thing that is clear]. I am not sure about [one question].\nHow would someone explain this to a beginner?\n\n{u}",
 grammar:"Hi everyone! I am practicing {p} and I have a question.\n\nMy sentence: [sentence]\nIs it correct? If not, why?\n\n{u}",
 vocab:"Three new IT words from {p}:\n1. [word] - [short explanation in English]\n2. [word] - [short explanation in English]\n3. [word] - [short explanation in English]\n\nWho can use all three in one sentence?\n{u}",
 writing:"Hi everyone! Could the group please check my text? I would like feedback on [grammar / tone / vocabulary].\n\n[text]\n\nThank you!\n{u}",
 speak:"Hi everyone! I would like to practice speaking for about 15 minutes. Topic: [topic]\nWho would like to join the voice channel at [time]? All levels are welcome.\n\n{u}",
 present:"Hi everyone! I am preparing a short presentation about [topic]. I need two or three listeners at [time].\nPlease give me feedback on one thing that was good and one thing I can improve.\n\n{u}",
 ask:"Hi everyone! I am working on {p} and this question was difficult for me:\n\n[question]\n\nI think the answer is [answer] because [reason]. What do other people think?\n{u}",
 exam:"Hi everyone! I am preparing for the exam and this question was difficult for me:\n\n[question]\n\nI think the answer is [answer] because [reason]. What do other people think?\n{u}",
 game:"I just played {p} and got [score].\nWho can beat that? Post the result here!\n\n{u}",
 party:"Game time! I am starting {p} in the voice channel at [time] and I will share my screen.\nWe speak English while we play. Who is in?\n\n{u}",
 news:"I found this interesting: [title or link]\n\nIt is about [one sentence]. In my opinion, [opinion].\nWhat do other people think?\n{u}",
 goal:"Hi everyone! My learning goal this week is [goal].\nI have already finished [topic], and next I want to work on [next topic].\nWho would like to learn together?\n\n{u}",
 round:"Hi everyone! Let's talk about {p}.\nTime: [time]\nPlace: [Discord or MS Teams]\nWe will speak English for about 15 minutes. All levels are welcome. Who is coming?\n\n{u}",
 meet:"Hi everyone! Let's meet in Virtlantis and talk about {p}.\nTime: [time]\nWe will speak English for about 15 minutes. All levels are welcome. Who is coming?\n\n{u}",
 idea:"I have an idea for the Gateway: [idea]\nIt would help because [reason].\n\nPage: {u}",
 lesson:"Hi everyone! I have a question about today's lesson: [question]\n\nMy example: [example]\n{u}",
 chill:"I am listening to [title] while I study. What is everyone else listening to?\n\n{u}",
 prompt:"I tried a prompt from {p}. Topic: [topic]\nThe most useful thing I learned: [one sentence]\n\n{u}"
};
var DEF=["help","table","idea"];
var CTX={
 start:["intro","table","speak"],pool:["lernfeld","table","topic"],kurse:["lernfeld","table","topic"],lernpfad:["help","table","speak"],lerntipps:["help","study","idea"],lerntools:["ideas","table","idea"],
 course:["lesson","groupa","lesson"],willkommen:["intro","table","lesson"],aufgaben:["lesson","groupa","speak"],selbstlernen:["help","study","speak"],notes:["lesson","table","lesson"],zusammenfassungen:["lesson","table","lesson"],praesentationen:["lesson","stage","lesson"],durchsagen:["lesson","table","lesson"],
 sprache:["grammar","table","grammar"],grammar:["grammar","table","grammar"],fehler:["grammar","table","grammar"],tensetrainer:["grammar","table","grammar"],zeitentafel:["grammar","table","grammar"],linking:["grammar","table","grammar"],satzbau:["lobby","game1","game"],
 phrasal:["grammar","table","vocab"],phrasen:["grammar","table","speak"],lexicon:["grammar","table","vocab"],wortlisten:["grammar","table","vocab"],techclouds:["grammar","table","vocab"],vocabviz:["grammar","table","vocab"],tipptrainer:["lobby","game1","game"],einstufung:["help","table","speak"],
 schreibtrainer:["writing","table","writing"],vorleser:["news","table","news"],lesetrainer:["news","table","news"],dialoge:["lesson","table","speak"],gespraeche:["lesson","table","speak"],email:["writing","table","writing"],praesentieren:["lesson","stage","present"],recherche:["news","stage","present"],news:["news","table","news"],pruefung:["exam","table","exam"],tests:["exam","table","exam"],arbeitsblatt:["help","study","exam"],
 mindmap:["lernfeld","stage","present"],road:["lernfeld","table","topic"],spick:["exam","study","topic"],caption:["lesson","table","speak"],prompts:["lernfeld","table","prompt"],computergeschichte:["news","table","prompt"],gaming:["coffee","game1","prompt"],tutorials:["lernfeld","table","prompt"],
 chillzone:["coffee","study","chill"],edutainment:["coffee","game1","party"],gamezone:["lobby","game1","game"],quizzone:["lobby","game1","party"],show:["lobby","game1","party"],jeopardy:["lobby","game1","party"],arcade:["lobby","game1","game"],hoops:["lobby","game1","game"],maze:["lobby","game1","game"],cards:["lobby","game1","game"],lernziele:["help","study","ask"],"virtual-world":["coffee","table","meet"],reiseziele:["coffee","table","meet"],
 thema:["lernfeld","table","topic"],quiz:["lobby","game1","game"],blog:["news","table","news"],uebungen:["exam","table","ask"],meilensteine:["help","study","goal"],discord:["intro","table","round"],nachricht:["intro","table","round"],unterhaltung:["coffee","game1","party"],
 heute:["help","study","goal"],hoertrainer:["lesson","table","speak"],praxislabor:["help","groupa","topic"],terminal:["help","groupa","topic"],"prompt-generator":["lernfeld","table","prompt"],erstellen:["ideas","study","idea"],lernweg:["help","study","goal"],neues:["news","table","idea"]
};
/* Startpunkt: Mitte der Insel Virtlantis. Gilt auch für gateway/nachricht.js */
var SL="secondlife://Virtlantis/128/128/23";
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
var ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h12v8H8l-4 3v-3H3z"/><path d="M18 9h3v8h-1v3l-4-3h-5v-1"/></svg>';
var MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg>';
function url(k){ return gid&&/^\d{15,22}$/.test(ch[k]||"")?"https://discord.com/channels/"+gid+"/"+ch[k]:""; }
function label(k){ var c=CH[k]; return (c.v?"":"#")+c.n; }
/* Link zu einem Kanal; ohne Kanal-ID der Einladungslink; in der Vorschau nur Text */
function link(k,cls){ if(!chans) return ""; var u=url(k)||inv,c=CH[k],t='<span class="dc-ci" aria-hidden="true">'+(c.v?MIC:"#")+'</span>'+esc(c.n); return u?'<a class="'+(cls||"dc-ch")+'" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer" aria-label="'+(c.v?"Sprachkanal ":"Textkanal ")+esc(c.n)+' auf Discord öffnen">'+t+'</a>':'<span class="'+(cls||"dc-ch")+' dc-no" title="Der Link kommt, sobald der Server verbunden ist">'+t+'</span>'; }
function join(t,cls){ return inv?'<a class="'+(cls||"dc-b go")+'" href="'+esc(inv)+'" target="_blank" rel="noopener noreferrer">'+esc(t||"Server beitreten")+' ↗</a>':'<span class="'+(cls||"dc-b go")+' dc-no" title="Der Einladungslink fehlt noch">'+esc(t||"Server beitreten")+'</span>'; }
/* Treffpunkt-Kanal für Mitglieder; ohne home der Einladungslink */
function meet(cls){ return home?'<a class="'+(cls||"dc-b")+'" href="'+home+'" target="_blank" rel="noopener noreferrer">'+esc(C.homeName?"#"+C.homeName:"Treffpunkt")+' auf '+esc(sn)+' öffnen ↗</a>':join("Server "+sn+" öffnen",cls||"dc-b"); }
function copy(t,b){ function ok(y){ if(!b) return; var o=b.getAttribute("data-o")||b.textContent; b.setAttribute("data-o",o); b.textContent=y?"Kopiert ✓":"Bitte selbst markieren und kopieren"; clearTimeout(b._t); b._t=setTimeout(function(){ b.textContent=o; },2200); }
  function old(){ var a=D.createElement("textarea"),r=false; a.value=t; a.style.cssText="position:fixed;opacity:0"; (dlg&&dlg.open?dlg:D.body).appendChild(a); a.select(); try{ r=D.execCommand("copy"); }catch(e){} a.remove(); ok(r); }
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function(){ ok(true); },old); else old(); }

var css=D.createElement("style"); css.dataset.nt="1"; css.textContent=
'html:not(.dc-on) .dc-only,html:not(.dc-wid) .dc-widg{display:none!important}'+
'.dc-v{--dca:var(--th-a,var(--accent,var(--cyan,#00B2CA)));--dci:var(--accent-ink,#031E24);--dcs:var(--surface,#111923);--dc2:var(--surface2,#17232F);--dcl:var(--line,#243443);--dct:var(--text,#E8F0F5);--dcm:var(--muted,#93A8B8);font-family:Outfit,system-ui,sans-serif}'+
'.dc-chip{display:inline-flex;align-items:center;gap:8px;margin:14px 0 0 8px;padding:6px 14px;min-height:36px;box-sizing:border-box;border:1px solid var(--dca);border-radius:999px;background:var(--dcs);color:var(--dca);font:600 13.5px/1.4 Outfit,system-ui,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer;vertical-align:top}'+
'.dc-chip:hover{background:var(--dca);color:var(--dci)}.dc-chip svg{width:18px;height:18px}'+
'.dc-dlg{width:min(620px,calc(100vw - 24px));max-height:calc(100dvh - 32px);box-sizing:border-box;margin:auto;padding:22px;overflow:auto;border:1px solid var(--dca);border-radius:16px;background:var(--dcs);color:var(--dct);font-size:16px;line-height:1.5;color-scheme:dark}'+
'.dc-dlg::backdrop{background:rgba(3,8,12,.72)}.dc-dlg h2{margin:0 52px 6px 0;font:700 23px/1.2 Outfit,system-ui,sans-serif;color:var(--dct);letter-spacing:0;text-transform:none}.dc-dlg p{margin:0 0 12px;color:var(--dcm)}.dc-dlg p b{color:var(--dct)}'+
'.dc-dlg h3{margin:16px 0 6px;font:600 16px/1.3 Outfit,system-ui,sans-serif;color:var(--dct)}'+
'.dc-x{position:absolute;top:12px;right:12px;width:44px;height:44px;border:1px solid var(--dcl);border-radius:12px;background:var(--dc2);color:var(--dct);font:400 26px/1 Outfit,sans-serif;cursor:pointer}.dc-x:hover{border-color:var(--dca)}'+
'.dc-ta{display:block;width:100%;box-sizing:border-box;min-height:190px;padding:12px 14px;border:1px solid var(--dcl);border-radius:12px;background:var(--dc2);color:var(--dct);font:400 16px/1.5 Outfit,system-ui,sans-serif;resize:vertical}'+
'.dc-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:12px 0 0}'+
'.dc-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;box-sizing:border-box;padding:9px 16px;border:1px solid var(--dcl);border-radius:12px;background:var(--dc2);color:var(--dct);font:600 15px/1.3 Outfit,system-ui,sans-serif;text-decoration:none;cursor:pointer}.dc-b:hover{border-color:var(--dca)}'+
'.dc-b.go{background:var(--dca);border-color:var(--dca);color:var(--dci)}.dc-b.go:hover{filter:brightness(1.12)}'+
'.dc-ch{display:inline-flex;align-items:center;gap:7px;min-height:40px;box-sizing:border-box;padding:6px 13px;border:1px solid var(--dcl);border-radius:10px;background:var(--dc2);color:var(--dct);font:600 15px/1.3 Outfit,system-ui,sans-serif;text-decoration:none}a.dc-ch:hover{border-color:var(--dca);color:var(--dca)}'+
'.dc-ci{color:var(--dca);font-weight:700;display:inline-flex}.dc-ci svg{width:18px;height:18px}.dc-no{opacity:.72;cursor:not-allowed}.dc-dlg .dc-s{margin:16px 0 0;padding-top:12px;border-top:1px solid var(--dcl);font-size:14px}.dc-dlg .dc-s a{color:var(--dca);text-decoration:underline}'+
'.dc-go{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.dc-go .dc-b{text-align:center;padding:8px 10px}.dc-go small{display:block;font-weight:500;font-size:13.5px}.dc-way{margin:0 0 4px}.dc-way [aria-pressed=true]{border-color:var(--dca);color:var(--dca)}'+
'.gg-tab{--m:var(--th-a,#00B2CA);position:fixed;right:0;top:calc(50% + 81px);z-index:45;width:calc(46px + env(safe-area-inset-right));height:46px;margin:0;padding:0 env(safe-area-inset-right) 0 0;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border-radius:14px 0 0 14px;border:2px solid #fff;border-right:0;background:var(--m);color:#0b1118;cursor:pointer;box-shadow:0 0 0 2px #0b1118,-3px 0 12px #000a,-6px 0 22px color-mix(in srgb,var(--m) 45%,transparent);-webkit-tap-highlight-color:transparent}'+
'.gg-tab:hover,.gg-tab:focus-visible{filter:brightness(1.14) saturate(1.1)}.gg-tab:focus-visible{outline:2px solid #fff;outline-offset:2px}.gg-tab svg{display:block;width:27px;height:27px;stroke-width:2.2}'+
'.gg-tab b{position:absolute;right:calc(100% + 10px);top:50%;transform:translateY(-50%);padding:6px 12px;border-radius:999px;background:var(--m);color:#0b1118;font:700 14px/1.2 Outfit,system-ui,sans-serif;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .15s}.gg-tab:hover b,.gg-tab:focus-visible b{opacity:1}'+
'html:has(.an-full) .gg-tab{display:none}'+
'@media print{.gg-tab{display:none!important}}'+
'.dc-v :focus-visible,.dc-chip:focus-visible{outline:2px solid var(--dct);outline-offset:2px}'+
'@media(max-width:560px){.dc-chip{margin-left:0;display:flex;width:max-content}.dc-dlg{padding:18px 16px}}@media print{.dc-chip{display:none!important}}';
(D.head||R).appendChild(css);

var dlg;
/* Die Teile thema, quiz, blog, uebungen und meilensteine laufen alle als data-part="thema": der Ordner sagt, wo wir sind */
function way(){ return location.href.split(/[?#]/)[0].slice(base.length).replace(/index\.html$/,"").split("/").filter(Boolean); }
function deep(){ var w=way(); return part==="thema"&&(w[0]==="thema"&&w.length>1||w[0]==="blog"&&w.length>1&&!/^(bibliothek|neu)$/.test(w[1])); }
function ctxId(){ if(part==="thema") return way()[0]||"thema"; if(part!=="main") return part; var p=[].filter.call(D.querySelectorAll(".page[id^=page-]"),function(x){ return !x.hidden; })[0]; return p?p.id.slice(5):"pool"; }
/* englische Namen für Seiten mit deutschem Titel, damit die Nachricht ganz auf Englisch ist */
var EN={neues:"what's new in the Gateway",thema:"the topic pages",quiz:"a quiz",blog:"the blog",uebungen:"the exercises",meilensteine:"our learning milestones",discord:"IT English",nachricht:"IT English",unterhaltung:"the entertainment page",heute:"today's learning plan",hoertrainer:"the listening trainer",praxislabor:"the practice lab",terminal:"the terminal practice","prompt-generator":"the prompt generator",erstellen:"the generators",lernweg:"our learning path",lernpfad:"our learning path",lerntipps:"learning tips",course:"our course",willkommen:"our course",aufgaben:"our group tasks",notes:"our lesson notes",zusammenfassungen:"our lesson summaries",praesentationen:"our slides",durchsagen:"our lesson",sprache:"the language page",jeopardy:"IT Jeopardy",email:"professional e-mails",praesentieren:"presentations",recherche:"IT research",pruefung:"the exam trainer",dialoge:"the dialogue trainer",gespraeche:"the conversation page",lesetrainer:"the reading trainer",prompts:"AI prompts","virtual-world":"IT English",reiseziele:"places to visit in the virtual world",impressum:"the IT English Gateway",datenschutz:"data protection",start:"the IT English Gateway",pool:"the topic pool",kurse:"the courses",grammar:"English grammar",fehler:"common mistakes",linking:"linking words",lexicon:"the vocabulary trainer",wortlisten:"the word lists",tipptrainer:"the typing trainer",news:"the tech news page",computergeschichte:"the computer history prompts",gaming:"the gaming prompts",tutorials:"the tutorial prompts",gamezone:"a game in the arcade",arcade:"a game in the arcade",quizzone:"the quiz shows",show:"a quiz show",hoops:"the basketball game",cards:"the card game",lernziele:"the learning goals",maze:"the maze game",einstufung:"the placement test",tests:"the test generator",mindmap:"the mind map generator",arbeitsblatt:"the worksheets",tensetrainer:"the tense trainer",zeitentafel:"the tense chart",satzbau:"the sentence building game",phrasen:"the phrase bank",phrasal:"phrasal verbs",vocabviz:"the pronunciation practice",techclouds:"the word clouds",chillzone:"the music corner",edutainment:"the cinema",selbstlernen:"the self-study tasks",lerntools:"the learning tools",schreibtrainer:"the writing trainer",vorleser:"the text reader",caption:"the live captions",road:"the learning roadmaps",spick:"the cheat sheets"};
function name(id){ if(EN[id]) return EN[id]; var h,p=part==="main"?D.getElementById("page-"+id):D; h=p&&p.querySelector("h1"); return h?h.textContent.replace(/\s+/g," ").trim():D.title.split(/[·|]/)[0].trim(); }
function pageUrl(){ return location.origin+location.pathname+location.hash.split("?")[0]; }
/* Platzhalter füllen; auf Themenseiten und in Blogbeiträgen steht der Titel schon in der Nachricht */
function fill(t,id){ var h=deep()&&D.querySelector("h1"), n=h?h.textContent.replace(/\s+/g," ").trim():""; if(n) t=t.replace(id==="blog"?"[title or link]":"[topic]",function(){ return n; });
  return t.replace(/\{p\}/g,function(){ return n||name(id); }).replace(/\{u\}/g,pageUrl()); }
/* Die vier Wege in die Gruppe (alphabetisch). MS Teams und WhatsApp (2.1.2027, Kips Wunsch) bekommen den Text schon im Link, man wählt dort die Gruppe.
   Teams: Teilen-Fenster von Microsoft (learn.microsoft.com, "Share to Teams"), nicht für Gastkonten; deshalb wird immer auch kopiert.
   WhatsApp: am Computer web.whatsapp.com, auf dem Handy wa.me (öffnet die App). Keine Gruppen-Einladungslinks hier eintragen: Die Seite ist öffentlich. */
var PHONE=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||/Mac/.test(navigator.platform||"")&&navigator.maxTouchPoints>1;
function teams(t){ var u=ctxId()==="nachricht"?base:pageUrl(); /* auf der Seite Gruppennachricht: Link zur Startseite */ t=t.replace(/\s+$/,""); if(t.slice(-u.length)===u) t=t.slice(0,-u.length).replace(/\s+$/,""); return "https://teams.microsoft.com/share?href="+encodeURIComponent(u)+"&msgText="+encodeURIComponent(t)+"&preview=false"; }
function whats(t){ return (PHONE?"https://wa.me/?text=":"https://web.whatsapp.com/send?text=")+encodeURIComponent(t); }
function ways(){ var x=' target="_blank" rel="noopener noreferrer"', d=home||inv;
  return (d?'<a class="dc-b go" href="'+esc(d)+'"'+x+'><span>Discord ↗<small>'+esc(home?"#"+(C.homeName||"Treffpunkt"):sn)+'</small></span></a>':'')+'<a class="dc-b go" data-ch="teams" href="https://teams.microsoft.com/"'+x+'><span>MS Teams ↗<small>Chat oder Kanal wählen</small></span></a><a class="dc-b go" href="'+SL+'"><span>Virtlantis<small>Viewer starten</small></span></a><a class="dc-b go" data-ch="whats" href="https://web.whatsapp.com/"'+x+'><span>WhatsApp ↗<small>Gruppe wählen</small></span></a>'; }
/* schreibt den aktuellen Text in die Links von Teams und WhatsApp innerhalb von r */
function aim(r,t){ [].forEach.call(r.querySelectorAll("[data-ch]"),function(a){ a.href=(a.getAttribute("data-ch")==="teams"?teams:whats)(t); }); }
/* o = {title, text, ch, voice, sub} ; ohne Angaben: passend zur aktuellen Seite */
function open(o){
  o=o||{}; var id=ctxId(),c=CTX[id]||DEF,t=o.text||fill(M[c[2]],id),k=o.ch||c[0],v=o.voice||c[1];
  if(!dlg){ dlg=D.createElement("dialog"); dlg.className="dc-v dc-dlg"; dlg.setAttribute("aria-labelledby","dcT"); D.body.appendChild(dlg);
    dlg.addEventListener("click",function(e){ if(e.target===dlg||e.target.closest(".dc-x")) dlg.close(); else if(e.target.closest("[data-dc=copy]")) copy(dlg.querySelector("textarea").value,e.target.closest("[data-dc=copy]"));
      else if(e.target.closest(".dc-go a")) copy(dlg.querySelector("textarea").value,dlg.querySelector("[data-dc=copy]"));
      else if(e.target.closest("[data-way]")&&dlg._p){ var w=e.target.closest("[data-way]"); [].forEach.call(dlg.querySelectorAll("[data-way]"),function(x){ x.setAttribute("aria-pressed",String(x===w)); }); dlg.querySelector("textarea").value=dlg._p[+w.getAttribute("data-way")][1]; aim(dlg,dlg.querySelector("textarea").value); } });
    dlg.addEventListener("input",function(e){ if(e.target.classList.contains("dc-ta")) aim(dlg,e.target.value); });
    dlg.addEventListener("keydown",function(e){ e.stopPropagation(); }); }
  var P=o.text?null:[["Zur Seite schreiben",t],["Sprechrunde",M.round],["Treffen in Virtlantis",M.meet]].map(function(x){ return [x[0],fill(x[1],id)]; });
  dlg.innerHTML='<button type="button" class="dc-x" aria-label="Schließen">×</button><h2 id="dcT">'+esc(o.title||"Mit der Gruppe austauschen")+'</h2><p>'+(o.sub||"Schreib der ganzen Gruppe oder trefft euch zum Sprechen. Die Nachricht passt schon zu dieser Seite.")+'</p>'+
   (P?'<div class="dc-row dc-way" role="group" aria-label="Art der Nachricht">'+P.map(function(x,i){ return '<button type="button" class="dc-b" data-way="'+i+'" aria-pressed="'+(!i)+'">'+x[0]+'</button>'; }).join("")+'</div>':'')+
   '<h3>1. Nachricht anpassen</h3><textarea class="dc-ta" lang="en" spellcheck="false" aria-label="Nachricht an die Gruppe">'+esc(t)+'</textarea>'+
   '<h3>2. In deine Gruppe senden</h3><p style="margin:0 0 10px">Jeder Knopf kopiert die Nachricht. In MS Teams und WhatsApp steht sie meist schon da, du wählst nur noch die Gruppe. Sonst fügst du sie im Gruppenchat ein (Strg+V).</p><div class="dc-go">'+
     ways()+'</div><div class="dc-row">'+(chans?link(k)+link(v):"")+'<button type="button" class="dc-b" data-dc="copy">Nur kopieren</button></div>'+
   '<p class="dc-s">'+(prev?"<b>Vorschau:</b> Die Kanal-Links funktionieren, sobald der Server verbunden ist. ":"")+'Bitte immer an die ganze Gruppe schreiben, nicht an einzelne Personen. In WhatsApp sieht die Gruppe deine Telefonnummer. Für das Treffen in Virtlantis brauchst du einen Computer, ein Konto für die virtuelle Welt und einen Viewer.<br>Noch nicht dabei? '+(inv&&(chans||home)?'<a href="'+esc(inv)+'" target="_blank" rel="noopener noreferrer">Discord beitreten ↗</a> · ':"")+'<a href="'+base+'gateway/#virtual-world" target="_top">Orte in Virtlantis</a> · <a href="'+base+'gateway/#nachricht" target="_top">Mehr Vorlagen</a></p>';
  aim(dlg,t);
  dlg._p=P;
  [].forEach.call(dlg.querySelectorAll(".dc-s a[target=_top]"),function(a){ a.addEventListener("click",function(){ dlg.close(); }); });
  if(dlg.showModal) dlg.showModal(); else dlg.setAttribute("open","");
}
function chip(){ var b=D.createElement("button"); b.type="button"; b.className="dc-v dc-chip"; b.innerHTML=ICON+"Mit der Gruppe besprechen"; b.addEventListener("click",function(){ open(); }); return b; }
function menu(){
  var m=D.getElementById("subEdu"); if(!m||m.querySelector("[data-dc]")) return;
  var a=D.createElement("a"),q=m.querySelector('a[href$="#quizzone"]'),x=m.querySelector("a"); if(!q) return;
  a.className="sl"; a.textContent="Discord"; a.setAttribute("data-dc","1"); if(x&&x.getAttribute("role")) a.setAttribute("role","menuitem");
  if(part==="main"){ a.setAttribute("data-r","discord"); a.href="#discord"; } else { a.href=base+"gateway/#discord"; a.target="_top"; }
  x.parentNode.insertBefore(a,x); /* alphabetisch: vor Kino */
  [].forEach.call(D.querySelectorAll(".gameTab"),function(g){ ["aria-label","title"].forEach(function(n){ var v=g.getAttribute(n); if(v&&v.indexOf("Discord")<0) g.setAttribute(n,v.replace("Kino,","Discord, Kino,")); }); });
}
/* Knopf „Mit der Gruppe besprechen“ hinter dem Datum; so früh wie möglich (Haupt-Gateway: Aufruf in index.html, sonst sobald das Datum in der Seite steht), damit der Seitenkopf nicht nachträglich wächst */
function chips(){
  if(!on) return;
  if(part==="main") [].forEach.call(D.querySelectorAll(".page > header .upd"),function(u){ var id=u.closest(".page").id.slice(5); if(!/^(impressum|datenschutz|discord|nachricht)$/.test(id)&&!u.parentNode.querySelector(".dc-chip")) u.insertAdjacentElement("afterend",chip()); });
  else if(!/^(start|hoops|maze)$/.test(part)){ var u=D.querySelector(".gw-upd,.upd"); if(u&&!D.querySelector(".dc-chip")) { var k=chip(); if(part==="arcade") k.style.margin="0"; u.insertAdjacentElement("afterend",k); } }
}
/* Reiter rechts in der Mitte, auf jeder Seite; nicht in einem Frame und nicht mit ?embed= (wie zufallsquiz.js) */
var GRP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="3.2"/><path d="M6.2 19.5c.5-3.4 2.7-5.3 5.8-5.3s5.3 1.9 5.8 5.3"/><circle cx="4.9" cy="8.2" r="2"/><circle cx="19.1" cy="8.2" r="2"/><path d="M1.8 15.6c.3-1.9 1.3-3.1 3-3.4M22.2 15.6c-.3-1.9-1.3-3.1-3-3.4"/></svg>';
function tab(){
  try{ if(window.top!==window.self||/[?&]embed=/.test(location.search)) return; }catch(e){ return; }
  if(!D.body||D.querySelector(".gg-tab")) return;
  var b=D.createElement("button"); b.type="button"; b.className="gg-tab"; b.lang="de"; b.title="Gruppe: über Discord, MS Teams, Virtlantis oder WhatsApp schreiben und sprechen"; b.setAttribute("aria-label",b.title); b.setAttribute("aria-haspopup","dialog");
  b.innerHTML=GRP+"<b>Gruppe</b>"; b.addEventListener("click",function(){ open(); }); D.body.appendChild(b);
}
function start(){ if(!on) return; menu(); chips(); tab(); }
window.GWDiscord={chips:chips,sl:SL,aim:aim,on:on,name:sn,chans:chans,widget:wid,preview:prev,invite:inv,guild:gid,daily:!!C.daily,CH:CH,ICON:ICON,MIC:MIC,open:open,copy:copy,link:link,join:join,meet:meet,homeName:home&&C.homeName||"",label:label,esc:esc,end:function(){ try{ sessionStorage.removeItem("dcPrev"); }catch(e){} location.hash="discord"; location.reload(); }};
/* das Menü muss vor den Menü-Skripten am Seitenende stehen, daher so früh wie möglich */
if(D.readyState==="loading"){ if(on){ var mo=new MutationObserver(function(){ if(D.querySelector(".gameTab")||D.getElementById("subTools")&&D.querySelector("main")){ menu(); } if(part!=="main"&&D.querySelector("h1")&&D.querySelector(".gw-upd,.upd")) chips(); }); mo.observe(R,{childList:true,subtree:true}); D.addEventListener("DOMContentLoaded",function(){ mo.disconnect(); start(); }); } }
else start();
/* Vorschau-Adresse aufgerufen, während das Gateway schon offen ist */
window.addEventListener("hashchange",function(){ if(!on&&/^#discord\?vorschau/.test(location.hash)){ try{ sessionStorage.setItem("dcPrev","1"); }catch(e){} location.reload(); } });
})();
