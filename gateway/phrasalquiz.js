(function(){
"use strict";
/* Partikelverben-Quiz: Lückensatz-Spiel mit Multiple Choice auf der Seite #phrasal (Wurzel #xPQuiz, Klassen "pq-").
   Die Sätze werden zur Laufzeit aus phrasal.json erzeugt: [Phrasal Verb, Deutsch, Beispielsatz, Kategorie, deutscher Satz].
   Neue Einträge in phrasal.json erscheinen automatisch im Spiel. Das Verb wird im Satz in jeder Form (Grundform, -s, Past, Partizip, -ing)
   erkannt; die Ablenker werden in dieselbe Form gesetzt. Bei getrennten Verben (plug the cable into) gibt es zwei Lücken.
   Unregelmäßige Verben stehen in IR, Verben mit Konsonantenverdopplung in DBL_MULTI. Synonyme, die nicht zugleich Ablenker sein dürfen, stehen in SYN. */

/* ---------- Kern: Verbformen, Lückensätze, Ablenker ---------- */
var IR={
 write:["writes","wrote","written","writing"],build:["builds","built","built","building"],run:["runs","ran","run","running"],
 set:["sets","set","set","setting"],reset:["resets","reset","reset","resetting"],send:["sends","sent","sent","sending"],
 take:["takes","took","taken","taking"],give:["gives","gave","given","giving"],get:["gets","got","got","getting"],
 go:["goes","went","gone","going"],come:["comes","came","come","coming"],break:["breaks","broke","broken","breaking"],
 bring:["brings","brought","brought","bringing"],fall:["falls","fell","fallen","falling"],find:["finds","found","found","finding"],
 keep:["keeps","kept","kept","keeping"],let:["lets","let","let","letting"],make:["makes","made","made","making"],
 put:["puts","put","put","putting"],read:["reads","read","read","reading"],show:["shows","showed","shown","showing"],
 shut:["shuts","shut","shut","shutting"],speak:["speaks","spoke","spoken","speaking"],split:["splits","split","split","splitting"],
 think:["thinks","thought","thought","thinking"],throw:["throws","threw","thrown","throwing"],hold:["holds","held","held","holding"],
 draw:["draws","drew","drawn","drawing"],cut:["cuts","cut","cut","cutting"],lay:["lays","laid","laid","laying"],
 lead:["leads","led","led","leading"],leave:["leaves","left","left","leaving"],sit:["sits","sat","sat","sitting"],
 stand:["stands","stood","stood","standing"],sell:["sells","sold","sold","selling"],tell:["tells","told","told","telling"],
 pay:["pays","paid","paid","paying"],see:["sees","saw","seen","seeing"],do:["does","did","done","doing"],
 have:["has","had","had","having"],choose:["chooses","chose","chosen","choosing"],grow:["grows","grew","grown","growing"],
 know:["knows","knew","known","knowing"],lose:["loses","lost","lost","losing"],meet:["meets","met","met","meeting"],
 spend:["spends","spent","spent","spending"],wear:["wears","wore","worn","wearing"],win:["wins","won","won","winning"],
 undo:["undoes","undid","undone","undoing"],override:["overrides","overrode","overridden","overriding"],
 overwrite:["overwrites","overwrote","overwritten","overwriting"],rewrite:["rewrites","rewrote","rewritten","rewriting"],
 withdraw:["withdraws","withdrew","withdrawn","withdrawing"],hang:["hangs","hung","hung","hanging"],stick:["sticks","stuck","stuck","sticking"],
 rise:["rises","rose","risen","rising"],mean:["means","meant","meant","meaning"],feel:["feels","felt","felt","feeling"],
 deal:["deals","dealt","dealt","dealing"],hit:["hits","hit","hit","hitting"],shoot:["shoots","shot","shot","shooting"],
 spin:["spins","spun","spun","spinning"],strike:["strikes","struck","struck","striking"],tear:["tears","tore","torn","tearing"],
 wake:["wakes","woke","woken","waking"],steal:["steals","stole","stolen","stealing"],drive:["drives","drove","driven","driving"],
 eat:["eats","ate","eaten","eating"],fly:["flies","flew","flown","flying"],forget:["forgets","forgot","forgotten","forgetting"],
 freeze:["freezes","froze","frozen","freezing"],hide:["hides","hid","hidden","hiding"],quit:["quits","quit","quit","quitting"],
 sleep:["sleeps","slept","slept","sleeping"],slide:["slides","slid","slid","sliding"],sweep:["sweeps","swept","swept","sweeping"],
 blow:["blows","blew","blown","blowing"],catch:["catches","caught","caught","catching"],teach:["teaches","taught","taught","teaching"],
 understand:["understands","understood","understood","understanding"],buy:["buys","bought","bought","buying"],
 hear:["hears","heard","heard","hearing"],fit:["fits","fitted","fitted","fitting"],feed:["feeds","fed","fed","feeding"],
 rebuild:["rebuilds","rebuilt","rebuilt","rebuilding"],redo:["redoes","redid","redone","redoing"],begin:["begins","began","begun","beginning"],
 lend:["lends","lent","lent","lending"],pick:["picks","picked","picked","picking"],bind:["binds","bound","bound","binding"],
 lie:["lies","lay","lain","lying"],ring:["rings","rang","rung","ringing"],sink:["sinks","sank","sunk","sinking"],
 swim:["swims","swam","swum","swimming"],shrink:["shrinks","shrank","shrunk","shrinking"],bet:["bets","bet","bet","betting"],
 broadcast:["broadcasts","broadcast","broadcast","broadcasting"],mislead:["misleads","misled","misled","misleading"],
 beat:["beats","beat","beaten","beating"],bear:["bears","bore","borne","bearing"],seek:["seeks","sought","sought","seeking"],
 upset:["upsets","upset","upset","upsetting"],cost:["costs","cost","cost","costing"],hurt:["hurts","hurt","hurt","hurting"],
 burn:["burns","burned","burned","burning"],light:["lights","lit","lit","lighting"],ride:["rides","rode","ridden","riding"],
 arise:["arises","arose","arisen","arising"],bid:["bids","bid","bid","bidding"],cast:["casts","cast","cast","casting"],dig:["digs","dug","dug","digging"],
 speed:["speeds","sped","sped","speeding"],spit:["spits","spat","spat","spitting"],spread:["spreads","spread","spread","spreading"],wind:["winds","wound","wound","winding"]
};
var DBL_MULTI=["commit","transmit","submit","permit","admit","control","refer","prefer","forget","regret","occur","unplug","unzip","unpin","unwrap","unmap","debug","transfer","outrun","overrun","rerun","beginning","equip","patch0","format","handicap0","target0","offset0","omit","remit","compel","propel","expel","excel","label","model","cancel","travel","level","channel","tunnel","signal","panel","fuel","quarrel"];
var BR_L=["label","model","cancel","travel","level","channel","tunnel","signal","panel","fuel"]; /* amerikanisch: nur ein l, kein Verdoppeln */
function doubles(b){
  if(BR_L.indexOf(b)>-1) return false;
  if(DBL_MULTI.indexOf(b)>-1) return true;
  return /^[^aeiou]*[aeiou][bdgmnprt]$/.test(b);
}
function regular(b,dbl){
  var cy=/[^aeiou]y$/.test(b), s, p, g;
  if(/(s|x|z|ch|sh|o)$/.test(b)) s=b+"es"; else if(cy) s=b.slice(0,-1)+"ies"; else s=b+"s";
  if(dbl){ p=b+b.slice(-1)+"ed"; g=b+b.slice(-1)+"ing"; }
  else{
    if(/e$/.test(b)) p=b+"d"; else if(cy) p=b.slice(0,-1)+"ied"; else p=b+"ed";
    if(/ie$/.test(b)) g=b.slice(0,-2)+"ying"; else if(/[^e]e$/.test(b)) g=b.slice(0,-1)+"ing"; else g=b+"ing";
  }
  return [s,p,p,g];
}
function formsOf(b,alt){
  if(IR[b]) return [b].concat(IR[b]);
  var d=doubles(b); if(alt) d=!d;
  return [b].concat(regular(b,d));
}
var FORM_NAME=["Grundform","3. Person (he/she/it)","Past","Partizip","-ing-Form"];
function rx(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); }
function wre(s){ return new RegExp("\\b"+rx(s)+"\\b","i"); }

/* Sucht das Phrasal Verb im Beispielsatz. Liefert {pre,a,mid,b,post,idx,k,upper} oder null.
   a = erster Teil (Verb + ggf. Partikel), b = abgetrennter zweiter Teil (Partikel/Präposition) oder "". */
function analyse(x){
  var v=x[0].trim(), ex=x[2];
  if(/[()\/…+]/.test(v)) return null;
  var parts=v.split(/\s+/), head=parts[0], rest=parts.slice(1);
  for(var alt=0;alt<2;alt++){
    var F=formsOf(head,!!alt);
    for(var k=rest.length;k>=0;k--){
      for(var i=0;i<5;i++){
        var A=[F[i]].concat(rest.slice(0,k)).join(" "), B=rest.slice(k).join(" ");
        var m=wre(A).exec(ex); if(!m) continue;
        var end=m.index+m[0].length;
        if(!B){ if(k<rest.length) continue;
          return {pre:ex.slice(0,m.index),a:m[0],mid:"",b:"",post:ex.slice(end),idx:i,k:k,upper:/[A-Z]/.test(m[0].charAt(0))}; }
        var tail=ex.slice(end), m2=wre(B).exec(tail);
        if(!m2) continue;
        var mid=tail.slice(0,m2.index);
        if(!/^\s+\S/.test(mid)||mid.trim().split(/\s+/).length>6) continue;
        if(/[.!?;]/.test(mid)) continue;
        return {pre:ex.slice(0,m.index),a:m[0],mid:mid,b:m2[0],post:tail.slice(m2.index+m2[0].length),idx:i,k:k,upper:/[A-Z]/.test(m[0].charAt(0))};
      }
    }
  }
  return null;
}
/* Form eines (anderen) Phrasal Verbs mit gleicher Verbform und gleicher Aufteilung */
function shape(x,idx,k,disc,upper){
  var parts=x[0].trim().split(/\s+/), head=parts[0], rest=parts.slice(1), f=formsOf(head)[idx];
  var a,b="";
  if(disc){ var kk=Math.min(k,Math.max(0,rest.length-1)); a=[f].concat(rest.slice(0,kk)).join(" "); b=rest.slice(kk).join(" "); }
  else a=[f].concat(rest).join(" ");
  if(upper) a=a.charAt(0).toUpperCase()+a.slice(1);
  return {a:a,b:b};
}
var STOP={"sich":1,"etwas":1,"jemanden":1,"jemandem":1,"jdn":1,"jdm":1,"ein":1,"eine":1,"einen":1,"einem":1,"einer":1,"den":1,"dem":1,"der":1,"die":1,"das":1,"mit":1,"von":1,"für":1,"auf":1,"aus":1,"nach":1,"zum":1,"zur":1,"und":1,"oder":1,"nicht":1,"wieder":1};
function stems(de){
  var o={}; String(de||"").toLowerCase().split(/[^a-zäöüß]+/).forEach(function(w){ if(w.length>=4&&!STOP[w]) o[w.slice(0,5)]=1; });
  return o;
}
function overlap(a,b){ for(var k in a) if(b[k]) return true; return false; }
var SYN=[
 ["turn on","switch on","power on","power up","boot up","start up","fire up","spin up","bring up","kick off"],
 ["turn off","switch off","power off","power down","shut down","shut off","close down","take down"],
 ["log in","sign in","log on","sign on"],["log out","sign out","log off","sign off"],
 ["hook up","plug in","wire up","connect","hook up to","plug into","link up","tie into","link to"],
 ["set up","configure","install","put in","fit out","kit out"],["fill in","fill out"],["write down","note down","jot down","take down","type up","write up"],
 ["hand in","turn in","send in","submit","hand over","hand off","hand off to","hand back","hand back to","turn over to","pass on","pass to","pass on to"],
 ["find out","figure out","work out","sort out","look into","check out","read up on","look up"],
 ["back up","save","copy over","back out"],["clean up","tidy up","clear up","wipe out","clear out","clean out","wipe off","wipe down"],
 ["come up with","think up","dream up","make up"],["sign up","register","enroll","opt in","sign up for","sign on"],
 ["call off","cancel","scrap","drop","pull out","back out"],["put off","hold off","hold up","push back","set back","delay"],
 ["wrap up","round off","finish up","sum up","close out","tie up","finish off","round up"],
 ["roll back","revert","go back","change back","switch back","set back","fall back"],["scale up","ramp up","speed up","beef up","build up","step up"],
 ["scale down","ramp down","wind down","cut back","slow down","dial down","turn down","tone down"],["tear down","take down","break down","knock down","pull down"],
 ["carry out","run through","go through","work through","walk through","talk through","step through"],["rule out","exclude","leave out","drop out"],
 ["bring up","raise","come up","pop up","show up","turn up","crop up"],["look for","search for","hunt for","check for"],["pick up","take up","take on","pick up on"],
 ["send out","send off","mail out","hand out","give out","pass out","roll out","push out","put out","dish out"],["cut off","cut out","block off","shut out","close off","seal off","lock out"],
 ["open up","open","unlock","free up","clear up","unblock"],["go over","look over","read through","run through","check over","go through","read over","skim through"],
 ["break in","break into","hack into","get into","tap into","log into"],["keep up","keep on","carry on","go on","hold on","stay on"],["plug in","power up","charge up"],
 ["move over","move to","migrate to","move off","switch over","shift over","port over","cut over"],["copy over","move over","paste in","drag onto","drop into"],
 ["get back","come back","call back","hear back","write back","reply to","ring back","ping back","bounce back","phone back","check back","circle back","follow up"],
 ["follow up","follow through","chase up","chase down","check in","touch base"],["pull from","read from","import from","load from","take from","fetch from","grab from","restore from","download from"],
 ["push to","upload to","export to","post to","send to","write to","deploy to","ship to","roll out to","forward to","route to","redirect to","append to","add to","attach to","assign to","map to","link to"],
 ["delete from","remove from","drop from","take off","wipe off","delete off","strip off","clear from","pull from"],["split into","break down into","break into","divide into","break up","split up","carve up","chop up"],
 ["merge into","fold into","roll up into","convert into","turn into","load into","insert into","dump into","pipe into","key into","feed into","tie into","tie back to","wrap in"],
 ["sort by","group by","filter by","order by","mark as","tag with","reword as","run as","order from","bill to","book to","check against","run against","log against","set against","reconcile with","sync with","pair with","check with"],
 ["take apart","pull apart","break apart","tear apart","strip down","take to pieces"],["put together","piece together","pull together","throw together","build up","line up","assemble","put up","set up"],
 ["buy out","buy in","buy up","pay off","sell off","sell out","shell out","cash out"],["get along with","work with","team up with","pair up with","partner with","liaise with"],
 ["show around","walk through","talk through","run through","guide through"],["bounce off","run by","float by","pass by","check with","clear with"],
 ["let in","allow through","let through","allow in","let out"],["hand out","hand over","hand off","give out","pass along","pass on","pass around","pass up","pass to"],["sort through","sort out","work through","go through","look through","read through","comb through","wade through","sift through","filter out","pick out"],
 ["take offline","bring online","put online","go live","switch off","shut down"],["bring online","bring up","take online","put online","spin up"],
 /* Ergänzt am 2.1.2027 nach Durchsicht aller 719 Einträge: Verben, die zum selben deutschen Satz passen könnten. */
 ["break down","go down","give out","pack up","burn out","drop out","cut out","blow up","fall apart","go wrong","act up","short out","freeze up","lock up","mess up"],
 ["eat up","take up","fill up","max out","tie up","bog down"],
 ["power down","shut down","wind down","spin down","take down","bring down","ramp down","tear down","turn off","switch off","power off","shut off","kill off","close down","take offline"],
 ["throttle down","throttle back","dial down","dial back","scale back","ramp down","slow down","cut back on","cut down on","scale down","cut down","tone down","ease off","scale in","back off"],
 ["boot up","start up","power up","spin up","bring back up","fire up","bring online","stand up","turn on","switch on","kick in","ramp up","go live","kick off","come back up","set up"],
 ["hand out","assign out","lease out","fan out","spread out","send out","assign to","pass around"],
 ["filter out","screen out","weed out","sift through","strip out","strip away","pick out","sort through","rule out","clean up"],
 ["look through","search through","scan through","sift through","dig through","go through","read through","look over","go over","run through","check over","page through","scroll through","sort through","work through","crunch through","step through","talk through","click through","swipe through"],
 ["look for","scan for","check for","grep for","watch for","look out for","watch out for","ask for","track down"],
 ["track down","sniff out","dig up","find out","figure out","zero in on","narrow down","trace back","dig into","look into","pick up on","drill down","zoom in on","work out","sort out","pick up"],
 ["sort out","fix up","clear up","iron out","put right","work out","figure out","patch up","deal with","get around","work around"],
 ["put off","push back","hold off on","hold up","set back","roll over","slow down"],
 ["bring forward","pull forward","put forward","move up"],
 ["carry on","press ahead","move on","follow through","keep up","go through"],
 ["take on","take over","carry over","pull in","take in","fill in for","cover for"],
 ["pass on","pass along","send on","forward on","pass down","pass around","hand over","hand off to","hand back","hand back to","pass to","send over","send across","forward to","send out","send off","turn over to","hand in","turn in","send back","pass in"],
 ["send out","send off","send over","send across","send on","ship out","fire off","push out","roll out","forward on"],
 ["copy over","copy across","move over","carry over","carry forward","send across","send over","transfer to","migrate to","move to","upload to","push to"],
 ["write down","note down","jot down","write up","type up","type in","key in","draw up","write out"],
 ["type in","key in","fill in","fill out","scan in","read in","key into"],
 ["print out","print off","write out","dump out","spit out","list out","read out","churn out","hand out"],
 ["bring up","pull up","call up","open up","load up"],
 ["wipe out","wipe clean","delete from","delete off","strip out","strip away","clean up","clear out","drop from","take off","dispose of","tidy up","wipe down","dust off","blow out","pull out","phase out"],
 ["mask out","black out","strip out","strip away","filter out"],
 ["block off","close off","seal off","shut off","cut off","fence off","wall off","lock down","lock out","shut out","keep out","kick out","screen out","isolate from","filter out","partition off","lock away","split off"],
 ["fend off","ward off","head off","guard against","block off","keep out","shut out"],
 ["slot in","push in","snap in","screw in","pop in","clip on","swap in","fit in","slide in","plug in","patch in","build in","lock into","mount on","solder on"],
 ["pull out","slide out","take out","swap out","unplug","take apart"],
 ["hook up","link up","wire up","cable up","plug in","patch in","hop on","dial in","sync up","pair up"],
 ["log in","log on","sign in","sign up","dial in","hop on","check in","log back in","get in"],
 ["hook up to","plug into","pair with","link to","reconnect to","sync with","tap into","ssh into","hook into","tie into","tie in with","attach to","lock into"],
 ["set up","put in place","stand up","bring online","roll out","phase in","build out","put together","build up","lay out","hack together","code up","wire up","cable up"],
 ["sum up","roll up","roll up into","wrap up","round out","pull together","pool together","bundle up","batch up","merge into","add up"],
 ["plan out","map out","lay out","sketch out","draw up","mock up","set out","flesh out","write up","work out"],
 ["size up","weigh up","work out","plan out","check out"],
 ["break up","split up","chop up","carve up","break apart","take apart","break down into","split into","split off","carve out","partition off"],
 ["set aside","carve out","free up","partition off","hold back","hold on to"],
 ["pop up","come up","crop up","show up","turn up","come through","drop down","slide in","fade in"],
 ["drop by","stop by","come over","check in","turn up"],
 ["reach out","reach out to","get in touch with","check in with","touch base with","get back to","follow up","follow up on","chase up","circle back","hear back","call back","check up on","call in","check in","come back with","reply to"],
 ["check on","check up on","check over","look after","look into","check out","look over","follow up on","keep an eye on"],
 ["pitch in","chip in","help out","step in","join in","chime in","team up","pair up","swarm on","take part in"],
 ["speak up","weigh in","chime in","cut in","point out","call out","flag up","report on","tip off","bring up","report to"],
 ["hold on","bear with","stand by","back off","hold off on"],
 ["depend on","rely on","count on","lean on","fall back on","build on"],
 ["opt for","go with","settle on","decide on","agree on","go for","vote on"],
 ["apply for","bid for","go for","look for"],
 ["bring about","lead to","result in","set off","kick off"],
 ["stem from","arise from","trace back","tie back to"],
 ["come to","add up to","add up"],
 ["bill for","charge for","bill to","book to","price in","factor in","mark up"],
 ["factor in","price in","plan for","build in"],
 ["keep an eye on","keep track of","watch for","look out for","watch out for","stay on top of","check on","look after","alert on"],
 ["comply with","stick to","abide by","hold to","live up to"],
 ["bail out","break out of","get out of","back out","back out of","drop out of","opt out","opt out of","give up","step out","call off"],
 ["turn down","pass up","kick back","opt out","give up","send back"],
 ["fall back on","fall back to","revert to","roll back","fail back","reset to","go back","switch to","flip over to","switch over to","restore from","come back","start over","back out"],
 ["cut over","fail over","switch over","switch over to","flip over to","switch to","migrate to","move over","move into","roam between"],
 ["loop through","iterate over","step through","go through","run through","work through"],
 ["pass through","flow through","go through","tunnel through","route through","slip through","fall through","run through","come through","loop through","get through"],
 ["scale up","scale out","step up","ramp up","speed up","build up","build out","branch out","tighten up","bump up","dial up","tune up","polish up","charge up"],
 ["polish up","tune up","brush up on","patch up","clean up","tidy up","fix up","round out"],
 ["add to","append to","attach to","tack on","add on","merge in","pull in","build in","work in","build into","insert into","load into","feed into","hook into","throw in","merge into","tie into"],
 ["loop in","bring in","rope in","call in","cc in","copy in"],
 ["pay up","settle up","pay off","write off","net off","set against","take off"],
 ["close out","wrap up","tie off","round off","sum up","sign off","knock out","work off","work through","check off","close down"],
 ["come due","fall due","run for"],
 ["fall behind","lag behind","fall short of","set back","slow down"],
 ["drop to","fall below","come in under","fall short of","go down","spin down"],
 ["go above","run over","go over"],
 ["run out of","run low on"],
 ["win over","buy into","catch on","talk up"],
 ["show off","demo to","play up","talk up","show around","stand out","lead with"],
 ["run on","run off","boot from","build on"],
 ["sign off on","clear for","release to","sign off","consent to","agree on"],
 ["open up","let in","allow through","free up"],
 ["map to","map onto","point to","point at","refer to","link to","assign to","attach to","tie back to","tie into"],
 ["convert into","cast to","map to","map onto","reword as"],
 ["run against","check against","reconcile with","match up","sync up","line up with","line up","sync with","set against"],
 ["work up to","move up","move into","grow into","retrain as","switch to"],
 ["read up on","brush up on","catch up on","catch up","look up"],
 ["heat up","charge up","power up","ramp up"],
 ["charge up","load up","top up","fill up","stock up on"],
 ["buy in","buy out","stock up on","order from","merge with","take on"],
 ["play around with","try out","run through","check out"],
 ["talk over","talk through","go over","bounce off","run by","go through"],
 ["break into","hack into","get in","tap into","ssh into","boot into","drop into","step into"],
 ["start out","start up","kick off","start over","settle in"],
 ["wear out","run down","burn out","break down","fall apart"],
 ["install on","image onto","install over","load into","deploy to","roll out to","push to"],
 ["deploy to","roll out to","push out","roll out","ship to","release to","ship out","push to"],
 ["assign to","assign out","tie into","pass to","hand off to","route to","forward to","outsource to","turn over to","transfer to"],
 ["end up","turn out"],
 ["scroll down","scroll up","scroll back","scroll through","pull down","zoom in","zoom out"],
 ["click on","tap on","hover over","drag onto"],
 ["write to","read from","write back","pull from","read in","feed into","write over","load into"],
 ["pick up","take in","read in","pick up on"],
 ["tag with","mark as","log against","flag up","mark down"],
 ["fall into","fall under"],["read back","repeat back"],["send back","feed back","hand back","write back"]
];
var SYNI={};
SYN.forEach(function(g,gi){ g.forEach(function(s){ (SYNI[s]=SYNI[s]||[]).push(gi); }); });
function synClash(a,b){
  var A=SYNI[a.toLowerCase()],B=SYNI[b.toLowerCase()]; if(!A||!B) return false;
  for(var i=0;i<A.length;i++) if(B.indexOf(A[i])>-1) return true; return false;
}
function words(s){ return s.toLowerCase().trim().split(/\s+/); }
function prefixClash(a,b){ var A=words(a),B=words(b),n=Math.min(A.length,B.length); for(var i=0;i<n;i++) if(A[i]!==B[i]) return false; return true; }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)),t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
var ST_CACHE={};
function stemsOf(x){ return ST_CACHE[x[0]]||(ST_CACHE[x[0]]=stems(x[1])); }

