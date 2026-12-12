import test from 'node:test';
import assert from 'node:assert/strict';
import {unopenedV3ReplacementStatus,prepareUnopenedV3Replacement} from '../assets/daily-v3-unopened-replacement-20261207.js';
const date='2026-12-06',today='2026-12-07',now=today+'T12:00:00Z';
const state={today,daily:[],dailyLog:{},formalAttemptLog:[],xp:7902,mp:40};
const input={state,date,today,now,legacyPlan:[],recoveryReservations:{ready:true,ids:new Set(),concepts:new Set()}};
test('unopened V3 replacement uses eleven dated tasks and 175 quota; not historical completion',()=>{
 const before=JSON.stringify(state),result=prepareUnopenedV3Replacement(input);
 assert.equal(result.eligible,true,result.reason);
 assert.equal(result.row.tasks.length,11);assert.equal(result.row.tasks.reduce((n,t)=>n+t.target,0),175);
 assert.equal(result.row.recoveryFallback,true);assert.equal(result.row.replacementCreatedOn,today);
 assert.ok(result.row.tasks.every(t=>t.recoveryFallback&&t.planDate===date&&t.progress===0&&!t.done));
 assert.equal(result.row.done,0);assert.equal(result.row.complete,false);
 assert.equal(JSON.stringify(state),before);
});
test('no replacement over saved plans or historical evidence even with zero recorded credit',()=>{
 for(const patch of [{dailyLog:{[date]:{tasks:[]}}},{daily:[{planDate:date,progress:0}]},{formalAttemptLog:[{day:date,dailyTaskId:'latin-vocab',correct:false}]},{formalAttemptLog:[{recoveryFor:date}]},{dailyVocabByDay:{[date]:{}}},{dailyCompleteAwarded:{[date]:true}}]){
  assert.equal(prepareUnopenedV3Replacement({...input,state:{...state,...patch}}).eligible,false);
 }
});
test('calendar window, real creation date and reservations fail closed',()=>{
 assert.equal(unopenedV3ReplacementStatus({...input,today:'2026-12-09',state:{...state,today:'2026-12-09'}}).eligible,false);
 assert.equal(unopenedV3ReplacementStatus({...input,date:'2026-12-05'}).eligible,false);
 assert.equal(prepareUnopenedV3Replacement({...input,now:date+'T12:00:00Z'}).eligible,false);
 assert.equal(prepareUnopenedV3Replacement({...input,recoveryReservations:{ready:false}}).eligible,false);
});

import {mergeDailyRecordRow} from '../assets/daily-record-integrity-20261018.js';
test('a restored original assignment always wins over an unopened replacement without combining task credit',()=>{
 const fallback=prepareUnopenedV3Replacement(input).row;
 const original={date,tasks:[{id:'y8-standard-b',target:10,progress:4,done:false,assignedTopic:'original-topic'}],done:0,total:1,complete:false};
 assert.deepEqual(mergeDailyRecordRow(original,fallback,date),original);
 assert.deepEqual(mergeDailyRecordRow(fallback,original,date),original);
 const other={...fallback,replacementCreatedAt:today+'T13:00:00Z',tasks:fallback.tasks.map(t=>({...t,progress:1}))};
 assert.deepEqual(mergeDailyRecordRow(fallback,other,date),fallback);
});

