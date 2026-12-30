/* Blog: zeichnet zu jedem Beitrag ein Bild im Stil des Gateway-Hauptbilds (Papierschnitt, Kapuzenfiguren, Kreise, Wolken, fünf Symbole),
   aber mit Symbolen, die zum Thema passen. Kein fertiges Bild, sondern SVG: klein, scharf, und es folgt der Gateway-Farbe (--bg, --accent, --text).
   Dieselbe Datei läuft im Browser (GWBild.svg(...) für selbst erstellte Beiträge) und in Node (tools/blog_pages.py baut damit die Beitragsseiten).
   GWBild.svg({text:"Titel und Stichwörter", cat:"lernfeld", icons:["router","lock"], seed:"beliebiger Text"}) -> SVG als Text.
   Neues Symbol: Eintrag in IC (Zeichenfläche 24 x 24, nur Linien) und, wenn es von selbst gewählt werden soll, eine Zeile in RULES. Keine Wörter oder Buchstaben ins Bild. */
(function(root){
"use strict";
var IC={
database:"M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3z M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6 M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6",
chip:"M7 7h10v10H7z M10 10h4v4h-4z M9 4v3 M12 4v3 M15 4v3 M9 17v3 M12 17v3 M15 17v3 M4 9h3 M4 12h3 M4 15h3 M17 9h3 M17 12h3 M17 15h3",
laptop:"M6 6h12v9H6z M3 18h18",
lock:"M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3 M12 14.5v2.5",
globe:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c-2.8 2.5-4 5.5-4 9s1.2 6.5 4 9 M12 3c2.8 2.5 4 5.5 4 9s-1.2 6.5-4 9",
cloud:"M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 9.5a4.25 4.25 0 0 1 .5 8.5z",
server:"M4 4h16v7H4z M4 13h16v7H4z M7.5 7.5h.01 M7.5 16.5h.01 M11 7.5h6 M11 16.5h6",
router:"M3 14h18v6H3z M7 17h.01 M11 17h.01 M17 14V8 M14.5 6.5a3.5 3.5 0 0 1 5 0 M7 14v-4",
wifi:"M3 9.5a13 13 0 0 1 18 0 M6 13a8.5 8.5 0 0 1 12 0 M9 16.5a4.2 4.2 0 0 1 6 0 M12 20h.01",
shield:"M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z M9 12l2.2 2.2L15.2 10",
bug:"M8 10a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0z M9 6l1.5 2 M15 6l-1.5 2 M8 12H4 M8 16H4.5 M16 12h4 M16 16h3.5 M12 10v9",
code:"M8 7l-5 5 5 5 M16 7l5 5-5 5 M13.5 5l-3 14",
terminal:"M3 5h18v14H3z M7 10l3 2.5L7 15 M12.5 15.5H17",
gear:"M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z M12 2.5v3 M12 18.5v3 M2.5 12h3 M18.5 12h3 M5.3 5.3l2.1 2.1 M16.6 16.6l2.1 2.1 M5.3 18.7l2.1-2.1 M16.6 7.4l2.1-2.1",
key:"M8 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 13h9 M18 13v3 M21 13v3",
mail:"M3 6h18v12H3z M3 7l9 7 9-7",
chat:"M4 5h16v11H10l-5 4v-4H4z M8 9h8 M8 12.5h5",
book:"M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5z M12 6v13",
pencil:"M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19z M14.5 6l3.5 3.5",
search:"M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z M15.5 15.5L21 21",
chart:"M4 20V4 M4 20h16 M8 20v-6 M12 20V8 M16 20v-9",
money:"M3 7h18v10H3z M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M6 10v4 M18 10v4",
doc:"M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6",
calendar:"M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5",
clock:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3.5 2",
user:"M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6",
team:"M9 5a3.2 3.2 0 1 0 0 6.4A3.2 3.2 0 0 0 9 5z M3 19c.6-3.4 3-5 6-5s5.4 1.6 6 5 M16 5.5a3 3 0 0 1 0 5.6 M17.5 14.3c2 .6 3.2 2.2 3.6 4.7",
headset:"M5 14v-2a7 7 0 0 1 14 0v2 M5 13h2.5v5H5z M16.5 13H19v5h-2.5z M19 18c0 1.7-2 3-5 3",
printer:"M7 9V4h10v5 M4 9h16v8h-3 M7 17H4 M7 14h10v6H7z",
monitor:"M3 5h18v11H3z M9 20h6 M12 16v4",
phone:"M8 3h8v18H8z M11 18h2",
plug:"M9 3v5 M15 3v5 M7 8h10v3a5 5 0 0 1-10 0z M12 16v5",
leaf:"M5 19c0-8 5-13 14-14 0 9-4 14-11 14 M5 19c2-4 5-7 9-9",
robot:"M6 9h12v10H6z M12 9V5 M12 4.5h.01 M9.5 13.5h.01 M14.5 13.5h.01 M10 16.5h4 M3.5 13v3 M20.5 13v3",
nodes:"M12 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M5 16.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M19 16.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M11 7.3L6 16.7 M13 7.3l5 9.4 M7 18.5h10",
wall:"M3 5h18v14H3z M3 9.7h18 M3 14.3h18 M9 5v4.7 M15 5v4.7 M6 9.7v4.6 M12 9.7v4.6 M18 9.7v4.6 M9 14.3V19 M15 14.3V19",
backup:"M4 12a8 8 0 0 1 14-5.3L20 9 M20 4v5h-5 M20 12a8 8 0 0 1-14 5.3L4 15 M4 20v-5h5",
folder:"M3 6h6l2 2.5h10V19H3z",
branch:"M6 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M18 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 8v8 M18 10c0 4-7 2.5-11 6.3",
box:"M12 3l8 4.5v9L12 21l-8-4.5v-9z M4 7.5l8 4.5 8-4.5 M12 12v9",
layers:"M12 4l9 4.5-9 4.5-9-4.5z M3 12.5l9 4.5 9-4.5 M3 16.5L12 21l9-4.5",
board:"M3 4h18v16H3z M9 4v16 M15 4v16 M5 7.5h2 M5 10.5h2 M11 7.5h2 M17 7.5h2 M17 10.5h2 M17 13.5h2",
checklist:"M4 6l1.5 1.5L8 5 M4 12l1.5 1.5L8 11 M4 18l1.5 1.5L8 17 M11 6.5h9 M11 12.5h9 M11 18.5h9",
bulb:"M9 17h6 M10 20.5h4 M8.5 14a6 6 0 1 1 7 0c-.6.6-1 1.5-1 3h-5c0-1.5-.4-2.4-1-3z",
link:"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L12 6.3 M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1",
swap:"M4 8h14l-3.5-3.5 M20 16H6l3.5 3.5",
cart:"M3 4h2.5l2.2 10.5h10.6L20 7H7 M9 19.5h.01 M17 19.5h.01",
wrench:"M14.5 6.5a4.5 4.5 0 0 0-6 5.6L3.5 17 7 20.5l5-5a4.5 4.5 0 0 0 5.6-6l-3.1 3-2.9-2.9z",
hdd:"M3 13h18v6H3z M5.5 5h13L21 13H3z M17 16h.01 M13.5 16h.01",
eye:"M2.5 12C5 7.5 8.3 5.5 12 5.5S19 7.5 21.5 12c-2.5 4.5-5.8 6.5-9.5 6.5S5 16.5 2.5 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
flag:"M5 21V4 M5 5h12l-2.5 4 2.5 4H5",
rocket:"M12 3c3.5 2.5 5 6 5 10l-2.5 3h-5L7 13c0-4 1.5-7.5 5-10z M12 8.5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4z M9.5 16l-2 4.5 M14.5 16l2 4.5 M12 16v5",
gamepad:"M7 8h10a4.5 4.5 0 0 1 4.3 5.8l-.8 3a2.5 2.5 0 0 1-4.3 1L14.5 16h-5l-1.7 1.8a2.5 2.5 0 0 1-4.3-1l-.8-3A4.5 4.5 0 0 1 7 8z M7.5 11v3 M6 12.5h3 M15.5 11.5h.01 M17.5 13.5h.01",
mic:"M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z M6 11a6 6 0 0 0 12 0 M12 17v4 M9 21h6",
screen:"M3 4h18v11H3z M12 15v3 M8 21l4-3 4 3 M7 11l3-3 2.5 2L17 7",
scale:"M12 4v16 M7 20h10 M5 7h14 M5 7l-2.5 6a2.5 2.5 0 0 0 5 0z M19 7l-2.5 6a2.5 2.5 0 0 0 5 0z",
building:"M5 21V4h9v17 M14 9h5v12 M3 21h18 M8 8h3 M8 12h3 M8 16h3 M16.5 13h.01 M16.5 17h.01",
cap:"M2.5 9.5L12 5l9.5 4.5L12 14z M6.5 11.8V16c1.5 1.5 3.3 2.2 5.5 2.2s4-.7 5.5-2.2v-4.2 M21.5 9.5V15",
target:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z M12 11.9v.2",
table:"M3 5h18v14H3z M3 10h18 M3 14.5h18 M9 5v14",
battery:"M3 8h15v8H3z M18 10.5h3v3h-3 M6.5 11v2 M9.5 11v2",
bolt:"M13 3L5 13.5h6L10 21l8-10.5h-6z",
truck:"M2 6h11v10H2z M13 10h4.5l3.5 3.5V16h-8 M6.5 16.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M17 16.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
image:"M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6 M15.5 9h.01",
vr:"M3 8h18v8h-6l-3-3-3 3H3z M7.5 12h.01 M16.5 12h.01",
car:"M3 15v-3l2.5-5h13L21 12v3z M5 12h14 M7 15v3 M17 15v3",
music:"M9 18V6l10-2v12 M6.5 15.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M16.5 13.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
film:"M4 4h16v16H4z M8 4v16 M16 4v16 M4 9h4 M4 15h4 M16 9h4 M16 15h4",
star:"M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z",
braces:"M9 4c-2 0-3 1-3 3v2.5c0 1.3-.7 2.2-2 2.5 1.3.3 2 1.2 2 2.5V17c0 2 1 3 3 3 M15 4c2 0 3 1 3 3v2.5c0 1.3.7 2.2 2 2.5-1.3.3-2 1.2-2 2.5V17c0 2-1 3-3 3",
prompt:"M5 7l6 5-6 5 M13 18h7",
carets:"M3 15l4-6 4 6 M13 15l4-6 4 6",
tag:"M8 7l-5 5 5 5 M16 7l5 5-5 5",
dots:"M6 12h.01 M12 12h.01 M18 12h.01",
equals:"M5 9h5 M5 14h5 M14 9h5 M14 14h5",
hash:"M9 4L7 20 M17 4l-2 16 M4 9h16 M4 15h16"
};
/* Stichwort im Titel -> Symbole (in dieser Reihenfolge; die ersten Treffer gewinnen) */
var RULES=[
[/wi-?fi|wireless|wlan|\b5g\b|bluetooth/,"wifi router"],
[/network|\blan\b|\bwan\b|topolog|routing|router|switch|subnet|\bip\b|dns|dhcp|tcp|osi|protocol|bandwidth|latency|ethernet|cabling|vpn/,"nodes router globe"],
[/cloud|saas|iaas|paas|azure|aws/,"cloud server"],
[/server|data cent|rack|hosting|directory|active directory/,"server hdd"],
[/database|\bsql\b|data model|normali[sz]|entity|big data|data warehouse|query/,"database table"],
[/encrypt|crypt|password|authenticat|access control|certificate|digital id|signature/,"lock key"],
[/firewall/,"wall shield"],
[/secur|threat|attack|malware|virus|phishing|risk|\bbsi\b|protect|hack|vulnerab|incident/,"shield bug lock"],
[/backup|recover|restore|\braid\b|redundan|archiv/,"backup hdd"],
[/cpu|processor|motherboard|chipset|\bram\b|memory|hardware|component|graphics card|semiconductor/,"chip hdd"],
[/storage|disk|\bssd\b|drive|\bnas\b|\bsan\b/,"hdd database"],
[/laptop|workstation|\bpc\b|thin client|desktop|workplace|computer type|computer build/,"laptop monitor"],
[/printer|peripheral|scanner|3d print/,"printer box"],
[/mobile|smartphone|app develop|android|\bios\b/,"phone code"],
[/operating system|windows|linux|command|shell|\bcli\b|script|bash|powershell|terminal/,"terminal gear"],
[/git\b|version control|branch|merge/,"branch code"],
[/container|docker|kubernetes/,"box layers"],
[/virtual machine|virtuali[sz]|hypervisor|\bvm\b/,"layers server"],
[/devops|ci\/cd|automation|deploy|pipeline|infrastructure as code/,"rocket gear"],
[/\bai\b|artificial|machine learning|deep learning|neural|chatbot|\bki\b|prompt/,"robot bulb"],
[/program|\bcode\b|coding|software|algorithm|java|python|c#|c\+\+|object|class|function|variable|\bapi\b|debug|frontend|backend|html|css|web develop|framework/,"code braces bug"],
[/internet|\bweb\b|http|browser|website|online|e-commerce|domain/,"globe"],
[/project|scrum|agile|kanban|sprint|milestone|waterfall/,"board flag"],
[/plan|schedule|gantt|deadline|timeline/,"calendar"],
[/law|legal|gdpr|dsgvo|compliance|regulation|copyright|data protection|privacy|ethic/,"scale eye"],
[/document|contract|licen[sc]|agreement|specification|report|manual|handbook/,"doc"],
[/cost|price|budget|calculat|invoice|offer|quotation|financ|money|payment|accounting|currency|tax|profit|leasing/,"money chart"],
[/procure|purchas|order|supplier|shop|vendor/,"cart"],
[/logistic|deliver|shipping|warehouse|stock/,"truck box"],
[/support|help ?desk|ticket|troubleshoot|service|itil|maintenan|repair|fault/,"headset wrench"],
[/customer|consult|needs|requirement|complaint/,"chat user"],
[/team|communicat|meeting|collaborat|role|stakeholder|conflict|feedback/,"team chat"],
[/e-?mail|correspond|letter/,"mail pencil"],
[/telephon|phone call|speak|pronunc|listen|dialog|conversation|small talk/,"mic chat"],
[/presentation|presenting|slides/,"screen mic"],
[/company|business|organi[sz]ation|corporate|market|enterprise|industry|office|management/,"building chart"],
[/training|apprentice|exam|\bihk\b|certificat|education|career|job|application/,"cap doc"],
[/quality|testing|\btest\b|audit|acceptance|checklist|standard/,"checklist target"],
[/energy|green|sustainab|power|electric|battery|recycl/,"leaf bolt battery"],
[/monitoring|logging|analy[sz]|statistic|\bkpi\b|visuali[sz]|dashboard|performance/,"chart eye"],
[/surveillance|camera|facial|face id|biometric/,"eye lock"],
[/\biot\b|internet of things|sensor|embedded|smart home|industry 4|robot/,"chip wifi robot"],
[/game|gaming|arcade|spiel/,"gamepad star"],
[/\bvr\b|augmented|virtual reality|virtual world|metaverse|virtlantis|second life/,"vr globe"],
[/blockchain|crypto ?currenc|bitcoin/,"link money"],
[/autonomous|vehicle|drone|car\b/,"car wifi"],
[/music|audio|sound|podcast|chill|musik|hören|listening/,"music mic"],
[/video|film|cinema|kino|youtube|streaming|graphic|image|photo|design|\bui\b|\bux\b/,"film image"],
[/history|geschichte|pioneer|first computer/,"clock book"],
[/tense|past|present|future|perfect|continuous|zeitform|when|while|since|\bago\b/,"clock pencil"],
[/linking|conjunction|connector|relative clause|verbindung/,"link pencil"],
[/passive|active|comparison|compar|versus|\bvs\b|reported speech/,"swap book"],
[/question|modal|conditional|\bif\b|must|should|could|would/,"chat bulb"],
[/vocab|word|phrasal|preposition|article|adjective|adverb|noun|verb|grammar|grammatik|sentence|wortschatz|collocation|plural|pronoun/,"book pencil"],
[/writ|spell|schreib|tipp/,"pencil doc"],
[/read|text|blog|lesen|news|nachricht/,"book doc"],
[/search|research|recherche|such/,"search globe"],
[/tip|idea|lerntipp|learn/,"bulb cap"],
[/quiz|prüfung|pruefung|frage/,"checklist cap"],
[/tool|gateway|generator|trainer/,"laptop gear"]
];
var DEF={lernfeld:"book cap laptop chip globe nodes",recherche:"search globe bulb chart doc robot",grammatik:"book pencil chat clock link swap",wortschatz:"book chat pencil bulb link mic",
 gateway:"laptop bulb checklist gamepad cap star",anleitung:"terminal checklist wrench gear laptop doc",lerntipps:"bulb cap clock book target star",pruefung:"cap checklist doc clock target pencil",
 geschichte:"clock book monitor chip hdd globe",technik:"rocket chip robot globe cloud bolt",virtlantis:"vr globe team chat star music",kurs:"team cap calendar chat book mic"};
var LANG=0; RULES.forEach(function(x,i){ if(!LANG&&/tense\|past/.test(x[0].source)) LANG=i; });
var FACES=["braces","carets","prompt","tag","dots","equals","hash"];

function rng(seed){                       /* gleicher Text -> gleiche Zufallszahlen */
  var h=2166136261,i; seed=String(seed);
  for(i=0;i<seed.length;i++){ h^=seed.charCodeAt(i); h=Math.imul(h,16777619); }
  return function(){ h+=0x6D2B79F5; var t=h; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; };
}
function pick(o){
  var text=String(o.text||"").toLowerCase(), out=[], i;
  function add(n){ if(IC[n]&&FACES.indexOf(n)<0&&out.indexOf(n)<0) out.push(n); }
  (o.icons||[]).forEach(add);
  var lang=o.cat==="grammatik"||o.cat==="wortschatz", d=(DEF[o.cat]||DEF.lernfeld).split(" ");
  if(lang){ for(i=LANG;i<RULES.length;i++) if(RULES[i][0].test(text)) RULES[i][1].split(" ").forEach(add); d.slice(0,2).forEach(add); }   /* Sprache zuerst, das IT-Beispiel im Titel danach */
  for(i=0;i<RULES.length;i++) if(RULES[i][0].test(text)) RULES[i][1].split(" ").forEach(add);
  d.forEach(add);
  "laptop globe book bulb chip gear".split(" ").forEach(add);
  return out.slice(0,6);
}
var T=["a0","a05","a1","a15","a2","a25","a3","a35","a4","a45","a5"];   /* Helligkeit 0 bis 10 */
function c(i){ return "var(--"+T[Math.max(0,Math.min(10,i))]+")"; }
function icon(n,x,y,size,col,w){ return '<path d="'+IC[n]+'" transform="translate('+(x-size/2)+' '+(y-size/2)+') scale('+(size/24)+')" fill="none" stroke="'+col+'" stroke-width="'+(w||1.7)+'" stroke-linecap="round" stroke-linejoin="round"/>'; }

function svg(o){
  o=o||{}; var r=rng((o.seed||"")+"|"+(o.text||"")), ic=pick(o), id="b"+Math.floor(r()*1e9).toString(36), S=' filter="url(#'+id+'s)"', s2=' filter="url(#'+id+'t)"', out=[], i;
  function P(x){ out.push(x); }
  var cx=500+Math.round((r()-.5)*40), cy=455, flip=r()<.5, side=[r()<.82,r()<.82]; if(!side[0]&&!side[1]) side[r()<.5?0:1]=true;
  var faces=FACES.slice().sort(function(){ return r()-.5; });
  P('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000" role="img" aria-label="'+String(o.alt||"Bild zum Beitrag").replace(/[<>&"]/g,"")+'" class="gwbild" style="--hi:color-mix(in srgb,var(--text,#E8F0F5) 88%,var(--accent,#00B2CA));--a0:color-mix(in srgb,var(--bg,#0A0F14) 65%,#000);--a1:color-mix(in srgb,var(--bg,#0A0F14) 76%,var(--accent,#00B2CA));--a2:color-mix(in srgb,var(--bg,#0A0F14) 38%,var(--accent,#00B2CA));--a3:var(--accent,#00B2CA);--a4:color-mix(in srgb,var(--accent,#00B2CA) 45%,var(--hi));--a5:var(--hi);--a05:color-mix(in srgb,var(--a0),var(--a1));--a15:color-mix(in srgb,var(--a1),var(--a2));--a25:color-mix(in srgb,var(--a2),var(--a3));--a35:color-mix(in srgb,var(--a3),var(--a4));--a45:color-mix(in srgb,var(--a4),var(--a5))">');
  P('<defs><filter id="'+id+'s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="9" stdDeviation="11" flood-color="#000" flood-opacity=".5"/></filter><filter id="'+id+'t" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity=".45"/></filter>'+
    '<linearGradient id="'+id+'l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient><clipPath id="'+id+'c"><rect width="1000" height="1000"/></clipPath></defs>');
  P('<g clip-path="url(#'+id+'c)"><rect width="1000" height="1000" fill="'+c(1)+'"/>');
  /* Kreise wie ein Papierbogen-Tunnel */
  var rad=[500,425,352,282,214,150], tone=[2,3,4,5,6,8];
  for(i=0;i<rad.length;i++) P('<circle cx="'+cx+'" cy="'+(cy-i*4)+'" r="'+rad[i]+'" fill="'+c(tone[i])+'"'+S+'/>');
  /* Hauptsymbol */
  var mx=cx, my=cy-175;
  P('<circle cx="'+mx+'" cy="'+my+'" r="96" fill="'+c(2)+'"'+S+'/>'+icon(ic[0],mx,my,116,c(10),1.9));
  /* Wolken */
  function cloud(x,y,k,t){ P('<g transform="translate('+x+' '+y+') scale('+k+')"'+S+'><path d="M-78 30a34 34 0 0 1 4-67 52 52 0 0 1 98-14 42 42 0 0 1 54 81z" fill="'+c(t)+'"/></g>'); }
  var cl=[[150+r()*60,120+r()*50,1.15,10],[800+r()*70,95+r()*50,1.25,10],[(r()<.5?235:715)+r()*50,215+r()*40,.72,9]];
  cl.forEach(function(q){ cloud(q[0],q[1],q[2],q[3]); });
  /* hintere Hügel */
  P('<ellipse cx="'+(flip?120:160)+'" cy="820" rx="360" ry="215" fill="'+c(5)+'"'+S+'/><ellipse cx="'+(flip?850:880)+'" cy="830" rx="370" ry="225" fill="'+c(6)+'"'+S+'/>');
  /* Seitenfiguren: Kapuze mit Zeichen als Gesicht */
  function hood(x,y,sym){
    P('<g transform="translate('+x+' '+y+')"'+S+'><path d="M0 -112c62 0 98 44 98 104 0 58-50 96-98 132-48-36-98-74-98-132 0-60 36-104 98-104z" fill="'+c(4)+'"/><path d="M0 -112c62 0 98 44 98 104 0 58-50 96-98 132-48-36-98-74-98-132 0-60 36-104 98-104z" fill="url(#'+id+'l)"/>'+
      '<path d="M0 -78c44 0 68 30 68 72 0 40-34 66-68 92-34-26-68-52-68-92 0-42 24-72 68-72z" fill="'+c(1)+'"/>'+icon(sym,0,-4,88,c(10),2.2)+'</g>');
  }
  if(side[0]) hood(178,588,faces[0]);
  if(side[1]) hood(822,588,faces[1]);
  /* mittlere Hügel */
  P('<path d="M-20 760c120-70 260-70 380-10s230 60 330 5 220-50 330 15v260H-20z" fill="'+c(4)+'"'+S+'/>');
  /* Figur mit Laptop */
  P('<g transform="translate(500 0)'+(flip?' scale(-1 1)':'')+'">');
  P('<g'+S+'><path d="M-150 742c-6-96 28-166 96-190h108c68 24 102 94 96 190z" fill="'+c(4)+'"/><path d="M-150 742c-6-96 28-166 96-190h108c68 24 102 94 96 190z" fill="url(#'+id+'l)"/></g>');           /* Körper */
  P('<g'+S+'><path d="M0 368c74 0 116 52 116 122 0 30-10 56-30 80H-86c-20-24-30-50-30-80 0-70 42-122 116-122z" fill="'+c(5)+'"/><path d="M0 368c74 0 116 52 116 122 0 30-10 56-30 80H-86c-20-24-30-50-30-80 0-70 42-122 116-122z" fill="url(#'+id+'l)"/></g>');   /* Kapuze */
  P('<path d="M0 408c50 0 78 36 78 84 0 30-12 54-34 72h-88c-22-18-34-42-34-72 0-48 28-84 78-84z" fill="'+c(1)+'"/>');                         /* Öffnung */
  P('<path d="M4 446c34 0 52 24 52 54 0 34-24 58-52 58s-52-24-52-58c0-30 18-54 52-54z" fill="'+c(8)+'"'+s2+'/>');                              /* Gesicht */
  P('<path d="M-70 470c14-36 44-56 76-56s60 20 72 56c-22-20-46-30-72-30s-54 10-76 30z" fill="'+c(0)+'" opacity=".8"/>');                      /* Schatten der Kapuze */
  P('<path d="M-22 566v46 M22 566v40" stroke="'+c(7)+'" stroke-width="7" stroke-linecap="round"/>');                                           /* Kordeln */
  P('<g'+S+'><path d="M-196 822c-26-34-4-76 44-86l176-34c40-8 70 14 72 46 2 30-22 52-58 58l-170 30c-28 5-50 0-64-14z" fill="'+c(3)+'"/></g>'); /* Bein hinten */
  P('<g'+S+'><path d="M202 824c26-36 2-78-46-88l-170-30c-40-7-72 16-72 48 0 30 24 50 60 56l166 30c28 5 48-2 62-16z" fill="'+c(4)+'"/><path d="M202 824c26-36 2-78-46-88l-170-30c-40-7-72 16-72 48 0 30 24 50 60 56l166 30c28 5 48-2 62-16z" fill="url(#'+id+'l)"/></g>'); /* Bein vorn */
  P('<ellipse cx="-176" cy="806" rx="46" ry="30" fill="'+c(7)+'"'+s2+'/><ellipse cx="186" cy="808" rx="46" ry="30" fill="'+c(7)+'"'+s2+'/>');      /* Schuhe */
  P('<g'+S+'><path d="M-128 600c-30 10-46 40-44 74l4 30c4 22 22 34 44 32l96-12c18-2 28-16 26-32s-16-26-34-24l-70 8-2-26c-2-30-8-46-20-50z" fill="'+c(5)+'"/></g>'); /* Arm */
  P('<path d="M-34 690c20-12 46-10 60 4 8 8 6 20-6 24l-50 10c-14 2-22-6-22-16 0-8 6-16 18-22z" fill="'+c(9)+'"'+s2+'/>');                        /* Hand */
  P('<g'+S+'><path d="M-62 722l176-22 34 26-180 24z" fill="'+c(9)+'"/><path d="M96 706l86-152c6-10 18-14 28-8 8 5 10 14 6 24l-70 160z" fill="'+c(10)+'"/><path d="M96 706l86-152c6-10 18-14 28-8 8 5 10 14 6 24l-70 160z" fill="url(#'+id+'l)"/></g>');  /* Laptop */
  P('</g>');
  /* Boden und Symbolreihe */
  P('<path d="M-20 868c150-44 300-40 450-6s330 36 590-22v180H-20z" fill="'+c(2)+'"'+S+'/>');
  for(i=0;i<5;i++){ var x=118+i*191; P('<circle cx="'+x+'" cy="922" r="52" fill="'+c(10)+'"'+s2+'/>'+icon(ic[i+1]||ic[0],x,922,62,c(1),2)); }
  P('</g></svg>');
  return out.join("");
}
var api={svg:svg,pick:pick,path:function(n){ return IC[n]||""; },icons:Object.keys(IC).filter(function(k){ return FACES.indexOf(k)<0; })};
if(typeof module!=="undefined"&&module.exports) module.exports=api; else root.GWBild=api;
})(typeof window!=="undefined"?window:this);
