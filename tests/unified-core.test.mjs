import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {academicUse,supportsRecovery,year8SupplyGroups} from '../assets/academic-registry.js';
import {holds} from '../assets/academic-review-holds.js';
import {reviewedMark} from '../assets/reviewed-marking.js';
import {publishRecovery,projectCompletion,savePlan,submitRecovery} from '../assets/recovery-core.js';
import {readCheckedEvidence} from '../assets/durable-study-evidence-20261018.js';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const bank=json('assessment/biology-school-20260927.json');
test('Checked snapshot reads keys and values together and refuses mismatched evidence',async t=>{
 const previous=globalThis.indexedDB;
 t.after(()=>{if(previous===undefined)delete globalThis.indexedDB;else globalThis.indexedDB=previous});
 const row={schema:2,attemptId:'a',day:'2026-12-15',questionId:'q',dailyTaskId:'task',at:'2026-12-15T12:00:00Z'};
 const keys=['a','b','c'],rows=[row,{...row,attemptId:'another'},{...row,schema:1,attemptId:'c'}];
 let transactions=0;
 globalThis.indexedDB={open(){
  const request={result:{close(){},transaction(store,mode){
   assert.equal(store,'answers');assert.equal(mode,'readonly');transactions++;
   const tx={objectStore:()=>({getAllKeys:()=>({result:keys}),getAll:()=>({result:rows})})};
   queueMicrotask(()=>tx.oncomplete());return tx;
  }}};
  queueMicrotask(()=>request.onsuccess());return request;
 }};
 assert.deepEqual(await readCheckedEvidence(),[row]);
 assert.equal(transactions,1);
 keys.pop();
 await assert.rejects(readCheckedEvidence(),/Inconsistent/);
});
for(const [suffix,answer] of [
 ['022','Magnification makes it bigger but the resolution stays poor.'],
 ['032','So you can estimate the actual size.'],
 ['043','Mitochondria release energy for active transport.']
])test('Reviewed Biology '+suffix+' accepts only complete affirmative answers',()=>{
 const q=bank.questions.find(q=>q.id==='bio-school-20260927-'+suffix);
 for(const value of [answer,q.modelAnswer,answer.toUpperCase()])assert.equal(reviewedMark(q,value,q.modelAnswer).score,1);
 for(const value of ['not '+answer,answer+' This is incorrect.',answer+' but the opposite is true.',answer.split(' ').slice(0,2).join(' ')])
  assert.equal(reviewedMark(q,value,q.modelAnswer).score,0);
});
test('Four distinct stores, aliases and exemplar',()=>{
 const q=json('content/topics/phys-y8-energy-stores-transfers.json').questions.find(q=>q.id.endsWith('-store-list-typed'));
 assert.equal(q.answer.accepted[0],'kinetic, thermal, chemical and nuclear');
 for(const a of [q.answer.accepted[0],'internal, nuclear, chemical, kinetic','gravitational potential, elastic potential, magnetic, electrostatic'])
  assert.equal(reviewedMark(q,a).score,1);
 for(const a of ['kinetic, chemical, thermal','internal, thermal, kinetic, nuclear','light, kinetic, thermal, chemical','kinetic, nuclear, thermal, chemical, elastic',q.feedback.remember])
  assert.equal(reviewedMark(q,a).score,0);
});
test('Review recommendations do not create new permissions',()=>{
 const released=[],counts={},topics=new Map();
 for(const [questionId,[topicId,conceptId,hold]] of Object.entries(holds)){
  counts[hold]=(counts[hold]||0)+1;
  const subject=year8SupplyGroups[topicId][0];
  const use=academicUse({subject,topicId,questionId,conceptId,year:8});
  assert.equal(use.dailySupply,true);assert.equal(use.hold,hold);
  if(use.practiceRecovery){
   assert.equal(hold,'CANDIDATE_AFTER_SCOPE_PARENT_AND_RUNTIME_GATES');
   assert.equal(holds[questionId][3],'HOLD_RECOVERY_ROUTE_E2E');
   released.push(questionId);
  }else assert.equal(use.practiceRecovery,false);
  if(!topics.has(topicId))topics.set(topicId,json('content/topics/'+topicId+'.json'));
  assert.equal(topics.get(topicId).questions.find(q=>q.id===questionId)?.conceptId,conceptId);
 }
 // bf75a78: only the 50 released, route-only exceptions, pinned by exact ID set.
 assert.equal(released.length,50);
 assert.equal(createHash('sha256').update(JSON.stringify(released.sort())).digest('hex'),'3f3177e1aa9f8bf524ccef821c450fe65a41dbab21e680e715d9ddc6ffb402b6');
 assert.deepEqual(counts,{CANDIDATE_AFTER_SCOPE_PARENT_AND_RUNTIME_GATES:330,HOLD_REPAIR:22,HOLD_SCOPE:20});
 const q={format:'calculation',answer:{mode:'numeric',value:5}};
 assert.equal(supportsRecovery(q,{}),false);
 assert.equal(supportsRecovery(q,{scienceStandardB:true}),true);
 assert.equal(supportsRecovery({...q,answer:{mode:'numeric',value:NaN}},{scienceStandardB:true}),false);
});
test('Replayed Recovery evidence cannot trigger a second completion or overwrite a concurrent answer',()=>{
 const date='2026-12-15',id='latin-vocab';
 const initial={dailyLog:{[date]:{tasks:[{id,target:30}]}},formalAttemptLog:[],xp:90};
 let live=initial,writes=0;
 const store={getState:()=>live,setState:p=>{live={...live,...p};writes++}};
 const finish=log=>projectCompletion(log,date,id,{eligible:true,complete:true,extraSubmitted:5},{original:10,correct:20,target:30});
 const dailyLog=finish(initial.dailyLog);
 assert(dailyLog[date].complete);
 publishRecovery(store,initial,{dailyLog});
 publishRecovery(store,live,{dailyLog:finish(live.dailyLog)});
 assert.throws(()=>publishRecovery(store,initial,{dailyLog:initial.dailyLog}));
 assert.equal(writes,1);assert.equal(live.xp,90);
});
test('Stale Recovery plan and failed readback are refused',()=>{
 const args={name:'plans',prior:{},key:'k',record:{},error:'plan',read:()=>({}),storage:{getItem:()=>null,setItem(){}}};
 assert.equal(savePlan(args).reason,'plan-write-not-verified');
 assert.equal(savePlan({...args,read:()=>({another:{}})}).reason,'plan-changed-reopen');
});
test('Interrupted evidence, conflicting slots and replay preserve first answer',async()=>{
 let current={formalAttemptLog:[],dailyLog:{}},receipt;
 const store={getState:()=>current,setState:p=>{current={...current,...p}}};
 const args={input:{today:'2026-12-17',date:'2026-12-16'},now:'2026-12-17T11:00Z',createdAt:'2026-12-17T10:00Z',store,
  taskId:'latin-vocab',subject:'latin',scope:{year:8,topicId:'t',mode:'y8vocab',slotId:'word#1',vocabConcept:'c'},
  answer:'a',q:{id:'word',format:'typed_exact'},markQuestion:()=>({ok:true}),
  mergeEvidence:(old,[e])=>old.some(a=>a.attemptId===e.attemptId)?old:[...old,e],
  reconcile:x=>x.history,score:()=>({eligible:true,progress:1})};
 assert.equal((await submitRecovery({...args,saveFirstAnswer:()=>{throw Error()}})).saved,false);
 assert.equal((await submitRecovery({...args,saveFirstAnswer:e=>({...e,slotId:'other'})})).saved,false);
 assert.equal(current.formalAttemptLog.length,0);
 const saveFirstAnswer=e=>receipt??=e;
 assert.equal((await submitRecovery({...args,saveFirstAnswer})).reason,'marked');
 const retry=await submitRecovery({...args,saveFirstAnswer,markQuestion:()=>({ok:false})});
 assert.equal(retry.correct,true);assert.equal(retry.reason,'already-marked');
 assert.equal(current.formalAttemptLog.length,1);
});
