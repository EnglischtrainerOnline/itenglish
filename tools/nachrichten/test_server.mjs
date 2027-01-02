/* Prüft Code.gs ohne Google: node tools/nachrichten/test_server.mjs */
import fs from "fs"; import vm from "vm"; import assert from "assert"; import crypto from "crypto";
const P={},C={},sent=[]; let code=200;
const G={console:{log(){},error:console.error},
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>P[k]??null,setProperty:(k,v)=>{assert(Buffer.byteLength(v)<9000);P[k]=v;},deleteProperty:k=>{delete P[k];}})},
 CacheService:{getScriptCache:()=>({get:k=>C[k]??null,put:(k,v)=>{C[k]=v;}})}, LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
 ContentService:{MimeType:{JSON:1,TEXT:2},createTextOutput:s=>({s,setMimeType(){return this;}})},
 Utilities:{getUuid:()=>crypto.randomUUID(),newBlob:t=>({getBytes:()=>[...Buffer.from(t)]})},
 UrlFetchApp:{getRequest(){},fetch:(u,o)=>{ if(code==="throw") throw Error("x"); sent.push([u,JSON.parse(o.payload)]); return {getResponseCode:()=>code}; }}};
vm.createContext(G); vm.runInContext(fs.readFileSync(new URL("Code.gs",import.meta.url),"utf8"),G);
const post=q=>JSON.parse(G.doPost({postData:{contents:JSON.stringify(q)}}).s), get=p=>G.doGet({parameter:p}).s, S="\n#~#\n";
assert.equal(post({a:"test",c:""}).err,"code"); assert.equal(get({k:""}),"ERR|key");            /* vor dem Einrichten: niemand */
G.einrichten(); const c=P.TRAINER_CODE,k=P.SL_SCHLUESSEL; G.einrichten(); assert.equal(P.TRAINER_CODE,c); assert(c.length===32&&c!==k);
assert.equal(post({a:"test",c:k}).err,"code"); assert.equal(get({k:c}),"ERR|key");
assert.deepEqual(post({a:"test",c}),{ok:1,dc:0,sl:-1});
assert.equal(post({a:"send",c,t:"Hi",dc:1,id:"aaaaaaaa"}).dc,"none");
P.DISCORD_WEBHOOK="https://evil.example/api/webhooks/1/x"; assert.equal(post({a:"test",c}).dc,0);
P.DISCORD_WEBHOOK="https://discord.com/api/webhooks/123/ab-C_d";
assert.equal(get({k,after:"-1",c:"3"}),"GW1|0"); assert.deepEqual(post({a:"test",c}),{ok:1,dc:1,sl:3});
let r=post({a:"send",c,t:"Hello @everyone\r\nGrüße",dc:1,sl:1,id:"bbbbbbbb"}); assert.deepEqual(r,{ok:1,sl:1,dc:"ok"}); assert.deepEqual(sent[0][1].allowed_mentions,{parse:[]});
assert.equal(post({a:"send",c,t:"Hello",dc:1,sl:1,id:"bbbbbbbb"}).again,1); assert.equal(sent.length,1);
assert.equal(get({k,after:"0"}),"GW1|1"+S+"Hello @everyone\nGrüße"); assert.equal(get({k,after:"1"}),"GW1|1"); assert.equal(get({k,after:"99"}),"GW1|1");
assert.equal(post({a:"send",c,t:"ü".repeat(451),sl:1,id:"cccccccc"}).err,"long"); assert.equal(post({a:"send",c,t:"ü".repeat(450),sl:1,id:"dddddddd"}).ok,1);
assert.equal(post({a:"send",c,t:"  ",sl:1}).err,"empty"); assert.equal(post({a:"send",c,t:"x"}).err,"format");
for(const [s,w] of [[429,"self"],[403,"self"],[404,"gone"],[500,"fail"],["throw","fail"]]){ code=s; r=post({a:"send",c,t:"x",dc:1,id:"e".repeat(8)+w+(s+"").toLowerCase()}); assert.equal(r.dc,w); assert.equal(!!r.hook,w==="self"); }
code=429; assert.equal(get({k,say:"from Virtlantis"}),"OK|self"); code=200; assert.equal(get({k,say:"from Virtlantis"}),"OK|ok");
assert(!get({k,say:"a#~#b"}).includes("ERR")); 
for(let i=0;i<20;i++) post({a:"send",c,t:"n"+i,sl:1}); assert.equal(get({k,after:"1"}).split(S).length-1,8);
const n=+P.seq,m=JSON.parse(P["m"+n%8]); m.d-=7*36e5; P["m"+n%8]=JSON.stringify(m); assert.equal(get({k,after:String(n-1)}),"GW1|"+n);
C.hour="40"; assert.equal(post({a:"send",c,t:"x",sl:1}).err,"many");
G.neueCodes(); assert.equal(post({a:"test",c}).err,"code");
console.log("Server: alles in Ordnung");
