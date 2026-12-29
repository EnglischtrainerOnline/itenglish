// Prüft gateway/schreibregeln.js. Aufruf: node tools/test_schreibregeln.mjs
// 1. Typische Fehler werden gefunden und richtig verbessert. 2. In den richtigen Sätzen des Gateways gibt es fast keine falschen Treffer. 3. Die Übungssätze sind vollständig.
import fs from "node:fs"; import {createRequire} from "node:module";
const G=createRequire(import.meta.url)("../gateway/schreibregeln.js"),D=new URL("../gateway/",import.meta.url),J=f=>JSON.parse(fs.readFileSync(new URL(f,D)));
const fix=(t,o)=>{ G.check(t,o).filter(x=>x.v.length).reverse().forEach(x=>{ t=t.slice(0,x.o)+x.v[0]+t.slice(x.o+x.n); }); return t; };
let bad=0; const say=m=>{ bad++; console.log(m); };
const T=`I have yesterday the driver installed.|I installed the driver yesterday.
I am working here since 2 years.|I have been working here for 2 years.
The printer is offline since Monday.|The printer has been offline since Monday.
He didn't worked.|He didn't work.
If you will restart the PC, it works.|If you restart the PC, it works.
I want that he checks it.|I want him to check it.
Can you me help?|Can you help me?
I need more informations.|I need more information.
I become an error message.|I get an error message.
I can't access to the server.|I can't access the server.
I look forward to hear from you.|I look forward to hearing from you.
yesterday i restarted the Server.|Yesterday I restarted the server.
The meeting is at 14 o'clock.|The meeting is at 2 p.m.
I think, that the CPU has 3,5 GHz.|I think that the CPU has 3.5 GHz.
Each users has a password.|Each user has a password.
I have restarted it yesterday, but the printer dont work.|I restarted it yesterday, but the printer doesn't work.
We were not able to fixing it.|We were not able to fix it.
She is administrator.|She is an administrator.
I have worked here since 2020. She has used it for two years.|I have worked here since 2020. She has used it for two years.`;
T.split("\n").forEach(l=>{ const [a,b]=l.split("|"),c=fix(a,{l:"B1",f:"ticket"}); if(c!==b) say(`${a}\n   erwartet: ${b}\n   bekommen: ${c}`); });
const S=new Set(),walk=x=>{ if(typeof x==="string"){ if(/^[A-Z].{20,}[.?!]$/.test(x)&&/\b(the|is|a|to)\b/.test(x)&&!/\b(der|die|das|und|ist|ein|eine|nicht|du|für)\b/.test(x)) S.add(x); } else if(x&&typeof x==="object") Object.values(x).forEach(walk); };
fs.readdirSync(D).filter(f=>/^lex(sent|plus)-|^(email-models|musterbriefe|hoeren|phrases)\.json$/.test(f)).forEach(f=>walk(J(f)));
let n=0; S.forEach(t=>{ n+=G.check(t,{l:"B1",f:"frei"}).filter(x=>!x.long).length; }); if(n>S.size/200) say(`Zu viele Treffer in richtigen Sätzen: ${n} in ${S.size}`);
for(const c in G.CAT) (G.EX[c]||[]).length<4?say("Zu wenige Übungssätze: "+c):G.EX[c].forEach(e=>{ if(e[0].split("___").length!==2||new Set(e[1]).size!==3||!e[2]) say("Übungssatz: "+e[0]); });
console.log(bad?`${bad} Problem(e)`:`In Ordnung (${G.RULES.length} Regeln, ${n} Treffer in ${S.size} richtigen Sätzen)`); process.exit(bad?1:0);
