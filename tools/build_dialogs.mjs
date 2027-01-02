/* Baut gateway/dialoge.json (Dialogtrainer) aus den ink-Dateien in gateway/dialoge/.
     npm install --no-save inkjs@2.4.1      einmal, für den Übersetzer von ink (der Ordner node_modules gehört nicht ins Repository)
     node tools/build_dialogs.mjs           prüfen und bauen
     node tools/build_dialogs.mjs --stats   zusätzlich zeigen, wie oft die beste Antwort die längste ist
   Neuer Dialog: .ink-Datei anlegen (am einfachsten eine vorhandene kopieren), hier bauen, fertig. Der Dateiname ist die Kennung, unter der Sterne gespeichert werden: nicht mehr ändern.
   Kopf einer Datei: # title, # de (deutscher Titel), # cat (help | meet | inc), # level, # lf, # partner, # job, # role, # goal und sechsmal # p: english = Deutsch
   Zeilen:    Sprecher: Text #de: Übersetzung          NOTE: = Handlung statt gesprochener Satz
   Antworten: * [Text #q2 #f: Rückmeldung]             q2 = beste Antwort, q1 = geht, q0 = ungünstig; je Entscheidung genau eine von jeder Sorte
   mood (0 bis 5, Start 3) verändert der Dialogtrainer selbst: q2 = +1, q0 = -1. Die Datei fragt den Wert nur ab, zum Beispiel für das Ende.
   Geprüft werden alle Wege durch jeden Dialog. */
import fs from "fs"; import path from "path"; import crypto from "crypto"; import {fileURLToPath} from "url";
import {createRequire} from "module";
const need=createRequire(path.join(process.cwd(),"x.js"));
let ink; try{ ink=need("inkjs/full"); }catch(e){ console.error("Zuerst: npm install --no-save inkjs@2.4.1"); process.exit(1); }
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),".."), DIR=path.join(ROOT,"gateway/dialoge");
const ORDER=["new-mouse","locked-account","no-network","strange-email","new-laptops","big-app","delayed-migration","hot-server-room","shop-down","lost-laptop","budget-cut","after-the-breach"];
const names=fs.readdirSync(DIR).filter(f=>f.endsWith(".ink")).map(f=>f.slice(0,-4)).sort((a,b)=>(ORDER.indexOf(a)+1||99)-(ORDER.indexOf(b)+1||99)||a.localeCompare(b));
let errors=0; const err=(n,m)=>{ errors++; console.error(n+": "+m); };
const hash=crypto.createHash("sha1"), out=[]; let longest=0, all=0;
for(const n of names){
  const src=fs.readFileSync(path.join(DIR,n+".ink"),"utf8").replace(/\r/g,""); hash.update(n+"\n"+src);
  let st; try{ st=new ink.Compiler(src,{errorHandler:(m)=>{ err(n,m); }}).Compile(); }catch(e){ err(n,e.message); continue; }
  const m={p:[]}; for(const t of st.globalTags||[]){ const i=t.indexOf(":"), k=t.slice(0,i).trim(), v=t.slice(i+1).trim(); if(k==="p") m.p.push(v.split(" = ")); else m[k]=v; }
  for(const k of ["title","de","cat","level","lf","partner","job","role","goal"]) if(!m[k]) err(n,"# "+k+" fehlt");
  if(m.p.length!==6||m.p.some(x=>x.length!==2)) err(n,"sechs Zeilen # p: english = Deutsch erwartet");
  /* alle Wege: gleicher Zustand (Ort und Variablen) wird nur einmal weiterverfolgt */
  const seen=new Set(), lens=[], dec=new Set(), used=new Set();
  const run=(depth)=>{
    while(st.canContinue){ const t=st.Continue().trim(); if(!t) continue; const g=(st.currentTags||[]).filter(x=>!(st.globalTags||[]).includes(x));
      if(!/^[A-Z][\w. ]{1,20}: \S/.test(t)) err(n,"Zeile ohne Sprecher: "+t); else if(!t.startsWith("NOTE: ")&&!t.startsWith(m.partner+": ")) err(n,"unbekannter Sprecher: "+t);
      if(!g.some(x=>/^de: \S/.test(x))) err(n,"Zeile ohne Übersetzung: "+t); if(/[{}|\[\]]/.test(t+g.join(""))) err(n,"Steuerzeichen im Text: "+t); }
    const c=st.currentChoices; if(!c.length){ lens.push(depth); return; }
    const q=c.map(x=>(x.tags||[]).find(y=>/^q[012]$/.test(y))), key=c.map(x=>x.text).join("|");
    if(!dec.has(key)){ dec.add(key); if(q.slice().sort().join()!=="q0,q1,q2") err(n,"braucht je einmal q0, q1, q2: "+key);
      c.forEach(x=>{ if(used.has(x.text)) err(n,"Antwort kommt zweimal vor: "+x.text); used.add(x.text); if(!(x.tags||[]).some(y=>/^f: \S/.test(y))) err(n,"Antwort ohne Rückmeldung: "+x.text); });
      all++; const b=c[q.indexOf("q2")]; if(b&&c.every(x=>x===b||x.text.length<b.text.length)) longest++; }
    const vars=JSON.stringify(JSON.parse(st.state.toJson()).variablesState), id=depth+key+vars; if(seen.has(id)) return; seen.add(id);
    const save=st.state.toJson();
    c.forEach((x,i)=>{ st.state.LoadJson(save); const v=st.variablesState; v.mood=Math.max(0,Math.min(5,v.mood+({q2:1,q0:-1}[q[i]]||0))); st.ChooseChoiceIndex(i); run(depth+1); });
  };
  try{ run(0); }catch(e){ err(n,e.message); }
  m.min=Math.min(...lens); m.max=Math.max(...lens); m.n=dec.size; st.ResetState();
  out.push(Object.assign({id:n},m,{ink:JSON.parse(st.ToJson())}));
  console.log(n+": "+dec.size+" Entscheidungen, "+m.min+(m.max>m.min?" bis "+m.max:"")+" pro Durchgang");
}
if(process.argv.includes("--stats")) console.log("Beste Antwort ist die längste: "+longest+" von "+all);
if(errors){ console.error(errors+" Fehler, nichts gespeichert"); process.exit(1); }
fs.writeFileSync(path.join(ROOT,"gateway/dialoge.json"),JSON.stringify({src:hash.digest("hex"),list:out})+"\n");
console.log("gateway/dialoge.json: "+Math.round(fs.statSync(path.join(ROOT,"gateway/dialoge.json")).size/1000)+" KB");
