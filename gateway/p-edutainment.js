/* Seite Kino: Filme, Vokabeln, Leinwand. Bis 27.12.2026 stand dieser Teil in index.html; lazy.js lädt ihn, wenn die Seite geöffnet wird. */
(function(){
  var root=document.getElementById("page-edutainment"); if(!root) return;
  var CATS=[["hack","Hacking & Cybersecurity"],["priv","Überwachung & Datenschutz"],["ai","KI & Zukunft"],["big","Internet & Tech-Kultur"],["game","Gaming-Geschichte"],["crypto","Krypto & Geld"],["hw","Hardware & Weltraum"],["sf","Sci-Fi & Serien"]];
  var VOC={
    hack:["launch a phishing attack = einen Phishing-Angriff starten","exploit a software vulnerability = eine Softwareschwachstelle ausnutzen","gain unauthorized access = sich unbefugten Zugriff verschaffen","patch a security hole = eine Sicherheitslücke schließen"],
    priv:["collect personal data = personenbezogene Daten sammeln","track online activity = Online-Aktivitäten nachverfolgen","protect user privacy = die Privatsphäre der Nutzer schützen","encrypt sensitive messages = vertrauliche Nachrichten verschlüsseln"],
    ai:["train a machine learning model = ein Modell für maschinelles Lernen trainieren","automate routine tasks = Routineaufgaben automatisieren","detect algorithmic bias = algorithmische Verzerrung erkennen","process large data sets = große Datenmengen verarbeiten"],
    big:["dominate the market = den Markt dominieren","scale a startup quickly = ein Startup schnell skalieren","run a cloud platform = eine Cloud-Plattform betreiben","monetize user data = Nutzerdaten zu Geld machen"],
    game:["develop a video game = ein Videospiel entwickeln","release a new patch = einen neuen Patch veröffentlichen","design a game engine = eine Game-Engine entwerfen","port a game to consoles = ein Spiel auf Konsolen portieren"],
    crypto:["mine cryptocurrency = Kryptowährung schürfen","store coins in a wallet = Coins in einer Wallet speichern","verify a blockchain transaction = eine Blockchain-Transaktion verifizieren","trace stolen funds = gestohlene Gelder zurückverfolgen"],
    hw:["build a prototype = einen Prototyp bauen","improve energy efficiency = die Energieeffizienz verbessern","launch a satellite into orbit = einen Satelliten in die Umlaufbahn bringen","manufacture electronic components = elektronische Bauteile herstellen"],
    sf:["upload consciousness to the cloud = das Bewusstsein in die Cloud hochladen","hack into a system = in ein System eindringen","control a robot remotely = einen Roboter fernsteuern","survive a system crash = einen Systemabsturz überstehen"]
  };
  var D="https://topdocumentaryfilms.com/", N="https://www.netflix.com/title/", NS="https://www.netflix.com/search?q=";
  /* [Quelle d/n, Titel, Jahr, URL, Thema, Beschreibung, Art, Suchlink?] */
  var IT=[
    ["d","Zero Days",2016,D+"zero-days/","hack","Wie Schwachstellen in der IT zu physischen Gefahren führen können, am Beispiel des Stuxnet-Virus.","Doku"],
    ["d","We Are Legion: The Story of the Hacktivists",2012,D+"we-legion-story-hacktivists/","hack","Von Anonymous bis Protestaktionen: Hacktivismus im Netz.","Doku"],
    ["d","The Hacker Wars",2014,D+"hacker-wars/","hack","Porträts bekannter Hacker und die Reaktion von Regierungen.","Doku"],
    ["d","In the Realm of the Hackers",2003,D+"in-the-realm-of-the-hackers/","hack","Australischer Dokumentarfilm über die Hacker-Szene in Melbourne Ende der 1980er bis Anfang der 1990er.","Doku"],
    ["d","Earth's Most Wanted Hacker",2020,D+"earths-most-wanted-hacker/","hack","Kevin Mitnicks Hacks und der Koobface-Virus von 2008.","Doku"],
    ["d","Putin's Bears: The World's Most Dangerous Hackers",2020,D+"putin-bears-world-most-dangerous-hackers/","hack","Staatlich gestützte Hackergruppen und ihre Angriffe.","Doku"],
    ["d","Defeating the Hackers",2013,D+"defeating-hackers/","hack","Code-Experten und Quantenphysiker arbeiten gemeinsam gegen Hacker, die größte Bedrohung von heute.","Doku"],
    ["d","Cyberwar",2016,D+"cyberwar/","hack","Trägt die USA zur Militarisierung des Cyberspace bei? Ein Konflikt ohne Soldaten, Gewehre oder Raketen.","Doku"],
    ["d","The Spy in Your Phone",2017,D+"spy-your-phone/","hack","Was Smartphones über ihre Besitzer verraten und wer mitliest.","Doku"],
    ["d","WANNACRY: Earth's Deadliest [Computer] Virus",2021,D+"wannacry-earths-deadliest-computer-virus/","hack","Der Erpressungstrojaner, der weltweit Rechner lahmlegte.","Doku"],
    ["d","MY.DOOM: Earth's Deadliest [Computer] Virus",2021,D+"my-doom-earths-deadliest-computer-virus/","hack","Der Wurm MyDoom und die Folgen großer Computerviren.","Doku"],
    ["d","The Haystack",2016,D+"haystack/","hack","Hackerangriffe von Terrorgruppen und ein neuer Ansatz der Polizei in Großbritannien.","Doku"],
    ["d","The Most Dangerous Town on the Internet",2015,D+"most-dangerous-town-internet/","hack","Eine rumänische Kleinstadt und ihre Verbindung zur Internetkriminalität.","Doku"],
    ["d","Nothing to Hide: Privacy Experiment",2017,D+"nothing-hide/","priv","Taugt das Argument „Wer nichts zu verbergen hat, braucht keine Angst zu haben“?","Doku"],
    ["d","State of Surveillance",2016,D+"state-surveillance/","priv","Staatliche Überwachung von Telefonen und Kommunikation nach 9/11.","Doku"],
    ["d","The Bureau of Digital Sabotage",2014,D+"bureau-digital-sabotage/","priv","Der Verlust der Privatsphäre nach den Snowden-Enthüllungen.","Doku"],
    ["d","The Value of Your Personal Data",2013,D+"value-your-personal-data/","priv","Wie Firmen persönliche Daten sammeln und dafür bezahlen.","Doku"],
    ["d","Big Data: The Shell Investigation",2013,D+"big-data-shell-investigation/","priv","Wie viel sich aus digitalen Daten herauslesen lässt und welche Risiken das hat.","Doku"],
    ["d","What Makes You Click",2016,D+"what-makes-you-click/","priv","Wie Firmen Gewohnheiten und Daten nutzen, um Kaufentscheidungen zu lenken.","Doku"],
    ["d","Slave to the Algorithm",2018,D+"slave-algorithm/","priv","Wie Computer und Daten immer mehr Entscheidungen steuern.","Doku"],
    ["d","Offline is the New Luxury",2016,D+"offline-new-luxury/","priv","Smartphone-Sucht und die Frage, ob Abschalten noch gelingt.","Doku"],
    ["d","Plugged In: The True Toxicity of Social Media Revealed",2019,D+"plugged-in-true-toxicity-social-media-revealed/","priv","Wie soziale Medien Menschen verändert haben.","Doku"],
    ["d","Stare Into the Lights My Pretties",2017,D+"stare-into-lights-my-pretties/","priv","Wie elektronische Geräte den Alltag beherrschen.","Doku"],
    ["d","Humans, Gods and Technology",2017,D+"humans-gods-technology/","ai","Chancen und Risiken von Technik und künstlicher Intelligenz.","Doku"],
    ["d","Artificial Immortality",2021,D+"artificial-immortality/","ai","Der Traum vom ewigen Leben und der technische Wandel.","Doku"],
    ["d","Project Stargate",2025,D+"project-stargate/","ai","Ein KI-Infrastrukturprojekt in Abilene, Texas.","Doku"],
    ["d","Quantum Arms Race",2024,D+"quantum-arms-race/","ai","Quantencomputer wandern von der Theorie in die Praxis.","Doku"],
    ["d","The Internet of Everything",2020,D+"internet-everything/","ai","Wie tief das moderne Leben im Internet verwoben ist.","Doku"],
    ["d","A Future of Abundance",2013,D+"future-abundance/","ai","Peter Diamandis: Technik kann die Probleme der Welt lösen.","Doku"],
    ["d","Human Nature: The CRISPR Revolution",2019,D+"perfect-human-being/","ai","Genom-Editierung mit CRISPR und die Kontrolle über das Leben.","Doku"],
    ["d","Omnipotent Amazon",2018,D+"omnipotent-amazon/","big","Amazons Dominanz in einer datengetriebenen Wirtschaft.","Doku"],
    ["d","The Insane Truth About Tiktok",2021,D+"insane-truth-tiktok/","big","Das rasante Wachstum der chinesischen Kurzvideo-App.","Doku"],
    ["d","YouTube, YouTubers and You",2017,D+"youtube-youtubers-you/","big","Wie YouTube Ruhm, Verbreitung und Geldverdienen verändert hat.","Doku"],
    ["d","Valley of Hype: The Culture that Built Elizabeth Holmes",2021,D+"valley-hype-culture-built-elizabeth-holmes/","big","Die Silicon-Valley-Kultur hinter der Theranos-Gründerin.","Doku"],
    ["d","Inside Russia's Creepy, Innovative Internet",2016,D+"russia-creepy-innovative-internet/","big","Russlands Internet-Szene, produziert von Bloomberg.","Doku"],
    ["d","Holy Land: Startup Nations",2017,D+"holy-land-startup-nations/","big","Israels Technologie-Boom aus der Serie Future Cities.","Doku"],
    ["d","TempleOS",2018,D+"templeos/","big","Der Programmierer Terry A. Davis und das Betriebssystem, das er selbst baute.","Doku"],
    ["d","The Story of Super Mario World",2022,D+"story-super-mario-world/","game","Rückblick auf die Entstehung des Spieleklassikers.","Doku"],
    ["d","The Story of Tetris",2018,D+"story-tetris/","game","Wie Alexey Pajitnov 1984 mitten im Kalten Krieg Tetris erfand.","Doku"],
    ["d","DOOM Resurrected",2016,D+"doom-resurrected/","game","Geschichte und Einfluss des Shooter-Klassikers Doom.","Doku"],
    ["d","Horizon Zero Dawn: The Making of a Game",2017,D+"horizon-zero-dawn-making-game/","game","Hinter den Kulissen der Spieleentwicklung.","Doku"],
    ["d","RuneScape: 15 Years of Adventure",2017,D+"runescape-15-years-adventure/","game","15 Jahre Online-Spiel und seine Fan-Gemeinschaft.","Doku"],
    ["d","Bitcoin: Beyond the Bubble",2018,D+"bitcoin-beyond-bubble/","crypto","Verständlicher Überblick, wie Bitcoin funktioniert.","Doku"],
    ["d","The Bitcoin Psyop",2017,D+"bitcoin-psyop/","crypto","Echte Innovation oder Hype: Bitcoin und Blockchain unter der Lupe.","Doku"],
    ["d","Cosmic Dawn",2025,D+"cosmic-dawn/","hw","Das James-Webb-Weltraumteleskop und seine Technik.","Doku"],
    ["d","Space Invaders",2017,D+"space-invaders/","hw","Kleine private Gruppen starten immer mehr Satelliten.","Doku"],
    ["d","Planetary Defenders",2024,D+"planetary-defenders/","hw","Wie erdnahe Asteroiden verfolgt werden.","Doku"],
    ["d","How Hoover Dam Works",2025,D+"how-hoover-dam-works/","hw","Bau und Zweck des berühmten Staudamms.","Doku"],
    ["d","Shenzhen: The Silicon Valley of Hardware",2016,D+"shenzhen-silicon-valley-hardware/","hw","Der Elektronikmarkt Huaqiangbei in Shenzhen.","Doku"],
    ["d","A Charged Business: The Future of Electric Transport",2019,D+"charged-business-future-electric-transport/","hw","Der Wettbewerb der Autohersteller um Elektromobilität.","Doku"],
    ["d","Making the Future",2014,D+"making-future/","hw","Digitale und grüne Technik verändern Leben und Energieerzeugung.","Doku"],
    ["n","The Social Dilemma",2020,N+"81254224","priv","Technik-Insider warnen vor den Plattformen, die sie selbst mitgebaut haben.","Doku-Drama"],
    ["n","Coded Bias",2020,N+"81328723","ai","Eine MIT-Forscherin entdeckt Fehler bei der Gesichtserkennung und untersucht Verzerrungen in Algorithmen.","Doku"],
    ["n","Cyberbunker: The Criminal Underworld",2023,N+"81632983","hack","Hacker betreiben aus einem Bunker in einer deutschen Kleinstadt dunkle Ecken des Internets.","Doku"],
    ["n","Biggest Heist Ever",2024,N+"81600031","crypto","Der Bitcoin-Raub um „Bitcoin Bonnie und Clyde“.","Doku"],
    ["n","The Billion Dollar Code",2021,N+"81074012","big","Berlin, 1990er: zwei Tüftler erfinden eine neue Kartentechnik und verklagen später Google.","Serie"],
    ["n","Explained",2021,N+"80216752","big","Vox-Doku-Serie, die Themen wie Kryptowährungen kurz und anschaulich erklärt.","Doku-Serie"],
    ["n","The Great Hack",2019,NS+encodeURIComponent("The Great Hack"),"priv","Datenskandal um Cambridge Analytica und die Macht persönlicher Daten.","Doku",1],
    ["n","Trust No One: The Hunt for the Crypto King",2022,NS+encodeURIComponent("Trust No One The Hunt for the Crypto King"),"crypto","Die Suche nach einem verschwundenen Krypto-Gründer.","Doku",1],
    ["n","Skandal! Bringing Down Wirecard",2022,NS+encodeURIComponent("Skandal Bringing Down Wirecard"),"big","Aufstieg und Fall des deutschen Zahlungsdienstleisters.","Doku",1],
    ["n","The Mitchells vs. The Machines",2021,N+"81399614","ai","Roboter-Apokalypse trifft Familien-Roadtrip, ein witziger Animationsfilm.","Film"],
    ["n","Black Mirror",null,N+"70264888","sf","Anthologie-Serie über die Schattenseiten und Chancen neuer Technik.","Serie"],
    ["n","Black Mirror: Bandersnatch",2018,N+"80988062","game","1984: ein junger Programmierer setzt einen Roman als Videospiel um, mit mehreren Enden.","Film"],
    ["n","Love, Death & Robots",null,N+"80174608","sf","Animierte Kurzfilm-Anthologie mit Monstern, Maschinen und schwarzem Humor.","Serie"],
    ["n","Altered Carbon",2020,N+"80097140","sf","Ein Mann wird nach 250 Jahren in einem neuen Körper wiederbelebt.","Serie"],
    ["n","Cyberpunk: Edgerunners",null,NS+encodeURIComponent("Cyberpunk Edgerunners"),"sf","Anime-Serie über Cyberware, Straßenkriminalität und Konzernmacht.","Serie",1],
    ["n","Biohackers",null,NS+encodeURIComponent("Biohackers"),"sf","Deutsche Thriller-Serie über Gen-Experimente an einer Uni.","Serie",1]
  ];
  /* Film je Titel: Adresse bei topdocumentaryfilms.com -> [YouTube-ID (mehrere Teile mit Komma), Minuten, 1 = nur Trailer, 2 = nur Ausschnitte]; ohne Eintrag: Vorschau und Link */
  var V={
    "zero-days":["4BTTiWkdT8Q",49],
    "we-legion-story-hacktivists":["ZHl0WI32XkY",97],
    "hacker-wars":["ku9edEKvGuY",91],
    "in-the-realm-of-the-hackers":["0UghlW1TsMA",56],
    "earths-most-wanted-hacker":["PlbUYl67LTY",32],
    "putin-bears-world-most-dangerous-hackers":["ZhfI0EboPU0",41],
    "defeating-hackers":["AnlZzZRBoWY,Kc0VgSha_bc,vNV_3PkA9WM,1pKOVBkr7hA",12,2],
    "cyberwar":["ciAqopNRL0U",23],
    "spy-your-phone":["lfOgm1IcBd0",47],
    "wannacry-earths-deadliest-computer-virus":["I5Wxh-rCzrY",33],
    "my-doom-earths-deadliest-computer-virus":["7kPNVKqSGz0",26],
    "haystack":["G3-F0yELlz4",37],
    "most-dangerous-town-internet":["un_XI4MM6QI",20],
    "nothing-hide":["xv3qSfKjCPI",2,1],
    "state-surveillance":["ucRWyGKBVzo",27],
    "bureau-digital-sabotage":["ycd9Xgrjz8U",48],
    "value-your-personal-data":["dW7k_GZYLwk",49],
    "big-data-shell-investigation":["Taum37JxVnM",50],
    "what-makes-you-click":["69JXP4tnBMo",47],
    "slave-algorithm":["NFF_wj5jmiQ",46],
    "offline-new-luxury":["wzp6g1H52wQ",47],
    "plugged-in-true-toxicity-social-media-revealed":["PHzwMLx-rKc",53],
    "stare-into-lights-my-pretties":["iBc8ZQQG85o",128],
    "humans-gods-technology":["tQd_5as_cMY",45],
    "artificial-immortality":["P7vkaR6gdMI",74],
    "project-stargate":["GhIJs4zbH0o",42],
    "quantum-arms-race":["1_gJp2uAjO0",24],
    "internet-everything":["9Ecu6oVr08g",52],
    "future-abundance":["PcWMn-dMYQg",50],
    "perfect-human-being":["_1UkCfDnn6c",2,1],
    "omnipotent-amazon":["O90PShJVu58",42],
    "insane-truth-tiktok":["djk159kLBwA",50],
    "youtube-youtubers-you":["--VqhKD3WxI",45],
    "valley-hype-culture-built-elizabeth-holmes":["to2GSibbrv0",75],
    "russia-creepy-innovative-internet":["tICL-lwI7KM",43],
    "holy-land-startup-nations":["I5h8GfxIWVY",89],
    "templeos":["UCgoxQCf5Jg",86],
    "story-super-mario-world":["s2bTQK6vbKI",78],
    "story-tetris":["_fQtxKmgJC8",60],
    "doom-resurrected":["PS6SBnccxMA,vsoVQWnSOfM,r0nOsuaPDeg",79],
    "horizon-zero-dawn-making-game":["A0eaGRcdwpo",47],
    "runescape-15-years-adventure":["7RNK0YBdwko",83],
    "bitcoin-beyond-bubble":["LszOt51OjXU",35],
    "bitcoin-psyop":["EwMGl24ghYo",29],
    "cosmic-dawn":["uSMGENDH_QI",97],
    "space-invaders":["9vUkmC5XDWs",30],
    "planetary-defenders":["jOb2DQWvDvc",75],
    "how-hoover-dam-works":["4EdMImlZE2s",66],
    "shenzhen-silicon-valley-hardware":["SGJ5cZnoodY",68],
    "making-future":["M8ymwRjjp_0",47]
  };
  function film(i){var it=IT[i];return it[0]==="d"?V[it[3].slice(D.length).replace("/","")]||null:null;}
  function kind(v){return v[2]===1?"Trailer":v[2]===2?"Ausschnitte":"Film";}
  function pageUrl(v){return "https://www.youtube.com/watch?v="+v[0].split(",")[0];}
  /* t = Sekunde, i = Teil: so läuft ein Film beim Wechsel zwischen Leinwand und Mini-Player an derselben Stelle weiter. enablejsapi: der Player meldet seine Sekunde (GWMini.track). */
  function embedUrl(v,t,i){ return GWMini.url(v[0],t,i); }
  var catLabel={}; CATS.forEach(function(c){catLabel[c[0]]=c[1];});
  var state={src:"",cat:"",q:""}, cur=0, ST="idle", pt=0, rt=3, opened=false, DUR=14, last=0, raf=0, shown=false;
  var $=function(id){return document.getElementById(id);};
  var cv=$("edCv"), ctx=cv.getContext("2d"), scr=$("edScreen"), ov=$("edOv"), watch=$("edWatch"), seek=$("edSeek");
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function pad(n){return (n<10?"0":"")+n;}
  function meta(i){var it=IT[i];return (it[2]?it[2]+" · ":"")+catLabel[it[4]]+" · "+it[6];}
  function mmss(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+":"+pad(s%60);}
  /* ---------- Karten ---------- */
  function render(){
    var q=state.q.trim().toLowerCase(), out=[], n=0;
    IT.forEach(function(it,i){
      if(state.src&&it[0]!==state.src) return;
      if(state.cat&&it[4]!==state.cat) return;
      if(q&&(it[1]+" "+it[5]+" "+catLabel[it[4]]).toLowerCase().indexOf(q)<0) return;
      n++;
      var nf=it[0]==="n", v=film(i);
      var act=v?'<button type="button" class="ed-go" data-i="'+i+'" aria-label="'+kind(v)+' abspielen: '+esc(it[1])+'">▶ '+kind(v)+' abspielen</button><span class="ed-src">'+v[1]+' Min. · YouTube · <a href="'+esc(it[3])+'" target="_blank" rel="noopener noreferrer">Infos ↗</a></span>'
        :'<a class="ed-go" href="'+esc(it[3])+'" target="_blank" rel="noopener noreferrer">'+(it[7]?"Bei Netflix suchen":"Ansehen")+' ↗</a><span class="ed-src">'+(it[7]?"Netflix-Suche":nf?"netflix.com":"topdocumentaryfilms.com")+'</span>';
      out.push('<article class="ed-tk'+(nf?" nf":"")+'"><button type="button" class="ed-stub" data-i="'+i+'" aria-label="'+(v?"Auf der Leinwand abspielen: ":"Vorschau auf der Leinwand: ")+esc(it[1])+'"><span class="no">№ '+pad(i+1)+'</span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4l14 8-14 8z"/></svg></button><div class="ed-main"><div class="ed-cat">'+esc(catLabel[it[4]])+' · '+esc(it[6])+'</div><h3>'+esc(it[1])+(it[2]?' <small>'+it[2]+'</small>':'')+'</h3><p>'+esc(it[5])+'</p><div class="ed-acts">'+act+'</div></div></article>');
    });
    $("edGrid").innerHTML=out.join("")||'<p class="ed-count">Nichts gefunden. Andere Suchbegriffe oder ein anderes Thema probieren.</p>';
    $("edCount").textContent=n+" von "+IT.length+" Titeln"+(state.src==="n"||!state.src?" · Netflix-Titel mit „Suche“ führen zur Netflix-Suche, weil die Verfügbarkeit je nach Land wechselt.":"");
  }
  function chips(){
    var h='<button type="button" data-v="" aria-pressed="'+(state.cat===""?"true":"false")+'">Alle Themen</button>';
    CATS.forEach(function(c){h+='<button type="button" data-v="'+c[0]+'" aria-pressed="'+(state.cat===c[0]?"true":"false")+'">'+esc(c[1])+'</button>';});
    $("edCats").innerHTML=h;
  }
  $("edCats").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;state.cat=b.getAttribute("data-v");chips();render();});
  $("edSrc").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;state.src=b.getAttribute("data-v");[].forEach.call($("edSrc").children,function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});render();});
  $("edQ").addEventListener("input",function(e){state.q=e.target.value;render();});
  $("edGrid").addEventListener("click",function(e){var b=e.target.closest(".ed-stub,button.ed-go");if(!b)return;select(+b.getAttribute("data-i"),true);var s=$("edScreen");if(s&&s.scrollIntoView)s.scrollIntoView({behavior:reduce?"auto":"smooth",block:"center"});});
  /* ---------- Leinwand ---------- */
  var CH="01アイウエオカキクケコサシスセソ01{}<>/;=#$".split("");
  function leader(t){
    var W=1280,H=720,cx=W/2,cy=H/2,n=3-Math.floor(t/.8), f=(t%.8)/.8;
    ctx.fillStyle="#b9b5a8";ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#d6d2c4";ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,330,-Math.PI/2,-Math.PI/2+f*Math.PI*2);ctx.closePath();ctx.fill();
    ctx.strokeStyle="#2a2a28";ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(cx,cy,300,0,7);ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,230,0,7);ctx.stroke();
    ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx,40);ctx.lineTo(cx,H-40);ctx.moveTo(60,cy);ctx.lineTo(W-60,cy);ctx.stroke();
    ctx.fillStyle="#1d1d1b";ctx.font="700 300px Outfit, sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(Math.max(1,n)),cx,cy+14);
  }
  function rain(t,fade){
    var W=1280,H=720,cols=64,cw=W/cols;
    ctx.font="500 18px 'IBM Plex Mono', monospace";ctx.textAlign="center";ctx.textBaseline="top";
    for(var c=0;c<cols;c++){
      var sp=70+((c*37)%80), head=((t*sp+c*97)%(H+340))-170;
      for(var k=0;k<14;k++){
        var y=head-k*20; if(y<-20||y>H) continue;
        var ch=CH[(c*31+k*7+Math.floor(t*7+c))%CH.length];
        ctx.fillStyle=k===0?"rgba(220,255,255,"+(.9*fade)+")":"rgba(0,178,202,"+((1-k/14)*.55*fade)+")";
        ctx.fillText(ch,c*cw+cw/2,y);
      }
    }
  }
  function grain(){
    if(reduce) return;
    for(var i=0;i<90;i++){ctx.fillStyle="rgba(255,255,255,"+(Math.random()*.12)+")";ctx.fillRect(Math.random()*1280,Math.random()*720,2,2);}
    if(Math.random()<.35){ctx.fillStyle="rgba(255,255,255,.07)";ctx.fillRect(Math.random()*1280,0,1.5,720);}
  }
  function vignette(){
    var g=ctx.createRadialGradient(640,360,260,640,360,780);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.65)");ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);
  }
  /* Gateway-Farbe für die Vorschau auf der Leinwand (folgt dem Farbwähler) */