import {createUnopenedV3Replacement} from '../assets/daily-v3-unopened-replacement-20261207.js';
test('replacement controller checks archives and inserts before exposing a plan, without touching rewards or today',async()=>{
 let live={...state},writes=0,events=[];
 const store={getState:()=>live,setState:patch=>{events.push('show');writes++;live={...live,...patch}}};
 const args={store,date,today:()=>today,now:()=>now,verifyArchives:async()=>{events.push('check');return true},buildLegacy:()=>[],recoveryReservations:()=>input.recoveryReservations,insert:async row=>{events.push('save');assert.equal(live.dailyLog[date],undefined);return true}};
 assert.equal((await createUnopenedV3Replacement({...args,verifyArchives:async()=>false})).eligible,false);assert.equal(writes,0);
 assert.equal((await createUnopenedV3Replacement({...args,insert:async()=>false})).eligible,false);assert.equal(writes,0);
 events=[];const result=await createUnopenedV3Replacement(args);
 assert.equal(result.eligible,true,result.reason);assert.deepEqual(events,['check','save','show']);
 assert.equal(writes,1);assert.equal(live.today,today);assert.equal(live.xp,state.xp);assert.equal(live.mp,state.mp);assert.equal(live.daily,state.daily);
 assert.equal((await createUnopenedV3Replacement(args)).eligible,false);assert.equal(writes,1);
});
test('a live original arriving during the archive check blocks replacement',async()=>{
 let live={...state};let inserted=false;
 const store={getState:()=>live,setState:()=>assert.fail('must not overwrite')};
 const result=await createUnopenedV3Replacement({store,date,today:()=>today,now:()=>now,verifyArchives:async()=>{live={...live,dailyLog:{[date]:{tasks:[{id:'original'}]}}};return true},buildLegacy:()=>[],recoveryReservations:()=>input.recoveryReservations,insert:async()=>{inserted=true;return true}});
 assert.equal(result.eligible,false);assert.equal(inserted,false);
});

import {chooseReplacementPracticeScopes} from '../assets/daily-v3-unopened-replacement-20261207.js';
import {approvedPracticeRecoveryTopics} from '../assets/daily-v3-practice-recovery-plan-20261206.js';
test('replacement scopes are separately whitelisted, year-correct and do not consume other task topics',()=>{
 const plan=[{id:'y8-standard-a',target:10,assignedYear:8,assignedTopic:'unapproved-science',assignedSubject:'chemistry'},{id:'y8-mastery-a',target:20,assignedYear:8,assignedTopic:'unapproved-physics'},{id:'year9-light',target:15,assignedYear:9,assignedTopic:'exam-french-school'}];
 const current=[{assignedTopic:'la-y8-perfect-cues'},{languageSplit:{french:{topicId:'fr-y8-s06-present-tense'}}}];
 const result=chooseReplacementPracticeScopes(plan,current,{ids:new Set(),concepts:new Set()});
 assert.ok(result.every(t=>t.replacementPractice&&!t.supplyBlocked&&approvedPracticeRecoveryTopics.some(e=>e.topicId===t.assignedTopic&&e.year===t.assignedYear)));
 assert.equal(new Set(result.map(t=>t.assignedTopic)).size,3);
 assert.ok(result.every(t=>!['la-y8-perfect-cues','fr-y8-s06-present-tense'].includes(t.assignedTopic)));
 assert.deepEqual(result.map(t=>t.target),[10,20,15]);
});


test('stalled read-only archive check releases caller without inserting a replacement',async()=>{
 let finishRead,inserted=0;
 const live={...state};
 const store={getState:()=>live,setState:()=>assert.fail('must not expose a plan')};
 const result=await createUnopenedV3Replacement({store,date,today:()=>today,now:()=>now,verifyArchives:()=>new Promise(resolve=>{finishRead=resolve}),buildLegacy:()=>[],recoveryReservations:()=>input.recoveryReservations,insert:async()=>{inserted++;return true},archiveTimeoutMs:10});
 assert.equal(result.eligible,false);assert.equal(result.reason,'replacement-storage-unavailable');
 finishRead(true);await new Promise(resolve=>setTimeout(resolve,5));
 assert.equal(inserted,0);
});
test('stalled replacement transaction aborts, closes connection and never performs a late add',async()=>{
 const prior=globalThis.indexedDB;
 let aborted=0,closed=0,added=0,read;
 const tx={objectStore:()=>({get:()=>read={},add:()=>added++}),abort(){aborted++}};
 globalThis.indexedDB={open(){const request={result:{transaction:()=>tx,close:()=>closed++}};queueMicrotask(()=>request.onsuccess());return request}};
 try{
  const {insertUnopenedV3Replacement}=await import('../assets/daily-ledger-vault-20261023.js?deadline-regression');
  const row=prepareUnopenedV3Replacement({state:{...state},date,today,now,legacyPlan:[],recoveryReservations:input.recoveryReservations}).row;
  await assert.rejects(insertUnopenedV3Replacement(row,10),/timed out/);
  assert.equal(aborted,1);assert.equal(closed,1);
  read.onsuccess();assert.equal(added,0);
 }finally{if(prior===undefined)delete globalThis.indexedDB;else globalThis.indexedDB=prior}
});
