import test from 'node:test';
import assert from 'node:assert/strict';
import {academicUse,isolatedRecoveryBank,supportsRecovery} from '../assets/academic-registry.js';
import {authorisedRecovery} from '../assets/isolated-recovery-58-20261220.js';
const date='2026-12-15',today='2026-12-18';
test('58 authorised records: exact rolling production scope and local fixture isolation',()=>{
 const ids=new Set();
 for(const {exact,items} of Object.values(authorisedRecovery)){
  const first=items[0];
  for(const q of items){
   assert.equal(q.status,'disabled');
   assert(!q.formal&&!q.enabled);
   assert(!ids.has(q.id));ids.add(q.id);
   assert.equal(academicUse({...q,questionId:q.id}).practiceRecovery,false);
  }
  for(const [fixture,[id,href,target]] of Object.entries(exact)){
   const task={id,href,target,dailyV3:true,planDate:date,assignedTopic:first.topicId,assignedSubject:first.subject,assignedYear:first.year};
   globalThis.__scholarRecoveryAcceptance=fixture;
   globalThis.location={hostname:'glojournal-cmyk.github.io'};
   // c7423b2: release is constrained by the exact authorised assignment, not a host switch.
   delete globalThis.__scholarRecoveryAcceptance;
   assert.deepEqual(isolatedRecoveryBank(date,today,task).map(q=>q.id),items.map(q=>q.id));
   for(const bad of [{href:href+'#changed'},{target:target+1},{assignedTopic:'unapproved'},{planDate:'2026-12-14'}])
     assert.deepEqual(isolatedRecoveryBank(date,today,{...task,...bad}),[]);
   assert.deepEqual(isolatedRecoveryBank(date,'2026-12-19',task),[]);
   globalThis.__scholarRecoveryAcceptance=fixture;
   globalThis.location.hostname='127.0.0.1';
   const bank=isolatedRecoveryBank(date,today,task);
   assert.deepEqual(bank.map(q=>q.id),items.map(q=>q.id));
   assert(bank.every(q=>supportsRecovery(q,task)&&q.status==='enabled'&&q.formal));
   if(id.startsWith('y8-mastery'))assert(bank.every(q=>q.format!=='mc_single'));
   assert.deepEqual(isolatedRecoveryBank(date,'2026-12-19',task),[]);
   assert.deepEqual(isolatedRecoveryBank(date,today,{...task,href:href+'#changed'}),[]);
   assert.deepEqual(isolatedRecoveryBank(date,today,{...task,planDate:'2026-12-14'}),[]);
   if(Object.keys(exact).length===1){
    globalThis.__scholarRecoveryAcceptance=fixture==='history'?'synthetic':'history';
    assert.deepEqual(isolatedRecoveryBank(date,today,task),[]);
   }
  }
 }
 assert.equal(ids.size,58);
 delete globalThis.location;
 delete globalThis.__scholarRecoveryAcceptance;
});
