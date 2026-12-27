/* Schneller laden (27.12.2026): Der Browser behält schon geladene Dateien des Gateways und fragt nicht bei jedem Besuch neu nach.
   Angemeldet von suche.js, gilt nur für …/itenglish/.
   So bleibt alles aktuell: Seiten (HTML) kommen immer vom Server. GitHub Pages gibt allen Dateien einer Veröffentlichung fast dieselbe Zeit
   (Last-Modified, live gemessen: wenige Sekunden Abstand; SPAN lässt 25 Sekunden zu, zwei Veröffentlichungen liegen immer weiter auseinander). Ist die Seite neuer als eine gespeicherte Datei, wird diese Datei neu geholt. Zusätzlich wird jede gespeicherte Datei
   im Hintergrund geprüft, wenn sie älter als zehn Minuten ist.
   Ohne Verbindung: Es kommt die letzte gespeicherte Fassung.
   Ausschalten: in suche.js OFF=true setzen. Dann meldet sich diese Datei auf allen Geräten ab und löscht ihren Speicher. */
"use strict";
const NAME="itgw-1", ROOT=self.registration.scope, MARK=ROOT+"__stand", OLD=6e5, SPAN=25e3;
let stand=0, loaded=null;
const time=(r,h)=>Date.parse(r&&r.headers.get(h)||"")||0;
const box=()=>caches.open(NAME);
const recall=()=>loaded||(loaded=box().then(c=>c.match(MARK)).then(r=>r?r.text():"0").then(t=>{ stand=Math.max(stand,+t||0); },()=>{}));
async function newer(t){ await recall(); if(t>stand){ stand=t; try{ await (await box()).put(MARK,new Response(String(t))); }catch(e){} } }
async function keep(key,res){ if(res.status===200&&res.type==="basic"&&time(res,"last-modified")) try{ await (await box()).put(key,res); }catch(e){} return res; }
const clean=u=>u.split("#")[0];
const pageKey=u=>clean(u).split("?")[0];

self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k.startsWith("itgw-")&&k!==NAME) await caches.delete(k);
  if(self.registration.navigationPreload) try{ await self.registration.navigationPreload.enable(); }catch(x){}
  await self.clients.claim();
})()));

/* Seite: immer vom Server, gespeicherte Fassung nur ohne Verbindung */
async function page(e){
  const key=pageKey(e.request.url);
  try{
    const res=(await e.preloadResponse)||(await fetch(e.request));
    if(res.status===200){ await newer(time(res,"last-modified")); e.waitUntil(keep(key,res.clone())); }
    return res;
  }catch(x){ const old=await (await box()).match(key); if(old) return old; throw x; }
}
/* Datei: gespeicherte Fassung, wenn sie zur Veröffentlichung passt, sonst vom Server */
async function file(e){
  const q=e.request, key=clean(q.url); let c=null, hit=null;
  try{ c=await box(); await recall(); if(q.cache!=="reload") hit=await c.match(key); }catch(x){}
  if(hit&&stand&&time(hit,"last-modified")>=stand-SPAN){
    if(Date.now()-time(hit,"date")>OLD) e.waitUntil(fetch(key,{cache:"no-cache"}).then(r=>keep(key,r)).catch(()=>{}));
    return hit;
  }
  try{
    const res=await fetch(hit?new Request(key,{cache:"no-cache"}):q);
    e.waitUntil(keep(key,res.clone()));
    return res;
  }catch(x){ if(hit) return hit; throw x; }
}
self.addEventListener("fetch",e=>{
  const q=e.request;
  if(q.method!=="GET"||!q.url.startsWith(ROOT)||q.cache==="no-store"||q.headers.has("range")) return;
  if(q.mode==="navigate") e.respondWith(page(e));
  else if(q.mode==="same-origin"||q.mode==="cors"||q.mode==="no-cors") e.respondWith(file(e));
});

/* Nachricht von suche.js: {warm:[Adressen]} im Hintergrund speichern, {off:true} alles abmelden */
self.addEventListener("message",e=>{
  const d=e.data||{};
  if(d.off) e.waitUntil(caches.delete(NAME).then(()=>self.registration.unregister()));
  if(Array.isArray(d.warm)) e.waitUntil((async()=>{
    await recall(); const c=await box(), todo=[...new Set(d.warm.map(clean))].filter(u=>u.startsWith(ROOT));
    const work=async()=>{ for(let u;u=todo.shift();) try{
      const old=await c.match(u); if(old&&stand&&time(old,"last-modified")>=stand-SPAN) continue;
      const r=await fetch(u,{priority:"low"}); if((r.headers.get("content-type")||"").startsWith("text/html")) await newer(time(r,"last-modified"));
      await keep(u,r);
    }catch(x){} };
    await Promise.all([work(),work()]);
  })());
});
