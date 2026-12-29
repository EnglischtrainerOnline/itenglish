/* „Pause + Info“ in jedem Spiel der Spielhalle (29.12.2026): Leertaste, Knopf oder P hält an und zeigt die Karte aus infokarte.js. Begriffsregen hat seine eigene.
   Muss nach lobby.js und vor juice.js geladen werden (juice.js nimmt die erste Taste, um die Titelkarte zu schließen).
   Die Leertaste schießt deshalb nirgends mehr: Aktion = Enter, dazu Pfeil hoch in Spielen, die ihn nicht brauchen (core.js, keyOfEvent()); Blocken im IT-Duell = F.
   Gesuchter Begriff einer offenen Aufgabe: now(). Neue Wortspiele: this.ws und this.k, this.w oder g.cur() setzen, dann klappt es von selbst. */
{
const mine=()=>ME.g&&ME.def&&ME.def.id!=='regen';
const mk=makeG;makeG=function(def,W,H,demo){const g=mk(def,W,H,demo);if(demo)return g;g.seen=[];
  const log=w=>{if(!w)return;g.seen=[w,...g.seen.filter(x=>x!==w)].slice(0,6)},good=g.good,bad=g.bad;
  g.good=(w,p)=>{const r=good(w,p);g.slip=false;log(w);return r};g.bad=w=>{bad(w);log(w)};return g};
const now=g=>{const d=ME.def;let w=g.cur?g.cur():!d.dom||d.id==='stimmts'?g.w:d.off?null:d.id==='akku'?d.w:/^(code|salat|satz)$/.test(d.id)?d.ws&&d.ws[d.k]:null;
  return w&&!g.res&&!g.quiet&&w!==g.seen[0]&&!(d.id==='fighter'&&g.s.card!=='ask')?w:null};
const ask=(g,w)=>ME.def.id==='stimmts'?'Passt die Übersetzung zu „'+w.en+'“?':ME.def.id==='fighter'?($('fOv').querySelector('h2')||{}).textContent||w.de:ME.def.dom?w.de:$('q').textContent;
/* typing race: the English word is on the screen anyway, so show it at once */
function card(){const g=ME.g,w=now(g),t=ME.def.id==='tipprennen'&&ME.def.ws[g.s.k];
  IK.show({in:$('stage'),head:t?'Du tippst gerade:':'',last:t||g.seen[0],old:t?g.seen:g.seen.slice(1),ask:w?ask(g,w):'',reveal:w?()=>{g.slip=true;if(!g.missed.includes(w))g.missed.push(w);return w}:null,go:()=>togglePause(false)})}
function back(){const i=ME.def.dom?$('dom').querySelector('input'):cv;if(i)i.focus({preventScroll:true})}
/* the fighter has its own windows (choose a fighter, result), no card over them */
const busy=()=>ME.def.id==='fighter'&&(ME.g.s.card&&ME.g.s.card!=='ask'||ME.g.s.ph==='pick'||ME.g.s.ph==='wait');
const lab=()=>{$('bPause').innerHTML=IK.label(ME.pause)};
const tp=togglePause;togglePause=function(v){if(mine()&&v!==false&&!ME.pause&&busy())return;tp(v);if(!mine()){return}lab();if(ME.pause&&ME.run&&!ME.g.over)card();else if(IK.on()){IK.hide();back()}};
const st=start;start=function(){IK.hide();st();$('bPause').classList.add('ikB');$('bPause').title='Spiel anhalten und den letzten Begriff nachlesen (Leertaste)';$('bPause').hidden=false;if(mine())lab()};
const sp=stop;stop=function(){IK.hide();sp()};
const re=results;results=function(g,won,text){IK.hide();re(g,won,text)};
IK.space(()=>mine()&&ME.run&&!ME.g.over&&!ME.hold&&!$('play').hidden&&!busy(),()=>togglePause(),()=>$('stage'));
IK.css();
}
