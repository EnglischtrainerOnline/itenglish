/* Weiter-Buzzer in der Spielhalle (30.12.2026): Nach einer beantworteten Frage bleibt das Spiel stehen, unten erscheint der Buzzer aus ../weiter.js.
   Drücken (Klick, Tippen oder Enter): Walzen drehen sich, dann kommt die nächste Frage. Keine Punkte dafür. Ohne ../weiter.js läuft alles wie vorher.
   Muss nach pause.js und vor juice.js geladen werden.
   Wie es angeschlossen ist: g.next() wartet auf den Buzzer, wenn die Frage auf dem Bildschirm schon beantwortet ist (g.res). Ein Themenwechsel oder die erste Frage warten nicht.
   Wortspiele mit einem Wort oder einer Runde nach der anderen (WORD: kürzeste Wartezeit, ab der g.wait den Buzzer zeigt) warten vor dem nächsten Wort.
   IT-Duell: Der Knopf „Weiter kämpfen“ nach der Frage ist der Buzzer (Auswahl in ../weiter.js).
   Nicht dabei, weil es keinen Schritt zur nächsten Frage gibt: Tauziehen (Tempo-Duell), Begriffsregen, Memory, Kreuzworträtsel, Wortsuche, Stimmt's?, Tipp-Rennen, Meteor-Tippen, Helpdesk-Hektik. */
{
/* 30.12.2026, Kips Wunsch: kein Buzzer, wo die nächste Frage früher von selbst kam (er war dort ein zusätzlicher Halt nach jeder Frage).
   ON = Spiele, die den Buzzer trotzdem bekommen (id:1). Leer = in der Spielhalle wartet kein Spiel; die nächste Frage kommt wieder von selbst.
   Knöpfe, die es schon vorher gab (IT-Duell „Weiter kämpfen“, IT-Karten „Nächste Runde“), bleiben Buzzer (../weiter.js). */
const ON={},WORD={akku:1.5,code:1.5,salat:1.5,satz:1.5,patch:1.3};
let G=null;
const back=()=>{const i=ME.def&&ME.def.dom?$('dom').querySelector('input'):cv;if(i)try{i.focus({preventScroll:true})}catch(e){}};
const shut=()=>{if(G){G.gate.close();G=null}};
function wait(g,f,label){
  if(G)return;
  const lk=g.lock,th=g.then;g.lock=9e9;g.keys={};
  const gate=GWWeiter.gate($('stage'),{label,sound:()=>store.snd,busy:()=>ME.pause||ME.hold,go(){G=null;if(g.over||ME.g!==g)return;g.lock=lk>1e8?0:lk;g.then=th;g.keys={};back();f()}});
  G={g,gate};
}
const mk=makeG;makeG=function(def,W,H,demo){const g=mk(def,W,H,demo);if(demo||!ON[def.id])return g;
  /* g.next is a property with its own getter, so games that replace g.next in init (Stapelspeicher, Schach dem Virus) wait for the buzzer too.
     A game that keeps the old function and calls it inside its own (Schach) passes straight through: only the outermost call waits. */
  let inner=g.next,pass=false;
  const gated=f=>()=>{if(g.over)return;if(pass||!window.GWWeiter||!g.res||!g.w||g.s&&g.s.bot)return f();wait(g,()=>{pass=true;try{f()}finally{pass=false}})};
  Object.defineProperty(g,'next',{configurable:true,get:()=>gated(inner),set:f=>{inner=f}});
  if(WORD[def.id]){const w0=g.wait,min=WORD[def.id];g.wait=(t,f)=>w0(t,()=>t>=min&&window.GWWeiter?wait(g,f,'Weiter'):f())}
  return g};
/* the game stands still while the buzzer waits */
const s0=step;step=function(dt){if(G&&G.g===ME.g)return;s0(dt)};
const sp=stop;stop=function(){shut();sp()};
const st=start;start=function(){shut();st()};
const re=results;results=function(g,won,text){shut();re(g,won,text)};
}
