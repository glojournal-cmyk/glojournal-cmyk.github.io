import {test} from 'node:test';
import assert from 'node:assert/strict';
import {restoreArchivedVocabProof} from '../assets/v3-vocab-recovery-archive-proof-20261213.js';
import {prepareV3VocabRecovery,scoreV3VocabRecovery,extendV3VocabRecovery} from '../assets/daily-v3-vocab-recovery-ledger-20261206.js';
const date='2026-12-12',today='2026-12-13',subject='french',taskId=subject+'-vocab',now=today+'T12:00:00Z';
const task={id:taskId,planDate:date,dailyV3:true,vocabSplit:true,target:30,progress:12,done:false,href:'/study/french/practise?daily=1&locked=1&year=8&mode=y8vocab&task=french-vocab'};
const pin=(year,i)=>({year,questionId:'q'+year+'-'+i,concept:subject+'-y'+year+'-vocab-word'+year+'-'+i,topicId:'topic'+year});
const pool=[...Array.from({length:30},(_,i)=>pin(8,i)),...Array.from({length:20},(_,i)=>pin(9,i))];
const event=(q,extra={})=>({at:date+'T10:00:00Z',day:date,attemptId:q.questionId,questionId:q.questionId,subject,year:q.year,topicId:q.topicId,vocabConcept:q.concept,dailyTaskId:taskId,dailyVocab:subject,correct:true,formal:true,repair:false,...extra});
const state={today,dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog:[]};
const snapshot=log=>({previous:{data:JSON.stringify({app:'lux-scholar-garden',state:{today:date,daily:[task],formalAttemptLog:log}})}});
const original=[...pool.slice(0,8),...pool.slice(30,34)].map(q=>event(q));
test('restore exact 12/30 original credits from genuine archived words, not aggregate alone',()=>{
 const before=JSON.stringify(state),input={state,date,today,subject,pool};
 const restored=restoreArchivedVocabProof({...input,snapshots:snapshot(original)});
 assert.equal(restored.restored,true);assert.equal(restored.added,12);
 assert.equal(restored.proof.older,8);assert.equal(restored.proof.newer,4);
 assert.equal(JSON.stringify(state),before);
 assert.equal(restoreArchivedVocabProof({...input,snapshots:snapshot(original.slice(0,11))}).restored,false);
 assert.equal(restoreArchivedVocabProof({...input,snapshots:snapshot([])}).restored,false);
});
test('archive cannot credit assisted, wrong-date or conflicting evidence',()=>{
 const input={state,date,today,subject,pool};
 for(const extra of [{assisted:true},{day:'2026-12-11'},{correct:false},{at:'2026-12-11T10:00:00Z'}]){
  const log=[...original.slice(0,11),{...original[11],...extra}];
  assert.equal(restoreArchivedVocabProof({...input,snapshots:snapshot(log)}).restored,false);
 }
 const conflicting={...state,formalAttemptLog:[{...original[0],correct:false}]};
 assert.equal(restoreArchivedVocabProof({...input,state:conflicting,snapshots:snapshot(original)}).restored,false);
});
test('exhausted approved Recovery can retry wrong words using new immutable slots',()=>{
 const small=[pin(8,0),pin(9,0)];
 const zero={...state,dailyLog:{[date]:{date,tasks:[{...task,progress:0}]}}};
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const input={state:zero,date,today,subject,pool:small,storage,now};
 const prepared=prepareV3VocabRecovery(input);assert.equal(prepared.eligible,true,prepared.reason);
 const journal=prepared.record.items.map((q,i)=>({at:today+'T12:01:00Z',day:today,attemptId:'first'+i,questionId:q.questionId,slotId:q.slotId,subject,year:q.year,topicId:q.topicId,vocabConcept:q.concept,dailyTaskId:taskId,recoveryFor:date,correct:q.purpose==='extra-practice',formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false}));
 const marked={...input,state:{...zero,formalAttemptLog:journal},now:today+'T12:02:00Z'};
 const score=scoreV3VocabRecovery(marked);assert.equal(score.exhausted,true);assert.equal(score.progress,0);
 const extension=extendV3VocabRecovery(marked);assert.equal(extension.eligible,true,extension.reason);
 assert.equal(extension.added,30);
 assert.deepEqual(extension.record.items.slice(0,prepared.record.items.length),prepared.record.items);
 const slots=extension.record.items.map(q=>q.slotId||q.questionId);assert.equal(new Set(slots).size,slots.length);
 assert.equal(scoreV3VocabRecovery(marked).progress,0);
});

import {readAllEvidenceBackups,MANUAL_KEY} from '../assets/backup-vault-20261011.js';
test('both copies preserve original 12 vocabulary answers and exact 8+4 year split',async()=>{
 const snap=log=>({data:JSON.stringify({app:'lux-scholar-garden',state:{today:date,xp:0,daily:[task],formalAttemptLog:log}})});
 const local={...snap(original),savedAt:date+'T13:00:00Z'},vault={...snap([]),savedAt:today+'T08:00:00Z'};
 const raw=JSON.stringify(local),storage={getItem:k=>k===MANUAL_KEY?raw:null,setItem:()=>assert.fail('read only'),removeItem:()=>assert.fail('read only')};
 const snapshots=await readAllEvidenceBackups({storage,readSnapshot:async k=>k===MANUAL_KEY?vault:null});
 const result=restoreArchivedVocabProof({state,date,today,subject,pool,snapshots});
 assert.equal(result.restored,true,JSON.stringify(result));assert.equal(result.added,12);assert.equal(result.proof.older,8);assert.equal(result.proof.newer,4);
 const identical=await readAllEvidenceBackups({storage,readSnapshot:async k=>k===MANUAL_KEY?local:null});
 assert.equal(Object.keys(identical).length,1);
 const missing=await readAllEvidenceBackups({storage:{getItem:()=>null},readSnapshot:async()=>null});
 assert.equal(restoreArchivedVocabProof({state,date,today,subject,pool,snapshots:missing}).restored,false);
 assert.equal(storage.getItem(MANUAL_KEY),raw);
});
