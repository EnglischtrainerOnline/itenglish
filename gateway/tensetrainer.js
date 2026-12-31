(function(){
"use strict";
/* Zeitformen: Zeitformen-Spiel mit Lernfeld-Sätzen (Frage, positiver Satz, negativer Satz; einer fehlt).
   Baut sich in #xTense auf, sobald die Seite #tensetrainer geöffnet wird. Alle Klassen beginnen mit "tn-".
   Neue Sätze: einfach eine Zeile in BANK ergänzen: [Subjekt, s|p, Verb (Grundform), Objekt, s|p].
   Subjekt und Objekt klein beginnen (the admin, the firewall rules); s = Singular, p = Plural.
   Unregelmäßige Verben und Verben mit Konsonantenverdopplung müssen in IR stehen. */

var ROOT_ID="xTense", ROUTE="tensetrainer", SET_KEY="tnSet1", PROG_KEY="tnProg1";

/* ---------- Verben: [he/she/it, Past Simple, 3. Form, -ing] ---------- */
var IR={
  write:["writes","wrote","written","writing"], build:["builds","built","built","building"],
  read:["reads","read","read","reading"], send:["sends","sent","sent","sending"],
  draw:["draws","drew","drawn","drawing"], choose:["chooses","chose","chosen","choosing"],
  run:["runs","ran","run","running"], set:["sets","set","set","setting"],
  reset:["resets","reset","reset","resetting"], pay:["pays","paid","paid","paying"],
  troubleshoot:["troubleshoots","troubleshot","troubleshot","troubleshooting"],
  plan:["plans","planned","planned","planning"], program:["programs","programmed","programmed","programming"],
  commit:["commits","committed","committed","committing"], transmit:["transmits","transmitted","transmitted","transmitting"],
  log:["logs","logged","logged","logging"], ship:["ships","shipped","shipped","shipping"],
  debug:["debugs","debugged","debugged","debugging"], control:["controls","controlled","controlled","controlling"],
  transfer:["transfers","transferred","transferred","transferring"], scan:["scans","scanned","scanned","scanning"]
};
function regular(b){
  var s, p, g, cy=/[^aeiou]y$/.test(b);
  if(/(s|x|z|ch|sh|o)$/.test(b)) s=b+"es"; else if(cy) s=b.slice(0,-1)+"ies"; else s=b+"s";
  if(/e$/.test(b)) p=b+"d"; else if(cy) p=b.slice(0,-1)+"ied"; else p=b+"ed";
  if(/[^e]e$/.test(b)) g=b.slice(0,-1)+"ing"; else g=b+"ing";
  return [s,p,p,g];
}
function forms(v){
  var parts=v.split(" "), b=parts[0], rest=parts.length>1?" "+parts.slice(1).join(" "):"", f=IR[b]||regular(b);
  return {b:b+rest, s:f[0]+rest, past:f[1]+rest, pp:f[2]+rest, ing:f[3]+rest};
}

/* ---------- Satzbank nach Lernfeld ---------- */
var LFS=[
 ["LF1","The Company and Your Role in It"],["LF2","Equipping Workplaces to Customer Requirements"],["LF3","Connecting Clients to Networks"],
 ["LF4","Assessing Protection Needs"],["LF5","Adapting Software to Manage Data"],["LF6","Handling Service Requests"],
 ["LF7","Extending Cyber-Physical Systems"],["LF8","Providing Data Across Systems"],["LF9","Providing Networks and Services"],
 ["LF10a","FIAE · Developing and Providing Application Interfaces"],["LF11a","FIAE · Developing and Implementing Software"],["LF12a","FIAE · Implementing a Customer Project"],
 ["LF10b","FISI · Operating and Securing Server Infrastructure"],["LF11b","FISI · Securing IT Systems"],["LF12b","FISI · Implementing a Customer Project"],
 ["BM","Business, Office and Foundation English"],["ZQ","Additional Qualifications (Python, Scrum, ITIL, Azure, Linux, AI, SAP)"]
];
var BANK={
LF1:[
 ["the trainee","s","present","the company structure","s"],["the HR department","s","organize","the onboarding process","s"],
 ["the managing director","s","explain","the company goals","p"],["the trainees","p","describe","their daily tasks","p"],
 ["the works council","s","represent","the employees","p"],["the team leader","s","plan","the weekly meetings","p"],
 ["the apprentice","s","write","the weekly training report","s"],["the purchasing department","s","compare","the supplier offers","p"],
 ["the company","s","train","new IT specialists","p"],["the safety officer","s","check","the office workstations","p"],
 ["the accounting department","s","pay","the supplier invoices","p"],["the sales team","s","advise","business customers","p"]],
LF2:[
 ["the technician","s","install","the new SSD","s"],["the IT team","s","set up","the new workstations","p"],
 ["the customer","s","order","two docking stations","p"],["the trainee","s","assemble","the desktop PC","s"],
 ["the supplier","s","deliver","the ordered monitors","p"],["the consultant","s","compare","the laptop offers","p"],
 ["the technicians","p","upgrade","the main memory","s"],["the service technician","s","replace","the faulty power supplies","p"],
 ["the IT department","s","test","the new graphics cards","p"],["the project team","s","prepare","the cost calculation","s"],
 ["the administrator","s","configure","the BIOS settings","p"],["the trainees","p","connect","the peripheral devices","p"]],
LF3:[
 ["the network administrator","s","configure","the new switch","s"],["the technician","s","connect","the client computers","p"],
 ["the admin","s","assign","the IP addresses","p"],["the trainee","s","test","the network connection","s"],
 ["the IT team","s","install","the wireless access points","p"],["the network engineers","p","plan","the subnets","p"],
 ["the technician","s","label","the patch cables","p"],["the administrator","s","check","the DHCP settings","p"],
 ["the support team","s","troubleshoot","the Wi-Fi problems","p"],["the router","s","forward","the data packets","p"],
 ["the trainee","s","document","the network topology","s"],["the technicians","p","measure","the available bandwidth","s"]],
LF4:[
 ["the security officer","s","assess","the protection needs","p"],["the admin","s","update","the firewall rules","p"],
 ["the IT department","s","encrypt","the customer data","s"],["the employees","p","change","their passwords","p"],
 ["the data protection officer","s","review","the access rights","p"],["the security team","s","analyze","the security risks","p"],
 ["the administrator","s","back up","the sensitive files","p"],["the auditors","p","check","the security policy","s"],
 ["the company","s","protect","the personal data","s"],["the trainee","s","classify","the confidential documents","p"],
 ["the virus scanner","s","scan","the email attachments","p"],["the security team","s","document","the security incidents","p"]],
LF5:[
 ["the developer","s","design","the database tables","p"],["the trainee","s","write","the SQL queries","p"],
 ["the programmer","s","test","the new function","s"],["the developers","p","modify","the source code","s"],
 ["the database administrator","s","create","the user accounts","p"],["the team","s","normalize","the data model","s"],
 ["the application","s","validate","the user input","s"],["the programmer","s","debug","the Python script","s"],
 ["the developer","s","import","the customer records","p"],["the trainee","s","draw","the class diagram","s"],
 ["the software team","s","review","the pseudocode","s"],["the script","s","sort","the customer list","s"]],
LF6:[
 ["the help desk","s","answer","the support tickets","p"],["the support agent","s","solve","the printer problem","s"],
 ["the service team","s","process","the service requests","p"],["the technician","s","reset","the user passwords","p"],
 ["the first-level support team","s","forward","the complex tickets","p"],["the agent","s","document","the customer complaints","p"],
 ["the support agents","p","call","the affected users","p"],["the service desk","s","prioritize","the incoming incidents","p"],
 ["the technician","s","explain","the solution","s"],["the team leader","s","check","the service level agreements","p"],
 ["the support team","s","update","the knowledge base","s"],["the customers","p","report","the software errors","p"]],
LF7:[
 ["the technician","s","calibrate","the temperature sensors","p"],["the trainee","s","program","the microcontroller","s"],
 ["the engineers","p","connect","the IoT devices","p"],["the control unit","s","read","the sensor data","s"],
 ["the system","s","control","the actuators","p"],["the developer","s","test","the smart home system","s"],
 ["the team","s","monitor","the production line","s"],["the Raspberry Pi","s","collect","the measurement data","s"],
 ["the technician","s","install","the network cameras","p"],["the gateway","s","transmit","the sensor values","p"],
 ["the engineers","p","analyze","the machine data","s"],["the trainee","s","wire","the control cabinet","s"]],
LF8:[
 ["the developer","s","export","the sales data","s"],["the interface","s","transfer","the customer records","p"],
 ["the team","s","synchronize","the databases","p"],["the script","s","convert","the CSV files","p"],
 ["the API","s","provide","the product data","s"],["the data team","s","merge","the data sources","p"],
 ["the developers","p","document","the REST interface","s"],["the administrator","s","migrate","the old database","s"],
 ["the application","s","process","the JSON files","p"],["the trainee","s","check","the data quality","s"],
 ["the system","s","store","the log files","p"],["the developer","s","parse","the XML documents","p"]],
LF9:[
 ["the administrator","s","configure","the DNS server","s"],["the network team","s","monitor","the data traffic","s"],
 ["the admin","s","set up","the VPN tunnel","s"],["the provider","s","host","the web server","s"],
 ["the technicians","p","install","the core switches","p"],["the administrator","s","manage","the VLANs","p"],
 ["the IT team","s","plan","the network expansion","s"],["the system","s","assign","the IPv6 addresses","p"],
 ["the admin","s","secure","the mail server","s"],["the trainee","s","test","the DHCP service","s"],
 ["the network engineer","s","optimize","the routing tables","p"],["the team","s","provide","the cloud services","p"]],
LF10a:[
 ["the front-end developer","s","design","the user interface","s"],["the designers","p","create","the wireframes","p"],
 ["the developer","s","test","the login form","s"],["the team","s","improve","the page layout","s"],
 ["the trainee","s","write","the CSS rules","p"],["the UX team","s","evaluate","the user feedback","s"],
 ["the developers","p","implement","the navigation menu","s"],["the designer","s","choose","the color scheme","s"],
 ["the web developer","s","validate","the HTML code","s"],["the testers","p","check","the input fields","p"],
 ["the team","s","optimize","the mobile view","s"],["the developer","s","build","the prototype","s"]],
LF11a:[
 ["the developers","p","implement","the new features","p"],["the programmer","s","refactor","the old code","s"],
 ["the team","s","write","the unit tests","p"],["the tester","s","report","the software bugs","p"],
 ["the developer","s","commit","the code changes","p"],["the software architect","s","define","the class structure","s"],
 ["the team","s","review","the pull requests","p"],["the build server","s","compile","the source code","s"],
 ["the developer","s","fix","the runtime errors","p"],["the trainee","s","debug","the Java application","s"],
 ["the developers","p","merge","the feature branches","p"],["the team","s","deploy","the new release","s"]],
LF12a:[
 ["the project team","s","analyze","the customer requirements","p"],["the project manager","s","plan","the sprint","s"],
 ["the developers","p","present","the prototype","s"],["the customer","s","test","the finished application","s"],
 ["the team","s","write","the project documentation","s"],["the product owner","s","prioritize","the user stories","p"],
 ["the project manager","s","calculate","the project costs","p"],["the developer","s","train","the end users","p"],
 ["the customer","s","sign","the acceptance report","s"],["the team","s","estimate","the development effort","s"],
 ["the scrum master","s","organize","the daily meetings","p"],["the developers","p","deliver","the final version","s"]],
LF10b:[
 ["the system administrator","s","install","the Linux server","s"],["the admin","s","automate","the backup jobs","p"],
 ["the IT team","s","manage","the user groups","p"],["the administrator","s","write","the PowerShell scripts","p"],
 ["the server","s","store","the user profiles","p"],["the admin","s","patch","the Windows servers","p"],
 ["the team","s","virtualize","the old servers","p"],["the administrator","s","monitor","the server load","s"],
 ["the trainee","s","configure","the file shares","p"],["the system","s","create","the daily backups","p"],
 ["the admins","p","maintain","the domain controllers","p"],["the administrator","s","restore","the deleted files","p"]],
LF11b:[
 ["the security team","s","monitor","the network traffic","s"],["the admin","s","harden","the web servers","p"],
 ["the firewall","s","block","the suspicious connections","p"],["the administrator","s","install","the security patches","p"],
 ["the penetration tester","s","examine","the web application","s"],["the IT team","s","test","the emergency plan","s"],
 ["the security analyst","s","investigate","the phishing attack","s"],["the admin","s","renew","the SSL certificates","p"],
 ["the system","s","log","the failed logins","p"],["the team","s","restrict","the admin rights","p"],
 ["the administrators","p","check","the backup copies","p"],["the security officer","s","train","the employees","p"]],
LF12b:[
 ["the project team","s","plan","the network migration","s"],["the technicians","p","install","the server racks","p"],
 ["the project manager","s","present","the project plan","s"],["the customer","s","approve","the system concept","s"],
 ["the IT consultant","s","analyze","the existing infrastructure","s"],["the team","s","document","the system configuration","s"],
 ["the administrator","s","migrate","the mailboxes","p"],["the technician","s","hand over","the finished system","s"],
 ["the project team","s","calculate","the hardware costs","p"],["the admin","s","train","the customer's employees","p"],
 ["the team","s","test","the failover cluster","s"],["the service provider","s","sign","the maintenance contract","s"]],
BM:[
 ["the office manager","s","write","the business emails","p"],["the assistant","s","schedule","the customer meetings","p"],
 ["the sales department","s","send","the quotations","p"],["the accountant","s","check","the invoices","p"],
 ["the team","s","prepare","the presentation","s"],["the purchasing agent","s","negotiate","the delivery terms","p"],
 ["the secretary","s","file","the contracts","p"],["the company","s","pay","the service provider","s"],
 ["the marketing team","s","update","the company website","s"],["the manager","s","sign","the purchase orders","p"],
 ["the trainee","s","answer","the phone calls","p"],["the logistics team","s","ship","the hardware orders","p"]],
ZQ:[
 ["the scrum team","s","plan","the next sprint","s"],["the developer","s","write","the Python scripts","p"],
 ["the cloud engineer","s","deploy","the Azure resources","p"],["the Linux admin","s","edit","the configuration files","p"],
 ["the data scientist","s","train","the AI model","s"],["the service manager","s","review","the ITIL processes","p"],
 ["the team","s","update","the Kanban board","s"],["the SAP consultant","s","customize","the ERP modules","p"],
 ["the trainee","s","practice","the SQL commands","p"],["the product owner","s","refine","the product backlog","s"],
 ["the administrator","s","manage","the Azure subscriptions","p"],["the developer","s","run","the test scripts","p"]]
};

/* ---------- Zeitformen ---------- */
var TIMES={
  ps:["every week","every Monday","regularly","after each release","every morning","once a month"],
  pc:["right now","at the moment","today","this week","this morning"],
  pp:["this week","today","this month","so far","since the last audit","since Monday"],
  ppc:["for two hours","since 8 a.m.","all morning","since Monday","for three days"],
  pas:["yesterday","last week","on Monday","two days ago","last month","this morning"],
  pac:["when the alarm went off","at 9 a.m. yesterday","when the customer called","during the outage","while the meeting was running"],
  pap:["before the audit started","by the time the users logged in","before the customer arrived","before the deadline","before the system crashed"],
  papc:["for two hours before the system crashed","for weeks before the audit started","all morning before the customer called","for three days before the deadline"],
  fs:["tomorrow","next week","next Monday","after the meeting","in two days"],
  gt:["tomorrow","next week","this afternoon","next month","after lunch"],
  fc:["at 10 a.m. tomorrow","this time next week","during tomorrow's maintenance window","at this time tomorrow"],
  fp:["by Friday","by the end of the week","by the time the customer arrives","before the next audit","by 5 p.m. tomorrow"],
  fpc:["for three hours by noon","for two weeks by Friday","for six months by the end of the year","for a whole day by 5 p.m."]
};
/* b: Basis, n: Name, aux: [Singular, Plural] oder "do", tail: Muster nach dem Hilfsverb (B Grundform, G -ing, P 3. Form) */
var ACT=[
 {b:"ps",n:"Present Simple",aux:"do"},
 {b:"pc",n:"Present Continuous",aux:["is","are"],tail:"G"},
 {b:"pp",n:"Present Perfect",aux:["has","have"],tail:"P"},
 {b:"ppc",n:"Present Perfect Continuous",aux:["has","have"],tail:"been G"},
 {b:"pas",n:"Past Simple",aux:"do"},
 {b:"pac",n:"Past Continuous",aux:["was","were"],tail:"G"},
 {b:"pap",n:"Past Perfect",aux:["had","had"],tail:"P"},
 {b:"papc",n:"Past Perfect Continuous",aux:["had","had"],tail:"been G"},
 {b:"fs",n:"Future Simple (will)",aux:["will","will"],tail:"B"},
 {b:"gt",n:"Future with going to",aux:["is","are"],tail:"going to B"},
 {b:"fc",n:"Future Continuous",aux:["will","will"],tail:"be G"},
 {b:"fp",n:"Future Perfect",aux:["will","will"],tail:"have P"},
 {b:"fpc",n:"Future Perfect Continuous",aux:["will","will"],tail:"have been G"}
];
var PAS=[
 {b:"ps",n:"Present Simple",aux:["is","are"],tail:"P"},
 {b:"pc",n:"Present Continuous",aux:["is","are"],tail:"being P"},
 {b:"pp",n:"Present Perfect",aux:["has","have"],tail:"been P"},
 {b:"pas",n:"Past Simple",aux:["was","were"],tail:"P"},
 {b:"pac",n:"Past Continuous",aux:["was","were"],tail:"being P"},
 {b:"pap",n:"Past Perfect",aux:["had","had"],tail:"been P"},
 {b:"fs",n:"Future Simple (will)",aux:["will","will"],tail:"be P"},
 {b:"gt",n:"Future with going to",aux:["is","are"],tail:"going to be P"},
 {b:"fp",n:"Future Perfect",aux:["will","will"],tail:"have been P"}
];
var TENSES=[], TBY={};
ACT.forEach(function(t){ var o={id:"a_"+t.b,b:t.b,v:"a",n:t.n,aux:t.aux,tail:t.tail}; TENSES.push(o); TBY[o.id]=o; });
PAS.forEach(function(t){ var o={id:"p_"+t.b,b:t.b,v:"p",n:t.n,aux:t.aux,tail:t.tail}; TENSES.push(o); TBY[o.id]=o; });

var INFO={
 ps:{use:"Gewohnheiten, Routinen und Dinge, die immer so sind.",sig:"every week, regularly, always, usually, once a month",
     err:"Bei he/she/it bekommt das Verb ein -s (the admin checks). Nach do/does steht aber immer die Grundform: does not check, nicht „does not checks“."},
 pc:{use:"Etwas passiert genau jetzt oder nur vorübergehend.",sig:"right now, at the moment, today, this week",
     err:"Im Deutschen gibt es keine Verlaufsform. „Der Admin aktualisiert gerade …“ heißt im Englischen is updating, nicht „updates right now“."},
 pp:{use:"Verbindung von Vergangenheit und Gegenwart: Das Ergebnis zählt, oder der Zeitraum ist noch nicht vorbei.",sig:"this week, today, so far, since, already, yet",
     err:"Das deutsche Perfekt („hat gestern installiert“) ist meistens Past Simple. Present Perfect steht nie mit abgeschlossenen Zeitangaben wie yesterday oder last week."},
 ppc:{use:"Eine Handlung hat in der Vergangenheit begonnen und dauert bis jetzt an. Die Dauer ist wichtig.",sig:"for two hours, since 8 a.m., all morning",
     err:"Typischer Fehler: „I am here since two hours“. Richtig: I have been here for two hours. for = Zeitraum, since = Zeitpunkt."},
 pas:{use:"Abgeschlossene Handlung zu einem bestimmten Zeitpunkt in der Vergangenheit.",sig:"yesterday, last week, on Monday, two days ago",
     err:"Nach did / did not steht die Grundform: did not install, nicht „did not installed“. Und: Deutsches Perfekt mit „gestern“ wird im Englischen zu Past Simple."},
 pac:{use:"Eine Handlung war zu einem bestimmten Zeitpunkt in der Vergangenheit gerade im Gange.",sig:"when …, while …, at 9 a.m. yesterday, during …",
     err:"was bei Singular, were bei Plural. Die -ing-Form nicht vergessen: was testing, nicht „was test“."},
 pap:{use:"Vorvergangenheit: Etwas war schon passiert, bevor etwas anderes in der Vergangenheit geschah.",sig:"before …, by the time …, after …",
     err:"had gilt für alle Personen (nie „has“ oder „have“ im Past Perfect). Danach folgt die 3. Form: had updated."},
 papc:{use:"Eine Handlung dauerte bis zu einem Zeitpunkt in der Vergangenheit schon eine Weile an.",sig:"for … before …, all morning before …",
     err:"Die Reihenfolge ist fest: had + been + -ing. Kein „had being“ und kein „was been“."},
 fs:{use:"Vorhersagen, spontane Entscheidungen und Zusagen.",sig:"tomorrow, next week, in two days",
     err:"will heißt nicht „wollen“ (das ist want to). Nach will steht die Grundform ohne to und ohne -s: will check, nicht „will checks“ oder „will to check“."},
 gt:{use:"Pläne und feste Absichten, die schon vor dem Sprechen feststanden.",sig:"tomorrow, next week, this afternoon",
     err:"Das Hilfsverb be nicht vergessen: is going to install, nicht „going to install“ oder „will going to“."},
 fc:{use:"Eine Handlung wird zu einem bestimmten Zeitpunkt in der Zukunft gerade im Gange sein.",sig:"at 10 a.m. tomorrow, this time next week",
     err:"Immer will be + -ing. Nicht „will testing“ und nicht „will be test“."},
 fp:{use:"Eine Handlung wird bis zu einem Zeitpunkt in der Zukunft abgeschlossen sein.",sig:"by Friday, by the end of the week, by the time …",
     err:"Nach will steht immer have, nie „has“: will have finished. by Friday bedeutet „bis spätestens Freitag“."},
 fpc:{use:"Zeigt, wie lange eine Handlung bis zu einem Zeitpunkt in der Zukunft schon andauern wird.",sig:"for … by …",
     err:"Die Reihenfolge ist fest: will + have + been + -ing. Für die Dauer steht for, für den Endpunkt by."}
};
var PASSIVE_NOTE="Passiv: Die Sache steht vorn, die handelnde Person folgt mit by. Gebildet wird es immer mit einer Form von be und der 3. Form des Verbs (updated, written, set up).";
var FORMS=["q","pos","neg"], FORM_DE={q:"Frage",pos:"Positiver Satz",neg:"Negativer Satz"}, FORM_IC={q:"?",pos:"+",neg:"–"};

function cap(s){ return s.charAt(0).toUpperCase()+s.slice(1); }
function fillTail(p,f){ return p.replace(/\bB\b/,f.b).replace(/\bG\b/,f.ing).replace(/\bP\b/,f.pp); }
/* Erzeugt einen Satz. item: [Subjekt, s|p, Verb, Objekt, s|p]; gibt Text ohne Zeit (core), Zeit (time) und die Wörter der Verbgruppe (vg) zurück. */
function gen(item,tid,form,time){
  var t=TBY[tid], f=forms(item[2]), pas=t.v==="p";
  var subj=pas?item[3]:item[0], num=pas?item[4]:item[1], comp=pas?"by "+item[0]:item[3];
  var core, vg, ch;
  if(t.aux==="do"){
    var d=t.b==="pas"?"did":(num==="s"?"does":"do"), fin=t.b==="pas"?f.past:(num==="s"?f.s:f.b);
    if(form==="pos"){ core=subj+" "+fin+" "+comp; vg=fin; ch=[subj].concat(fin.split(" ")); }
    else if(form==="neg"){ core=subj+" "+d+" not "+f.b+" "+comp; vg=d+" not "+f.b; ch=[subj,d,"not"].concat(f.b.split(" ")); }
    else { core=d+" "+subj+" "+f.b+" "+comp; vg=d+" "+f.b; ch=[d,subj].concat(f.b.split(" ")); }
  } else {
    var a=t.aux[num==="s"?0:1], tail=fillTail(t.tail,f);
    if(form==="pos"){ core=subj+" "+a+" "+tail+" "+comp; ch=[subj,a].concat(tail.split(" ")); }
    else if(form==="neg"){ core=subj+" "+a+" not "+tail+" "+comp; ch=[subj,a,"not"].concat(tail.split(" ")); }
    else { core=a+" "+subj+" "+tail+" "+comp; ch=[a,subj].concat(tail.split(" ")); }
    vg=a+(form==="neg"?" not ":" ")+tail;
  }
  var plain=core+" "+time;
  return {text:cap(plain)+(form==="q"?"?":"."), plain:plain, core:core, time:time, vg:vg.split(" "), chunks:ch.concat([comp,time])};
}
function formula(tid,form){
  var t=TBY[tid], S="Subjekt";
  if(t.aux==="do"){
    var pres=t.b==="ps";
    if(form==="pos") return pres?S+" + Verb (bei he/she/it mit -s)":S+" + 2. Form (Past Simple)";
    if(form==="neg") return S+" + "+(pres?"do/does":"did")+" + not + Grundform";
    return (pres?"Do/Does":"Did")+" + "+S+" + Grundform?";
  }
  var a=t.aux[0]===t.aux[1]?t.aux[0]:t.aux[0]+"/"+t.aux[1];
  var tail=t.tail.split(" ").join(" + ").replace("going + to","going to").replace(/\bB\b/,"Grundform").replace(/\bG\b/,"Verb-ing").replace(/\bP\b/,"3. Form");
  if(form==="pos") return S+" + "+a+" + "+tail;
  if(form==="neg") return S+" + "+a+" + not + "+tail;
  return a.split("/").map(cap).join("/")+" + "+S+" + "+tail+"?";
}

/* ---------- Deutscher Satz (Daten: tense-de.json, Aufbau siehe tipptrainer.js; D = Inhalt der Datei) ---------- */
function tenseDe(D,lf,i,tid,form,time){
  var t=TBY[tid]; if(!D||!t) return "";
  var it=(D.bank[lf]||[])[i], tm=(D.times[t.b]||{})[time]; if(!it||!tm) return "";
  var inf=it[3], v=D.verbs[inf]||(/ieren$/.test(inf)?[inf.slice(0,-2)+"t",inf.slice(0,-2)+"te",inf.slice(0,-2)+"t",""]:null); if(!v) return "";
  var pas=t.v==="p", neg=form==="neg", b=t.b, pl=(pas?it[6]:it[1])==="p", pfx=v[3]||"";
  var pres=pl?(pfx?inf.slice(pfx.replace(/ /g,"").length):inf):v[0], prat=pl?v[1]+(/e$/.test(v[1])?"n":"en"):v[1], pp=v[2], wd=pl?"werden":"wird", fin, end;
  if(pas){
    if(b==="ps"||b==="pc"||b==="gt"){ fin=wd; end=pp; }
    else if(b==="pas"||b==="pac"){ fin=pl?"wurden":"wurde"; end=pp; }
    else if(b==="pp"){ fin=pl?"sind":"ist"; end=pp+" worden"; }
    else if(b==="pap"){ fin=pl?"waren":"war"; end=pp+" worden"; }
    else if(b==="fs"){ fin=wd; end=pp+" werden"; }
    else if(b==="fp"){ fin=wd; end=pp+" worden sein"; }
    else return "";
  } else {
    if(b==="ps"||b==="pc"||b==="gt"||b==="ppc"){ fin=pres; end=pfx; }
    else if(b==="pas"||b==="pac"){ fin=prat; end=pfx; }
    else if(b==="pp"){ fin=pl?"haben":"hat"; end=pp; }
    else if(b==="pap"||b==="papc"){ fin=pl?"hatten":"hatte"; end=pp; }
    else if(b==="fs"||b==="fc"||b==="fpc"){ fin=wd; end=inf; }
    else if(b==="fp"){ fin=wd; end=pp+" haben"; }
    else return "";
  }
  var a=tm[0], f=tm[1], c=tm[2], run=(b==="pac"||b==="fc")?"gerade":"", dur=b==="ppc"||b==="papc"||b==="fpc", mid;
  if(pas) mid=neg?[a,run,dur?"noch":"","nicht",f,it[2]]:[a,run,dur?"schon":"",f,it[2]];
  else if(!neg) mid=[a,run,dur?"schon":"",f,it[4]];
  else if(it[7]) mid=[a,run,f,it[7]];
  else mid=[it[4],a,run,dur?"noch":"","nicht",f];
  var su=pas?(it[5]||it[4]):it[0], q=form==="q", s=(q?[fin,su]:[su,fin]).concat(mid,[end]).filter(Boolean).join(" ");
  return s.charAt(0).toUpperCase()+s.slice(1)+(c?", "+c:"")+(q?"?":".");
}

/* ---------- Antwort prüfen ---------- */
function norm(s){
  s=String(s||"").replace(/[\u2018\u2019\u00B4`]/g,"'").toLowerCase();
  s=s.replace(/\bwon't\b/g,"will not").replace(/\bcan't\b/g,"cannot").replace(/\b(\w+)n't\b/g,"$1 not");
  s=s.replace(/\b(\w+)'ll\b/g,"$1 will").replace(/\b(\w+)'ve\b/g,"$1 have");
  s=s.replace(/[^a-z0-9'\- ]+/g," ").replace(/\s+/g," ").trim();
  return s;
}
function lev(a,b){
  var m=a.length,n=b.length,i,j,prev=[],cur=[];
  for(j=0;j<=n;j++) prev[j]=j;
  for(i=1;i<=m;i++){ cur=[i]; for(j=1;j<=n;j++){ cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1)); } prev=cur; }
  return prev[n];
}
function lcsDiff(a,b){ /* markiert Wörter in a und b, die nicht zur längsten gemeinsamen Folge gehören */
  var m=a.length,n=b.length,T=[],i,j;
  for(i=0;i<=m;i++){ T[i]=[]; for(j=0;j<=n;j++) T[i][j]=0; }
  for(i=m-1;i>=0;i--) for(j=n-1;j>=0;j--) T[i][j]=a[i]===b[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  var da=[],db=[]; i=0; j=0;
  while(i<m&&j<n){ if(a[i]===b[j]){ da[i]=0; db[j]=0; i++; j++; } else if(T[i+1][j]>=T[i][j+1]){ da[i++]=1; } else { db[j++]=1; } }
  while(i<m) da[i++]=1; while(j<n) db[j++]=1;
  return [da,db];
}
/* Ergebnis: {cls:"ok"|"alt"|"typo"|"bad", note, why} */
function check(task,raw){
  var exp=task.ans, e=norm(exp.text), u=norm(raw), u2=u.replace(/^(yes|no) /,"");
  var rawT=String(raw||"").trim();
  if(!u) return {cls:"bad",why:"empty"};
  if(u===e){
    if(!/\w'(t|ll|ve)\b/i.test(rawT.replace(/[\u2018\u2019\u00B4`]/g,"'"))){
      var note="";
      if(task.form==="q"&&!/\?\s*$/.test(rawT)) note="Denk bei Fragen an das Fragezeichen.";
      else if(rawT.charAt(0)!==rawT.charAt(0).toUpperCase()) note="Satzanfänge schreibt man groß.";
      return {cls:"ok",note:note};
    }
    return {cls:"alt",note:"Kurzformen wie isn’t, hasn’t oder won’t sind im Gespräch ganz normal."};
  }
  if(u2===e) return {cls:"alt",note:"„Yes“ oder „No“ am Anfang ist in Ordnung."};
  if(task.form!=="q"){
    var fronted=norm(exp.time+" "+exp.core);
    if(u===fronted||u2===fronted) return {cls:"alt",note:"Die Zeitangabe darf auch am Satzanfang stehen."};
  }
  /* Tippfehler in einem Inhaltswort bei korrekter Grammatik */
  var et=e.split(" "), ut=u2.split(" "), vg={}, i;
  exp.vg.forEach(function(w){ vg[w]=1; });
  if(et.length===ut.length){
    var bad=[], ok=true;
    for(i=0;i<et.length;i++){ if(et[i]!==ut[i]){ if(vg[et[i]]||et[i].length<5||lev(et[i],ut[i])>2) { ok=false; break; } bad.push([ut[i],et[i]]); } }
    if(ok&&bad.length&&bad.length<=2) return {cls:"typo",typos:bad};
  }
  /* Andere Zeitform oder andere Satzart getroffen? */
  var hit=null;
  FORMS.forEach(function(fm){ if(hit||fm===task.form) return; if(norm(gen(task.item,task.tid,fm,exp.time).text)===u2) hit={form:fm}; });
  if(!hit) TENSES.forEach(function(t){ if(hit||t.id===task.tid) return; FORMS.forEach(function(fm){ if(hit) return; if(norm(gen(task.item,t.id,fm,exp.time).text)===u2) hit={tid:t.id,form:fm}; }); });
  return {cls:"bad",hit:hit};
}
function tipFor(task,res,raw){
  var t=TBY[task.tid], info=INFO[t.b], lines=[], u=" "+norm(raw)+" ", f=forms(task.item[2]);
  if(res.why==="empty") lines.push("Du hast noch nichts geschrieben.");
  if(res.hit){
    if(res.hit.tid){ var o=TBY[res.hit.tid]; lines.push("Dein Satz steht im <b>"+esc(o.n)+(o.v==="p"?" (Passiv)":" (Aktiv)")+"</b>. Gefragt ist <b>"+esc(t.n)+(t.v==="p"?" (Passiv)":" (Aktiv)")+"</b>."); }
    else lines.push("Dein Satz ist grammatikalisch in Ordnung, aber es ist "+(res.hit.form==="q"?"eine Frage":res.hit.form==="pos"?"ein positiver Satz":"ein negativer Satz")+". Gesucht ist: <b>"+FORM_DE[task.form]+"</b>.");
  } else if(res.why!=="empty"){
    if(t.aux==="do"&&task.form!=="pos"&&((f.past!==f.b&&u.indexOf(" "+f.past+" ")>-1)||u.indexOf(" "+f.s+" ")>-1)) lines.push("Nach do, does und did steht immer die <b>Grundform</b> ("+esc(f.b)+").");
    if(task.form==="q"&&norm(raw).indexOf(norm((t.v==="p"?task.item[3]:task.item[0])))===0) lines.push("In Fragen steht das <b>Hilfsverb vor dem Subjekt</b>.");
    if(task.form==="neg"&&u.indexOf(" not ")<0) lines.push("Im negativen Satz fehlt <b>not</b> (direkt nach dem ersten Hilfsverb).");
  }
  lines.push("Bauplan: <b>"+esc(formula(task.tid,task.form))+"</b>");
  lines.push(esc(info.err));
  if(t.v==="p") lines.push(esc(PASSIVE_NOTE));
  return lines;
}

