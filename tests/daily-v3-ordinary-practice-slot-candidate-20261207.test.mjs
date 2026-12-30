import assert from 'node:assert/strict';
import {test} from 'node:test';
import {approvedPracticeRecoveryTopics} from '../assets/daily-v3-practice-recovery-plan-20261206.js';
import {prepareOrdinaryPracticeSlotCandidate as prepare,resolveOrdinaryPracticeSlotCandidate as resolve,scoreOrdinaryPracticeSlotCandidate as score,ordinaryPracticeCandidateSession as session,reconcileOrdinaryPracticeCandidate as reconcile,ordinaryPracticeCandidateRecoveryProof as recoveryProof} from '../assets/daily-v3-ordinary-practice-slot-candidate-20261207.js';
const day='2026-12-08',state={today:day,daily:[],dailyLog:{},formalAttemptLog:[],xp:42,mp:21};
const reservations={ready:true,ids:new Set(),concepts:new Set()};
const taskFor=(id,topic,target)=>{
 const e=approvedPracticeRecoveryTopics.find(t=>t.topicId===topic);
 return {id,dailyV3:true,planDate:day,target,progress:0,done:false,assignedSubject:e.subject,assignedYear:e.year,assignedTopic:topic,href:'/study/'+e.subject+'/practise?daily=1&locked=1&year='+e.year+'&mode=standard&task='+id+'&topic='+topic};
};
const task=taskFor('y8-standard-a','la-y8-case-functions',10);
test('Standard A 5 approved concepts can provide 10 unique presentation slots, not ten independent concepts',()=>{
 const p=prepare({state,task,day,reservations});assert.equal(p.eligible,true,p.reason);
 assert.equal(p.task.approvedSlots.length,10);assert.equal(p.independentConcepts,5);
 assert.equal(new Set(p.task.approvedSlots.map(q=>q.slotId)).size,10);
 assert.ok(p.task.approvedSlots.some(q=>q.repeated));
 assert.ok(resolve(p.task,day));assert.equal(state.xp,42);assert.equal(state.mp,21);
 assert.equal(state.daily.length,0);assert.equal(task.approvedSlots,undefined);
});
test('Year 9 Light preserves 15-slot target in twelve-concept Chemistry topic',()=>{
 const t=taskFor('year9-light','chem-y9-c4',15),p=prepare({state,task:t,day,reservations});
 assert.equal(p.eligible,true,p.reason);assert.equal(p.task.approvedSlots.length,15);assert.equal(p.independentConcepts,12);
 assert.ok(resolve(p.task,day));
});
test('fail closed for unavailable supply verification, other task scope and saved date; allow approved reuse',()=>{
 const e=approvedPracticeRecoveryTopics.find(t=>t.topicId===task.assignedTopic);
 for(const overrides of [{reservations:{ready:false}},{otherTasks:[{id:'languages-standard',languageSplit:{latin:{topicId:task.assignedTopic}}}]},{state:{...state,dailyLog:{[day]:{tasks:[]}}}},{state:{...state,formalAttemptLog:[{day,dailyTaskId:task.id}]}},{task:{...task,id:'y8-mastery-a',target:20}},{task:{...task,assignedTopic:'unapproved'}}]){
  assert.equal(prepare({state,task,day,reservations,...overrides}).eligible,false);
 }
 const reused=prepare({state,task,day,reservations:{ready:true,ids:new Set(e.concepts.flatMap(g=>g.ids)),concepts:new Set()}});
 assert.equal(reused.eligible,true);assert.ok(reused.task.approvedSlots.every(q=>e.concepts.some(g=>g.ids.includes(q.questionId))));
});
test('first marks count presentation credit but not independent Mastery and cannot change assignment',()=>{
 const p=prepare({state,task,day,reservations});assert.equal(p.eligible,true);
 const slots=p.task.approvedSlots;
 const marks=slots.map(q=>({questionId:q.questionId,slotId:q.slotId,day,at:day+'T12:00:00Z',attemptId:'v3-daily-slot:'+day+':'+task.id+':'+q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,mode:'standard',dailyTaskId:task.id,formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,correct:true}));
 const proof=score({...state,formalAttemptLog:marks},p.task,day);
 assert.equal(proof.completed,true);assert.equal(proof.correct,10);assert.equal(proof.independentConcepts,5);
 assert.equal(resolve({...p.task,href:p.task.href.replace('year=8','year=9')},day),null);
 assert.equal(resolve({...p.task,approvedSlots:slots.map((q,i)=>i===1?{...q,slotId:slots[0].slotId}:q)},day),null);
 assert.equal(score({...state,today:'2026-12-09'},p.task,day).valid,false);
});

