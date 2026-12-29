/* Prüft Code.gs ohne Google: baut die wenigen Google-Dienste nach und spielt echte Anfragen durch.
   node tools/rangliste/test_server.mjs           Test
   node tools/rangliste/test_server.mjs --serve 8099   Server zum Ausprobieren (rangliste-config.js darauf zeigen lassen) */
import fs from "node:fs"; import vm from "node:vm"; import http from "node:http"; import crypto from "node:crypto"; import assert from "node:assert";
const src=fs.readFileSync(new URL("./Code.gs",import.meta.url),"utf8");
export function make(){
  let shift=0; const S={}, props={}, cache={};
  class D extends Date{ constructor(...a){ a.length?super(...a):super(Date.now()+shift); } static now(){ return Date.now()+shift; } }
  const sheet=n=>{ const s={r:[],max:1000}; return Object.assign(s,{
    getMaxRows:()=>s.max, insertRowsAfter:(_,k)=>{ s.max+=k; }, setFrozenRows(){}, getLastRow:()=>s.r.length, getDataRange:()=>({getValues:()=>{ const w=Math.max(...s.r.map(x=>x.length)); return s.r.map(x=>Array.from({length:w},(_,j)=>x[j]===undefined?"":x[j])); }}), deleteRow:i=>{ assert(i>1&&i<=s.r.length); s.r.splice(i-1,1); },
    getRange:(r,c,h=1,w=1)=>{ const R={ setNumberFormat:()=>R, setNumberFormats:()=>R, setFontWeight:()=>R, setValue:v=>{ s.r[r-1][c-1]=v; return R; },
      setValues:v=>{ assert(v.length===h&&v[0].length===w); v.forEach((x,i)=>{ while(s.r.length<r+i) s.r.push([]); x.forEach((y,j)=>{ s.r[r-1+i][c-1+j]=y; }); }); return R; },
      getValues:()=>s.r.slice(r-1,r-1+h).map(x=>Array.from({length:w},(_,j)=>x[c-1+j]===undefined?"":x[c-1+j])) }; return R; } }); };
  const fmt=(d,z)=>new Intl.DateTimeFormat("en-CA",{timeZone:z,year:"numeric",month:"2-digit",day:"2-digit"}).format(d);
  const G={Date:D,console,JSON,Math,String,Object,
    SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:n=>S[n]||null,insertSheet:n=>S[n]=sheet(n)}),flush(){}},
    LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]||null,setProperty:(k,v)=>{ props[k]=v; }})},
    CacheService:{getScriptCache:()=>({get:k=>cache[k]&&cache[k][1]>D.now()?cache[k][0]:null,put:(k,v,s)=>{ cache[k]=[v,D.now()+s*1e3]; },remove:k=>{ delete cache[k]; }})},
    ContentService:{MimeType:{JSON:1},createTextOutput:t=>({t,setMimeType(){ return this; }})},
    Utilities:{formatDate:fmt,getUuid:()=>crypto.randomUUID(),computeDigest:(a,t)=>crypto.createHash("sha256").update(t).digest(),base64Encode:b=>b.toString("base64"),DigestAlgorithm:{SHA_256:1},Charset:{UTF_8:1}}};
  vm.createContext(G); vm.runInContext(src,G);
  return {S,go:d=>{ shift+=d*864e5; },get:()=>JSON.parse(G.doGet().t),post:o=>JSON.parse(G.doPost({postData:{contents:typeof o==="string"?o:JSON.stringify(o)}}).t),setup:()=>G.einrichten()};
}
const serve=process.argv.indexOf("--serve");
if(serve>-1){
  const M=make(); M.setup();
  http.createServer((q,r)=>{ let b=""; q.on("data",d=>b+=d).on("end",()=>{ r.writeHead(200,{"access-control-allow-origin":"*","content-type":"application/json"}); r.end(JSON.stringify(q.method==="POST"?M.post(b):M.get())); }); }).listen(+process.argv[serve+1]||8099);
}else{
  const M=make(); M.setup();
  for(const n of ["","Max","Mustermann","MaxFuchs","PixelMax","Pixel","Fuchs","pixelfuchs","PixelFuchs1","PixelFuchs100","PixelFuchs MaxM","=1+1","a<b>"]) assert.equal(M.post({a:"join",n}).err,"name",n);
  const cl=fs.readFileSync(new URL("../../rangliste.js",import.meta.url),"utf8"), li=(t,v)=>t.match(new RegExp("[ ,]"+v+" ?= ?(?:'|\")([A-Za-zö ]+)(?:'|\")[.]split"))[1]; for(const v of ["A","Z"]) assert.equal(li(cl,v),li(src,v),"same word lists");
  const a=M.post({a:"join",n:"PixelFuchs"}), b=M.post({a:"join",n:"NeonWal7"}); assert(a.k&&b.k); assert.equal(M.post({a:"join",n:"PixelFuchs"}).err,"taken");
  assert(!JSON.stringify(M.S.Spieler.r).includes(a.k),"key must not be stored in plain text");
  const s=(p,d,c,x={})=>M.post({a:"sync",k:p.k,d,c,...x});
  assert.equal(s(a,"geraet1",100,{t:"vq",r:{golf:900}}).week,100); assert.equal(s(a,"geraet1",100).week,100,"sent twice counts once");
  assert.equal(s(a,"geraet2",40).week,140,"second device adds up"); assert.equal(s(a,"geraet1",60).week,140,"never less");
  assert.equal(s(b,"geraet3",300,{r:{golf:800,"=x":5}}).week,300);
  M.go(.001); let t=M.get(); assert.deepEqual(t.week.map(x=>x[0]),["NeonWal7","PixelFuchs"]); assert.deepEqual(t.rec,{golf:["PixelFuchs",900]}); assert(!JSON.stringify(t).includes("geraet"));
  assert.equal(s(b,"geraet3",99999).week,5000,"daily limit"); assert.equal(s({k:"falsch"},"geraet1",5).err,"gone"); assert.equal(M.post("kaputt").err,"format");
  assert.equal(M.post({a:"name",k:a.k,n:"NeonWal7"}).err,"taken"); assert.equal(M.post({a:"name",k:a.k,n:"ByteEule"}).n,"ByteEule"); assert.equal(M.get().rec.golf[0],"ByteEule");
  M.go(7); t=s(a,"geraet1",150).top; assert.equal(t.week.length,1); assert.deepEqual(t.week.map(x=>x.slice(0,2)),[["ByteEule",50]]); assert.deepEqual(t.last.l,[["NeonWal7",5000],["ByteEule",140]]); assert.equal(t.all[0][0],"NeonWal7");
  M.S.Spieler.r.find(r=>r[0]==="NeonWal7")[1]="x"; M.go(.001); t=M.get(); assert(!JSON.stringify(t).includes("NeonWal"),"hidden everywhere");
  M.go(181); s(a,"geraet1",160); assert.equal(M.S.Spieler.r.length,1,"unused names are deleted"); assert.equal(s(a,"geraet1",161).err,"gone");
  const c=M.post({a:"join",n:"NanoYeti"}); s(c,"geraet9",50,{r:{golf:5}}); assert(M.post({a:"leave",k:c.k}).ok); assert(!JSON.stringify([M.S.Spieler.r,M.S.Rekorde.r]).includes("NanoYeti"));
  console.log("Server: alles in Ordnung");
}
