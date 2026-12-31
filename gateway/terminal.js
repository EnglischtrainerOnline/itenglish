/* Terminal (#terminal, Container #tmApp): drei nachgebaute Kommandozeilen zum Üben von Grundbefehlen (30.12.2026):
   Linux (Bash), Windows PowerShell und macOS (Zsh). Alles läuft nur im Browser, nichts davon auf einem echten System.
   Daten: terminal.json
     fs     Dateibaum je Kommandozeile (Text = Datei, Objekt = Ordner)
     tasks  Aufgaben je Kommandozeile: t Aufgabe, a Lösung, h Tipp, e englischer Satz zum Befehl, g Gruppe,
            n erlaubte Befehle (bei PowerShell der volle Cmdlet-Name klein, Kurzformen zählen mit), f nötige Optionen (Buchstaben), re Muster für die ganze Zeile, sudo,
            cwd Verzeichnis danach, fs [[Pfad, d | f | - | x | ~Text]] Zustand danach, clip Text in der Zwischenablage, proc Prozess ist beendet,
            p Vorbereitung [[Pfad, d | f | - | nox | proc, Inhalt]] und pc Startverzeichnis: So lässt sich jede Aufgabe einzeln starten.
     ref    Vergleichstabelle [englisch, deutsch, Linux, PowerShell, macOS], say Sprechaufgaben nach der letzten Aufgabe
   Speicher: tmProg1 {v:1, d:{Aufgaben-ID: 1}} (IDs: l… Linux, p… PowerShell, m… macOS), tmSet1 {s: zuletzt gewählte Kommandozeile}. Dateien der Übungsrechner werden nicht gespeichert.
   Aufbau: zuerst die Befehle (lex, run, POSIX-Befehle in PX, PowerShell in PS), danach die Seite. Neuer Befehl: Funktion in PX oder PS, Kurztext in MAN oder HELP.
   Programme zum Nachinstallieren (31.12.2026, Linux und macOS): PROG und PG; mit eigenem Bildschirm (cmatrix, sl, htop, asciiquarium): SCREENS im Seitenteil.
   Ausgabearten im Protokoll: 0 Text, 1 Eingabe, 2 Hinweis, 3 Fehler, 4 gelöst, 5 fertiges HTML (bunte Ausgabe), 6 Zeichenbild ohne Umbruch.
   Prüfen ohne Browser: node tools/test_terminal.mjs */
(function(){
"use strict";
var BASE=new Date(2026,11,28,9,15).getTime(), MON="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "), DAYS="Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "), MONTHS="January February March April May June July August September October November December".split(" ");
var CFG={
  linux:{id:"linux",name:"Linux",sub:"Bash",home:"/home/alex",user:"alex",group:"alex",host:"it-lab",ip:"192.168.1.50",sh:"bash"},
  ps:{id:"ps",name:"PowerShell",sub:"Windows",home:"/Users/Alex",user:"Alex",host:"PC-LAB01",ip:"192.168.1.40",ps:true,ci:true},
  mac:{id:"mac",name:"macOS",sub:"Zsh",home:"/Users/alex",user:"alex",group:"staff",host:"MacBook-Pro",ip:"192.168.1.60",sh:"zsh",ci:true}
};
var PROC={linux:[[1,"root","/sbin/init"],[742,"root","/usr/sbin/sshd -D"],[1042,"alex","-bash"],[2210,"alex","firefox"],[2305,"alex","sleep 600"]],
  mac:[[1,"root","/sbin/launchd"],[412,"alex","/System/Library/CoreServices/Finder.app/Contents/MacOS/Finder"],[980,"alex","-zsh"],[2210,"alex","/Applications/Safari.app/Contents/MacOS/Safari"],[2305,"alex","sleep 600"]],
  ps:[["chrome",9120,1284,62,148220,201344,"35.42"],["explorer",5124,2410,98,71264,132908,"12.06"],["notepad",4812,412,24,18340,31204,"1.25"],["powershell",7340,688,31,64120,78332,"0.89"],["spoolsv",2980,455,22,7812,16420,"0.14"],["svchost",1104,1190,19,12944,24100,"3.31"],["System",4,3712,0,196,152,"48.70"]]};
var SVC={linux:{ssh:["OpenBSD Secure Shell server",1],cron:["Regular background program processing daemon",1],nginx:["A high performance web server and a reverse proxy server",0]},
  ps:[["Spooler","Print Spooler",1],["Dhcp","DHCP Client",1],["Dnscache","DNS Client",1],["wuauserv","Windows Update",0],["WinDefend","Microsoft Defender Antivirus Service",1],["BITS","Background Intelligent Transfer Service",0],["LanmanWorkstation","Workstation",1]]};
function own(o,k){ return Object.prototype.hasOwnProperty.call(o,k); }
function pad(s,n){ s=String(s); while(s.length<n) s=" "+s; return s; }
function padr(s,n){ s=String(s); while(s.length<n) s+=" "; return s; }
function two(n){ return (n<10?"0":"")+n; }
function clone(n){ return JSON.parse(JSON.stringify(n)); }
function mk(s){ if(typeof s==="string") return {t:s,m:BASE}; var n={d:{},m:BASE}; Object.keys(s).forEach(function(k){ n.d[k]=mk(s[k]); }); return n; }
function fresh(id,fs){ var c=CFG[id], s={id:id,c:c,root:mk(fs),cwd:c.home.split("/").filter(Boolean),prev:null,hist:[],clip:"",pk:{},told:{},procs:clone(PROC[id]),svc:clone(SVC[id]||{}),ran:[]}, h=id==="ps"&&look(s,["Users","Alex","AppData"]); if(h) h.n.hid=1; return s; }