if(typeof document==="undefined"){ module.exports={gen:gen,de:tenseDe,check:check,forms:forms,formula:formula,BANK:BANK,TENSES:TENSES,TIMES:TIMES,INFO:INFO,norm:norm}; return; }

/* =====================================================================  UI  ===================================================================== */
var S={tense:"a_ps",lf:"all",blank:"rnd",mode:"type",count:10,sound:false};
var P={v:1,xp:0,best:0,rounds:0,t:{}};
var LEVELS=[[0,"Trainee"],[600,"Junior Admin"],[1800,"Admin"],[3600,"Senior Admin"],[6000,"Tech Lead"],[9000,"Tense Architect"],[13000,"Tense Master"]];
var PRAISE=["Spot on!","Perfect!","Flawless!","Clean work!","Exactly right!","Nailed it!","Well done!"];
var PRAISE_ALT=["Also correct!","That works too!","Good alternative!"];
var root=null, built=false, el={}, R=null, isFull=false, AC=null;
var FX={c:null,ctx:null,p:[],raf:0}, FXC=["#00B2CA","#3DDC97","#FFD166","#E8F0F5","#7AE7F5"];

function esc(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
function reduced(){ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
function load(k){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch(e){ return null; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function nf(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
function level(xp){ var i=0; for(var k=0;k<LEVELS.length;k++) if(xp>=LEVELS[k][0]) i=k; var nx=LEVELS[i+1]; return {i:i,name:LEVELS[i][1],next:nx?nx[0]:null,from:LEVELS[i][0]}; }
function tenseLabel(tid){ var t=TBY[tid]; return t.n+(t.v==="p"?" · Passiv":" · Aktiv"); }
/* Erklärung: Duck.ai mit fertigem Prompt (Englisch oben, Deutsch unten; Bildung, Verwendung, Nutzen im IT-Beruf, IT-Beispiele). */
function exUrl(tid){
  var t=TBY[tid];
  return "https://duck.ai/?q="+encodeURIComponent("Erkläre die englische Zeitform \""+t.n+"\" im "+(t.v==="p"?"Passiv":"Aktiv")+" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die gesamte Erklärung zuerst auf Englisch (English) und danach dieselbe Erklärung auf Deutsch (Deutsch). Gliedere beide Teile gleich: 1. Bildung (positiver Satz, negativer Satz, Frage), 2. richtige Verwendung und Signalwörter, 3. typische Fehler deutscher Muttersprachler, 4. warum es im IT-Beruf nützlich ist, diese Zeitform sicher zu beherrschen (z. B. in Tickets, E-Mails, Dokumentation, Support-Gesprächen und Meetings), 5. fünf englische Beispielsätze aus dem IT-Alltag (z. B. Hardware, Netzwerke, Programmierung, IT-Support), im deutschen Teil mit Übersetzung. Verwende einfache Sätze, bleibe sprachlich und fachlich korrekt und fasse dich kurz.");
}
function exLink(tid,cls,txt){
  return '<a class="'+cls+'" href="'+esc(exUrl(tid))+'" target="_blank" rel="noopener noreferrer" title="'+esc(tenseLabel(tid))+': kurze Erklärung auf Englisch und Deutsch bei Duck.ai (kostenlos, ohne Anmeldung)">'+(txt||"Erklärung")+' ↗</a>';
}

var CSS=""
+"#xTense{--tn-bad:#FF7A7A;--tn-gold:#FFD166}"
+"#xTense .tn-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px}"
+"#xTense .tn-set{display:grid;gap:14px;min-width:0}"
+"#xTense .tn-row{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:flex-end;min-width:0}"
+"#xTense .tn-f{display:flex;flex-direction:column;gap:6px;min-width:0;max-width:100%}"
+"#xTense .tn-lab{font:600 12px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}"
+"#xTense select.tn-sel{font:400 15px var(--body);min-height:44px;width:340px;max-width:100%;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text)}"
+"#xTense select.tn-sel.tn-main{border:2px solid var(--accent);font-weight:600}"
+"#xTense .tn-seg{display:inline-flex;flex-wrap:wrap;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:3px;gap:2px}"
+"#xTense .tn-seg button{font:500 13.5px var(--body);min-height:36px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}"
+"#xTense .tn-seg button:hover{color:var(--text)}"
+"#xTense .tn-seg button[aria-pressed=true]{background:var(--surface2);color:var(--text);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xTense .tn-btn{font:500 13.5px var(--body);min-height:36px;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:var(--surface2);color:var(--text);cursor:pointer}"
+"#xTense .tn-btn:hover{border-color:var(--accent)}"
+"#xTense .tn-btn[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}"
+"#xTense .tn-btn.tn-go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600;min-height:46px;padding:0 22px;font-size:15.5px}"
+"#xTense .tn-btn.tn-go:hover{filter:brightness(1.08)}"
+"#xTense .tn-btn:disabled{opacity:.45;cursor:default}"
+"#xTense .tn-info{margin:0;font-size:13.5px;color:var(--muted)}#xTense .tn-info b{color:var(--text);font-weight:600}"
+"#xTense .tn-arena{position:relative;margin-top:0;scroll-margin-top:84px}"
+"#xTense .tn-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}"
+"#xTense .tn-stage{position:relative;padding:18px 16px 16px;background:var(--surface);border:1px solid var(--line);border-radius:14px}"
+"#xTense a.tn-btn{display:inline-flex;align-items:center;text-decoration:none}"
+"#xTense a.tn-btn.tn-exb{border-color:var(--accent);color:var(--accent)}"
+"#xTense .tn-tc{display:flex;flex-direction:column;min-width:0}"
+"#xTense .tn-tc .tn-tcard{flex:1;border-radius:10px 10px 0 0}"
+"#xTense .tn-ex{display:block;padding:7px 12px;border:1px solid var(--line);border-top:0;border-radius:0 0 10px 10px;background:var(--surface2);color:var(--accent);font:500 13px var(--body);text-decoration:none}"
+"#xTense .tn-ex:hover,#xTense .tn-ex:focus-visible{border-color:var(--accent);text-decoration:underline;text-underline-offset:3px}"
+"#xTense a.tn-link{display:inline-block}"
+"#xTense a.tn-btn.tn-exs{min-height:46px;padding:0 20px;font-size:15.5px;font-weight:600}"
+"#xTense .tn-exmix{margin:16px auto 0;max-width:760px;text-align:center}"
+"#xTense .tn-exmix summary{display:inline-block;cursor:pointer;color:var(--accent);font:600 14.5px var(--body);padding:8px 12px;border:1px solid var(--accent);border-radius:8px;list-style:none}"
+"#xTense .tn-exmix summary::-webkit-details-marker{display:none}"
+"#xTense .tn-exmix[open] summary{margin-bottom:10px}"
+"#xTense .tn-exmix div{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}"
+"#xTense .tn-sheet td a.tn-link{padding:0;margin:0;white-space:nowrap}"
+"#xTense .tn-start{text-align:center;padding:26px 10px}"
+"#xTense .tn-start h2{font:700 clamp(24px,4.6vw,38px)/1.1 var(--display);margin:0 0 8px;letter-spacing:.01em}"
+"#xTense .tn-start h2 span{color:var(--accent);text-shadow:0 0 22px rgba(0,178,202,.45)}"
+"#xTense .tn-start p{margin:0 auto 16px;max-width:62ch;color:var(--muted);font-size:15px}"
+"#xTense .tn-start p b{color:var(--text)}"
+"#xTense .tn-demo{display:grid;gap:6px;max-width:640px;margin:0 auto 18px;text-align:left}"
+"#xTense .tn-top{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}"
+"#xTense .tn-badge{font:600 12.5px var(--mono);padding:5px 10px;border-radius:999px;border:1px solid var(--accent);color:var(--accent);white-space:nowrap}"
+"#xTense .tn-badge.tn-lf{border-color:var(--line);color:var(--muted)}"
+"#xTense .tn-prog{font:500 13px var(--mono);color:var(--muted);white-space:nowrap}"
+"#xTense .tn-bar{flex:1 1 120px;height:6px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;min-width:80px}"
+"#xTense .tn-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .3s}"
+"#xTense .tn-tools{display:flex;gap:6px;margin-left:auto}"
+"#xTense .tn-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px}"
+"#xTense .tn-stat{padding:9px 8px;border-radius:12px;background:var(--bg);border:1px solid var(--line);text-align:center;min-width:0}"
+"#xTense .tn-stat b{display:block;font:500 clamp(20px,4.2vw,28px)/1.1 var(--mono);color:var(--accent);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
+"#xTense .tn-stat span{display:block;margin-top:4px;font-size:12.5px;color:var(--muted)}"
+"#xTense .tn-stat.tn-hot{border-color:var(--tn-gold)}#xTense .tn-stat.tn-hot b{color:var(--tn-gold)}"
+"#xTense .tn-stat.tn-bump b{animation:tnBump .35s ease-out}"
+"#xTense .tn-task{margin:16px 0 10px;font-size:16px}#xTense .tn-task b{color:var(--accent)}"
+"#xTense .tn-lines{position:relative;display:grid;gap:8px}"
+"#xTense .tn-line{display:grid;grid-template-columns:150px 1fr;gap:6px 14px;align-items:center;padding:12px 14px;border-radius:12px;background:var(--bg);border:1px solid var(--line);min-width:0}"
+"#xTense .tn-line.tn-gap{border:2px solid var(--accent);box-shadow:0 0 26px rgba(0,178,202,.16)}"
+"#xTense .tn-line.tn-good{border-color:var(--ok);box-shadow:0 0 26px rgba(61,220,151,.2)}"
+"#xTense .tn-line.tn-miss{border-color:var(--tn-bad);box-shadow:none}"
+"#xTense .tn-line.tn-win{animation:tnWin .6s ease-out}"
+"#xTense .tn-line.tn-shake{animation:tnShake .25s}"
+"#xTense .tn-kind{display:flex;align-items:center;gap:8px;font:600 12px var(--display);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}"
+"#xTense .tn-kind i{font:600 15px/26px var(--mono);font-style:normal;width:26px;height:26px;flex:0 0 26px;text-align:center;border-radius:8px;background:var(--surface2);color:var(--text)}"
+"#xTense .tn-line[data-f=q] .tn-kind i{color:var(--accent)}#xTense .tn-line[data-f=pos] .tn-kind i{color:var(--ok)}#xTense .tn-line[data-f=neg] .tn-kind i{color:var(--tn-bad)}"
+"#xTense .tn-sent{font:500 clamp(16px,2.5vw,20px)/1.4 var(--mono);color:var(--text);min-width:0;overflow-wrap:anywhere}"
+"#xTense .tn-sent.tn-sol{color:var(--ok)}"
+"#xTense .tn-de{grid-column:2;margin:0;font:italic 400 clamp(15px,2.1vw,17.5px)/1.4 var(--body);color:var(--muted);min-width:0;overflow-wrap:anywhere}#xTense .tn-arena.tn-full .tn-de{font-size:clamp(16px,2vw,20px)}#xTense .gsf-line .tn-de{display:block;grid-column:auto;margin-top:3px;font-size:.82em}"
+"#xTense input.tn-inp{width:100%;min-width:0;font:500 clamp(16px,2.5vw,20px)/1.4 var(--mono);padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--text)}"
+"#xTense input.tn-inp::placeholder{color:var(--muted);opacity:.7}"
+"#xTense input.tn-inp:focus{outline:none;border-color:var(--accent)}"
+"#xTense .tn-built{min-height:48px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px;border-radius:10px;border:1px dashed var(--line);background:var(--surface)}"
+"#xTense .tn-built:empty::before{content:'Tippe unten auf die Wörter, um den Satz zu bauen.';color:var(--muted);font-size:14px;padding:0 6px}"
+"#xTense .tn-bank{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding-top:4px}"
+"#xTense .tn-tile{font:500 15.5px var(--mono);min-height:40px;padding:0 12px;border-radius:9px;border:1px solid var(--line);border-bottom-width:3px;background:var(--surface2);color:var(--text);cursor:pointer}"
+"#xTense .tn-tile:hover{border-color:var(--accent)}"
+"#xTense .tn-tile[disabled]{opacity:.22;cursor:default}"
+"#xTense .tn-built .tn-tile{border-color:var(--accent)}"
+"#xTense .tn-acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}"
+"#xTense .tn-fshint{display:block;width:100%;margin:0 0 12px;padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:rgba(0,178,202,.10);color:var(--text);font:700 17.5px/1.35 var(--body);text-align:center;cursor:pointer}#xTense .tn-fshint span{color:var(--accent);margin-right:6px}#xTense .tn-fshint:hover{background:var(--accent);color:var(--accent-ink)}#xTense .tn-fshint:hover span{color:inherit}#xTense .tn-arena.tn-full .tn-fshint{display:none}@media (max-width:720px){#xTense .tn-fshint{font-size:16px}}"
+"#xTense .tn-fsbar{display:none}#xTense .tn-arena:not(.tn-full):not(:has(.tn-start)) .tn-fsbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;margin:14px 0 0;padding-top:12px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)}#xTense .tn-arena.tn-full .tn-fsbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;width:100%;max-width:1120px;margin:14px auto 0;font-size:12.5px;color:var(--muted)}#xTense .tn-fsbar label{font:600 11px var(--display);letter-spacing:.1em;text-transform:uppercase}#xTense select.tn-mini{width:auto;max-width:min(340px,80vw);min-height:36px;font-size:13.5px;padding:0 8px;background:transparent;color:var(--muted);border-color:var(--line);opacity:.8}#xTense select.tn-mini:hover,#xTense select.tn-mini:focus{opacity:1;color:var(--text);border-color:var(--accent)}#xTense select.tn-mini option,#xTense select.tn-mini optgroup{background:var(--surface);color:var(--text)}#xTense .tn-fsnote{color:var(--tn-gold);min-width:0}"
+"#xTense .tn-fsexit{display:none}#xTense .tn-arena.tn-full .tn-fsexit{display:inline-flex;align-items:center;gap:8px;position:fixed;top:12px;right:14px;z-index:8;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid var(--accent);background:var(--surface);color:var(--text);font:700 15px var(--body);cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)}#xTense .tn-fsexit span{color:var(--accent);font-size:17px}#xTense .tn-fsexit kbd{font:500 12px var(--mono);padding:2px 7px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--muted)}#xTense .tn-fsexit:hover{background:var(--accent);color:var(--accent-ink)}#xTense .tn-fsexit:hover span{color:inherit}#xTense .tn-arena.tn-full{padding-top:68px!important}#xTense .tn-arena.tn-full .tn-stage [data-full]{display:none}@media (max-width:720px){#xTense .tn-fsexit kbd{display:none}}"
+"#xTense .tn-link{background:none;border:0;padding:6px 4px;margin-top:4px;color:var(--accent);font:500 14px var(--body);text-decoration:underline;text-underline-offset:3px;cursor:pointer}"
+"#xTense .tn-hints{display:grid;gap:6px;margin-top:10px}#xTense .tn-hints .tn-hint{margin:0}#xTense .tn-hint i{font:600 11px var(--display);font-style:normal;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:2px}#xTense .tn-hint .tn-m{font-family:var(--mono);overflow-wrap:anywhere}"
+"#xTense .tn-fb.tn-show{border-left-color:var(--muted)}#xTense .tn-fb.tn-show h3{color:var(--text)}#xTense .tn-line.tn-shown{border-color:var(--muted);box-shadow:none}"
+"#xTense .tn-hint{margin:10px 0 0;padding:10px 12px;border-radius:10px;border-left:4px solid var(--tn-gold);background:var(--bg);font-size:14.5px;color:var(--text)}"
+"#xTense .tn-hint b{color:var(--tn-gold);font-family:var(--mono);font-weight:500}"
+"#xTense .tn-fb{margin-top:14px;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line);border-left:4px solid var(--ok)}"
+"#xTense .tn-fb.tn-alt{border-left-color:var(--accent)}#xTense .tn-fb.tn-typo{border-left-color:var(--tn-gold)}#xTense .tn-fb.tn-bad{border-left-color:var(--tn-bad)}"
+"#xTense .tn-fb h3{margin:0 0 6px;font:700 clamp(18px,3vw,22px) var(--display);color:var(--ok)}"
+"#xTense .tn-fb.tn-alt h3{color:var(--accent)}#xTense .tn-fb.tn-typo h3{color:var(--tn-gold)}#xTense .tn-fb.tn-bad h3{color:var(--tn-bad)}"
+"#xTense .tn-fb h3 small{font:600 .62em var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-left:10px}"
+"#xTense .tn-fb p{margin:6px 0 0;font-size:15px}"
+"#xTense .tn-fb p .tn-k{display:inline-block;min-width:150px;font:600 12px var(--display);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}"
+"#xTense .tn-fb .tn-m{font-family:var(--mono);overflow-wrap:anywhere}"
+"#xTense .tn-fb .tn-x{color:var(--tn-bad);text-decoration:underline wavy;text-underline-offset:3px}"
+"#xTense .tn-fb .tn-y{color:var(--ok);font-weight:600}"
+"#xTense .tn-fb ul{margin:8px 0 0;padding-left:20px;font-size:14.5px;color:var(--text)}#xTense .tn-fb li{margin:3px 0}#xTense .tn-fb li b{color:var(--accent);font-weight:600}"
+"#xTense .tn-next{margin:12px 0 0;font-size:13px;color:var(--muted)}#xTense .tn-next kbd{font:500 12px var(--mono);padding:2px 6px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--text)}"
+"#xTense .tn-float{position:absolute;right:16px;top:-8px;z-index:3;pointer-events:none;white-space:nowrap;font:700 clamp(20px,3.6vw,30px) var(--display);color:var(--tn-gold);text-shadow:0 0 18px rgba(255,209,102,.55);animation:tnFloat 1.1s ease-out forwards}"
+"#xTense .tn-float small{font:600 .55em var(--display);letter-spacing:.12em;color:var(--ok);margin-left:.6em}"
+"#xTense .tn-res h2{font:700 clamp(22px,4vw,32px)/1.15 var(--display);margin:0 0 6px}#xTense .tn-res h2 span{color:var(--accent)}"
+"#xTense .tn-msg{margin:0 0 14px;font-size:16px;max-width:70ch}"
+"#xTense .tn-big{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}"
+"#xTense .tn-xp{margin-top:16px}"
+"#xTense .tn-pbar{height:10px;margin:8px 0;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden}"
+"#xTense .tn-pbar i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .5s}"
+"#xTense .tn-psub{margin:0;font-size:13.5px;color:var(--muted)}#xTense .tn-psub b{color:var(--text);font-weight:600}"
+"#xTense h3.tn-h3{font:600 14px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:22px 0 8px}"
+"#xTense .tn-again{margin:0;padding:0;list-style:none;display:grid;gap:8px}"
+"#xTense .tn-again li{padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);font-size:13.5px;color:var(--muted);min-width:0;overflow-wrap:anywhere}"
+"#xTense .tn-again li b{display:block;font:500 15.5px var(--mono);color:var(--text)}#xTense .tn-again li em{font-style:normal;color:var(--tn-bad);font-family:var(--mono)}"
+"#xTense .tn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}"
+"#xTense .tn-tcard{display:block;width:100%;text-align:left;padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);color:var(--text);cursor:pointer;font:500 14px var(--body);min-width:0}"
+"#xTense .tn-tcard:hover{border-color:var(--accent)}"
+"#xTense .tn-tcard[aria-pressed=true]{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xTense .tn-tcard .tn-st{float:right;letter-spacing:2px;color:var(--tn-gold);font-size:13px}#xTense .tn-tcard .tn-st u{text-decoration:none;color:var(--line)}"
+"#xTense .tn-tcard small{display:block;margin-top:3px;font:500 12px var(--mono);color:var(--muted)}"
+"#xTense .tn-tcard .tn-mb{display:block;height:4px;margin-top:7px;border-radius:4px;background:var(--line);overflow:hidden}#xTense .tn-tcard .tn-mb i{display:block;height:100%;background:var(--ok)}"
+"#xTense .tn-more>summary{cursor:pointer;font:600 12px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--accent);min-height:36px;display:flex;align-items:center;gap:8px;list-style:none}"
+"#xTense .tn-more>summary::-webkit-details-marker{display:none}#xTense .tn-more>summary::before{content:'+';font:500 16px var(--mono)}#xTense .tn-more[open]>summary::before{content:'–'}"
+"#xTense .tn-sheet{margin-top:10px;overflow-x:auto}"
+"#xTense .tn-sheet table{width:100%;border-collapse:collapse;font-size:14px;min-width:520px}"
+"#xTense .tn-sheet th,#xTense .tn-sheet td{text-align:left;padding:8px 10px;border-top:1px solid var(--line);vertical-align:top}"
+"#xTense .tn-sheet th{font:600 12px var(--display);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);white-space:nowrap}"
+"#xTense .tn-sheet td.tn-m{font-family:var(--mono);font-size:13.5px}"
+"#xTense .tn-arena.tn-full{position:fixed;inset:0;z-index:1000;margin:0;background:radial-gradient(1200px 600px at 50% 0%,#0f2230 0%,var(--bg) 70%);overflow:auto;padding:clamp(10px,3vh,30px) clamp(8px,2vw,28px);display:flex;flex-direction:column}"
+"#xTense .tn-arena.tn-full .tn-fx{position:fixed}"
+"#xTense .tn-arena.tn-full .tn-stage,#xTense .tn-arena.tn-full .tn-res{width:100%;max-width:1120px;margin:auto auto 0}#xTense .tn-arena.tn-full .tn-fsbar{margin-bottom:auto}"
+"#xTense .tn-arena.tn-full .tn-stage{background:transparent;border-color:transparent}"
+"#xTense .tn-arena.tn-full .tn-sent,#xTense .tn-arena.tn-full input.tn-inp{font-size:clamp(17px,2.4vw,24px)}"
+"#xTense .tn-arena.tn-full .tn-line{padding:16px 18px}"
+"@keyframes tnWin{0%{box-shadow:0 0 0 0 rgba(61,220,151,0)}30%{box-shadow:0 0 0 3px rgba(61,220,151,.55),0 0 46px rgba(0,178,202,.45)}100%{box-shadow:0 0 26px rgba(61,220,151,.2)}}"
+"@keyframes tnShake{0%,100%{transform:translateX(0)}30%{transform:translateX(-5px)}70%{transform:translateX(5px)}}"
+"@keyframes tnFloat{0%{opacity:0;transform:translateY(14px) scale(.7)}18%{opacity:1;transform:translateY(0) scale(1.12)}100%{opacity:0;transform:translateY(-46px) scale(1)}}"
+"@keyframes tnBump{0%{transform:scale(1)}40%{transform:scale(1.28)}100%{transform:scale(1)}}"
+"@media (max-width:720px){#xTense .tn-line{grid-template-columns:1fr;padding:10px}#xTense .tn-de{grid-column:1}#xTense .tn-stats,#xTense .tn-big{grid-template-columns:repeat(2,1fr)}#xTense .tn-card,#xTense .tn-stage{padding:12px}#xTense .tn-fb p .tn-k{display:block;min-width:0}#xTense .tn-tools{margin-left:0}#xTense select.tn-sel{width:100%}#xTense .tn-f{width:100%}}"
+"@media (prefers-reduced-motion:reduce){#xTense .tn-line.tn-win,#xTense .tn-line.tn-shake,#xTense .tn-stat.tn-bump b{animation:none}#xTense .tn-float{display:none}#xTense .tn-bar i,#xTense .tn-pbar i{transition:none}}";

/* ---------- Effekte ---------- */
function beep(kind){
  if(!S.sound) return;
  try{
    if(!AC){ var C=window.AudioContext||window.webkitAudioContext; if(C) AC=new C(); }
    if(!AC) return; if(AC.state==="suspended") AC.resume();
    var seq=kind==="ok"?[[660,0],[880,.09]]:kind==="fan"?[[523,0],[659,.1],[784,.2],[1047,.32]]:[[220,0],[180,.12]];
    seq.forEach(function(n){ var o=AC.createOscillator(), g=AC.createGain(), t=AC.currentTime+n[1]; o.type=kind==="bad"?"sawtooth":"triangle"; o.frequency.value=n[0];
      g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.12,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.22); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+.25); });
  }catch(e){}
}
function burst(n,fromEl){
  if(reduced()||!FX.c) return;
  var r=el.arena.getBoundingClientRect(), b=(fromEl||el.arena).getBoundingClientRect();
  FX.c.width=r.width; FX.c.height=r.height; if(!FX.ctx) FX.ctx=FX.c.getContext("2d");
  var x=b.left-r.left+b.width/2, y=b.top-r.top+b.height/2;
  for(var i=0;i<n;i++){ var a=Math.random()*Math.PI*2, v=3+Math.random()*7; FX.p.push({x:x+(Math.random()-.5)*b.width*.6,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,l:1,s:3+Math.random()*4,c:pick(FXC),r:Math.random()*6}); }
  if(!FX.raf) FX.raf=requestAnimationFrame(tick);
}
function tick(){
  var c=FX.ctx; c.clearRect(0,0,FX.c.width,FX.c.height);
  FX.p=FX.p.filter(function(p){ p.x+=p.vx; p.y+=p.vy; p.vy+=.32; p.vx*=.985; p.l-=.016; p.r+=.2; if(p.l<=0) return false;
    c.save(); c.globalAlpha=Math.max(0,p.l); c.translate(p.x,p.y); c.rotate(p.r); c.fillStyle=p.c; c.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6); c.restore(); return true; });
  FX.raf=FX.p.length?requestAnimationFrame(tick):0;
}
function setFull(on){
  isFull=!!on; el.arena.classList.toggle("tn-full",isFull); document.documentElement.style.overflow=isFull?"hidden":"";
  try{
    if(isFull){ var rq=el.arena.requestFullscreen||el.arena.webkitRequestFullscreen; if(rq){ var pr=rq.call(el.arena); if(pr&&pr.catch) pr.catch(function(){}); } }
    else if(document.fullscreenElement||document.webkitFullscreenElement){ var ex=document.exitFullscreen||document.webkitExitFullscreen; if(ex) ex.call(document); }
  }catch(e){}
  root.querySelectorAll("[data-full]").forEach(function(b){ b.setAttribute("aria-pressed",isFull?"true":"false"); b.textContent=isFull?"Vollbild beenden":"Vollbild"; });
}

/* ---------- Aufgaben ---------- */
function tensePool(){
  if(S.tense==="mix") return TENSES.map(function(t){ return t.id; });
  if(S.tense==="mixa") return TENSES.filter(function(t){ return t.v==="a"; }).map(function(t){ return t.id; });
  if(S.tense==="mixp") return TENSES.filter(function(t){ return t.v==="p"; }).map(function(t){ return t.id; });
  return [S.tense];
}
function itemPool(){
  var out=[]; LFS.forEach(function(l){ if(S.lf!=="all"&&S.lf!==l[0]) return; BANK[l[0]].forEach(function(it){ out.push({it:it,lf:l[0]}); }); });
  return out;
}
/* Gelöste Fragen (geloest.js): eine Frage = der gesuchte Satz. Jede gibt nur einmal Punkte; gelöste Sätze werden möglichst nicht mehr gestellt (all = Sofa-Modus, dort egal). */
function DN(){ return window.GWDone; }
function tnId(t){ return DN().id("tn "+t.form,t.ans.text); }
function makeTasks(n,all){
  var items=shuffle(itemPool()), tp=tensePool(), tq=shuffle(tp.slice()), tasks=[], lastForm="";
  for(var i=0;i<n;i++){
    var x=items[i%items.length]; if(i&&i%items.length===0) shuffle(items);
    if(!tq.length) tq=shuffle(tp.slice());
    var tid=tq.pop(), form=S.blank==="rnd"?pick(FORMS):S.blank;
    if(S.blank==="rnd"&&form===lastForm&&Math.random()<.6) form=pick(FORMS.filter(function(f){ return f!==lastForm; }));
    lastForm=form;
    var tk=mkTask(x.it,x.lf,tid,form,pick(TIMES[TBY[tid].b])), tries=0;
    while(!all&&DN()&&DN().has(tnId(tk))&&tries++<30){ x=pick(items); tid=pick(tp); tk=mkTask(x.it,x.lf,tid,form,pick(TIMES[TBY[tid].b])); }
    tasks.push(tk);
  }
  return tasks;
}
function mkTask(item,lf,tid,form,time){
  var o={item:item,lf:lf,tid:tid,form:form,time:time,s:{}};
  FORMS.forEach(function(f){ o.s[f]=gen(item,tid,f,time); });
  o.ans=o.s[form];
  return o;
}

/* ---------- Deutsche Sätze: nach jeder geprüften Antwort kursiv unter allen drei Sätzen ---------- */
var DE=null, DES=0;
function loadDe(){
  if(DES) return; DES=1;
  fetch("tense-de.json").then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).then(function(x){ DE=x; if(R&&R.state==="fb") paintDe(); }).catch(function(){ DES=0; });
}
function deOf(t,f){ return DE?tenseDe(DE,t.lf,BANK[t.lf].indexOf(t.item),t.tid,f,t.time):""; }
function paintDe(){
  var t=R.tasks[R.i];
  el.stage.querySelectorAll(".tn-lines .tn-line").forEach(function(l){
    var x=deOf(t,l.getAttribute("data-f")); if(!x||l.querySelector(".tn-de")) return;
    var p=document.createElement("p"); p.className="tn-de"; p.lang="de"; p.textContent=x; l.appendChild(p);
  });
}

/* ---------- Aufbau ---------- */
function build(){
  if(!document.getElementById("tnCss")){ var st=document.createElement("style"); st.id="tnCss"; st.textContent=CSS; document.head.appendChild(st); }
  var opt='<option value="mix">🎲 Alle Zeitformen gemischt (Aktiv und Passiv)</option><option value="mixa">🎲 Alle Aktiv-Zeitformen gemischt</option><option value="mixp">🎲 Alle Passiv-Zeitformen gemischt</option>';
  opt+='<optgroup label="Aktiv (Active Voice)">'+TENSES.filter(function(t){ return t.v==="a"; }).map(function(t){ return '<option value="'+t.id+'">'+esc(t.n)+'</option>'; }).join("")+'</optgroup>';
  opt+='<optgroup label="Passiv (Passive Voice)">'+TENSES.filter(function(t){ return t.v==="p"; }).map(function(t){ return '<option value="'+t.id+'">'+esc(t.n)+' · Passiv</option>'; }).join("")+'</optgroup>';
  var lfo='<option value="all">Alle Lernfelder gemischt</option>'+LFS.map(function(l){ return '<option value="'+l[0]+'">'+esc(l[0]+" · "+l[1])+'</option>'; }).join("");
  function seg(key,opts){ return '<div class="tn-seg" data-seg="'+key+'">'+opts.map(function(o){ return '<button type="button" data-v="'+o[0]+'">'+o[1]+'</button>'; }).join("")+'</div>'; }
  root.innerHTML=''
  +'<div class="tn-arena" id="tnArena"><canvas class="tn-fx" aria-hidden="true"></canvas><button type="button" class="tn-fsexit" data-act="fulloff"><span aria-hidden="true">✕</span> Vollbild beenden <kbd>Esc</kbd></button><button type="button" class="tn-fshint" data-act="fullon"><span aria-hidden="true">⛶</span> Tipp: Wechsle in den Vollbildmodus. Dort hast du mehr Platz und kannst dich ganz auf die Sätze konzentrieren.</button><div class="tn-stage" id="tnStage"></div><div class="tn-fsbar"><label for="tnTenseFs">Zeitform</label><select class="tn-sel tn-mini" id="tnTenseFs">'+opt+'</select><label for="tnLfFs">Lernfeld</label><select class="tn-sel tn-mini" id="tnLfFs">'+lfo+'</select>'+RB(1)+'<span class="tn-fsnote" id="tnFsNote" aria-live="polite"></span></div></div>'
  +'<div class="tn-card" id="tnSetCard" style="margin-top:16px;scroll-margin-top:84px"><h3 class="tn-h3" style="margin-top:0">Einstellungen: Zeitform und Lernfeld</h3><div class="tn-set">'
  +  '<div class="tn-row">'
  +    '<div class="tn-f"><label class="tn-lab" for="tnTense">Zeitform wählen</label><select class="tn-sel tn-main" id="tnTense">'+opt+'</select></div>'
  +    '<div class="tn-f"><label class="tn-lab" for="tnLf">Lernfeld (Wortschatz der Sätze)</label><select class="tn-sel" id="tnLf">'+lfo+'</select></div>'
  +  '</div>'
  +  '<div class="tn-row">'
  +    '<div class="tn-f"><span class="tn-lab">Welcher Satz fehlt?</span>'+seg("blank",[["rnd","Zufall"],["q","Frage"],["pos","Positiv"],["neg","Negativ"]])+'</div>'
  +    '<div class="tn-f"><span class="tn-lab">Spielart</span>'+seg("mode",[["type","Tippen"],["tiles","Bausteine"]])+'</div>'
  +    '<div class="tn-f"><span class="tn-lab">Sätze pro Runde</span>'+seg("count",[["5","5"],["10","10"],["15","15"]])+'</div>'
  +  '</div>'
  +  '<p class="tn-info" id="tnInfo"></p>'
  +'</div></div>'
  +'<div class="tn-card" style="margin-top:16px"><h3 class="tn-h3" style="margin-top:0">Deine Zeitformen (antippen zum Üben)</h3><div class="tn-grid" id="tnGrid"></div>'
  +  '<details class="tn-more" id="tnSave" style="margin-top:14px"><summary>Fortschritt sichern, auf ein anderes Gerät übertragen oder löschen</summary><div data-gwp="tn"></div></details></div>'
  +'<div class="tn-card" style="margin-top:16px"><details class="tn-more" id="tnSheetBox"><summary>Spickzettel: So wird die gewählte Zeitform gebildet</summary><div id="tnSheet"></div></details></div>';
  el.arena=root.querySelector("#tnArena"); el.stage=root.querySelector("#tnStage"); FX.c=root.querySelector(".tn-fx");
  el.tense=root.querySelector("#tnTense"); el.lf=root.querySelector("#tnLf"); el.info=root.querySelector("#tnInfo");
  el.grid=root.querySelector("#tnGrid"); el.sheet=root.querySelector("#tnSheet");
  el.tense.value=S.tense; if(el.tense.value!==S.tense){ S.tense="a_ps"; el.tense.value=S.tense; }
  el.lf.value=S.lf; if(el.lf.value!==S.lf){ S.lf="all"; el.lf.value="all"; }
  el.tenseFs=root.querySelector("#tnTenseFs"); el.lfFs=root.querySelector("#tnLfFs"); el.fsNote=root.querySelector("#tnFsNote");
  el.tenseFs.addEventListener("change",function(){ S.tense=el.tenseFs.value; liveChange(); });
  el.lfFs.addEventListener("change",function(){ S.lf=el.lfFs.value; liveChange(); });
  el.tense.addEventListener("change",function(){ S.tense=el.tense.value; liveChange(); });
  el.lf.addEventListener("change",function(){ S.lf=el.lf.value; liveChange(); });
  root.querySelectorAll(".tn-seg").forEach(function(sg){ sg.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; var k=sg.getAttribute("data-seg"); S[k]=k==="count"?parseInt(b.getAttribute("data-v"),10):b.getAttribute("data-v"); settingsChanged(); }); });
  el.grid.addEventListener("click",function(e){ var b=e.target.closest("[data-t]"); if(!b) return; S.tense=b.getAttribute("data-t"); el.tense.value=S.tense; settingsChanged(); startRound(); el.arena.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); });
  el.arena.addEventListener("click",onArenaClick);
  document.addEventListener("keydown",onKey);
  document.addEventListener("fullscreenchange",function(){ if(isFull&&!document.fullscreenElement) setFull(false); });
  window.addEventListener("hashchange",function(){ if(isFull&&location.hash.slice(1).split("?")[0]!==ROUTE) setFull(false); });
  paintSettings(); paintStart(); paintProgress(); paintSheet();
}
/* Würfel (wuerfel.js): zufällige Auswahl, bevorzugt mit offenen Fragen. In einer laufenden Runde werden die restlichen Fragen getauscht, sonst startet sofort eine Runde. */
function RB(m){ return window.GWRoll?window.GWRoll.btn({cls:m?"":"tn-btn",mini:!!m,label:"Zufällige Zeitform",title:"Würfeln: eine zufällige Zeitform üben"}):""; }
function roll(b){
  var G=window.GWRoll; if(!G) return;
  var v=G.pick("tn",G.vals(el.tense,function(v){ return /^mix/.test(v); }),S.tense,function(v){ return true; }); if(v==null) return;
  S.tense=v; G.spin(b);
  if(R&&!R.done&&!(sofaOn())){ liveChange(); return; }
  el.tense.value=S.tense; settingsChanged(); if(!(sofaOn())) startRound();
}
function settingsChanged(){
  save(SET_KEY,S); paintSettings(); paintSheet(); paintProgress();
  if(sofaOn()){ sofaGo(); return; }
  if(R&&!R.done){ R=null; }
  paintStart();
}
/* Wechsel mitten im Spiel (Vollbild): Punkte bleiben, die restlichen Sätze der Runde werden neu erzeugt. */
function liveChange(){
  el.tense.value=S.tense; el.lf.value=S.lf; save(SET_KEY,S); paintSettings(); paintSheet(); paintProgress();
  if(sofaOn()){ sofaGo(); return; }
  var note="";
  if(R&&!R.done){
    var busy=R.state==="fb"||R.hints>0, from=R.i+(busy?1:0), rest=R.tasks.length-from;
    if(rest>0) R.tasks=R.tasks.slice(0,from).concat(makeTasks(rest));
    if(!busy) paintTask(); else note=rest>0?"Gilt ab dem nächsten Satz.":"Gilt ab der nächsten Runde.";
  } else paintStart();
  el.fsNote.textContent=note; if(note) setTimeout(function(){ if(el.fsNote.textContent===note) el.fsNote.textContent=""; },4000);
}
function paintSettings(){
  if(el.tenseFs){ el.tenseFs.value=S.tense; el.lfFs.value=S.lf; }
  root.querySelectorAll(".tn-seg").forEach(function(sg){ var k=sg.getAttribute("data-seg"); sg.querySelectorAll("button").forEach(function(b){ b.setAttribute("aria-pressed",String(S[k])===b.getAttribute("data-v")?"true":"false"); }); });
  var n=itemPool().length, tp=tensePool().length;
  el.info.innerHTML="<b>"+n+" Lernfeld-Sätze</b> × <b>"+tp+" "+(tp===1?"Zeitform":"Zeitformen")+"</b> × 3 Satzarten. "+(S.mode==="tiles"?"Bausteine: Baue den Satz aus Wörtern zusammen (gut fürs Handy, 60 % der Punkte).":"Tippen: Schreibe den fehlenden Satz selbst (volle Punkte).")+" Bei jedem Satz gibt es drei Tipps und den Knopf „Lösung zeigen“. Nach einer falschen Antwort siehst du deinen Satz und den richtigen Satz.";
}
function demoLines(task,gapForm){
  return FORMS.map(function(f){ return '<div class="tn-line'+(f===gapForm?" tn-gap":"")+'" data-f="'+f+'"><span class="tn-kind"><i>'+FORM_IC[f]+'</i>'+FORM_DE[f]+'</span><span class="tn-sent">'+(f===gapForm?'<span style="color:var(--muted)">________________</span>':esc(task.s[f].text))+'</span></div>'; }).join("");
}
/* Spielwelt über der Aufgabe: gamescenes.js */
function SC(e,d){ if(window.GWScene) window.GWScene.on("tn",e,d); }
function paintStart(){
  SC("idle",el.stage);
  var tid=tensePool()[0], demo=mkTask(BANK.LF4[1],"LF4",tid,"neg",TIMES[TBY[tid].b][0]);
  var name=S.tense==="mix"?"alle Zeitformen":S.tense==="mixa"?"alle Aktiv-Zeitformen":S.tense==="mixp"?"alle Passiv-Zeitformen":tenseLabel(S.tense);
  el.stage.innerHTML='<div class="tn-start"><h2>Zeit<span>formen</span></h2>'
  +'<p>Du siehst drei zusammengehörige Sätze: <b>Frage</b>, <b>positiver Satz</b> und <b>negativer Satz</b>. Einer fehlt. Ergänze ihn in der richtigen Zeitform, sammle Punkte und baue eine Serie auf. Wenn du nicht weiterkommst, helfen dir <b>drei Tipps</b>, oder du lässt dir die <b>Lösung zeigen</b>. Keine Lust zu tippen? Im <b>Sofa-Modus</b> laufen die Sätze von selbst. Unsicher bei der Zeitform? Lies vor dem Start die <b>Erklärung</b> (Englisch und Deutsch, mit Beispielen aus dem IT-Alltag).</p>'
  +'<div class="tn-demo" aria-label="Beispiel">'+demoLines(demo,"neg")+'</div>'
  +'<p style="margin-bottom:14px">Gewählt: <b>'+esc(name)+'</b> · '+(S.lf==="all"?"alle Lernfelder":esc(S.lf))+' · '+S.count+' Sätze<br><button type="button" class="tn-link" data-act="menu">Zeitform oder Lernfeld ändern ↓</button></p>'
  +'<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center"><button type="button" class="tn-btn tn-go" data-act="start">Runde starten</button>'+RB()+''+(TBY[S.tense]?exLink(S.tense,"tn-btn tn-exb tn-exs","📖 Erklärung lesen"):'')+'<button type="button" class="tn-btn" data-act="sofa" title="'+((window.GWSofa&&window.GWSofa.tip)||"")+'">🛋 Sofa-Modus</button><button type="button" class="tn-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="tn-btn" data-act="sound" aria-pressed="'+(S.sound?"true":"false")+'">Ton: '+(S.sound?"an":"aus")+'</button></div>'
  +(TBY[S.tense]?'':'<details class="tn-exmix"><summary>📖 Vor dem Start: Erklärung zu einer Zeitform lesen</summary><div>'+tensePool().map(function(id){ return exLink(id,"tn-btn",esc(tenseLabel(id))); }).join("")+'</div></details>')+'</div>';
}
function startRound(tasks){
  if(SOFA) SOFA.stop();
  R={tasks:tasks||makeTasks(S.count),i:0,score:0,streak:0,best:0,ok:0,miss:[],hints:0,state:"ask",done:false,mode:S.mode};
  loadDe(); SC("start",R.tasks.length); paintTask();
}
function statHtml(){
  var lv=level(P.xp+R.score);
  return '<div class="tn-stats"><div class="tn-stat" id="tnS1"><b>'+nf(R.score)+'</b><span>Punkte</span></div><div class="tn-stat'+(R.streak>=3?" tn-hot":"")+'" id="tnS2"><b>'+R.streak+(R.streak>=3?" 🔥":"")+'</b><span>Serie</span></div><div class="tn-stat"><b>'+R.ok+' / '+R.i+'</b><span>Richtig</span></div><div class="tn-stat"><b style="font-size:clamp(14px,2.6vw,19px);line-height:1.5">'+esc(lv.name)+'</b><span>Level</span></div></div>';
}
function paintTask(){
  SC("ask");
  var t=R.tasks[R.i], tn=TBY[t.tid]; R.state="ask"; R.hints=0; R.counted=false; R.built=[];
  var h='<div class="tn-top"><span class="tn-badge">'+esc(tn.n)+'</span><span class="tn-badge">'+(tn.v==="p"?"Passiv":"Aktiv")+'</span><span class="tn-badge tn-lf">'+esc(t.lf)+'</span>'
  +'<span class="tn-prog">Satz '+(R.i+1)+' / '+R.tasks.length+'</span><div class="tn-bar"><i style="width:'+(R.i/R.tasks.length*100)+'%"></i></div>'
  +'<div class="tn-tools"><button type="button" class="tn-btn" data-act="sound" aria-pressed="'+(S.sound?"true":"false")+'">Ton: '+(S.sound?"an":"aus")+'</button><button type="button" class="tn-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="tn-btn" data-act="quit">Runde beenden</button></div></div>'
  +statHtml()
  +'<p class="tn-task">Ergänze den fehlenden Satz ('+FORM_DE[t.form]+') im <b>'+esc(tn.n)+'</b>'+(tn.v==="p"?" <b>Passiv</b>":"")+'.</p><div class="tn-lines">';
  FORMS.forEach(function(f){
    if(f!==t.form){ h+='<div class="tn-line" data-f="'+f+'"><span class="tn-kind"><i>'+FORM_IC[f]+'</i>'+FORM_DE[f]+'</span><span class="tn-sent">'+esc(t.s[f].text)+'</span></div>'; return; }
    h+='<div class="tn-line tn-gap" data-f="'+f+'" id="tnGap"><label class="tn-kind" for="tnInp"><i>'+FORM_IC[f]+'</i>'+FORM_DE[f]+'</label>';
    if(R.mode==="tiles") h+='<div class="tn-built" id="tnBuilt" aria-label="Dein Satz"></div><div class="tn-bank" id="tnBank"></div>';
    else h+='<input class="tn-inp" id="tnInp" type="text" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Schreibe hier den fehlenden Satz …">';
    h+='</div>';
  });
  h+='</div><div id="tnHint"></div><div class="tn-acts" id="tnActs"><button type="button" class="tn-btn tn-go" data-act="check">Prüfen</button><button type="button" class="tn-btn" data-act="hint">Tipp 1 von 3</button><button type="button" class="tn-btn" data-act="reveal">Lösung zeigen</button>'+(R.mode==="tiles"?'<button type="button" class="tn-btn" data-act="clear">Leeren</button>':'')+exLink(t.tid,"tn-btn tn-exb")+'</div><div id="tnFb" aria-live="polite"></div>';
  el.stage.innerHTML=h;
  if(R.mode==="tiles") paintTiles(t); else { var inp=el.stage.querySelector("#tnInp"); try{ inp.focus({preventScroll:true}); }catch(e){} }
}
function paintTiles(t){
  if(!R.tiles||R.tilesFor!==R.i){
    var words=t.ans.chunks.slice(), f=forms(t.item[2]), have={}, extra=[];
    words.forEach(function(w){ have[w]=1; });
    shuffle(["do","does","did","is","are","was","were","has","have","had","been","being","be","will","not","going","to"].concat(f.b.split(" ")[0],f.s.split(" ")[0],f.past.split(" ")[0],f.pp.split(" ")[0],f.ing.split(" ")[0])).forEach(function(w){ if(!have[w]&&extra.length<4){ have[w]=1; extra.push(w); } });
    R.tiles=shuffle(words.concat(extra)).map(function(w,i){ return {w:w,i:i}; }); R.tilesFor=R.i;
  }
  var used={}; R.built.forEach(function(i){ used[i]=1; });
  el.stage.querySelector("#tnBuilt").innerHTML=R.built.map(function(i,k){ return '<button type="button" class="tn-tile" data-un="'+k+'">'+esc(R.tiles[i].w)+'</button>'; }).join("");
  el.stage.querySelector("#tnBank").innerHTML=R.tiles.map(function(x){ return '<button type="button" class="tn-tile" data-ti="'+x.i+'"'+(used[x.i]?" disabled":"")+'>'+esc(x.w)+'</button>'; }).join("");
}
function showHint(){
  if(!R||R.state!=="ask"||R.hints>=3) return;
  var t=R.tasks[R.i], tn=TBY[t.tid], ch=t.ans.chunks, n=ch.length, si=t.form==="q"?1:0, h="";
  R.hints++;
  var vw=[], skel=ch.map(function(c,i){ if(i===si||i>=n-2) return esc(c); vw.push(c); return '<b>'+esc(c.charAt(0))+'</b>'+new Array(c.length).join("_"); }).join(" ");
  skel=skel.charAt(0)==="<"?skel.replace(/^<b>(.)/,function(m,c){ return "<b>"+c.toUpperCase(); }):cap(skel);
  h+='<p class="tn-hint"><i>Tipp 1 · Bauplan</i><b>'+esc(formula(t.tid,t.form))+'</b><br>'+esc(INFO[tn.b].use)+'</p>';
  if(R.hints>=2) h+='<p class="tn-hint"><i>Tipp 2 · Diese Wörter brauchst du für das Verb</i><b>'+vw.slice().sort().map(esc).join(" · ")+'</b> ('+vw.length+(vw.length===1?" Wort":" Wörter")+', hier alphabetisch sortiert)</p>';
  if(R.hints>=3) h+='<p class="tn-hint"><i>Tipp 3 · Satzgerüst mit Anfangsbuchstaben</i><span class="tn-m">'+skel+(t.form==="q"?"?":".")+'</span></p>';
  el.stage.querySelector("#tnHint").innerHTML='<div class="tn-hints">'+h+'</div>';
  var b=el.stage.querySelector("[data-act=hint]"); if(b){ if(R.hints>=3){ b.disabled=true; b.textContent="Alle Tipps gezeigt"; } else b.textContent="Tipp "+(R.hints+1)+" von 3"; }
  var inp=el.stage.querySelector("#tnInp"); if(inp) try{ inp.focus({preventScroll:true}); }catch(e){}
}
function diffHtml(raw,exp){
  var a=String(raw).trim().split(/\s+/), b=exp.split(" "), d=lcsDiff(a.map(function(w){ return norm(w); }),b.map(function(w){ return norm(w); }));
  return [a.map(function(w,i){ return d[0][i]?'<span class="tn-x">'+esc(w)+'</span>':esc(w); }).join(" "), b.map(function(w,i){ return d[1][i]?'<span class="tn-y">'+esc(w)+'</span>':esc(w); }).join(" ")];
}
function countTask(t,firstOk){ if(R.counted) return; R.counted=true; var rec=P.t[t.tid]||(P.t[t.tid]={ok:0,n:0}); rec.n++; if(firstOk) rec.ok++; saveProg(); }
function refreshStats(solved){
  var st=el.stage.querySelector(".tn-stats"); if(st){ if(solved) R.i++; st.outerHTML=statHtml(); if(solved) R.i--; }
}
function submit(){
  if(!R||R.state!=="ask") return;
  var t=R.tasks[R.i], raw, gap=el.stage.querySelector("#tnGap"), fb=el.stage.querySelector("#tnFb");
  if(R.mode==="tiles"){ raw=R.built.map(function(i){ return R.tiles[i].w; }).join(" "); if(raw) raw=cap(raw)+(t.form==="q"?"?":"."); }
  else raw=el.stage.querySelector("#tnInp").value;
  function shake(){ gap.classList.remove("tn-shake"); void gap.offsetWidth; gap.classList.add("tn-shake"); }
  if(!String(raw).trim()){ shake(); return; }
  var res=check(t,raw);
  if(res.cls==="bad"){
    /* Falsch: eigener Satz und richtiger Satz stehen untereinander, der Satz kommt bei „Fehler wiederholen“ noch einmal */
    R.miss.push({task:t,raw:raw}); R.streak=0; countTask(t,false);
    resolve(t,res,raw); shake(); beep("bad");
    return;
  }
  resolve(t,res,raw);
}
function reveal(){
  if(!R||R.state!=="ask") return;
  var t=R.tasks[R.i];
  R.miss.push({task:t,raw:""});
  R.streak=0; countTask(t,false);
  resolve(t,{cls:"show"},"");
}
function resolve(t,res,raw){
  var good=res.cls!=="show"&&res.cls!=="bad", pts=0, gap=el.stage.querySelector("#tnGap"), fb=el.stage.querySelector("#tnFb"), h="", tn=TBY[t.tid];
  R.state="fb";
  if(good){
    R.streak++; R.best=Math.max(R.best,R.streak);
    R.ok++; countTask(t,true);
    var mult=Math.min(2,1+(Math.max(1,R.streak)-1)*.1);
    pts=Math.round((res.cls==="typo"?70:100)*mult*[1,.8,.6,.4][R.hints]*(R.mode==="tiles"?.6:1)/5)*5; if(DN()&&!DN().add(tnId(t))) pts=0; R.score+=pts;
  }
  gap.classList.remove("tn-gap","tn-shake"); gap.classList.add(good?"tn-good":res.cls==="bad"?"tn-miss":"tn-shown"); if(good&&!reduced()) gap.classList.add("tn-win");
  gap.innerHTML='<span class="tn-kind"><i>'+FORM_IC[t.form]+'</i>'+FORM_DE[t.form]+'</span><span class="tn-sent tn-sol">'+esc(t.ans.text)+'</span>';
  paintDe();
  if(res.cls==="ok"){
    h='<div class="tn-fb"><h3>✅ Richtig <small>'+esc(pick(PRAISE))+'</small></h3><p><span class="tn-k">Dein Satz</span><span class="tn-m">'+esc(raw.trim())+'</span></p><p><span class="tn-k">Feedback</span>Sehr gut! Dein Satz ist grammatikalisch korrekt.'+(res.note?" "+esc(res.note):"")+'</p>';
  } else if(res.cls==="alt"){
    h='<div class="tn-fb tn-alt"><h3>🟢 Akzeptabel <small>'+esc(pick(PRAISE_ALT))+'</small></h3><p><span class="tn-k">Dein Satz</span><span class="tn-m">'+esc(raw.trim())+'</span></p><p><span class="tn-k">Feedback</span>Deine Antwort ist ebenfalls richtig, auch wenn sie etwas anders formuliert ist. '+esc(res.note||"")+'</p>';
  } else if(res.cls==="typo"){
    h='<div class="tn-fb tn-typo"><h3>🟡 Grammatik richtig <small>kleiner Tippfehler</small></h3><p><span class="tn-k">Dein Satz</span><span class="tn-m">'+diffHtml(raw,t.ans.text)[0]+'</span></p><p><span class="tn-k">Feedback</span>Die Zeitform stimmt. Achte auf die Schreibweise: '+res.typos.map(function(x){ return '<span class="tn-m tn-x">'+esc(x[0])+'</span> → <span class="tn-m tn-y">'+esc(x[1])+'</span>'; }).join(", ")+'.'+'</p>';
  } else if(res.cls==="bad"){
    var df=diffHtml(raw,t.ans.text);
    h='<div class="tn-fb tn-bad"><h3>❌ Noch nicht richtig</h3><p><span class="tn-k">Dein Satz</span><span class="tn-m">'+df[0]+'</span></p><p><span class="tn-k">Richtiger Satz</span><span class="tn-m">'+df[1]+'</span></p><p><span class="tn-k">Grammatiktipp</span></p><ul>'+tipFor(t,res,raw).map(function(x){ return "<li>"+x+"</li>"; }).join("")+'<li>Dieser Satz kommt am Ende bei „Fehler wiederholen“ noch einmal.</li></ul>';
  } else {
    h='<div class="tn-fb tn-show"><h3>👀 Lösung angezeigt</h3><p><span class="tn-k">Richtiger Satz</span><span class="tn-m tn-y">'+esc(t.ans.text)+'</span></p><p><span class="tn-k">Bauplan</span><span class="tn-m">'+esc(formula(t.tid,t.form))+'</span></p><ul><li>'+esc(INFO[tn.b].use)+'</li><li>Vergleiche den Satz mit den beiden anderen: Was ändert sich am Verb? Dieser Satz kommt am Ende bei „Fehler wiederholen“ noch einmal.</li></ul>';
  }
  var last=R.i===R.tasks.length-1;
  h+='<div class="tn-acts"><button type="button" class="tn-btn tn-go" data-act="next" id="tnNext">'+(last?"Ergebnis ansehen":"NEXT →")+'</button>'+exLink(t.tid,"tn-btn tn-exb")+'</div><p class="tn-next">Weiter mit <kbd>Enter</kbd>.</p></div>';
  fb.innerHTML=h;
  el.stage.querySelector("#tnActs").hidden=true; el.stage.querySelector("#tnHint").innerHTML="";
  refreshStats(true); SC("ans",good);
  var bar=el.stage.querySelector(".tn-bar i"); if(bar) bar.style.width=((R.i+1)/R.tasks.length*100)+"%";
  if(good){
    var s1=el.stage.querySelector("#tnS1"); if(s1) s1.classList.add("tn-bump");
    var fl=document.createElement("div"); fl.className="tn-float"; fl.innerHTML=(pts?"+"+pts:"schon gelöst")+(R.streak>=3?"<small>SERIE ×"+R.streak+"</small>":""); el.stage.querySelector(".tn-lines").appendChild(fl); setTimeout(function(){ if(fl.parentNode) fl.parentNode.removeChild(fl); },1150);
    burst(R.streak>=5?70:(R.streak>=3?46:26),gap); beep(R.streak>0&&R.streak%5===0?"fan":"ok");
  }
  var nb=el.stage.querySelector("#tnNext"); try{ nb.focus({preventScroll:true}); }catch(e){}
  if(!isFull){ var r=nb.getBoundingClientRect(); if(r.bottom>window.innerHeight) nb.scrollIntoView({block:"end",behavior:reduced()?"auto":"smooth"}); }
}
function next(){
  if(!R||R.state!=="fb") return;
  R.i++; if(R.i>=R.tasks.length) finish(); else paintTask();
}
function finish(){
  SC("fin");
  R.done=true; R.state="done";
  var n=R.tasks.length, acc=R.ok/n, before=level(P.xp), isBest=R.score>P.best&&R.score>0;
  P.xp+=R.score; P.rounds++; if(isBest) P.best=R.score; saveProg();
  var after=level(P.xp), up=after.i>before.i;
  var head=acc===1?"Perfect round!":acc>=.8?"Great work!":acc>=.5?"Good progress!":"Keep going!";
  var msg=acc===1?"Alle Sätze richtig. Probiere jetzt eine andere Zeitform oder den Mix aus allen Zeitformen.":acc>=.8?"Fast alles richtig. Schau dir unten die Sätze an, die noch nicht gepasst haben.":acc>=.5?"Die Hälfte sitzt schon. Wiederhole die Fehler gleich noch einmal, dann bleibt der Bauplan im Kopf.":"Diese Zeitform braucht noch etwas Übung. Öffne den Spickzettel, nutze den Tipp-Knopf und versuche es noch einmal.";
  var h='<div class="tn-res"><h2>'+esc(head)+' <span>'+nf(R.score)+' Punkte</span></h2><p class="tn-msg">'+esc(msg)+(isBest?" <b>Neuer persönlicher Rekord!</b>":"")+(up?" <b>Level-Aufstieg: "+esc(after.name)+"!</b>":"")+'</p>'
  +'<div class="tn-big"><div class="tn-stat"><b>'+R.ok+' / '+n+'</b><span>Richtig</span></div><div class="tn-stat"><b>'+Math.round(acc*100)+' %</b><span>Genauigkeit</span></div><div class="tn-stat"><b>'+R.best+'</b><span>Längste Serie</span></div><div class="tn-stat"><b>'+nf(P.best)+'</b><span>Rekord</span></div></div>'
  +'<div class="tn-xp">'+xpHtml()+'</div>';
  if(R.miss.length){
    h+='<h3 class="tn-h3">Noch einmal ansehen</h3><ul class="tn-again">'+R.miss.map(function(m){ return '<li>'+esc(tenseLabel(m.task.tid))+' · '+FORM_DE[m.task.form]+'<b>'+esc(m.task.ans.text)+'</b>'+(String(m.raw).trim()?'Deine Antwort: <em>'+esc(String(m.raw).trim())+'</em>':'Lösung angezeigt')+'</li>'; }).join("")+'</ul>';
  }
  h+='<div class="tn-acts">'+(R.miss.length?'<button type="button" class="tn-btn tn-go" data-act="retry">Fehler wiederholen</button>':'')+'<button type="button" class="tn-btn'+(R.miss.length?"":" tn-go")+'" data-act="start">Neue Runde</button>'+RB()+'<button type="button" class="tn-btn" data-act="menu">Zeitform wechseln</button></div></div>';
  el.stage.innerHTML=h;
  if(acc>=.8){ burst(120); beep("fan"); }
  paintProgress();
  var b=el.stage.querySelector(".tn-go"); try{ if(b) b.focus({preventScroll:true}); }catch(e){}
}
function xpHtml(){
  var lv=level(P.xp), pct=lv.next?Math.min(100,(P.xp-lv.from)/(lv.next-lv.from)*100):100;
  return '<p class="tn-psub">Level <b>'+esc(lv.name)+'</b> · <b>'+nf(P.xp)+'</b> Punkte insgesamt'+(lv.next?' · noch '+nf(lv.next-P.xp)+' bis <b>'+esc(LEVELS[lv.i+1][1])+'</b>':' · höchstes Level erreicht')+'</p><div class="tn-pbar"><i style="width:'+pct+'%"></i></div>';
}
function stars(rec){
  if(!rec||!rec.n) return 0; var a=rec.ok/rec.n;
  return rec.n>=20&&a>=.9?3:rec.n>=10&&a>=.8?2:rec.n>=5&&a>=.6?1:0;
}
function paintProgress(){
  el.grid.innerHTML=TENSES.map(function(t){
    var r=P.t[t.id], s=stars(r), pct=r&&r.n?Math.round(r.ok/r.n*100):0;
    return '<div class="tn-tc"><button type="button" class="tn-tcard" data-t="'+t.id+'" aria-pressed="'+(S.tense===t.id?"true":"false")+'"><span class="tn-st" aria-label="'+s+' von 3 Sternen">'+"★★★".slice(0,s)+"<u>"+"★★★".slice(s)+"</u></span>"+esc(t.n)+'<small>'+(t.v==="p"?"Passiv":"Aktiv")+' · '+(r&&r.n?r.ok+" von "+r.n+" richtig ("+pct+" %)":"noch nicht geübt")+'</small><span class="tn-mb"><i style="width:'+pct+'%"></i></span></button>'+exLink(t.id,"tn-ex")+'</div>';
  }).join("");
}
function paintSheet(){
  var ids=tensePool(), single=ids.length===1, h="";
  if(single){
    var t=TBY[ids[0]], info=INFO[t.b], ex=BANK.LF4[1], tm=TIMES[t.b][0];
    h='<div class="tn-sheet"><table><caption style="text-align:left;font:600 16px var(--display);color:var(--accent);padding:4px 0 8px">'+esc(tenseLabel(t.id))+'</caption><thead><tr><th>Satzart</th><th>Bauplan</th><th>Beispiel</th></tr></thead><tbody>'
    +["pos","neg","q"].map(function(f){ return '<tr><td>'+FORM_DE[f]+'</td><td class="tn-m">'+esc(formula(t.id,f))+'</td><td class="tn-m">'+esc(gen(ex,t.id,f,tm).text)+'</td></tr>'; }).join("")
    +'</tbody></table></div><p class="tn-info" style="margin-top:10px"><b>Verwendung:</b> '+esc(info.use)+'</p><p class="tn-info"><b>Signalwörter:</b> '+esc(info.sig)+'</p><p class="tn-info"><b>Typischer Fehler:</b> '+esc(info.err)+'</p>'+(t.v==="p"?'<p class="tn-info">'+esc(PASSIVE_NOTE)+'</p>':'')+'<p class="tn-info" style="margin-top:10px">'+exLink(t.id,"tn-link","Ausführliche Erklärung mit IT-Beispielen (Englisch und Deutsch)")+'</p>';
  } else {
    h='<div class="tn-sheet"><table><thead><tr><th>Zeitform</th><th>Positiv</th><th>Negativ</th><th>Frage</th><th>Erklärung</th></tr></thead><tbody>'
    +ids.map(function(id){ return '<tr><td>'+esc(tenseLabel(id))+'</td><td class="tn-m">'+esc(formula(id,"pos"))+'</td><td class="tn-m">'+esc(formula(id,"neg"))+'</td><td class="tn-m">'+esc(formula(id,"q"))+'</td><td>'+exLink(id,"tn-link")+'</td></tr>'; }).join("")+'</tbody></table></div>';
  }
  el.sheet.innerHTML=h;
}
function saveProg(){ save(PROG_KEY,P); }

