/* Seite Gruppenaufgaben: Liste und Trainer-Protokoll. Bis 27.12.2026 stand dieser Teil in index.html; lazy.js lädt ihn, wenn die Seite geöffnet wird. */
  (function(){
    var G=[
    ["Warm-ups und Kennenlernen",[
      ["Getting-to-Know-Each-Other Activities","Sich vorstellen, eine Partnerin oder einen Partner interviewen und einen Fakt über sie oder ihn berichten","Partnerarbeit, dann Gruppe"],
      ["Small Talk and Professional Small Talk","Begrüßung und Smalltalk üben, zum Beispiel über Wochenende und Arbeitsweg, und den Einstieg in ein Meeting","Partnerarbeit"],
      ["Common English Phrase Review","Häufige Redewendungen für Arbeitssituationen wiederholen und in Mini-Dialogen verwenden","Plenum"],
      ["Speaking Fluency and Response-Speed Practice","Schnelle Fragen zu IT-Themen mit kurzer Antwortzeit beantworten","Partnerarbeit"]]],
    ["Sprechen und Diskutieren",[
      ["IT Topic Discussion and Conversation","Ein IT-Thema anhand von Leitfragen besprechen, mit Begründungen und Beispielen","Gruppen mit 3 bis 4 Personen"],
      ["Opinion Phrase Practice","Auf kurze IT-Aussagen mit festen Meinungsphrasen reagieren (zustimmen, widersprechen, teilweise zustimmen)","Partnerarbeit"],
      ["Debate and Argumentation Practice","Zugeloste Seiten eines Themas vertreten (zum Beispiel Cloud gegen On-Premises) und auf Gegenargumente reagieren","Zwei Teams"],
      ["Comparing and Evaluating Technical Options","Tools oder Lösungen nach Vor- und Nachteilen vergleichen und eine Empfehlung geben","Gruppenarbeit"],
      ["Image and Multimedia Conversation","Ein Foto, einen Screenshot, ein Diagramm oder einen kurzen Clip beschreiben und besprechen","Partnerarbeit"],
      ["Infographic, Chart and Data Description","Trends, Zahlen und Zusammenhänge in einem Diagramm, einer Tabelle oder einer Infografik beschreiben","Partnerarbeit"],
      ["Information-Gap Communication Activities","Jede Person hat nur einen Teil der Informationen und muss Fragen stellen, um die Aufgabe zu lösen","Partnerarbeit"],
      ["Oral Summary Practice","Die wichtigsten Punkte eines Textes, Videos oder Unterrichts mit eigenen Worten wiedergeben","Partnerarbeit"]]],
    ["Hören und Aussprechen",[
      ["Active Listening and Note-Taking Practice","Einem Vortrag oder Tutorial zuhören, Notizen machen und mit einer Partnerin oder einem Partner vergleichen","Partnerarbeit"],
      ["Listening Comprehension Practice","Fragen zu einer Aufnahme beantworten (erst Hauptaussage, dann Details)","Plenum"],
      ["Technical Video and Tutorial Study","Ein IT-Tutorial ansehen, Fachbegriffe und Schritte notieren und anderen erklären","Einzel- oder Partnerarbeit"],
      ["Understanding Different English Accents","Sprecherinnen und Sprechern aus verschiedenen Regionen zuhören und Wörter und Inhalt erkennen","Plenum"],
      ["Pronunciation Practice","Schwierige Laute, Wortbetonung sowie IT-Begriffe und Abkürzungen trainieren","Plenum oder Einzelarbeit"],
      ["Spelling, Numbers, Dates and Symbols (Dictation)","IP-Adressen, URLs, Dateipfade, Versionen, Daten und Symbole diktieren und aufschreiben","Partnerarbeit"]]],
    ["Lesen und Recherchieren",[
      ["Reading Comprehension and Strategies","Einen Text mit Lesestrategien (überfliegen, gezielt suchen, aus dem Kontext erschließen) lesen und Fragen beantworten","Einzel-, dann Partnerarbeit"],
      ["Extended and Short-Story Reading","Längere Texte oder Kurzgeschichten lesen und Inhalt, Wortschatz und Meinungen besprechen","Einzel-, dann Gruppenarbeit"],
      ["Course Unit Study","Eine Einheit aus den Kursfolien (IT Milestones oder die neu überarbeiteten Gateway-Materialien) gemeinsam durcharbeiten, Fachbegriffe klären und die Inhalte besprechen","Gruppenarbeit"],
      ["Article and Tutorial Study","Einen IT-Artikel oder ein Tutorial lesen, Fachbegriffe heraussuchen und zusammenfassen","Partnerarbeit"],
      ["Technical Documentation Reading","Informationen in Handbüchern, README-Dateien und Herstellerdokumentation finden","Partnerarbeit"],
      ["Website Analysis and Summary Writing","Eine IT-Website analysieren (Zweck, Zielgruppe, Inhalt) und kurz zusammenfassen","Einzel- oder Partnerarbeit"],
      ["IT Research and Project Work","Ein IT-Thema oder eine Frage zur IT-Geschichte recherchieren und die Ergebnisse vorstellen","Gruppenarbeit"],
      ["Timed IT Research and Vocabulary Collection","Innerhalb einer festen Zeit themenbezogene Begriffe aus mehreren Quellen sammeln","Gruppenarbeit"]]],
    ["Schreiben und Dokumentieren",[
      ["Professional and Technical Email Writing","Erst Email-Phrasen lernen, dann Emails an Kollegen, Kunden und Lieferanten schreiben und überarbeiten","Einzel-, dann Partnerarbeit"],
      ["Message, Chat and Ticket Writing","Kurze, klare Chat-Nachrichten und Support-Tickets schreiben (Problem, Schritte, Auswirkung)","Partnerarbeit"],
      ["Step-by-Step Guide and User-Manual Writing","Nummerierte Anleitungen mit Warnhinweisen und erwartetem Ergebnis schreiben und an einer Partnerin oder einem Partner testen","Partnerarbeit"],
      ["Report and Summary Writing","Ein Projekt, einen Artikel oder eine Lektion in einem kurzen, strukturierten Bericht zusammenfassen","Einzelarbeit"],
      ["Technical Incident Description and Reporting","Berichten, was passiert ist, wann, mit welchen Auswirkungen, welcher Ursache und welcher Lösung","Partnerarbeit"],
      ["Product and Service Description","Ein Produkt oder einen IT-Service beschreiben (Funktionen, Nutzen, Zielgruppe)","Partnerarbeit"],
      ["Creative IT Writing","Eine Kurzgeschichte, einen Dialog oder ein Szenario aus dem IT-Arbeitsalltag schreiben","Einzel- oder Partnerarbeit"]]],
    ["Kommunikation im Beruf",[
      ["Workplace Communication Practice","Alltagssituationen im Büro meistern, zum Beispiel um Hilfe bitten, über Fortschritt berichten, Termine vereinbaren","Partnerarbeit"],
      ["Role-Specific IT Communication Practice","Rollen wie Administrator, Entwicklerin, Support-Mitarbeiter oder Projektleiter übernehmen (FISI- und FIAE-Szenarien)","Gruppenarbeit"],
      ["Dialogue and Roleplay Practice","Einen vorgegebenen oder freien Dialog zu einer Szenariokarte vorbereiten und vorspielen","Partnerarbeit"],
      ["Customer Communication and Technical Support Roleplay","Mit Kundinnen und Kunden kommunizieren: eine Anfrage oder einen Support-Anruf bearbeiten, zuhören, nachfragen, Lösungen anbieten und freundlich abschließen","Partnerarbeit"],
      ["Workplace Telephoning Practice","Telefonate führen: Begrüßung, Namen buchstabieren, Nachrichten aufnehmen, weiterverbinden","Partnerarbeit, Rücken an Rücken"],
      ["IT Meeting and Stand-Up Practice","Ein kurzes Stand-up oder Projektmeeting leiten: Stand, Hindernisse, nächste Schritte","Gruppenarbeit"],
      ["Polite Requests and Response Practice","Höfliche Bitten formulieren, annehmen und ablehnen","Partnerarbeit"],
      ["Clarification and Follow-Up Question Practice","Um Wiederholung bitten, Verständnis bestätigen und Nachfragen stellen","Partnerarbeit"],
      ["Formal and Informal IT Language Review","Nachrichten zwischen formellem und informellem Stil umschreiben","Partnerarbeit"]]],
    ["Erklären und Problemlösen",[
      ["Technical Explanation Practice","Erklären, wie eine Technologie oder ein technischer Prozess Schritt für Schritt funktioniert und warum er wichtig ist, passend zum Wissensstand der Zuhörenden","Partnerarbeit"],
      ["Technical Definition Practice","Einen Fachbegriff in einem klaren Satz definieren (Kategorie, Funktion, wichtigstes Merkmal)","Partnerarbeit"],
      ["Giving and Following Instructions, Step by Step","Einen Ablauf mündlich in der richtigen Reihenfolge erklären, während die Partnerin oder der Partner ihn ausführt oder zeichnet","Partnerarbeit"],
      ["Technical Demonstration and Walkthrough Practice","Ein Tool oder Verfahren am Bildschirm vorführen und dabei jeden Schritt erklären","Partnerarbeit"],
      ["User-Interface Description and Discussion","Bildschirme, Menüs und Schaltflächen beschreiben und besprechen, was klar oder unklar ist","Partnerarbeit"],
      ["Describing Problems, Causes and Solutions","Einen Fehler beschreiben, mögliche Ursachen nennen und Lösungen vorschlagen","Partnerarbeit"],
      ["Technical Troubleshooting Communication","Ein Problem durch Fragen und Antworten mit einem „Kunden“ oder einer Kollegin eingrenzen","Partnerarbeit"],
      ["Virtual Lab and Interactive Simulation Practice","Aufgaben in einem virtuellen Labor oder einer Simulation lösen und dabei auf Englisch planen und berichten","Partner- oder Gruppenarbeit"]]],
    ["Präsentieren und Bewerben",[
      ["Presentation Preparation and Delivery","Eine kurze Präsentation zu einem IT-Thema planen, proben und halten","Einzel- oder Partnerarbeit"],
      ["Presentation Review and Feedback","Strukturiertes Feedback zu Inhalt, Sprache und Auftreten geben","Plenum"],
      ["IT Job Advertisement Analysis","Anforderungen, Aufgaben und Schlüsselwörter in echten Stellenanzeigen finden","Partnerarbeit"],
      ["IT Job Descriptions","Erklären, was eine IT-Rolle tut und welche Fähigkeiten sie braucht","Partnerarbeit"],
      ["CV and Professional Profile Writing","Einen Lebenslauf, ein Anschreiben oder ein berufliches Profil schreiben oder verbessern","Einzel-, dann Partnerarbeit"],
      ["IT Job Interview Practice","Typische Fragen und Antworten im Vorstellungsgespräch im Rollenspiel üben","Partnerarbeit"]]],
    ["Wortschatz, Grammatik und Sprachbewusstsein",[
      ["General and Technical Vocabulary and Terminology Practice","Themenwortschatz und Fachterminologie im Kontext lernen, genau unterscheiden und verwenden","Beliebig"],
      ["IT Collocation Practice","Verb-Nomen- und Adjektiv-Nomen-Verbindungen aus der IT zuordnen und verwenden","Partnerarbeit"],
      ["Technical Acronym Practice","Abkürzungen (zum Beispiel DNS, VPN, CI/CD) auflösen, aussprechen und erklären","Beliebig"],
      ["Vocabulary Collection and Mind Maps","Begriffe und Konzepte zu einem Thema sammeln und als Mindmap ordnen","Gruppenarbeit"],
      ["Phrasal Verb Practice","IT-typische Phrasal Verbs üben (set up, log in, back up, shut down)","Partnerarbeit"],
      ["Grammar Explanation and Practice","Eine Regel aus Beispielen ableiten und dann mit Zeitformen und IT-Sätzen anwenden","Plenum"],
      ["Conditional Sentence Practice","Bedingungssätze für IT-Situationen bilden (If the server fails, …)","Partnerarbeit"],
      ["Direct and Indirect Speech Practice","Wiedergeben, was Kunden oder Kollegen gesagt haben","Partnerarbeit"],
      ["Linking Word Practice","Gedanken mit however, therefore, as a result und ähnlichen Wörtern verbinden","Einzel- oder Partnerarbeit"],
      ["Preposition Practice","Präpositionen nach IT-Verben und -Nomen üben","Einzelarbeit"],
      ["Question Formation Practice","Korrekte Fragen für Interviews, Support-Gespräche und Umfragen bilden","Partnerarbeit"],
      ["Sentence Structure and Syntax Practice","Sätze bauen, umstellen und korrigieren","Einzelarbeit"],
      ["Gap-Fill Language Exercises","Lückentexte und Sätze ergänzen (ein Format, das zu jedem Thema passt)","Einzelarbeit"],
      ["Paraphrasing and Technical Text Simplification","Einen Fachtext für ein anderes Publikum in einfacherem Englisch umformulieren","Partnerarbeit"],
      ["Language Mediation and Technical Translation","Fachliche Inhalte sinngemäß zwischen Englisch und Deutsch vermitteln oder übersetzen","Partnerarbeit"]]],
    ["Feedback, Test und Prüfung",[
      ["Brief Language-Level Assessment","Kurzer Sprech- und Schreibtest zur Einstufung von Lernenden oder Gruppen","Einzelarbeit"],
      ["Exam Practice and Mock Assessment","Prüfungsaufgaben unter realistischen Bedingungen bearbeiten","Plenum oder Einzelarbeit"],
      ["Research-Based Quiz Practice","Antworten auf Quizfragen recherchieren, vergleichen und besprechen","Gruppenarbeit"],
      ["Written and Oral Error Correction","Typische Fehler in Sätzen, Emails oder Aufnahmen erkennen und korrigieren","Plenum"],
      ["Peer Review and Collaborative Correction","Den Text oder Vortrag einer Partnerin oder eines Partners mit einer Checkliste prüfen","Partnerarbeit"],
      ["Proofreading and Editing Practice","Fehler in kurzen technischen Texten finden und beheben","Einzel- oder Partnerarbeit"]]]
    ];
    var app=document.getElementById("taskApp"), q=document.getElementById("tq"), stat=document.getElementById("taskStat");
    var total=0; G.forEach(function(g){ total+=g[1].length; });
    var KEY="gw-aufgaben-done", done={}, first=true;
    try{ done=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){ done={}; }
    /* Die Gruppe "Selbstlernen und digitale Werkzeuge" (frueher Gruppe 11) liegt jetzt auf der Seite Selbstlernen: vorhandene Haekchen uebernehmen */
    (function(){ var mv=Object.keys(done).filter(function(k){ return k.indexOf("10|")===0; }); if(!mv.length) return;
      try{ var o=JSON.parse(localStorage.getItem("gw-selbstlernen-done")||"{}")||{}; mv.forEach(function(k){ o["0|"+k.slice(3)]=1; delete done[k]; }); localStorage.setItem("gw-selbstlernen-done",JSON.stringify(o)); localStorage.setItem(KEY,JSON.stringify(done)); }catch(e){} })();
    function save(){ try{ localStorage.setItem(KEY,JSON.stringify(done)); }catch(e){} }
    function key(i,r){ return i+"|"+r[0]; }
    var hide={checked:false};
    function mk(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
    function render(){
      var s=q.value.trim().toLowerCase(), n=0;
      var openSet={}; app.querySelectorAll("details").forEach(function(x){ if(x.open) openSet[x.dataset.i]=1; });
      app.textContent="";
      G.forEach(function(g,i){
        var rows=g[1].filter(function(r){ return (!s || (r[0]+" "+r[1]).toLowerCase().indexOf(s)>-1) && !(hide.checked && done[key(i,r)]); });
        if(!rows.length) return;
        n+=rows.length;
        var d=mk("details","course"); d.dataset.i=i; if(s||(first?i===0:openSet[i])) d.open=true;
        var sm=mk("summary"); sm.appendChild(document.createTextNode((i+1)+". "+g[0])); var dn=g[1].filter(function(r){ return done[key(i,r)]; }).length; sm.appendChild(mk("span","badge",dn+" von "+g[1].length+" erledigt")); d.appendChild(sm);
        rows.forEach(function(r){ var k=key(i,r), w=mk("div","drow"+(done[k]?" done":"")), cb=document.createElement("input"), lb=mk("label","dl"); cb.type="checkbox"; cb.checked=!!done[k]; cb.setAttribute("data-tk","ga-"+k); cb.setAttribute("data-tkt","Gruppenaufgabe erledigt"); cb.title="Abhaken: einmal 5 Punkte"; cb.addEventListener("change",function(){ if(cb.checked){ done[k]=1; } else delete done[k]; save(); render(); }); lb.style.cssText="display:flex;gap:10px;align-items:center"; lb.appendChild(cb); lb.appendChild(mk("span","t",r[0])); w.appendChild(lb); w.appendChild(mk("span","dd",r[1])); d.appendChild(w); });
        app.appendChild(d);
      });
      if(!n) app.appendChild(mk("p","empty","Keine Aufgabe gefunden."));
      var dt=Object.keys(done).length; stat.textContent = s ? (n+" von "+total+" Aufgaben gefunden") : (dt+" von "+total+" Aufgaben erledigt. Die Liste wird laufend erweitert."); first=false;
    }
    q.addEventListener("input",render);
    render();
    /* Trainer-Protokoll: Haekchen als Textdatei sichern und wieder laden */
    (function(){
      var $=function(i){ return document.getElementById(i); }, msg=$("tlMsg"), armed=false;
      var td=new Date(); $("tlDate").value=td.getFullYear()+"-"+("0"+(td.getMonth()+1)).slice(-2)+"-"+("0"+td.getDate()).slice(-2);
      function say(t){ msg.textContent=t; }
      function de(iso){ var a=iso.split("-"); return a.length===3? a[2]+"."+a[1]+"."+a[0] : iso; }
      $("tlSave").addEventListener("click",function(){
        var grp=$("tlGroup").value.trim(), date=$("tlDate").value, note=$("tlNote").value.trim(), withOpen=$("tlOpen").checked;
        var dt=Object.keys(done).length, out=[];
        out.push("GRUPPENAUFGABEN - FORTSCHRITT","Gruppe: "+grp,"Datum: "+(date?de(date):""),"Erledigt: "+dt+" von "+total+" Aufgaben","");
        G.forEach(function(g,i){
          var ok=g[1].filter(function(r){ return done[key(i,r)]; }), op=g[1].filter(function(r){ return !done[key(i,r)]; });
          if(!ok.length && !(withOpen && op.length)) return;
          out.push("== "+(i+1)+". "+g[0]+" ("+ok.length+"/"+g[1].length+") ==");
          ok.forEach(function(r){ out.push("[x] "+r[0]); });
          if(withOpen) op.forEach(function(r){ out.push("[ ] "+r[0]); });
          out.push("");
        });
        out.push("Notizen:"); if(note) out.push(note);
        var name="Gruppenaufgaben_"+(grp||"Gruppe").replace(/[^A-Za-z0-9\u00C0-\u024F._ -]+/g,"").trim().replace(/\s+/g,"_")+"_"+(date||"")+".txt";
        /* Speichern über das Speichern-Fenster von claude.ai (worksheet.js); ein direkter Download wird dort blockiert */
        var W=window.GWWorksheet, txt="\uFEFF"+out.join("\r\n");
        if(W&&W.saveFile) W.saveFile(name,txt,"text/plain;charset=utf-8",function(t){ say(t); });
        else { var blob=new Blob([txt],{type:"text/plain;charset=utf-8"}), a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },500); say("Gespeichert: "+name); }
      });
      $("tlLoadBtn").addEventListener("click",function(){ $("tlFile").click(); });
      $("tlFile").addEventListener("change",function(){
        var f=this.files&&this.files[0]; if(!f) return; var inp=this;
        var rd=new FileReader();
        rd.onload=function(){
          var lines=String(rd.result).replace(/^\uFEFF/,"").split(/\r?\n/), nd={}, hit=0, inNote=false, nt=[];
          lines.forEach(function(l){
            if(inNote){ nt.push(l); return; }
            if(l.indexOf("Notizen:")===0){ inNote=true; return; }
            if(l.indexOf("Gruppe: ")===0){ $("tlGroup").value=l.slice(8); return; }
            if(l.indexOf("Datum: ")===0){ var m=l.slice(7).match(/^(\d\d)\.(\d\d)\.(\d{4})$/); if(m) $("tlDate").value=m[3]+"-"+m[2]+"-"+m[1]; return; }
            if(l.indexOf("[x] ")===0){ var t=l.slice(4).trim(); G.forEach(function(g,i){ g[1].forEach(function(r){ if(r[0]===t){ nd[key(i,r)]=1; hit++; } }); }); }
          });
          done=nd; save(); $("tlNote").value=nt.join("\n").trim(); render();
          say(hit+" erledigte Aufgaben geladen.");
        };
        rd.readAsText(f,"utf-8"); inp.value="";
      });
      $("tlReset").addEventListener("click",function(){
        if(!armed){ armed=true; say("Wirklich alle Häkchen löschen? Zum Bestätigen noch einmal klicken."); setTimeout(function(){ armed=false; },5000); return; }
        armed=false; done={}; save(); render(); say("Alle Häkchen zurückgesetzt. Speichere vorher die Textdatei, wenn du den Stand behalten willst.");
      });
    })();
  })();
  