/* baut eine Frage: item = {x,an}; pool = alle items; liefert {item,opts,ans,...} */
function makeQ(item,pool){
  var x=item.x, an=item.an, disc=!!an.b, ansS={a:an.a,b:an.b};
  var lab=function(s){ return disc?(s.a+" … "+s.b):s.a; };
  var ansLab=lab(ansS), aw=x[0].toLowerCase(), ah=aw.split(" ")[0], ap=aw.split(" ").slice(-1)[0], as=stemsOf(x);
  var bad=[];
  var cand=pool.filter(function(o){
    var y=o.x; if(y[0]===x[0]) return false;
    var yw=y[0].toLowerCase();
    if(prefixClash(aw,yw)) return false;
    if(synClash(aw,yw)) return false;
    if(overlap(as,stemsOf(y))) return false;
    if(disc&&y[0].trim().split(/\s+/).length<2) return false;
    return true;
  });
  var nw=aw.split(" ").length, sameLen=cand.filter(function(o){ return o.x[0].trim().split(/\s+/).length===nw; });
  if(sameLen.length>=8) cand=sameLen;
  var sameHead=cand.filter(function(o){ return o.x[0].toLowerCase().split(" ")[0]===ah; });
  var samePart=cand.filter(function(o){ var w=o.x[0].toLowerCase().split(" "); return w.length>1&&w[w.length-1]===ap&&w[0]!==ah; });
  var sameCat=cand.filter(function(o){ return o.x[3]===x[3]; });
  var seen={}; seen[ansLab.toLowerCase()]=1; var out=[];
  function take(list,n){
    shuffle(list).forEach(function(o){
      if(out.length>=3||n<=0) return;
      var s=shape(o.x,an.idx,an.k,disc,an.upper), l=lab(s);
      if(seen[l.toLowerCase()]) return;
      seen[l.toLowerCase()]=1; out.push({x:o.x,a:s.a,b:s.b,label:l}); n--;
    });
  }
  take(sameHead,1); take(samePart,1); take(sameCat,3-out.length); take(cand,3-out.length);
  if(out.length<3) return null;
  var opts=shuffle(out.concat([{x:x,a:an.a,b:an.b,label:ansLab,ok:true}]));
  return {item:item,opts:opts,disc:disc};
}
function buildItems(data){
  var items=[]; data.forEach(function(x){ var an=analyse(x); if(an) items.push({x:x,an:an}); });
  return items;
}