test('saved route, first answer reconciliation and dated Recovery use the same exact presentation receipt',()=>{
 const p=prepare({state,task,day,reservations});assert.equal(p.eligible,true,p.reason);
 const assigned=p.task,slots=assigned.approvedSlots;
 const live={...state,daily:[assigned],dailyLog:{[day]:{date:day,tasks:[assigned],done:0,total:1,complete:false}}};
 const bank=slots.filter((q,i,all)=>all.findIndex(x=>x.questionId===q.questionId)===i).map(q=>({id:q.questionId,topicId:q.topicId,status:'enabled',format:'mc_single',answer:{accepted:['yes']},options:['yes','no']}));
 const input={state:live,day,subject:assigned.assignedSubject,search:'?'+assigned.href.split('?')[1],questions:bank};
 assert.equal(session(input).eligible,true);
 assert.equal(session({...input,state:{...live,dailyLog:{}}}).eligible,false);
 assert.equal(session({...input,search:input.search+'&extra=1'}).eligible,false);
 const q=slots[0],mark={questionId:q.questionId,slotId:q.slotId,day,at:day+'T12:00:00Z',attemptId:'v3-daily-slot:'+day+':'+task.id+':'+q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,mode:'standard',dailyTaskId:task.id,formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,correct:true};
 const answered={...live,formalAttemptLog:[mark]};
 const patch=reconcile(answered,day,task.id);
 assert.equal(patch.daily[0].progress,1);assert.equal(patch.dailyLog[day].tasks[0].progress,1);
 assert.deepEqual(Object.keys(patch).sort(),['daily','dailyLog']);
 assert.equal(reconcile({...answered,dailyLog:{[day]:{date:day,tasks:[{...assigned,href:'/study'}]}}},day,task.id),null);
 assert.equal(score({...answered,formalAttemptLog:[{...mark,mode:'mastery'}]},assigned,day).correct,0);
 assert.equal(score({...answered,formalAttemptLog:[{...mark,at:'2026-12-09T12:00:00Z'}]},assigned,day).correct,0);
 const today='2026-12-09',historical={...answered,...patch,today};
 const proof=recoveryProof({state:historical,date:day,today,taskId:task.id});
 assert.equal(proof.eligible,true,proof.reason);assert.equal(proof.originalCorrect,1);assert.equal(proof.remainingCredit,9);assert.equal(proof.extraItems,0);
 assert.equal(recoveryProof({state:{...historical,formalAttemptLog:[]},date:day,today,taskId:task.id}).eligible,false);
 assert.equal(recoveryProof({state:{...historical,today:'2026-12-12'},date:day,today:'2026-12-12',taskId:task.id}).eligible,false);
});

