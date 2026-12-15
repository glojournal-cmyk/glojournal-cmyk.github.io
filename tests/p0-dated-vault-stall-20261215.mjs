import assert from 'node:assert/strict';
import {mergeDatedVaultRow} from '../assets/daily-ledger-vault-20261023.js';
const date='2026-12-14';
const row=progress=>({date,tasks:[{id:'y8-standard-b',target:10,progress,done:progress===10,assignedSubject:'biology',assignedTopic:'qa-synthetic-topic',assignedYear:9}],done:progress===10?1:0,total:1,complete:progress===10});
let durable=row(3),mode='stall-get',held,aborts=0,opens=0,latePuts=0;
globalThis.indexedDB={open(){
 opens++;
 const req={result:{close(){},transaction(){
  const scenario=mode;
  const tx={aborted:false,abort(){this.aborted=true;aborts++;this.onabort?.()}};
  let pending=null;
  tx.objectStore=()=>({
   get(){
    const r={result:structuredClone(durable)};
    if(scenario==='stall-get')held=r;
    else queueMicrotask(()=>{if(tx.aborted)return;r.onsuccess?.();if(scenario!=='stall-commit')queueMicrotask(()=>{if(!tx.aborted){if(pending)durable=pending;tx.oncomplete?.()}})});
    return r;
   },
   put(value){if(tx.aborted){latePuts++;return}pending=structuredClone(value)}
  });
  return tx;
 }}};
 queueMicrotask(()=>req.onsuccess?.());return req;
}};
await assert.rejects(mergeDatedVaultRow(row(4),40),/timed out/);
assert.equal(aborts,1);
assert.equal(durable.tasks[0].progress,3);
mode='ok';
assert.equal((await mergeDatedVaultRow(row(5),1000)).tasks[0].progress,5);
held.onsuccess?.();
assert.equal(latePuts,0);
assert.equal(durable.tasks[0].progress,5);
mode='stall-commit';
await assert.rejects(mergeDatedVaultRow(row(7),40),/timed out/);
assert.equal(aborts,2);
assert.equal(durable.tasks[0].progress,5);
mode='ok';
assert.equal((await mergeDatedVaultRow(row(8),1000)).tasks[0].progress,8);
assert.equal((await mergeDatedVaultRow(row(2),1000)).tasks[0].progress,8);
assert.equal(durable.tasks[0].progress,8);
assert.equal(opens,3);
console.log('DATED_VAULT_STALL_PASS: late read discarded, stalled commit aborted, new connection retries exact dated row, verified progress never lowered');
