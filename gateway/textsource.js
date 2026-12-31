/* Texte holen und aufbereiten, gemeinsam für Vorleser und Lesetrainer (window.GWText).
   file(File) und link(Adresse) liefern ein Promise {t: Titel, x: Text, bei link auch u: Adresse}; Fehler mit e.nice haben eine Meldung für die Nutzer.
   Links: Wikipedia über die eigene Schnittstelle, Google Docs als Textexport, alle anderen Seiten über Jina Reader (r.jina.ai). */
(function(){
"use strict";
if(window.GWText) return;
/* ---------- Text aufbereiten ---------- */
function tidy(s){ return String(s||"").replace(/\r\n?/g,"\n").replace(/[\u200B-\u200D\uFEFF\u00AD]/g,"").replace(/[\t\u00A0]/g," "); }
/* Markdown-Zeichen entfernen (Lesedienst, .md-Dateien) */
function plain(s){
  return tidy(s).replace(/```[^\n]*\n?/g,"").replace(/!\[[^\]]*\]\([^)]*\)/g,"").replace(/\[([^\]]*)\]\((?:[^()\s]|\([^()]*\))*(?:\s+"[^"]*")?\)/g,"$1").replace(/<https?:[^>]+>/g,"")
    .split("\n").map(function(l){ if(/^\s*(?:[=\-*_]\s*){3,}$/.test(l)||/^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(l)) return ""; return l.replace(/^\s*#{1,6}\s+/,"\n").replace(/^\s*>\s?/,"").replace(/^\s*\|(.*)\|\s*$/,function(a,b){ return b.split("|").map(function(x){ return x.trim(); }).filter(Boolean).join(", "); }).replace(/^\s*(?:[*+-])\s+/,"• "); }).join("\n")
    .replace(/(\*\*|__)(?=\S)([^\n]*?\S)\1/g,"$2").replace(/(^|[\s(])[*_](?=\S)([^*_\n]*?\S)[*_](?=[\s).,;:!?]|$)/gm,"$1$2").replace(/`([^`\n]+)`/g,"$1").replace(/\\([\\`*_{}\[\]()#+.!|>-])/g,"$1").replace(/^•\s*$/gm,"").replace(/\n{3,}/g,"\n\n").trim(); }
var END=/[.!?:;…]["'”’»)\]]*$/,BUL=/^\s*(?:[•·●▪*–-]|\d{1,3}[.)]|[a-z]\))\s+/;
/* Absätze: harte Zeilenumbrüche (PDF, E-Mail) innerhalb eines Satzes wieder verbinden */
function paras(s){
  var out=[],cur="",len=0,gap=false;
  tidy(s).split("\n").forEach(function(l){ var raw=l; l=l.replace(/ +/g," ").trim(); if(!l){ gap=true; return; }
    var low=/^[a-zäöüß,;)]/.test(l),join=cur&&!BUL.test(raw)&&!END.test(cur)&&(low||(!gap&&len>45)); if(!join&&cur&&!gap&&len>60&&END.test(cur)&&!BUL.test(raw)&&l.length>25) join=true;
    if(join) cur+=" "+l; else { if(cur) out.push(cur); cur=l; } len=l.length; gap=false; });
  if(cur) out.push(cur); return out; }
var ABB=/(?:^|[\s("„])(?:Mr|Mrs|Ms|Dr|Prof|Inc|Ltd|Co|Corp|vs|etc|approx|No|Nr|Fig|Abb|St|Jr|Sr|e\.g|i\.e|z\.\s?B|d\.\s?h|u\.\s?a|bzw|ca|ggf|usw|inkl|exkl|bzgl|evtl|max|min|Tel|Std|Str|Mio|Mrd|z\.B|d\.h|u\.a|[zduios]|[A-Z])\.$/;
function sents(p,lang){ var a=[];
  if(window.Intl&&Intl.Segmenter){ var it=new Intl.Segmenter(lang,{granularity:"sentence"}).segment(p)[Symbol.iterator](),n; while(!(n=it.next()).done) a.push(n.value.segment); }
  else a=p.match(/[^.!?…]+(?:[.!?…]+["'”’)\]]*\s*|$)|[.!?…]+\s*/g)||[p];
  var out=[]; a.forEach(function(x){ var l=out.length-1; if(l>=0&&(ABB.test(out[l].trim())||/^\s*\d{1,3}[.)]\s*$/.test(out[l])||(lang==="de"&&/(?:^|\s)\d{1,2}\.\s*$/.test(out[l]))||!/[\wÀ-ž]/.test(x))) out[l]+=x; else out.push(x); });
  return out.filter(function(x){ return x.trim(); }); }
/* Punkte für Deutsch minus Punkte für Englisch. Wörter, die es in beiden Sprachen gibt (die, was, in, so, will), zählen nicht. */
var WD=" der das den dem des und ist nicht ein eine einen einem einer mit für auf von vom zum zur im wird werden wurde sind sich auch oder aber wenn dass wie bei nach aus über ich du er sie wir ihr es kann muss haben haben habe wer wo warum noch nur sehr mehr als durch kein keine diese dieser dieses bitte danke guten tag heute ",
 WE=" the and is are of to that for with it this these those be been have has had on at from by not or but if when which who what why how you your he she we they his her their there can could should would do does did a an as its please thank thanks hello today my i ";
function score(s){ var n=0; s.toLowerCase().replace(/[a-zäöüß]+/g,function(w){ if(WD.indexOf(" "+w+" ")>=0||/[äöüß]/.test(w)) n++; else if(WE.indexOf(" "+w+" ")>=0) n--; }); return n; }
function langOf(s){ return score(s.slice(0,6000))>0?"de":"en"; }
/* Sprache eines Satzes oder Absatzes; ist sie nicht eindeutig, gilt die Sprache der Umgebung */
function clear(s,near){ var n=score(s); return n>1||(n===1&&words(s)<8)?"de":n<-1||(n===-1&&words(s)<8)?"en":near; }
function words(s){ return (s.match(/[\wÀ-ž'’-]+/g)||[]).length; }
function titleOf(x){ var l=(paras(x)[0]||"Text").replace(BUL,""); return l.length>70?l.slice(0,68).replace(/\s+\S*$/,"")+" …":l; }

/* ---------- Quellen ---------- */
var FE={bad_type:"Dieser Dateityp geht hier nicht. Möglich sind PDF, Word (.docx), .txt und .md.",ocr_unavailable:"Diese Datei ist ein Scan, und die Texterkennung ist gerade nicht erreichbar. Versuche es später noch einmal oder kopiere den Text und nutze „Einfügen“.",load_failed:"Die Lesehilfe für diese Datei konnte nicht geladen werden. Prüfe deine Internetverbindung."};
var HELP=" Öffne die Seite selbst, kopiere den Text und nutze „Einfügen“.";
function err(t){ var e=new Error(t); e.nice=true; return e; }
function get(u,h){ var c=window.AbortController?new AbortController():null,t=setTimeout(function(){ if(c) c.abort(); },50000); return fetch(u,{credentials:"omit",referrerPolicy:"no-referrer",headers:h||{},signal:c?c.signal:undefined}).then(function(r){ return r.text().then(function(b){ clearTimeout(t); return {s:r.status,b:b}; }); },function(e){ clearTimeout(t); throw e; }); }
function wiki(u){ var m=/^([a-z-]+)\.(?:m\.)?wikipedia\.org$/.exec(u.hostname),p=/^\/wiki\/(.+)$/.exec(u.pathname); if(!m||!p) return null;
  return get("https://"+m[1]+".wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&exsectionformat=wiki&redirects=1&format=json&formatversion=2&origin=*&titles="+p[1]).then(function(r){ var g=(JSON.parse(r.b).query.pages||[])[0]; if(!g||!g.extract) throw err("Dieser Wikipedia-Artikel wurde nicht gefunden. Prüfe den Link.");
    return {t:g.title,x:g.extract.replace(/\n==\s*(?:See also|References|Notes|Further reading|External links|Bibliography|Other websites|Related pages|Siehe auch|Einzelnachweise|Weblinks|Literatur)\s*==[\s\S]*$/,"").replace(/\{\\displaystyle[^\n]*\}/g,"").replace(/^=+\s*(.*?)\s*=+$/gm,"\n$1\n")}; }); }
function gdoc(u){ var m=u.hostname==="docs.google.com"&&/^\/document\/(?:u\/\d+\/)?d\/([\w-]{20,})/.exec(u.pathname); if(!m||m[1]==="e") return null;
  return get("https://docs.google.com/document/d/"+m[1]+"/export?format=txt").then(function(r){ if(r.s!==200||/^\s*<!doctype/i.test(r.b)) throw 0; return {x:r.b}; }).catch(function(){ throw err("Dieses Google-Dokument ist nicht öffentlich freigegeben oder der Link stimmt nicht."); }); }
function web(u){ return get("https://r.jina.ai/"+u.href,{"Accept":"application/json","X-Retain-Images":"none"}).then(function(r){ var j={}; try{ j=JSON.parse(r.b); }catch(e){} var d=j.data||{},x=plain(d.content||"");
    if(r.s===429||r.s===402) throw err("Der Lesedienst ist gerade überlastet. Warte eine Minute und versuche es noch einmal.");
    if(r.s!==200||/^(just a moment|attention required|access denied|403|404|page not found)/i.test(d.title||"")||/Target URL returned error [45]\d\d/i.test(d.warning||"")) throw err("Diese Seite lässt sich nicht automatisch lesen."+HELP);
    if(words(x)<25) throw err("Auf dieser Seite wurde zu wenig Text gefunden."+HELP);
    return {t:d.title,x:(d.title&&x.slice(0,300).indexOf(d.title)<0?d.title+"\n\n":"")+x}; }); }
function file(f){ var x=((/\.([a-z0-9]+)$/i.exec(f.name)||[])[1]||"").toLowerCase();
  if(x==="doc") return Promise.reject(err("Alte .doc-Dateien gehen nicht. Speichere die Datei in Word als .docx oder PDF."));
  if(!/^(pdf|docx|txt|md)$/.test(x)||!window.SourceUpload) return Promise.reject(err(FE.bad_type)); if(f.size>80*1048576) return Promise.reject(err("Die Datei ist zu groß (höchstens 80 MB)."));
  return SourceUpload.extract(f,{status:function(){}}).then(function(r){ var t=x==="md"?plain(r.text):r.text; if(!t) throw err("In dieser Datei wurde kein Text gefunden."); return {t:f.name.replace(/\.[a-z0-9]+$/i,""),x:t}; },function(e){ throw err(FE[e&&e.code]||"Die Datei konnte nicht gelesen werden. Vielleicht ist sie beschädigt oder hat ein Passwort."); }); }
function link(v){ var u; v=v.trim(); if(v&&!/^[a-z][a-z0-9+.-]*:/i.test(v)) v="https://"+v;
  try{ u=new URL(v); if(!/^https?:$/.test(u.protocol)||!/\.[a-z]{2,}$/i.test(u.hostname)||u.username||u.password) throw 0; }catch(e){ return Promise.reject(err("Das ist kein gültiger Link. Er beginnt mit https://")); }
  if(/(^|\.)(youtube\.com|youtu\.be)$/.test(u.hostname)) return Promise.reject(err("Videos lassen sich hier nicht öffnen. Kopiere das Transkript bei YouTube und nutze „Einfügen“."));
  if(/^(drive\.google\.com|.*\.sharepoint\.com|onedrive\.live\.com|1drv\.ms)$/.test(u.hostname)) return Promise.reject(err("Dateien aus einem Cloud-Speicher gehen nicht als Link. Lade die Datei herunter und nutze „Hochladen“."));
  u.hash=""; return (wiki(u)||gdoc(u)||web(u)).then(function(r){ r.u=u.href; return r; }).catch(function(e){ throw e&&e.nice?e:err("Der Text konnte nicht geholt werden. Prüfe deine Internetverbindung."+HELP); }); }
window.GWText={tidy:tidy,plain:plain,paras:paras,sents:sents,words:words,langOf:langOf,clear:clear,titleOf:titleOf,file:file,link:link};
})();