import {ordinaryDailySlotRoute,reconcileOrdinaryDailySlotState,resolveOrdinaryDailySlotTask,ordinaryDailySlotSubmissionJournal} from '../assets/daily-approved-slot-route-20261206.js';
import {submitApprovedDailySlot} from '../assets/daily-approved-slot-evidence-20261206.js';
test('shared player routes only exact saved candidate tasks, durably marks one presentation and preserves other task receipts',async()=>{
 const prepared=prepare({state,task,day,reservations});assert.equal(prepared.eligible,true);
 const assigned=prepared.task,other={id:'maths-daily',target:10,progress:4,done:false};
 const live={...state,daily:[assigned,other],dailyLog:{[day]:{date:day,tasks:[assigned,other],done:0,total:2,complete:false}}};
 const bank=assigned.approvedSlots.filter((q,i,all)=>all.findIndex(x=>x.questionId===q.questionId)===i).map(q=>({id:q.questionId,topicId:q.topicId,status:'enabled',format:'mc_single',options:['yes','no'],answer:{accepted:['yes']}}));
 const search='?'+assigned.href.split('?')[1],input={state:live,day,subject:assigned.assignedSubject,search,questions:bank};
 const current=ordinaryDailySlotRoute(input);assert.equal(current.eligible,true,current.reason);
 assert.ok(resolveOrdinaryDailySlotTask(assigned,day));
 assert.equal(ordinaryDailySlotRoute({...input,state:{...live,dailyLog:{}}}).eligible,false);
 assert.equal(ordinaryDailySlotRoute({...input,search:search.replace('task=y8-standard-a','task=y8-standard-b')}).eligible,false);
 const saved=[];
 const mark=await submitApprovedDailySlot({...current.resolved,questions:bank,journal:ordinaryDailySlotSubmissionJournal(live,day,task.id),slotId:current.items[0].slotId,answer:'yes',now:day+'T12:00:00Z',markQuestion:()=>({ok:true}),saveFirstAnswer:async e=>{saved.push(e);return e}});
 assert.equal(mark.saved,true,mark.reason);assert.equal(saved.length,1);
 const patch=reconcileOrdinaryDailySlotState({...live,formalAttemptLog:saved},day,task.id);
 assert.equal(patch.daily[0].progress,1);assert.deepEqual(patch.daily[1],other);assert.deepEqual(patch.dailyLog[day].tasks[1],other);
 assert.equal(reconcileOrdinaryDailySlotState({...live,formalAttemptLog:saved},day,'unknown'),null);
});

import {prepareV3PracticeRecovery,scoreV3PracticeRecovery,reconcileV3PracticeRecoveryHistory} from '../assets/daily-v3-practice-recovery-ledger-20261206.js';
test('versioned Standard A partial credit counts repeated slots, binds original assignment and finishes with its original remainder',()=>{
 const prepared=prepare({state,task,day,reservations});assert.equal(prepared.eligible,true);
 const assigned=prepared.task;
 const original=assigned.approvedSlots.slice(0,7).map(q=>({questionId:q.questionId,slotId:q.slotId,day,at:day+'T12:00:00Z',attemptId:'v3-daily-slot:'+day+':'+task.id+':'+q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,mode:'standard',dailyTaskId:task.id,formal:true,repair:false,correct:true}));
 const date=day,today='2026-12-09',historical={...state,today,daily:[],dailyLog:{[date]:{date,tasks:[{...assigned,progress:7}],done:0,total:1,complete:false}},formalAttemptLog:original};
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const input={state:historical,date,today,taskId:task.id,storage};
 const rec=prepareV3PracticeRecovery({...input,now:today+'T09:00:00Z'});
 assert.equal(rec.eligible,true,rec.reason);assert.equal(rec.record.allocation.originalCorrect,7);
 assert.equal(rec.record.allocation.items.length,3);assert.equal(rec.record.allocation.originalConcepts.length,5);
 const marks=rec.record.allocation.items.map(q=>({questionId:q.questionId,slotId:q.slotId,day:today,at:today+'T10:00:00Z',attemptId:'v3-pinned-recovery:'+date+':'+task.id+':'+q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,mode:'standard',dailyTaskId:task.id,recoveryFor:date,formal:true,repair:false,correct:true}));
 const scoreAt=n=>scoreV3PracticeRecovery({...input,state:{...historical,formalAttemptLog:[...original,...marks.slice(0,n)]}});
 assert.equal(scoreAt(3).progress,10);assert.equal(scoreAt(2).complete,false);assert.equal(scoreAt(3).complete,true);
 const finalState={...historical,formalAttemptLog:[...original,...marks]};
 const final=reconcileV3PracticeRecoveryHistory({state:finalState,today,storage});
 assert.equal(final[date].tasks[0].progress,10);assert.equal(final[date].tasks[0].done,true);
 assert.equal(final[date].tasks[0].v3RecoveryExtraSubmitted,0);
 assert.equal(finalState.xp,42);assert.equal(finalState.mp,21);
});