/* ---------- Spiel-Oberfläche ---------- */
var ROOT_ID="xPQuiz", ROUTE="phrasal", SET_KEY="pqSet1", PROG_KEY="pqProg1";
var LEVELS=[[0,"Trainee"],[600,"Junior Admin"],[1800,"Admin"],[3600,"Senior Admin"],[6000,"Tech Lead"],[9000,"Phrasal Architect"],[13000,"Phrasal Master"]];
var S={cat:"all",count:10,help:"de",timer:0,sound:false};
var P={v:1,xp:0,best:0,rounds:0,c:{},i:{},fl:[]};
var items=[], cats=[], catN={}, root=null, built=false, loading=false, R=null, isFull=false, AC=null, tmr=0;
var el={}, FX={c:null,ctx:null,p:[],raf:0}, FXC=["#00B2CA","#3DDC97","#FFD166","#E8F0F5","#7AE7F5"];
var LETTERS=["A","B","C","D"];

function esc(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function reduced(){ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
function load(k){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch(e){ return null; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function nf(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
function level(xp){ var i=0; for(var k=0;k<LEVELS.length;k++) if(xp>=LEVELS[k][0]) i=k; var nx=LEVELS[i+1]; return {i:i,name:LEVELS[i][1],from:LEVELS[i][0],next:nx?nx[0]:null}; }
function catLabel(c){ if(c==="all") return "Alle Lernfelder und Themen gemischt"; return c; }

var CSS=""
+"#xPQuiz{--pq-bad:#FF7A7A;--pq-gold:#FFD166;margin-top:22px}"
+"#xPQuiz .pq-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;margin-top:16px}"
+"#xPQuiz .pq-set{display:grid;gap:14px;min-width:0}"
+"#xPQuiz .pq-row{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:flex-end;min-width:0}"
+"#xPQuiz .pq-f{display:flex;flex-direction:column;gap:6px;min-width:0;max-width:100%}"
+"#xPQuiz .pq-lab{font:600 12px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}"
+"#xPQuiz select.pq-sel{font:400 15px var(--body);min-height:44px;width:420px;max-width:100%;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text)}"
+"#xPQuiz select.pq-sel.pq-main{border:2px solid var(--accent);font-weight:600}"
+"#xPQuiz .pq-seg{display:inline-flex;flex-wrap:wrap;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:3px;gap:2px}"
+"#xPQuiz .pq-seg button{font:500 13.5px var(--body);min-height:36px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}"
+"#xPQuiz .pq-seg button:hover{color:var(--text)}"
+"#xPQuiz .pq-seg button[aria-pressed=true]{background:var(--surface2);color:var(--text);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xPQuiz .pq-btn{font:500 13.5px var(--body);min-height:36px;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:var(--surface2);color:var(--text);cursor:pointer}"
+"#xPQuiz .pq-btn:hover{border-color:var(--accent)}"
+"#xPQuiz .pq-btn[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}"
+"#xPQuiz .pq-btn.pq-go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600;min-height:46px;padding:0 22px;font-size:15.5px}"
+"#xPQuiz .pq-btn.pq-go:hover{filter:brightness(1.08)}"
+"#xPQuiz .pq-btn:disabled{opacity:.45;cursor:default}"
+"#xPQuiz .pq-info{margin:0;font-size:13.5px;color:var(--muted)}#xPQuiz .pq-info b{color:var(--text);font-weight:600}"
+"#xPQuiz h3.pq-h3{font:600 14px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:22px 0 8px}"
+"#xPQuiz .pq-arena{position:relative;scroll-margin-top:84px}"
+"#xPQuiz .pq-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}"
+"#xPQuiz .pq-stage{position:relative;padding:18px 16px 16px;background:var(--surface);border:1px solid var(--line);border-radius:14px;min-height:260px}"
+"#xPQuiz .pq-start{text-align:center;padding:22px 10px}"
+"#xPQuiz .pq-start h2{font:700 clamp(24px,4.6vw,38px)/1.1 var(--display);margin:0 0 8px;letter-spacing:.01em}"
+"#xPQuiz .pq-start h2 span{color:var(--accent);text-shadow:0 0 22px rgba(0,178,202,.45)}"
+"#xPQuiz .pq-start p{margin:0 auto 16px;max-width:64ch;color:var(--muted);font-size:15px}"
+"#xPQuiz .pq-start p b{color:var(--text)}"
+"#xPQuiz .pq-demo{max-width:640px;margin:0 auto 18px;text-align:left;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line)}"
+"#xPQuiz .pq-demo .pq-sent{font-size:clamp(16px,2.4vw,20px)}"
+"#xPQuiz .pq-demo .pq-opts{margin-top:10px;grid-template-columns:repeat(2,minmax(0,1fr))}"
+"#xPQuiz .pq-top{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}"
+"#xPQuiz .pq-badge{font:600 12.5px var(--mono);padding:5px 10px;border-radius:999px;border:1px solid var(--accent);color:var(--accent);white-space:nowrap}"
+"#xPQuiz .pq-badge.pq-lf{border-color:var(--line);color:var(--muted);white-space:normal}"
+"#xPQuiz .pq-prog{font:500 13px var(--mono);color:var(--muted);white-space:nowrap}"
+"#xPQuiz .pq-bar{flex:1 1 120px;height:6px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;min-width:80px}"
+"#xPQuiz .pq-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .3s}"
+"#xPQuiz .pq-tools{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}"
+"#xPQuiz .pq-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px}"
+"#xPQuiz .pq-stat{padding:9px 8px;border-radius:12px;background:var(--bg);border:1px solid var(--line);text-align:center;min-width:0}"
+"#xPQuiz .pq-stat b{display:block;font:500 clamp(20px,4.2vw,28px)/1.1 var(--mono);color:var(--accent);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
+"#xPQuiz .pq-stat span{display:block;margin-top:4px;font-size:12.5px;color:var(--muted)}"
+"#xPQuiz .pq-stat.pq-hot{border-color:var(--pq-gold)}#xPQuiz .pq-stat.pq-hot b{color:var(--pq-gold)}"
+"#xPQuiz .pq-stat.pq-bump b{animation:pqBump .35s ease-out}"
+"#xPQuiz .pq-task{margin:16px 0 8px;font-size:15px;color:var(--muted)}#xPQuiz .pq-task b{color:var(--text)}"
+"#xPQuiz .pq-tbar{height:5px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;margin:0 0 10px}#xPQuiz .pq-tbar i{display:block;height:100%;width:100%;background:var(--pq-gold)}"
+"#xPQuiz .pq-q{padding:16px 16px 14px;border-radius:12px;background:var(--bg);border:2px solid var(--accent);box-shadow:0 0 26px rgba(0,178,202,.14)}"
+"#xPQuiz .pq-q.pq-good{border-color:var(--ok);box-shadow:0 0 26px rgba(61,220,151,.2)}#xPQuiz .pq-q.pq-miss{border-color:var(--pq-bad);box-shadow:none}#xPQuiz .pq-q.pq-win{animation:pqWin .6s ease-out}#xPQuiz .pq-q.pq-shake{animation:pqShake .25s}"
+"#xPQuiz .pq-sent{font:500 clamp(18px,2.8vw,24px)/1.65 var(--mono);color:var(--text);overflow-wrap:anywhere}"
+"#xPQuiz .pq-gap{display:inline-block;min-width:4.2em;padding:0 .3em;margin:0 .1em;border-bottom:3px dashed var(--accent);color:transparent;text-align:center;vertical-align:baseline;user-select:none}"
+"#xPQuiz .pq-gap.pq-g2{min-width:2.4em}"
+"#xPQuiz .pq-gap.pq-fill{color:var(--ok);border-bottom:3px solid var(--ok);font-weight:500;user-select:text}"
+"#xPQuiz .pq-gap.pq-fillbad{color:var(--pq-bad);border-bottom-color:var(--pq-bad);text-decoration:line-through}"
+"#xPQuiz .pq-de{margin:10px 0 0;font-size:15px;color:var(--muted)}#xPQuiz .pq-de b{color:var(--text);font-weight:500}"
+"#xPQuiz .pq-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}"
+"#xPQuiz .pq-opt{display:flex;align-items:center;gap:12px;min-height:54px;padding:8px 14px;text-align:left;border-radius:12px;border:1px solid var(--line);border-bottom-width:3px;background:var(--surface2);color:var(--text);cursor:pointer;font:500 clamp(16px,2.3vw,19px)/1.3 var(--mono);min-width:0;overflow-wrap:anywhere}"
+"#xPQuiz .pq-opt kbd{flex:0 0 28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:var(--bg);border:1px solid var(--line);font:600 13px var(--mono);color:var(--accent)}"
+"#xPQuiz button.pq-opt:hover:not([disabled]){border-color:var(--accent);background:#1b2c3b}"
+"#xPQuiz .pq-opt.pq-ok{border-color:var(--ok);background:rgba(61,220,151,.12)}#xPQuiz .pq-opt.pq-ok kbd{background:var(--ok);color:#052014;border-color:var(--ok)}"
+"#xPQuiz .pq-opt.pq-bad{border-color:var(--pq-bad);background:rgba(255,122,122,.12)}#xPQuiz .pq-opt.pq-bad kbd{background:var(--pq-bad);color:#2a0808;border-color:var(--pq-bad)}"
+"#xPQuiz .pq-opt.pq-dim{opacity:.4}#xPQuiz .pq-opt.pq-gone{display:none}"
+"#xPQuiz .pq-opt[disabled]{cursor:default}"
+"#xPQuiz .pq-acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}"
+"#xPQuiz .pq-link{background:none;border:0;padding:6px 4px;margin-top:4px;color:var(--accent);font:500 14px var(--body);text-decoration:underline;text-underline-offset:3px;cursor:pointer}"
+"#xPQuiz .pq-fb{margin-top:14px;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line);border-left:4px solid var(--ok)}"
+"#xPQuiz .pq-fb.pq-bad{border-left-color:var(--pq-bad)}"
+"#xPQuiz .pq-fb h3{margin:0 0 6px;font:700 clamp(18px,3vw,22px) var(--display);color:var(--ok)}#xPQuiz .pq-fb.pq-bad h3{color:var(--pq-bad)}"
+"#xPQuiz .pq-fb h3 small{font:600 .62em var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-left:10px}"
+"#xPQuiz .pq-fb p{margin:6px 0 0;font-size:15px}"
+"#xPQuiz .pq-fb .pq-k{display:inline-block;min-width:150px;font:600 12px var(--display);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}"
+"#xPQuiz .pq-m{font-family:var(--mono);overflow-wrap:anywhere}#xPQuiz .pq-fb .pq-x{color:var(--pq-bad);text-decoration:underline wavy;text-underline-offset:3px}#xPQuiz .pq-fb .pq-y{color:var(--ok);font-weight:600}"
+"#xPQuiz .pq-next{margin:12px 0 0;font-size:13px;color:var(--muted)}#xPQuiz .pq-next kbd,#xPQuiz .pq-keys kbd{font:500 12px var(--mono);padding:2px 6px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--text)}"
+"#xPQuiz .pq-keys{margin:12px 0 0;font-size:12.5px;color:var(--muted)}"
+"#xPQuiz .pq-float{position:absolute;right:16px;top:-8px;z-index:3;pointer-events:none;white-space:nowrap;font:700 clamp(20px,3.6vw,30px) var(--display);color:var(--pq-gold);text-shadow:0 0 18px rgba(255,209,102,.55);animation:pqFloat 1.1s ease-out forwards}"
+"#xPQuiz .pq-float small{font:600 .55em var(--display);letter-spacing:.12em;color:var(--ok);margin-left:.6em}"
+"#xPQuiz .pq-res h2{font:700 clamp(22px,4vw,32px)/1.15 var(--display);margin:0 0 6px}#xPQuiz .pq-res h2 span{color:var(--accent)}"
+"#xPQuiz .pq-msg{margin:0 0 14px;font-size:16px;max-width:70ch}"
+"#xPQuiz .pq-big{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}"
+"#xPQuiz .pq-xp{margin-top:16px}#xPQuiz .pq-pbar{height:10px;margin:8px 0;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden}"
+"#xPQuiz .pq-pbar i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--ok));transition:width .5s}"
+"#xPQuiz .pq-psub{margin:0;font-size:13.5px;color:var(--muted)}#xPQuiz .pq-psub b{color:var(--text);font-weight:600}"
+"#xPQuiz .pq-again{margin:0;padding:0;list-style:none;display:grid;gap:8px}"
+"#xPQuiz .pq-again li{padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);font-size:13.5px;color:var(--muted);min-width:0;overflow-wrap:anywhere}"
+"#xPQuiz .pq-again li b{display:block;font:500 15.5px var(--mono);color:var(--text)}"
+"#xPQuiz .pq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}"
+"#xPQuiz .pq-tcard{display:block;width:100%;text-align:left;padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);color:var(--text);cursor:pointer;font:500 14px var(--body);min-width:0}"
+"#xPQuiz .pq-tcard:hover{border-color:var(--accent)}#xPQuiz .pq-tcard[aria-pressed=true]{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent) inset}"
+"#xPQuiz .pq-tcard .pq-st{float:right;letter-spacing:2px;color:var(--pq-gold);font-size:13px}#xPQuiz .pq-tcard .pq-st u{text-decoration:none;color:var(--line)}"
+"#xPQuiz .pq-tcard small{display:block;margin-top:3px;font:500 12px var(--mono);color:var(--muted)}"
+"#xPQuiz .pq-tcard .pq-mb{display:block;height:4px;margin-top:7px;border-radius:4px;background:var(--line);overflow:hidden}#xPQuiz .pq-tcard .pq-mb i{display:block;height:100%;background:var(--ok)}"
+"#xPQuiz .pq-flags{margin:10px 0 0;font-size:13px;color:var(--muted)}"
+"#xPQuiz .pq-fshint{display:block;width:100%;margin:0 0 12px;padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:rgba(0,178,202,.10);color:var(--text);font:700 16.5px/1.35 var(--body);text-align:center;cursor:pointer}#xPQuiz .pq-fshint span{color:var(--accent);margin-right:6px}#xPQuiz .pq-fshint:hover{background:var(--accent);color:var(--accent-ink)}#xPQuiz .pq-fshint:hover span{color:inherit}"
+"#xPQuiz .pq-arena.pq-full .pq-fshint{display:none}"
+"#xPQuiz .pq-fsbar{display:none}#xPQuiz .pq-arena:not(.pq-full):not(:has(.pq-start)) .pq-fsbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;margin:14px 0 0;padding-top:12px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)}#xPQuiz .pq-arena.pq-full .pq-fsbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:center;width:100%;max-width:1120px;margin:14px auto 0;font-size:12.5px;color:var(--muted)}"
+"#xPQuiz .pq-fsbar label{font:600 11px var(--display);letter-spacing:.1em;text-transform:uppercase}"
+"#xPQuiz select.pq-mini{width:auto;max-width:min(420px,80vw);min-height:36px;font-size:13.5px;padding:0 8px;background:transparent;color:var(--muted);border-color:var(--line);opacity:.85}#xPQuiz select.pq-mini:hover,#xPQuiz select.pq-mini:focus{opacity:1;color:var(--text)}"
+"#xPQuiz .pq-fsexit{display:none}#xPQuiz .pq-arena.pq-full .pq-fsexit{display:inline-flex;align-items:center;gap:8px;position:fixed;top:12px;right:14px;z-index:8;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid var(--accent);background:var(--surface);color:var(--text);font:700 15px var(--body);cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)}"
+"#xPQuiz .pq-fsexit span{color:var(--accent);font-size:17px}#xPQuiz .pq-fsexit kbd{font:500 12px var(--mono);padding:2px 7px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--muted)}"
+"#xPQuiz .pq-arena.pq-full{position:fixed;inset:0;z-index:1000;margin:0;background:radial-gradient(1200px 600px at 50% 0%,#0f2230 0%,var(--bg) 70%);overflow:auto;padding:clamp(10px,3vh,30px) clamp(8px,2vw,28px);display:flex;flex-direction:column}"
+"#xPQuiz .pq-arena.pq-full .pq-fx{position:fixed}"
+"#xPQuiz .pq-arena.pq-full .pq-stage{width:100%;max-width:1120px;margin:auto auto 0;background:transparent;border-color:transparent}#xPQuiz .pq-arena.pq-full .pq-fsbar{margin-bottom:auto}"
+"#xPQuiz .pq-arena.pq-full .pq-sent{font-size:clamp(20px,3vw,30px)}#xPQuiz .pq-arena.pq-full .pq-opt{min-height:62px;font-size:clamp(18px,2.5vw,23px)}"
+"@keyframes pqWin{0%{box-shadow:0 0 0 0 rgba(61,220,151,0)}30%{box-shadow:0 0 0 3px rgba(61,220,151,.55),0 0 46px rgba(0,178,202,.45)}100%{box-shadow:0 0 26px rgba(61,220,151,.2)}}"
+"@keyframes pqShake{0%,100%{transform:translateX(0)}30%{transform:translateX(-5px)}70%{transform:translateX(5px)}}"
+"@keyframes pqFloat{0%{opacity:0;transform:translateY(14px) scale(.7)}18%{opacity:1;transform:translateY(0) scale(1.12)}100%{opacity:0;transform:translateY(-46px) scale(1)}}"
+"@keyframes pqBump{0%{transform:scale(1)}40%{transform:scale(1.28)}100%{transform:scale(1)}}"
+"@media (max-width:720px){#xPQuiz .pq-opts{grid-template-columns:1fr}#xPQuiz .pq-demo .pq-opts{grid-template-columns:1fr}#xPQuiz .pq-stats,#xPQuiz .pq-big{grid-template-columns:repeat(2,1fr)}#xPQuiz .pq-card,#xPQuiz .pq-stage{padding:12px}#xPQuiz .pq-fb p .pq-k{display:block;min-width:0}#xPQuiz .pq-tools{margin-left:0}#xPQuiz select.pq-sel{width:100%}#xPQuiz .pq-f{width:100%}#xPQuiz .pq-keys{display:none}}"
+"@media (prefers-reduced-motion:reduce){#xPQuiz .pq-q.pq-win,#xPQuiz .pq-q.pq-shake,#xPQuiz .pq-stat.pq-bump b{animation:none}#xPQuiz .pq-float{display:none}#xPQuiz .pq-bar i,#xPQuiz .pq-pbar i{transition:none}}";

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
  isFull=!!on; el.arena.classList.toggle("pq-full",isFull); document.documentElement.style.overflow=isFull?"hidden":"";
  try{
    if(isFull){ var rq=el.arena.requestFullscreen||el.arena.webkitRequestFullscreen; if(rq){ var pr=rq.call(el.arena); if(pr&&pr.catch) pr.catch(function(){}); } }
    else if(document.fullscreenElement||document.webkitFullscreenElement){ var ex=document.exitFullscreen||document.webkitExitFullscreen; if(ex) ex.call(document); }
  }catch(e){}
  root.querySelectorAll("[data-full]").forEach(function(b){ b.setAttribute("aria-pressed",isFull?"true":"false"); b.textContent=isFull?"Vollbild beenden":"Vollbild"; });
}

/* ---------- Aufgaben ---------- */
function catItems(c){ return c==="all"?items:items.filter(function(it){ return it.x[3]===c; }); }
/* ---------- Gelöste Fragen (geloest.js): jede Frage gibt nur einmal Punkte und kommt danach nicht wieder ---------- */
var FREE=false;
function DN(){ return window.GWDone; }
function qid(it){ var d=DN(); return d.id(it.x[2],it.x[0]); }
function isDone(it){ return !!DN()&&DN().has(qid(it)); }
function taskId(q){ return qid(q.item); }
function openOf(pool){ return DN()?pool.filter(function(it){ return !isDone(it); }):pool; }
function selPool(){ return catItems(S.cat); }
function fresh(q){ var d=DN(); if(R.free) return false; return d?d.add(taskId(q)):true; }
function doneNote(){ var d=DN(); if(!d) return ""; var p=selPool(); return " <b>"+d.of(p.length-openOf(p).length,p.length,"Sätze")+".</b> "+d.T.rule; }
function paintSolved(){
  var T=DN().T; R=null; SC("idle",el.stage);
  el.stage.innerHTML='<div class="pq-start"><h2>Alles <span>gelöst!</span></h2><p>'+T.allText+'</p><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center"><button type="button" class="pq-btn pq-go" data-act="menu">Anderes Thema wählen ↓</button>'+RB()+'<button type="button" class="pq-btn" data-act="free">'+T.free+'</button></div></div>';
  var b=el.stage.querySelector(".pq-go"); try{ if(b) b.focus({preventScroll:true}); }catch(e){}
}
function makeTasks(n,from,all){
  var pool=from||catItems(S.cat);
  if(!from&&!all&&!FREE) pool=openOf(pool);
  var keyed=pool.map(function(it){ var r=P.i[it.x[0]]; var k=r?(r[0]-(r[1]-r[0])*0.8):0; return {it:it,k:k+Math.random()*2}; })
    .sort(function(a,b){ return a.k-b.k; }).slice(0,n);
  var out=[]; shuffle(keyed).forEach(function(o){ var q=makeQ(o.it,items); if(q) out.push(q); });
  return out;
}
function catOpts(){
  var lf=cats.filter(function(c){ return /^LF/.test(c); }), th=cats.filter(function(c){ return !/^LF/.test(c); });
  function o(c){ return '<option value="'+esc(c)+'">'+esc(c)+' ('+catN[c]+')</option>'; }
  return '<option value="all">'+esc(catLabel("all"))+' ('+items.length+')</option><optgroup label="Nach Lernfeld">'+lf.map(o).join("")+'</optgroup><optgroup label="Nach Thema">'+th.map(o).join("")+'</optgroup>';
}
function sentHtml(q,filled,bad){
  var a=q.item.an;
  function gap(t,cls){ return filled?'<span class="pq-gap '+cls+' pq-fill'+(bad?" pq-fillbad":"")+'">'+esc(t)+'</span>':'<span class="pq-gap '+cls+'">____</span>'; }
  var ans=q.opts.filter(function(o){ return o.ok; })[0];
  var s=esc(a.pre)+gap(ans.a,"pq-g1");
  if(q.disc) s+=esc(a.mid)+gap(ans.b,"pq-g2")+esc(a.post); else s+=esc(a.post);
  return '<div class="pq-sent">'+s+'</div>';
}

/* ---------- Oberfläche ---------- */
function build(){
  if(!document.getElementById("pqCss")){ var st=document.createElement("style"); st.id="pqCss"; st.textContent=CSS; document.head.appendChild(st); }
  var co=catOpts();
  function seg(key,opts){ return '<div class="pq-seg" data-seg="'+key+'">'+opts.map(function(o){ return '<button type="button" data-v="'+o[0]+'">'+o[1]+'</button>'; }).join("")+'</div>'; }
  root.innerHTML=''
  +'<div class="pq-arena" id="pqArena"><canvas class="pq-fx" aria-hidden="true"></canvas>'
  +'<button type="button" class="pq-fsexit" data-act="fulloff"><span aria-hidden="true">✕</span> Vollbild beenden <kbd>Esc</kbd></button>'
  +'<button type="button" class="pq-fshint" data-act="fullon"><span aria-hidden="true">⛶</span> Tipp: Wechsle in den Vollbildmodus. Dort hast du mehr Platz und kannst dich ganz auf die Sätze konzentrieren.</button>'
  +'<div class="pq-stage" id="pqStage" aria-live="polite"></div>'
  +'<div class="pq-fsbar"><label for="pqCatFs">Lernfeld / Thema</label><select class="pq-sel pq-mini" id="pqCatFs">'+co+'</select>'+RB(1)+'<span id="pqFsNote" aria-live="polite"></span></div></div>'
  +'<div class="pq-card" id="pqSetCard" style="scroll-margin-top:84px"><h3 class="pq-h3" style="margin-top:0">Lernfeld oder Thema wählen</h3><div class="pq-set">'
  +  '<div class="pq-row"><div class="pq-f"><label class="pq-lab" for="pqCat">Worauf soll sich das Spiel konzentrieren?</label><select class="pq-sel pq-main" id="pqCat">'+co+'</select></div></div>'
  +  '<div class="pq-row">'
  +    '<div class="pq-f"><span class="pq-lab">Fragen pro Runde</span>'+seg("count",[["5","5"],["10","10"],["15","15"]])+'</div>'
  +    '<div class="pq-f"><span class="pq-lab">Deutsche Übersetzung</span>'+seg("help",[["de","Immer anzeigen"],["none","Nur als Tipp (schwerer, +25 %)"]])+'</div>'
  +    '<div class="pq-f"><span class="pq-lab">Zeitlimit pro Frage</span>'+seg("timer",[["0","Aus"],["20","20 Sekunden"]])+'</div>'
  +  '</div><p class="pq-info" id="pqInfo"></p></div></div>'
  +'<div class="pq-card"><h3 class="pq-h3" style="margin-top:0">Dein Fortschritt</h3><div id="pqProgBox"></div><div data-gwp="pq"></div>'
  +  '<h3 class="pq-h3">Deine Lernfelder und Themen (antippen zum Üben)</h3><div class="pq-grid" id="pqGrid"></div><div id="pqFlags"></div></div>';
  el.arena=root.querySelector("#pqArena"); el.stage=root.querySelector("#pqStage"); FX.c=root.querySelector(".pq-fx");
  el.cat=root.querySelector("#pqCat"); el.catFs=root.querySelector("#pqCatFs"); el.info=root.querySelector("#pqInfo"); el.fsNote=root.querySelector("#pqFsNote");
  el.grid=root.querySelector("#pqGrid"); el.progBox=root.querySelector("#pqProgBox"); el.flags=root.querySelector("#pqFlags");
  el.cat.value=S.cat; el.catFs.value=S.cat;
  el.cat.addEventListener("change",function(){ S.cat=el.cat.value; liveChange(); });
  el.catFs.addEventListener("change",function(){ S.cat=el.catFs.value; liveChange(); });
  root.querySelectorAll(".pq-seg").forEach(function(sg){ sg.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; var k=sg.getAttribute("data-seg"), v=b.getAttribute("data-v"); S[k]=(k==="count"||k==="timer")?parseInt(v,10):v; settingsChanged(); }); });
  el.grid.addEventListener("click",function(e){ var b=e.target.closest("[data-c]"); if(!b) return; S.cat=b.getAttribute("data-c"); el.cat.value=S.cat; settingsChanged(); startRound(); el.arena.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); });
  el.arena.addEventListener("click",onArenaClick);
  el.flags.addEventListener("click",function(e){ var b=e.target.closest("[data-act]"); if(!b) return; var a=b.getAttribute("data-act");
    if(a==="copyflags"){ var t=P.fl.join("\n"); try{ navigator.clipboard.writeText(t).then(function(){ b.textContent="Kopiert"; },function(){ b.textContent="Kopieren nicht möglich"; }); }catch(x){ b.textContent="Kopieren nicht möglich"; } }
    if(a==="clearflags"){ P.fl=[]; saveProg(); paintFlags(); } });
  document.addEventListener("keydown",onKey);
  document.addEventListener("fullscreenchange",function(){ if(isFull&&!document.fullscreenElement) setFull(false); });
  window.addEventListener("hashchange",function(){ if(location.hash.slice(1).split("?")[0]!==ROUTE){ if(isFull) setFull(false); stopTimer(); } });
  paintSettings(); paintStart(); paintProgress();
}
/* Würfel (wuerfel.js): zufällige Auswahl, bevorzugt mit offenen Fragen. In einer laufenden Runde werden die restlichen Fragen getauscht, sonst startet sofort eine Runde. */
function RB(m){ return window.GWRoll?window.GWRoll.btn({cls:m?"":"pq-btn",mini:!!m,label:"Zufallsthema",title:"Würfeln: zufälliges Thema, in dem noch Fragen offen sind"}):""; }
function roll(b){
  var G=window.GWRoll; if(!G) return;
  var v=G.pick("pq",G.vals(el.cat,function(v){ return v==="all"; }),S.cat,function(v){ return openOf(catItems(v)).length>0; }); if(v==null) return;
  S.cat=v; G.spin(b);
  if(R&&!R.done&&!(sofaOn())){ liveChange(); return; }
  el.cat.value=S.cat; settingsChanged(); if(!(sofaOn())) startRound();
}
function settingsChanged(){
  save(SET_KEY,S); paintSettings(); paintProgress();
  if(sofaOn()){ sofaGo(); return; }
  if(R&&!R.done){ stopTimer(); R=null; }
  paintStart();
}
/* Wechsel im Vollbild: Punkte bleiben, restliche Fragen der Runde werden für das neue Thema neu erzeugt. */
function liveChange(){
  el.cat.value=S.cat; save(SET_KEY,S); paintSettings(); paintProgress();
  if(sofaOn()){ sofaGo(); return; }
  var note="";
  if(R&&!R.done){
    var busy=R.state==="fb"||R.hints>0, from=R.i+(busy?1:0), rest=R.tasks.length-from;
    if(rest>0) R.tasks=R.tasks.slice(0,from).concat(makeTasks(rest));
    if(!busy) paintTask(); else note=rest>0?"Gilt ab der nächsten Frage.":"Gilt ab der nächsten Runde.";
  } else paintStart();
  el.fsNote.textContent=note; if(note) setTimeout(function(){ if(el.fsNote.textContent===note) el.fsNote.textContent=""; },4000);
}
function paintSettings(){
  el.cat.value=S.cat; el.catFs.value=S.cat;
  root.querySelectorAll(".pq-seg").forEach(function(sg){ var k=sg.getAttribute("data-seg"); sg.querySelectorAll("button").forEach(function(b){ b.setAttribute("aria-pressed",String(S[k])===b.getAttribute("data-v")?"true":"false"); }); });
  var n=catItems(S.cat).length;
  el.info.innerHTML="<b>"+n+" Phrasal Verbs</b> in diesem Bereich"+(S.cat==="all"?"":" ("+esc(S.cat)+")")+". Du siehst einen Satz mit Lücke und wählst aus vier Antworten das passende Phrasal Verb in der richtigen Form. Aufgaben, die du noch nicht kannst, kommen häufiger dran.";
  el.info.innerHTML+='<span class="gw-dn">'+doneNote()+'</span>';
}
/* Spielwelt über der Frage: gamescenes.js */
function SC(e,d){ if(window.GWScene) window.GWScene.on("pq",e,d); }
/* Heute fällige Einträge (merke.js): Hinweis auf der Startseite und eigene Runde */
function dueItems(){ var by={}; items.forEach(function(it){ if(!by[it.x[0]]) by[it.x[0]]=it; }); return by; }
function dueBox(){ if(!window.GWDue) return ""; var by=dueItems(); return window.GWDue.box("pq",function(k){ return !!by[k]; },"pq-btn pq-go"); }
function startDue(){ var by=dueItems(), l=window.GWDue.list("pq",function(k){ return !!by[k]; }).slice(0,window.GWDue.ROUND).map(function(k){ var it=by[k]; return makeQ(it,items); }).filter(Boolean); if(l.length) startRound(l); }
function paintStart(){
  SC("idle",el.stage);
  var n=catItems(S.cat).length, cnt=Math.min(S.count,n);
  el.stage.innerHTML=dueBox()+'<div class="pq-start"><h2>Partikelverben-<span>Quiz</span></h2>'
  +'<p>Ein Satz, eine Lücke, vier Antworten: Wähle das <b>passende Phrasal Verb</b> in der <b>richtigen Form</b>. Sammle Punkte, baue eine Serie auf und steige im Level auf. Bei Bedarf helfen dir die <b>deutsche Übersetzung</b> und der <b>50:50-Tipp</b>. Keine Lust zu klicken? Im <b>Sofa-Modus</b> laufen die Sätze von selbst.</p>'
  +'<div class="pq-demo" aria-hidden="true"><div class="pq-sent">Please <span class="pq-gap">____</span> the server before you move it.</div><div class="pq-opts">'
  +['turn up','log out','plug in','turn off'].map(function(t,i){ return '<span class="pq-opt"><kbd>'+LETTERS[i]+'</kbd>'+t+'</span>'; }).join("")+'</div></div>'
  +'<p style="margin-bottom:14px">Gewählt: <b>'+esc(catLabel(S.cat))+'</b> · '+n+' Phrasal Verbs · '+cnt+' Fragen'+(S.timer?' · '+S.timer+' Sekunden pro Frage':'')+'<br><button type="button" class="pq-link" data-act="menu">Lernfeld oder Thema ändern ↓</button></p>'
  +'<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center"><button type="button" class="pq-btn pq-go" data-act="start">Runde starten</button>'+RB()+'<button type="button" class="pq-btn" data-act="sofa" title="'+((window.GWSofa&&window.GWSofa.tip)||"")+'">🛋 Sofa-Modus</button><button type="button" class="pq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="pq-btn" data-act="sound" aria-pressed="'+(S.sound?"true":"false")+'">Ton: '+(S.sound?"an":"aus")+'</button></div></div>';
}
function startRound(tasks,free){
  if(SOFA) SOFA.stop();
  FREE=!!free&&!tasks;
  var t=tasks||makeTasks(S.count);
  if(!t.length&&!tasks&&!FREE&&DN()&&makeTasks(1,null,true).length){ paintSolved(); return; }
  if(!t.length){ el.stage.innerHTML='<div class="pq-start"><p>Für diese Auswahl gibt es noch keine Fragen. Wähle bitte ein anderes Lernfeld oder Thema.</p></div>'; return; }
  R={free:FREE,tasks:t,i:0,score:0,streak:0,best:0,ok:0,miss:[],hints:0,tr:false,fifty:false,state:"ask",done:false,t0:0,picked:null};
  SC("start",t.length); paintTask();
}
function statHtml(){
  var lv=level(P.xp+R.score);
  return '<div class="pq-stats"><div class="pq-stat" id="pqS1"><b>'+nf(R.score)+'</b><span>Punkte</span></div><div class="pq-stat'+(R.streak>=3?" pq-hot":"")+'" id="pqS2"><b>'+R.streak+(R.streak>=3?" 🔥":"")+'</b><span>Serie</span></div><div class="pq-stat"><b>'+R.ok+' / '+R.i+'</b><span>Richtig</span></div><div class="pq-stat"><b style="font-size:clamp(14px,2.6vw,19px);line-height:1.5">'+esc(lv.name)+'</b><span>Level</span></div></div>';
}
function deLine(q){
  var x=q.item.x; return '<p class="pq-de" id="pqDe">🇩🇪 <b>'+esc(x[4]||x[1])+'</b></p>';
}
function paintTask(){
  SC("ask");
  var q=R.tasks[R.i], x=q.item.x; R.state="ask"; R.hints=0; R.tr=false; R.fifty=false; R.picked=null; R.t0=Date.now();
  var h='<div class="pq-top"><span class="pq-badge">Satz '+(R.i+1)+' / '+R.tasks.length+'</span><span class="pq-badge pq-lf">'+esc(x[3])+'</span>'
  +'<div class="pq-bar"><i style="width:'+(R.i/R.tasks.length*100)+'%"></i></div>'
  +'<div class="pq-tools"><button type="button" class="pq-btn" data-act="sound" aria-pressed="'+(S.sound?"true":"false")+'">Ton: '+(S.sound?"an":"aus")+'</button><button type="button" class="pq-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button><button type="button" class="pq-btn" data-act="quit">Runde beenden</button></div></div>'
  +statHtml()
  +'<p class="pq-task">Welches Phrasal Verb passt in die Lücke'+(q.disc?' (die Lücken gehören zusammen)':'')+'?</p>'
  +(S.timer?'<div class="pq-tbar" aria-hidden="true"><i id="pqTb"></i></div>':'')
  +'<div class="pq-q" id="pqQ">'+sentHtml(q,false)+(S.help==="de"?deLine(q):'<p class="pq-de" id="pqDe" hidden></p>')+'<div class="pq-opts" id="pqOpts">'
  +q.opts.map(function(o,i){ return '<button type="button" class="pq-opt" data-act="opt" data-i="'+i+'"><kbd>'+LETTERS[i]+'</kbd><span>'+esc(o.label)+'</span></button>'; }).join("")
  +'</div><div class="pq-acts" id="pqHints">'
  +(S.help==="none"?'<button type="button" class="pq-btn" data-act="hintTr">Tipp: Deutsche Übersetzung (−20 %)</button>':'')
  +'<button type="button" class="pq-btn" data-act="hintFifty">Tipp: 50:50 (−30 %)</button></div></div>'
  +'<div id="pqFbWrap"></div><p class="pq-keys">Tastatur: <kbd>1</kbd> bis <kbd>4</kbd> oder <kbd>A</kbd> bis <kbd>D</kbd> wählt eine Antwort, <kbd>H</kbd> 50:50, <kbd>Enter</kbd> weiter.</p>';
  el.stage.innerHTML=h;
  if(S.timer) startTimer();
}
function startTimer(rest){
  stopTimer(); var total=S.timer*1000, t0=Date.now()-(rest?Math.max(0,total-rest):0), bar=el.stage.querySelector("#pqTb");
  LEFT=rest||total; tmr=setInterval(function(){ var left=LEFT=Math.max(0,total-(Date.now()-t0)); if(bar) bar.style.width=(left/total*100)+"%"; if(left<=0){ stopTimer(); resolve(-1); } },100);
}
/* Duck.ai-Link angeklickt: Zeit anhalten (GWPause in sofa.js); die Pause zählt nicht für den Tempo-Bonus */
var LEFT=0, HOLD=0;
function stopTimer(){ if(tmr){ clearInterval(tmr); tmr=0; } if(HOLD){ if(R) R.t0+=Date.now()-HOLD; HOLD=0; window.GWPause.clear(el.stage); } }
if(window.GWPause) window.GWPause.on(function(){
  if(!tmr||!R||R.state!=="ask") return;
  stopTimer(); HOLD=Date.now(); window.GWPause.note(el.stage,function(){ if(HOLD&&R&&R.state==="ask") startTimer(LEFT||1); });
});
function hintTr(){ if(R.state!=="ask"||R.tr) return; R.tr=true; R.hints++; var d=el.stage.querySelector("#pqDe"), q=R.tasks[R.i]; d.hidden=false; d.innerHTML=deLine(q).replace(/^<p[^>]*>|<\/p>$/g,""); var b=el.stage.querySelector('[data-act="hintTr"]'); if(b) b.disabled=true; }
function hintFifty(){
  if(R.state!=="ask"||R.fifty) return; R.fifty=true; R.hints++;
  var q=R.tasks[R.i], wrong=[]; q.opts.forEach(function(o,i){ if(!o.ok) wrong.push(i); });
  shuffle(wrong).slice(0,2).forEach(function(i){ var b=el.stage.querySelector('.pq-opt[data-i="'+i+'"]'); if(b){ b.classList.add("pq-gone"); b.disabled=true; } });
  var b=el.stage.querySelector('[data-act="hintFifty"]'); if(b) b.disabled=true;
}
function resolve(i){
  if(!R||R.state!=="ask") return; stopTimer();
  var q=R.tasks[R.i], x=q.item.x, ok=i>=0&&q.opts[i]&&q.opts[i].ok, timeout=i<0, secs=(Date.now()-R.t0)/1000;
  R.state="fb"; R.picked=i;
  if(window.GWWort) GWWort.note(R,x[2],x[0]);
  var pts=0, mult=1+0.1*Math.min(R.streak,10), speed=0;
  if(ok){
    var base=S.help==="none"?125:100, f=1-(R.tr?.2:0)-(R.fifty?.3:0);
    if(!R.hints) speed=Math.max(0,Math.round(40*(1-secs/12)));
    pts=Math.round((base*f+speed)*mult); if(!fresh(q)) pts=0; R.score+=pts; R.ok++; R.streak++; if(R.streak>R.best) R.best=R.streak;
  } else { R.streak=0; R.miss.push(q.item); }
  count(x,!!ok);
  var box=el.stage.querySelector("#pqQ"); box.classList.add(ok?"pq-good":"pq-miss"); box.classList.add(ok?"pq-win":"pq-shake");
  box.querySelector(".pq-sent").outerHTML=sentHtml(q,true);
  var de=box.querySelector("#pqDe"); if(de){ de.hidden=false; de.innerHTML=deLine(q).replace(/^<p[^>]*>|<\/p>$/g,""); }
  box.querySelectorAll(".pq-opt").forEach(function(b,k){ b.disabled=true; var o=q.opts[k]; if(o.ok) b.classList.add("pq-ok"); else if(k===i) b.classList.add("pq-bad"); else b.classList.add("pq-dim"); });
  var hb=box.querySelector("#pqHints"); if(hb) hb.remove();
  var an=q.item.an, last=R.i+1>=R.tasks.length, ans=q.opts.filter(function(o){ return o.ok; })[0];
  var picked=(!ok&&i>=0)?q.opts[i]:null;
  var fb='<div class="pq-fb'+(ok?"":" pq-bad")+'"><h3>'+(ok?(R.streak>=5?"Starke Serie!":"Richtig!"):timeout?"Zeit abgelaufen":"Nicht ganz")+(ok&&!pts?' <small>'+(R.free?'Wiederholung ohne Punkte':'schon gelöst · keine neuen Punkte')+'</small>':ok?' <small>+'+pts+' Punkte'+(mult>1?' · ×'+mult.toFixed(1):'')+(speed?' · Tempo-Bonus '+speed:'')+'</small>':'')+'</h3>'
  +'<p><span class="pq-k">Phrasal Verb</span><b class="pq-m pq-y">'+esc(x[0])+'</b> = '+esc(x[1])+'</p>'
  +'<p><span class="pq-k">In diesem Satz</span><span class="pq-m">'+esc(ans.label)+'</span></p>';
  if(picked) fb+='<p><span class="pq-k">Dein Tipp</span><span class="pq-m pq-x">'+esc(picked.label)+'</span> = '+esc(picked.x[1])+'</p>';
  fb+='<p class="pq-next"><button type="button" class="pq-btn pq-go" data-act="next" id="pqNext">'+(last?"Ergebnis ansehen":"Nächste Frage")+'</button> <button type="button" class="pq-link" data-act="flag">Diese Frage ist unklar oder falsch</button></p></div>';
  el.stage.querySelector("#pqFbWrap").innerHTML=fb;
  refreshStats(ok); SC("ans",!!ok);
  if(ok){ burst(R.streak>=5?60:28,box); beep("ok"); floatPts(pts,mult); } else beep("bad");
  var nb=el.stage.querySelector("#pqNext"); try{ if(nb) nb.focus({preventScroll:true}); }catch(e){}
}
function floatPts(pts,mult){
  if(!pts||reduced()) return; var q=el.stage.querySelector("#pqQ"); if(!q) return; var f=document.createElement("div"); f.className="pq-float"; f.innerHTML="+"+pts+(mult>1?"<small>×"+mult.toFixed(1)+"</small>":""); q.style.position="relative"; q.appendChild(f); setTimeout(function(){ if(f.parentNode) f.parentNode.removeChild(f); },1200);
}
function refreshStats(solved){
  var s=el.stage.querySelector(".pq-stats"); if(!s) return; var tmp=document.createElement("div"); tmp.innerHTML=statHtml(); s.innerHTML=tmp.firstChild.innerHTML;
  R.i++; var a=el.stage.querySelector(".pq-stat:nth-child(3) b"); if(a) a.textContent=R.ok+" / "+R.i; R.i--;
  if(solved){ var b=el.stage.querySelector("#pqS1"); if(b){ b.classList.add("pq-bump"); } }
}
function count(x,ok){
  var c=P.c[x[3]]||(P.c[x[3]]={ok:0,n:0}); c.n++; if(ok) c.ok++;
  var r=P.i[x[0]]||(P.i[x[0]]=[0,0]); var bad=r[1]>r[0]; r[1]++; if(ok) r[0]++; saveProg(); if(window.GWDue) window.GWDue.hit("pq",x[0],ok,bad);
}
function next(){
  if(!R||R.state!=="fb") return;
  R.i++; if(R.i>=R.tasks.length) finish(); else paintTask();
}
function finish(){
  SC("fin");
  stopTimer(); R.done=true; R.state="done";
  var n=R.tasks.length, acc=R.ok/n, before=level(P.xp), isBest=R.score>P.best&&R.score>0;
  P.xp+=R.score; P.rounds++; if(isBest) P.best=R.score; saveProg();
  var after=level(P.xp), up=after.i>before.i;
  var head=acc===1?"Perfect round!":acc>=.8?"Great work!":acc>=.5?"Good progress!":"Keep going!";
  var msg=acc===1?"Alle Phrasal Verbs richtig. Probiere jetzt ein anderes Lernfeld oder die Mischung aus allen Bereichen.":acc>=.8?"Fast alles richtig. Schau dir unten die Sätze an, die noch nicht gepasst haben.":acc>=.5?"Die Hälfte sitzt schon. Wiederhole die Fehler gleich noch einmal, dann bleiben die Verben im Kopf.":"Dieser Bereich braucht noch etwas Übung. Aktiviere die deutsche Übersetzung und versuche es noch einmal.";
  var h='<div class="pq-res"><h2>'+esc(head)+' <span>'+nf(R.score)+' Punkte</span></h2><p class="pq-msg">'+esc(msg)+(isBest?" <b>Neuer persönlicher Rekord!</b>":"")+(up?" <b>Level-Aufstieg: "+esc(after.name)+"!</b>":"")+'</p>'
  +'<div class="pq-big"><div class="pq-stat"><b>'+R.ok+' / '+n+'</b><span>Richtig</span></div><div class="pq-stat"><b>'+Math.round(acc*100)+' %</b><span>Genauigkeit</span></div><div class="pq-stat"><b>'+R.best+'</b><span>Längste Serie</span></div><div class="pq-stat"><b>'+nf(P.best)+'</b><span>Rekord</span></div></div>'
  +'<div class="pq-xp">'+xpHtml()+'</div>';
  if(R.miss.length){
    h+='<h3 class="pq-h3">Noch einmal ansehen</h3><ul class="pq-again">'+R.miss.map(function(it){ var a=it.an; return '<li><b>'+esc(it.x[0])+' = '+esc(it.x[1])+'</b>'+esc(a.pre+a.a+a.mid+a.b+a.post)+'</li>'; }).join("")+'</ul>';
  }
  h+='<div class="pq-acts">'+(R.miss.length?'<button type="button" class="pq-btn pq-go" data-act="retry">Fehler wiederholen</button>':'')+'<button type="button" class="pq-btn'+(R.miss.length?"":" pq-go")+'" data-act="start">Neue Runde</button>'+RB()+'<button type="button" class="pq-btn" data-act="menu">Lernfeld wechseln</button></div></div>';
  el.stage.innerHTML=h;
  if(acc>=.8){ burst(120); beep("fan"); }
  paintProgress();
  var b=el.stage.querySelector(".pq-go"); try{ if(b) b.focus({preventScroll:true}); }catch(e){}
}
function xpHtml(){
  var lv=level(P.xp), pct=lv.next?Math.min(100,(P.xp-lv.from)/(lv.next-lv.from)*100):100;
  return '<p class="pq-psub">Level <b>'+esc(lv.name)+'</b> · <b>'+nf(P.xp)+'</b> Punkte insgesamt'+(lv.next?' · noch '+nf(lv.next-P.xp)+' bis <b>'+esc(LEVELS[lv.i+1][1])+'</b>':' · höchstes Level erreicht')+'</p><div class="pq-pbar"><i style="width:'+pct+'%"></i></div>';
}
function stars(rec){
  if(!rec||!rec.n) return 0; var a=rec.ok/rec.n;
  return rec.n>=20&&a>=.9?3:rec.n>=10&&a>=.8?2:rec.n>=5&&a>=.6?1:0;
}
function paintProgress(){
  if(el.info&&DN()){ var dn=el.info.querySelector(".gw-dn"); if(dn) dn.innerHTML=doneNote(); }
  el.progBox.innerHTML=xpHtml()+'<p class="pq-psub">Gespielte Runden: <b>'+P.rounds+'</b> · Rekord: <b>'+nf(P.best)+'</b> Punkte.</p>';
  function card(c,label){
    var r=P.c[c], s=stars(r), pct=r&&r.n?Math.round(r.ok/r.n*100):0;
    return '<button type="button" class="pq-tcard" data-c="'+esc(c)+'" aria-pressed="'+(S.cat===c?"true":"false")+'"><span class="pq-st" aria-label="'+s+' von 3 Sternen">'+"★".repeat(s)+"<u>"+"★".repeat(3-s)+"</u></span>"+esc(label)+'<small>'+(r&&r.n?r.ok+' von '+r.n+' richtig ('+pct+' %)':catN[c]+' Phrasal Verbs · noch nicht geübt')+'</small><span class="pq-mb"><i style="width:'+pct+'%"></i></span></button>';
  }
  var lf=cats.filter(function(c){ return /^LF/.test(c); }), th=cats.filter(function(c){ return !/^LF/.test(c); });
  el.grid.innerHTML=lf.map(function(c){ return card(c,c); }).join("")+th.map(function(c){ return card(c,c); }).join("");
  paintFlags();
}
function paintFlags(){
  if(!P.fl.length){ el.flags.innerHTML=""; return; }
  el.flags.innerHTML='<h3 class="pq-h3">Gemeldete Fragen</h3><p class="pq-flags">Du hast '+P.fl.length+' Frage'+(P.fl.length===1?"":"n")+' gemeldet: '+esc(P.fl.join(", "))+'. <button type="button" class="pq-btn" data-act="copyflags" style="min-height:30px">Liste kopieren</button> <button type="button" class="pq-btn" data-act="clearflags" style="min-height:30px">Liste leeren</button></p>';
}
function saveProg(){ save(PROG_KEY,P); }

function onArenaClick(e){
  var f=e.target.closest("[data-full]"); if(f){ setFull(!isFull); return; }
  var b=e.target.closest("[data-act]"); if(!b) return; var a=b.getAttribute("data-act");
  if(a==="free") startRound(null,true); else if(a==="start") startRound(); else if(a==="roll") roll(b); else if(a==="due") startDue();
  else if(a==="sofa") sofaGo();
  else if(a==="retry"){ var m=R&&R.miss.slice(); if(m&&m.length){ var t=[]; m.forEach(function(it){ var q=makeQ(it,items); if(q) t.push(q); }); startRound(shuffle(t)); } }
  else if(a==="opt") resolve(parseInt(b.getAttribute("data-i"),10));
  else if(a==="hintTr") hintTr();
  else if(a==="hintFifty") hintFifty();
  else if(a==="next") next();
  else if(a==="quit"){ stopTimer(); if(R&&R.i>0&&!R.done){ R.tasks=R.tasks.slice(0,R.state==="fb"?R.i+1:R.i); if(R.state!=="fb"&&R.i===0){ R=null; paintStart(); return; } finish(); } else { R=null; paintStart(); } }
  else if(a==="sound"){ S.sound=!S.sound; save(SET_KEY,S); root.querySelectorAll('[data-act="sound"]').forEach(function(x){ x.setAttribute("aria-pressed",S.sound?"true":"false"); x.textContent="Ton: "+(S.sound?"an":"aus"); }); if(S.sound) beep("ok"); }
  else if(a==="menu"){ if(isFull) setFull(false); var c=root.querySelector("#pqSetCard"); c.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); try{ el.cat.focus({preventScroll:true}); }catch(x){} }
  else if(a==="fullon") setFull(true);
  else if(a==="fulloff") setFull(false);
  else if(a==="flag"){ var q=R&&R.tasks[R.i]; if(q){ var v=q.item.x[0]; if(P.fl.indexOf(v)<0){ P.fl.push(v); saveProg(); paintFlags(); } b.textContent="Gemerkt, danke!"; b.disabled=true; } }
}
function onKey(e){
  if(location.hash.slice(1).split("?")[0]!==ROUTE||!root) return;
  if(e.key==="Escape"&&isFull){ setFull(false); return; }
  var t=e.target, tag=t&&t.tagName; if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT"||e.ctrlKey||e.metaKey||e.altKey) return;
  if(!R||R.done) return;
  var k=e.key.toLowerCase();
  if(R.state==="ask"){
    var idx="1234".indexOf(k); if(idx<0) idx="abcd".indexOf(k);
    if(idx>=0){ var o=el.stage.querySelector('.pq-opt[data-i="'+idx+'"]'); if(o&&!o.disabled){ e.preventDefault(); resolve(idx); } }
    else if(k==="h"){ e.preventDefault(); hintFifty(); }
  } else if(R.state==="fb"){
    if((k==="enter"||k==="arrowright")&&tag!=="BUTTON"){ e.preventDefault(); next(); }
  }
}

