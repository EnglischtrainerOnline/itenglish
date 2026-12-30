/* Weiter-Buzzer in der Spielhalle (30.12.2026): Nach einer beantworteten Frage bleibt das Spiel stehen, unten erscheint der Buzzer aus ../weiter.js.
   Drücken (Klick, Tippen oder Enter): Walzen drehen sich, dann kommt die nächste Frage. Keine Punkte dafür. Ohne ../weiter.js läuft alles wie vorher.
   Muss nach pause.js und vor juice.js geladen werden.
   Wie es angeschlossen ist: g.next() wartet auf den Buzzer, wenn die Frage auf dem Bildschirm schon beantwortet ist (g.res). Ein Themenwechsel oder die erste Frage warten nicht.
   Wortspiele mit einem Wort nach dem anderen (WORD) warten vor dem nächsten Wort. Nicht dabei (SKIP und eigene Abläufe): Tauziehen (Tempo-Duell), Begriffsregen, IT-Duell,
   Stapelspeicher, Schach dem Virus und die Wortspiele ohne Fragenwechsel (Memory, Rätsel, Stimmt's?, Tipp-Rennen, Meteor, Helpdesk, Patchpanel). */
{
const SKIP={tau:1,regen:1,fighter:1},WORD={akku:1,code:1,salat:1,satz:1};
let G=null;
const back=()=>{const i=ME.def&&ME.def.dom?$('dom').querySelector('input'):cv;if(i)try{i.focus({preventScroll:true})}catch(e){}};
const shut=()=>{if(G){G.gate.close();G=null}};
function wait(g,f,label){
  if(G)return;
  const lk=g.lock,th=g.then;g.lock=9e9;g.keys={};
  const gate=GWWeiter.gate($('stage'),{label,sound:()=>store.snd,busy:()=>ME.pause||ME.hold,go(){G=null;if(g.over||ME.g!==g)return;g.lock=lk>1e8?0:lk;g.then=th;g.keys={};back();f()}});
  G={g,gate};
}
const mk=makeG;makeG=function(def,W,H,demo){const g=mk(def,W,H,demo);if(demo||SKIP[def.id])return g;
  const nx=g.next;g.next=()=>{if(g.over)return;if(!window.GWWeiter||!g.res||!g.w||g.s&&g.s.bot)return nx();wait(g,nx)};
  if(WORD[def.id]){const w0=g.wait;g.wait=(t,f)=>w0(t,()=>t>=1.5&&window.GWWeiter?wait(g,f,'Weiter'):f())}
  return g};
/* the game stands still while the buzzer waits */
const s0=step;step=function(dt){if(G&&G.g===ME.g)return;s0(dt)};
const sp=stop;stop=function(){shut();sp()};
const st=start;start=function(){shut();st()};
const re=results;results=function(g,won,text){shut();re(g,won,text)};
}
