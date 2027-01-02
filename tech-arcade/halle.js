/* Ehrenhalle der Rangliste: die drei Besten als Spielautomaten im Scheinwerferlicht, daneben die High Scores und die Sieger der letzten Woche.
   Auf den Spielkacheln steht, wer den Rekord hält. Daten und Mitmachen: ../rangliste.js. Ohne Rangliste (kein Server eingetragen) bleibt alles unsichtbar.
   Wer nicht mitmacht, lädt die Rangliste erst nach einem Klick (Verbindung zu Google). Klassen beginnen mit "eh-". */
{
const css=document.createElement('style');css.textContent=`
#halle{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(300px,1fr);gap:8px 30px;margin:0 0 26px;padding:0 26px 0 0;border-radius:26px;overflow:hidden;background:#0d0a1f;border:2px solid #ffd65c;scroll-margin-top:90px}
.eh-st{position:relative;display:grid;grid-template-columns:1fr 1.16fr 1fr;align-items:end;justify-items:center;gap:0 10px;min-height:400px;padding:26px 22px 34px;isolation:isolate;overflow:hidden;background:linear-gradient(#0000 80%,#2a1b58 80%,#130c2e)}
.eh-st::before,.eh-st::after{content:"";position:absolute;z-index:-1;top:-30px;left:50%;width:74%;height:112%;translate:-50% 0;background:linear-gradient(#ffe9a066,#ffe9a000 88%);clip-path:polygon(46% 0,54% 0,100% 100%,0 100%)}
.eh-st::after{width:120%;background:linear-gradient(100deg,#5fe3f333,#0000 60%),linear-gradient(260deg,#ff7eb633,#0000 60%);clip-path:polygon(6% 0,10% 0,44% 100%,2% 100%,2% 0,98% 0,98% 100%,56% 100%,90% 0,94% 0)}
.eh-a{--c:#d5e0e8;position:relative;width:min(100%,190px);display:grid;justify-items:center;margin:0}
.eh-a.p1{--c:#ffd65c;width:min(100%,228px)}.eh-a.p3{--c:#f0a468}
.eh-a>*{width:100%}.eh-m{padding:9px 8px;border-radius:12px 12px 0 0;background:var(--c);color:#160f2b;text-align:center;font:700 clamp(15px,1.6vw,21px)/1.1 Outfit,sans-serif;overflow-wrap:anywhere}
.p1 .eh-m{font-size:clamp(17px,2vw,27px);box-shadow:0 0 44px #ffd65c88}
.eh-sc{position:relative;padding:12px 14%;background:#1c1440;border-inline:7px solid color-mix(in srgb,var(--c) 60%,#160f2b)}
.eh-sc>div{position:relative;aspect-ratio:1/.86;display:grid;place-items:center;border-radius:10px;background:radial-gradient(#123b4d,#04101a);overflow:hidden}
.eh-sc>div::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(#0000 0 3px,#0003 3px 5px)}
.eh-sc .rl-bot{width:72%;height:auto}.eh-free{font:500 17px/1.2 'IBM Plex Mono',monospace;color:#7fe9f6;text-align:center}
.eh-cp{height:34px;background:linear-gradient(var(--c),color-mix(in srgb,var(--c) 55%,#160f2b));clip-path:polygon(4% 0,96% 0,100% 100%,0 100%);display:flex;align-items:center;justify-content:center;gap:9px}
.eh-cp i{width:12px;height:12px;border-radius:50%;background:#ff4d6d;box-shadow:inset 0 -3px 0 #0004}.eh-cp i:nth-child(2){background:#00b2ca}.eh-cp i:nth-child(3){background:#8fe388}.eh-cp i:first-child{width:8px;height:24px;border-radius:5px;background:#160f2b;margin-right:12px}
.eh-bo{padding:10px 6px 12px;background:#1c1440;border-inline:7px solid color-mix(in srgb,var(--c) 60%,#160f2b);text-align:center;color:var(--c)}
.eh-bo b{display:block;font:700 clamp(19px,2vw,28px)/1 Outfit,sans-serif;font-variant-numeric:tabular-nums}.eh-bo span{font-size:15px;color:#cdc4ec}
.p1 .eh-bo{padding-bottom:34px}.p2 .eh-bo{padding-bottom:18px}
.eh-kr{position:absolute;top:-25px;left:50%;translate:-50% 0;width:46px!important;height:30px;fill:#ffd65c}
.eh-r{padding:24px 0 22px;display:flex;flex-direction:column;gap:12px}
.eh-h{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 16px}.eh-h h2{font-size:clamp(28px,3vw,40px);color:#ffd65c}.eh-h p{margin:0;color:#cdc4ec;font-size:15px}
#app .eh-g{display:flex;gap:8px}#app .eh-g button{border-radius:999px}#app .eh-g [aria-pressed=true]{background:#ffd65c;border-color:#ffd65c;color:#160f2b}
.eh-l{list-style:none;margin:0;padding:0;font:500 17px/1.3 'IBM Plex Mono',monospace}.eh-l li{display:flex;gap:12px;align-items:center;padding:5px 8px;color:#dfe9ff}.eh-l li:nth-child(odd){background:#ffffff0a}.eh-l .rl-bot{width:24px;height:24px}.eh-l i{font-style:normal;min-width:2ch;text-align:right;color:#a99fd0}.eh-l b{flex:1;font-weight:500;overflow-wrap:anywhere}.eh-l .me{box-shadow:inset 0 0 0 1.5px #ffd65c;border-radius:6px;color:#ffd65c}
.eh-w{margin:0;color:#dfe9ff}.eh-w b{color:#ffd65c}.eh-b{display:flex;flex-wrap:wrap;gap:10px;margin-top:auto}
#grid .eh-k{position:absolute;left:8px;top:8px;display:flex;align-items:center;gap:6px;max-width:calc(100% - 16px);padding:5px 9px 5px 5px;border-radius:8px;background:#ffd65c;color:#1d1503;font:700 14px/1.1 Outfit,sans-serif}#grid .eh-k .rl-bot{width:20px;height:20px;background:#04101a;border-radius:4px}#grid a:has(.eh-k) em{top:44px}
@media(prefers-reduced-motion:no-preference){.p1 .rl-bot{animation:ehHop 1.1s steps(2) infinite}.eh-free{animation:ehBl 2.4s steps(1) infinite}@keyframes ehHop{50%{translate:0 -7%}}@keyframes ehBl{70%{opacity:.35}}}
@media(max-width:860px){#halle{grid-template-columns:minmax(0,1fr);padding:0}.eh-st{min-height:0;padding:34px 10px 24px;gap:0 6px}.eh-r{padding:18px 16px 20px}.eh-cp{height:26px;gap:5px}.eh-cp i{width:9px;height:9px}.eh-cp i:first-child{height:18px;margin-right:5px}.eh-sc{padding:8px 8%;border-inline-width:4px}.eh-bo{border-inline-width:4px}.eh-free{font-size:13px}.eh-bo span{font-size:13px}#grid .eh-k{font-size:12px}}
`;
let box=null,kind='week',tm=0;
const RL=()=>window.GWRang;
const crown='<svg class="eh-kr" viewBox="0 0 46 30" aria-hidden="true"><path d="M3 27 0 6l12 9L23 0l11 15 12-9-3 21z"/></svg>';
const left=()=>{const d=(8-(new Date().getDay()||7))%7||7;return d===1?'Endet heute um Mitternacht':d===2?'Endet morgen um Mitternacht':'Noch '+d+' Tage'};
function machine(p,i,may){const G=RL();return`<li class="eh-a p${i+1}">${i?'':crown}<div class="eh-m">${p?G.esc(p[0]).replace(/([a-zö])([A-Z])/,"$1<wbr>$2"):may?'Noch frei':'Wer führt?'}</div><div class="eh-sc"><div>${p?G.robot(p[0]):`<span class="eh-free">${may?'Dein<br>Platz?':'???'}</span>`}</div></div><div class="eh-cp" aria-hidden="true"><i></i><i></i><i></i></div><div class="eh-bo"><b>${p?G.nf(p[1]):'· · ·'}</b><span>Platz ${i+1}</span></div></li>`}
function draw(){
  const G=RL();if(!G||!G.robot)return;
  if(!box){document.head.append(css);box=document.createElement('section');box.id='halle';box.setAttribute('aria-labelledby','ehH');($('pick').parentNode===$('lobby')?$('pick'):$('lobby').querySelector('.top')).after(box);
    box.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k){kind=b.dataset.k;draw();box.querySelector(`[data-k=${kind}]`).focus()}else if(b.dataset.a==='see'){b.disabled=true;G.see()}else G.open()};
    if(G.may())G.load();clearInterval(tm);tm=setInterval(()=>{if(!document.hidden&&!$('lobby').hidden&&RL().may())RL().load()},60000);jump();greet()}
  const may=G.may(),l=may?G.list(kind):[],T=G.top(),r=G.rank(l),me=G.me(),w=may&&T.last&&T.last.l||[],a=document.activeElement,fk=box.contains(a)&&a.dataset?Object.entries(a.dataset)[0]:null;
  box.innerHTML=`<ol class="eh-st" style="list-style:none;margin:0">${[1,0,2].map(i=>machine(l[i],i,may)).join('')}</ol>
  <div class="eh-r"><div class="eh-h"><h2 id="ehH">Ehrenhalle</h2><p>${kind==='week'?left():'Alle Punkte seit dem Start'}</p></div>
  ${may?`<div class="eh-g" role="group" aria-label="Zeitraum"><button data-k="week" aria-pressed="${kind==='week'}">Diese Woche</button><button data-k="all" aria-pressed="${kind==='all'}">Gesamt</button></div>
  ${l.length>3?`<ol class="eh-l" start="4">${l.slice(3,8).map((p,i)=>`<li class="${r===i+4?'me':''}"><i>${i+4}</i>${G.robot(p[0])}<b>${G.esc(p[0])}</b><span>${G.nf(p[1])}</span></li>`).join('')}</ol>`:`<p class="eh-w">${G.err()||(l.length?'Hier ist noch viel Platz. Wer kommt als Nächstes?':'Die Automaten sind frei. Wer zuerst Punkte sammelt, steht hier im Licht.')}</p>`}
  ${w.length?`<p class="eh-w">Letzte Woche vorn: ${w.map(p=>`<b>${G.esc(p[0])}</b>`).join(', ')}</p>`:''}`:'<p class="eh-w">Hier stehen die Besten des ganzen Gateways: mit Punkten aus allen Quiz, Trainern und Spielen.</p><p class="eh-w" style="font-size:15px;color:#cdc4ec">Die Rangliste liegt bei Google. Sie wird erst geladen, wenn du auf einen der Knöpfe tippst.</p>'}
  <div class="eh-b">${may?'':'<button class="go" data-a="see">Rangliste zeigen</button>'}<button ${may&&!me?'class="go" ':''}data-a="open">${me?'Meine Punkte':'Mitmachen'}</button></div></div>`;
  if(fk){const b=box.querySelector(`[data-${fk[0]}="${fk[1]}"]`);if(b)b.focus({preventScroll:true})}
  kings();
}
function kings(){const G=RL(),rec=G&&G.top&&G.may()&&G.top().rec||{};document.querySelectorAll('#grid .eh-k').forEach(e=>e.remove());
  document.querySelectorAll('#grid canvas').forEach(c=>{const k=rec[c.dataset.id];if(k)c.insertAdjacentHTML('afterend',`<small class="eh-k" title="Rekord im ganzen Gateway">${G.robot(k[0])}${G.esc(k[0])} ${G.nf(k[1])}</small>`)})}
const cards0=cards;cards=function(){cards0();kings()};$('find').oninput=()=>cards();
/* Erster Besuch: zum Mitmachen einladen, sobald die Spielauswahl zu sehen ist (nicht mitten in einem Spiel) */
let ht0=0;function greet(){clearTimeout(ht0);ht0=setTimeout(()=>{if(!$('lobby').hidden&&RL()&&RL().hello)RL().hello()},1200)}
function jump(){if(box&&location.hash==='#rangliste')setTimeout(()=>box.scrollIntoView({block:'start'}),60)}
/* Runde zu Ende: Punkte melden. Zwei Personen an einem Gerät zählen nicht. */
const fin0=results;results=function(g,won,text){fin0(g,won,text);const G=RL();if(G&&g.score>0&&!g.s.two)G.game('sh',g.score/10,g.def.id,g.score)};
addEventListener('gwrang',draw);addEventListener('gwrang:open',()=>{if(live())togglePause(true)});addEventListener('hashchange',()=>{jump();greet()});
draw();
}