import {buildDailyV3,V3_APPROVED,V3_TARGET} from '../assets/daily-tasks-v3-20261122.js';
import {mergeDailyRecordRow} from '../assets/daily-record-integrity-20261018.js';
test('opt-in planner can prepare both practice cards without changing quota or existing plan',()=>{
 const light=taskFor('year9-light','chem-y9-c4',15);
 const legacy=[task,light].map(t=>({...t,dailyV3:undefined,planDate:undefined}));
 const baseline=buildDailyV3(state,legacy,V3_APPROVED,{recoveryReservations:reservations});
 const candidate=buildDailyV3(state,legacy,V3_APPROVED,{recoveryReservations:reservations,ordinaryPracticeSlotPilot:true});
 assert.equal(candidate.length,11);assert.equal(candidate.reduce((n,t)=>n+t.target,0),V3_TARGET);
 for(const original of [task,light]){
  const old=baseline.find(t=>t.id===original.id),next=candidate.find(t=>t.id===original.id);
  assert.equal(old.approvedSlotVersion,undefined);
  assert.equal(next.approvedSlotVersion,1,original.id+' must use opt-in prepared slots');
  assert.equal(next.assignedTopic,original.assignedTopic);assert.equal(next.target,original.target);
 }
 const restored={...state,daily:candidate,dailyLog:{[day]:{date:day,tasks:candidate,done:0,total:11,complete:false}}};
 const reopened=buildDailyV3(restored,legacy,V3_APPROVED,{recoveryReservations:reservations,ordinaryPracticeSlotPilot:true});
 for(const id of ['y8-standard-a','year9-light'])assert.deepEqual(reopened.find(t=>t.id===id).approvedSlots,candidate.find(t=>t.id===id).approvedSlots);
});
test('dated record merge preserves an already saved versioned zero-credit assignment against mismatched pins',()=>{
 const p=prepare({state,task,day,reservations});assert.equal(p.eligible,true);
 const fixed=p.task,base={date:day,tasks:[fixed],done:0,total:1,complete:false};
 const stale={date:day,tasks:[{...task,progress:10,done:true}],done:1,total:1,complete:true};
 const protectedRow=mergeDailyRecordRow(base,stale,day);
 assert.equal(protectedRow.tasks[0].progress,0);assert.deepEqual(protectedRow.tasks[0].approvedSlots,fixed.approvedSlots);
 const tampered={...base,tasks:[{...fixed,approvedSlots:fixed.approvedSlots.slice().reverse(),progress:9}]};
 assert.equal(mergeDailyRecordRow(base,tampered,day).tasks[0].progress,0);
 const same={...base,tasks:[{...fixed,progress:4}]};
 assert.equal(mergeDailyRecordRow(base,same,day).tasks[0].progress,4);
});

