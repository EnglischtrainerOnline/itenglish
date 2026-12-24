(function(){
"use strict";
/* Mindmap-Prompt: erstellt einen kopierfertigen Prompt für ChatGPT, Gemini & Co. (Ergebnis: Mindmap als PDF) */

function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}

var SIZES={
  k:{b:"5",s:"2 to 3",extra:"Two levels only (main branches and sub-points)."},
  s:{b:"6",s:"3 to 4",extra:"Two levels (main branches and sub-points)."},
  a:{b:"8",s:"3 to 5",extra:"Two levels, plus 2 short details under about half of the sub-points."}
};
var LANGS={
  en:"All labels are in English (American spelling).",
  de:"All labels are in German."
};

function buildPrompt(topic,o){
  var sz=SIZES[o.size]||SIZES.s,lang=LANGS[o.lang]||LANGS.en;
  topic=String(topic||"").replace(/\s+/g," ").trim();
  var src=(o.src&&o.src.text&&window.SourceUpload)?window.SourceUpload.promptBlock(o.src):"";
  var foot=topic;
  if(!topic){topic=src?"The main subject of the SOURCE MATERIAL at the end of this prompt.":"[HIER DEIN THEMA EINFÜGEN]";foot=src?"source material":"";}
  else if(src)topic+="\n(Base the mind map on the SOURCE MATERIAL at the end of this prompt.)";
  return ""+
"TASK\n"+
"Create a mind map about the topic below and give it to me as a downloadable PDF file (one page, landscape). Use your code tool (Python with matplotlib or reportlab) to draw it and save the PDF. Then show me a preview image of the page and give me the download link for the PDF. If you cannot create files, draw the mind map as an image instead. If that is not possible either, answer with a clearly indented outline.\n\n"+
"TOPIC\n"+topic+"\n\n"+
"AUDIENCE\n"+
"German-speaking learners of English for IT, business or general purposes. Use clear, practical vocabulary, and keep every technical statement accurate.\n\n"+
"CONTENT\n"+
"- Central node: the topic.\n"+
"- Exactly "+sz.b+" main branches, each with "+sz.s+" sub-points. "+sz.extra+"\n"+
"- Cover the topic logically: what it is, how it works, parts or types, uses and examples, advantages and disadvantages, risks or problems, related ideas. Adapt the branches to the topic.\n"+
"- "+lang+"\n"+
"- Every label is short: 1 to 4 words, no sentences, no duplicates, no vague filler.\n"+
"- Prefer real technical terms and natural collocations that learners can reuse when speaking.\n"+
"- Plan the content first and check spelling and translations before you draw.\n\n"+
"DESIGN\n"+
"- Page: A3 landscape (or A4 landscape if A3 is not possible), white background, 10 mm margins.\n"+
"- Radial layout: the topic in a large rounded box in the centre; the main branches spread evenly around it; sub-points fan out beyond their branch.\n"+
"- Curved connecting lines, thick for main branches and thinner for sub-points.\n"+
"- One strong colour per main branch; its sub-points use the same colour (lighter fill, dark text).\n"+
"- Large, sharp sans-serif text: at least 11 pt for sub-points, bigger for branches and the topic. Use real text in the PDF, not a picture of text.\n"+
"- Make sure that no text is cut off and that no boxes or lines overlap. Check the rendered preview for this and fix any problem before you give me the file.\n"+
"- No logos, no watermark, no decorative extras. A small grey footer line is fine: \"Mindmap: "+(foot||"topic").replace(/"/g,"'")+"\"."+(src?"\n\n"+src:"");
}

function init(){
  var root=document.getElementById("xMind");
  if(!root||root.dataset.ready)return;
  root.dataset.ready="1";
  var st={lang:"en",size:"s",src:null};

  function seg(id,opts,cur){return '<div class="seg" id="'+id+'" role="group">'+opts.map(function(o){return '<button type="button" data-v="'+o[0]+'" aria-pressed="'+(o[0]===cur)+'">'+esc(o[1])+'</button>';}).join("")+'</div>';}
  var lab='style="margin:0 0 4px"';
  root.innerHTML=
  '<h2 class="sec" style="margin-top:0">1. Thema eingeben</h2>'+
  '<div class="search"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="mmTopic" type="text" maxlength="80" placeholder="z. B. Firewall, Conditional sentences, Project management …" autocomplete="off" aria-label="Thema für die Mindmap"></div>'+
  '<h2 class="sec">2. Sprache und Umfang wählen</h2>'+
  '<div style="display:flex;flex-wrap:wrap;gap:14px 22px">'+
    '<div><div class="hint" '+lab+'>Sprache der Begriffe</div>'+seg("mmLang",[["en","Englisch"],["de","Deutsch"]],"en")+'</div>'+
    '<div><div class="hint" '+lab+'>Umfang</div>'+seg("mmSize",[["k","Kompakt"],["s","Standard"],["a","Ausführlich"]],"s")+'</div>'+
  '</div>'+
  '<h2 class="sec">3. Prompt kopieren</h2>'+
  '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">'+
    '<button type="button" class="btn key" id="mmCopy" style="min-height:46px;padding:10px 22px;font-size:16px">Prompt kopieren</button>'+
    '<span class="hint" id="mmStatus" role="status" aria-live="polite" style="margin:0"></span>'+
  '</div>'+
  '<h2 class="sec">4. In dein KI-Tool einfügen</h2>'+
  '<p class="hint" style="margin-top:0">Öffne ein KI-Tool, füge den Prompt ein (Strg+V) und sende ihn ab. Du bekommst eine Mindmap als PDF zum Herunterladen.</p>'+
  '<div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 14px">'+
    '<a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT öffnen</a>'+
    '<a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Claude öffnen</a>'+
    '<a class="btn" href="https://copilot.microsoft.com/" target="_blank" rel="noopener">Copilot öffnen</a>'+
    '<a class="btn" href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini öffnen</a>'+
  '</div>'+
  '<p class="hint"><b>Tipp:</b> ChatGPT (Code-Funktion) und Claude (mit aktivierter Dateierstellung) können PDF-Dateien erstellen. Wenn dein Tool keine Datei liefert, bitte es: „Bitte als PDF-Datei zum Download.“ Prüfe die Mindmap immer auf Fehler.</p>'+
  '<details style="margin-top:10px"><summary style="cursor:pointer;color:var(--accent)">Prompt anzeigen</summary>'+
  '<textarea id="mmOut" rows="14" readonly aria-label="Fertiger Prompt" style="width:100%;margin-top:8px;font:13px/1.5 var(--mono,monospace);padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--text)"></textarea></details>';

  var $=function(id){return document.getElementById(id);};
  function refresh(){$("mmOut").value=buildPrompt($("mmTopic").value,st);}
  function bindSeg(id,key){
    var s=$(id);
    s.addEventListener("click",function(e){
      var b=e.target.closest("button");if(!b)return;
      s.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
      st[key]=b.getAttribute("data-v");refresh();
    });
  }
  bindSeg("mmLang","lang");bindSeg("mmSize","size");
  $("mmTopic").addEventListener("input",refresh);
  $("mmTopic").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();$("mmCopy").click();}});
  var srcW=document.createElement("div");srcW.innerHTML='<h2 class="sec" style="margin-top:28px">Oder: Eigene Datei als Grundlage</h2><div id="mmSrc"></div>';root.appendChild(srcW);
  if(window.SourceUpload)window.SourceUpload.mount($("mmSrc"),{lang:"de",maxChars:18000,onChange:function(r){st.src=r;refresh();}});
  refresh();

  var timer=null;
  function msg(t,err){var s=$("mmStatus");s.textContent=t;s.style.color=err?"#FF7A8A":"var(--ok)";clearTimeout(timer);timer=setTimeout(function(){s.textContent="";},6000);}
  function legacy(){
    var o=$("mmOut"),d=o.closest("details"),was=d.open;d.open=true;
    try{o.focus();o.select();o.setSelectionRange(0,o.value.length);var r=document.execCommand("copy");o.blur();d.open=was;return r;}catch(e){d.open=was;return false;}
  }
  function manual(){var d=$("mmOut").closest("details");d.open=true;$("mmOut").focus();$("mmOut").select();msg("Der Prompt ist unten markiert. Kopiere ihn mit Strg+C (am Handy: lange tippen, „Kopieren“).",true);}
  function ok(){var t=$("mmTopic").value.trim()||(st.src&&st.src.text);msg(t?"Kopiert ✓ Jetzt in dein KI-Tool einfügen.":"Kopiert. Ersetze noch [HIER DEIN THEMA EINFÜGEN] durch dein Thema.");}
  $("mmCopy").addEventListener("click",function(){
    refresh();var p=$("mmOut").value;
    try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(p).then(ok,function(){if(legacy())ok();else manual();});return;}}catch(e){}
    if(legacy())ok();else manual();
  });
}

if(typeof module!=="undefined"&&module.exports){module.exports={buildPrompt:buildPrompt};}
else{
  var done=false;
  function go(){if(!done&&location.hash.slice(1).split("?")[0]==="mindmap"){done=true;init();}}
  window.addEventListener("hashchange",go);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
}
})();
