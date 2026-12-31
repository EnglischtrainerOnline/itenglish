(function(){"use strict";var H=window.ITGW,$=H.$,esc=H.esc,norm=H.norm,sget=H.sget,sset=H.sset,J=H.J,shuffle=H.shuffle,docUrl=H.docUrl,ext=H.ext,seg=H.seg,bindSeg=H.bindSeg,copy=H.copy,searchBox=H.searchBox,INIT=H.INIT;
/* ---------- E-Mail-Trainer (IT-Modelle, Wortschatz, Übungen) ---------- */
/*HELPERS-START*/
var EM_SW={};"a an the your our my its their his her to of in on at for from with by be is are was were been do does did and or that this these those it as you we i me us any all".split(" ").forEach(function(w){EM_SW[w]=1;});
function emTok(s){var re=/[A-Za-z0-9€%]+(?:[-\/.][A-Za-z0-9]+)*/g,m,o={w:[],st:[],s:[],e:[]};while((m=re.exec(s))){var w=m[0].toLowerCase();o.w.push(w);o.st.push(w.length>=5?w.slice(0,w.length-2):w);o.s.push(m.index);o.e.push(m.index+m[0].length);}return o;}
function emMt(a,b){return a.indexOf(b)===0||b.indexOf(a)===0;}
function emFind(term,tk){var q=emTok(term),kw=[];q.w.forEach(function(w,i){if(!EM_SW[w])kw.push(q.st[i]);});var n=kw.length;if(!n)return null;var best=null;
  for(var i=0;i<tk.st.length;i++){if(!emMt(tk.st[i],kw[0]))continue;var k=1,j=i,end=i;
    while(k<n&&j+1<tk.st.length&&j-i<n+3){j++;if(emMt(tk.st[j],kw[k])){k++;end=j;}}
    if(k===n&&(!best||end-i<best[1]-best[0]))best=[i,end];}
  return best?[tk.s[best[0]],tk.e[best[1]]]:null;}
function emSpans(m){var tk=emTok(m.en);return m.v.map(function(v){return emFind(v[0],tk);});}
/*HELPERS-END*/
INIT.emailReal=function(){
  var root=$("xEmail");
  if(!$("emCss")){var st0=document.createElement("style");st0.id="emCss";st0.textContent=".xmk{background:rgba(0,178,202,.22);color:inherit;border-bottom:2px solid #00B2CA;border-radius:3px;padding:0 2px}.xmail{white-space:pre-line;line-height:1.65;padding:12px 14px;border:1px solid rgba(128,128,128,.35);border-radius:10px;margin:8px 0}.xmail.de{opacity:.92}.xsub{font-weight:600;margin:6px 0}.xdet{margin:10px 0}.xdet>summary{cursor:pointer;font-weight:600}.ecats{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin:16px 0 6px}.ecat{display:flex;align-items:center;gap:10px;text-align:left;padding:11px 13px;border:1px solid rgba(128,128,128,.3);border-radius:12px;background:rgba(128,128,128,.07);color:inherit;font:inherit;cursor:pointer;transition:border-color .15s,background .15s,transform .15s}.ecat:hover{border-color:#00B2CA;transform:translateY(-1px)}.ecat:focus-visible{outline:2px solid #00B2CA;outline-offset:2px}.ecat[aria-pressed=true]{border-color:#00B2CA;background:rgba(0,178,202,.16);box-shadow:0 0 0 1px #00B2CA inset}.ecat .ei{font-size:1.35rem;line-height:1;flex:none;width:34px;height:34px;display:grid;place-items:center;border-radius:9px;background:rgba(0,178,202,.14)}.ecat .et{flex:1;min-width:0;font-weight:600;font-size:.92rem;line-height:1.25}.ecat .en{flex:none;font-size:.78rem;font-weight:600;padding:2px 8px;border-radius:99px;background:rgba(128,128,128,.22)}.ecat[aria-pressed=true] .en{background:#00B2CA;color:#04141a}.ehd{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px}.ehd b{font-size:1.02rem}.ehd .em{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}.etd{display:block;margin-top:5px;opacity:.78;font-size:.9rem}.elv{font-weight:700;border:1px solid currentColor}.elv.A2{color:#4ade80}.elv.B1{color:#38bdf8}.elv.B2{color:#fbbf24}.ecp{font-size:.74rem;opacity:.85}.esit{display:block}.esit .xe{display:block;font-weight:600;margin-bottom:8px}.esl{display:flex;flex-wrap:wrap;gap:8px}.esb{padding:7px 10px}.esb .et{font-size:.86rem}";document.head.appendChild(st0);}
  Promise.all([J("musterbriefe.json"),J("email-data.json"),J("email-models.json"),J("email-ext.json"),J("email-coverage.json"),Promise.resolve(J("email-tasks.json")).catch(function(){return {};})]).then(function(R){
    var M=R[0],D=R[1],E=R[2],X=R[3],COV=R[4],TK=R[5]||{};
    D.pb=D.pb.concat(X.pb);D.gaps=D.gaps.concat(X.gaps);D.order=X.order;D.check=D.check.concat(X.check);
    var IT=[12,13,15,16,25,26,36,37,38,39,40,41,44,54,57,62,64,65,66,67];
    var ML=M.filter(function(m){return IT.indexOf(m.n)>-1;});
    var CORD=["IT-Support & Tickets","Anfragen & Angebote","Bestellung & Lieferung","Reklamation & Beschwerde","Rechnung & Zahlung","Finanzen & Versicherung","IT-Mitteilungen","Verträge & Firmenmitteilungen","Marketing & Werbung","Personal & Bewerbung","Termine & Meetings","Einladungen & Veranstaltungen","Dank & Glückwunsch"];var cats=[],lv=["A2","B1","B2"];
    E.forEach(function(m){m.sp=emSpans(m);if(cats.indexOf(m.c)<0)cats.push(m.c);});cats.sort(function(a,b){var x=CORD.indexOf(a),y=CORD.indexOf(b);return (x<0?99:x)-(y<0?99:y);});
    var CI={"*":"🗂️","IT-Support & Tickets":"🎫","Anfragen & Angebote":"📨","Bestellung & Lieferung":"📦","Reklamation & Beschwerde":"⚠️","Rechnung & Zahlung":"💶","IT-Mitteilungen":"📢","Verträge & Firmenmitteilungen":"📑","Personal & Bewerbung":"👤","Termine & Meetings":"📅","Dank & Glückwunsch":"🤝","Finanzen & Versicherung":"🏦","Marketing & Werbung":"📣","Einladungen & Veranstaltungen":"🎟️"};var nv=0;E.forEach(function(m){nv+=m.v.length;});
    var tab="mod",st={q:"",c:"*",l:"*",open:false,todo:false},done=new Set(sget("itgw-em-done",[]));
    var wk=new Set(sget("itgw-emw-known",[])),ws={q:"",g:"*"};
    root.innerHTML='<div class="xrow">'+seg("emTab",[["mod","E-Mail-Modelle"],["wort","Wortschatz"],["phr","Redemittel"],["pr","Üben"],["sit","Situationen"],["orig","Originalvorlagen"],["chk","Checkliste"],["ai","KI-Prompts"]],"mod")+'</div><div id="emBody"></div>';
    function mark(m){var t=m.en,sp=[];m.sp.forEach(function(s,i){if(s)sp.push([s[0],s[1],i]);});sp.sort(function(a,b){return a[0]-b[0]||b[1]-a[1];});var out="",pos=0;
      sp.forEach(function(s){if(s[0]<pos)return;out+=esc(t.slice(pos,s[0]))+'<mark class="xmk" title="'+esc(m.v[s[2]][1])+'">'+esc(t.slice(s[0],s[1]))+'</mark>';pos=s[1];});
      return out+esc(t.slice(pos));}
    function modFiltered(){return E.filter(function(m){if(st.c!=="*"&&m.c!==st.c)return false;if(st.l!=="*"&&m.l!==st.l)return false;if(st.todo&&done.has(m.id))return false;if(st.q&&norm(m.t+" "+m.td+" "+m.s+" "+m.en+" "+m.c+" "+m.v.map(function(v){return v[0]+" "+v[1];}).join(" ")).indexOf(st.q)<0)return false;return true;});}
    function body(){var b=$("emBody");b.onclick=null;
      if(tab==="mod"){b.innerHTML='<p class="hint">'+E.length+' E-Mails aus der IT-Praxis in '+cats.length+' Themenbereichen. Sie decken alle Geschäftssituationen der Musterbriefe-Sammlung ab (Anfrage, Angebot, Reklamation, Mahnung, Bewerbung, Einladung, Kündigung, Glückwunsch …) – siehe Tab „Situationen“. Alle Texte haben IT-Bezug. Markierte Wörter sind Fachwortschatz; fahre mit der Maus darüber (oder tippe darauf), um die Übersetzung zu sehen. Insgesamt '+nv+' Wörter und Wendungen. Unter jeder E-Mail wartet eine Schreibaufgabe („Jetzt du“) mit Hilfen, Selbstcheck und Textprüfung bei Duck.ai.</p>'+
        searchBox("emQ","E-Mail suchen, z. B. ticket, invoice, complaint, Server …")+
        '<div class="ecats" id="emCat" role="group" aria-label="E-Mail-Typ">'+[["*","Alle Themen"]].concat(cats.map(function(c){return [c,c];})).map(function(o){var n=o[0]==="*"?E.length:E.filter(function(m){return m.c===o[0];}).length;return '<button type="button" class="ecat" data-v="'+esc(o[0])+'" aria-pressed="'+(o[0]===st.c)+'"><span class="ei" aria-hidden="true">'+(CI[o[0]]||"📧")+'</span><span class="et">'+esc(o[0]==="*"?"Alle E-Mail-Typen":o[1])+'</span><span class="en">'+n+'</span></button>';}).join("")+'</div>'+
        '<div class="xrow">'+seg("emLv",[["*","Alle Niveaus"],["A2","A2"],["B1","B1"],["B2","B2"]],st.l)+'<label class="chk"><input type="checkbox" id="emTodo"'+(st.todo?" checked":"")+'> nur noch nicht durchgearbeitet</label><label class="chk"><input type="checkbox" id="emOpen"'+(st.open?" checked":"")+'> Übersetzungen anzeigen</label></div>'+
        '<p class="hint" id="emCnt" role="status"></p><div id="emL"></div>';
        $("emQ").value=st.q;$("emQ").addEventListener("input",function(e){st.q=norm(e.target.value.trim());mod();});bindSeg("emCat",function(v){st.c=v;mod();});bindSeg("emLv",function(v){st.l=v;mod();});
        $("emTodo").addEventListener("change",function(e){st.todo=e.target.checked;mod();});$("emOpen").addEventListener("change",function(e){st.open=e.target.checked;mod();});mod();$("emL").addEventListener("toggle",wrToggle,true);
        b.onclick=function(e){var t=e.target.closest("button[data-act]");if(t){var m=E.filter(function(x){return x.id===t.getAttribute("data-id");})[0];var a=t.getAttribute("data-act");
            if(a==="mail")copy("Subject: "+m.s+"\n\n"+m.en,t);else if(a==="voc")copy(m.v.map(function(v){return v[0]+" = "+v[1];}).join("\n"),t);else if(a==="cv")copy(t.getAttribute("data-c"),t);}};
        $("emL").addEventListener("change",function(e){var id=e.target.getAttribute("data-done");if(!id)return;if(e.target.checked)done.add(id);else done.delete(id);sset("itgw-em-done",Array.from(done));$("emCnt").textContent=cnt(modFiltered().length);});}
      else if(tab==="wort"){wort(b);}
      else if(tab==="sit"){b.innerHTML='<p class="hint">Alle '+COV.length+' Geschäftssituationen der Musterbriefe-Sammlung (ca. 280 Briefe) und die passenden IT-E-Mails. Tippe auf eine E-Mail, um sie zu öffnen.</p>'+searchBox("sitQ","Situation suchen, z. B. Mahnung, Kündigung, Einladung …")+'<div id="sitL"></div>';
        function sl(q){var L=COV.filter(function(c){return !q||norm(c.t+" "+c.m.map(function(i){var m=E.filter(function(x){return x.id===i;})[0];return m?m.t+" "+m.c:"";}).join(" ")).indexOf(q)>=0;});
          $("sitL").innerHTML=L.map(function(c){return '<div class="xph esit"><span class="xe">'+esc(c.t)+(c.n>1?' <small class="ecp">('+c.n+' Briefe)</small>':'')+'</span><span class="esl">'+c.m.map(function(i){var m=E.filter(function(x){return x.id===i;})[0];return m?'<button type="button" class="ecat esb" data-go="'+esc(m.id)+'"><span class="ei" aria-hidden="true">'+(CI[m.c]||"📧")+'</span><span class="et">'+esc(m.t)+'</span><span class="en">'+esc(m.l)+'</span></button>':"";}).join("")+'</span></div>';}).join("")||'<p class="empty">Keine Treffer.</p>';}
        sl("");$("sitQ").addEventListener("input",function(e){sl(norm(e.target.value.trim()));});
        b.onclick=function(e){var t=e.target.closest("button[data-go]");if(!t)return;var m=E.filter(function(x){return x.id===t.getAttribute("data-go");})[0];if(!m)return;st.q=norm(m.t);st.c="*";st.l="*";tab="mod";var g=$("emTab");if(g)g.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x.getAttribute("data-v")==="mod"?"true":"false");});body();window.scrollTo({top:0,behavior:"smooth"});};}
      else if(tab==="phr"){b.innerHTML='<p class="hint">Tippe auf „Kopieren“, um einen Satz in deine E-Mail zu übernehmen. Ersetze Namen, Nummern und Zeiten durch deine eigenen Angaben. '+D.pb.reduce(function(n,c){return n+c[1].length;},0)+' Redemittel in '+D.pb.length+' Gruppen.</p>'+D.pb.map(function(c){return '<h2 class="sec">'+esc(c[0])+'</h2><div class="xtab">'+c[1].map(function(p){return '<div class="xph"><span class="xe">'+esc(p[0])+'</span><span class="xd">'+esc(p[1])+'</span><button type="button" class="btn" data-c="'+esc(p[0])+'">Kopieren</button></div>';}).join("")+'</div>';}).join("");
        b.onclick=function(e){var t=e.target.closest("button[data-c]");if(t)copy(t.getAttribute("data-c"),t);};}
      else if(tab==="pr"){practice(b);}
      else if(tab==="orig"){orig(b);}
      else if(tab==="chk"){var k="itgw-mailchk",s=new Set(sget(k,[]));b.innerHTML='<p class="hint">Gehe diese Liste vor dem Absenden jeder E-Mail durch.</p><div class="progbar"><i id="chkBar"></i></div><div id="chkL">'+D.check.map(function(c,i){return '<label class="chk xchk"><input type="checkbox" data-i="'+i+'"'+(s.has(i)?" checked":"")+'> '+esc(c)+'</label>';}).join("")+'</div><button class="btn" id="chkR">Zurücksetzen</button>';
        function bar(){$("chkBar").style.width=Math.round(s.size/D.check.length*100)+"%";}bar();
        $("chkL").addEventListener("change",function(e){var i=+e.target.getAttribute("data-i");if(e.target.checked)s.add(i);else s.delete(i);sset(k,Array.from(s));bar();});
        $("chkR").onclick=function(){s.clear();sset(k,[]);body();};}
      else{ai(b);}}
    function cnt(n){return n+" von "+E.length+" E-Mails · "+done.size+" durchgearbeitet";}
    function mod(){var L=modFiltered();$("emCnt").textContent=cnt(L.length);
      $("emL").innerHTML=L.map(function(m){var dn=done.has(m.id);
        return '<details class="course"'+((st.q&&L.length<4)?" open":"")+'><summary><span class="ehd"><b>'+esc(m.t)+'</b><span class="em"><span class="badge elv '+esc(m.l)+'">'+esc(m.l)+'</span><span class="badge ecp">'+(CI[m.c]||"📧")+' '+esc(m.c)+'</span>'+(dn?'<span class="badge nw">✓</span>':'')+'</span></span><span class="etd">'+esc(m.td)+'</span></summary><div class="xitems">'+
        '<p class="xsub">Subject: '+esc(m.s)+'</p><div class="xmail">'+mark(m)+'</div>'+
        '<details class="xdet"'+(st.open?" open":"")+'><summary>Deutsche Übersetzung</summary><div class="xmail de"><p class="xsub">Betreff: '+esc(m.s)+'</p>'+esc(m.de)+'</div></details>'+
        '<h2 class="xh3">Wortschatz zu dieser E-Mail ('+m.v.length+')</h2><div class="xtab">'+m.v.map(function(v){return '<div class="xph"><span class="xe">'+esc(v[0])+'</span><span class="xd">'+esc(v[1])+'</span><button type="button" class="btn" data-act="cv" data-id="'+esc(m.id)+'" data-c="'+esc(v[0])+'">Kopieren</button></div>';}).join("")+'</div>'+
        '<div class="xrow"><button type="button" class="btn key" data-act="mail" data-id="'+esc(m.id)+'">E-Mail kopieren</button><button type="button" class="btn" data-act="voc" data-id="'+esc(m.id)+'">Wortschatz kopieren</button><label class="chk"><input type="checkbox" data-done="'+esc(m.id)+'"'+(dn?" checked":"")+'> durchgearbeitet</label></div>'+
        '<p class="hint">Situation aus den Musterbriefen: '+esc(m.src)+'</p>'+(TK[m.id]?'<div class="ewr-box" data-id="'+esc(m.id)+'"></div>':'')+'</div></details>';}).join("")||'<p class="empty">Keine Treffer.</p>';wrOpen();}
    /* ---- Wortschatz ---- */
    function allWords(){var g=[];X.words.forEach(function(w){g.push({g:w[0],i:w[1].map(function(x){return [x[0],x[1],""];})});});
      cats.forEach(function(c){var seen={},items=[];E.forEach(function(m){if(m.c!==c)return;m.v.forEach(function(v,i){var k=v[0].toLowerCase();if(seen[k])return;seen[k]=1;items.push([v[0],v[1],m.id+":"+i]);});});g.push({g:c,i:items});});return g;}
    var WG=allWords();
    function wort(b){var tot=0;WG.forEach(function(g){tot+=g.i.length;});
      b.innerHTML='<p class="hint">'+tot+' Fachwörter und Wendungen rund um E-Mails und IT-Geschäftskommunikation. Format: <i>english = Deutsch</i>. Die ersten sechs Gruppen enthalten allgemeinen E-Mail- und Geschäftswortschatz; die weiteren stammen aus den E-Mail-Modellen.</p>'+
      searchBox("ewQ","Wort suchen, z. B. invoice, ticket, Anhang, Frist …")+'<div class="xrow">'+seg("ewG",[["*","Alle"]].concat(WG.map(function(g){return [g.g,g.g];})),ws.g)+'</div>'+
      '<div class="xrow"><button type="button" class="btn key" id="ewCards">Karteikarten üben</button><span class="hint" id="ewCnt"></span></div><div id="ewFlash" hidden></div><div id="ewList"></div>';
      $("ewQ").value=ws.q;$("ewQ").addEventListener("input",function(e){ws.q=norm(e.target.value.trim());wl();});bindSeg("ewG",function(v){ws.g=v;wl();});
      function items(){var out=[];WG.forEach(function(g){if(ws.g!=="*"&&g.g!==ws.g)return;g.i.forEach(function(x){if(ws.q&&norm(x[0]+" "+x[1]).indexOf(ws.q)<0)return;out.push([g.g,x]);});});return out;}
      function ex(ref){if(!ref)return"";var p=ref.split(":"),m=E.filter(function(x){return x.id===p[0];})[0],s=m&&m.sp[+p[1]];if(!s)return"";var a=m.en.lastIndexOf("\n",s[0])+1,z=m.en.indexOf("\n",s[1]);if(z<0)z=m.en.length;var ln=m.en.slice(a,z);return ln.length>240?"":ln;}
      function wl(){var L=items();$("ewCnt").textContent=L.length+" Einträge · "+wk.size+" gelernt";
        $("ewList").innerHTML=(L.slice(0,200).map(function(p){var x=p[1],k=x[0].toLowerCase();var e=ex(x[2]);return '<div class="xph xco'+(wk.has(k)?" done":"")+'"><span class="xe">'+esc(x[0])+'</span><span class="xd">'+esc(x[1])+(e?'<br><small>'+esc(e)+'</small>':'')+'</span><label class="chk"><input type="checkbox" data-k="'+esc(k)+'"'+(wk.has(k)?" checked":"")+'> gelernt</label></div>';}).join("")+(L.length>200?'<p class="hint">Es werden die ersten 200 Treffer gezeigt. Nutze Suche oder Filter.</p>':""))||'<p class="empty">Keine Treffer.</p>';}
      $("ewList").addEventListener("change",function(e){var k=e.target.getAttribute("data-k");if(!k)return;if(e.target.checked)wk.add(k);else wk.delete(k);sset("itgw-emw-known",Array.from(wk));wl();});
      $("ewCards").addEventListener("click",function(){var q=shuffle(items().filter(function(p){return!wk.has(p[1][0].toLowerCase());})).slice(0,20),i=0,box=$("ewFlash");box.hidden=false;
        function show(){if(i>=q.length){box.innerHTML='<div class="xq"><h3>Runde beendet</h3><button class="btn key" id="ewX">Schließen</button></div>';$("ewX").onclick=function(){box.hidden=true;wl();};return;}
          var x=q[i][1];box.innerHTML='<div class="xq"><p class="hint">Karte '+(i+1)+' / '+q.length+' · '+esc(q[i][0])+'</p><div class="xbig">'+esc(x[0])+'</div><div id="ewB" hidden><b>'+esc(x[1])+'</b><div class="xex">'+esc(ex(x[2]))+'</div></div><div class="xrow"><button class="btn key" id="ewR">Antwort zeigen</button><button class="btn" id="ewOk" hidden>Gewusst</button><button class="btn" id="ewNo" hidden>Nochmal</button><button class="btn" id="ewE">Beenden</button></div></div>';
          $("ewR").onclick=function(){$("ewB").hidden=false;$("ewR").hidden=true;$("ewOk").hidden=false;$("ewNo").hidden=false;};
          $("ewOk").onclick=function(){wk.add(x[0].toLowerCase());sset("itgw-emw-known",Array.from(wk));i++;show();};$("ewNo").onclick=function(){q.push(q[i]);i++;show();};$("ewE").onclick=function(){box.hidden=true;wl();};}
        show();});
      wl();}
    /* ---- Originalvorlagen ---- */
    function orig(b){var oc=[];ML.forEach(function(m){if(oc.indexOf(m.c)<0)oc.push(m.c);});var os={q:"",c:"*"};
      b.innerHTML='<p class="hint">'+ML.length+' englische Musterbriefe mit IT-Bezug und deutscher Übersetzung. Jedes Dokument öffnet sich in Google Docs (nur Ansicht). Allgemeine Vorlagen ohne IT-Bezug (z. B. Geburtstags- oder Immobilienbriefe) sind hier nicht mehr aufgeführt; ihre Situationen findest du als IT-E-Mails unter „E-Mail-Modelle“.</p>'+searchBox("eoQ","Vorlage suchen, z. B. software, system, complaint …")+'<div class="xrow">'+seg("eoCat",[["*","Alle"]].concat(oc.map(function(c){return [c,c];})),"*")+'</div><p class="hint" id="eoCnt"></p><div id="eoL" class="xtab"></div>';
      function l(){var L=ML.filter(function(m){return(os.c==="*"||m.c===os.c)&&(!os.q||norm(m.en+" "+m.de+" "+m.c).indexOf(os.q)>-1);});$("eoCnt").textContent=L.length+" Vorlagen";
        $("eoL").innerHTML=L.map(function(m){return '<div class="xrw xml"><b>'+("0"+m.n).slice(-2)+'</b><span>'+esc(m.en)+'<br><small>'+esc(m.de)+'</small></span><span class="badge">'+esc(m.c)+'</span>'+ext(docUrl(m.id),"Öffnen")+'</div>';}).join("")||'<p class="empty">Keine Treffer.</p>';}
      $("eoQ").addEventListener("input",function(e){os.q=norm(e.target.value.trim());l();});bindSeg("eoCat",function(v){os.c=v;l();});l();}
    /* ---- KI-Prompts ---- */
    function ai(b){var P="Act as an IT English trainer. Write a realistic business e-mail in American English about the following situation: [SITUATION, e.g. a customer complains about a delayed server delivery]. Level: [A2 / B1 / B2]. Requirements: IT-related content only (hardware, software, network, security, support, licenses or cloud). Include a concrete subject line, greeting, 4–6 short paragraphs, a polite request with a deadline, an attachment reference and a closing with signature. Use at least 12 IT and e-mail collocations (format: english collocation = German translation, lowercase). Then give a German translation of the e-mail and a list of the 12 collocations. Finish with five gap-fill questions and an answer key.";
      b.innerHTML='<p class="hint">Mit diesen Prompts erstellst du in einer KI deiner Wahl passende Übungs-E-Mails. Kopiere den Text aus dem Dokument und füge ihn in die KI ein.</p><div class="xlinks">'+
        [["IT E-Mails · A1–A2","1iArAata8YzrlkADb06LDFnf5d3B3h1S2ibsO2BP4t4I"],["IT E-Mails · B1–B2","17vRnMgxJ-fgGGQQMpJyyRJgrsT4s7RNwLq2p-gPJ7PA"],["IT E-Mails · C1–C2","1qVwQHstTYE5vZ9_hsRljeP7GPxvV4RTgVKBczEjP9_Y"],["IT E-Mails · alle Niveaus","1glimt0oIUvUcaTRm0izaz3ycjT5-RXyx7mOblmf39Vo"],["E-Mail Builder (B1–B2, EN–DE)","1KcteI1c9N96Y6GTSpGqi7h7_8oQtBBajTZv3sUF_ogQ"]].map(function(x){return '<div class="xlk"><b>'+esc(x[0])+'</b><br>'+ext(docUrl(x[1]),"Prompt öffnen")+'</div>';}).join("")+'</div>'+
        '<h2 class="sec">Kurzer Prompt: neue IT-E-Mail mit Wortschatz</h2><p class="hint">Ersetze die Angaben in eckigen Klammern. Prüfe Übersetzung und Fachbegriffe immer selbst.</p><pre class="xpre" id="emP">'+esc(P)+'</pre><button class="btn key" id="emPc">Prompt kopieren</button><p class="hint">Mehr Prompts findest du in der <a href="#prompts">Prompt-Bibliothek</a>.</p>';
      $("emPc").onclick=function(){copy(P,this);};}
    /* ---- Üben ---- */
    /* Punkte (31.12.2026): 10 je erste richtige Antwort in Übung 1 und 2, 30 für eine E-Mail in der richtigen Reihenfolge beim ersten Versuch dieser E-Mail.
       Jede Aufgabe zählt einmal (geloest.js) und kommt danach nicht wieder, bis alles gelöst ist. Stand: emProg1 {p: Punkte, ok: gelöste Aufgaben} (Rangliste: "em" = E-Mail-Trainer). */
    var DN=window.GWDone;
    function emId(k){return DN?DN.id(k,""):"";}
    function emOpen(l,f){return DN?l.filter(function(x){return !DN.has(emId(f(x)));}):l;}
    function emWin(k,n){if(!DN||!DN.add(emId(k)))return 0;var o=sget("emProg1",{});o.p=(+o.p||0)+n;o.ok=(+o.ok||0)+1;sset("emProg1",o);return n;}
    function emLine(l,f){return DN?'<p class="hint">'+DN.of(l.length-emOpen(l,f).length,l.length,"Aufgaben")+' · Jede Aufgabe gibt einmal Punkte.</p>':'';}
    function emEnd(sc,n,pt,free,id){return '<div class="xq"><h3>Ergebnis: '+sc+' / '+n+(pt?' · +'+pt+' Punkte':'')+'</h3>'+(free?'<p class="hint">Wiederholung ohne Punkte: Diese Aufgaben hast du alle schon gelöst.</p>':'')+'<button class="btn key" id="'+id+'">'+(free?'Ohne Punkte wiederholen':'Weiter üben')+'</button></div>';}
    function practice(b){b.innerHTML='<h2 class="sec">1 · Lückentext</h2><div id="emGap"></div><h2 class="sec">2 · Wortschatz im Kontext</h2><div id="emCtx"></div><h2 class="sec">3 · E-Mail in die richtige Reihenfolge bringen</h2><div id="emOrd"></div>';gap();ctx();ord();}
    function gap(){var gk=function(q){return "em|g|"+q[0];},op=emOpen(D.gaps,gk),free=!op.length,Q=shuffle(free?D.gaps:op).slice(0,8),i=0,sc=0,pt=0,g=$("emGap");
      function show(){if(i>=Q.length){g.innerHTML=emEnd(sc,Q.length,pt,!emOpen(D.gaps,gk).length,"gA")+emLine(D.gaps,gk);$("gA").onclick=gap;return;}
        var q=Q[i],o=shuffle(q[1].map(function(t,j){return [t,j===q[2]];}));
        g.innerHTML='<div class="xq"><p class="hint">'+(i+1)+' / '+Q.length+(free?' · Wiederholung ohne Punkte':'')+'</p><p class="xs">'+esc(q[0])+'</p>'+o.map(function(x,j){return '<button type="button" class="xopt" data-j="'+j+'">'+esc(x[0])+'</button>';}).join("")+'<div id="gFb" aria-live="polite"></div></div>';
        g.querySelectorAll(".xopt").forEach(function(btn){btn.onclick=function(){var good=o[+btn.dataset.j][1],w=good?emWin(gk(q),10):0;if(good)sc++;pt+=w;g.querySelectorAll(".xopt").forEach(function(x){x.disabled=true;if(o[+x.dataset.j][1])x.classList.add("good");});if(!good)btn.classList.add("bad");$("gFb").innerHTML='<p>'+(good?"✅ ":"❌ ")+(w?"<b>+"+w+" Punkte.</b> ":"")+esc(q[3])+'</p><button class="btn key" id="gN">Weiter</button>';$("gN").onclick=function(){i++;show();};$("gN").focus();};});}
      show();}
    function ctxPool(){var P=[];E.forEach(function(m){m.v.forEach(function(v,i){var s=m.sp[i];if(!s)return;var a=m.en.lastIndexOf("\n",s[0])+1,z=m.en.indexOf("\n",s[1]);if(z<0)z=m.en.length;var ln=m.en.slice(a,z),off=s[0]-a;
        var sa=0,sz=ln.length,r=/[.!?]\s/g,x;while((x=r.exec(ln))){if(x.index+1<=off)sa=x.index+2;else{sz=x.index+1;break;}}
        var sent=ln.slice(sa,sz);if(sent.length<28||sent.length>200)return;var ans=m.en.slice(s[0],s[1]);var bl=sent.slice(0,off-sa)+"_____"+sent.slice(s[1]-a-sa);
        P.push({s:bl,a:ans,de:v[1],c:m.c,w:ans.split(/\s+/).length});});});return P;}
    var CP=null;
    function ctx(){if(!CP)CP=ctxPool();var ck=function(q){return "em|c|"+q.s+"|"+q.a;},op=emOpen(CP,ck),free=!op.length,Q=shuffle(free?CP:op).slice(0,8),i=0,sc=0,pt=0,g=$("emCtx");
      function show(){if(i>=Q.length){g.innerHTML=emEnd(sc,Q.length,pt,!emOpen(CP,ck).length,"cA")+emLine(CP,ck);$("cA").onclick=ctx;return;}
        var q=Q[i],al=q.a.toLowerCase(),pool=CP.filter(function(p){return p.a.toLowerCase()!==al&&p.c===q.c&&Math.abs(p.w-q.w)<=1;});if(pool.length<3)pool=CP.filter(function(p){return p.a.toLowerCase()!==al&&Math.abs(p.w-q.w)<=1;});
        var seen={},d=[];shuffle(pool).forEach(function(p){var k=p.a.toLowerCase();if(!seen[k]&&d.length<3){seen[k]=1;d.push(p.a);}});
        var o=shuffle(d.concat([q.a]));
        g.innerHTML='<div class="xq"><p class="hint">'+(i+1)+' / '+Q.length+' · Welche Wendung passt in die Lücke?'+(free?' · Wiederholung ohne Punkte':'')+'</p><p class="xs">'+esc(q.s)+'</p>'+o.map(function(w){return '<button type="button" class="xopt" data-w="'+esc(w)+'">'+esc(w)+'</button>';}).join("")+'<div id="cFb" aria-live="polite"></div></div>';
        g.querySelectorAll(".xopt").forEach(function(btn){btn.onclick=function(){var good=btn.dataset.w===q.a,w=good?emWin(ck(q),10):0;if(good)sc++;pt+=w;g.querySelectorAll(".xopt").forEach(function(x){x.disabled=true;if(x.dataset.w===q.a)x.classList.add("good");});if(!good)btn.classList.add("bad");$("cFb").innerHTML='<p>'+(good?"✅ Richtig. "+(w?"<b>+"+w+" Punkte.</b> ":""):"❌ Richtig wäre: <b>"+esc(q.a)+"</b>. ")+'Bedeutung: '+esc(q.de)+'</p><button class="btn key" id="cN">Weiter</button>';$("cN").onclick=function(){i++;show();};$("cN").focus();};});}
      show();}
    function parts(m){var P=["Subject: "+m.s],lines=m.en.split("\n"),cl=/^(kind|best|warm|yours|sincerely|best wishes|regards)/i;
      for(var i=0;i<lines.length;i++){var ln=lines[i];
        if(cl.test(ln)&&/,\s*$/.test(ln)){P.push(lines.slice(i).join("\n"));break;}
        var last=P.length>1?P[P.length-1]:"";
        if(P.length>1&&(/^(–|\d+\.|\d+ x )/.test(ln)||/^[A-Z][A-Za-z\- ]{1,20}: /.test(ln)&&/(:|\n)/.test(last)&&(last.slice(-1)===":"||/\n(–|\d+\.|\d+ x |[A-Z][A-Za-z\- ]{1,20}: )/.test(last)))){P[P.length-1]=last+"\n"+ln;}
        else P.push(ln);}
      return P;}
    function ord(){var ok=function(m){return "em|o|"+m.id;},all=E.filter(function(m){return parts(m).length<=9;}),op=emOpen(all,ok),pool=op.length?op:all;var pick=pool[Math.floor(Math.random()*pool.length)],o=$("emOrd");
      var corr=parts(pick),items=shuffle(corr.map(function(t,j){return {t:t,j:j};})),sel=[],tried=false;
      function r(){o.innerHTML='<div class="xq"><p class="hint">'+esc(pick.t)+' · '+esc(pick.l)+' · Tippe die Teile in der richtigen Reihenfolge an. 30 Punkte, wenn es beim ersten Versuch stimmt.</p><div class="xpick">'+sel.map(function(p,k){return '<div class="xp">'+(k+1)+'. '+esc(p.t).replace(/\n/g,"<br>")+'</div>';}).join("")+'</div><div class="xpool">'+items.filter(function(x){return sel.indexOf(x)<0;}).map(function(x){return '<button type="button" class="xopt" data-j="'+x.j+'">'+esc(x.t).replace(/\n/g,"<br>")+'</button>';}).join("")+'</div><div class="xrow"><button class="btn" id="oU">Zurück</button><button class="btn" id="oN">Andere E-Mail</button></div><div id="oFb" aria-live="polite"></div></div>';
        o.querySelectorAll(".xpool .xopt").forEach(function(bt){bt.onclick=function(){sel.push(items.filter(function(x){return x.j===+bt.dataset.j;})[0]);r();if(sel.length===corr.length){var okAll=sel.every(function(p,k){return p.j===k;}),w=okAll&&!tried?emWin(ok(pick),30):0;if(!okAll)tried=true;$("oFb").innerHTML=okAll?'<p>✅ Perfekt! So ist die E-Mail aufgebaut.'+(w?' <b>+'+w+' Punkte.</b>':'')+'</p>'+emLine(all,ok):'<p>❌ Noch nicht ganz. Typische Reihenfolge: Betreff → Anrede → Grund → Details → Bitte → Dank → Gruß. <button class="btn" id="oR">Neu versuchen</button></p>';var rr=$("oR");if(rr)rr.onclick=function(){sel=[];r();};}};});
        $("oU").onclick=function(){sel.pop();r();};$("oN").onclick=ord;}
      r();}
/* ---- Schreibpanel: "Jetzt du schreibst" (Aufgabe, Hilfen, Selbstcheck, Duck.ai) ---- */
var WR_RULES=[
[/\binformations\b/i,"„information“ ist unzählbar und hat keinen Plural."],
[/\b(advices|equipments|softwares|feedbacks)\b/i,"Unzählbar: advice, equipment, software und feedback haben keinen Plural."],
[/\b(until|till)\s+(mon|tues|wednes|thurs|fri|satur|sun)day\b|\b(until|till)\s+\d/i,"Bei einer Frist („spätestens bis“) nimmt man meist „by“: by Friday, by 3 p.m."],
[/(^|[\s(])i(?=[\s,.!?]|['’])/m,"„I“ wird immer großgeschrieben."],
[/\b(vpn|mfa|sla|erp|crm|dns|dhcp|api|pc|usb|lan|wlan)\b/,"Akronyme schreibt man groß: VPN, MFA, SLA, PC …"],
[/\bbecome\b/i,"become heißt „werden“, nicht „bekommen“. Nimm get oder receive."],
[/\bactual(ly)?\b/i,"actual heißt „tatsächlich“, nicht „aktuell“. Für „aktuell“: current oder latest."],
[/\beventually\b/i,"eventually heißt „schließlich“, nicht „eventuell“ (= possibly)."],
[/\bI want (that|you|to)\b|\bI would like that\b/i,"Höflicher: „Could you please …?“ oder „I would like to …“."],
[/\b(make|made) a ticket\b/i,"Ein Ticket „macht“ man nicht: open, create oder submit a ticket."],
[/\bsince \d+ (minutes?|hours?|days?|weeks?)\b/i,"since + Zeitpunkt, for + Zeitraum: since 8 a.m., aber for two hours."],
[/\b(kind|best) regards(?![,\w])/i,"Nach der Schlussformel steht ein Komma: Kind regards,"]];
function wrWords(t){return (t.match(/[A-Za-zÄÖÜäöüß0-9'’-]+/g)||[]).length;}
function wrAnalyze(m,T,t){
  var tk=emTok(t),used=m.v.filter(function(v){return emFind(v[0],tk);}).length;
  var sg=[["Betreff",/^\s*subject:\s*\S/im.test(t)],["Anrede",/^\s*(dear|hello|hi|good morning)\b/im.test(t)],["Schlussformel",/(kind regards|best regards|yours sincerely|yours faithfully|sincerely|best wishes|warm regards|regards|many thanks)/i.test(t)]];
  var pts=T.p.map(function(p){var ok=false;try{ok=new RegExp(p[1],"i").test(t);}catch(e){}return ok;});
  var hints=[];WR_RULES.forEach(function(r){var x=t.match(r[0]);if(x)hints.push([x[0].trim(),r[1]]);});
  return {w:wrWords(t),used:used,sg:sg,pts:pts,hints:hints};}
function wrPrompt(m,T,t){return 'Du bist ein freundlicher Englischtrainer für IT-Umschüler/innen (Muttersprache Deutsch, Niveau '+m.l+'). Bitte prüfe meine englische E-Mail.\n\nAufgabe: '+T.g+'\n\nDiese Inhalte sollen vorkommen: '+T.p.map(function(p){return p[0];}).join('; ')+'.\n\nRegeln: Behalte meine Formulierungen, wo sie richtig sind, und schreibe nicht alles neu. Antworte auf Deutsch, Beispiele auf Englisch, kurz und einfach (Niveau '+m.l+').\n\nGib genau diese Teile aus:\n1. Korrigierte Version meiner E-Mail\n2. Meine Fehler als Liste: falsch → richtig – kurze Erklärung (Grammatik, Wortwahl, Stil oder Rechtschreibung)\n3. Zwei Dinge, die schon gut sind\n4. Fehlt etwas aus den Inhalten der Aufgabe?\n5. Drei Lückensätze mit meinen typischen Fehlern, Lösungen am Ende\n\nMeine E-Mail:\n---\n'+t+'\n---';}
function wrDiff(a,b){var A=a.match(/\n|[^\s]+/g)||[],B=b.match(/\n|[^\s]+/g)||[],n=A.length,k=B.length,L=[],i,j;for(i=0;i<=n;i++)L.push(new Uint16Array(k+1));
  for(i=n-1;i>=0;i--)for(j=k-1;j>=0;j--)L[i][j]=A[i]===B[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  var o=[];i=0;j=0;while(i<n&&j<k){if(A[i]===B[j]){o.push(["=",A[i]]);i++;j++;}else if(L[i+1][j]>=L[i][j+1]){o.push(["-",A[i]]);i++;}else{o.push(["+",B[j]]);j++;}}
  while(i<n)o.push(["-",A[i++]]);while(j<k)o.push(["+",B[j++]]);return o;}
function wrDiffHtml(a,b){var d=wrDiff(a,b),h="",ch=0;d.forEach(function(x){var t=x[1];if(t==="\n"){if(x[0]!=="-")h+="\n";return;}
  if(x[0]==="=")h+=esc(t)+" ";else if(x[0]==="-"){h+="<del>"+esc(t)+"</del> ";ch++;}else{h+="<ins>"+esc(t)+"</ins> ";ch++;}});return {h:h,ch:ch};}
function wrPanel(m,T){var hp=sget("itgw-emw-h-"+m.id,m.l==="A2"?"hi":(m.l==="B1"?"mid":"lo"));if(["hi","mid","lo"].indexOf(hp)<0)hp="mid";
  var tg=m.l==="A2"?"60–110":(m.l==="B1"?"90–160":"110–190");
  return '<section class="ewr" data-help="'+hp+'"><h3>✍️ Jetzt du: Schreibe eine ähnliche E-Mail</h3>'+
  '<div class="ewr-task"><span class="ewr-lab">Aufgabe</span><p>'+esc(T.g)+'</p></div>'+
  '<div class="ewr-row"><span class="ewr-lab">Hilfe</span><span class="ewr-seg" role="group" aria-label="Menge der Hilfen">'+[["hi","viel"],["mid","mittel"],["lo","wenig"]].map(function(o){return '<button type="button" data-h="'+o[0]+'" aria-pressed="'+(o[0]===hp)+'">'+o[1]+'</button>';}).join("")+'</span></div>'+
  '<span class="ewr-lab">Das soll in deine E-Mail</span><ul class="ewr-pts">'+T.p.map(function(p){return '<li>'+esc(p[0])+'</li>';}).join("")+'</ul>'+
  '<div class="h-mid"><span class="ewr-lab">Satzanfänge (antippen zum Einfügen)</span><div class="ewr-chips">'+T.st.map(function(s,k){return '<button type="button" class="ewr-chip" data-ins="s'+k+'">'+esc(s)+'</button>';}).join("")+'</div>'+
  '<span class="ewr-lab">Wendungen aus der Muster-E-Mail</span><div class="ewr-chips">'+m.v.map(function(v,k){return '<button type="button" class="ewr-chip v" data-ins="v'+k+'" title="'+esc(v[1])+'">'+esc(v[0])+'</button>';}).join("")+'</div></div>'+
  '<div class="h-hi ewr-row"><button type="button" class="btn" data-frame="1">📋 Gerüst einfügen (Lückentext)</button><span class="hint">Ersetze jedes „…“ durch deine eigenen Angaben.</span></div>'+
  '<label class="ewr-lab" for="wt-'+esc(m.id)+'">Deine E-Mail (Englisch)</label><textarea class="wt" id="wt-'+esc(m.id)+'" spellcheck="false" placeholder="Subject: …&#10;Dear …,&#10;&#10;…"></textarea>'+
  '<div class="ewr-row"><button type="button" class="btn" data-clear="1">🗑️ Neu anfangen (Text löschen)</button><button type="button" class="btn" data-undo="1" hidden>↩ Rückgängig</button><span class="ewr-msg" data-m role="status"></span></div>'+
  '<div class="ewr-meter"><span>Wörter: <b data-w>0</b> (Ziel: '+tg+')</span><span>Wendungen aus dem Muster: <b data-u>0</b> / '+m.v.length+'</span><span data-s></span></div>'+
  '<p class="hint">Inhalts-Check: Die Haken oben erscheinen automatisch, wenn passende Schlüsselwörter vorkommen (nur eine Schätzung).</p>'+
  '<ul class="ewr-hints" data-hn aria-live="polite"></ul>'+
  '<div class="ewr-ai"><span class="ewr-lab">Text prüfen lassen</span><div class="ewr-row"><a class="btn key" data-duck target="_blank" rel="noopener noreferrer" href="https://duck.ai">🦆 Bei Duck.ai prüfen lassen</a><button type="button" class="btn" data-copy="1">Prompt kopieren</button></div>'+
  '<p class="hint">Duck.ai öffnet in einem neuen Tab mit deinem Text und einem fertigen Prompt (ohne Anmeldung). Erscheint der Text dort nicht, nimm „Prompt kopieren“ und füge ihn selbst ein. Schreibe nur erfundene Namen und keine echten Firmendaten. Die KI kann sich irren: Prüfe die Korrekturen mit der Muster-E-Mail und deinem Wissen.</p>'+
  '<details class="xdet"><summary>Prompt ansehen</summary><textarea class="pv" readonly data-pv aria-label="Prompt"></textarea></details>'+
  '<details class="xdet"><summary>Danach: Korrigierte Version vergleichen</summary><p class="hint">Füge hier die korrigierte E-Mail von Duck.ai ein. Du siehst dann, was sich geändert hat: <del>gelöscht</del> und <ins>neu</ins>.</p><textarea class="fx" data-fx aria-label="Korrigierte Version" placeholder="Korrigierte Version hier einfügen …"></textarea><div class="ewr-row"><button type="button" class="btn" data-cmp="1">Vergleichen</button><span class="hint" data-cn></span></div><div class="ewr-out" data-do hidden></div></details></div></section>';}
function wrInit(box){if(!box||box.getAttribute("data-r"))return;var id=box.getAttribute("data-id"),T=TK[id],m=E.filter(function(x){return x.id===id;})[0];if(!T||!m)return;box.setAttribute("data-r","1");
  box.innerHTML=wrPanel(m,T);
  var sec=box.querySelector(".ewr"),ta=sec.querySelector("textarea.wt"),dk=sec.querySelector("[data-duck]"),pv=sec.querySelector("[data-pv]"),msg=sec.querySelector("[data-m]"),stash="";
  var sv=sget("itgw-emw-t-"+id,"");ta.value=typeof sv==="string"?sv:"";
  function say(t){msg.textContent=t;if(t)setTimeout(function(){msg.textContent="";},3500);}
  function upd(){var t=ta.value,a=wrAnalyze(m,T,t);sset("itgw-emw-t-"+id,t);
    sec.querySelector("[data-w]").textContent=a.w;sec.querySelector("[data-u]").textContent=a.used;
    sec.querySelector("[data-s]").innerHTML=a.sg.map(function(s){return '<span class="ewr-st'+(s[1]?" y":"")+'">'+(s[1]?"✓ ":"○ ")+s[0]+'</span>';}).join(" ");
    sec.querySelectorAll(".ewr-pts li").forEach(function(li,k){li.className=a.pts[k]?"y":"";});
    sec.querySelector("[data-hn]").innerHTML=a.hints.map(function(h){return '<li><code>'+esc(h[0])+'</code> → '+esc(h[1])+'</li>';}).join("");
    var p=wrPrompt(m,T,t.trim()||"(noch kein Text)");pv.value=p;dk.href="https://duck.ai/?q="+encodeURIComponent(p);}
  function ins(txt){var s=ta.selectionStart,en=ta.selectionEnd,v=ta.value,pre=v.slice(0,s),sp=pre&&!/[\s\n]$/.test(pre)?" ":"";ta.value=pre+sp+txt+" "+v.slice(en);var c=(pre+sp+txt+" ").length;ta.focus();ta.setSelectionRange(c,c);upd();}
  ta.addEventListener("input",function(){sec.querySelector("[data-undo]").hidden=true;stash="";upd();});
  sec.addEventListener("click",function(ev){var b=ev.target.closest("button");if(!b||!sec.contains(b))return;
    if(b.dataset.h){sec.dataset.help=b.dataset.h;sset("itgw-emw-h-"+id,b.dataset.h);sec.querySelectorAll(".ewr-seg button").forEach(function(x){x.setAttribute("aria-pressed",x===b);});return;}
    if(b.dataset.ins){var k=+b.dataset.ins.slice(1);ins(b.dataset.ins.charAt(0)==="s"?T.st[k]:m.v[k][0]);return;}
    if(b.dataset.frame){ta.value=ta.value.trim()?ta.value.replace(/\s+$/,"")+"\n\n"+T.fr:T.fr;upd();ta.focus();return;}
    if(b.dataset.copy){var t=pv.value;(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).then(function(){say("Prompt kopiert. Jetzt bei Duck.ai einfügen.");},function(){var d=pv.closest("details");if(d)d.open=true;pv.focus();pv.select();say("Kopieren gesperrt: Text ist markiert, bitte Strg+C.");});return;}
    if(b.dataset.clear){if(!ta.value)return;stash=ta.value;ta.value="";sec.querySelector("[data-fx]").value="";var dd=sec.querySelector("[data-do]");dd.hidden=true;dd.innerHTML="";sec.querySelector("[data-cn]").textContent="";upd();sec.querySelector("[data-undo]").hidden=false;ta.focus();say("Text gelöscht. Du kannst neu anfangen.");return;}
    if(b.dataset.undo){ta.value=stash;stash="";b.hidden=true;upd();ta.focus();return;}
    if(b.dataset.cmp){var f=sec.querySelector("[data-fx]").value,o=sec.querySelector("[data-do]");if(!f.trim()||!ta.value.trim()){sec.querySelector("[data-cn]").textContent="Es fehlt ein Text.";return;}var r=wrDiffHtml(ta.value,f);o.hidden=false;o.innerHTML=r.h;sec.querySelector("[data-cn]").textContent=r.ch?r.ch+" Änderungen":"Keine Unterschiede.";}});
  upd();}
function wrOpen(){var L=$("emL");if(L)L.querySelectorAll("details.course[open] .ewr-box").forEach(wrInit);}
function wrToggle(e){var d=e.target;if(d&&d.open&&d.classList&&d.classList.contains("course")){var bx=d.querySelector(".ewr-box");if(bx)wrInit(bx);}}
if(!$("ewrCss")){var wrC=document.createElement("style");wrC.id="ewrCss";wrC.textContent=".ewr-box{margin-top:18px}.ewr{border:2px solid #00B2CA;border-radius:14px;padding:14px 16px;background:rgba(0,178,202,.06)}.ewr h3{margin:0 0 8px;font-size:1.08rem}.ewr-task{background:rgba(128,128,128,.13);border-radius:10px;padding:10px 13px;margin:8px 0}.ewr-task p{margin:4px 0 0}.ewr-lab{font-size:.76rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;opacity:.7}.ewr-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}.ewr-seg{display:inline-flex;border:1px solid rgba(128,128,128,.4);border-radius:10px;overflow:hidden}.ewr-seg button{background:transparent;color:inherit;border:0;padding:6px 12px;font:inherit;font-size:.88rem;cursor:pointer;opacity:.8}.ewr-seg button[aria-pressed=true]{background:#00B2CA;color:#04141a;font-weight:700;opacity:1}.ewr-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.ewr-chip{background:rgba(128,128,128,.12);color:inherit;border:1px solid rgba(128,128,128,.35);border-radius:99px;padding:5px 11px;font:inherit;font-size:.86rem;cursor:pointer;text-align:left}.ewr-chip:hover{border-color:#00B2CA}.ewr-chip.v{border-style:dashed}.ewr button:focus-visible,.ewr a:focus-visible,.ewr textarea:focus-visible,.ewr summary:focus-visible{outline:2px solid #00B2CA;outline-offset:2px}.ewr textarea.wt{display:block;width:100%;min-height:230px;resize:vertical;background:rgba(128,128,128,.08);color:inherit;border:1px solid rgba(128,128,128,.4);border-radius:10px;padding:12px;font:15px/1.6 var(--mono,ui-monospace,monospace)}.ewr[data-help=lo] .h-mid,.ewr[data-help=lo] .h-hi{display:none}.ewr[data-help=mid] .h-hi{display:none}.ewr-pts{list-style:none;margin:6px 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:4px 14px}.ewr-pts li{font-size:.92rem}.ewr-pts li:before{content:'○ ';opacity:.6}.ewr-pts li.y:before{content:'✓ ';color:#16a34a;font-weight:700;opacity:1}.ewr-meter{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:.9rem;margin:8px 0;opacity:.95}.ewr-st{display:inline-block;border-radius:99px;padding:1px 10px;font-size:.82rem;border:1px solid rgba(128,128,128,.45);opacity:.75}.ewr-st.y{border-color:#16a34a;color:#16a34a;opacity:1}.ewr-hints{margin:8px 0;padding:0;list-style:none}.ewr-hints li{background:rgba(217,119,6,.13);border-left:3px solid #d97706;padding:6px 10px;margin:5px 0;border-radius:0 8px 8px 0;font-size:.92rem}.ewr-hints code{background:rgba(128,128,128,.2);padding:0 5px;border-radius:4px}.ewr-ai{margin-top:14px;padding-top:12px;border-top:1px dashed rgba(128,128,128,.45)}.ewr-msg{font-size:.88rem;color:#16a34a}.ewr textarea.pv{display:block;width:100%;min-height:120px;background:rgba(128,128,128,.08);color:inherit;border:1px solid rgba(128,128,128,.4);border-radius:8px;padding:8px;font:12.5px/1.5 var(--mono,ui-monospace,monospace);margin-top:8px}.ewr textarea.fx{display:block;width:100%;min-height:110px;background:rgba(128,128,128,.08);color:inherit;border:1px solid rgba(128,128,128,.4);border-radius:8px;padding:10px;font:14px/1.5 var(--mono,ui-monospace,monospace)}.ewr-out{white-space:pre-wrap;line-height:1.7;background:rgba(128,128,128,.08);border:1px solid rgba(128,128,128,.4);border-radius:10px;padding:12px;margin-top:8px}.ewr ins{background:rgba(34,197,94,.22);color:#15803d;text-decoration:none;border-radius:3px;padding:0 2px}.ewr del{background:rgba(239,68,68,.2);color:#b91c1c;border-radius:3px;padding:0 2px}";document.head.appendChild(wrC);}
    bindSeg("emTab",function(v){tab=v;body();});body();
  }).catch(function(){root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden. Bitte Seite neu laden.</p>';});
};

})();