import {selectFreshOrdinaryPracticeSlotCandidate as selectFresh} from '../assets/daily-v3-ordinary-practice-slot-candidate-20261207.js';
test('unissued proposal can rotate to signed taught same-subject/year scope only; saved and unsupported subjects stay unchanged',()=>{
 const light=taskFor('year9-light','chem-y9-c4',15);
 const unapproved={...light,assignedTopic:'exam-chemistry-school',href:light.href.replace('chem-y9-c4','exam-chemistry-school')};
 const picked=selectFresh({state,task:unapproved,day,reservations});
 assert.equal(picked.eligible,true,picked.reason);
 assert.equal(picked.task.assignedSubject,'chemistry');assert.equal(picked.task.assignedYear,9);
 assert.notEqual(picked.task.assignedTopic,unapproved.assignedTopic);
 assert.equal(picked.task.approvedSlots.length,15);assert.ok(resolve(picked.task,day));
 assert.equal(selectFresh({state:{...state,dailyLog:{[day]:{tasks:[unapproved]}}},task:unapproved,day,reservations}).eligible,false);
 assert.equal(selectFresh({state,task:{...unapproved,assignedSubject:'physics'},day,reservations}).eligible,false);
 assert.equal(selectFresh({state,task:unapproved,day,reservations:{ready:false}}).eligible,false);
 const held=approvedPracticeRecoveryTopics.filter(e=>e.subject==='chemistry'&&Number(e.year)===9).flatMap(e=>e.concepts.flatMap(g=>g.ids));
 assert.equal(selectFresh({state,task:unapproved,day,reservations:{ready:true,ids:new Set(held),concepts:new Set()}}).eligible,true);
});

test('only the empty obsolete startup shell may permit first issuance; real, malformed and credited rows stay frozen',()=>{
 const shell={date:day,total:4,done:0,complete:false,tasks:['study-session','year8-long-review','tend-garden','play-game'].map(id=>({id,progress:0,target:10,done:false}))};
 const source={...state,dailyLog:{[day]:shell}};
 const picked=prepare({state:source,task,day,reservations});
 assert.equal(picked.eligible,true,picked.reason);
 assert.equal(picked.task.approvedSlots.length,10);
 assert.deepEqual(source.dailyLog[day],shell);
 for(const row of [{...shell,tasks:[...shell.tasks,{...task}],total:5},{...shell,done:1},{...shell,complete:true},{...shell,tasks:shell.tasks.map((x,i)=>i?x:{...x,progress:1})},{...shell,tasks:shell.tasks.map((x,i)=>i?x:{...x,assignedTopic:'old'})},{...shell,recoveryFallback:true},{...shell,tasks:[],total:0},{...shell,verifiedOriginalCompletionReceipt:true}]){
  assert.equal(prepare({state:{...state,dailyLog:{[day]:row}},task,day,reservations}).eligible,false);
 }
 assert.equal(prepare({state:{...source,daily:[task]},task,day,reservations}).eligible,false);
 assert.equal(prepare({state:{...source,formalAttemptLog:[{day,dailyTaskId:task.id}]},task,day,reservations}).eligible,false);
 const legacy=[task,taskFor('year9-light','chem-y9-c4',15)].map(t=>({...t,dailyV3:undefined,planDate:undefined}));
 const planned=buildDailyV3(source,legacy,V3_APPROVED,{recoveryReservations:reservations,ordinaryPracticeSlotPilot:true});
 assert.equal(planned.length,11);assert.equal(planned.reduce((n,t)=>n+t.target,0),175);
 assert.equal(planned.find(t=>t.id===task.id).approvedSlotVersion,1);
});

test('exact six-card undated V1 core shell permits issuance but vocab evidence and real dated plans do not',()=>{
 const targets={'study-session':10,'year8-long-review':15,'tend-garden':1,'play-game':1,'french-vocab':30,'latin-vocab':30};
 const tasks=Object.entries(targets).map(([id,target])=>({id,target,progress:0,done:false,...(id.endsWith('-vocab')?{href:'/study/'+id.slice(0,-6)+'/practise?daily=1&locked=1&year=8&mode=y8vocab&task='+id}:{})}));
 const shell={date:day,total:6,done:0,complete:false,tasks};
 const saved={...state,dailyLog:{[day]:shell},daily:tasks};
 const result=prepare({state:saved,task,day,reservations});
 assert.equal(result.eligible,true,result.reason);
 assert.equal(result.task.approvedSlots.length,10);
 for(const change of [{planDate:day},{progress:1},{target:29},{vocabSplit:true},{approvedQuestionIds:['a']},{href:'/study'}]){
  const changed={...shell,tasks:tasks.map(x=>x.id==='french-vocab'?{...x,...change}:x)};
  assert.equal(prepare({state:{...saved,dailyLog:{[day]:changed}},task,day,reservations}).eligible,false);
 }
 assert.equal(prepare({state:{...saved,dailyLog:{[day]:{...shell,total:5,tasks:tasks.slice(0,5)}}},task,day,reservations}).eligible,false);
});

