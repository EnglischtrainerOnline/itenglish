/* Lernziele: Kartenstapel zur Selbsteinschätzung. Karten: lernziele.json.
   Einschätzung je Karte: 0 offen, 1 noch nicht, 2 teilweise, 3 sicher. Speicher: lzR1 {Stapel:"0123…"}, lzS1 Einstellungen, due-lz Wiederholungstermine (../merke.js). Code zum Mitnehmen: ../gateway/progress.js.
   Sofa-Modus (31.12.2026, Knopf #sofa): Die Karten laufen von selbst, SQ Sekunden Vorderseite, SA Sekunden Rückseite, ohne Einschätzung; an den Karten wird nichts gespeichert. Punkte gibt es nur für die Zeit (10 je 5 Minuten: window.GWSofaBeat in ../rangliste.js).
   Nichts im Kreis: nach der letzten Karte kommt das nächste Kapitel, danach der nächste Bereich (sfNext); der Zufallsmix zieht neue Karten. Auswahl, Pfeile und Mischen gehen weiter.
   Direkte Links: #lf4 (Bereich), #lf4-3 (Kapitel 3), #lf4-k (Kernthemen), #lf4-3~1 (zweite Karte in Kapitel 3), #zufall (Zufallsmix). */
(function(){
"use strict";
var BASE="../",$=function(i){return document.getElementById(i);};
var DATA,GR={},DK={},R={},S={g:"lf1",d:"",k:"",f:"",mix:0},Q=[],at=0,flip=false,busy=0,stats={};
function esc(x){return String(x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function get(k,d){try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function rate(d,i){return +((R[d]||"").charAt(i)||0);}
function setRate(d,i,v){var a=(R[d]||"").padEnd(DK[d].cards.length,"0").split("");a[i]=String(v);a=a.join("").replace(/0+$/,"");if(a)R[d]=a;else delete R[d];put("lzR1",R);if(v>0&&window.GWAkt)window.GWAkt.add("lz-"+d+"-"+i,2,"Lernziel eingeschätzt",{g:"lz",max:20});}   /* Aktivitäts-Punkte: je Karte einmal, höchstens 20 am Tag */
function txt(d,i){var c=d.cards[i];return typeof c==="string"?c:c[0];}
function note(d,i){var c=d.cards[i];return typeof c==="string"?"":c[1]||"";}
/* Satz auf der Karte: [Anfang, Text] */
function say(d,i){var t=txt(d,i);if(d.k==="w")return ["I know enough about",t];if(d.l==="de")return ["",t];
  if(/^know /.test(t))return ["","I "+t+"."];return ["","I can "+t+"."];}
function line(d,i){var s=say(d,i);return s[0]?s[0]+": "+s[1]:s[1];}
function cnt(list){var c=[0,0,0,0];list.forEach(function(q){c[rate(q[0],q[1])]++;});return c;}
function all(d){return d.refs||d.cards.map(function(_,i){return [d.id,i];});}
function meter(c){var n=c[0]+c[1]+c[2]+c[3]||1;return [3,2,1].map(function(r){return c[r]?'<i class="m'+r+'" style="width:'+c[r]/n*100+'%"></i>':"";}).join("");}
function nm(g){return (g.c?g.c+" · ":"")+g.t+(g.x?" ("+g.x+")":"");}

/* ---- Bereiche mit zusammengestellten Stapeln ---- */
/* Zufallsmix (#zufall): ZN Karten aus allen Bereichen, bei jedem Öffnen neu gezogen; Kartenart und „Zeigen“ gelten schon beim Ziehen */
var ZN=20;
function virt(id){
  if(id==="schnell")return {id:id,c:"",t:"Schnellcheck: alle Lernfelder",d:[{id:"schnell.1",t:"Drei Hauptziele je Lernfeld",refs:[].concat.apply([],DATA.groups.filter(function(g){return g.a==="ba"||g.a==="lf";}).map(function(g){return [0,1,2].map(function(i){return [g.id+".0",i];});}))}]};
  if(id==="zufall"){var p=[];DATA.groups.forEach(function(g){g.d.forEach(function(d){if(S.k&&(d.k||"k")!==S.k)return;all(d).forEach(function(q){if(S.f===""||S.f.indexOf(String(rate(q[0],q[1])))>=0)p.push(q);});});});
    for(var i=0,n=Math.min(ZN,p.length);i<n;i++){var j=i+Math.floor(Math.random()*(p.length-i)),t=p[i];p[i]=p[j];p[j]=t;}
    return {id:id,c:"",t:"Zufallsmix: alle Bereiche",d:[{id:"zufall.1",t:ZN+" zufällige Karten aus allen Bereichen",refs:p.slice(0,ZN)}]};}
  if(id==="heute")return {id:id,c:"",t:"Heute wiederholen",d:[{id:"heute.1",t:"Heute fällige Karten",refs:dueRefs().slice(0,20)}]};
  if(id==="luecken"){var ds=[];DATA.areas.forEach(function(a){var r=[];DATA.groups.forEach(function(g){if(g.a===a[0])g.d.forEach(function(d){all(d).forEach(function(q){var v=rate(q[0],q[1]);if(v===1||v===2)r.push(q);});});});if(r.length)ds.push({id:"luecken."+a[0],t:a[1],refs:r});});
    return {id:id,c:"",t:"Meine Lücken",d:ds.length?ds:[{id:"luecken.0",t:"Noch keine Lücken markiert",refs:[]}]};}
  return null;
}
/* Wiederholen (../merke.js): noch nicht = morgen, teilweise = 3 Tage, sicher = 7, dann 21 Tage. Schlüssel: Stapel|Karte */
var DU=window.GWDue;
function dueRefs(){return DU?DU.list("lz",function(k){var a=k.split("|");return DK[a[0]]&&DK[a[0]].cards&&+a[1]<DK[a[0]].cards.length;}).map(function(k){var a=k.split("|");return [a[0],+a[1]];}):[];}
function plan(q,r){if(!DU)return;var k=q[0]+"|"+q[1];if(r===3&&DU.step("lz",k)>=3)DU.hit("lz",k,true);else DU.set("lz",k,r);}
var cur=null;
function grp(){if(cur&&cur.id===S.g)return cur;return cur=virt(S.g)||GR[S.g]||GR.lf1;}
function decks(){return grp().d.filter(function(d){return !S.k||d.refs||(d.k||"k")===S.k;});}

/* ---- Auswahl ---- */
function fillG(){
  $("selG").innerHTML='<optgroup label="Schnell starten"><option value="schnell">Schnellcheck: alle Lernfelder</option><option value="zufall">Zufallsmix: alle Bereiche</option><option value="heute">Heute wiederholen</option><option value="luecken">Meine Lücken</option></optgroup>'+DATA.areas.map(function(a){return '<optgroup label="'+esc(a[1])+'">'+DATA.groups.filter(function(g){return g.a===a[0];}).map(function(g){return '<option value="'+g.id+'">'+esc(nm(g))+'</option>';}).join("")+'</optgroup>';}).join("");
}
function fillD(){
  var ds=decks(),g=grp();
  if(S.d&&!ds.some(function(d){return d.id===S.d;}))S.d="";
  $("selG").value=g.id;
  $("selD").innerHTML=(ds.length>1?'<option value="">Alle Kapitel nacheinander</option>':"")+ds.map(function(d){return '<option value="'+d.id+'">'+esc(dn(d))+'</option>';}).join("");
  if(ds.length===1)S.d=ds[0].id;
  $("selD").value=S.d;
  $("segK").querySelectorAll("button").forEach(function(b){var k=b.dataset.k;b.setAttribute("aria-pressed",String(k===S.k));b.disabled=!!k&&!g.d.some(function(d){return d.refs||(d.k||"k")===k;});});
  chap();
}
function dn(d){var m=/\.(\d+)$/.exec(d.id),g=grp();return (m&&+m[1]>0&&/^(lf|itsm|bm|zq)/.test(g.id)?m[1]+". ":"")+d.t;}
function chap(){
  var ds=decks(),q=Q[at],now=S.d||(q&&!grp().d[0].refs?q[0]:"");
  $("chap").innerHTML=ds.map(function(d){return '<li><button type="button" data-d="'+d.id+'"'+(d.id===now?' aria-current="true"':"")+'><span>'+esc(dn(d))+'</span><span class="meter">'+meter(cnt(all(d)))+'</span></button></li>';}).join("");
}
function build(keep){
  var ds=S.d?decks().filter(function(d){return d.id===S.d;}):decks();
  Q=[].concat.apply([],ds.map(all));
  if(S.f!=="")Q=Q.filter(function(q){return S.f.indexOf(String(rate(q[0],q[1])))>=0;});
  if(S.mix)for(var i=Q.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=Q[i];Q[i]=Q[j];Q[j]=t;}
  at=0;
  if(keep){var k=Q.findIndex(function(q){return q[0]===keep[0]&&q[1]===keep[1];});if(k>=0)at=k;}
  else if(S.f===""){var o=Q.findIndex(function(q){return !rate(q[0],q[1]);});at=o>0?o:0;}
  flip=false;show();
}
function go(g,d,keep){S.g=g;S.d=d||"";cur=null;var x=grp();if(S.k&&!x.d.some(function(e){return e.refs||(e.k||"k")===S.k;}))S.k="";
  if(d&&S.k){var e=x.d.find(function(e){return e.id===d;});if(e&&!e.refs&&(e.k||"k")!==S.k)S.k="";}
  fillD();build(keep);hash();}
function hash(){var h="#"+(S.d?S.d.replace(".","-"):S.g);if(/^#(luecken|schnell|heute|zufall)-/.test(h))h="#"+S.g;if(location.hash!==h){try{history.replaceState(null,"",h);}catch(e){}}}
function fromHash(){var h=location.hash.slice(1).toLowerCase();if(!h)return false;
  var m=/^(.+)~(\d+)$/.exec(h);if(m){var c=m[1].replace(/-(?=[^-]*$)/,".");if(DK[c]&&DK[c].cards&&+m[2]<DK[c].cards.length){S.f=$("selF").value="";S.k="";go(DK[c].g,c,[c,+m[2]]);return true;}return false;}
  if(h==="heute"||h==="schnell"||h==="luecken"||h==="zufall"){go(h);return true;}
  if(GR[h]){go(h);return true;}
  var i=h.lastIndexOf("-"),d=h.slice(0,i)+"."+h.slice(i+1);if(DK[d]){go(DK[d].g,d);return true;}
  return false;}

/* ---- Karte ---- */
function cap(x){return x.charAt(0).toUpperCase()+x.slice(1);}
/* `Befehl` in Karten als Code zeigen */
function cd(x){return esc(x).replace(/`([^`]+)`/g,"<code>$1</code>");}
function mk(x){return esc(x).replace(/\[(.+?)\]/g,"<mark>$1</mark>");}
function pairs(p){return "<ul>"+p.map(function(x){return '<li><span lang="en">'+esc(x[0])+'</span> <i>= '+esc(x[1])+"</i></li>";}).join("")+"</ul>";}
/* Knopf „Fragen“: alle Themenkarten (50 Fragen aus ../gateway/q-*.json) und die Bereiche in DATA.fr (tools/fragen/*.txt) */
function hasQ(d){return d.k==="w"?/^(lf|itsm|bm|zq).*\.[keh]$/.test(d.id):(DATA.fr||[]).indexOf(d.g)>=0||(DATA.fr||[]).indexOf(d.id)>=0;}
/* Knopf „Spickzettel“ auf beiden Seiten jeder Karte: fertiger Spickzettel aus spickzettel/<stapel>.json (tools/build_spickzettel.py), gezeigt vom Spickzettel-Generator */
function sz(d,i){return '<a class="qz sz" href="'+BASE+'spickzettel-generator/#lz-'+d.id+"~"+i+'">Spickzettel</a>';}
function back(d,i){
  var b=Object.assign({},d,d.cb?d.cb[i]:null),h="",t=txt(d,i).toLowerCase(),q=b.k==="w"?"Kannst du diese Begriffe erklären?":"Diese Begriffe solltest du kennen";
  if(b.de)h+="<div><h3>Darum geht es</h3><p>"+cd(b.de)+"</p></div>";
  if(b.sig)h+='<div><h3>Signalwörter</h3><p lang="en">'+esc(b.sig)+"</p></div>";
  if(b.terms&&b.terms.length){
    var ws=t.split(/[^a-z0-9äöü]+/).filter(function(w){return w.length>3;}),sc=function(x){x=x[0].toLowerCase();return ws.reduce(function(n,w){return n+(x.indexOf(w.slice(0,6))>=0?1:0);},0);};
    var s=b.terms.map(function(x,n){return [sc(x),n,x];}).sort(function(a,c){return c[0]-a[0]||a[1]-c[1];}).map(function(x){return x[2];});
    h+="<div><h3>"+(d.id.indexOf("ko.")===0?"Beispiele":q)+"</h3>"+pairs(s)+"</div>";}
  if(b.qa&&b.qa.length)h+='<div><h3>Kurz gefragt</h3><ul lang="en">'+b.qa.map(function(x){return "<li>"+esc(x[0])+"<br><i>"+esc(cap(x[1]))+"</i></li>";}).join("")+"</ul></div>";
  if(b.pairs)h+="<div><h3>"+(d.id==="pr.g"?"Fragen aus dem Fachgespräch":d.id==="ko.e"?"Muster im E-Mail-Trainer":"Das kannst du sagen")+"</h3>"+pairs(b.pairs)+"</div>";
  if(b.facts)h+='<div><h3>'+(d.id==="gr.c"?"Bauplan":"Das Wichtigste")+'</h3><ul class="f" lang="en">'+b.facts.map(function(x){return "<li>"+cd(x)+"</li>";}).join("")+"</ul></div>";
  if(b.ex)h+='<div><h3>Beispiele</h3><ul lang="en">'+b.ex.map(function(x){return "<li>"+mk(x)+"</li>";}).join("")+"</ul></div>";
  if(b.rw)h+='<div><h3>Lieber so, nicht so</h3><ul lang="en">'+b.rw.map(function(x){return "<li>"+esc(x[0])+"<br><s>"+esc(x[1])+"</s></li>";}).join("")+"</ul></div>";
  if(b.facts_de)h+="<div><h3>Achtung, typischer Fehler</h3><p>"+cd(b.facts_de[0])+"</p></div>";
  if(d.l==="de")h+="<div><h3>Mach die Probe</h3><p>Sag oder schreib jetzt zwei englische Sätze dazu. Klappt das ohne Hilfe, kannst du es.</p></div>";
  var ai="Ich lerne IT-Englisch (Niveau A2–B1). Mein Lernziel: \""+line(d,i)+"\" Erkläre mir kurz, was ich dafür wissen und sagen können muss, zuerst auf Englisch und danach auf Deutsch. Nenne ein Beispiel aus dem IT-Alltag und stelle mir am Ende drei kurze Fragen, mit denen ich mich selbst prüfen kann.";
  return '<div class="in" tabindex="0"><div class="co"><p class="q"'+(d.l==="de"?"":' lang="en"')+'>'+cd(line(d,i))+"</p>"+h+'</div></div><div class="ln">'+(hasQ(d)?'<a class="qz" href="fragen/#'+d.id+"~"+i+'">Fragen</a>':"")+sz(d,i)+(b.links||[]).map(function(l){var x=/^https:/.test(l[1]);return '<a href="'+esc(x?l[1]:BASE+l[1])+'"'+(x?' target="_blank" rel="noopener"':' target="_top"')+">"+esc(l[0])+"</a>";}).join("")+'<a href="https://duck.ai/?q='+encodeURIComponent(ai)+'" target="_blank" rel="noopener">Mehr Infos</a><button type="button" data-a="flip">Umdrehen</button></div>';
}
function show(){
  var c=$("card"),q=Q[at];flip=false;clearTimeout(TW);c.className="";
  $("stack").classList.toggle("last",at>=Q.length-1);
  if(!q){finish();side();if(SF.on)setTimeout(sfEnd,0);return;}
  var d=DK[q[0]],i=q[1],g=GR[d.g],s=say(d,i),r=rate(q[0],i),n=note(d,i),L=s[1].length;
  c.innerHTML='<div class="face fr" data-a="flip"><div class="where"><b>'+esc(g.c||g.t)+"</b><span>"+esc(d.t)+(n?" · "+esc(n):"")+"</span>"+(r?'<em class="r'+r+'">'+["","Noch nicht","Teilweise",d.k==="w"?"Weiß ich":"Kann ich"][r]+"</em>":"")+'</div><p class="say'+(L>95?" long":"")+'" lang="'+(d.l||"en")+'">'+(s[0]?"<small>"+esc(s[0])+"</small>":"")+cd(s[1])+'</p><div class="ft"><span>'+sz(d,i)+'</span>'+("speechSynthesis" in window?'<button type="button" data-a="say">Vorlesen</button>':"")+'<button type="button" data-a="flip">Umdrehen</button></div></div><div class="face bk">'+back(d,i)+"</div>";
  $("okT").textContent=d.k==="w"?"Weiß ich":"Kann ich";
  side();
  if(SF.on)sfCard();
}
function side(){
  var q=Q[at],r=q?rate(q[0],q[1]):0;
  document.querySelectorAll("#rate [data-r]").forEach(function(b){b.disabled=!q;b.setAttribute("aria-pressed",String(!!r&&+b.dataset.r===r));});
  $("prev").disabled=at<=0;$("next").disabled=!q;
  $("pos").innerHTML=Q.length?"Karte <b>"+Math.min(at+1,Q.length)+"</b> von <b>"+Q.length+"</b>":"Keine Karten";
  $("mix").setAttribute("aria-pressed",String(!!S.mix));
  chap();put("lzS1",S);
}
function finish(){
  var c=cnt(Q),ds=decks(),k=ds.findIndex(function(d){return d.id===S.d;}),nx=S.d&&ds[k+1],G=DATA.groups,gi=G.findIndex(function(g){return g.id===S.g;}),ng=!nx&&gi>=0&&G[gi+1],gap=c[1]+c[2];
  var msg=!Q.length?(S.g==="heute"?"Heute ist keine Karte fällig. Karten kommen nach deiner Einschätzung zurück: noch nicht = morgen, teilweise = in 3 Tagen, sicher = nach 7 und 21 Tagen.":S.g==="zufall"?"Mit dieser Einstellung gibt es keine Karten für den Zufallsmix. Stell „Zeigen“ auf „Alle Karten“.":S.g==="luecken"&&S.f===""?"Du hast noch keine Karte mit „Noch nicht“ oder „Teilweise“ markiert.":"Mit dieser Einstellung gibt es hier keine Karten. Stell „Zeigen“ auf „Alle Karten“."):c[3]+" sicher, "+c[2]+" teilweise, "+c[1]+" noch nicht"+(c[0]?", "+c[0]+" noch offen":"")+".";
  $("card").innerHTML='<div class="face end"><h2>'+(Q.length?"Stapel durchgesehen":"Keine Karten")+"</h2>"+(Q.length?'<div class="meter">'+meter(c)+"</div>":"")+"<p>"+msg+"</p><div>"+(nx?'<button type="button" class="go" data-a="nd">Weiter: '+esc(dn(nx))+"</button>":ng?'<button type="button" class="go" data-a="ng">Weiter: '+esc(ng.c||ng.t)+"</button>":S.g==="zufall"&&Q.length?'<button type="button" class="go" data-a="rnd">Neue Zufallskarten</button>':"")+(gap&&S.g!=="luecken"&&S.g!=="heute"?'<button type="button" data-a="gap">Lücken wiederholen ('+gap+")</button>":"")+(Q.length?'<button type="button" data-a="again">Noch einmal von vorn</button>':'<button type="button" data-a="allc">Alle Karten zeigen</button>')+"</div></div>";
}
function move(n){if(busy)return;at=Math.max(0,Math.min(Q.length,at+n));show();}
function mark(r){
  var q=Q[at];if(!q||busy||SF.on)return;var old=rate(q[0],q[1]);
  if(old===r&&S.g!=="heute"){setRate(q[0],q[1],0);plan(q,0);show();mine();return;}
  setRate(q[0],q[1],r);plan(q,r);mine();
  var c=$("card");busy=1;var x=[0,-60,0,60][r];c.style.transform="translate("+x+"%,"+(r===2?70:46)+"%) rotate("+x/6+"deg)";clearTimeout(TW);c.classList.toggle("b",flip);c.classList.remove("tw");c.classList.add("out");
  setTimeout(function(){busy=0;c.style.cssText="transition:none";at++;show();void c.offsetWidth;c.style.cssText="";},matchMedia("(prefers-reduced-motion:reduce)").matches?0:220);
}
/* Umdrehen: Karte hebt sich kurz, dazu ein leises Papiergeräusch (im Browser erzeugt, keine Datei). Ton aus: lzTon {off:1} */
var AC=null,TON=!get("lzTon",{}).off;
function tonBtn(){var b=$("ton");if(!b)return;b.setAttribute("aria-pressed",String(TON));b.textContent=TON?"🔊 Ton an":"🔇 Ton aus";}
function swish(){if(!TON)return;try{
  var A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=AC||new A();if(AC.state==="suspended")AC.resume();
  var t=AC.currentTime+.01,n=Math.floor(AC.sampleRate*.2),bf=AC.createBuffer(1,n,AC.sampleRate),d=bf.getChannelData(0),i;
  for(i=0;i<n;i++)d[i]=Math.random()*2-1;
  var src=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();src.buffer=bf;f.type="bandpass";f.Q.value=.9;
  f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(3400,t+.18);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.06);g.gain.exponentialRampToValueAtTime(.0001,t+.2);
  src.connect(f);f.connect(g);g.connect(AC.destination);src.start(t);src.stop(t+.21);
  var o=AC.createOscillator(),og=AC.createGain(),t2=t+.3;o.type="sine";o.frequency.setValueAtTime(190,t2);o.frequency.exponentialRampToValueAtTime(95,t2+.09);
  og.gain.setValueAtTime(.0001,t2);og.gain.exponentialRampToValueAtTime(.09,t2+.008);og.gain.exponentialRampToValueAtTime(.0001,t2+.12);
  o.connect(og);og.connect(AC.destination);o.start(t2);o.stop(t2+.13);
}catch(e){}}
var TW=0;
function turn(){if(!Q[at]||busy)return;flip=!flip;var c=$("card"),side=function(){c.classList.toggle("b",flip);};clearTimeout(TW);c.classList.remove("tw");swish();
  if(matchMedia("(prefers-reduced-motion:reduce)").matches){side();return;}
  void c.offsetWidth;c.classList.add("tw");TW=setTimeout(function(){side();TW=setTimeout(function(){c.classList.remove("tw");},230);},200);}
function speak(){var q=Q[at];if(!q)return;var d=DK[q[0]],s=say(d,q[1]),u=new SpeechSynthesisUtterance((s[0]+" "+s[1]).trim());u.lang=d.l==="de"?"de-DE":"en-US";u.rate=.92;try{speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}

/* ---- Sofa-Modus: Karten laufen von selbst (Zeiten wie in ../gateway/sofa.js) ---- */
var SQ=12,SA=12,SF={on:false,paused:false,phase:"q",t:0,left:0,iv:0,hop:0};
function sfTot(){return (SF.phase==="q"?SQ:SA)*1000;}
function sfClock(){var tot=sfTot(),left=SF.paused?SF.left:Math.max(0,tot-(Date.now()-SF.t));$("sfBar").style.width=left/tot*100+"%";$("sfSec").textContent=Math.ceil(left/1000);return left;}
function sfText(){var q=Q[at],w=q&&DK[q[0]].k==="w";$("sfMsg").innerHTML=SF.phase==="q"?(w?"Weißt du genug darüber?":"Kannst du das schon?")+" In <b>"+SQ+" Sekunden</b> dreht sich die Karte um.":"Die Rückseite: Begriffe, Beispiele und Lernmaterial. Danach kommt die nächste Karte.";}
function sfCard(){SF.hop=0;SF.phase="q";SF.t=Date.now();if(SF.paused)SF.left=SQ*1000;sfText();sfClock();}
function sfTick(){
  if(!SF.on||SF.paused||busy||!Q[at])return;
  if(window.GWSofaBeat)window.GWSofaBeat();   /* Punkte für die Zeit: rangliste.js */
  if(sfClock()>0)return;
  if(SF.phase==="q"){SF.phase="a";SF.t=Date.now();if(!flip)turn();sfText();sfClock();}
  else{at++;show();}
}
/* Stapel zu Ende: nächstes Kapitel, dann nächster Bereich; nach dem letzten Bereich wieder der erste. Schnellcheck, Heute und Lücken haben kein nächstes Set und beginnen von vorn. */
function sfEnd(){
  if(!SF.on||Q[at])return;
  var ds=decks(),k=ds.findIndex(function(d){return d.id===S.d;}),G=DATA.groups,gi=G.findIndex(function(g){return g.id===S.g;});
  if(++SF.hop>G.length+3){sfOff();return;}   /* mit dieser Einstellung (Kartenart, Zeigen) gibt es nirgends Karten */
  if(S.g==="zufall"){cur=null;go("zufall");}
  else if(gi<0){if(!Q.length){sfOff();return;}at=0;show();return;}
  else if(S.d&&k>=0&&ds[k+1])go(S.g,ds[k+1].id);
  else go(G[(gi+1)%G.length].id);
  if(SF.on&&at&&Q[at]){at=0;show();}   /* im Sofa-Modus beginnt jeder neue Stapel bei der ersten Karte, nicht bei der ersten offenen */
}
function sfPause(){
  if(!SF.on)return;
  if(SF.paused){SF.paused=false;SF.t=Date.now()-(sfTot()-SF.left);}else{SF.paused=true;SF.left=Math.max(0,sfTot()-(Date.now()-SF.t));}
  $("sfP").textContent=SF.paused?"Weiter":"Pause";$("sfP").setAttribute("aria-pressed",String(SF.paused));$("desk").classList.toggle("paused",SF.paused);
}
function sfOn(){
  if(SF.on)return;SF.on=true;SF.paused=false;SF.hop=0;
  $("desk").classList.add("sofa");$("desk").classList.remove("paused");$("sofa").setAttribute("aria-pressed","true");$("sofa").lastChild.textContent=" Sofa-Modus beenden";$("sfP").textContent="Pause";$("sfP").setAttribute("aria-pressed","false");
  if(!Q[at])at=0;
  SF.iv=SF.iv||setInterval(sfTick,250);
  show();   /* leerer Stapel: sfEnd sucht den nächsten */
}
function sfOff(){
  if(!SF.on)return;SF.on=false;SF.paused=false;clearInterval(SF.iv);SF.iv=0;
  $("desk").classList.remove("sofa","paused");$("sofa").setAttribute("aria-pressed","false");$("sofa").lastChild.textContent=" Sofa-Modus";
  show();
}

/* ---- Mein Stand und Lücken ---- */
function mine(){
  var T=[0,0,0,0],open={},first=!$("stand").children.length;$("stand").querySelectorAll("details").forEach(function(x){open[x.dataset.a]=x.open;});
  var h=DATA.areas.map(function(a){var A=[0,0,0,0],rows=DATA.groups.filter(function(g){return g.a===a[0];}).map(function(g){var c=[0,0,0,0];g.d.forEach(function(d){cnt(all(d)).forEach(function(v,i){c[i]+=v;});});c.forEach(function(v,i){A[i]+=v;T[i]+=v;});var n=c[0]+c[1]+c[2]+c[3];
      return '<button type="button" data-g="'+g.id+'"><b>'+esc(g.c||"")+"</b><span>"+esc(g.t+(g.x?" ("+g.x+")":""))+'</span><span class="meter">'+meter(c)+"</span><small>"+(n-c[0])+" / "+n+"</small></button>";}).join("");
    var N=A[0]+A[1]+A[2]+A[3];return '<details data-a="'+a[0]+'"'+((first?a[0]==="lf":open[a[0]])?" open":"")+"><summary>"+esc(a[1])+"<small>"+(N-A[0]).toLocaleString("de-DE")+" / "+N.toLocaleString("de-DE")+"</small></summary>"+rows+"</details>";}).join("");
  $("stand").innerHTML=h;$("tot").innerHTML=meter(T);
  var N=T[0]+T[1]+T[2]+T[3],f=function(x){return x.toLocaleString("de-DE");};
  $("sum").innerHTML="<b>"+f(N-T[0])+"</b> von "+f(N)+" Karten eingeschätzt: "+f(T[3])+" sicher, "+f(T[2])+" teilweise, "+f(T[1])+" noch nicht.";
  var L=gapList(),m=0,x="";
  L.forEach(function(e){if(m>=60)return;x+="<h3>"+esc((e.g.c||e.g.t)+" · "+e.d.t)+"</h3><ul>"+e.q.slice(0,60-m).map(function(q){m++;return '<li><button type="button" data-q="'+q[0]+"|"+q[1]+'"><i class="m'+rate(q[0],q[1])+'"></i><span'+(e.d.l==="de"?"":' lang="en"')+">"+cd(e.d.k==="w"?txt(e.d,q[1]):line(e.d,q[1]))+"</span></button></li>";}).join("")+"</ul>";});
  var n=T[1]+T[2];$("gaps").innerHTML=x;$("gapGo").disabled=$("gapCp").disabled=!n;
  $("gapT").textContent=n?(n>60?"Die ersten 60 von "+f(n)+" Lücken. ":"")+"Rot heißt noch nicht, Gelb heißt teilweise. Tippe auf einen Eintrag, um die Karte zu öffnen.":"Hier sammeln sich alle Karten, die du mit „Noch nicht“ oder „Teilweise“ markierst. So siehst du, was du als Nächstes lernen kannst.";
}
function gapList(){var L=[];DATA.groups.forEach(function(g){g.d.forEach(function(d){if(!R[d.id])return;var q=all(d).filter(function(q){var v=rate(q[0],q[1]);return v===1||v===2;});if(q.length)L.push({g:g,d:d,q:q});});});return L;}
function copy(t,b){var o=b.dataset.o||(b.dataset.o=b.textContent),ok=function(s){b.textContent=s;setTimeout(function(){b.textContent=o;},1800);};
  try{navigator.clipboard.writeText(t).then(function(){ok("Kopiert");},function(){ok("Bitte von Hand kopieren");});}catch(e){ok("Bitte von Hand kopieren");}}


function start(D,hot){
  DATA=D;D.groups.forEach(function(g){GR[g.id]=g;g.d.forEach(function(d){d.g=g.id;DK[d.id]=d;});});
  R=hot&&hot.R||get("lzR1",{});Object.keys(R).forEach(function(k){if(!DK[k]||typeof R[k]!=="string")delete R[k];});
  Object.assign(S,hot&&hot.S||get("lzS1",{}));if(!GR[S.g]&&!virt(S.g))S.g="lf1";
  fillG();$("selF").value=S.f;mine();
  if(!fromHash()){fillD();build(hot&&hot.q);}
  $("selG").onchange=function(){go(this.value);};
  $("selD").onchange=function(){go(S.g,this.value);};
  $("selF").onchange=function(){S.f=this.value;if(S.g==="zufall")cur=null;build();};
  $("segK").onclick=function(e){var b=e.target.closest("button");if(!b||b.disabled)return;S.k=b.dataset.k;if(S.g==="zufall")cur=null;fillD();build();};
  $("chap").onclick=function(e){var b=e.target.closest("button");if(b)go(S.g,b.dataset.d);};
  $("rnd").onclick=function(){go("zufall");};
  $("mix").onclick=function(){S.mix=S.mix?0:1;build(S.mix?null:Q[at]);};
  tonBtn();$("ton").onclick=function(){TON=!TON;put("lzTon",{off:TON?0:1});tonBtn();if(TON)swish();};
  $("sofa").onclick=function(){if(SF.on)sfOff();else sfOn();};$("sfP").onclick=sfPause;$("sfX").onclick=sfOff;
  $("full").onclick=function(){var x=$("desk");try{var p=document.fullscreenElement?document.exitFullscreen():x.requestFullscreen();if(p&&p.catch)p.catch(function(){});}catch(e){}};
  document.addEventListener("fullscreenchange",function(){$("full").textContent=document.fullscreenElement?"Vollbild beenden":"Vollbild";});
  if(!document.fullscreenEnabled)$("full").hidden=true;
  $("prev").onclick=function(){move(-1);};$("next").onclick=function(){move(1);};
  $("rate").addEventListener("click",function(e){var b=e.target.closest("[data-r]");if(b){if(e.detail)b.blur();mark(+b.dataset.r);}});
  $("card").onclick=function(e){var l=e.target.closest("a");if(l){if(SF.on&&!SF.paused)sfPause();if(/\bqz\b/.test(l.className)&&Q[at])try{history.replaceState(null,"","#"+Q[at][0].replace(".","-")+"~"+Q[at][1]);}catch(x){}return;}var b=e.target.closest("[data-a]");if(!b){if(e.target.closest(".bk")&&!e.target.closest("summary,input,select,textarea,label")&&!String(window.getSelection?getSelection():""))turn();return;}var a=b.dataset.a,ds=decks();
    if(a==="flip")turn();else if(a==="say")speak();
    else if(a==="nd")go(S.g,ds[ds.findIndex(function(d){return d.id===S.d;})+1].id);
    else if(a==="ng")go(DATA.groups[DATA.groups.findIndex(function(g){return g.id===S.g;})+1].id);
    else if(a==="gap"){Q=Q.filter(function(q){var v=rate(q[0],q[1]);return v===1||v===2;});at=0;show();}
    else if(a==="again"){at=0;show();}
    else if(a==="rnd")go("zufall");
    else if(a==="allc"){S.f=$("selF").value="";S.k="";if(S.g==="luecken"||S.g==="heute")go("lf1");else if(S.g==="zufall")go("zufall");else{fillD();build();}}};
  document.addEventListener("keydown",function(e){if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest("input,textarea,select,nav"))return;var k=e.key;
    if(SF.on&&k==="Escape"){if(!document.fullscreenElement)sfOff();return;}
    if(SF.on&&k===" "&&!e.target.closest("button,a,summary")){e.preventDefault();sfPause();return;}
    if((k===" "||k==="Enter")&&!e.target.closest("button,a,summary")){e.preventDefault();turn();}
    else if(k==="1"||k==="2"||k==="3")mark(+k);else if(k==="ArrowRight")move(1);else if(k==="ArrowLeft")move(-1);});
  $("stand").onclick=function(e){var b=e.target.closest("[data-g]");if(b){go(b.dataset.g);up();}};
  $("gaps").onclick=function(e){var b=e.target.closest("[data-q]");if(!b)return;var q=b.dataset.q.split("|");S.f=$("selF").value="";go(DK[q[0]].g,q[0],[q[0],+q[1]]);up();};
  $("gapGo").onclick=function(){S.f=$("selF").value="";S.k="";go("luecken");up();};
  $("gapCp").onclick=function(){copy("Meine Lücken (Lernziele, IT English Learning Gateway)\n"+gapList().map(function(e){return "\n"+(e.g.c||e.g.t)+" · "+e.d.t+"\n"+e.q.map(function(q){return (rate(q[0],q[1])===1?"[noch nicht] ":"[teilweise] ")+line(e.d,q[1]);}).join("\n");}).join("\n"),this);};
  $("reload").onclick=function(e){e.preventDefault();sfOff();try{localStorage.removeItem("lzS1");history.replaceState(null,"",location.pathname+location.search);}catch(x){}S={g:"lf1",d:"",k:"",f:"",mix:0};cur=null;$("selF").value="";fillD();build();hash();};
  addEventListener("hashchange",fromHash);
  try{self.claude&&claude.hot&&claude.hot.snapshot(function(){return {R:R,S:S,q:Q[at]};});}catch(e){}
}
function up(){$("bar").scrollIntoView({block:"start"});}
fetch("lernziele.json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(D){var h=self.claude&&claude.hot;if(h&&h.ready)h.ready(function(s){start(D,s);});else start(D,h&&h.data);}).catch(function(e){$("pos").textContent="Die Karten konnten nicht geladen werden. Bitte lade die Seite neu.";if(e)console.error(e);});
})();