/* ---------- Dateibaum ---------- */
function segs(st,p){
  var c=st.c, b;
  if(c.ps){ p=p.replace(/\\/g,"/"); if(/^[a-z]:/i.test(p)){ p=p.slice(2); if(p.charAt(0)!=="/") p=p?p:"."; } }
  if(p==="~"||p.indexOf("~/")===0) p=c.home+p.slice(1);
  b=p.charAt(0)==="/"?[]:st.cwd.slice();
  p.split("/").forEach(function(s){ if(!s||s===".") return; if(s==="..") b.pop(); else b.push(s); });
  return b;
}
function kid(st,n,name){ if(!n||!n.d) return null; if(own(n.d,name)) return name; if(st.c.ci){ var l=name.toLowerCase(), k=Object.keys(n.d).filter(function(x){ return x.toLowerCase()===l; })[0]; return k||null; } return null; }
function look(st,sg){ var n=st.root, real=[], i, k; for(i=0;i<sg.length;i++){ k=kid(st,n,sg[i]); if(k==null) return null; real.push(k); n=n.d[k]; } return {n:n,p:real}; }
function get(st,p){ return look(st,segs(st,p)); }
function show(st,sg){ return st.c.ps?"C:\\"+sg.join("\\"):"/"+sg.join("/"); }
function names(n){ return Object.keys(n.d).sort(function(a,b){ var x=a.replace(/^\./,"").toLowerCase(), y=b.replace(/^\./,"").toLowerCase(); return x<y?-1:x>y?1:a<b?-1:1; }); }
function inside(a,b){ return a.length<=b.length&&a.every(function(s,i){ return s===b[i]; }); }   /* b liegt in a (oder ist a) */
/* put: Knoten an einen Pfad hängen. Rückgabe: "" oder Fehlerart (nodir, isdir) */
function put(st,sg,node){ var s=sg.slice(), nm=s.pop(), d=look(st,s), k; if(nm==null||!d||!d.n.d) return "nodir"; k=kid(st,d.n,nm); if(k!=null&&d.n.d[k].d&&!node.d) return "isdir"; if(k!=null) delete d.n.d[k]; d.n.d[k!=null&&st.c.ci?k:nm]=node; return ""; }
function del(st,sg){ var s=sg.slice(), nm=s.pop(), d=look(st,s), k=d&&kid(st,d.n,nm); if(k==null) return false; delete d.n.d[k]; return true; }
function mkdirp(st,sg){ var n=st.root, i, k; for(i=0;i<sg.length;i++){ k=kid(st,n,sg[i]); if(k==null){ k=sg[i]; n.d[k]={d:{},m:Date.now()}; } n=n.d[k]; if(!n.d) return false; } return true; }
function write(st,p,text,app){ var sg=segs(st,p), r=look(st,sg); if(r&&r.n.d) return "isdir"; if(r){ r.n.t=(app?r.n.t:"")+text; r.n.m=Date.now(); return ""; } return put(st,sg,{t:text,m:Date.now()}); }
function size(n){ return n.d?Object.keys(n.d).reduce(function(s,k){ return s+size(n.d[k]); },0):n.t.length; }
function walk(st,sg,f){ var r=look(st,sg); if(!r) return; (function go(n,p){ f(n,p); if(n.d) names(n).forEach(function(k){ go(n.d[k],p.concat(k)); }); })(r.n,r.p); }
function wild(pat,ci){ return new RegExp("^"+pat.replace(/[.+^${}()|\\]/g,"\\$&").replace(/\*/g,".*").replace(/\?/g,".")+"$",ci?"i":""); }
/* glob: Muster im letzten Teil eines Pfades auflösen. Rückgabe: Pfade als Text, so wie sie getippt wurden */
function glob(st,p){
  var sep=st.c.ps&&p.indexOf("\\")>-1?"\\":"/", q=st.c.ps?p.replace(/\\/g,"/"):p, i=q.lastIndexOf("/"), dir=i<0?"":q.slice(0,i+1), pat=q.slice(i+1), r=get(st,dir||"."), re;
  if(!/[*?]/.test(pat)||/[*?]/.test(dir)||!r||!r.n.d) return null; re=wild(pat,st.c.ci||st.c.ps);
  return names(r.n).filter(function(k){ return re.test(k)&&(k.charAt(0)!=="."||pat.charAt(0)==="."); }).map(function(k){ return (dir+k).replace(/\//g,sep); });
}

/* ---------- Zeile zerlegen ---------- */
function envv(st,k){ var c=st.c, v={HOME:c.ps?"C:\\Users\\Alex":c.home,USER:c.user,USERNAME:c.user,PWD:show(st,st.cwd),SHELL:c.ps?"":"/bin/"+c.sh,HOSTNAME:c.host,COMPUTERNAME:c.host,LANG:"en_US.UTF-8",PATH:c.ps?"C:\\Windows\\System32;C:\\Windows":"/usr/local/bin:/usr/bin:/bin",USERPROFILE:"C:\\Users\\Alex",OS:"Windows_NT"}; k=c.ps?k.toUpperCase():k; return own(v,k)?v[k]:""; }
function lex(st,s){
  var out=[], cur="", q="", has=false, qd=false, ps=st.c.ps, i, ch, m;
  function push(){ if(has) out.push({w:cur,q:qd}); cur=""; has=false; qd=false; }
  for(i=0;i<s.length;i++){ ch=s.charAt(i);
    if(ch==="$"&&q!=="'"){ m=(ps?/^\$(?:env:)?([A-Za-z_]\w*)/i:/^\$\{?([A-Za-z_]\w*)\}?/).exec(s.slice(i)); if(m){ if(ps&&m[1].toLowerCase()==="psversiontable"&&!q){ cur+=m[0]; } else cur+=envv(st,m[1]); has=true; i+=m[0].length-1; continue; } }
    if(q){ if(ch===q) q=""; else if(ch==="\\"&&q==='"'&&!ps&&'"\\$'.indexOf(s.charAt(i+1))>-1&&i+1<s.length) cur+=s.charAt(++i); else cur+=ch; continue; }
    if(ch==='"'||ch==="'"){ q=ch; has=true; qd=true; continue; }
    if(ch==="\\"&&!ps&&i+1<s.length){ cur+=s.charAt(++i); has=true; qd=true; continue; }
    if(/\s/.test(ch)){ push(); continue; }
    if(ch==="|"||ch===";"||ch==="<"){ push(); if(ch==="|"&&s.charAt(i+1)==="|"){ out.push({op:"||"}); i++; } else out.push({op:ch}); continue; }
    if(ch==="&"&&s.charAt(i+1)==="&"){ push(); out.push({op:"&&"}); i++; continue; }
    if(ch===">"){ push(); if(s.charAt(i+1)===">"){ out.push({op:">>"}); i++; } else out.push({op:">"}); continue; }
    cur+=ch; has=true;
  }
  if(q) return null; push(); return out;
}
function shn(st){ return st.c.sh; }
/* run: eine Zeile ausführen. Rückgabe {out:[[Art, Text]], clear}. Art: 0 Ausgabe, 2 Hinweis auf Deutsch, 3 Fehler */
function run(st,line){
  var c=st.c, R={out:[],clear:false}, T, list=[], pl={c:[],op:""}, cmd={w:[]}, i, t, code=0;
  st.ran=[]; line=line.replace(/[“”„]/g,'"').replace(/[‘’‚]/g,"'").replace(/\u00a0/g," ").trim(); if(!line) return R; st.hist.push(line);
  T=lex(st,line); if(!T){ R.out.push([3,c.ps?"The string is missing the terminator: \".":shn(st)+": syntax error: a quotation mark is not closed"]); return R; }
  function bad(x){ R.out.push([3,c.ps?"An expression was expected after '"+x+"'.":shn(st)+": syntax error near unexpected token `"+x+"'"]); return R; }
  for(i=0;i<T.length;i++){ t=T[i];
    if(!t.op){ cmd.w.push(t); continue; }
    if(t.op===">"||t.op===">>"||t.op==="<"){ if(!T[i+1]||T[i+1].op) return bad(t.op==="<"?"<":"newline"); if(t.op==="<") cmd.inf=T[++i].w; else { cmd.to=T[++i].w; cmd.app=t.op===">>"; } continue; }
    if(!cmd.w.length&&cmd.to==null) return bad(t.op);
    pl.c.push(cmd); cmd={w:[]};
    if(t.op!=="|"){ if(c.ps&&t.op!==";"){ R.out.push([3,"The token '"+t.op+"' is not a valid statement separator in this version."]); return R; } list.push(pl); pl={c:[],op:t.op}; }
  }
  if(cmd.w.length||cmd.to!=null) pl.c.push(cmd); else if(pl.c.length) return bad("|");
  if(pl.c.length) list.push(pl);
  list.forEach(function(pl){
    if(pl.op==="&&"&&code||pl.op==="||"&&!code) return;
    var stdin=null, items=null;
    pl.c.forEach(function(cm,j){
      var res, w, f;
      if(cm.inf!=null){ f=get(st,cm.inf); if(!f||f.n.d){ R.out.push([3,c.ps?"The '<' operator is reserved for future use.":shn(st)+": "+(c.sh==="zsh"?"no such file or directory: "+cm.inf:cm.inf+": No such file or directory")]); code=1; stdin=""; return; } stdin=f.n.t; }
      res=cm.w.length?(c.ps?psexec:pexec)(st,cm.w,stdin,items):{o:"",e:[],h:[],code:0};
      res.e.forEach(function(x){ R.out.push([3,x]); }); if(res.clear) R.clear=true; code=res.code;
      if(cm.to!=null){ w=write(st,cm.to,res.o?res.o+"\n":"",cm.app);
        if(w){ code=1; R.out.push([3,c.ps?"out-file : "+(w==="isdir"?"Access to the path '"+show(st,segs(st,cm.to))+"' is denied.":"Could not find a part of the path '"+show(st,segs(st,cm.to))+"'."):c.sh==="zsh"?"zsh: "+(w==="isdir"?"is a directory: ":"no such file or directory: ")+cm.to:"bash: "+cm.to+": "+(w==="isdir"?"Is a directory":"No such file or directory")]); }
        stdin=""; items=null; }
      else if(j<pl.c.length-1){ stdin=res.o?res.o+"\n":""; items=res.items||null; }
      else { if(res.o) R.out.push(res.html?[5,res.html,res.o]:res.art?[6,res.o]:[0,res.o]); if(res.app&&!R.clear) R.app=res.app; }
      res.h.forEach(function(x){ R.out.push([2,x]); });
    });
  });
  return R;
}

/* ---------- Linux und macOS ---------- */
var MAN={
  ls:["list directory contents","ls [OPTION]... [FILE]...",[["-l","use a long listing format"],["-a","do not ignore entries starting with ."],["-h","with -l, print sizes like 1K 234M 2G"]]],
  cd:["change the working directory","cd [DIRECTORY]",[["cd ..","go up one level"],["cd ~","go to the home directory"],["cd -","go back to the previous directory"]]],
  pwd:["print the name of the working directory","pwd",[]],
  cat:["print the contents of files","cat [OPTION]... [FILE]...",[["-n","number all output lines"]]],
  head:["print the first lines of a file","head [-n NUMBER] [FILE]",[["-n NUMBER","print the first NUMBER lines instead of the first 10"]]],
  tail:["print the last lines of a file","tail [-n NUMBER] [FILE]",[["-n NUMBER","print the last NUMBER lines instead of the last 10"]]],
  touch:["create an empty file or update its time","touch FILE...",[]],
  mkdir:["make directories","mkdir [OPTION]... DIRECTORY...",[["-p","make parent directories as needed"]]],
  rmdir:["remove empty directories","rmdir DIRECTORY...",[]],
  rm:["remove files or directories","rm [OPTION]... FILE...",[["-r","remove directories and their contents"],["-f","ignore files that do not exist, never ask"]]],
  cp:["copy files and directories","cp [OPTION]... SOURCE DEST",[["-r","copy directories and their contents"]]],
  mv:["move or rename files","mv SOURCE DEST",[]],
  echo:["display a line of text","echo [TEXT]...",[["echo TEXT > FILE","write the text into a file"],["echo TEXT >> FILE","add the text to the end of a file"]]],
  grep:["print lines that match a pattern","grep [OPTION]... PATTERN [FILE]...",[["-i","ignore upper and lower case"],["-n","show line numbers"],["-v","select the lines that do not match"],["-c","count the matching lines"],["-r","search all files in a directory"]]],
  wc:["count lines, words and characters","wc [OPTION]... [FILE]...",[["-l","print the number of lines"],["-w","print the number of words"],["-c","print the number of bytes"]]],
  sort:["sort lines of text","sort [OPTION]... [FILE]",[["-r","reverse the result"]]],
  find:["search for files in a directory tree","find [PATH] [-name PATTERN] [-type f|d]",[["-name PATTERN","file name matches the pattern, for example \"*.txt\""],["-type f","regular files only"],["-type d","directories only"]]],
  chmod:["change the permissions of a file","chmod MODE FILE...",[["+x","make the file executable"],["-x","remove the right to execute"],["755","owner: read, write, execute; others: read, execute"],["644","owner: read, write; others: read"]]],
  man:["show the manual page of a command","man COMMAND",[]],
  clear:["clear the terminal screen","clear",[]],
  history:["show the commands typed so far","history",[]],
  whoami:["print the name of the current user","whoami",[]],
  hostname:["show the name of the computer","hostname",[]],
  date:["print the date and time","date",[]],
  uname:["print system information","uname [OPTION]...",[["-a","print all information"],["-r","print the kernel release"]]],
  df:["report the disk space of file systems","df [OPTION]...",[["-h","print sizes in a human-readable format"]]],
  du:["estimate the space used by files","du [OPTION]... [FILE]...",[["-s","display only a total"],["-h","print sizes in a human-readable format"]]],
  ps:["report the current processes","ps [aux]",[["aux","show the processes of all users with details"]]],
  top:["display the processes that use the most resources","top",[]],
  kill:["end a process","kill PID",[]],
  ping:["send test packets to a network host","ping [-c COUNT] HOST",[["-c COUNT","stop after sending COUNT packets"]]],
  ip:["show the network configuration","ip a | ip r",[["ip a","show the interfaces and their addresses"],["ip r","show the routing table"]]],
  ifconfig:["show the network interfaces","ifconfig",[]],
  sudo:["run a command as the administrator (superuser)","sudo COMMAND",[]],
  apt:["install, update and remove software packages","apt update | upgrade | install PACKAGE | remove PACKAGE",[["update","refresh the package lists"],["upgrade","install the newest versions of all packages"],["install PACKAGE","install a package"],["remove PACKAGE","remove a package"]]],
  systemctl:["control services","systemctl status|start|stop|restart SERVICE",[]],
  free:["display free and used memory","free [-h]",[["-h","print sizes in a human-readable format"]]],
  tree:["list the contents of directories as a tree","tree [DIRECTORY]",[]],
  which:["show the path of a command","which COMMAND",[]],
  uptime:["tell how long the system has been running","uptime",[]],
  open:["open a file, folder or app","open FILE | open . | open -a APP",[["open .","open the current directory in Finder"],["-a APP","open the app with this name"]]],
  pbcopy:["copy text to the clipboard","COMMAND | pbcopy",[]],
  pbpaste:["print the contents of the clipboard","pbpaste",[]],
  sw_vers:["print the macOS version","sw_vers",[]],
  brew:["Homebrew, a package manager for macOS","brew install|uninstall PACKAGE | brew update | brew list",[]],
  softwareupdate:["system software update tool","softwareupdate -l | softwareupdate -i -a",[["-l","list the available updates"],["-i -a","install all available updates"]]],
  say:["convert text to speech","say TEXT",[]],
  "xdg-open":["open a file or folder in the standard application","xdg-open FILE",[]]
};
var ONLY={linux:"ip apt systemctl free xdg-open".split(" "),mac:"open pbcopy pbpaste sw_vers brew softwareupdate say".split(" ")};
var WIN={dir:"ls",cls:"clear",ipconfig:"ip a",del:"rm",copy:"cp",move:"mv",ren:"mv",md:"mkdir",tracert:"traceroute"};
var REAL="ssh scp curl wget tar zip unzip gzip awk sed python python3 pip git docker htop useradd adduser passwd chown ln mount umount service journalctl crontab traceroute dig nslookup netstat ss lsblk diskutil yum dnf snap make gcc node npm java less".split(" ");
function known(st,n){ return own(MAN,n)&&!(st.id==="linux"?ONLY.mac:ONLY.linux).some(function(x){ return x===n; }); }
function fmtLs(ms){ var d=new Date(ms); return MON[d.getMonth()]+" "+pad(d.getDate(),2)+" "+two(d.getHours())+":"+two(d.getMinutes()); }
function hsz(n){ return n<1024?String(n):n<1048576?(n/1024).toFixed(1)+"K":(n/1048576).toFixed(1)+"M"; }
function lines(t){ var l=t.split("\n"); if(l[l.length-1]==="") l.pop(); return l; }
function num(X,d){ var a=X.a, i, m; for(i=0;i<a.length;i++){ m=/^-[nc]?(\d+)$/.exec(a[i]); if(m) return +m[1]; if((a[i]==="-n"||a[i]==="-c")&&/^\d+$/.test(a[i+1]||"")) return +a[i+1]; } return d; }
function plain(X){ var a=X.a, o=[], i, v=/^(head|tail|ping)$/.test(X.n); for(i=0;i<a.length;i++){ if(v&&(a[i]==="-n"||a[i]==="-c")&&/^\d+$/.test(a[i+1]||"")){ i++; continue; } if(/^-/.test(a[i])&&a[i].length>1) continue; o.push(a[i]); } return o; }
function texts(X,n){ /* Dateien lesen oder die Eingabe der Pipe nehmen: [[Name, Text]] */
  var f=plain(X), o=[]; if(n) f=f.slice(n);
  if(!f.length){ if(X.inp==null){ X.err(X.n+": missing file operand"); X.hint("In einem echten Terminal wartet "+X.n+" jetzt auf eine Eingabe. Nenne hier eine Datei, zum Beispiel: "+X.n+(n?" WORD":"")+" Documents/notes.txt"); return null; } return [["",X.inp]]; }
  f.forEach(function(p){ var r=get(X.st,p); if(!r) X.err(X.n+": "+p+": No such file or directory"); else if(r.n.d) X.err(X.n+": "+p+": Is a directory"); else o.push([p,r.n.t]); });
  return o;
}
function hostip(st,h){ var m={localhost:"127.0.0.1",router:"192.168.1.1",server01:"192.168.1.10",printer01:"192.168.1.20"}, k=h.toLowerCase(), n=0, i; if(/^\d+\.\d+\.\d+\.\d+$/.test(h)) return h.split(".").every(function(x){ return +x<256; })?h:null; if(own(m,k)) return m[k]; if(k===st.c.host.toLowerCase()) return st.c.ip; if(!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(k)) return null; for(i=0;i<k.length;i++) n=(n*31+k.charCodeAt(i))%250; return "203.0.113."+(n+2); }
function reach(ip){ return ip==="127.0.0.1"||/^192\.168\.1\.(1|10|20|40|50|60)$/.test(ip)||!/^(192\.168|10|172)\./.test(ip); }
function ms(ip,i){ return ip==="127.0.0.1"?[0.031,0.045,0.038,0.041][i%4]:/^192\.168/.test(ip)?[0.412,0.398,0.431,0.405][i%4]:[14.2,13.8,15.1,14.4][i%4]; }
function tree(st,r){ var o=[], nd=0, nf=0; (function go(n,pre){ var k=names(n).filter(function(x){ return x.charAt(0)!=="."; }); k.forEach(function(x,i){ var last=i===k.length-1, c=n.d[x]; o.push(pre+(last?"└── ":"├── ")+x); if(c.d){ nd++; go(c,pre+(last?"    ":"│   ")); } else nf++; }); })(r.n,""); return o.join("\n")+(o.length?"\n":"")+"\n"+nd+" director"+(nd===1?"y":"ies")+", "+nf+" file"+(nf===1?"":"s"); }
function mode(n){ return n.d?"drwxr-xr-x":n.x?"-rwxr-xr-x":"-rw-r--r--"; }
var PX={
  pwd:function(X){ return show(X.st,X.st.cwd); },
  ls:function(X){
    var st=X.st, c=st.c, t=X.ar.length?X.ar:["."], out=[], fl=X.fl, files=[], dirs=[];
    function row(n,k){ return fl.l?mode(n)+" "+pad(n.d?(c.id==="mac"?Object.keys(n.d).length+2:2):1,2)+" "+c.user+" "+c.group+" "+pad(fl.h?hsz(n.d?4096:n.t.length):n.d?(c.id==="mac"?(Object.keys(n.d).length+2)*32:4096):n.t.length,5)+" "+fmtLs(n.m)+" "+k:k; }
    function join(l){ return l.join(fl.l||fl["1"]?"\n":"  "); }
    t.forEach(function(p){ var r=get(st,p); if(!r) X.err(c.id==="mac"?"ls: "+p+": No such file or directory":"ls: cannot access '"+p+"': No such file or directory"); else if(r.n.d) dirs.push([p,r]); else files.push(row(r.n,p)); });
    if(files.length) out.push(join(files));
    dirs.forEach(function(d){ var n=d[1].n, k=names(n).filter(function(x){ return fl.a||fl.A||x.charAt(0)!=="."; }), l=k.map(function(x){ return row(n.d[x],x); });
      if(fl.a) l=[row(n,"."),row(n,"..")].concat(l);
      if(fl.l) l.unshift("total "+k.reduce(function(s,x){ return s+(n.d[x].d?c.id==="mac"?0:4:Math.max(c.id==="mac"?8:4,Math.ceil(n.d[x].t.length/4096)*4)); },0));
      out.push((t.length>1?d[0]+":\n":"")+join(l)); });
    return out.filter(function(x){ return x!==""; }).join("\n\n");
  },
  cd:function(X){
    var st=X.st, p=X.ar[0], sg, r, zsh=st.c.sh==="zsh";
    if(p==="-"){ if(!st.prev){ X.err(zsh?"cd: no such entry in dir stack":"bash: cd: OLDPWD not set"); return; } sg=st.prev; } else sg=segs(st,p==null?"~":p);
    r=look(st,sg); if(!r){ X.err(zsh?"cd: no such file or directory: "+p:"bash: cd: "+p+": No such file or directory"); return; } if(!r.n.d){ X.err(zsh?"cd: not a directory: "+p:"bash: cd: "+p+": Not a directory"); return; }
    st.prev=st.cwd; st.cwd=r.p; return p==="-"?show(st,st.cwd):"";
  },
  cat:function(X){ var t=texts(X); if(!t) return; var s=t.map(function(x){ return x[1]; }).join(""); if(X.fl.n) s=lines(s).map(function(l,i){ return pad(i+1,6)+"  "+l; }).join("\n"); return s.replace(/\n$/,""); },
  head:function(X){ var t=texts(X), k=num(X,10); if(!t) return; return t.map(function(x){ return (t.length>1?"==> "+x[0]+" <==\n":"")+lines(x[1]).slice(0,k).join("\n"); }).join("\n\n"); },
  tail:function(X){ var t=texts(X), k=num(X,10); if(!t) return; return t.map(function(x){ return (t.length>1?"==> "+x[0]+" <==\n":"")+(k?lines(x[1]).slice(-k):[]).join("\n"); }).join("\n\n"); },
  touch:function(X){ if(!X.ar.length){ X.err("touch: missing file operand"); return; } X.ar.forEach(function(p){ var r=get(X.st,p); if(r) r.n.m=Date.now(); else if(write(X.st,p,"")) X.err("touch: cannot touch '"+p+"': No such file or directory"); }); },
  mkdir:function(X){
    var st=X.st; if(!X.ar.length){ X.err("mkdir: missing operand"); return; }
    X.ar.forEach(function(p){ var sg=segs(st,p), r=look(st,sg); if(r){ if(!X.fl.p||!r.n.d) X.err(st.c.id==="mac"?"mkdir: "+p+": File exists":"mkdir: cannot create directory ‘"+p+"’: File exists"); return; }
      if(X.fl.p){ if(!mkdirp(st,sg)) X.err("mkdir: "+p+": Not a directory"); return; }
      if(put(st,sg,{d:{},m:Date.now()})) X.err(st.c.id==="mac"?"mkdir: "+p+": No such file or directory":"mkdir: cannot create directory ‘"+p+"’: No such file or directory"); });
  },
  rmdir:function(X){ var st=X.st; if(!X.ar.length){ X.err("rmdir: missing operand"); return; } X.ar.forEach(function(p){ var r=get(st,p); if(!r) X.err("rmdir: failed to remove '"+p+"': No such file or directory"); else if(!r.n.d) X.err("rmdir: failed to remove '"+p+"': Not a directory"); else if(Object.keys(r.n.d).length) X.err("rmdir: failed to remove '"+p+"': Directory not empty"); else if(inside(r.p,st.cwd)) busy(X,"rmdir",p); else del(st,r.p); }); },
  rm:function(X){
    var st=X.st, rec=X.fl.r||X.fl.R; if(!X.ar.length){ if(!X.fl.f) X.err("rm: missing operand"); return; }
    X.ar.forEach(function(p){ var r=get(st,p);
      if(!r){ if(!X.fl.f) X.err("rm: cannot remove '"+p+"': No such file or directory"); return; }
      if(!r.p.length){ X.err("rm: it is dangerous to operate recursively on '/'"); X.hint("Gut, dass das hier nur eine Übung ist: Auf einem echten System löscht dieser Befehl alles."); return; }
      if(r.n.d&&!rec){ X.err(st.c.id==="mac"?"rm: "+p+": is a directory":"rm: cannot remove '"+p+"': Is a directory"); return; }
      if(inside(r.p,st.cwd)){ busy(X,"rm",p); return; } del(st,r.p); });
  },
  cp:function(X){ return copy(X,false); },
  mv:function(X){ return copy(X,true); },
  echo:function(X){ var a=X.a.slice(); if(a[0]==="-n"||a[0]==="-e") a.shift(); return a.join(" "); },
  printf:function(X){ return (X.a[0]||"").replace(/\\n/g,"\n").replace(/\n$/,""); },
  grep:function(X){
    var st=X.st, fl=X.fl, ar=X.ar, pat=ar[0], re, src=[], out=[], n=0;
    if(pat==null){ X.err("Usage: grep [OPTION]... PATTERN [FILE]..."); return; }
    try{ re=new RegExp(pat,fl.i?"i":""); }catch(e){ re=new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),fl.i?"i":""); }
    if(ar.length<2){ if(fl.r||fl.R) src=null; else if(X.inp==null){ X.err("Usage: grep [OPTION]... PATTERN [FILE]..."); X.hint("Nenne nach dem Suchwort eine Datei, zum Beispiel: grep ERROR logs/server.log"); return; } else src=[["",X.inp]]; }
    if(src===null||ar.length>1){ src=[]; (ar.length>1?ar.slice(1):["."]).forEach(function(p){ var r=get(st,p); if(!r){ X.err("grep: "+p+": No such file or directory"); return; }
      if(!r.n.d){ src.push([p,r.n.t]); return; } if(!(fl.r||fl.R)){ X.err("grep: "+p+": Is a directory"); return; }
      walk(st,r.p,function(nd,pp){ if(!nd.d) src.push([(p==="."?"":p.replace(/\/$/,"")+"/")+pp.slice(r.p.length).join("/"),nd.t]); }); }); }
    src.forEach(function(s){ var hit=0, pre=src.length>1&&s[0]?s[0]+":":""; lines(s[1]).forEach(function(l,i){ if(re.test(l)===!fl.v){ hit++; n++; if(!fl.c) out.push(pre+(fl.n?(i+1)+":":"")+l); } }); if(fl.c) out.push(pre+hit); });
    if(!n&&!X.e.length) X.code=1; return out.join("\n");
  },
  wc:function(X){ var t=texts(X), fl=X.fl, all=!fl.l&&!fl.w&&!fl.c&&!fl.m; if(!t) return; return t.map(function(x){ var s=x[1], v=[]; if(all||fl.l) v.push((s.match(/\n/g)||[]).length); if(all||fl.w) v.push((s.match(/\S+/g)||[]).length); if(all||fl.c||fl.m) v.push(s.length); return (v.length>1||X.st.c.id==="mac"?v.map(function(n){ return pad(n,X.st.c.id==="mac"?8:3); }).join(X.st.c.id==="mac"?"":" "):String(v[0]))+(x[0]?" "+x[0]:""); }).join("\n"); },
  sort:function(X){ var t=texts(X), l; if(!t) return; l=lines(t.map(function(x){ return x[1]; }).join("")).sort(function(a,b){ return X.fl.n?parseFloat(a)-parseFloat(b):a<b?-1:a>b?1:0; }); if(X.fl.r) l.reverse(); return l.join("\n"); },
  uniq:function(X){ var t=texts(X); if(!t) return; return lines(t[0]?t[0][1]:"").filter(function(l,i,a){ return i===0||l!==a[i-1]; }).join("\n"); },
  find:function(X){
    var st=X.st, a=X.a, start=a.length&&a[0].charAt(0)!=="-"?a[0]:".", nm=null, ty=null, ci=false, i, r, out=[], re;
    for(i=0;i<a.length;i++){ if(a[i]==="-name"||a[i]==="-iname"){ nm=a[++i]; ci=a[i-1]==="-iname"; } else if(a[i]==="-type") ty=a[++i]; else if(i>0&&a[i].charAt(0)==="-"){ X.err("find: unknown predicate `"+a[i]+"'"); return; } }
    if(a.indexOf("-name")>-1&&nm==null||a.indexOf("-iname")>-1&&nm==null){ X.err("find: missing argument to `-name'"); return; }
    r=get(st,start); if(!r){ X.err("find: ‘"+start+"’: No such file or directory"); return; } re=nm!=null?wild(nm,ci):null;
    walk(st,r.p,function(n,p){ var rel=p.slice(r.p.length), name=rel.length?rel[rel.length-1]:start; if(re&&!re.test(rel.length?name:(r.p[r.p.length-1]||"/"))) return; if(ty==="f"&&n.d||ty==="d"&&!n.d) return; out.push(start.replace(/\/$/,"")+(rel.length?"/"+rel.join("/"):"")); });
    return out.join("\n");
  },
  chmod:function(X){
    var a=X.a, m=a[0], on=null; if(a.length<2){ X.err("chmod: missing operand"+(a.length?" after ‘"+m+"’":"")); return; }
    if(/^[0-7]{3,4}$/.test(m)) on=(+m.slice(-3,-2)&1)===1; else if(/^[ugoa]*[+-][rwx]+$/.test(m)){ if(m.indexOf("x")>-1&&!/^[go]+[+-]/.test(m)) on=m.indexOf("+")>-1; } else { X.err("chmod: invalid mode: ‘"+m+"’"); return; }
    a.slice(1).forEach(function(p){ var r=get(X.st,p); if(!r){ X.err("chmod: cannot access '"+p+"': No such file or directory"); return; } if(on!==null&&!r.n.d){ if(on) r.n.x=1; else delete r.n.x; } });
  },
  whoami:function(X){ return X.sudo?"root":X.st.c.user; },
  id:function(X){ var c=X.st.c; return c.id==="mac"?"uid=501(alex) gid=20(staff) groups=20(staff),80(admin)":"uid=1000(alex) gid=1000(alex) groups=1000(alex),27(sudo)"; },
  hostname:function(X){ return X.fl.I&&X.st.id==="linux"?X.st.c.ip:X.st.c.host+(X.st.id==="mac"?".local":""); },
  date:function(){ var d=new Date(); return DAYS[d.getDay()].slice(0,3)+" "+MON[d.getMonth()]+" "+pad(d.getDate(),2)+" "+two(d.getHours())+":"+two(d.getMinutes())+":"+two(d.getSeconds())+" CET "+d.getFullYear(); },
  uname:function(X){ var l=X.st.id==="linux"; return X.fl.a?(l?"Linux it-lab 6.8.0-51-generic #52-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux":"Darwin MacBook-Pro.local 25.2.0 Darwin Kernel Version 25.2.0 arm64"):X.fl.r?(l?"6.8.0-51-generic":"25.2.0"):X.fl.m?(l?"x86_64":"arm64"):l?"Linux":"Darwin"; },
  uptime:function(){ var d=new Date(); return " "+two(d.getHours())+":"+two(d.getMinutes())+":"+two(d.getSeconds())+" up 2 days,  2:15,  1 user,  load average: 0.08, 0.05, 0.01"; },
  env:function(X){ return ["USER","HOME","PWD","SHELL","LANG","PATH"].map(function(k){ return k+"="+envv(X.st,k); }).join("\n"); },
  clear:function(X){ X.clear=true; },
  history:function(X){ return X.st.hist.map(function(h,i){ return pad(i+1,5)+"  "+h; }).join("\n"); },
  which:function(X){ var o=[]; X.ar.forEach(function(n){ if(known(X.st,n)||own(PX,n)||X.st.pk[n]||has(X.st,n)) o.push(n==="cd"||n==="history"||n==="echo"||n==="pwd"?n+": shell built-in command":((X.st.pk[n]||has(X.st,n))&&X.st.id==="mac"?"/opt/homebrew/bin/":/^(sl|cowsay|cowthink|fortune|lolcat)$/.test(n)&&has(X.st,n)?"/usr/games/":"/usr/bin/")+n); else { X.code=1; if(X.st.c.sh==="zsh") o.push(n+" not found"); } }); return o.join("\n"); },
  man:function(X){ var n=X.ar[0], m; if(!n){ X.err("What manual page do you want?\nFor example, try 'man ls'."); return; } m=known(X.st,n)&&MAN[n]||has(X.st,n)&&[PROG[n].d,PROG[n].u,PROG[n].o]; if(!m){ X.err("No manual entry for "+n); return; }
    return "NAME\n       "+n+" - "+m[0]+"\n\nSYNOPSIS\n       "+m[1]+(m[2].length?"\n\n"+(m[2][0][0].charAt(0)==="-"||/^\d|^[+a]/.test(m[2][0][0])?"OPTIONS":"EXAMPLES")+"\n"+m[2].map(function(o){ return "       "+o[0]+"\n              "+o[1]; }).join("\n"):""); },
  help:function(X){ return "Commands in this practice terminal (type man COMMAND for details):\n\n"+Object.keys(MAN).filter(function(n){ return known(X.st,n); }).sort().map(function(n){ return "  "+padr(n,16)+MAN[n][0]; }).join("\n")+"\n\nExtra programs (install first: "+(X.st.id==="mac"?"brew install NAME":"sudo apt install NAME")+"):\n\n"+PROGS.filter(function(n){ return n!=="cowthink"; }).map(function(n){ return "  "+padr(n,16)+PROG[n].d+(has(X.st,n)?"":"  (not installed)"); }).join("\n"); },
  df:function(X){ var l=X.st.id==="linux", h=X.fl.h||X.fl.H; return l?(h?"Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda2        98G   41G   53G  44% /\ntmpfs           3.9G     0  3.9G   0% /dev/shm\n/dev/sda1       511M  6.1M  505M   2% /boot/efi":"Filesystem     1K-blocks     Used Available Use% Mounted on\n/dev/sda2      102626232 42871520  54495344  44% /\ntmpfs            4038568        0   4038568   0% /dev/shm\n/dev/sda1         523248     6220    517028   2% /boot/efi"):(h?"Filesystem        Size    Used   Avail Capacity  Mounted on\n/dev/disk3s1s1   460Gi    11Gi   270Gi     4%    /\n/dev/disk3s5     460Gi   175Gi   270Gi    40%    /System/Volumes/Data":"Filesystem     512-blocks      Used Available Capacity  Mounted on\n/dev/disk3s1s1  965595304  23068672 566231040     4%    /\n/dev/disk3s5    965595304 367001600 566231040    40%    /System/Volumes/Data"); },
  du:function(X){ var st=X.st, t=X.ar.length?X.ar:["."], o=[]; t.forEach(function(p){ var r=get(st,p), k=0; if(!r){ X.err("du: cannot access '"+p+"': No such file or directory"); return; } walk(st,r.p,function(n){ k+=n.d?4:Math.max(4,Math.ceil(n.t.length/4096)*4); }); o.push((X.fl.h?k+"K":k)+"\t"+p); }); return o.join("\n"); },
  free:function(X){ return X.fl.h?"               total        used        free      shared  buff/cache   available\nMem:           7.7Gi       2.1Gi       3.9Gi       212Mi       1.7Gi       5.2Gi\nSwap:          2.0Gi          0B       2.0Gi":"               total        used        free      shared  buff/cache   available\nMem:         8077136     2214320     4093412      217344     1769404     5459816\nSwap:        2097148           0     2097148"; },
  ps:function(X){ var st=X.st, all=/a|e/.test(X.a.join("")), l=st.procs.filter(function(p){ return all||p[1]===st.c.user&&/bash|zsh|sleep/.test(p[2]); }); return all?"USER         PID %CPU %MEM COMMAND\n"+l.map(function(p){ return padr(p[1],9)+pad(p[0],7)+"  0.0  0.1 "+p[2]; }).concat(padr(st.c.user,9)+pad(2411,7)+"  0.0  0.0 ps aux").join("\n"):"    PID TTY          TIME CMD\n"+l.map(function(p){ return pad(p[0],7)+" "+(st.id==="mac"?"ttys000":"pts/0  ")+"  00:00:00 "+p[2].replace(/^-/,"").split(" ")[0]; }).concat(pad(2411,7)+" "+(st.id==="mac"?"ttys000":"pts/0  ")+"  00:00:00 ps").join("\n"); },
  top:function(X){ var st=X.st; X.hint("Das ist nur eine Momentaufnahme. In einem echten Terminal läuft top weiter, bis du q drückst."); return (st.id==="mac"?"Processes: "+(st.procs.length+380)+" total, 2 running, "+(st.procs.length+378)+" sleeping\nCPU usage: 3.12% user, 2.40% sys, 94.48% idle\nPhysMem: 9412M used, 6820M unused.\n\n":"top - up 2 days,  2:15,  1 user,  load average: 0.08, 0.05, 0.01\nTasks: "+(st.procs.length+110)+" total,   1 running, "+(st.procs.length+109)+" sleeping\n%Cpu(s):  1.3 us,  0.7 sy, 98.0 id\nMiB Mem :   7887.8 total,   3997.5 free,   2162.4 used\n\n")+"    PID USER      %CPU  %MEM COMMAND\n"+st.procs.slice().reverse().map(function(p,i){ return pad(p[0],7)+" "+padr(p[1],9)+pad([2.3,0.7,0.3,0,0][i]||0,5)+pad([4.1,0.2,0.1,0.1,0.1][i]||0.1,6)+" "+p[2].replace(/^-/,"").split("/").pop().split(" ")[0]; }).join("\n"); },
  kill:function(X){ var st=X.st, ids=X.a.filter(function(a){ return /^\d+$/.test(a); }); if(!ids.length){ X.err("kill: usage: kill [-s sigspec | -n signum | -sigspec] pid"); return; } ids.forEach(function(id){ var p=st.procs.filter(function(x){ return x[0]===+id; })[0]; if(!p){ X.err(st.c.sh==="zsh"?"kill: kill "+id+" failed: no such process":"bash: kill: ("+id+") - No such process"); return; } if(p[1]==="root"&&!X.sudo){ X.err(st.c.sh==="zsh"?"kill: kill "+id+" failed: operation not permitted":"bash: kill: ("+id+") - Operation not permitted"); return; } if(/-(bash|zsh)$/.test(p[2])){ X.hint("Das ist deine eigene Shell. Im Übungsfenster bleibt sie offen."); return; } st.procs.splice(st.procs.indexOf(p),1); }); },
  ping:function(X){
    var st=X.st, mac=st.id==="mac", set=X.a.indexOf("-c")>-1, k=Math.min(num(X,4),10), h=plain(X)[0], ip, i, o=[], ok;
    if(!h){ X.err(mac?"usage: ping [-c count] host":"ping: usage error: Destination address required"); return; }
    ip=hostip(st,h); if(!ip){ X.err(mac?"ping: cannot resolve "+h+": Unknown host":"ping: "+h+": Name or service not known"); return; } ok=reach(ip);
    o.push(mac?"PING "+h+" ("+ip+"): 56 data bytes":"PING "+h+" ("+ip+") 56(84) bytes of data.");
    for(i=0;i<k;i++) o.push(ok?"64 bytes from "+ip+": icmp_seq="+(mac?i:i+1)+" ttl="+(/^(192|127)/.test(ip)?64:56)+" time="+ms(ip,i).toFixed(3)+" ms":mac?"Request timeout for icmp_seq "+i:"From "+st.c.ip+" icmp_seq="+(i+1)+" Destination Host Unreachable");
    o.push("","--- "+h+" ping statistics ---", mac?k+" packets transmitted, "+(ok?k:0)+" packets received, "+(ok?"0.0":"100.0")+"% packet loss":k+" packets transmitted, "+(ok?k:0)+" received, "+(ok?"":"+"+k+" errors, ")+(ok?0:100)+"% packet loss, time "+(k-1)*1001+"ms");
    if(ok) o.push((mac?"round-trip min/avg/max/stddev = ":"rtt min/avg/max/mdev = ")+[ms(ip,1),ms(ip,3),ms(ip,2),0.014].map(function(n){ return n.toFixed(3); }).join("/")+" ms"); else X.code=1;
    if(!set&&!st.told.ping){ st.told.ping=1; X.hint("Ohne die Option -c läuft ping in einem echten Terminal weiter, bis du Strg+C drückst. Hier endet es nach vier Paketen."); }
    return o.join("\n");
  },
  ip:function(X){ var a=X.a[0]||""; if(/^a(d|dd|ddr|ddress)?$/.test(a)) return "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN\n    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00\n    inet 127.0.0.1/8 scope host lo\n2: enp0s3: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP\n    link/ether 08:00:27:3c:5d:12 brd ff:ff:ff:ff:ff:ff\n    inet 192.168.1.50/24 brd 192.168.1.255 scope global dynamic enp0s3"; if(/^r(o|ou|out|oute)?$/.test(a)) return "default via 192.168.1.1 dev enp0s3 proto dhcp metric 100\n192.168.1.0/24 dev enp0s3 proto kernel scope link src 192.168.1.50 metric 100"; if(/^l(i|in|ink)?$/.test(a)) return "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN\n    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00\n2: enp0s3: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP\n    link/ether 08:00:27:3c:5d:12 brd ff:ff:ff:ff:ff:ff"; X.err("Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\nwhere  OBJECT := { address | link | route }"); X.hint("Probier ip a (Adressen) oder ip r (Routen)."); },
  ifconfig:function(X){ return X.st.id==="mac"?"lo0: flags=8049<UP,LOOPBACK,RUNNING,MULTICAST> mtu 16384\n\tinet 127.0.0.1 netmask 0xff000000\nen0: flags=8863<UP,BROADCAST,SMART,RUNNING,SIMPLEX,MULTICAST> mtu 1500\n\tether a4:83:e7:2b:91:0c\n\tinet 192.168.1.60 netmask 0xffffff00 broadcast 192.168.1.255\n\tstatus: active":"enp0s3: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500\n        inet 192.168.1.50  netmask 255.255.255.0  broadcast 192.168.1.255\n        ether 08:00:27:3c:5d:12  txqueuelen 1000  (Ethernet)\n\nlo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536\n        inet 127.0.0.1  netmask 255.0.0.0"; },
  apt:function(X){
    var st=X.st, a=X.ar, v=a[0], p=a[1];
    if(!v){ X.err("apt: a command is missing. Try: apt update, apt upgrade, apt install PACKAGE, apt remove PACKAGE"); return; }
    if(v==="list") return "Listing... Done\n"+["bash","coreutils","grep","openssh-server"].concat(Object.keys(st.pk)).sort().map(function(n){ return n+"/noble,now amd64 [installed]"; }).join("\n");
    if(v==="search"||v==="show") return p?p+"/noble amd64\n  practice package":"";
    if(!/^(update|upgrade|install|remove|purge|autoremove)$/.test(v)){ X.err("E: Invalid operation "+v); return; }
    if(!X.sudo){ X.err(v==="update"?"E: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)\nE: Unable to lock directory /var/lib/apt/lists/":"E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?"); X.hint("Für diesen Befehl brauchst du Administratorrechte: Stell sudo davor."); return; }
    if(v==="update") return "Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease\nGet:2 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]\nFetched 126 kB in 1s (118 kB/s)\nReading package lists... Done\nBuilding dependency tree... Done\nReading state information... Done\n3 packages can be upgraded. Run 'apt list --upgradable' to see them.";
    if(v==="upgrade") return "Reading package lists... Done\nBuilding dependency tree... Done\nCalculating upgrade... Done\nThe following packages will be upgraded:\n  curl libcurl4 openssl\n3 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.\nSetting up openssl ...\nSetting up libcurl4 ...\nSetting up curl ...";
    if(v==="autoremove") return "Reading package lists... Done\n0 upgraded, 0 newly installed, 0 to remove and 3 not upgraded.";
    if(!p){ X.err("E: No packages were named. Example: sudo apt "+v+" htop"); return; }
    if(v==="install"){ var want=a.slice(1).filter(function(x,i,l){ return l.indexOf(x)===i; }), add=want.filter(function(x){ return !st.pk[x]; }), run=add.map(progOf).filter(Boolean);
      add.forEach(function(x){ st.pk[x]=1; });
      if(run.length) X.hint("Fertig. Starte "+(run.length>1?"die Programme jetzt mit: "+run.join(", "):"das Programm jetzt mit: "+run[0])+(run.length===1&&(PROG[run[0]].o.length||/^(cowsay|figlet)$/.test(run[0]))?" (Hilfe: man "+run[0]+")":""));
      return "Reading package lists... Done\n"+(add.length?"Building dependency tree... Done\n":"")+want.filter(function(x){ return add.indexOf(x)<0; }).map(function(x){ return x+" is already the newest version.\n"; }).join("")+(add.length?"The following NEW packages will be installed:\n  "+add.join(" ")+"\n":"")+"0 upgraded, "+add.length+" newly installed, 0 to remove and 3 not upgraded."+add.map(function(x){ return "\nUnpacking "+x+" ..."; }).join("")+add.map(function(x){ return "\nSetting up "+x+" ..."; }).join(""); }
    if(!st.pk[p]) return "Reading package lists... Done\nPackage '"+p+"' is not installed, so not removed\n0 upgraded, 0 newly installed, 0 to remove and 3 not upgraded."; delete st.pk[p]; return "Reading package lists... Done\nThe following packages will be REMOVED:\n  "+p+"\n0 upgraded, 0 newly installed, 1 to remove and 3 not upgraded.\nRemoving "+p+" ...";
  },
  systemctl:function(X){ var st=X.st, v=X.ar[0], n=(X.ar[1]||"").replace(/\.service$/,""), s=st.svc[n];
    if(!v||v==="list-units") return "  UNIT           LOAD   ACTIVE   SUB     DESCRIPTION\n"+Object.keys(st.svc).map(function(k){ return "  "+padr(k+".service",15)+"loaded "+(st.svc[k][1]?"active   running ":"inactive dead    ")+st.svc[k][0]; }).join("\n");
    if(!/^(status|start|stop|restart|enable|disable|is-active)$/.test(v)){ X.err("Unknown command verb '"+v+"'."); return; } if(!n){ X.err("Too few arguments."); return; }
    if(!s){ X.err(v==="status"?"Unit "+n+".service could not be found.":"Failed to "+v+" "+n+".service: Unit "+n+".service not found."); return; }
    if(v==="is-active"){ if(!s[1]) X.code=3; return s[1]?"active":"inactive"; }
    if(v==="status"){ if(!s[1]) X.code=3; return (s[1]?"● ":"○ ")+n+".service - "+s[0]+"\n     Loaded: loaded (/usr/lib/systemd/system/"+n+".service; enabled; preset: enabled)\n     Active: "+(s[1]?"active (running) since Mon 2026-12-28 08:00:01 CET":"inactive (dead)"); }
    if(!X.sudo){ X.err("Failed to "+v+" "+n+".service: Access denied"); X.hint("Dienste darf nur der Administrator steuern: Stell sudo davor."); return; }
    if(v==="start"||v==="restart") s[1]=1; else if(v==="stop") s[1]=0; },
  lsb_release:function(X){ if(X.st.id!=="linux") return null; return "Distributor ID:\tUbuntu\nDescription:\tUbuntu 24.04 LTS\nRelease:\t24.04\nCodename:\tnoble"; },
  tree:function(X){ var p=X.ar[0]||".", r=get(X.st,p); if(!r||!r.n.d){ X.err(p+"  [error opening dir]"); return; } return p+"\n"+tree(X.st,r); },
  file:function(X){ return X.ar.map(function(p){ var r=get(X.st,p); return p+": "+(!r?"cannot open `"+p+"' (No such file or directory)":r.n.d?"directory":!r.n.t?"empty":/^\(/.test(r.n.t)?"data":/^#!/.test(r.n.t)?"Bourne-Again shell script, ASCII text executable":/^<!DOCTYPE/i.test(r.n.t)?"HTML document, ASCII text":"ASCII text"); }).join("\n"); },
  "xdg-open":function(X){ return opn(X,"im Dateimanager","in der passenden Anwendung"); },
  open:function(X){ var i=X.a.indexOf("-a"); if(i>-1){ var app=X.a[i+1]||"", r=look(X.st,["Applications",app.replace(/\.app$/,"")+".app"]); if(!r){ X.err("Unable to find application named '"+app+"'"); return; } X.hint("Auf einem echten Mac öffnet sich jetzt die App "+r.p[1].replace(/\.app$/,"")+"."); return; } return opn(X,"im Finder","in der passenden App"); },
  pbcopy:function(X){ X.st.clip=X.inp==null?"":X.inp; if(X.inp==null) X.hint("pbcopy braucht eine Eingabe, zum Beispiel: cat Documents/notes.txt | pbcopy"); },
  pbpaste:function(X){ return X.st.clip.replace(/\n$/,""); },
  sw_vers:function(){ return "ProductName:\t\tmacOS\nProductVersion:\t\t26.2\nBuildVersion:\t\t25C56"; },
  say:function(X){ var t=X.a.join(" ")||X.inp||""; if(X.st.say&&t) X.st.say(t); else if(t) X.hint("Auf einem echten Mac liest der Computer den Text jetzt vor."); },
  brew:function(X){ var st=X.st, v=X.ar[0], p=X.ar[1];
    if(X.sudo){ X.err("Error: Running Homebrew as root is extremely dangerous and no longer supported."); return; }
    if(v==="list"||v==="ls") return Object.keys(st.pk).sort().join("\n"); if(v==="update") return "==> Updating Homebrew...\nAlready up-to-date."; if(v==="upgrade") return ""; if(v==="search") return p||"";
    if(v==="install"&&p){ if(st.pk[p]){ return "Warning: "+p+" is already installed and up-to-date."; } st.pk[p]=1; if(progOf(p)) X.hint("Fertig. Starte das Programm jetzt mit: "+progOf(p)); return "==> Fetching "+p+"\n==> Downloading "+p+"\n==> Pouring "+p+"\n🍺  /opt/homebrew/Cellar/"+p+": installed"; }
    if((v==="uninstall"||v==="remove")&&p){ if(!st.pk[p]){ X.err("Error: No such keg: /opt/homebrew/Cellar/"+p); return; } delete st.pk[p]; return "Uninstalling /opt/homebrew/Cellar/"+p+"..."; }
    X.err("Example usage:\n  brew search TEXT\n  brew install FORMULA\n  brew update\n  brew list\n  brew uninstall FORMULA"); },
  softwareupdate:function(X){ var a=X.a.join(" "); if(/(^| )(-l|--list)\b/.test(a)) return "Software Update Tool\n\nFinding available software\nNo new software available."; if(/(^| )(-i|--install)\b/.test(a)) return "Software Update Tool\n\nFinding available software\nNo updates are available."; X.err("usage: softwareupdate <cmd> [<args> ...]\n\n\t-l | --list\t\tList all appliable updates\n\t-i | --install\t\tInstall"); }
};
PX["apt-get"]=PX.apt; PX.less=PX.more=PX.cat;
function busy(X,n,p){ X.err(n+": cannot remove '"+p+"': Device or resource busy"); X.hint("Du stehst gerade in diesem Verzeichnis. Wechsle zuerst hinaus, zum Beispiel mit cd ~"); }
function opn(X,a,b){ var p=X.ar[0], r; if(!p){ X.err("Usage: "+X.n+" FILE"); return; } r=get(X.st,p); if(!r){ X.err(X.n==="open"?"The file "+show(X.st,segs(X.st,p))+" does not exist.":"xdg-open: file '"+p+"' does not exist"); return; } X.hint("Auf einem echten Rechner öffnet sich jetzt "+(r.n.d?"der Ordner "+a:"die Datei "+b)+"."); }
function copy(X,move){
  var st=X.st, n=move?"mv":"cp", a=X.ar, dst, d, rec=X.fl.r||X.fl.R||X.fl.a;
  if(a.length<2){ X.err(n+": missing "+(a.length?"destination file operand after '"+a[0]+"'":"file operand")); return; }
  dst=a[a.length-1]; d=get(st,dst); if(a.length>2&&(!d||!d.n.d)){ X.err(n+": target '"+dst+"' is not a directory"); return; }
  a.slice(0,-1).forEach(function(p){
    var r=get(st,p), to, w;
    if(!r){ X.err(n+": cannot stat '"+p+"': No such file or directory"); return; }
    if(r.n.d&&!move&&!rec){ X.err(st.c.id==="mac"?"cp: "+p+" is a directory (not copied).":"cp: -r not specified; omitting directory '"+p+"'"); return; }
    if(!r.p.length){ X.err(n+": cannot "+(move?"move":"copy")+" '/'"); return; }
    to=d&&d.n.d?d.p.concat(r.p[r.p.length-1]):segs(st,dst);
    if(to.join("/")===r.p.join("/")){ X.err(n+": '"+p+"' and '"+(d&&d.n.d?dst.replace(/\/$/,"")+"/"+r.p[r.p.length-1]:dst)+"' are the same file"); return; }
    if(r.n.d&&inside(r.p,to)){ X.err(n+": cannot "+(move?"move":"copy")+" '"+p+"' to a subdirectory of itself"); return; }
    if(move&&inside(r.p,st.cwd)){ busy(X,"mv",p); return; }
    if(/\/$/.test(dst)&&!(d&&d.n.d)){ X.err(n+": cannot "+(move?"move":"create regular file")+" '"+dst+"': Not a directory"); return; }
    var node=move?r.n:clone(r.n); if(!move) (function stamp(x){ x.m=Date.now(); if(x.d) Object.keys(x.d).forEach(function(k){ stamp(x.d[k]); }); })(node);
    if(move) del(st,r.p); w=put(st,to,node);
    if(w){ if(move) put(st,r.p,node); X.err(n+": cannot "+(move?"move '"+p+"' to":"create regular file")+" '"+dst+"': "+(w==="isdir"?"Is a directory":"No such file or directory")); }
  });
}
function script(X,r,p,direct){
  var c=X.st.c; if(r.n.d){ X.err(c.sh==="zsh"?"zsh: permission denied: "+p:"bash: "+p+": Is a directory"); return; }
  if(direct&&!r.n.x){ X.err(c.sh==="zsh"?"zsh: permission denied: "+p:"bash: "+p+": Permission denied"); X.hint("Die Datei ist noch nicht ausführbar. Das änderst du mit chmod +x "+p.replace(/^\.\//,"")); return; }
  return lines(r.n.t).map(function(l){ var m=/^\s*echo\s+"?([^"]*)"?\s*$/.exec(l); return m?m[1]:null; }).filter(function(l){ return l!==null; }).join("\n");
}
/* ---------- Programme zum Nachinstallieren (31.12.2026) ----------
   Laufen erst nach sudo apt install NAME (Linux) oder brew install NAME (macOS). PROG: p Paketnamen, b Name bei Homebrew, d Kurztext, u Aufruf.
   Programme mit eigenem Bildschirm (cmatrix, sl, htop, asciiquarium) geben X.app zurück; die Seite zeigt sie (SCREENS weiter unten).
   Neues Programm: Eintrag in PROG, Funktion in PG. Mit eigenem Bildschirm zusätzlich ein Eintrag in SCREENS. */
var PROG={
  cmatrix:{p:["cmatrix"],d:"show falling characters as in the film The Matrix",u:"cmatrix [-b] [-r] [-C COLOR]",o:[["-b","use bold characters"],["-r","rainbow mode"],["-C COLOR","use this color (default green)"]]},
  sl:{p:["sl"],d:"show a steam locomotive (a joke for people who mistype ls)",u:"sl",o:[]},
  htop:{p:["htop"],d:"interactive process viewer",u:"htop",o:[]},
  asciiquarium:{p:["asciiquarium"],d:"show an aquarium made of text characters",u:"asciiquarium",o:[]},
  cowsay:{p:["cowsay"],d:"show a cow that says your text",u:"cowsay TEXT",o:[]},
  cowthink:{p:["cowsay"],d:"show a cow that thinks your text",u:"cowthink TEXT",o:[]},
  figlet:{p:["figlet"],d:"print text in large letters",u:"figlet TEXT",o:[]},
  fortune:{p:["fortune-mod","fortune","fortunes"],b:"fortune",d:"print a random saying",u:"fortune",o:[]},
  lolcat:{p:["lolcat"],d:"print text in rainbow colors",u:"lolcat [FILE]...   or   COMMAND | lolcat",o:[]},
  neofetch:{p:["neofetch"],d:"show information about the system next to a logo",u:"neofetch",o:[]}
};
var PROGS=Object.keys(PROG);
function has(st,n){ return own(PROG,n)&&PROG[n].p.some(function(p){ return st.pk[p]; }); }
function progOf(pkg){ return PROGS.filter(function(n){ return PROG[n].p.indexOf(pkg)>-1; })[0]||""; }
function pkgName(st,n){ return st.id==="mac"&&PROG[n].b||PROG[n].p[0]; }
function hx(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
function wrap(text,w){ var o=[]; String(text).split("\n").forEach(function(par){ var l=""; par.split(/\s+/).filter(Boolean).forEach(function(x){ while(x.length>w){ if(l){ o.push(l); l=""; } o.push(x.slice(0,w)); x=x.slice(w); } if(l&&(l+" "+x).length>w){ o.push(l); l=x; } else l=l?l+" "+x:x; }); o.push(l); }); while(o.length>1&&!o[o.length-1]) o.pop(); return o; }
function words(X){ return X.a.length?X.a.join(" "):X.inp!=null?X.inp.replace(/\n+$/,""):null; }
var FIGK="0123456789 !\"#$%&'()*+,-./:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÄÖÜäöüß", FIG="   ___  \n  / _ \\ \n | | | |\n | |_| |\n  \\___/ \n        \u0001  _ \n / |\n | |\n | |\n |_|\n    \u0001  ____  \n |___ \\ \n   __) |\n  / __/ \n |_____|\n        \u0001  _____ \n |___ / \n   |_ \\ \n  ___) |\n |____/ \n        \u0001  _  _   \n | || |  \n | || |_ \n |__   _|\n    |_|  \n         \u0001  ____  \n | ___| \n |___ \\ \n  ___) |\n |____/ \n        \u0001   __   \n  / /_  \n | '_ \\ \n | (_) |\n  \\___/ \n        \u0001  _____ \n |___  |\n    / / \n   / /  \n  /_/   \n        \u0001   ___  \n  ( _ ) \n  / _ \\ \n | (_) |\n  \\___/ \n        \u0001   ___  \n  / _ \\ \n | (_) |\n  \\__, |\n    /_/ \n        \u0001 $\n $\n $\n $\n $\n $\u0001  _ \n | |\n | |\n |_|\n (_)\n    \u0001  _ _ \n ( | )\n  V V \n   $  \n   $  \n      \u0001    _  _   \n  _| || |_ \n |_  ..  _|\n |_      _|\n   |_||_|  \n           \u0001   _  \n  | | \n / __)\n \\__ \\\n (   /\n  |_| \u0001  _  __\n (_)/ /\n   / / \n  / /_ \n /_/(_)\n       \u0001   ___   \n  ( _ )  \n  / _ \\/\\\n | (_>  <\n  \\___/\\/\n         \u0001  _ \n ( )\n |/ \n  $ \n  $ \n    \u0001   __\n  / /\n | | \n | | \n | | \n  \\_\\\u0001 __  \n \\ \\ \n  | |\n  | |\n  | |\n /_/ \u0001       \n __/\\__\n \\    /\n /_  _\\\n   \\/  \n       \u0001        \n    _   \n  _| |_ \n |_   _|\n   |_|  \n        \u0001    \n    \n    \n  _ \n ( )\n |/ \u0001        \n        \n  _____ \n |_____|\n    $   \n        \u0001    \n    \n    \n  _ \n (_)\n    \u0001     __\n    / /\n   / / \n  / /  \n /_/   \n       \u0001    \n  _ \n (_)\n  _ \n (_)\n    \u0001    \n  _ \n (_)\n  _ \n ( )\n |/ \u0001   __\n  / /\n / / \n \\ \\ \n  \\_\\\n     \u0001        \n  _____ \n |_____|\n |_____|\n    $   \n        \u0001 __  \n \\ \\ \n  \\ \\\n  / /\n /_/ \n     \u0001  ___ \n |__ \\\n   / /\n  |_| \n  (_) \n      \u0001    ____  \n   / __ \\ \n  / / _` |\n | | (_| |\n  \\ \\__,_|\n   \\____/ \u0001     _    \n    / \\   \n   / _ \\  \n  / ___ \\ \n /_/   \\_\\\n          \u0001  ____  \n | __ ) \n |  _ \\ \n | |_) |\n |____/ \n        \u0001   ____ \n  / ___|\n | |    \n | |___ \n  \\____|\n        \u0001  ____  \n |  _ \\ \n | | | |\n | |_| |\n |____/ \n        \u0001  _____ \n | ____|\n |  _|  \n | |___ \n |_____|\n        \u0001  _____ \n |  ___|\n | |_   \n |  _|  \n |_|    \n        \u0001   ____ \n  / ___|\n | |  _ \n | |_| |\n  \\____|\n        \u0001  _   _ \n | | | |\n | |_| |\n |  _  |\n |_| |_|\n        \u0001  ___ \n |_ _|\n  | | \n  | | \n |___|\n      \u0001      _ \n     | |\n  _  | |\n | |_| |\n  \\___/ \n        \u0001  _  __\n | |/ /\n | ' / \n | . \\ \n |_|\\_\\\n       \u0001  _     \n | |    \n | |    \n | |___ \n |_____|\n        \u0001  __  __ \n |  \\/  |\n | |\\/| |\n | |  | |\n |_|  |_|\n         \u0001  _   _ \n | \\ | |\n |  \\| |\n | |\\  |\n |_| \\_|\n        \u0001   ___  \n  / _ \\ \n | | | |\n | |_| |\n  \\___/ \n        \u0001  ____  \n |  _ \\ \n | |_) |\n |  __/ \n |_|    \n        \u0001   ___  \n  / _ \\ \n | | | |\n | |_| |\n  \\__\\_\\\n        \u0001  ____  \n |  _ \\ \n | |_) |\n |  _ < \n |_| \\_\\\n        \u0001  ____  \n / ___| \n \\___ \\ \n  ___) |\n |____/ \n        \u0001  _____ \n |_   _|\n   | |  \n   | |  \n   |_|  \n        \u0001  _   _ \n | | | |\n | | | |\n | |_| |\n  \\___/ \n        \u0001 __     __\n \\ \\   / /\n  \\ \\ / / \n   \\ V /  \n    \\_/   \n          \u0001 __        __\n \\ \\      / /\n  \\ \\ /\\ / / \n   \\ V  V /  \n    \\_/\\_/   \n             \u0001 __  __\n \\ \\/ /\n  \\  / \n  /  \\ \n /_/\\_\\\n       \u0001 __   __\n \\ \\ / /\n  \\ V / \n   | |  \n   |_|  \n        \u0001  _____\n |__  /\n   / / \n  / /_ \n /____|\n       \u0001  __ \n | _|\n | | \n | | \n | | \n |__|\u0001 __    \n \\ \\   \n  \\ \\  \n   \\ \\ \n    \\_\\\n       \u0001  __ \n |_ |\n  | |\n  | |\n  | |\n |__|\u0001  /\\ \n |/\\|\n   $ \n   $ \n   $ \n     \u0001        \n        \n        \n        \n  _____ \n |_____|\u0001  _ \n ( )\n  \\|\n  $ \n  $ \n    \u0001        \n   __ _ \n  / _` |\n | (_| |\n  \\__,_|\n        \u0001  _     \n | |__  \n | '_ \\ \n | |_) |\n |_.__/ \n        \u0001       \n   ___ \n  / __|\n | (__ \n  \\___|\n       \u0001      _ \n   __| |\n  / _` |\n | (_| |\n  \\__,_|\n        \u0001       \n   ___ \n  / _ \\\n |  __/\n  \\___|\n       \u0001   __ \n  / _|\n | |_ \n |  _|\n |_|  \n      \u0001        \n   __ _ \n  / _` |\n | (_| |\n  \\__, |\n  |___/ \u0001  _     \n | |__  \n | '_ \\ \n | | | |\n |_| |_|\n        \u0001  _ \n (_)\n | |\n | |\n |_|\n    \u0001    _ \n   (_)\n   | |\n   | |\n  _/ |\n |__/ \u0001  _    \n | | __\n | |/ /\n |   < \n |_|\\_\\\n       \u0001  _ \n | |\n | |\n | |\n |_|\n    \u0001            \n  _ __ ___  \n | '_ ` _ \\ \n | | | | | |\n |_| |_| |_|\n            \u0001        \n  _ __  \n | '_ \\ \n | | | |\n |_| |_|\n        \u0001        \n   ___  \n  / _ \\ \n | (_) |\n  \\___/ \n        \u0001        \n  _ __  \n | '_ \\ \n | |_) |\n | .__/ \n |_|    \u0001        \n   __ _ \n  / _` |\n | (_| |\n  \\__, |\n     |_|\u0001       \n  _ __ \n | '__|\n | |   \n |_|   \n       \u0001      \n  ___ \n / __|\n \\__ \\\n |___/\n      \u0001  _   \n | |_ \n | __|\n | |_ \n  \\__|\n      \u0001        \n  _   _ \n | | | |\n | |_| |\n  \\__,_|\n        \u0001        \n __   __\n \\ \\ / /\n  \\ V / \n   \\_/  \n        \u0001           \n __      __\n \\ \\ /\\ / /\n  \\ V  V / \n   \\_/\\_/  \n           \u0001       \n __  __\n \\ \\/ /\n  >  < \n /_/\\_\\\n       \u0001        \n  _   _ \n | | | |\n | |_| |\n  \\__, |\n  |___/ \u0001      \n  ____\n |_  /\n  / / \n /___|\n      \u0001    __\n   / /\n  | | \n < <  \n  | | \n   \\_\\\u0001  _ \n | |\n | |\n | |\n | |\n |_|\u0001 __   \n \\ \\  \n  | | \n   > >\n  | | \n /_/  \u0001  /\\/|\n |/\\/ \n   $  \n   $  \n   $  \n      \u0001  _   _ \n (_)_(_)\n   /_\\  \n  / _ \\ \n /_/ \\_\\\n        \u0001  _   _ \n (_)_(_)\n  / _ \\ \n | |_| |\n  \\___/ \n        \u0001  _   _ \n (_) (_)\n | | | |\n | |_| |\n  \\___/ \n        \u0001  _   _ \n (_)_(_)\n  / _` |\n | (_| |\n  \\__,_|\n        \u0001  _   _ \n (_)_(_)\n  / _ \\ \n | (_) |\n  \\___/ \n        \u0001  _   _ \n (_) (_)\n | | | |\n | |_| |\n  \\__,_|\n        \u0001   ___ \n  / _ \\\n | |/ /\n | |\\ \\\n | ||_/\n |_|   ".split("\u0001").map(function(g){ return g.split("\n"); });
function figLine(s){
  var rows=["","","","","",""];
  s.split("").forEach(function(ch){ var g=FIG[FIGK.indexOf(ch)]||FIG[FIGK.indexOf("?")], k=99, i;
    if(rows[0].length) for(i=0;i<6;i++) k=Math.min(k,/ *$/.exec(rows[i])[0].length+/^ */.exec(g[i])[0].length); else k=0;
    for(i=0;i<6;i++){ var cut=Math.min(k,/ *$/.exec(rows[i])[0].length); rows[i]=rows[i].slice(0,rows[i].length-cut)+g[i].slice(k-cut); } });
  return rows.map(function(r){ return r.replace(/\$/g," ").replace(/\s+$/,""); });
}
function figlet(text,w){
  var out=[];
  String(text).split("\n").forEach(function(par){ var l="";
    function flush(){ if(l) out=out.concat(figLine(l)); l=""; }
    par.split(/\s+/).filter(Boolean).forEach(function(x){ var t=l?l+" "+x:x; if(l&&Math.max.apply(null,figLine(t).map(function(r){ return r.length; }))>w){ flush(); l=x; } else l=t; });
    flush(); });
  while(out.length>1&&!out[out.length-1]) out.pop();
  return out.join("\n");
}
var FORTUNES=["There are only two hard things in IT: naming things, cache invalidation and off-by-one errors.","It works on my machine. Then we ship your machine.","A backup is only a backup after you have tested the restore.","Have you tried turning it off and on again?","There is no cloud. It is just someone else's computer.","Read the error message. Then read it again, slowly.","Weeks of coding can save you hours of planning.","The best documentation is the one that exists.","A user will always find the one button you did not test.","Never deploy on a Friday afternoon.","If it is not in the ticket, it did not happen.","sudo is not a magic word. It only feels like one.","Good passwords are like good coffee: long and strong.","The network is always guilty until proven innocent.","Today is a good day to update your system.","First make it work. Then make it right. Then make it fast.","Every expert was once a beginner who did not give up.","Ask early. A question costs one minute, a wrong guess costs a day."];
var COW=["^__^","(oo)\\_______","(__)\\       )\\/\\","    ||----w |","    ||     ||"];
var LOGO={linux:["            _  ","        ---(_) ","    _/  ---  \\ ","   (_) |   |   ","     \\  --- _/ ","        ---(_) ","               "],mac:["         .:'    ","      __ :'__   ","   .'`__`-'__``.","  :__________.-'","  :_________:   ","   :_________`-;","    `.__.-.__.' "]};
var PG={
  cmatrix:function(X){ var c=(X.ar[0]||"green").toLowerCase(), ok="green red blue white yellow cyan magenta".split(" ");
    if(X.fl.h) return " Usage: cmatrix -[bhr] [-C color]\n -b: Bold characters on\n -h: Print usage and exit\n -r: rainbow mode\n -C [color]: Use this color for matrix (default green)";
    if(X.fl.C&&ok.indexOf(c)<0){ X.err(" Invalid color selection\n Valid colors are green, red, blue, white, yellow, cyan and magenta."); return; }
    X.app={n:"cmatrix",color:X.fl.C?c:"green",rainbow:!!X.fl.r,bold:!!(X.fl.b||X.fl.B)}; return ""; },
  sl:function(X){ X.app={n:"sl"}; return ""; },
  htop:function(X){ X.app={n:"htop"}; return ""; },
  asciiquarium:function(X){ X.app={n:"asciiquarium"}; return ""; },
  cowsay:function(X){ var t=words(X), think=X.n==="cowthink", l, w, o, e;
    if(!t||!t.trim()){ X.hint("Schreib einen Text dahinter, zum Beispiel: "+X.n+" Hello"); return ""; }
    l=wrap(t,40); w=Math.max.apply(null,l.map(function(x){ return x.length; }));
    o=[" "+new Array(w+3).join("_")]; l.forEach(function(x,i){ e=think?"()":l.length===1?"<>":i===0?"/\\":i===l.length-1?"\\/":"||"; o.push(e.charAt(0)+" "+padr(x,w)+" "+e.charAt(1)); }); o.push(" "+new Array(w+3).join("-"));
    COW.forEach(function(c,i){ o.push((i===0?"        "+(think?"o":"\\")+"   ":i===1?"         "+(think?"o":"\\")+"  ":"            ")+c); });
    X.art=true; return o.join("\n"); },
  figlet:function(X){ var t=words(X); if(!t||!t.trim()){ X.hint("Schreib einen Text dahinter, zum Beispiel: figlet Hello"); return ""; } X.art=true; return figlet(t,80); },
  fortune:function(X){ var st=X.st; st.fz=st.fz==null?Math.floor(Math.random()*FORTUNES.length):(st.fz+1+Math.floor(Math.random()*(FORTUNES.length-1)))%FORTUNES.length; return FORTUNES[st.fz]; },
  lolcat:function(X){ var st=X.st, parts=[], t;
    X.ar.forEach(function(p){ var r=get(st,p); if(!r) X.err("lolcat: No such file or directory - "+p); else if(r.n.d) X.err("lolcat: Is a directory - "+p); else parts.push(r.n.t.replace(/\n$/,"")); });
    if(!X.ar.length){ if(X.inp==null){ X.hint("lolcat färbt Text bunt. Gib eine Datei an oder leite eine Ausgabe weiter, zum Beispiel: figlet Hello | lolcat"); return ""; } parts.push(X.inp.replace(/\n$/,"")); }
    t=parts.join("\n"); if(!t) return "";
    X.art=true; X.html=t.split("\n").map(function(l,y){ return l.split("").map(function(ch,x){ return ch===" "?" ":'<span style="color:hsl('+((x*7+y*18+st.hist.length*40)%360)+',95%,68%)">'+hx(ch)+'</span>'; }).join(""); }).join("\n"); return t; },
  neofetch:function(X){ var st=X.st, c=st.c, l=st.id==="linux", pk=Object.keys(st.pk).length, col=l?"#FF8A5C":"#7CE3A6", pal=["#3B3B3B","#FF6B6B","#7CE35A","#FFD27A","#6FA8FF","#D58CFF","#5CE1E6","#EEEEEC"],
    info=[[c.user+"@"+c.host],[new Array((c.user+"@"+c.host).length+1).join("-")],["OS",l?"Ubuntu 24.04 LTS x86_64":"macOS 26.2 25C56 arm64"],["Host",l?"IT-Lab Practice PC":"MacBook Pro (practice computer)"],["Kernel",l?"6.8.0-51-generic":"25.2.0"],["Uptime","2 days, 2 hours, 15 mins"],["Packages",l?(1842+pk)+" (dpkg)":(pk+12)+" (brew)"],["Shell",l?"bash 5.2.21":"zsh 5.9"],["Terminal",l?"gnome-terminal":"Apple_Terminal"],["CPU",l?"Intel i5-10400 (12) @ 4.300GHz":"Apple M3"],["Memory",l?"2162MiB / 7887MiB":"9412MiB / 16384MiB"]],
    logo=LOGO[st.id]||LOGO.linux, n=Math.max(logo.length,info.length+2), plain=[], html=[], i, a, b, e;
    for(i=0;i<n;i++){ a=logo[i]||padr("",logo[0].length); e=info[i];
      b=!e?"":e.length===1?e[0]:e[0]+": "+e[1];
      plain.push((a+"  "+b).replace(/\s+$/,""));
      html.push('<span style="color:'+col+'">'+hx(a)+'</span>  '+(!e?(i===info.length+1?pal.map(function(p){ return '<span style="background:'+p+'">   </span>'; }).join(""):""):e.length===1?(i===0?'<b style="color:'+col+'">'+hx(c.user)+'</b>@<b style="color:'+col+'">'+hx(c.host)+'</b>':hx(e[0])):'<b style="color:'+col+'">'+hx(e[0])+'</b>: '+hx(e[1]))); }
    X.art=true; X.html=html.join("\n"); return plain.join("\n").replace(/\s+$/,""); }
};
PG.cowthink=PG.cowsay;
function pexec(st,W,inp){
  var c=st.c, X={st:st,e:[],h:[],code:0,inp:inp,sudo:false,fl:{},lg:{},ar:[],clear:false}, a=[], n, i, o, bad=false;
  X.err=function(m){ X.e.push(m); X.code=X.code||1; }; X.hint=function(m){ X.h.push(m); };
  W.forEach(function(w,i){ var g=!w.q&&i>0&&/[*?]/.test(w.w)?glob(st,w.w):null; if(g&&!g.length&&c.sh==="zsh"&&W[0].w!=="find"){ X.err("zsh: no matches found: "+w.w); bad=true; } if(g&&g.length&&W[0].w!=="find") a=a.concat(g); else a.push(w.w); });
  function done(){ st.ran.push({n:n||"",fl:X.fl,sudo:X.sudo,code:X.code}); return {o:o==null?"":o,e:X.e,h:X.h,code:X.code,clear:X.clear,app:X.app,html:X.html,art:X.art}; }
  if(bad) return done();
  n=a.shift();
  while(n==="sudo"){ X.sudo=true; n=a.shift(); if(n==null){ X.err("usage: sudo COMMAND"); return done(); } if(!st.told.sudo){ st.told.sudo=1; X.hint("In einem echten Terminal fragt sudo jetzt nach deinem Passwort. Im Übungsfenster nicht."); } }
  if(n==="ll"&&c.id==="linux"){ n="ls"; a.unshift("-l"); }
  X.n=n; X.a=a;
  a.forEach(function(s){ if(/^--[a-z]/.test(s)) X.lg[s.slice(2)]=1; else if(/^-[A-Za-z]/.test(s)) s.slice(1).split("").forEach(function(f){ X.fl[f]=1; }); else X.ar.push(s); });
  if(n==="exit"||n==="logout"){ X.hint("Im Übungsfenster bleibt das Terminal offen. Auf einem echten System schließt exit die Sitzung."); return done(); }
  if(n==="bash"||n==="sh"||n==="zsh"){ if(a[0]){ var s=get(st,a[0]); if(!s) X.err(n+": "+a[0]+": No such file or directory"); else o=script(X,s,a[0],false); } return done(); }
  if(n.indexOf("/")>-1){ var r=get(st,n); if(!r) X.err(c.sh==="zsh"?"zsh: no such file or directory: "+n:"bash: "+n+": No such file or directory"); else o=script(X,r,n,true); return done(); }
  if(/^(nano|vi|vim|emacs)$/.test(n)){ X.hint("Text-Editoren gibt es im Übungsfenster nicht. Schreib Text so in eine Datei: echo \"mein Text\" > datei.txt"); return done(); }
  if(own(PX,n)&&(n==="help"||n==="printf"||n==="id"||n==="env"||n==="uniq"||n==="file"||n==="lsb_release"||n==="apt-get"||n==="less"||n==="more"||known(st,n))){
    if(X.lg.help&&MAN[n]){ o="Usage: "+MAN[n][1]+"\n"+MAN[n][0].charAt(0).toUpperCase()+MAN[n][0].slice(1)+"."+(MAN[n][2].length?"\n\n"+MAN[n][2].map(function(x){ return "  "+padr(x[0],18)+x[1]; }).join("\n"):""); return done(); }
    o=PX[n](X); if(o!==null) return done();
  }
  if(own(PROG,n)){
    if(!has(st,n)){ X.code=127; if(c.id==="linux"){ X.err("Command '"+n+"' not found, but can be installed with:\nsudo apt install "+pkgName(st,n)); X.hint("Das Programm "+n+" ist noch nicht installiert. Der Befehl darüber installiert es."); } else { X.err("zsh: command not found: "+n); X.hint("Das Programm "+n+" ist noch nicht installiert. Installier es mit: brew install "+pkgName(st,n)); } return done(); }
    if(X.lg.help){ o="Usage: "+PROG[n].u+"\n"+PROG[n].d.charAt(0).toUpperCase()+PROG[n].d.slice(1)+"."; return done(); }
    o=PG[n](X); return done();
  }
  if(st.pk[n]){ X.hint("Das Programm "+n+" ist installiert, aber das Übungsfenster kann es nicht nachbauen. Diese Programme laufen hier nach der Installation: "+PROGS.filter(function(x){ return x!=="cowthink"; }).join(", ")+"."); return done(); }
  X.err(c.sh==="zsh"?"zsh: command not found: "+n:n+": command not found"); X.code=127;
  if(own(WIN,n.toLowerCase())) X.hint("„"+n+"“ ist ein Windows-Befehl. Unter "+c.name+" heißt er: "+(n.toLowerCase()==="ipconfig"&&c.id==="mac"?"ifconfig":WIN[n.toLowerCase()]));
  else if(/^[a-z]+-[a-z]+$/i.test(n)&&own(PSN,n.toLowerCase())) X.hint("„"+n+"“ ist ein PowerShell-Cmdlet. Wechsle oben zu PowerShell oder schau in die Vergleichstabelle unter dem Fenster.");
  else if(own(MAN,n)) X.hint("Den Befehl "+n+" gibt es nur unter "+(c.id==="linux"?"macOS":"Linux")+"."+(n==="ip"?" Auf dem Mac: ifconfig":n==="apt"?" Auf dem Mac nutzen viele Homebrew: brew install PAKET":n==="open"?" Unter Linux: xdg-open":n==="free"?" Auf dem Mac zeigt top den Arbeitsspeicher.":""));
  else if(REAL.indexOf(n)>-1) X.hint("„"+n+"“ ist ein echter Befehl, aber dieses Übungsfenster kennt ihn nicht. Mit help siehst du, was hier geht.");
  else X.hint("Tippfehler? Mit help siehst du alle Befehle, die hier gehen.");
  return done();
}

/* ---------- PowerShell ---------- */
var PSD="Get-Location Set-Location Get-ChildItem Get-Content New-Item Remove-Item Copy-Item Move-Item Rename-Item Get-Item Invoke-Item Set-Content Add-Content Out-File Write-Output Write-Host Select-String Measure-Object Sort-Object Select-Object Get-Process Stop-Process Start-Process Get-Service Start-Service Stop-Service Restart-Service Get-Help Get-Command Get-Alias Get-History Get-Date Test-Path Test-Connection Resolve-DnsName Get-NetIPConfiguration Get-NetIPAddress Get-NetAdapter Get-ComputerInfo Get-PSDrive Get-ExecutionPolicy Clear-Host Restart-Computer Stop-Computer".split(" "), PSN={};
PSD.forEach(function(n){ PSN[n.toLowerCase()]=n; });
var PSA={gl:"get-location",pwd:"get-location",sl:"set-location",cd:"set-location",chdir:"set-location",gci:"get-childitem",ls:"get-childitem",dir:"get-childitem",gc:"get-content",cat:"get-content",type:"get-content",ni:"new-item",ri:"remove-item",rm:"remove-item",del:"remove-item",erase:"remove-item",rd:"remove-item",rmdir:"remove-item",cpi:"copy-item",cp:"copy-item",copy:"copy-item",mi:"move-item",mv:"move-item",move:"move-item",rni:"rename-item",ren:"rename-item",gi:"get-item",ii:"invoke-item",sc:"set-content",ac:"add-content",echo:"write-output",write:"write-output",sls:"select-string",measure:"measure-object",sort:"sort-object",select:"select-object",gps:"get-process",ps:"get-process",spps:"stop-process",kill:"stop-process",saps:"start-process",start:"start-process",gsv:"get-service",sasv:"start-service",spsv:"stop-service",help:"get-help",man:"get-help",gcm:"get-command",gal:"get-alias",h:"get-history",history:"get-history",ghy:"get-history",cls:"clear-host",clear:"clear-host",gip:"get-netipconfiguration"};
var PSC={
  "get-location":{}, "set-location":{p:"path"}, "get-childitem":{p:"path filter",s:"recurse force name file directory"}, "get-content":{p:"path",v:"totalcount head first tail"},
  "new-item":{p:"path",v:"name itemtype type value",s:"force"}, "remove-item":{p:"path",s:"recurse force"}, "copy-item":{p:"path destination",s:"recurse force"}, "move-item":{p:"path destination",s:"force"}, "rename-item":{p:"path newname",s:"force"},
  "get-item":{p:"path"}, "invoke-item":{p:"path"}, "set-content":{p:"path value"}, "add-content":{p:"path value"}, "out-file":{p:"filepath",s:"append"}, "write-output":{rest:1}, "write-host":{rest:1},
  "select-string":{p:"pattern path",s:"casesensitive simplematch"}, "measure-object":{s:"line word character"}, "sort-object":{s:"descending unique"}, "select-object":{v:"first last"},
  "get-process":{p:"name",v:"id"}, "stop-process":{p:"id",v:"name",s:"force"}, "start-process":{p:"filepath",v:"verb argumentlist"}, "get-service":{p:"name"}, "start-service":{p:"name"}, "stop-service":{p:"name",s:"force"}, "restart-service":{p:"name",s:"force"},
  "get-help":{p:"name",s:"examples full detailed online"}, "get-command":{p:"name"}, "get-alias":{p:"name"}, "get-history":{}, "get-date":{}, "test-path":{p:"path"}, "test-connection":{p:"computername",v:"count"}, "resolve-dnsname":{p:"name"},
  "get-netipconfiguration":{}, "get-netipaddress":{}, "get-netadapter":{}, "get-computerinfo":{}, "get-psdrive":{p:"name"}, "get-executionpolicy":{}, "clear-host":{}, "restart-computer":{s:"force"}, "stop-computer":{s:"force"}
};
var HELP={
  "get-location":["Gets information about the current working location.","Get-Location"], "set-location":["Sets the current working location to a specified location.","Set-Location [-Path] <string>"],
  "get-childitem":["Gets the files and folders in a file system drive.","Get-ChildItem [[-Path] <string>] [[-Filter] <string>] [-Recurse] [-Force] [-Name] [-File] [-Directory]"], "get-content":["Gets the contents of a file.","Get-Content [-Path] <string> [-TotalCount <int>] [-Tail <int>]"],
  "new-item":["Creates a new file or folder.","New-Item [-Path] <string> [-ItemType <string>] [-Name <string>] [-Value <string>]"], "remove-item":["Deletes files and folders.","Remove-Item [-Path] <string> [-Recurse] [-Force]"],
  "copy-item":["Copies a file or folder from one location to another.","Copy-Item [-Path] <string> [-Destination] <string> [-Recurse]"], "move-item":["Moves a file or folder from one location to another.","Move-Item [-Path] <string> [-Destination] <string>"],
  "rename-item":["Renames a file or folder.","Rename-Item [-Path] <string> [-NewName] <string>"], "get-item":["Gets the file or folder at the specified location.","Get-Item [-Path] <string>"], "invoke-item":["Opens a file or folder with its standard program.","Invoke-Item [-Path] <string>"],
  "set-content":["Writes new content into a file or replaces the existing content.","Set-Content [-Path] <string> [-Value] <string>"], "add-content":["Adds content to the end of a file.","Add-Content [-Path] <string> [-Value] <string>"], "out-file":["Sends output to a file.","Out-File [-FilePath] <string> [-Append]"],
  "write-output":["Sends text or objects to the next command or to the screen.","Write-Output <text>"], "write-host":["Writes text to the screen.","Write-Host <text>"],
  "select-string":["Finds text in strings and files.","Select-String [-Pattern] <string> [-Path] <string> [-CaseSensitive]"], "measure-object":["Counts lines, words and characters.","Measure-Object [-Line] [-Word] [-Character]"], "sort-object":["Sorts objects.","Sort-Object [-Descending]"], "select-object":["Selects the first or last objects.","Select-Object [-First <int>] [-Last <int>]"],
  "get-process":["Gets the processes that are running on the computer.","Get-Process [[-Name] <string>] [-Id <int>]"], "stop-process":["Stops one or more running processes.","Stop-Process [-Id] <int> | Stop-Process -Name <string>"], "start-process":["Starts a program.","Start-Process [-FilePath] <string> [-Verb <string>]"],
  "get-service":["Gets the services on the computer.","Get-Service [[-Name] <string>]"], "start-service":["Starts a stopped service.","Start-Service [-Name] <string>"], "stop-service":["Stops a running service.","Stop-Service [-Name] <string>"], "restart-service":["Stops and then starts a service.","Restart-Service [-Name] <string>"],
  "get-help":["Displays information about PowerShell commands.","Get-Help [[-Name] <string>]"], "get-command":["Gets all commands, or the commands that match a name.","Get-Command [[-Name] <string>]"], "get-alias":["Gets the aliases for the current session.","Get-Alias [[-Name] <string>]"], "get-history":["Gets a list of the commands entered during the current session.","Get-History"],
  "get-date":["Gets the current date and time.","Get-Date"], "test-path":["Determines whether a file or folder exists.","Test-Path [-Path] <string>"], "test-connection":["Sends test packets (pings) to one or more computers.","Test-Connection [-ComputerName] <string> [-Count <int>]"], "resolve-dnsname":["Asks the DNS server for the address of a name.","Resolve-DnsName [-Name] <string>"],
  "get-netipconfiguration":["Gets the IP network configuration.","Get-NetIPConfiguration"], "get-netipaddress":["Gets the IP addresses of the computer.","Get-NetIPAddress"], "get-netadapter":["Gets the network adapters.","Get-NetAdapter"], "get-computerinfo":["Gets system and operating system properties.","Get-ComputerInfo"], "get-psdrive":["Gets the drives in the current session.","Get-PSDrive [[-Name] <string>]"],
  "get-executionpolicy":["Gets the rule that says which scripts may run.","Get-ExecutionPolicy"], "clear-host":["Clears the display in the host program.","Clear-Host"], "restart-computer":["Restarts the operating system.","Restart-Computer"], "stop-computer":["Shuts down the computer.","Stop-Computer"]
};
var UNIX={touch:"New-Item datei.txt",grep:"Select-String -Path DATEI -Pattern WORT",sudo:"Starte PowerShell stattdessen mit „Als Administrator ausführen“.",chmod:"Unter Windows regelst du Rechte anders, zum Beispiel mit icacls.",ifconfig:"Get-NetIPConfiguration oder ipconfig",find:"Get-ChildItem -Recurse -Filter *.txt",wc:"Measure-Object -Line",head:"Get-Content DATEI -TotalCount 5",tail:"Get-Content DATEI -Tail 5",df:"Get-PSDrive C",apt:"winget install PAKET",brew:"winget install PAKET",ip:"Get-NetIPConfiguration",open:"Invoke-Item .",less:"Get-Content DATEI",more:"Get-Content DATEI",uname:"Get-ComputerInfo",top:"Get-Process"};
function fmtPs(m){ var d=new Date(m), h=d.getHours(); return pad((d.getMonth()+1)+"/"+two(d.getDate())+"/"+d.getFullYear(),10)+"  "+pad((h%12||12)+":"+two(d.getMinutes())+" "+(h<12?"AM":"PM"),8); }
function psrow(n,k){ return (n.d?(n.hid?"d--h--":"d-----"):"-a----")+"        "+fmtPs(n.m)+" "+pad(n.d?"":n.t.length,14)+" "+k; }
function pslist(st,sg,rows){ return "\n\n    Directory: "+show(st,sg)+"\n\n\nMode                 LastWriteTime         Length Name\n----                 -------------         ------ ----\n"+rows.join("\n")+"\n"; }
function table(head,rows,right){ var w=head.map(function(h,i){ return rows.reduce(function(m,r){ return Math.max(m,String(r[i]).length); },h.length); }); function line(r){ return r.map(function(c,i){ return i===r.length-1&&!(right&&right[i])?c:(right&&right[i]?pad:padr)(c,w[i]); }).join(" "); } return "\n"+line(head)+"\n"+line(head.map(function(h,i){ return new Array((i===head.length-1&&!(right&&right[i])?h.length:w[i])+1).join("-"); }))+"\n"+rows.map(line).join("\n")+"\n"; }
function nopath(X,p){ X.err(X.d+" : Cannot find path '"+show(X.st,segs(X.st,p))+"' because it does not exist."); }
function paths(X,p){ var g=/[*?]/.test(p)?glob(X.st,p):null; return g||[p]; }
var PS={
  "get-location":function(X){ return "\nPath\n----\n"+show(X.st,X.st.cwd)+"\n"; },
  "set-location":function(X,P){ var st=X.st, p=P.path==null?"~":P.path, r=get(st,p); if(/^[abd-z]:/i.test(p)){ X.err("Set-Location : Cannot find drive. A drive with the name '"+p.charAt(0).toUpperCase()+"' does not exist."); return; } if(!r){ nopath(X,p); return; } if(!r.n.d){ X.err("Set-Location : Cannot find path '"+show(st,r.p)+"' because it does not exist."); return; } st.prev=st.cwd; st.cwd=r.p; },
  "get-childitem":function(X,P){
    var st=X.st, p=P.path==null?".":P.path, flt=P.filter, out=[], items=[], r, g=/[*?]/.test(p)?glob(st,p):null, re=flt?wild(flt,true):null;
    function keep(n,k){ return (!re||re.test(k))&&!(P.file&&n.d)&&!(P.directory&&!n.d)&&(P.force||!n.hid); }
    function one(sg,n,pick){ var k=names(n).filter(function(x){ return keep(n.d[x],x)&&(!pick||pick.indexOf(x)>-1); }); if(k.length){ out.push(pslist(st,sg,k.map(function(x){ return psrow(n.d[x],x); }))); k.forEach(function(x){ items.push(x); }); } if(P.recurse) names(n).forEach(function(x){ if(n.d[x].d) one(sg.concat(x),n.d[x]); }); }
    if(g){ if(!g.length) return; r=get(st,p.replace(/[^\\\/]*$/,"")||"."); one(r.p,r.n,g.map(function(x){ return x.split(/[\\\/]/).pop(); })); }
    else { r=get(st,p); if(!r){ nopath(X,p); return; } if(r.n.d) one(r.p,r.n); else { out.push(pslist(st,r.p.slice(0,-1),[psrow(r.n,r.p[r.p.length-1])])); items.push(r.p[r.p.length-1]); } }
    X.items=items; return P.name?items.join("\n"):out.join("").replace(/\n$/,"\n");
  },
  "get-content":function(X,P){ var st=X.st, p=P.path, r, l, k=P.totalcount||P.head||P.first; if(p==null){ if(X.inp!=null) return X.inp; X.err("Get-Content : Cannot bind argument to parameter 'Path' because it is null."); X.hint("Nenne eine Datei, zum Beispiel: Get-Content Documents\\notes.txt"); return; }
    var o=[]; paths(X,p).forEach(function(q){ r=get(st,q); if(!r){ nopath(X,q); return; } if(r.n.d){ X.err("Get-Content : Access to the path '"+show(st,r.p)+"' is denied."); return; } l=lines(r.n.t); if(k!=null) l=l.slice(0,+k); if(P.tail!=null) l=+P.tail?l.slice(-P.tail):[]; o=o.concat(l); }); X.items=o; return o.join("\n"); },
  "new-item":function(X,P){
    var st=X.st, p=P.path, ty=(P.itemtype||P.type||"file").toLowerCase(), sg, r, w;
    if(p==null&&P.name==null){ X.err("New-Item : Cannot bind argument to parameter 'Path' because it is null."); X.hint("Nenne einen Namen, zum Beispiel: New-Item plan.txt"); return; }
    sg=segs(st,p==null?".":p); if(P.name!=null) sg=segs({c:st.c,cwd:sg},P.name);
    if(!/^(file|directory)$/.test(ty)){ X.err("New-Item : The type is not a known type for the file system. Only \"file\" and \"directory\" can be specified."); return; }
    r=look(st,sg);
    if(ty==="directory"){ if(r){ if(r.n.d&&P.force) return pslist(st,r.p.slice(0,-1),[psrow(r.n,r.p[r.p.length-1])]); X.err("New-Item : An item with the specified name "+show(st,r.p)+" already exists."); return; } if(!mkdirp(st,sg)){ X.err("New-Item : Could not find a part of the path '"+show(st,sg)+"'."); return; } }
    else { if(r&&!P.force){ X.err("New-Item : The file '"+show(st,r.p)+"' already exists."); return; } if(r&&r.n.d){ X.err("New-Item : Access to the path '"+show(st,r.p)+"' is denied."); return; } w=put(st,sg,{t:P.value!=null?String(P.value):X.inp!=null?X.inp:"",m:Date.now()}); if(w){ X.err("New-Item : Could not find a part of the path '"+show(st,sg)+"'."); return; } }
    r=look(st,sg); return pslist(st,r.p.slice(0,-1),[psrow(r.n,r.p[r.p.length-1])]);
  },
  "remove-item":function(X,P){ var st=X.st, l=[P.path].concat(P._).filter(function(x){ return x!=null; }); if(!l.length){ X.err("Remove-Item : Cannot bind argument to parameter 'Path' because it is null."); return; }
    l.forEach(function(p){ paths(X,p).forEach(function(q){ var r=get(st,q); if(!r){ nopath(X,q); return; } if(!r.p.length){ X.err("Remove-Item : Cannot remove the item at 'C:\\' because it is in use."); return; }
      if(r.n.d&&Object.keys(r.n.d).length&&!P.recurse){ X.err("Remove-Item : The item at "+show(st,r.p)+" has children and the Recurse parameter was not specified."); X.hint("Echtes PowerShell fragt hier nach, ob wirklich alles gelöscht werden soll. Mit -Recurse sagst du das gleich dazu."); return; }
      if(inside(r.p,st.cwd)){ X.err("Remove-Item : Cannot remove the item at '"+show(st,r.p)+"' because it is in use."); X.hint("Du stehst gerade in diesem Verzeichnis. Wechsle zuerst hinaus, zum Beispiel mit Set-Location ~"); return; } del(st,r.p); }); }); },
  "copy-item":function(X,P){ return pscopy(X,P,false); },
  "move-item":function(X,P){ return pscopy(X,P,true); },
  "rename-item":function(X,P){ var st=X.st, r, to; if(P.path==null||P.newname==null){ X.err("Rename-Item : Cannot bind argument to parameter '"+(P.path==null?"Path":"NewName")+"' because it is null."); return; } r=get(st,P.path); if(!r){ X.err("Rename-Item : Cannot rename because item at '"+P.path+"' does not exist."); return; }
    if(/[\\\/]/.test(P.newname)){ X.err("Rename-Item : Cannot rename the specified target, because it represents a path or device name."); X.hint("Nach dem Weg zur Datei folgt nur der neue Name, ohne Ordner."); return; } to=r.p.slice(0,-1).concat(P.newname);
    if(look(st,to)&&to.join("/").toLowerCase()!==r.p.join("/").toLowerCase()){ X.err("Rename-Item : Cannot create a file when that file already exists."); return; } if(inside(r.p,st.cwd)){ X.err("Rename-Item : The process cannot access the file because it is being used by another process."); return; } del(st,r.p); put(st,to,r.n); },
  "get-item":function(X,P){ var st=X.st, r; if(P.path==null){ X.err("Get-Item : Cannot bind argument to parameter 'Path' because it is null."); return; } r=get(st,P.path); if(!r){ nopath(X,P.path); return; } if(!r.p.length) return pslist(st,[],[]); return pslist(st,r.p.slice(0,-1),[psrow(r.n,r.p[r.p.length-1])]); },
  "invoke-item":function(X,P){ var r=get(X.st,P.path==null?".":P.path); if(!r){ nopath(X,P.path); return; } X.hint("Auf einem echten Rechner öffnet sich jetzt "+(r.n.d?"der Ordner im Explorer":"die Datei im passenden Programm")+"."); },
  "set-content":function(X,P){ return pswrite(X,P.path,P.value,false); },
  "add-content":function(X,P){ return pswrite(X,P.path,P.value,true); },
  "out-file":function(X,P){ return pswrite(X,P.filepath,null,!!P.append); },
  "write-output":function(X,P){ X.items=P._.slice(); return P._.join("\n"); },
  "write-host":function(X,P){ return P._.join(" "); },
  "select-string":function(X,P){ var st=X.st, pat=P.pattern, re, out=[], src=[];
    if(pat==null){ X.err("Select-String : Cannot bind argument to parameter 'Pattern' because it is null."); return; }
    try{ re=new RegExp(P.simplematch?pat.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"):pat,P.casesensitive?"":"i"); }catch(e){ re=new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i"); }
    if(P.path==null){ if(X.inp==null){ X.err("Select-String : Cannot bind argument to parameter 'Path' because it is null."); X.hint("Nenne die Datei mit -Path, zum Beispiel: Select-String -Path Logs\\server.log -Pattern ERROR"); return; } out=(X.items||lines(X.inp)).filter(function(l){ return re.test(l); }); X.items=out; return out.length?"\n"+out.join("\n")+"\n":""; }
    paths(X,P.path).forEach(function(q){ var r=get(st,q); if(!r){ nopath(X,q); return; } if(!r.n.d) src.push([q,r.n.t]); });
    src.forEach(function(s){ lines(s[1]).forEach(function(l,i){ if(re.test(l)) out.push(s[0].replace(/\//g,"\\")+":"+(i+1)+":"+l); }); }); X.items=out; return out.length?"\n"+out.join("\n")+"\n":""; },
  "measure-object":function(X,P){ var l=X.items||(X.inp==null?[]:lines(X.inp)), t=l.join("\n"); if(P.line||P.word||P.character) return "\nLines Words Characters Property\n----- ----- ---------- --------\n"+pad(P.line?l.length:"",5)+" "+pad(P.word?(t.match(/\S+/g)||[]).length:"",5)+" "+pad(P.character?t.replace(/\n/g,"").length:"",10)+"\n"; return "\n\nCount    : "+l.length+"\nAverage  :\nSum      :\nMaximum  :\nMinimum  :\nProperty :\n"; },
  "sort-object":function(X,P){ var l=(X.items||(X.inp==null?[]:lines(X.inp))).slice().sort(function(a,b){ return a.toLowerCase()<b.toLowerCase()?-1:1; }); if(P.descending) l.reverse(); X.items=l; return l.join("\n"); },
  "select-object":function(X,P){ var l=X.items||(X.inp==null?[]:lines(X.inp)); if(P.first!=null) l=l.slice(0,+P.first); if(P.last!=null) l=+P.last?l.slice(-P.last):[]; X.items=l; return l.join("\n"); },
  "get-process":function(X,P){ var st=X.st, l=st.procs.slice().sort(function(a,b){ return a[0].toLowerCase()<b[0].toLowerCase()?-1:1; }), re; if(P.name!=null){ re=wild(P.name,true); l=l.filter(function(p){ return re.test(p[0]); }); if(!l.length&&!/[*?]/.test(P.name)){ X.err("Get-Process : Cannot find a process with the name \""+P.name+"\". Verify the process name and call the cmdlet again."); return; } } if(P.id!=null){ l=l.filter(function(p){ return p[1]===+P.id; }); if(!l.length){ X.err("Get-Process : Cannot find a process with the process identifier "+P.id+"."); return; } }
    X.items=l.map(function(p){ return p[0]; }); return "\nHandles  NPM(K)    PM(K)      WS(K)     CPU(s)     Id  SI ProcessName\n-------  ------    -----      -----     ------     --  -- -----------\n"+l.map(function(p){ return pad(p[2],7)+pad(p[3],8)+pad(p[4],9)+pad(p[5],11)+pad(p[6],11)+pad(p[1],7)+pad(p[1]===4||p[0]==="svchost"||p[0]==="spoolsv"?0:1,4)+" "+p[0]; }).join("\n")+"\n"; },
  "stop-process":function(X,P){ var st=X.st, l; if(P.id==null&&P.name==null){ X.err("Stop-Process : Cannot bind parameter 'Id'. Specify a process with -Id or -Name."); X.hint("Zum Beispiel: Stop-Process -Name notepad"); return; }
    if(P.id!=null&&!/^\d+$/.test(P.id)){ X.err("Stop-Process : Cannot bind parameter 'Id'. Cannot convert value \""+P.id+"\" to type \"System.Int32\"."); X.hint("Ohne Parameter erwartet Stop-Process eine Prozessnummer. Für einen Namen schreibst du -Name davor."); return; }
    l=st.procs.filter(function(p){ return P.id!=null?p[1]===+P.id:p[0].toLowerCase()===String(P.name).toLowerCase().replace(/\.exe$/,""); });
    if(!l.length){ X.err(P.id!=null?"Stop-Process : Cannot find a process with the process identifier "+P.id+".":"Stop-Process : Cannot find a process with the name \""+P.name+"\". Verify the process name and call the cmdlet again."); return; }
    l.forEach(function(p){ if(p[0]==="System"||p[0]==="svchost"){ X.err("Stop-Process : Cannot stop process \""+p[0]+" ("+p[1]+")\" because of the following error: Access is denied"); return; } if(p[0]==="powershell"){ X.hint("Das ist dein eigenes PowerShell-Fenster. Im Übungsfenster bleibt es offen."); return; } st.procs.splice(st.procs.indexOf(p),1); }); },
  "start-process":function(X,P){ var f=String(P.filepath||"").toLowerCase().replace(/\.exe$/,""); if(!f){ X.err("Start-Process : Cannot bind argument to parameter 'FilePath' because it is null."); return; } if(f==="notepad"&&!X.st.procs.some(function(p){ return p[0]==="notepad"; })) X.st.procs.push(clone(PROC.ps[2])); X.hint(String(P.verb||"").toLowerCase()==="runas"?"Auf einem echten Rechner fragt Windows jetzt, ob das Programm als Administrator starten darf.":"Auf einem echten Rechner startet jetzt das Programm "+f+"."); },
  "get-service":function(X,P){ var l=X.st.svc.slice().sort(function(a,b){ return a[0].toLowerCase()<b[0].toLowerCase()?-1:1; }), re; if(P.name!=null){ re=wild(P.name,true); l=l.filter(function(s){ return re.test(s[0]); }); if(!l.length&&!/[*?]/.test(P.name)){ X.err("Get-Service : Cannot find any service with service name '"+P.name+"'."); return; } } X.items=l.map(function(s){ return s[0]; }); return "\nStatus   Name               DisplayName\n------   ----               -----------\n"+l.map(function(s){ return padr(s[2]?"Running":"Stopped",9)+padr(s[0],19)+s[1]; }).join("\n")+"\n"; },
  "start-service":function(X,P){ return pssvc(X,P,1); }, "stop-service":function(X,P){ return pssvc(X,P,0); }, "restart-service":function(X,P){ return pssvc(X,P,1); },
  "get-help":function(X,P){ var n=P.name, k, h; if(n==null) return "\nTOPIC\n    Windows PowerShell Help System (practice window)\n\nSHORT DESCRIPTION\n    Displays help about Windows PowerShell cmdlets.\n\nEXAMPLES\n    Get-Help Get-ChildItem     shows help for one cmdlet\n    Get-Command                lists all cmdlets in this practice window\n    Get-Alias                  lists the short names (aliases)\n";
    k=psname(n); h=k&&HELP[k]; if(!h){ X.err("Get-Help : Get-Help could not find "+n+" in a help file in this session."); return; }
    return "\nNAME\n    "+PSN[k]+"\n\nSYNOPSIS\n    "+h[0]+"\n\n\nSYNTAX\n    "+h[1]+"\n\n\nALIASES\n    "+(Object.keys(PSA).filter(function(a){ return PSA[a]===k; }).join(", ")||"None")+"\n"; },
  "get-command":function(X,P){ var re=P.name!=null?wild(P.name,true):null, l=PSD.filter(function(n){ return !re||re.test(n); }).sort(); if(P.name!=null&&!/[*?]/.test(P.name)){ var k=psname(P.name); if(!k){ X.err("Get-Command : The term '"+P.name+"' is not recognized as the name of a cmdlet, function, script file, or operable program."); return; } if(own(PSA,P.name.toLowerCase())) return table(["CommandType","Name"],[["Alias",P.name.toLowerCase()+" -> "+PSN[k]]]); l=[PSN[k]]; } X.items=l; return table(["CommandType","Name"],l.map(function(n){ return ["Cmdlet",n]; })); },
  "get-alias":function(X,P){ var re=P.name!=null?wild(P.name,true):null, l=Object.keys(PSA).filter(function(a){ return !re||re.test(a); }).sort(); if(P.name!=null&&!l.length){ X.err("Get-Alias : This command cannot find a matching alias because an alias with the name '"+P.name+"' does not exist."); return; } X.items=l; return table(["CommandType","Name"],l.map(function(a){ return ["Alias",a+" -> "+PSN[PSA[a]]]; })); },
  "get-history":function(X){ return table(["Id","CommandLine"],X.st.hist.slice(0,-1).map(function(h,i){ return [i+1,h]; }),[1]); },
  "get-date":function(){ var d=new Date(), h=d.getHours(); return "\n"+DAYS[d.getDay()]+", "+MONTHS[d.getMonth()]+" "+d.getDate()+", "+d.getFullYear()+" "+(h%12||12)+":"+two(d.getMinutes())+":"+two(d.getSeconds())+" "+(h<12?"AM":"PM")+"\n"; },
  "test-path":function(X,P){ if(P.path==null){ X.err("Test-Path : Cannot bind argument to parameter 'Path' because it is null."); return; } return get(X.st,P.path)?"True":"False"; },
  "test-connection":function(X,P){ var st=X.st, h=P.computername, ip, k=Math.min(+(P.count||4)||4,10), r=[], i; if(h==null){ X.err("Test-Connection : Cannot bind argument to parameter 'ComputerName' because it is null."); return; } ip=hostip(st,h);
    if(!ip||!reach(ip)){ X.err("Test-Connection : Testing connection to computer '"+h+"' failed: "+(ip?"Error due to lack of resources":"No such host is known")); return; }
    for(i=0;i<k;i++) r.push(padr(st.c.host,14)+padr(h,16)+padr(ip,17)+padr("",41)+padr(32,9)+Math.max(1,Math.round(ms(ip,i)))); return "\nSource        Destination     IPV4Address      IPV6Address                              Bytes    Time(ms)\n------        -----------     -----------      -----------                              -----    --------\n"+r.join("\n")+"\n"; },
  "resolve-dnsname":function(X,P){ var ip=P.name!=null&&hostip(X.st,P.name); if(!ip){ X.err("Resolve-DnsName : "+(P.name==null?"Cannot bind argument to parameter 'Name' because it is null.":P.name+" : DNS name does not exist")); return; } return table(["Name","Type","TTL","Section","IPAddress"],[[P.name,"A","300","Answer",ip]]); },
  "get-netipconfiguration":function(){ return "\n\nInterfaceAlias       : Ethernet\nInterfaceIndex       : 12\nInterfaceDescription : Intel(R) Ethernet Connection\nNetProfile.Name      : Network\nIPv4Address          : 192.168.1.40\nIPv4DefaultGateway   : 192.168.1.1\nDNSServer            : 192.168.1.1\n"; },
  "get-netipaddress":function(){ return "\n\nIPAddress         : 192.168.1.40\nInterfaceIndex    : 12\nInterfaceAlias    : Ethernet\nAddressFamily     : IPv4\nPrefixLength      : 24\nPrefixOrigin      : Dhcp\n\nIPAddress         : 127.0.0.1\nInterfaceIndex    : 1\nInterfaceAlias    : Loopback Pseudo-Interface 1\nAddressFamily     : IPv4\nPrefixLength      : 8\nPrefixOrigin      : WellKnown\n"; },
  "get-netadapter":function(){ return table(["Name","InterfaceDescription","ifIndex","Status","MacAddress","LinkSpeed"],[["Ethernet","Intel(R) Ethernet Connection","12","Up","00-1A-2B-3C-4D-5E","1 Gbps"],["Wi-Fi","Intel(R) Wi-Fi 6 AX201","7","Disconnected","00-1A-2B-3C-4D-5F","0 bps"]]); },
  "get-computerinfo":function(X){ return "\n\nCsName                : "+X.st.c.host+"\nOsName                : Microsoft Windows 11 Pro\nOsArchitecture        : 64-bit\nOsLanguage            : en-US\nCsProcessors          : {Intel(R) Core(TM) i5}\nCsTotalPhysicalMemory : 17179869184\nCsDomain              : WORKGROUP\n"; },
  "get-psdrive":function(X,P){ if(P.name!=null&&!/^c:?$/i.test(P.name)){ X.err("Get-PSDrive : Cannot find drive. A drive with the name '"+P.name+"' does not exist."); return; } return "\nName           Used (GB)     Free (GB) Provider      Root\n----           ---------     --------- --------      ----\nC                 118.42        119.31 FileSystem    C:\\\n"; },
  "get-executionpolicy":function(){ return "Restricted"; },
  "clear-host":function(X){ X.clear=true; },
  "restart-computer":function(X){ X.hint("Im Übungsfenster startet nichts neu. Auf einem echten Rechner startet Windows jetzt neu."); },
  "stop-computer":function(X){ X.hint("Im Übungsfenster bleibt alles an. Auf einem echten Rechner fährt Windows jetzt herunter."); }
};
function psname(n){ n=String(n).toLowerCase(); return own(PSC,n)?n:own(PSA,n)?PSA[n]:n==="mkdir"||n==="md"?"new-item":null; }
function pswrite(X,p,val,app){ var st=X.st, w, t=val!=null?String(val):X.inp!=null?X.inp:null; if(p==null){ X.err(X.d+" : Cannot bind argument to parameter '"+(X.k==="out-file"?"FilePath":"Path")+"' because it is null."); return; } if(t==null){ if(X.k==="out-file") t=""; else { X.err(X.d+" : Cannot bind argument to parameter 'Value' because it is null."); X.hint("Nach der Datei folgt der Text in Anführungszeichen."); return; } }
  w=write(st,p,t===""&&X.k==="out-file"?"":t.replace(/\n$/,"")+"\n",app); if(w) X.err(X.d+" : "+(w==="isdir"?"Access to the path '"+show(st,segs(st,p))+"' is denied.":"Could not find a part of the path '"+show(st,segs(st,p))+"'.")); }
function pssvc(X,P,on){ var s; if(P.name==null){ X.err(X.d+" : Cannot bind argument to parameter 'Name' because it is null."); return; } s=X.st.svc.filter(function(x){ return x[0].toLowerCase()===String(P.name).toLowerCase(); })[0]; if(!s){ X.err(X.d+" : Cannot find any service with service name '"+P.name+"'."); return; } s[2]=on; if(!X.st.told.svc){ X.st.told.svc=1; X.hint("Auf einem echten Rechner geht das nur in einem PowerShell-Fenster, das als Administrator gestartet wurde."); } }
function pscopy(X,P,move){
  var st=X.st, d, any=false; if(P.path==null||P.destination==null){ X.err(X.d+" : Cannot bind argument to parameter '"+(P.path==null?"Path":"Destination")+"' because it is null."); if(P.path!=null) X.hint("Nach der Quelle folgt das Ziel, zum Beispiel: "+X.d+" Documents\\report.txt Backup"); return; }
  paths(X,P.path).forEach(function(q){
    var r=get(st,q), to, node, w; any=true; d=get(st,P.destination);
    if(!r){ nopath(X,q); return; } if(!r.p.length){ X.err(X.d+" : Cannot process the root of drive C."); return; }
    to=d&&d.n.d?d.p.concat(r.p[r.p.length-1]):segs(st,P.destination);
    if(to.join("/").toLowerCase()===r.p.join("/").toLowerCase()){ X.err(X.d+" : Cannot overwrite the item "+show(st,r.p)+" with itself."); return; }
    if(r.n.d&&inside(r.p,to)){ X.err(X.d+" : The destination is a subfolder of the source."); return; }
    if(move&&inside(r.p,st.cwd)){ X.err("Move-Item : The process cannot access the file because it is being used by another process."); return; }
    if(move&&look(st,to)){ X.err("Move-Item : Cannot create a file when that file already exists."); return; }
    node=move?r.n:clone(r.n); if(!move&&node.d&&!P.recurse) node.d={};
    if(move) del(st,r.p); w=put(st,to,node); if(w){ if(move) put(st,r.p,node); X.err(X.d+" : "+(w==="isdir"?"Access to the path '"+show(st,to)+"' is denied.":"Could not find a part of the path '"+show(st,to)+"'.")); }
  });
  if(!any) return;
}
function pparse(X,spec,a){
  var pos=(spec.p||"").split(" ").filter(Boolean), sw=(spec.s||"").split(" ").filter(Boolean), all=pos.concat((spec.v||"").split(" ").filter(Boolean),sw), P={_:[]}, i, w, k, m;
  for(i=0;i<a.length;i++){ w=a[i];
    if(!w.q&&/^-[a-z]/i.test(w.w)&&!spec.rest){ k=w.w.slice(1).toLowerCase(); m=all.indexOf(k)>-1?[k]:all.filter(function(x){ return x.indexOf(k)===0; });
      if(m.length!==1){ X.err(X.d+" : "+(m.length?"Parameter cannot be processed because the parameter name '"+w.w.slice(1)+"' is ambiguous.":"A parameter cannot be found that matches parameter name '"+w.w.slice(1)+"'.")); if(X.k==="get-childitem"&&/^l?a|^al/.test(k)) X.hint("Die Optionen -l und -a gibt es nur unter Linux und macOS. In PowerShell zeigt Get-ChildItem -Force auch versteckte Dateien."); return null; }
      k=m[0]; if(sw.indexOf(k)>-1) P[k]=true; else { if(i+1>=a.length){ X.err(X.d+" : Missing an argument for parameter '"+k.charAt(0).toUpperCase()+k.slice(1)+"'."); return null; } P[k]=a[++i].w; } }
    else P._.push(w.w);
  }
  pos.forEach(function(k){ if(P[k]==null&&P._.length) P[k]=P._.shift(); });
  return P;
}
function winping(X,a){ var st=X.st, i=a.indexOf("-n"), k=i>-1?Math.min(+a[i+1]||4,10):4, h=a.filter(function(x,j){ return x.charAt(0)!=="-"&&x.charAt(0)!=="/"&&!(i>-1&&j===i+1); })[0], ip, ok, o=[], j;
  if(!h){ X.err("Usage: ping [-n count] target_name"); return; } ip=hostip(st,h); if(!ip){ X.err("Ping request could not find host "+h+". Please check the name and try again."); return; } ok=reach(ip);
  o.push("","Pinging "+h+(h===ip?"":" ["+ip+"]")+" with 32 bytes of data:"); for(j=0;j<k;j++) o.push(ok?"Reply from "+ip+": bytes=32 time"+(ms(ip,j)<1?"<1ms":"="+Math.round(ms(ip,j))+"ms")+" TTL="+(/^(192|127)/.test(ip)?64:56):"Request timed out.");
  o.push("","Ping statistics for "+ip+":","    Packets: Sent = "+k+", Received = "+(ok?k:0)+", Lost = "+(ok?0:k)+" ("+(ok?0:100)+"% loss),"); if(!ok) X.code=1; return o.join("\n"); }
function psexec(st,W,inp,items){
  var X={st:st,e:[],h:[],code:0,inp:inp,items:items,clear:false}, raw=W[0].w, n=raw.toLowerCase(), k, a=W.slice(1), s=a.map(function(w){ return w.w; }), o, P;
  X.err=function(m){ X.e.push(m); X.code=1; }; X.hint=function(m){ X.h.push(m); };
  function done(name){ st.ran.push({n:name||n,fl:{},code:X.code}); return {o:o==null?"":o,e:X.e,h:X.h,code:X.code,clear:X.clear,items:X.items}; }
  if(W[0].q){ X.items=W.map(function(w){ return w.w; }); o=X.items.join("\n"); return done("write-output"); }
  if(/^cd(\.\.|\\|~)$/.test(n)){ a=[{w:n.slice(2)}]; n="cd"; }
  if(n==="$psversiontable"){ o="\nName                           Value\n----                           -----\nPSVersion                      5.1.26100.2161\nPSEdition                      Desktop\nBuildVersion                   10.0.26100.2161\nCLRVersion                     4.0.30319.42000\n"; return done(); }
  if(n==="hostname"){ o=st.c.host; return done(); } if(n==="whoami"){ o=st.c.host.toLowerCase()+"\\"+st.c.user.toLowerCase(); return done(); }
  if(n==="exit"){ X.hint("Im Übungsfenster bleibt PowerShell offen. Auf einem echten Rechner schließt exit das Fenster."); return done(); }
  if(n==="ipconfig"||n==="ipconfig.exe"){ o=/\/all/i.test(s.join(" "))?"\nWindows IP Configuration\n\n   Host Name . . . . . . . . . . . . : "+st.c.host+"\n   Primary Dns Suffix  . . . . . . . :\n\nEthernet adapter Ethernet:\n\n   Description . . . . . . . . . . . : Intel(R) Ethernet Connection\n   Physical Address. . . . . . . . . : 00-1A-2B-3C-4D-5E\n   DHCP Enabled. . . . . . . . . . . : Yes\n   IPv4 Address. . . . . . . . . . . : 192.168.1.40(Preferred)\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . . . : 192.168.1.1\n   DHCP Server . . . . . . . . . . . : 192.168.1.1\n   DNS Servers . . . . . . . . . . . : 192.168.1.1\n":"\nWindows IP Configuration\n\n\nEthernet adapter Ethernet:\n\n   Connection-specific DNS Suffix  . :\n   IPv4 Address. . . . . . . . . . . : 192.168.1.40\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . . . : 192.168.1.1\n"; return done("ipconfig"); }
  if(n==="ping"||n==="ping.exe"){ o=winping(X,s); return done("ping"); }
  if(n==="nslookup"){ var ip=s[0]&&hostip(st,s[0]); o="Server:  router\nAddress:  192.168.1.1\n\n"+(ip?"Name:    "+s[0]+"\nAddress:  "+ip:"*** router can't find "+(s[0]||"")+": Non-existent domain"); return done(); }
  if(n==="winget"){ var v=(s[0]||"").toLowerCase(), p=s.filter(function(x){ return x.charAt(0)!=="-"; })[1]; if(v==="install"&&p){ st.pk[p]=1; o="Found "+p+"\nDownloading "+p+"\nSuccessfully verified installer hash\nStarting package install...\nSuccessfully installed"; } else if(v==="upgrade") o=p||/--all/.test(s.join(" "))?"No installed package found matching input criteria.":"No available upgrade found."; else if(v==="list") o=Object.keys(st.pk).sort().join("\n")||"No installed package found matching input criteria."; else if(v==="uninstall"&&p){ if(st.pk[p]){ delete st.pk[p]; o="Successfully uninstalled"; } else X.err("No installed package found matching input criteria."); } else if(v==="search"&&p) o="Name  Id\n--------\n"+p+"  "+p; else o="Windows Package Manager (practice window)\n\nusage: winget [<command>] [<options>]\n\n  install    Installs the given package\n  upgrade    Shows and performs available upgrades\n  uninstall  Uninstalls the given package\n  list       Display installed packages\n  search     Find and show basic info of packages"; return done(); }
  if(n==="notepad"||n==="notepad.exe"||n==="explorer"||n==="explorer.exe"||n==="calc"){ if(/^notepad/.test(n)&&!st.procs.some(function(p){ return p[0]==="notepad"; })) st.procs.push(clone(PROC.ps[2])); X.hint("Auf einem echten Rechner öffnet sich jetzt das Programm "+n.replace(/\.exe$/,"")+"."); return done(); }
  k=psname(n);
  if(!k){
    X.err(raw+" : The term '"+raw+"' is not recognized as the name of a cmdlet, function, script file, or operable program. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.");
    if(own(UNIX,n)) X.hint("„"+raw+"“ ist ein Befehl aus Linux und macOS. "+(/^[A-ZÄÖÜ][a-zäöü]+ /.test(UNIX[n])?"":"In PowerShell: ")+UNIX[n]); else if(/^[a-z]+-[a-z]+$/.test(n)) X.hint("Dieses Cmdlet kennt das Übungsfenster nicht. Get-Command zeigt alle, die hier gehen."); else X.hint("Tippfehler? Get-Command zeigt alle Cmdlets, Get-Alias alle Kurzformen.");
    return done();
  }
  X.k=k; X.d=PSN[k]; if(n==="mkdir"||n==="md") a=a.concat([{w:"-ItemType"},{w:"Directory"}]);
  P=pparse(X,PSC[k],a); if(P){ o=PS[k](X,P); }
  return done(k);
}

/* ---------- Aufgaben prüfen und vorbereiten ---------- */
function test(st,f){ var r=look(st,segs(st,f[0])), k=f[1]; if(k==="-") return !r; if(!r) return false; if(k==="d") return !!r.n.d; if(k==="f") return !r.n.d; if(k==="x") return !!r.n.x; if(k.charAt(0)==="~") return !r.n.d&&r.n.t.toLowerCase().indexOf(k.slice(1).toLowerCase())>-1; return true; }
function passed(st,t,line){
  var ok=st.ran.some(function(r){ return t.n.indexOf(r.n)>-1&&!r.code&&(!t.f||t.f.split("").every(function(f){ return r.fl[f]; }))&&(!t.sudo||r.sudo); });
  if(!ok) return false;
  if(t.re&&!new RegExp(t.re,st.id==="linux"?"":"i").test(line.trim())) return false;
  if(t.cwd&&"/"+st.cwd.join("/")!==t.cwd) return false;
  if(t.clip&&st.clip.indexOf(t.clip)<0) return false;
  if(t.proc&&st.procs.some(function(p){ return p[0]===t.proc; })) return false;
  return (t.fs||[]).every(function(f){ return test(st,f); });
}
/* prep: Dateien und Startverzeichnis für eine Aufgabe herstellen. Rückgabe: true, wenn das Verzeichnis gewechselt wurde */
function prep(st,t){
  var r, old=st.cwd.join("/");
  (t.p||[]).forEach(function(f){ var k=f[1], sg, r;
    if(k==="proc"){ if(!st.procs.some(function(p){ return p[0]===f[0]; })) st.procs.push(clone(PROC[st.id].filter(function(p){ return p[0]===f[0]; })[0])); return; }
    sg=segs(st,f[0]); r=look(st,sg);
    if(k==="-"){ if(r) del(st,r.p); } else if(k==="d"){ if(!r) mkdirp(st,sg); } else if(k==="f"){ if(!r){ mkdirp(st,sg.slice(0,-1)); put(st,sg,{t:f[2]||"",m:Date.now()}); } } else if(k==="nox"){ if(r) delete r.n.x; } });
  r=look(st,t.pc?segs(st,t.pc):st.cwd)||look(st,segs(st,"~")); if(!r||!r.n.d) r=look(st,segs(st,"~")); st.cwd=r.p;
  return st.cwd.join("/")!==old;
}
function prompt(st){ var c=st.c, h=c.home.split("/").filter(Boolean), cw=st.cwd, home=inside(h,cw); return c.ps?"PS "+show(st,cw)+"> ":c.id==="mac"?c.user+"@"+c.host+" "+(home&&cw.length===h.length?"~":cw.length?cw[cw.length-1]:"/")+" % ":c.user+"@"+c.host+":"+(home?"~"+(cw.length>h.length?"/"+cw.slice(h.length).join("/"):""):show(st,cw))+"$ "; }
/* complete: Tab-Taste. Rückgabe {v: neue Zeile, l: Liste der Möglichkeiten} */
function complete(st,v){
  var c=st.c, m=/(\S*)$/.exec(v), w=m[1], head=v.slice(0,v.length-w.length), first=!/\S/.test(head)||/[|;&]\s*$/.test(head), l, pre, i, dir, base, r, sep=c.ps?"\\":"/";
  if(first&&w.indexOf("/")<0&&w.indexOf("\\")<0){ if(!w) return {v:v,l:[]}; l=(c.ps?PSD.concat(Object.keys(PSA),["ipconfig","ping","hostname","whoami","winget","mkdir"]):Object.keys(MAN).filter(function(n){ return known(st,n); }).concat(["help","sudo"],PROGS.filter(function(n){ return has(st,n); }))).filter(function(n){ return n.toLowerCase().indexOf(w.toLowerCase())===0&&(c.ps||n.indexOf(w)===0); }).sort(); }
  else { i=Math.max(w.lastIndexOf("/"),c.ps?w.lastIndexOf("\\"):-1); dir=w.slice(0,i+1); base=w.slice(i+1); r=get(st,dir||"."); if(!r||!r.n.d) return {v:v,l:[]};
    l=names(r.n).filter(function(k){ return (c.ci?k.toLowerCase().indexOf(base.toLowerCase()):k.indexOf(base))===0&&(base.charAt(0)==="."||k.charAt(0)!=="."); }).map(function(k){ return dir+(/\s/.test(k)?(c.ps?"'"+k+"'":k.replace(/ /g,"\\ ")):k)+(r.n.d[k].d?sep:""); }); }
  if(!l.length) return {v:v,l:[]}; if(l.length===1) return {v:head+l[0]+(/[\/\\]$/.test(l[0])?"":" "),l:[]};
  pre=l[0]; l.forEach(function(x){ while(x.toLowerCase().indexOf(pre.toLowerCase())!==0) pre=pre.slice(0,-1); });
  return {v:head+(pre.length>w.length?pre:w),l:l.map(function(x){ return x.replace(/[\/\\]$/,"").split(/[\/\\]/).pop()+(/[\/\\]$/.test(x)?sep:""); })};
}
var ENGINE={fresh:fresh,run:run,passed:passed,prep:prep,prompt:prompt,complete:complete,CFG:CFG,PROG:PROG};
if(typeof module==="object"&&module.exports){ module.exports=ENGINE; return; }

/* ---------- Seite ---------- */
var K=window.GWKit, esc=K.esc, root, D=null, sh="linux", S={}, P=K.get("tmProg1",{v:1,d:{}}), full=false, ORDER=["linux","ps","mac"];
if(!P.d) P.d={};
var HELLO={linux:"Welcome to Ubuntu 24.04 LTS (practice computer)\n\nType help to see the commands. Nothing here can break a real system.",ps:"Windows PowerShell (practice window)\n\nType Get-Command to see the cmdlets. Nothing here can break a real system.",mac:"Last login: Mon Dec 28 09:15:02 on ttys000 (practice computer)\n\nType help to see the commands. Nothing here can break a real system."};
function save(){ K.put("tmProg1",P); }
function st(){ return S[sh]; }
function tasks(){ return D.tasks[sh]; }
function solved(t){ return !!P.d[t.id]; }
function count(){ return tasks().filter(solved).length; }
function cur(){ var s=st(), l=tasks(); return s.pick&&l.filter(function(t){ return t.id===s.pick; })[0]||l.filter(function(t){ return !solved(t); })[0]||null; }
function boot(id){ var s=fresh(id,D.fs[id]); s.log=[[0,HELLO[id]]]; s.hi=0; s.pick=null; s.fb=null; s.say=function(t){ try{ var u=new SpeechSynthesisUtterance(t); u.lang="en-US"; speechSynthesis.cancel(); speechSynthesis.speak(u); }catch(e){} }; S[id]=s; var t=curOf(id); if(t) prep(s,t); return s; }
function curOf(id){ return D.tasks[id].filter(function(t){ return !P.d[t.id]; })[0]||null; }
function logHtml(){ return st().log.map(function(l){ return l[0]===5?'<div class="tm-art">'+l[1]+'</div>':l[0]===6?'<div class="tm-art">'+esc(l[1])+'</div>':l[0]===1?'<div class="tm-in"><b>'+esc(l[1])+'</b>'+esc(l[2])+'</div>':'<div class="'+(l[0]===2?"tm-hint":l[0]===3?"tm-err":l[0]===4?"tm-ok":"")+'"'+(l[0]===2||l[0]===4?' lang="de"':"")+'>'+esc(l[1])+'</div>'; }).join(""); }
function taskHtml(){
  var s=st(), l=tasks(), t=cur(), n=count(), h='<div class="nk-row b"><span>'+(t?'<span class="nk-t">Aufgabe '+(l.indexOf(t)+1)+' von '+l.length+'</span> <span class="nk-t">'+esc(D.groups[t.g])+'</span>':'<span class="nk-t">'+esc(CFG[sh].name)+'</span>')+'</span><span class="nk-ok">'+n+' von '+l.length+' gelöst</span></div><div class="nk-bar" style="margin:10px 0 14px" role="img" aria-label="'+n+' von '+l.length+' Aufgaben gelöst"><i style="width:'+Math.round(n/l.length*100)+'%"></i></div>';
  if(t) h+='<h2 id="tmQ">'+esc(t.t)+(solved(t)?' <span class="nk-ok">gelöst</span>':"")+'</h2><div class="nk-row"><button type="button" class="nk-b" data-a="tip">Tipp</button><button type="button" class="nk-b" data-a="sol">Lösung zeigen</button><button type="button" class="nk-b" data-a="skip">Nächste Aufgabe</button></div>';
  else h+='<h2>Geschafft: Du hast alle '+l.length+' Aufgaben gelöst.</h2><p>Tipp frei weiter, so viel du willst. Oder erklär laut auf Englisch:</p><ul class="nk-v" lang="en">'+D.say[sh].map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</ul><div class="nk-row" style="margin-top:12px"><button type="button" class="nk-b" data-a="again">Aufgaben noch einmal lösen</button>'+ORDER.filter(function(x){ return x!==sh; }).map(function(x){ return '<button type="button" class="nk-b" data-a="sh" data-v="'+x+'">Weiter mit '+CFG[x].name+'</button>'; }).join("")+'</div>';
  return h+'<p class="nk-fb'+(s.fb&&s.fb[0]?"":" no")+'" id="tmFb" role="status"'+(s.fb?"":" hidden")+'>'+(s.fb?s.fb[1]:"")+'</p>';
}
function listHtml(){ var l=tasks(), t=cur(); return D.groups.map(function(g,i){ var x=l.filter(function(y){ return y.g===i; }); return x.length?'<h3>'+esc(g)+'</h3><div class="tm-list">'+x.map(function(y){ return '<button type="button" data-a="pick" data-id="'+y.id+'"'+(y===t?' aria-current="true"':"")+'><i>'+(solved(y)?"✓":l.indexOf(y)+1)+'</i><span>'+esc(y.t)+'</span></button>'; }).join("")+'</div>':""; }).join(""); }
function refHtml(){ var col={linux:2,ps:3,mac:4}; function cell(r,k){ var c=r[col[k]]; return '<td class="'+(k===sh?"on":"")+'">'+(c?(k===sh?'<button type="button" class="tm-cmd" data-a="ins" data-v="'+esc(c)+'" title="In die Kommandozeile einfügen">'+esc(c)+'</button>':'<code>'+esc(c)+'</code>'):'<span class="nk-mu">–</span>')+'</td>'; }
  return '<div class="tm-tbl"><table><thead><tr><th scope="col">Englisch = Deutsch</th>'+ORDER.map(function(k){ return '<th scope="col"'+(k===sh?' class="on"':"")+'>'+CFG[k].name+'</th>'; }).join("")+'</tr></thead><tbody>'+D.ref.map(function(r){ return '<tr><th scope="row"><span lang="en">'+esc(r[0])+'</span> = '+esc(r[1])+'</th>'+ORDER.map(function(k){ return cell(r,k); }).join("")+'</tr>'; }).join("")+'</tbody></table></div>'; }
function title(){ var s=st(), c=s.c; return c.ps?"Windows PowerShell":c.id==="mac"?"alex — -zsh — 80×24":prompt(s).replace(/\$ $/,""); }
function paint(){
  var s=st(); stopApp(true);
  root.innerHTML='<div class="nk tm'+(full?" tm-full":"")+'" data-sh="'+sh+'"><div class="nk-row tm-tabs" role="group" aria-label="Kommandozeile wählen">'+ORDER.map(function(k){ return '<button type="button" class="nk-b" data-a="sh" data-v="'+k+'" aria-pressed="'+(k===sh)+'">'+CFG[k].name+' <small>'+CFG[k].sub+'</small></button>'; }).join("")+'<button type="button" class="nk-b tm-x" data-a="full" aria-label="Vollbild schließen">✕ Vollbild schließen</button></div>'
  +'<div class="nk-p hi" id="tmTask">'+taskHtml()+'</div>'
  +'<div class="tm-win"><div class="tm-bar" aria-hidden="true"><span class="tm-dots"><i></i><i></i><i></i></span><span id="tmTitle">'+esc(title())+'</span><span class="tm-ctl">—  ☐  ✕</span></div>'
  +'<div class="tm-scr" id="tmScr" lang="en"><div id="tmLog" role="log" aria-live="polite" aria-label="Ausgabe der Kommandozeile">'+logHtml()+'</div><form id="tmF"><label for="tmIn" id="tmPr">'+esc(prompt(s))+'</label><input id="tmIn" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="Befehl eingeben"><button type="submit">Enter</button></form></div></div>'
  +'<div class="nk-row tm-keys"><button type="button" class="nk-b" data-a="tab" title="Namen ergänzen (Tab-Taste)">Tab ⇥</button><button type="button" class="nk-b" data-a="up" aria-label="Vorheriger Befehl">↑</button><button type="button" class="nk-b" data-a="cls">Bildschirm leeren</button><button type="button" class="nk-b" data-a="reset">Dateien zurücksetzen</button><button type="button" class="nk-b tm-fs" data-a="full">Vollbild</button></div>'
  +'<p class="nk-mu tm-note">Pfeil nach oben holt den letzten Befehl zurück, die Tab-Taste ergänzt Namen. Alles ist nachgebaut: Du kannst nichts kaputt machen.</p>'
  +'<details class="tm-d" id="tmD1"><summary>Alle Aufgaben für '+CFG[sh].name+'</summary><div id="tmList">'+listHtml()+'</div></details>'
  +'<details class="tm-d" id="tmD2"><summary>Befehle im Vergleich: Linux, PowerShell, macOS</summary><p class="nk-mu">Ein Klick auf einen Befehl der gewählten Kommandozeile fügt ihn unten ein.</p>'+refHtml()+'</details></div>';
  scroll();
}
function upd(){ var s=st(); root.querySelector("#tmLog").innerHTML=logHtml(); root.querySelector("#tmPr").textContent=prompt(s); root.querySelector("#tmTitle").textContent=title(); root.querySelector("#tmTask").innerHTML=taskHtml(); root.querySelector("#tmList").innerHTML=listHtml(); scroll(); }
function scroll(){ var l=root.querySelector("#tmScr"); if(l) l.scrollTop=l.scrollHeight; }
function focus(force){ var i=root.querySelector("#tmIn"); if(i&&(force||window.matchMedia("(pointer:fine)").matches)) i.focus({preventScroll:true}); }
function where(s){ var h=s.c.home.split("/").filter(Boolean); return s.c.ps||!inside(h,s.cwd)?show(s,s.cwd):"~"+(s.cwd.length>h.length?"/"+s.cwd.slice(h.length).join("/"):""); }
function start(t,why){ var s=st(); if(t&&prep(s,t)&&why) s.log.push([2,"Für die nächste Aufgabe startest du in "+where(s)+"."]); }
function submit(v){
  var s=st(), t=cur(), R, n;
  s.log.push([1,prompt(s),v]); R=run(s,v); if(R.clear) s.log=[]; R.out.forEach(function(o){ s.log.push(o); }); s.hi=s.hist.length;
  if(s.log.length>400) s.log=s.log.slice(-300);
  if(t&&passed(s,t,v)){ P.d[t.id]=1; save(); s.pick=null; s.log.push([4,"✓ Richtig! Aufgabe "+(tasks().indexOf(t)+1)+" ist gelöst."]); s.fb=[1,'<b>Richtig.</b> Sag es auf Englisch: <span lang="en">'+esc(t.e)+'</span>']; n=cur(); start(n,true); }
  else if(t&&v.trim()&&s.fb&&s.fb[0]) s.fb=null;
  upd(); if(R.app) startApp(R.app);
}
function setIn(v){ var i=root.querySelector("#tmIn"); i.value=v; focus(true); try{ i.setSelectionRange(v.length,v.length); }catch(e){} }
function tabKey(){ var s=st(), i=root.querySelector("#tmIn"), r=complete(s,i.value); if(r.l.length){ s.log.push([1,prompt(s),i.value],[0,r.l.join("  ")]); root.querySelector("#tmLog").innerHTML=logHtml(); scroll(); } setIn(r.v); }
function hist(d){ var s=st(); s.hi=Math.max(0,Math.min(s.hist.length,s.hi+d)); setIn(s.hist[s.hi]||""); }
function setFull(on){ full=on; var b=root.querySelector(".tm"); if(b) b.classList.toggle("tm-full",on); document.documentElement.classList.toggle("tm-lock",on); scroll(); if(on){ if(APP) APP.el.focus({preventScroll:true}); else focus(true); } }
function choose(k,keep){ if(!CFG[k]) return; sh=k; K.put("tmSet1",{s:k}); if(!S[k]) boot(k); paint(); if(!keep) K.top(root); focus(); }
function click(e){
  if(e.target.closest("#tmScr")&&!e.target.closest("button")&&!String(window.getSelection())){ focus(true); return; }
  var b=e.target.closest("[data-a]"), a, s=st(), t=cur(), l, i; if(!b||!root.contains(b)) return; a=b.dataset.a;
  if(APP&&a!=="full") stopApp(true);
  if(a==="sh"){ if(b.dataset.v!==sh){ if(history.replaceState) history.replaceState(null,"",location.pathname+location.search+"#terminal?"+(b.dataset.v==="ps"?"powershell":b.dataset.v==="mac"?"macos":"linux")); choose(b.dataset.v,full); } }
  else if(a==="tip"){ if(t){ s.fb=[0,"<b>Tipp:</b> "+esc(t.h)]; root.querySelector("#tmTask").innerHTML=taskHtml(); focus(); } }
  else if(a==="sol"){ if(t){ s.fb=[0,'<b>Lösung:</b> <code lang="en">'+esc(t.a)+'</code> Der Befehl steht jetzt in der Kommandozeile. Drück Enter.']; root.querySelector("#tmTask").innerHTML=taskHtml(); setIn(t.a); } }
  else if(a==="skip"){ l=tasks(); i=l.indexOf(t); t=l.slice(i+1).concat(l.slice(0,i)).filter(function(x){ return !solved(x); })[0]||l[(i+1)%l.length]; s.pick=t.id; s.fb=null; start(t,true); upd(); focus(); }
  else if(a==="pick"){ t=tasks().filter(function(x){ return x.id===b.dataset.id; })[0]; if(t){ s.pick=t.id; s.fb=null; start(t,true); upd(); root.querySelector("#tmTask").scrollIntoView({block:"nearest"}); focus(); } }
  else if(a==="again"){ tasks().forEach(function(x){ delete P.d[x.id]; }); save(); boot(sh); paint(); focus(); }
  else if(a==="ins"){ setIn(b.dataset.v); root.querySelector(".tm-win").scrollIntoView({block:"nearest"}); }
  else if(a==="tab") tabKey(); else if(a==="up") hist(-1);
  else if(a==="cls"){ s.log=[]; upd(); focus(); }
  else if(a==="reset"){ l=s.pick; boot(sh); st().pick=l; start(cur(),false); st().log.push([2,"Alle Dateien sind wieder wie am Anfang. Deine gelösten Aufgaben bleiben gespeichert."]); upd(); focus(); }
  else if(a==="full") setFull(!full);
}
/* ---------- Programme mit eigenem Bildschirm (31.12.2026): cmatrix, sl, htop, asciiquarium ----------
   Das Programm übernimmt das Terminalfenster (Zeichenraster auf einem canvas), bis q, Strg+C, Esc oder der Knopf „Beenden“ es schließt.
   SCREENS[name](G, opt) liefert {fps, step(), draw(), auto: endet von selbst, still: Schritte für das Standbild bei reduzierter Bewegung}.
   G: cols, rows, put(x, y, Text, Farbe, fett, Hintergrund), end(). */
var APP=null, PAL={green:"#4AF626",red:"#FF5F56",blue:"#5C9DFF",white:"#F2F2F2",yellow:"#FFD75F",cyan:"#5CE1E6",magenta:"#E07BFF"};
function reduced(){ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
function rnd(n){ return Math.floor(Math.random()*n); }
var SCREENS={
  cmatrix:function(G,o){
    var CH="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+-=<>?/\\|[]{}", KEYS=Object.keys(PAL), cols=[], grid=[];
    function ch(){ return CH.charAt(rnd(CH.length)); }
    function init(){ var x, y; cols=[]; grid=[]; for(y=0;y<G.rows;y++) grid.push([]); for(x=0;x<G.cols;x+=2) cols.push({x:x,y:-1,len:0,wait:rnd(G.rows),sp:1+rnd(3),t:0}); }
    init();
    return {fps:16,still:60,resize:init,
      step:function(){ cols.forEach(function(c){ var tail;
        if(++c.t%c.sp) return;
        if(c.y<0){ if(--c.wait>0) return; c.y=0; c.len=4+rnd(Math.max(4,G.rows-4)); }
        else c.y++;
        if(c.y<G.rows) grid[c.y][c.x]={c:ch(),k:o.rainbow?PAL[KEYS[rnd(KEYS.length)]]:null};
        tail=c.y-c.len; if(tail>=0&&tail<G.rows) grid[tail][c.x]=null;
        if(tail>=G.rows){ c.y=-1; c.wait=2+rnd(G.rows); c.sp=1+rnd(3); }
        else if(rnd(5)===0){ tail=Math.max(0,tail+1); tail+=rnd(Math.max(1,Math.min(c.y,G.rows-1)-tail)); if(grid[tail]&&grid[tail][c.x]) grid[tail][c.x].c=ch(); } }); },
      draw:function(){ var base=PAL[o.color]||PAL.green; cols.forEach(function(c){ var y, g; for(y=0;y<G.rows;y++){ g=grid[y][c.x]; if(g) G.put(c.x,y,g.c,y===c.y?"#FFFFFF":g.k||base,o.bold||y===c.y); } }); }};
  },
  sl:function(G){
    var TOP=["      ====        ________                ___________ ","  _D _|  |_______/        \\__I_I_____===__|_________| ","   |(_)---  |   H\\________/ |   |        =|___ ___|   ","   /     |  |   H  |  |     |   |         ||_| |_||   ","  |      |  |   H  |__--------------------| [___] |   ","  | ________|___H__/__|_____/[][]~\\_______|       |   ","  |/ |   |-----------I_____I [][] []  D   |=======|__ "],
      WH=[["__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|__ "," |/-=|___|=    ||    ||    ||    |_____/~\\___/        ","  \\_/      \\O=====O=====O=====O_/      \\_/            "],["__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|__ "," |/-=|___|=O=====O=====O=====O   |_____/~\\___/        ","  \\_/      \\__/  \\__/  \\__/  \\__/      \\_/            "]],
      SM=[["                 (@@@)","             (    )","          (@@@@)","        (   )"],["                 (   )","             (@@@@)","          (    )","        (@@@)"]],
      W=56, x=G.cols, n=0;
    return {fps:24,auto:true,still:0,
      step:function(){ x-=Math.max(1,Math.round(G.cols/70)); n++; if(x<-W-30) G.end(); },
      draw:function(){ var y=Math.max(0,Math.floor((G.rows-14)/2)), px=reduced()?Math.max(0,Math.floor((G.cols-W)/2)):x, f=Math.floor(n/4)%2;
        SM[Math.floor(n/8)%2].forEach(function(l,i){ G.put(px+Math.floor(n/6)%3,y+i,l,"#BDBDBD"); });
        TOP.concat(WH[f]).forEach(function(l,i){ G.put(px,y+4+i,l,"#F2F2F2"); }); }};
  },
  asciiquarium:function(G){
    var FISH=[[["><>"],["<><"]],[["><(((('>"],["<'))))><"]],[["><{{{*>"],["<*}}}><"]],[["  ___   "," /o  \\/|"," \\___/\\|"],["   ___  ","|\\/  o\\ ","|/\\___/ "]],[[">=>"],["<=<"]],[["  __   ","><_ '> ","  `-'  "],["   __  "," <' _><","  `-'  "]]],
      COL=["#FFD75F","#FF8A80","#E07BFF","#7CE3A6","#FF9E5C","#F2F2F2","#5C9DFF"], CASTLE=["   T~~  ","  /^\\   "," /___\\  "," |[] |  "," | n |  ","_|_|_|__"], WAVE=["~~~~~~~~~~~~~~~~","^^^^ ^^^  ^^^   ^^^    ^^^^     ","^^^^      ^^^^     ^^^    ^^    ","^^      ^^^^      ^^^    ^^^^^^ "],
      fish=[], bub=[], weed=[], t=0;
    function spawn(any){ var k=rnd(FISH.length), d=rnd(2), a=FISH[k][d], w=a[0].length, top=5, room=Math.max(1,G.rows-top-a.length-1);
      return {a:a,d:d?-1:1,w:w,x:any?rnd(Math.max(1,G.cols)):d?G.cols:-w,y:top+rnd(room),sp:1+rnd(3),c:COL[rnd(COL.length)]}; }
    function init(){ var i, n=Math.max(3,Math.round(G.cols*G.rows/260)); fish=[]; bub=[]; weed=[]; for(i=0;i<n;i++) fish.push(spawn(true)); for(i=2+rnd(6);i<G.cols-14;i+=9+rnd(14)) weed.push({x:i,h:3+rnd(4),p:rnd(2)}); }
    init();
    return {fps:9,still:12,resize:init,
      step:function(){ t++;
        fish.forEach(function(f,i){ if(t%f.sp===0) f.x+=f.d; if(rnd(40)===0) bub.push({x:f.d>0?f.x+f.w:f.x,y:f.y,c:"."}); if(f.x>G.cols+1||f.x<-f.w-1) fish[i]=spawn(false); });
        bub=bub.filter(function(b){ if(t%2===0) b.y--; b.c=b.y<G.rows/2?"O":b.y<G.rows*0.75?"o":"."; return b.y>3; }); },
      draw:function(){ var i, s;
        WAVE.forEach(function(w,y){ var o=(Math.floor(t/3)*(y%2?1:-1)+y*5)%w.length; if(o<0) o+=w.length; s=""; while(s.length<G.cols+w.length) s+=w; G.put(0,y,s.slice(o,o+G.cols),y?"#5C9DFF":"#5CE1E6"); });
        weed.forEach(function(w){ for(i=0;i<w.h;i++) G.put(w.x+((i+w.p+Math.floor(t/5))%2),G.rows-1-i,(i+w.p+Math.floor(t/5))%2?"(":")","#4AF626"); });
        if(G.cols>30) CASTLE.forEach(function(l,i){ G.put(G.cols-10,G.rows-CASTLE.length+i,l,"#BDBDBD"); });
        bub.forEach(function(b){ G.put(b.x,b.y,b.c,"#A8E9FF"); });
        fish.forEach(function(f){ f.a.forEach(function(l,i){ G.put(f.x,f.y+i,l,f.c,true,null,true); }); }); }};
  },
  htop:function(G,o){
    var s=o.st, mac=s.id==="mac", cpu=[7,3,12,2], mem=mac?9.19:2.11, tot=mac?16:7.7, rowsP=[], sec=0, tick=0;
    function name(p){ return p[2].replace(/^-/,"").split(" ")[0].split("/").pop()+(/ /.test(p[2])&&!/\.app/.test(p[2])?" "+p[2].split(" ").slice(1).join(" "):""); }
    function roll(){ cpu=cpu.map(function(v){ return Math.max(0.7,Math.min(96,v+(Math.random()-0.5)*9)); }); mem=Math.max(1.2,Math.min(tot-1,mem+(Math.random()-0.5)*0.06));
      rowsP=s.procs.map(function(p,i){ var busy=/firefox|Safari|Finder/.test(p[2]); return {pid:p[0],u:p[1],c:busy?1.5+Math.random()*6:Math.random()<0.3?Math.random()*0.7:0,m:busy?4.1:/sshd|init|launchd/.test(p[2])?0.2:0.1,n:name(p),v:busy?"2987M":"18.2M",r:busy?"412M":"5.4M"}; }).concat({pid:2411,u:s.c.user,c:0.7+Math.random(),m:0.1,n:"htop",v:"9.1M",r:"4.3M"}).sort(function(a,b){ return b.c-a.c; }); }
    function meter(x,y,label,frac,txt,w){ var inner=Math.max(4,w-label.length-2), n=Math.round(frac*(inner-txt.length)), bar=""; while(bar.length<n) bar+="|"; G.put(x,y,label,"#5CE1E6",true); G.put(x+label.length,y,"[","#F2F2F2",true); G.put(x+label.length+1,y,padr(bar,inner-txt.length),frac>0.75?"#FF5F56":"#4AF626"); G.put(x+label.length+1+inner-txt.length,y,txt,"#BDBDBD"); G.put(x+label.length+1+inner,y,"]","#F2F2F2",true); }
    function up(){ var t=2*86400+2*3600+15*60+sec, d=Math.floor(t/86400), h=Math.floor(t%86400/3600), m=Math.floor(t%3600/60); return d+" days, "+two(h)+":"+two(m)+":"+two(t%60); }
    roll();
    return {fps:2,still:0,calm:true,
      step:function(){ tick++; if(tick%2===0) sec++; if(tick%3===0) roll(); },
      draw:function(){ var wide=G.cols>=74, half=wide?Math.floor(G.cols/2)-2:G.cols-1, y=0, i, hdr, keys, x=0, l;
        for(i=0;i<(wide?4:2);i++) meter(wide?(i%2)*(half+2):0,wide?Math.floor(i/2):i,"  "+i,cpu[i]/100,cpu[i].toFixed(1)+"%",half);
        y=2; meter(0,y,"Mem",mem/tot,mem.toFixed(2)+"G/"+tot.toFixed(1)+"G",half); meter(0,y+1,"Swp",0,"0K/2.00G",half);
        l=["Tasks: "+(rowsP.length+(mac?380:109))+", "+(mac?1240:212)+" thr; 1 running","Load average: 0.08 0.05 0.01","Uptime: "+up()];
        if(wide) l.forEach(function(t,i){ G.put(half+3,2+i,t.split(": ")[0]+": ","#5CE1E6"); G.put(half+3+t.split(": ")[0].length+2,2+i,t.split(": ")[1],"#F2F2F2",true); });
        else { G.put(0,4,l[0].slice(0,G.cols),"#5CE1E6"); G.put(0,5,l[2],"#5CE1E6"); }
        y=wide?6:7;
        hdr=wide?"    PID USER       PRI  NI  VIRT   RES S  CPU% MEM%   TIME+  Command":"    PID USER      CPU% MEM% Command";
        G.put(0,y,padr(hdr,G.cols).slice(0,G.cols),"#000000",false,"#4AF626");
        rowsP.slice(0,Math.max(0,G.rows-y-2)).forEach(function(p,i){ var t=wide?pad(p.pid,7)+" "+padr(p.u,10)+"  20   0 "+pad(p.v,5)+" "+pad(p.r,5)+" "+(i===0?"R":"S")+" "+pad(p.c.toFixed(1),5)+" "+pad(p.m.toFixed(1),4)+"  0:0"+(i%7)+"."+two((p.pid*7+sec)%60)+"  "+p.n:pad(p.pid,7)+" "+padr(p.u,9)+pad(p.c.toFixed(1),5)+" "+pad(p.m.toFixed(1),4)+" "+p.n;
          if(i===0) G.put(0,y+1,padr(t,G.cols).slice(0,G.cols),"#000000",false,"#5CE1E6"); else { G.put(0,y+1+i,t.slice(0,G.cols),"#F2F2F2"); if(p.u==="root") G.put(8,y+1+i,padr(p.u,wide?10:9),"#BDBDBD"); } });
        keys=wide?[["F1","Help  "],["F2","Setup "],["F3","Search"],["F4","Filter"],["F5","Tree  "],["F6","SortBy"],["F9","Kill  "],["F10","Quit  "]]:[["F1","Help "],["F9","Kill "],["F10","Quit "]];
        keys.forEach(function(k){ if(x+k[0].length+k[1].length>G.cols) return; G.put(x,G.rows-1,k[0],"#F2F2F2"); G.put(x+k[0].length,G.rows-1,k[1],"#000000",false,"#5CE1E6"); x+=k[0].length+k[1].length; }); }};
  }
};
var APPTXT={cmatrix:"Zeichen fallen von oben nach unten, wie im Film „Matrix“.",sl:"Eine Dampflok aus Textzeichen fährt von rechts nach links durch das Fenster.",htop:"htop zeigt live die Auslastung von Prozessor und Arbeitsspeicher und die laufenden Prozesse.",asciiquarium:"Ein Aquarium aus Textzeichen: Fische schwimmen durch das Fenster."};
function stopApp(quiet){
  if(!APP) return; var a=APP; APP=null;
  cancelAnimationFrame(a.raf); clearTimeout(a.tm); if(a.ro) a.ro.disconnect(); window.removeEventListener("resize",a.fit);
  if(a.el.parentNode) a.el.parentNode.removeChild(a.el);
  var w=root.querySelector(".tm-win"); if(w) w.classList.remove("tm-run");
  scroll(); if(!quiet) focus(true);
}
/* Tasten für das laufende Programm: gelten, solange der Fokus im Terminal oder nirgends liegt */
function appKey(e){
  var k=e.key, a=document.activeElement, t=e.target;
  if(!APP||location.hash.slice(1).split("?")[0]!=="terminal"||a&&a!==document.body&&!root.contains(a)||t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return false;
  if(k==="q"||k==="Q"||k==="Escape"||k==="F10"||(k==="c"||k==="C")&&e.ctrlKey){ e.preventDefault(); stopApp(); return true; }
  if(APP.el.contains(t)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&k.length===1&&k!==" ") e.preventDefault();
  return false;
}
function startApp(o){
  stopApp(true);
  var win=root.querySelector(".tm-win"), scr=root.querySelector("#tmScr"); if(!win||!scr||!SCREENS[o.n]) return;
  var cs=getComputedStyle(scr), bg=cs.backgroundColor, fs=parseFloat(cs.fontSize)||14, fam=cs.fontFamily, still=reduced(),
    el=document.createElement("div"), cv, ctx, G={cols:80,rows:24}, P, A={el:el}, cw=8, lh=18, ox=0, oy=0, dpr=1, last=0;
  o.st=st();
  el.className="tm-app"; el.tabIndex=0; el.setAttribute("role","group"); el.setAttribute("aria-label","Programm "+o.n+" läuft. Taste q beendet es.");
  el.innerHTML='<canvas role="img" aria-label="'+esc(APPTXT[o.n]||o.n)+'"></canvas><div class="tm-appbar" lang="de"><span><b>'+esc(o.n)+'</b> läuft. '+(still&&o.n!=="htop"?"Standbild, weil dein Gerät Bewegungen reduziert. ":"")+'Beenden: Taste <kbd>q</kbd> oder <kbd>Strg</kbd>+<kbd>C</kbd>.</span><button type="button" data-a="quit">Beenden (q)</button></div>';
  win.classList.add("tm-run"); win.appendChild(el); cv=el.firstChild; ctx=cv.getContext("2d");
  G.end=function(){ if(APP===A) stopApp(); };
  G.put=function(x,y,s,color,bold,back,holes){ var i, c; if(y<0||y>=G.rows) return; s=String(s);
    if(back){ i=Math.max(0,x); c=Math.min(G.cols,x+s.length); if(c>i){ ctx.fillStyle=back; ctx.fillRect(ox+i*cw,oy+y*lh,(c-i)*cw,lh); } }
    for(i=0;i<s.length;i++){ c=s.charAt(i); if(x+i<0||x+i>=G.cols) continue;
      if(!back&&(c!==" "||!holes)){ ctx.fillStyle=bg; ctx.fillRect(ox+(x+i)*cw,oy+y*lh,cw+0.6,lh); }
      if(c===" ") continue;
      ctx.font=(bold?"700 ":"500 ")+fs+"px "+fam; ctx.fillStyle=color||"#EEEEEC"; ctx.fillText(c,ox+(x+i)*cw,oy+y*lh+lh/2); } };
  function draw(){ ctx.setTransform(dpr,0,0,dpr,0,0); ctx.fillStyle=bg; ctx.fillRect(0,0,cv.width/dpr,cv.height/dpr); ctx.textBaseline="middle"; P.draw(); }
  A.fit=function(){ var w=cv.clientWidth, h=cv.clientHeight, c, r; if(!w||!h) return; dpr=Math.min(2,window.devicePixelRatio||1);
    cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr); ctx.font="500 "+fs+"px "+fam; cw=ctx.measureText("M").width||fs*0.6; lh=Math.round(fs*1.32);
    c=Math.max(20,Math.floor((w-12)/cw)); r=Math.max(8,Math.floor((h-8)/lh)); ox=Math.floor((w-c*cw)/2); oy=Math.floor((h-r*lh)/2);
    if(c!==G.cols||r!==G.rows||!P){ G.cols=c; G.rows=r; if(!P) P=SCREENS[o.n](G,o); else if(P.resize) P.resize(); if(still&&!P.calm){ for(var i=0;i<(P.still||0);i++) P.step(); } }
    draw(); };
  function loop(t){ if(APP!==A) return; A.raf=requestAnimationFrame(loop); if(t-last<1000/P.fps) return; last=t; P.step(); if(APP===A) draw(); }
  el.addEventListener("click",function(e){ if(e.target.closest("[data-a=quit]")){ e.stopPropagation(); stopApp(); } else el.focus({preventScroll:true}); });
  APP=A; A.fit();
  if(window.ResizeObserver){ A.ro=new ResizeObserver(function(){ if(APP===A) A.fit(); }); A.ro.observe(cv); } else window.addEventListener("resize",A.fit);
  if(!still||P.calm) A.raf=requestAnimationFrame(loop);
  el.focus({preventScroll:true});
}
function route(){ var q=(location.hash.split("?")[1]||"").toLowerCase(), k=q==="powershell"||q==="windows"||q==="ps"?"ps":q==="macos"||q==="mac"||q==="zsh"?"mac":q==="linux"||q==="bash"?"linux":""; if(k&&k!==sh){ choose(k,true); return true; } return false; }
var CSS="#tmApp .tm-tabs{margin:0 0 16px}#tmApp .tm-tabs small{font-weight:400;opacity:.8}#tmApp .tm-x{display:none;margin-left:auto}"
+"#tmApp .tm-win{border:1px solid var(--line);border-radius:12px;overflow:hidden;box-shadow:0 14px 40px rgba(0,0,0,.35)}"
+"#tmApp .tm-bar{display:flex;align-items:center;gap:12px;min-height:34px;padding:0 12px;background:#2B2B2B;color:#D5D5D5;font:500 13px/1 var(--body);white-space:nowrap;overflow:hidden}#tmApp .tm-bar #tmTitle{flex:1;overflow:hidden;text-overflow:ellipsis;text-align:center}"
+"#tmApp .tm-dots{display:none;gap:7px}#tmApp .tm-dots i{width:12px;height:12px;border-radius:50%;background:#FF5F57}#tmApp .tm-dots i+i{background:#FEBC2E}#tmApp .tm-dots i+i+i{background:#28C840}#tmApp .tm-ctl{letter-spacing:.2em;opacity:.8}"
+"#tmApp [data-sh=mac] .tm-dots{display:flex}#tmApp [data-sh=mac] .tm-ctl{visibility:hidden}#tmApp [data-sh=mac] .tm-bar{background:#3A3A3C}#tmApp [data-sh=ps] .tm-bar{background:#FFFFFF;color:#1B1B1B}#tmApp [data-sh=ps] #tmTitle{text-align:left}#tmApp [data-sh=linux] .tm-bar{background:#2C2C2C}"
+"#tmApp .tm-scr{height:min(52vh,460px);overflow:auto;padding:12px 14px;background:#300A24;color:#EEEEEC;font:500 14.5px/1.5 var(--mono,ui-monospace,Menlo,Consolas,monospace);white-space:pre-wrap;overflow-wrap:anywhere;cursor:text;--tp:#8AE234}"
+"#tmApp [data-sh=ps] .tm-scr{background:#012456;color:#EEEDF0;--tp:#EEEDF0}#tmApp [data-sh=mac] .tm-scr{background:#1E1E1E;color:#F2F2F2;--tp:#F2F2F2}"
+"#tmApp #tmLog>div{margin:0 0 6px;min-height:1.5em}#tmApp #tmLog b{font-weight:500;color:var(--tp)}#tmApp .tm-err{color:#FF8A80}#tmApp .tm-hint{color:#FFD27A;font-family:var(--body);white-space:normal}#tmApp .tm-ok{color:#7CE3A6;font-family:var(--body);font-weight:600;white-space:normal}"
+"#tmApp #tmF{display:flex;flex-wrap:wrap;align-items:center;gap:0;margin:0}#tmApp #tmF label{flex:none;max-width:100%;margin:0;color:var(--tp);font:inherit;font-weight:500;white-space:pre-wrap}"
+"#tmApp #tmF input{flex:1 1 120px;min-width:0;width:auto;min-height:32px;margin:0;padding:0;border:0;border-radius:0;background:transparent;color:inherit;font:500 16px/1.5 var(--mono,ui-monospace,Menlo,Consolas,monospace);caret-color:var(--tp)}#tmApp #tmF input:focus,#tmApp #tmF input:focus-visible{outline:0}#tmApp .tm-scr:focus-within{box-shadow:inset 0 0 0 2px var(--accent)}"
+"#tmApp #tmF button{flex:none;min-height:32px;margin-left:8px;padding:0 12px;border:1px solid rgba(255,255,255,.35);border-radius:8px;background:rgba(255,255,255,.08);color:inherit;font:500 13.5px var(--body);cursor:pointer}@media (pointer:fine){#tmApp #tmF button{display:none}}"
+"#tmApp .tm-keys{margin:12px 0 6px}#tmApp .tm-note{margin:0 0 18px}#tmApp .nk-fb code,#tmApp .tm-tbl code{font:500 14px var(--mono,monospace)}#tmApp .nk-fb code{padding:2px 7px;border-radius:6px;background:var(--bg)}"
+"#tmApp .tm-d{margin:0 0 12px;border:1px solid var(--line);border-radius:14px;background:var(--surface)}#tmApp .tm-d>summary{padding:14px 18px;font:600 17px/1.3 var(--display,var(--body));cursor:pointer}#tmApp .tm-d>summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:14px}#tmApp .tm-d>:not(summary){margin-left:18px;margin-right:18px}#tmApp .tm-d>:last-child{margin-bottom:18px}#tmApp .tm-d h3{margin-top:10px}"
+"#tmApp .tm-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:8px}#tmApp .tm-list button{display:flex;gap:10px;align-items:baseline;min-height:44px;padding:9px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--text);font:400 15px/1.4 var(--body);text-align:left;cursor:pointer}#tmApp .tm-list button:hover,#tmApp .tm-list button[aria-current]{border-color:var(--accent)}#tmApp .tm-list button:focus-visible,#tmApp .tm-cmd:focus-visible{outline:2px solid var(--accent);outline-offset:2px}#tmApp .tm-list i{flex:none;min-width:22px;font:600 14px var(--mono,monospace);font-style:normal;color:var(--ok)}"
+"#tmApp .tm-tbl{overflow-x:auto}#tmApp .tm-tbl table{width:100%;min-width:760px;border-collapse:collapse;font-size:14.5px}#tmApp .tm-tbl th,#tmApp .tm-tbl td{padding:7px 10px;border-top:1px solid var(--line);text-align:left;vertical-align:top}#tmApp .tm-tbl thead th{border-top:0;font-weight:600;color:var(--muted)}#tmApp .tm-tbl tbody th{font-weight:500}#tmApp .tm-tbl .on{background:var(--surface2)}#tmApp .tm-tbl thead .on{color:var(--accent)}#tmApp .tm-tbl code{color:var(--muted);overflow-wrap:anywhere}"
+"#tmApp .tm-cmd{padding:3px 8px;border:1px solid var(--line);border-radius:7px;background:var(--bg);color:var(--text);font:500 14px/1.4 var(--mono,monospace);text-align:left;overflow-wrap:anywhere;cursor:pointer}#tmApp .tm-cmd:hover{border-color:var(--accent)}"
+"#tmApp .tm-art{white-space:pre;overflow-x:auto;overflow-wrap:normal;line-height:1.25;padding-bottom:2px}#tmApp .tm-art b{color:inherit;font-weight:700}"
+"#tmApp .tm-app{display:flex;flex-direction:column;height:min(52vh,460px);background:#300A24;color:#EEEEEC;outline:0}#tmApp [data-sh=mac] .tm-app{background:#1E1E1E}#tmApp [data-sh=ps] .tm-app{background:#012456}#tmApp .tm-app:focus-visible{box-shadow:inset 0 0 0 2px var(--accent)}#tmApp .tm-app canvas{flex:1 1 0;display:block;width:100%;min-height:0;cursor:default}"
+"#tmApp .tm-appbar{flex:none;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;padding:7px 12px;background:rgba(0,0,0,.45);color:#FFD27A;font:500 13.5px/1.35 var(--body)}#tmApp .tm-appbar b{font-weight:700}#tmApp .tm-appbar kbd{padding:1px 6px;border:1px solid rgba(255,255,255,.4);border-radius:5px;font:600 12.5px var(--mono,monospace);color:#FFFFFF}#tmApp .tm-appbar button{min-height:36px;padding:0 14px;border:1px solid rgba(255,255,255,.45);border-radius:8px;background:rgba(255,255,255,.1);color:#FFFFFF;font:600 13.5px var(--body);cursor:pointer}#tmApp .tm-appbar button:hover{background:rgba(255,255,255,.2)}#tmApp .tm-appbar button:focus-visible{outline:2px solid #FFFFFF;outline-offset:2px}"
+"#tmApp .tm-run .tm-scr{display:none}#tmApp .tm-full .tm-app{flex:1 1 0;height:auto;min-height:0}"
+"html.tm-lock{overflow:hidden}#tmApp .tm-full{position:fixed;inset:0;z-index:8000;display:flex;flex-direction:column;margin:0;padding:14px;background:var(--bg);overflow:auto}#tmApp .tm-full .tm-x{display:inline-flex}#tmApp .tm-full .tm-tabs{margin-bottom:10px}#tmApp .tm-full #tmTask{margin-bottom:10px;padding:12px 16px}#tmApp .tm-full #tmTask h2{font-size:19px}#tmApp .tm-full .tm-win{flex:1 1 auto;display:flex;flex-direction:column;min-height:240px}#tmApp .tm-full .tm-scr{flex:1 1 0;height:auto;min-height:0;font-size:16px}#tmApp .tm-full .tm-d,#tmApp .tm-full .tm-note,#tmApp .tm-full .tm-fs{display:none}#tmApp .tm-full .tm-keys{margin:10px 0 0}"
+"@media (max-width:640px){#tmApp .tm-scr{font-size:13px;padding:10px}#tmApp .tm-tabs .nk-b{flex:1 1 30%;padding:9px 8px;flex-direction:column;gap:0}#tmApp .tm-ctl{display:none}}";
K.start("terminal",function(){
  root=document.getElementById("tmApp"); if(!root) return; root.innerHTML="<p>Das Terminal wird geladen …</p>";
  var s=document.createElement("style"); s.textContent=CSS; document.head.appendChild(s);
  K.json("terminal.json").then(function(d){ D=d; var q=K.get("tmSet1",{}); if(CFG[q.s]) sh=q.s;
    root.addEventListener("click",click);
    root.addEventListener("submit",function(e){ e.preventDefault(); var i=root.querySelector("#tmIn"), v=i.value; i.value=""; submit(v); focus(true); });
    root.addEventListener("keydown",function(e){ if(e.target.id!=="tmIn") return;
      if(e.key==="Tab"&&!e.shiftKey&&e.target.value){ e.preventDefault(); tabKey(); }
      else if(e.key==="ArrowUp"||e.key==="ArrowDown"){ e.preventDefault(); hist(e.key==="ArrowUp"?-1:1); }
      else if(e.key==="l"&&e.ctrlKey){ e.preventDefault(); st().log=[]; upd(); }
      else if(e.key==="c"&&e.ctrlKey&&!String(window.getSelection())&&e.target.selectionStart===e.target.selectionEnd){ e.preventDefault(); st().log.push([1,prompt(st()),e.target.value+"^C"]); e.target.value=""; upd(); } });
    document.addEventListener("keydown",function(e){ if(appKey(e)) return; if(e.key==="Escape"&&full&&location.hash.slice(1).split("?")[0]==="terminal") setFull(false); });
    window.addEventListener("hashchange",function(){ if(APP&&location.hash.slice(1).split("?")[0]!=="terminal") stopApp(true); if(full&&location.hash.slice(1).split("?")[0]!=="terminal") setFull(false); });
    if(!route()) choose(sh,true); }).catch(function(){ root.innerHTML="<p>Das Terminal konnte nicht geladen werden. Bitte lade die Seite neu.</p>"; });
},function(){ if(D) route(); });
})();