function edAcc(){ var c=""; try{ c=getComputedStyle(document.documentElement).getPropertyValue("--accent").trim(); }catch(e){} return c||"#00B2CA"; }
function fitText(txt,font,maxW){var s=96;ctx.font=font.replace("{s}",s);while(ctx.measureText(txt).width>maxW&&s>30){s-=4;ctx.font=font.replace("{s}",s);}return s;}
  function draw(){
    var W=1280,H=720,t=pt, it=IT[cur];
    ctx.save();ctx.fillStyle="#04070a";ctx.fillRect(0,0,W,H);
    if(ST==="idle"){ rain(rt,.9); }
    else if(t<0){ /* Vorhang öffnet sich */ }
    else if(t<2.4){ leader(t); }
    else {
      rain(rt,Math.min(1,(t-2.4)/1));
      ctx.textAlign="center";ctx.textBaseline="middle";
      if(t<5){
        var a=Math.min(1,(t-2.4)/.6)*Math.min(1,(5-t)/.5);ctx.globalAlpha=Math.max(0,a);
        ctx.fillStyle=edAcc();ctx.font="600 26px Outfit, sans-serif";ctx.fillText("I T   E N G L I S H   L E A R N I N G   G A T E W A Y",W/2,H/2-14);
        ctx.fillStyle="#e8f0f5";ctx.font="400 24px Outfit, sans-serif";ctx.fillText("präsentiert",W/2,H/2+30);ctx.globalAlpha=1;
      } else {
        var txt=it[1], k=Math.min(txt.length,Math.floor((t-5)/.045));
        var s=fitText(txt,"700 {s}px Outfit, sans-serif",1060);ctx.font="700 "+s+"px Outfit, sans-serif";
        var ty=t>7.4?H*.2:H*.4; if(t>7.4&&t<8.2){ty=H*.4-(H*.2)*((t-7.4)/.8);}
        ctx.fillStyle="rgba(4,7,10,.55)";var tw=ctx.measureText(txt).width;ctx.fillRect(W/2-tw/2-30,ty-s*.62,tw+60,s*1.24);
        ctx.fillStyle="#fff";ctx.shadowColor="rgba(0,178,202,.8)";ctx.shadowBlur=22;ctx.fillText(txt.slice(0,k),W/2,ty);ctx.shadowBlur=0;
        if(t>6.2){ctx.globalAlpha=Math.min(1,(t-6.2)/.6);ctx.fillStyle=edAcc();ctx.font="600 26px Outfit, sans-serif";ctx.fillText(meta(cur).toUpperCase(),W/2,ty+s*.62+30);ctx.globalAlpha=1;}
        if(t>7.6){
          var v=VOC[it[4]]||[], px=150, py=340;
          ctx.fillStyle="rgba(4,7,10,.74)";ctx.fillRect(px-30,py-20,W-2*(px-30),360);
          ctx.textAlign="left";ctx.fillStyle=edAcc();ctx.font="600 20px Outfit, sans-serif";ctx.fillText("W O R T S C H A T Z",px,py+8);
          for(var i=0;i<v.length;i++){
            var st=7.9+i*1.05; if(t<st) break;
            var p=v[i].split(" = "); ctx.globalAlpha=Math.min(1,(t-st)/.35);
            ctx.fillStyle="#e8f0f5";ctx.font="500 30px 'IBM Plex Mono', monospace";ctx.fillText(p[0],px,py+62+i*64);
            ctx.fillStyle="#93A8B8";ctx.font="400 24px Outfit, sans-serif";ctx.fillText("= "+p[1],px+22,py+94+i*64);
          }
          ctx.globalAlpha=1;ctx.textAlign="center";
        }
      }
    }
    ctx.restore();
    if(ST!=="idle"){ctx.fillStyle="#000";if(t>=0&&t<.25){ctx.globalAlpha=1-t/.25;ctx.fillRect(0,0,1280,720);ctx.globalAlpha=1;}}
    grain();vignette();
  }
  /* ---------- Steuerung ---------- */
  var lastPl=null;
  function sync(){
    var isF=!!film(cur), playing=ST==="film"?"film":ST==="playing", icon=$("edPlayI");
    if(playing!==lastPl){lastPl=playing;
      icon.innerHTML=playing==="film"?'<path d="M6 6h12v12H6z"/>':playing?'<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>':'<path d="M6 4l14 8-14 8z"/>';
      $("edPlay").setAttribute("aria-label",playing==="film"?"Film beenden":playing?"Pause":"Abspielen");}
    var showOv=(ST==="idle"); if(ov.hidden===showOv) ov.hidden=!showOv;
    var showW=!isF&&pt>=12.4&&ST!=="idle"; if(watch.hidden===showW) watch.hidden=!showW;
    if(seek.hidden!==isF){seek.hidden=isF;$("edTime").hidden=isF;}
    if($("edMini").hidden===isF) $("edMini").hidden=!isF;
    seek.value=String(Math.round(Math.max(0,pt)*100));
    $("edTime").textContent=mmss(Math.max(0,pt))+" / "+mmss(DUR);
  }
  function describe(){
    var it=IT[cur], v=film(cur);
    $("edOvT").textContent=it[1];$("edOvM").textContent=meta(cur)+(v?" · "+(v[2]?"nur "+kind(v)+", ":"")+v[1]+" Min.":"");
    $("edPriv").textContent=v?"Beim Start wird der Player von YouTube geladen (überträgt z. B. deine IP-Adresse).":"Kurze Vorschau. Der Film selbst läuft bei "+(it[0]==="n"?"Netflix":"topdocumentaryfilms.com")+".";
    $("edBig").setAttribute("aria-label",(v?kind(v):"Vorschau")+" abspielen");
    watch.href=it[3];watch.textContent=(it[7]?"Bei Netflix suchen":"Jetzt ansehen")+" ↗";
    $("edCap").innerHTML='Auf der Leinwand: <b>'+esc(it[1])+'</b> ('+esc(meta(cur))+'). '+esc(it[5])+(v?' <a href="'+pageUrl(v)+'" target="_blank" rel="noopener noreferrer">Läuft nicht? Bei YouTube öffnen ↗</a>':'');
    $("edVoc").innerHTML='<b>Wortschatz:</b> '+(VOC[it[4]]||[]).map(esc).join(" · ");
    cv.setAttribute("aria-label","Leinwand: "+it[1]);
  }
  /* ---------- Film im Player ---------- */
  var frame=null, tr=null;
  function stopFilm(){ if(tr){tr.stop();tr=null;} if(frame){frame.remove();frame=null;ST="idle";pt=0;} }
  function playFilm(v,t,i){
    stopFilm(); GWMini.stop();   /* nie zwei Filme gleichzeitig: ein Video im Mini-Player endet, das Fenster bleibt offen */
    frame=document.createElement("iframe");
    frame.title=kind(v)+": "+IT[cur][1];
    frame.allow="autoplay; fullscreen; encrypted-media; picture-in-picture";
    frame.allowFullscreen=true;
    frame.referrerPolicy="strict-origin-when-cross-origin"; /* YouTube verlangt die Herkunft der Seite (sonst Fehler 153) */
    tr=GWMini.track(frame,i||0,t||0);
    frame.src=embedUrl(v,t,i);
    scr.insertBefore(frame,cv.nextSibling);
    openCurtains(); ST="film"; pt=0; sync();
  }
  /* Mini-Player: der Film zieht von der Leinwand in ein kleines Fenster, das auf allen Seiten des Gateways sichtbar bleibt, bis es geschlossen wird (miniplayer.js im Hauptordner, geladen von suche.js) */
  function toMini(){
    var n=cur, v=film(n); if(!v) return;
    var t=frame&&tr?tr.time():0, i=frame&&tr?tr.index():0;
    fsOff(); stopFilm(); sync();
    GWMini.open({title:IT[n][1], sub:kind(v)+" · "+v[1]+" Min. · YouTube", ids:v[0], t:t, i:i});
  }
  /* „Zurück auf die Leinwand“ im Mini-Player, auch von einer anderen Seite oder einem anderen Teil des Gateways aus:
     miniplayer.js legt Film, Sekunde und Teil in gwMiniBack ab. */
  function fromMini(){
    var o=null; try{ o=JSON.parse(sessionStorage.getItem("gwMiniBack")||"null"); sessionStorage.removeItem("gwMiniBack"); }catch(e){}
    if(!o||!o.ids) return;
    var n=-1, v=null; for(var k=0;k<IT.length;k++){ var f=film(k); if(f&&f[0]===o.ids){ n=k; v=f; break; } }
    if(n<0) return;
    var tries=0, go=function(){
      if(!window.GWMini||root.hidden){ if(++tries<100) setTimeout(go,60); return; }
      select(n,false); playFilm(v,o.t,o.i); if(scr.scrollIntoView) scr.scrollIntoView({behavior:"auto",block:"center"});
    };
    if(root.hidden&&location.hash!=="#edutainment") location.hash="#edutainment";
    setTimeout(go,80);
  }
  window.GWKino={back:fromMini};
  $("edMini").addEventListener("click",toMini);
  /* Vollbild: Leinwand samt Player; wo der Browser das nicht kann (iPhone), füllt sie das Fenster */
  function fsEl(){return document.fullscreenElement||document.webkitFullscreenElement||null;}
  function fsWin(on){scr.classList.toggle("fs",on);scr.classList.toggle("fswin",on);document.documentElement.style.overflow=on?"hidden":"";}
  var fsQuit=false;
  function fsOn(){
    fsQuit=false;
    var rq=scr.requestFullscreen||scr.webkitRequestFullscreen;
    if(!rq){fsWin(true);return;}
    try{var p=rq.call(scr);if(p&&p.catch)p.catch(function(){fsWin(true);});}catch(e){fsWin(true);}
    setTimeout(function(){if(!fsEl()&&!scr.classList.contains("fswin")&&!fsQuit)fsWin(true);},900); /* manche Browser ignorieren die Anfrage stumm */
  }
  function fsOff(){ fsQuit=true; if(scr.classList.contains("fswin")) fsWin(false); if(fsEl()) (document.exitFullscreen||document.webkitExitFullscreen).call(document); }
  function fsChange(){ if(!fsEl()) fsQuit=true; else if(scr.classList.contains("fswin")) fsWin(false); if(!scr.classList.contains("fswin")) scr.classList.toggle("fs",fsEl()===scr); }
  document.addEventListener("fullscreenchange",fsChange);
  document.addEventListener("webkitfullscreenchange",fsChange);
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&scr.classList.contains("fswin"))fsWin(false);});
  $("edFs").addEventListener("click",function(){ fsOn(); if(ST==="idle") start(); });
  $("edFsx").addEventListener("click",fsOff);
  function openCurtains(){ if(!opened){opened=true;scr.classList.add("open");return true;} return false; }
  function start(){ var v=film(cur); if(v){playFilm(v);return;} var first=openCurtains(); pt=first&&!reduce?-.9:0; ST="playing"; sync(); }
  function select(i,go){ stopFilm(); cur=(i+IT.length)%IT.length; describe(); if(go) start(); else {pt=0;sync();} }
  $("edBig").addEventListener("click",start);
  $("edPlay").addEventListener("click",function(){
    if(ST==="film"){stopFilm();}
    else if(ST==="playing"){ST="paused";}
    else if(ST==="idle"||ST==="ended"||pt>=DUR){start();}
    else {ST="playing";}
    sync();
  });
  $("edPrev").addEventListener("click",function(){select(cur-1,true);});
  $("edNext").addEventListener("click",function(){select(cur+1,true);});
  $("edRnd").addEventListener("click",function(){var r=cur;while(r===cur)r=Math.floor(Math.random()*IT.length);select(r,true);});
  seek.addEventListener("input",function(){ openCurtains(); pt=(+seek.value)/100; if(ST==="idle"||ST==="ended"||ST==="playing") ST="paused"; sync(); });
  function visible(){ if(root.hidden||document.hidden) return false; var r=scr.getBoundingClientRect(); return r.bottom>0&&r.top<(window.innerHeight||800); }
  function loop(now){
    raf=requestAnimationFrame(loop);
    var dt=Math.min(.1,(now-last)/1000); last=now;
    if(root.hidden){ if(frame) toMini(); return; } /* Seite verlassen: Der Film läuft im Mini-Player weiter */
    if(ST==="film"||!visible()) return;
    if(ST!=="paused"&&!reduce) rt+=dt;
    if(ST==="playing"){ pt+=dt; if(pt>=DUR){pt=DUR;ST="ended";} }
    draw(); sync();
  }
  /* ---------- YouTube-Kanäle: [Thema, Handle, Name, Beschreibung]. Neuer Kanal = eine Zeile, danach python3 tools/build_search.py ---------- */
  var KCATS=[["base","Computer-Grundlagen"],["net","Netzwerke & Zertifikate"],["hw","Hardware & Chips"],["dev","Software, Datenbanken & Cloud"],["cs","Informatik & Algorithmen"],["ai","KI & Daten"],["sec","Sicherheit & IT-Pannen"],["el","Elektronik & Automatisierung"]];
  var KAN=[
    ["net","PowerCertAnimatedVideos","PowerCert Animated Videos","Netzwerke, Hardware und CompTIA-Themen als kurze Animationen."],
    ["net","KnowledgeCatch","KnowledgeCatch","Netzwerke, CCNA und Algorithmen, komplett animiert."],
    ["net","PracticalNetworking","Practical Networking","Subnetting und der Weg der Daten durchs Netz, Schritt für Schritt."],
    ["net","Certbros","CertBros","Netzwerke und IT-Sicherheit für CompTIA- und Cisco-Prüfungen."],
    ["net","sunnyclassroom24","Sunny Classroom","Grundlagen zu Netzwerken und Sicherheit: IDS, Firewall, Proxy."],
    ["net","TechTermsDG","TechTerms","Protokolle, OSI-Modell, FTP, Streaming und Peer-to-Peer."],
    ["net","WhiteboardDoodles24","WhiteboardDoodles","IPv4-Subnetting, Suchalgorithmen und Rechnerarithmetik am Whiteboard."],
    ["net","The-Hacker-Academy","The Hacker Academy","Netzwerk-, Linux- und Programmierkonzepte im Überblick."],
    ["net","Breakeventech","Breakeven","Windows, Linux-Distributionen und Nginx, komplett animiert."],
    ["net","IBMTechnology","IBM Technology","Fachleute zeichnen KI, Cloud und Cybersecurity auf einer Glastafel."],
    ["hw","BranchEducation","Branch Education","3D-Animationen: Computer, Chips und Speicher von innen."],
    ["hw","InOneLesson","In One Lesson","Wie CPU, RAM und Pixel funktionieren."],
    ["hw","CoreDumpped","Core Dumped","CPU, Speicher und Betriebssysteme genau erklärt."],
    ["hw","BitLemonSoftware","BitLemon","DDR5, Speicheradressen und Prozessoren verständlich gemacht."],
    ["hw","BenEater","Ben Eater","Computer und Schaltungen Schritt für Schritt auf dem Steckbrett gebaut."],
    ["hw","bytesizedexplainer","Byte Sized Explainer","RAM-Größen, USB-Farben und Betriebssysteme in wenigen Minuten."],
    ["hw","BitByBitExplained404","Bit by Bit Explained","Laptop-Bauformen, Speichergenerationen und Rechenleistung im Vergleich."],
    ["hw","theprimexplained","Prime Explained","Prozessortypen, Mobilfunknetze und Arten von Malware."],
    ["hw","explodedworks","Exploded Works","3D-Animationen: GPS, Quantencomputer und andere Technik."],
    ["hw","TechVisionAnimated","TechVision Animated","Motherboard und CPU-Kühlung in 3D."],
    ["hw","ByteAnatomy3D","ByteAnatomy 3D","Arduino, Raspberry Pi und Quantencomputer in 3D."],
    ["hw","techquickie","Techquickie","Kurze Erklärvideos zu Hardware, Software und Begriffen."],
    ["hw","SamsungSemiconductorGlobal","Samsung Semiconductor","Transistoren und Chips erklärt, Kanal des Herstellers."],
    ["hw","Lukas-Lab","Lukas's Lab","Quantencomputer einfach erklärt."],
    ["dev","ByteByteGo","ByteByteGo","Systemdesign, APIs und KI-Agenten mit animierten Diagrammen."],
    ["dev","Fireship","Fireship","Programmiersprachen und Tools im Schnelldurchlauf, sehr schnelles Englisch."],
    ["dev","LearnThatStack","LearnThatStack","Git, Microservices und KI-Systeme anschaulich erklärt."],
    ["dev","CodistCS","Codist","APIs, Datenstrukturen und Deep Learning."],
    ["dev","decomplexify","Decomplexify","Relationale Datenbanken: Normalformen und ER-Diagramme."],
    ["dev","CodeAesthetic","CodeAesthetic","Sauberer Code, Entwurfsmuster und Dependency Injection."],
    ["dev","VisuallyExplainedEducation","Visually Explained (Python)","Python für Einsteiger, visuell erklärt."],
    ["dev","TechPrepYT","TechPrep","Backend- und Datenbankkonzepte in etwa vier Minuten."],
    ["dev","ashishps_1","Ashish Pratap Singh","Systemdesign vom Einstieg bis zum Vorstellungsgespräch."],
    ["dev","ByteMonk","ByteMonk","Systemdesign, Datenbanken und KI."],
    ["dev","CtrlAltExplainYT","Ctrl Alt Explain","Compiler, SVG und KI-Agenten."],
    ["dev","visualcomputerscience","Visual Computer Science","Java-Speicher, Threads und Datenbanken sichtbar gemacht."],
    ["dev","nicbarkeragain","Nic Barker","Speicherverwaltung einfach erklärt."],
    ["dev","themoderncoder","The Modern Coder","Git und Arbeitsabläufe beim Programmieren."],
    ["dev","TechWorldwithNana","TechWorld with Nana","Docker, Kubernetes und DevOps."],
    ["dev","KodeKloud","KodeKloud","Container, Cloud und GPUs."],
    ["cs","Reducible","Reducible","Algorithmen mit aufwendigen Animationen."],
    ["cs","SpanningTree","Spanning Tree","Kurze Animationen zu Informatik, Verschlüsselung und Logik."],
    ["cs","ArtOfTheProblem","Art of the Problem","Informationstheorie, Kryptografie und KI als Geschichten."],
    ["cs","SebastianLague","Sebastian Lague","Programmierprojekte und Simulationen zum Zuschauen."],
    ["cs","makingITsimple1","making IT simple","Scheduling und andere Betriebssystem-Themen."],
    ["cs","WilliamFiset-videos","WilliamFiset","Datenstrukturen, Rekursion und Graphenalgorithmen."],
    ["cs","b001","b001","Python und Algorithmen in kurzen, ruhigen Animationen."],
    ["cs","UndefinedBehavior","Undefined Behavior","Theoretische Informatik: NP-Vollständigkeit und Algorithmen."],
    ["ai","3blue1brown","3Blue1Brown","Neuronale Netze, Sprachmodelle und Mathematik, berühmt für die Animationen."],
    ["ai","WelchLabs","Welch Labs","Wie KI-Modelle funktionieren und wie sie entstanden sind."],
    ["ai","statquest","StatQuest with Josh Starmer","Statistik und maschinelles Lernen in kleinen Schritten."],
    ["ai","ArtemKirsanov","Artem Kirsanov","Gehirn, Gedächtnis und KI im Vergleich."],
    ["ai","InfiniteCodes_","Infinite Codes","Maschinelles Lernen für den Einstieg."],
    ["ai","VisuallyExplained","Visually Explained (Machine Learning)","Regression und Optimierung, visuell erklärt."],
    ["ai","g5min","Graphics in 5 Minutes","Computergrafik und Sprachmodelle in kurzen Videos."],
    ["ai","Byte_Quest","ByteQuest","Transformer und neuronale Netze, visuell erklärt."],
    ["ai","OfficialGradientDescent","The Gradient Descent","KI-Agenten und multimodale KI einfach erklärt."],
    ["sec","kevinfaang","Kevin Fang","Echte IT-Ausfälle und was schiefging, mit viel Humor erzählt."],
    ["sec","DanielBoctor","Daniel Boctor","Sicherheitslücken und Angriffe im Detail, dazu einige Finanzthemen."],
    ["base","Learnfree_skills","LearnFree","Computer- und Office-Grundlagen in ruhigem, einfachem Englisch."],
    ["base","simplyexplained","Simply Explained","Verschlüsselung, Blockchain und andere Technik, einfach erklärt."],
    ["base","commoncraft","Common Craft","Erklärvideos im Papierschnitt-Stil, auch zu Technik."],
    ["el","EngineeringMindset","The Engineering Mindset","Strom, Dioden, Spulen und andere Bauteile, animiert."],
    ["el","realpars","RealPars","SPS (PLC), SCADA und Automatisierungstechnik."]
  ];
  var kcat="", klab={}; KCATS.forEach(function(c){klab[c[0]]=c[1];});
  function kanaele(){
    var q=$("edKQ").value.trim().toLowerCase(), h="", n=0;
    KCATS.forEach(function(c){ if(kcat&&kcat!==c[0]) return;
      KAN.forEach(function(k){ if(k[0]!==c[0]||q&&(k[2]+" "+k[3]+" "+c[1]).toLowerCase().indexOf(q)<0) return; n++;
        var u="https:/"+"/www.youtube.com/@"+k[1]+"/videos";
        h+='<a class="ed-tk ed-yt" href="'+u+'" target="_blank" rel="noopener noreferrer"><span class="ed-stub" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="1.5" y="5" width="21" height="14" rx="4" fill="#FF4E45"/><path d="M10 9l5.2 3L10 15z" fill="#fff"/></svg></span><span class="ed-main"><span class="ed-cat">'+esc(c[1])+'</span><b>'+esc(k[2])+'</b><span class="ed-kd">'+esc(k[3])+'</span><span class="ed-src">Alle Videos auf YouTube ↗</span></span></a>'; }); });
    $("edKan").innerHTML=h||'<p class="ed-count">Kein Kanal gefunden. Andere Suchbegriffe oder ein anderes Thema probieren.</p>';
    $("edKCount").textContent=n+" von "+KAN.length+" Kanälen";
    $("edKCats").innerHTML=[["","Alle Themen"]].concat(KCATS).map(function(c){return '<button type="button" data-v="'+c[0]+'" aria-pressed="'+(kcat===c[0])+'">'+esc(c[1])+'</button>';}).join("");
  }
  $("edKCats").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var v=b.getAttribute("data-v");kcat=v;kanaele();var x=$("edKCats").querySelector('[data-v="'+v+'"]');if(x)x.focus({preventScroll:true});});
  $("edKQ").addEventListener("input",kanaele);
  $("edKGo").addEventListener("click",function(){$("edKHead").scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});});
  kanaele();
  /* Zufällige Doku im Rampenlicht: bei jedem Laden der Seite neu */
  (function(){var docs=[];IT.forEach(function(it,i){if(film(i))docs.push(i);});if(docs.length)cur=docs[Math.floor(Math.random()*docs.length)];})();
  describe(); chips(); render(); sync();
  /* Wortschatz-Quiz mit Punkten (31.12.2026, quizbox.js): deutscher Ausdruck -> welcher englische? Alle Ausdrücke aus VOC. Punkte: kiProg1 (Rangliste "ki" = Kino), Kennung "ki|englischer Ausdruck". */
  (function(){ var h=$("edQuiz"); if(!h||!window.GWBox) return; var P=[];
    CATS.forEach(function(c){ (VOC[c[0]]||[]).forEach(function(s){ var a=s.split(" = "); if(a.length===2) P.push([a[0],a[1],c[1]]); }); });
    function list(){ return P.map(function(x){ var d=P.filter(function(y){ return y!==x; }).sort(function(){ return Math.random()-.5; }).slice(0,3).map(function(y){ return esc(y[0]); });
      return {h:1,k:"ki|"+x[0],tag:x[2],q:'<span lang="de">Wie sagst du das auf Englisch?<br><b>'+esc(x[1])+'</b></span>',o:[esc(x[0])].concat(d),a:0,de:true,e:esc(x[0]+" = "+x[1])}; }); }
    window.GWBox.bar(h,"Wortschatz-Quiz mit Punkten",function(){ return {title:"Kino: Wortschatz zu den Filmen",kick:"Kino",list:list(),id:"ki-wortschatz",pk:"kiProg1"}; },"Ausdrücke"); })();
  raf=requestAnimationFrame(function(n){last=n;loop(n);});
  fromMini();
})();