/* ---------- Ereignisse ---------- */
function onArenaClick(e){
  var b=e.target.closest("button"); if(!b) return;
  if(b.hasAttribute("data-full")){ setFull(!isFull); return; }
  if(b.hasAttribute("data-ti")){ if(R&&R.state==="ask"){ R.built.push(parseInt(b.getAttribute("data-ti"),10)); paintTiles(R.tasks[R.i]); } return; }
  if(b.hasAttribute("data-un")){ if(R&&R.state==="ask"){ R.built.splice(parseInt(b.getAttribute("data-un"),10),1); paintTiles(R.tasks[R.i]); } return; }
  var a=b.getAttribute("data-act");
  if(a==="start") startRound();
  else if(a==="roll") roll(b);
  else if(a==="sofa") sofaGo();
  else if(a==="check") submit();
  else if(a==="hint") showHint();
  else if(a==="clear"){ R.built=[]; paintTiles(R.tasks[R.i]); }
  else if(a==="next") next();
  else if(a==="retry") startRound(shuffle(R.miss.map(function(m){ return mkTask(m.task.item,m.task.lf,m.task.tid,m.task.form,m.task.time); })));
  else if(a==="menu"){ if(SOFA) SOFA.stop(); R=null; if(isFull) setFull(false); paintStart(); root.querySelector("#tnSetCard").scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); try{ el.tense.focus({preventScroll:true}); }catch(x){} }
  else if(a==="reveal") reveal();
  else if(a==="fulloff") setFull(false);
  else if(a==="fullon"){ setFull(true); var fi=el.stage.querySelector("#tnInp"); if(fi) try{ fi.focus({preventScroll:true}); }catch(x){} }
  else if(a==="quit"){ if(!R||R.done){ R=null; paintStart(); } else if(R.i>0||R.state==="fb"){ R.tasks=R.tasks.slice(0,R.i+(R.state==="fb"?1:0)); finish(); } else { R=null; paintStart(); } }
  else if(a==="sound"){ S.sound=!S.sound; save(SET_KEY,S); root.querySelectorAll("[data-act=sound]").forEach(function(x){ x.setAttribute("aria-pressed",S.sound?"true":"false"); x.textContent="Ton: "+(S.sound?"an":"aus"); }); if(S.sound) beep("ok"); }
}
function onKey(e){
  if(location.hash.slice(1).split("?")[0]!==ROUTE) return;
  if(e.key==="Escape"&&isFull){ setFull(false); return; }
  if(e.key!=="Enter"||!R) return;
  if(R.state==="ask"&&e.target&&e.target.id==="tnInp"){ e.preventDefault(); submit(); }
  else if(R.state==="fb"&&(!e.target||e.target.tagName!=="BUTTON")){ e.preventDefault(); next(); }
}


