import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../assets/backup-vault-20261011.js',import.meta.url),'utf8');
const vault=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const local=new Map(), archive=new Map();
globalThis.localStorage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)};
let mode='open-stall',opens=0,aborts=0,closed=0,late;
globalThis.indexedDB={open(){
 opens++; const req={};
 const db={close(){closed++},transaction(_store,kind){
  const tx={abort(){aborts++;tx.onabort?.()}};
  tx.objectStore=()=>({
   get(k){const r={};queueMicrotask(()=>{if(mode==='read-stall')return;r.result=archive.get(k);r.onsuccess?.();tx.oncomplete?.()});return r},
   put(v,k){const r={};queueMicrotask(()=>{if(mode==='write-stall')return;archive.set(k,v);tx.oncomplete?.()});return r}
  });
  return tx;
 }};
 req.result=db;
 if(mode==='open-stall')late=()=>req.onsuccess?.();
 else queueMicrotask(()=>req.onsuccess?.());
 return req;
}};
const key=vault.AUTO_KEY;
const saved={savedAt:'2026-12-15T07:00:00Z',data:JSON.stringify({app:'lux-scholar-garden',state:{xp:1,daily:[],formalAttemptLog:Array.from({length:2600},()=>({synthetic:'x'.repeat(400)}))}})};
const original=JSON.stringify(saved);
local.set(key,original);
let start=Date.now();
assert.equal((await vault.migrateOldBackups()).failed,1);
assert.ok(Date.now()-start<8000,'stalled open must be bounded');
assert.equal(local.get(key),original,'never delete source after failed open');
late(); assert.equal(closed,1,'late open must close abandoned connection');
mode='write-stall';start=Date.now();
assert.equal((await vault.migrateOldBackups()).failed,1);
assert.ok(Date.now()-start<8000,'stalled write must be bounded');
assert.equal(local.get(key),original,'never delete source after failed write');
assert.equal(aborts,1);
mode='read-stall';start=Date.now();
assert.equal((await vault.migrateOldBackups()).failed,1);
assert.ok(Date.now()-start<8000,'stalled read must be bounded');
assert.equal(local.get(key),original);
assert.equal(aborts,2);
mode='ok';
assert.deepEqual(await vault.migrateOldBackups(),{moved:1,failed:0});
assert.equal(local.has(key),false,'remove only after verified archive');
assert.equal(archive.get(key).data,saved.data);
assert.ok(opens>=4,'failed connection retried');
console.log('PASS: stalled open/read/write, source preservation, late connection disposal, successful archive and verified retry');