import {prepareSavedFrenchStandardARepair as repairSaved} from '../assets/daily-v3-ordinary-practice-slot-candidate-20261207.js';
test('saved French Quick rules repair preserves unrelated progress and requires verified absence of prior marks',()=>{
 const old=taskFor('y8-standard-a','fr-y8-s01-quick-rules',10);
 const other={id:'french-vocab',target:30,progress:12,done:false};
 const row={date:day,tasks:[old,other],done:0,total:2,complete:false};
 const source={...state,daily:[old,other],dailyLog:{[day]:row}};
 const base={state:source,day,reservations,archive:{verified:true,rows:[]},receiptCheck:{verified:true,hasEvidence:false}};
 const repaired=repairSaved(base);
 assert.equal(repaired.eligible,true,repaired.reason);
 assert.equal(repaired.task.target,10);assert.equal(repaired.task.progress,0);
 assert.equal(repaired.task.approvedSlots.length,10);assert.equal(repaired.independentConcepts,5);
 assert.ok(resolve(repaired.task,day));assert.equal(repaired.patch.daily[1],other);
 assert.equal(repaired.patch.dailyLog[day].tasks[1],other);
 assert.equal(repaired.patch.daily[0],repaired.patch.dailyLog[day].tasks[0]);
 assert.equal(source.daily[0],old);assert.equal(old.approvedSlotVersion,undefined);
 assert.equal(repaired.patch.xp,undefined);assert.equal(repaired.patch.mp,undefined);
 for(const override of [
  {archive:{verified:false,rows:[]}},
  {archive:{verified:true,rows:[{day,dailyTaskId:old.id,correct:false}]}},
  {archive:{verified:true,rows:[{day,subject:'french',topicId:old.assignedTopic,correct:false}]}},
  {receiptCheck:{verified:true,hasEvidence:true}},
  {receiptCheck:{verified:false,hasEvidence:false}},
  {reservations:{ready:false}},
  {state:{...source,formalAttemptLog:[{day,dailyTaskId:old.id,correct:false}]}},
  {state:{...source,daily:[{...old,progress:1},other]}},
  {state:{...source,dailyLog:{[day]:{...row,tasks:[{...old,href:old.href+'&v=wrong'},other]}}}},
  {state:{...source,daily:[old,{...other,assignedTopic:old.assignedTopic}]}},
  {state:{...source,recoveryTaskByDay:{[day]:{[old.id]:{items:{}}}}}}
 ])assert.equal(repairSaved({...base,...override}).eligible,false);
});

