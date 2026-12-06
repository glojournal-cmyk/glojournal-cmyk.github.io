import test from 'node:test';import assert from 'node:assert/strict';
import {recoveryTask,legacyRecoveryMatches,recoveryReplay} from '../assets/recovery-session-20261012.js';
test('10 Oct, 11 Oct and today use independent drafts',()=>{const keys=['?recover=2026-10-10','?recover=2026-10-11',''].map(s=>recoveryTask('french-vocab',s));assert.equal(new Set(keys).size,3)});
test('legacy draft may only resume its exact recovery date',()=>{const saved={href:'/study/french/practise?recover=2026-10-10'};assert.equal(legacyRecoveryMatches(saved,'?recover=2026-10-10'),true);assert.equal(legacyRecoveryMatches(saved,'?recover=2026-10-11'),false);assert.equal(legacyRecoveryMatches(saved,''),false)});
test('another recovery set keeps date and assignment',()=>{const u=new URL(recoveryReplay('/study/french/practise?daily=1&locked=1&mode=y8vocab&task=french-vocab&recover=2026-10-11',123),'https://local.invalid');assert.equal(u.searchParams.get('recover'),'2026-10-11');assert.equal(u.searchParams.get('daily'),'1');assert.equal(u.searchParams.get('redo'),'123')});


// Exercise the same small durable receipt store that production Finish uses.
import {commitRecoverySession,applyRecoveryReceipts,saveRecoveryReceipt,listRecoveryReceipts} from '../assets/recovery-receipt-20261018.js';
function receiptFixture(run){
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),data=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)
 }});
 try {run()} finally {
  if(original)Object.defineProperty(globalThis,'localStorage',original);
  else delete globalThis.localStorage;
 }
}
const missed='2026-12-04',today='2026-12-06';
const bioTask={id:'y8-standard-a',assignedSubject:'biology',assignedTopic:'bio-y8-cells',assignedYear:8,target:10,progress:0};
const row=task=>({[missed]:{date:missed,tasks:[task],done:0,total:1,complete:false}});
const answer=(questionId,topicId=bioTask.assignedTopic,other={})=>({questionId,topicId,correct:true,formal:true,...other});
const finish=(answers,other={})=>commitRecoverySession({date:missed,today,taskId:bioTask.id,subject:'biology',year:8,assignment:bioTask,answers,...other});
test('Finish receipt counts distinct correct original-topic answers only after restoration',()=>receiptFixture(()=>{
 assert.equal(finish([answer('q1'),answer('q1@replay'),answer('q2','bio-y8-other'),answer('q3',undefined,{correct:false}),answer('q4',undefined,{repair:true}),answer('q5',undefined,{formal:false}),{questionId:'q6',correct:true,formal:true}]),true);
 const receipt=listRecoveryReceipts()[0];
 assert.deepEqual(receipt.correctQuestionIds,['q1']);
 const original=row(bioTask),restored=applyRecoveryReceipts(original);
 assert.equal(restored[missed].tasks[0].progress,1);
 assert.equal(restored[missed].tasks[0].done,false);
 assert.equal(original[missed].tasks[0].progress,0);
 assert.equal(finish(Array.from({length:9},(_,i)=>answer('q'+(i+10)))),true);
 const complete=applyRecoveryReceipts(original);
 assert.equal(complete[missed].tasks[0].progress,10);
 assert.equal(complete[missed].tasks[0].done,true);
 assert.deepEqual(applyRecoveryReceipts(complete),complete);
}));
test('Finish receipt refuses absent assignment, wrong subject/year, expired day and V3',()=>receiptFixture(()=>{
 for(const other of [{assignment:null},{subject:'chemistry'},{year:9},{today:'2026-12-07'},{today:missed},{assignment:{...bioTask,dailyV3:true}},{assignment:{...bioTask,id:'y8-standard-b'}}]){
  assert.equal(finish([answer('q1')],other),false);
 }
 assert.deepEqual(listRecoveryReceipts(),[]);
}));
test('restoration cannot credit a conflicting topic receipt or a V3 task via legacy storage',()=>receiptFixture(()=>{
 assert.equal(saveRecoveryReceipt({date:missed,taskId:bioTask.id,subject:'biology',topicId:'bio-y8-other',questionIds:['wrong-topic'],verifiedCorrect:true}),true);
 assert.deepEqual(applyRecoveryReceipts(row(bioTask)),row(bioTask));
 const v3={...bioTask,dailyV3:true,assignedTopic:'bio-y8-other'};
 assert.deepEqual(applyRecoveryReceipts(row(v3)),row(v3));
}));