/* ---------- Sofa-Modus (gemeinsame Logik in sofa.js): drei Sätze, der fehlende wird nach 12 Sekunden aufgelöst ---------- */
var SOFA=null, SQ=[], SFRESH=true;
function sofaLines(t,filled){
  return '<div class="gsf-lines">'+FORMS.map(function(f){
    var gap=f===t.form;
    return '<div class="gsf-line'+(gap?(filled?" gsf-got":" gsf-miss"):"")+'"><span class="gsf-kind">'+FORM_IC[f]+' '+FORM_DE[f]+'</span><span>'+((gap&&!filled)?'<span style="color:var(--muted)">________________</span>':esc(t.s[f].text)+(filled&&deOf(t,f)?'<span class="tn-de" lang="de">'+esc(deOf(t,f))+'</span>':''))+'</span></div>';
  }).join("")+'</div>';
}
function sofaNext(){
  if(!SQ.length){
    /* Set zu Ende: weiter zur nächsten Zeitform in der Liste (nach der letzten wieder zur ersten). Bei den Mischungen bleibt die Auswahl. */
    if(!SFRESH&&TBY[S.tense]){ var ids=TENSES.filter(function(t){ return t.v==="a"; }).concat(TENSES.filter(function(t){ return t.v==="p"; })).map(function(t){ return t.id; }), i=ids.indexOf(S.tense); S.tense=ids[(i+1)%ids.length]; el.tense.value=S.tense; save(SET_KEY,S); paintSettings(); paintSheet(); paintProgress(); }
    SFRESH=false; SQ=makeTasks(S.lf==="all"?15:itemPool().length,true);
  }
  var t=SQ.shift(); if(!t) return null; var tn=TBY[t.tid];
  return {tag:tn.n+(tn.v==="p"?" · Passiv":" · Aktiv")+" · "+t.lf,
    task:"Wie lautet der fehlende Satz ("+FORM_DE[t.form]+") im <b>"+esc(tn.n)+"</b>"+(tn.v==="p"?" <b>Passiv</b>":"")+"?",
    taskA:"Hier ist der <b>fehlende Satz</b>.",
    q:sofaLines(t,false), qa:function(){ return sofaLines(t,true); },
    ex:'<p><span class="gsf-lab">Bauplan</span>'+esc(formula(t.tid,t.form))+'</p>'};
}
function sofaGo(){
  loadDe(); R=null; SQ=[]; SFRESH=true;
  if(!SOFA&&window.GWSofa) SOFA=window.GWSofa.create({host:function(){ return el.stage; },next:sofaNext,onOff:paintStart,isFull:function(){ return isFull; },
    tools:function(){ return '<button type="button" class="gsf-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button>'; }});
  if(!SOFA||!SOFA.start()){ paintStart(); return; }
  try{ el.arena.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); }catch(e){}
}
function sofaOn(){ return !!(SOFA&&SOFA.on()); }
function init(){
  root=document.getElementById(ROOT_ID);
  if(!root||built) return;
  built=true;
  var s=load(SET_KEY); if(s&&typeof s==="object"){ ["tense","lf","blank","mode","count","sound"].forEach(function(k){ if(s[k]!=null) S[k]=s[k]; }); }
  if(["mix","mixa","mixp"].indexOf(S.tense)<0&&!TBY[S.tense]) S.tense="a_ps";
  if(S.lf!=="all"&&!BANK[S.lf]) S.lf="all";
  if(["rnd","q","pos","neg"].indexOf(S.blank)<0) S.blank="rnd";
  if(["type","tiles"].indexOf(S.mode)<0) S.mode="type";
  if([5,10,15].indexOf(S.count)<0) S.count=10;
  var p=load(PROG_KEY); if(p&&typeof p==="object"&&p.v===1){ P.xp=+p.xp||0; P.best=+p.best||0; P.rounds=+p.rounds||0; if(p.t&&typeof p.t==="object") Object.keys(p.t).forEach(function(k){ if(TBY[k]&&p.t[k]) P.t[k]={ok:+p.t[k].ok||0,n:+p.t[k].n||0}; }); }
  build();
}
/* Für den Arbeitsblätter (worksheet.js): dieselben Zeitformen und derselbe Satzgenerator */
window.GWTense={T:TENSES,by:TBY,gen:gen,de:tenseDe,bank:BANK,lfs:LFS,times:TIMES,label:tenseLabel,ex:exUrl,info:INFO,formula:formula};
function checkRoute(){ if(location.hash.slice(1).split("?")[0]===ROUTE) init(); }
window.addEventListener("hashchange",checkRoute);
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",checkRoute); else checkRoute();
})();