import {checkSavedFrenchRepairEvidence as preflight} from '../assets/saved-french-standard-a-evidence-20261213.js';
test('strict French migration preflight rejects unavailable archives, existing receipts, drafts and concurrent storage changes',async()=>{
 const localValues=new Map(),sessionValues=new Map();
 const local={getItem:k=>localValues.get(k)??null},session={getItem:k=>sessionValues.get(k)??null};
 const records={marked:[],receipts:[],drafts:[]};
 const input={day,local,session,indexedDB:{},readStore:async(db,name,table)=>records[table]};
 const empty=await preflight(input);
 assert.equal(empty.verified,true);assert.equal(empty.receiptCheck.hasEvidence,false);
 records.marked=[['answer',{day,dailyTaskId:'y8-standard-a',correct:false}]];
 assert.equal((await preflight(input)).archive.rows.length,1);
 records.marked=[];
 records.receipts=[['receipt',{day,taskId:'y8-standard-a'}]];
 assert.equal((await preflight(input)).receiptEvidence,true);
 records.receipts=[];
 const key=JSON.stringify(['french',8,'locked-task','fr-y8-s01-quick-rules','y8-standard-a','standard','y8-standard-a','',day]);
 records.drafts=[[key,{planDate:day,N:'unsaved answer'}]];
 assert.equal((await preflight(input)).draftEvidence,true);
 records.drafts=[];
 sessionValues.set('lux-practice-draft-tab-v2',JSON.stringify({key,record:{planDate:day}}));
 assert.equal((await preflight(input)).receiptCheck.hasEvidence,true);
 sessionValues.clear();
 localValues.set('lux-practice-drafts-v1','{invalid json');
 assert.equal((await preflight(input)).verified,false);
 localValues.clear();
 assert.equal((await preflight({...input,readStore:async()=>{throw Error('blocked')}})).verified,false);
 assert.equal((await preflight({...input,readStore:async(db,name,table)=>{
   localValues.set('lux-marked-answer-fallback-v1','[{"day":"'+day+'"}]');
   return records[table];
 }})).verified,false);
 localValues.clear();
 records.drafts=[['invalid-key',{}]];
 assert.equal((await preflight(input)).verified,false);
});

import {planFrenchVaultPatch as planVault} from '../assets/saved-french-standard-a-vault-20261213.js';
test('French vault patch changes only one untouched card and refuses any concurrent dated-row change',()=>{
 const old=taskFor('y8-standard-a','fr-y8-s01-quick-rules',10);
 const targets=[30,30,10,10,20,20,10,10,15,10];
 const others=targets.map((target,i)=>({id:'synthetic-'+i,target,progress:i===0?12:0,done:false}));
 const tasks=[old,...others],row={date:day,tasks,total:11,done:0,complete:false};
 const source={...state,daily:tasks,dailyLog:{[day]:row}};
 const proposal=repairSaved({state:source,day,reservations,archive:{verified:true,rows:[]},receiptCheck:{verified:true,hasEvidence:false}});
 assert.equal(proposal.eligible,true,proposal.reason);
 const patch=planVault({current:row,expected:row,proposal,day});
 assert.ok(patch);assert.deepEqual(patch.tasks.slice(1),others);
 assert.equal(patch.tasks[0].approvedSlots.length,10);assert.equal(patch.tasks[0].target,10);
 assert.equal(patch.tasks[0].progress,0);assert.equal(patch.done,row.done);
 assert.deepEqual(row.tasks[0],old);
 assert.equal(planVault({current:{...row,tasks:[old,{...others[0],progress:13},...others.slice(1)]},expected:row,proposal,day}),null);
 const started={...row,tasks:[{...old,progress:1},...others]};
 assert.equal(planVault({current:started,expected:started,proposal,day}),null);
 assert.equal(planVault({current:null,expected:row,proposal,day}),null);
});