/* ---------- Sofa-Modus (gemeinsame Logik in sofa.js): Sätze laufen von selbst, ohne Punkte ---------- */
var SOFA=null, SQ=[], SFRESH=true;
/* Reihenfolge wie im Auswahlmenü: erst Lernfelder, dann Themen. Nach dem letzten Set geht es wieder beim ersten weiter. */
function sofaOrder(){ return cats.filter(function(c){ return /^LF/.test(c); }).concat(cats.filter(function(c){ return !/^LF/.test(c); })); }
function sofaSent(q,filled){
  var a=q.item.an, ans=q.opts.filter(function(o){ return o.ok; })[0];
  function gap(t){ return filled?'<span class="gsf-gap gsf-fill">'+esc(t)+'</span>':'<span class="gsf-gap">____</span>'; }
  var s=esc(a.pre)+gap(ans.a); s+=q.disc?esc(a.mid)+gap(ans.b)+esc(a.post):esc(a.post);
  return s;
}
function sofaNext(){
  if(!SQ.length){
    if(!SFRESH&&S.cat!=="all"){ var o=sofaOrder(), i=o.indexOf(S.cat); S.cat=o[(i+1)%o.length]; save(SET_KEY,S); paintSettings(); paintProgress(); }
    SFRESH=false; SQ=makeTasks(catItems(S.cat).length,null,true);
  }
  var q=SQ.shift(); if(!q) return null;
  var x=q.item.x, de=x[4]?'<small>🇩🇪 <b>'+esc(x[4])+'</b></small>':'';
  return {tag:x[3], task:"Welches Phrasal Verb passt in die Lücke"+(q.disc?" (die Lücken gehören zusammen)":"")+"?",
    q:sofaSent(q,false)+(S.help==="de"?de:""), qa:sofaSent(q,true)+de,
    opts:q.opts.map(function(o){ return {label:o.label,ok:!!o.ok}; }),
    ex:'<b>'+esc(x[0])+'</b> = '+esc(x[1])};
}
function sofaGo(){
  stopTimer(); R=null; SQ=[]; SFRESH=true;
  if(!SOFA&&window.GWSofa) SOFA=window.GWSofa.create({host:function(){ return el.stage; },next:sofaNext,onOff:paintStart,isFull:function(){ return isFull; },
    tools:function(){ return '<button type="button" class="gsf-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button>'; }});
  if(!SOFA||!SOFA.start()){ paintStart(); return; }
  try{ el.arena.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); }catch(e){}
}
function sofaOn(){ return !!(SOFA&&SOFA.on()); }
function init(){
  root=document.getElementById(ROOT_ID);
  if(!root||built||loading) return;
  loading=true;
  root.innerHTML='<div class="pq-card" style="margin-top:0"><p class="pq-info">Das Partikelverben-Quiz wird geladen …</p></div>';
  fetch("phrasal.json",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw new Error("phrasal.json"); return r.json(); }).then(function(data){
    items=buildItems(data);
    items.forEach(function(it){ var c=it.x[3]; if(!catN[c]){ catN[c]=0; cats.push(c); } catN[c]++; });
    var s=load(SET_KEY); if(s&&typeof s==="object"){ ["cat","count","help","timer","sound"].forEach(function(k){ if(s[k]!=null) S[k]=s[k]; }); }
    if(S.cat!=="all"&&!catN[S.cat]) S.cat="all";
    if([5,10,15].indexOf(S.count)<0) S.count=10;
    if(["de","none"].indexOf(S.help)<0) S.help="de";
    if([0,20].indexOf(S.timer)<0) S.timer=0;
    S.sound=!!S.sound;
    var p=load(PROG_KEY);
    if(p&&typeof p==="object"&&p.v===1){
      P.xp=+p.xp||0; P.best=+p.best||0; P.rounds=+p.rounds||0;
      if(p.c&&typeof p.c==="object") Object.keys(p.c).forEach(function(k){ if(catN[k]&&p.c[k]) P.c[k]={ok:+p.c[k].ok||0,n:+p.c[k].n||0}; });
      if(p.i&&typeof p.i==="object") Object.keys(p.i).forEach(function(k){ var a=p.i[k]; if(Array.isArray(a)) P.i[k]=[+a[0]||0,+a[1]||0]; });
      if(Array.isArray(p.fl)) P.fl=p.fl.filter(function(v){ return typeof v==="string"; }).slice(0,200);
    }
    built=true; loading=false; build(); if(window.GWDue&&window.GWDue.asked(ROUTE)) startDue();
  }).catch(function(){ loading=false; root.innerHTML='<p class="empty">Das Partikelverben-Quiz konnte nicht geladen werden. Bitte Seite neu laden.</p>'; });
}
function checkRoute(){ if(location.hash.slice(1).split("?")[0]===ROUTE){ if(built){ if(window.GWDue&&window.GWDue.asked(ROUTE)) startDue(); } else init(); } }
window.addEventListener("hashchange",checkRoute);
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",checkRoute); else checkRoute();

})();