import {readFileSync as readFrenchFixture} from 'node:fs';
import {commitSavedFrenchStandardARepair as transactFrench} from '../assets/saved-french-standard-a-transaction-20261213.js';
test('French transaction validates actual approved bank, rechecks evidence, preserves all other tasks and rejects a busy lock',async()=>{
 const old=taskFor('y8-standard-a','fr-y8-s01-quick-rules',10);
 const others=[30,30,10,10,20,20,10,10,15,10].map((target,i)=>({id:'other-'+i,target,progress:i===0?12:0,done:false}));
 const tasks=[old,...others],row={date:day,tasks,total:11,done:0,complete:false};
 const source={...state,daily:tasks,dailyLog:{[day]:row}};
 const approvedBank=JSON.parse(readFrenchFixture(new URL('../content/topics/fr-y8-s01-quick-rules.json',import.meta.url),'utf8')).questions;
 const noEvidence={verified:true,archive:{verified:true,rows:[]},receiptCheck:{verified:true,hasEvidence:false}};
 const locks={request:async(name,options,callback)=>callback({name})};
 const busyLocks={request:async(name,options,callback)=>callback(null)};
 let live=source,calls=0,writes=0;
 const store={getState:()=>live,setState:patch=>{live={...live,...patch};writes++}};
 const input={day,store,locks,loadBank:async()=>approvedBank,scan:async()=>noEvidence,getReservations:()=>reservations,
   commit:async({day,expected,proposal})=>{calls++;return planVault({current:row,expected,proposal,day})}};
 const success=await transactFrench(input);
 assert.equal(success.eligible,true,success.reason);
 assert.equal(calls,1);assert.equal(writes,1);assert.deepEqual(live.daily.slice(1),others);
 assert.equal(live.daily[0].approvedSlots.length,10);assert.equal(live.daily[0].progress,0);
 assert.equal(live.xp,source.xp);assert.equal(live.mp,source.mp);
 live=source;calls=0;writes=0;
 assert.equal((await transactFrench({...input,locks:busyLocks})).eligible,false);
 assert.equal((await transactFrench({...input,loadBank:async()=>[]})).eligible,false);
 let scans=0;
 assert.equal((await transactFrench({...input,scan:async()=>++scans===1?noEvidence:{...noEvidence,receiptCheck:{verified:true,hasEvidence:true}}})).eligible,false);
 assert.equal(calls,0);assert.equal(writes,0);
 const changed=await transactFrench({...input,commit:async({day,expected,proposal})=>{
   live={...source,daily:[old,{...others[0],progress:13},...others.slice(1)]};
   return planVault({current:row,expected,proposal,day});
 }});
 assert.equal(changed.reason,'vault-committed-reconcile-required');
 assert.equal(changed.committed,true);assert.equal(live.daily[1].progress,13);assert.equal(writes,0);
});

import {isSavedFrenchLegacyRoute,FRENCH_LEGACY_HREF,hasSavedFrenchV3Scope} from '../assets/saved-french-standard-a-entry-20261213.js';
test('French saved route cannot bypass the repair entry through reordered query parameters',()=>{
 const url=new URL(FRENCH_LEGACY_HREF,'https://example.invalid');
 const reversed=new URLSearchParams([...url.searchParams].reverse());
 assert.equal(isSavedFrenchLegacyRoute(url.pathname+'/',reversed.toString()),true);
 assert.equal(isSavedFrenchLegacyRoute(url.pathname,url.search),true);
 for(const suffix of ['&recover=2026-12-08','&v3slots=1','&v3recovery=1'])
   assert.equal(isSavedFrenchLegacyRoute(url.pathname,url.search+suffix),false);
 assert.equal(isSavedFrenchLegacyRoute('/study/latin/practise',url.search),false);
 assert.equal(isSavedFrenchLegacyRoute(url.pathname,url.search.replace('year=8','year=9')),false);
});

test('French migration is scoped to a matching hydrated V3 dated assignment, not a general legacy link',()=>{
 const task={...taskFor('y8-standard-a','fr-y8-s01-quick-rules',10),dailyV3:true,planDate:day};
 assert.equal(hasSavedFrenchV3Scope({today:day,daily:[task]},day),true);
 assert.equal(hasSavedFrenchV3Scope({today:day,daily:[],dailyLog:{[day]:{tasks:[task]}}},day),true);
 assert.equal(hasSavedFrenchV3Scope({today:day,daily:[{...task,dailyV3:false}]},day),false);
 assert.equal(hasSavedFrenchV3Scope({today:day,daily:[{...task,assignedTopic:'fr-y8-s06-present-tense'}]},day),false);
 assert.equal(hasSavedFrenchV3Scope({today:'2026-12-07',daily:[task]},day),false);
 assert.equal(hasSavedFrenchV3Scope({today:day,daily:[],dailyLog:{}},day),false);
});
