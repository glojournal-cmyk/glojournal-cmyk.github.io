import assert from 'node:assert/strict';
import {test} from 'node:test';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
import {prepareLanguagesSlotCandidate,scoreLanguagesSlotCandidate,languagesSlotCandidateSession} from '../assets/v3-languages-slot-candidate-20261212.js';
const day='2026-12-12',taskId='languages-standard';
const topicIds={latin:'la-y8-case-functions',french:'fr-y8-s01-quick-rules'};
const res=()=>({ready:true,ids:new Set(),concepts:new Set()});
const make=(extra={})=>prepareLanguagesSlotCandidate({state:{today:day},day,topicIds,reservations:res(),...extra});
function stateFor(task,journal=[]){return {today:day,daily:[task],dailyLog:{[day]:{date:day,tasks:[structuredClone(task)]}},formalAttemptLog:journal}}
function mark(q,extra={}){return {at:day+'T12:00:00Z',day,dailyTaskId:taskId,mode:'standard',attemptId:['v3-daily-slot',day,taskId,q.slotId].join(':'),questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,correct:true,assisted:false,hintUsed:false,scaffolded:false,...extra}}
const all=t=>[...t.languageSplit.latin.approvedSlots,...t.languageSplit.french.approvedSlots];
test('actual approved topics produce five Latin and five French slots',()=>{
 const r=make();assert.equal(r.eligible,true);
 const t=r.task,j=all(t).map(q=>mark(q));
 const score=scoreLanguagesSlotCandidate(stateFor(t,j),day);
 assert.equal(score.valid,true);assert.equal(score.latin.correct,5);assert.equal(score.french.correct,5);assert.equal(score.progress,10);assert.equal(score.completed,true);
});
test('only one remaining approved Latin question can fill five presentations without borrowing French',()=>{
 const e=V3_ACADEMIC_WHITELIST.latin.find(x=>x.topicId===topicIds.latin);
 const r=make({reservations:{ready:true,ids:new Set(e.concepts.slice(1).flatMap(g=>g.ids)),concepts:new Set()}});
 assert.equal(r.eligible,true);const t=r.task;
 assert.equal(new Set(t.languageSplit.latin.approvedSlots.map(q=>q.questionId)).size,1);
 const j=t.languageSplit.latin.approvedSlots.map(q=>mark(q)),s=scoreLanguagesSlotCandidate(stateFor(t,j),day);
 assert.equal(s.progress,5);assert.equal(s.french.correct,0);assert.equal(s.completed,false);assert.equal(s.latin.independentConcepts,1);
});
test('reserved approved Latin supply may be reused; no fabricated or cross-language filler',()=>{
 const e=V3_ACADEMIC_WHITELIST.latin.find(x=>x.topicId===topicIds.latin);
 const r=make({reservations:{ready:true,ids:new Set(e.concepts.flatMap(g=>g.ids)),concepts:new Set()}});
 assert.equal(r.eligible,true);
 assert.ok(r.task.languageSplit.latin.approvedSlots.every(q=>e.concepts.some(g=>g.ids.includes(q.questionId))));
 assert.equal(make({topicIds:{...topicIds,latin:'invented'}}).eligible,false);
});
test('wrong first answer must be retried via a new authorized presentation',()=>{
 const t=make().task,qs=all(t),q=qs[0],initial=qs.map(x=>mark(x,{correct:x!==q}));
 assert.equal(scoreLanguagesSlotCandidate(stateFor(t,initial),day).progress,9);
 const duplicate=mark(q);
 assert.equal(scoreLanguagesSlotCandidate(stateFor(t,[...initial,duplicate]),day).progress,9);
 const retry=mark({...q,slotId:q.questionId+'#2'});
 assert.equal(scoreLanguagesSlotCandidate(stateFor(t,[...initial,retry]),day).completed,true);
});
test('wrong subject, wrong mode, later date, assistance and cross-task use do not count',()=>{
 const t=make().task,qs=all(t),q=qs[0],rest=qs.slice(1).map(x=>mark(x));
 for(const extra of [{subject:'french'},{mode:'mastery'},{at:'2026-12-13T00:00:00Z'},{assisted:true},{hintUsed:true},{scaffolded:true},{assisted:undefined}]){
  assert.equal(scoreLanguagesSlotCandidate(stateFor(t,[mark(q,extra),...rest]),day).progress,9);
 }
 const cross=mark(q,{dailyTaskId:'y8-standard-a',attemptId:'cross'});
 assert.equal(scoreLanguagesSlotCandidate(stateFor(t,[cross,mark(q),...rest]),day).progress,10);
 assert.equal(scoreLanguagesSlotCandidate(stateFor(t,[cross,...rest]),day).progress,9);
});
test('saved tasks cannot be replaced or tampered with; both saved and live receipts required',()=>{
 const t=make().task,s=stateFor(t,all(t).map(q=>mark(q)));
 assert.equal(make({state:s}).eligible,false);
 assert.equal(make({otherTasks:[{id:'y8-standard-a',assignedTopic:topicIds.latin}]}).eligible,false);
 s.daily[0].languageSplit.latin.approvedSlots[0].slotId='forged';
 assert.equal(scoreLanguagesSlotCandidate(s,day).valid,false);
 assert.equal(languagesSlotCandidateSession({state:s,day,subject:'latin',questions:[]}).eligible,false);
});
test('all current approved language topic pairs can issue slots in a synthetic fresh state',()=>{
 for(const latin of V3_ACADEMIC_WHITELIST.latin)for(const french of V3_ACADEMIC_WHITELIST.french){
  const r=make({topicIds:{latin:latin.topicId,french:french.topicId}});
  assert.equal(r.eligible,true,latin.topicId+' / '+french.topicId);
  assert.equal(scoreLanguagesSlotCandidate(stateFor(r.task,all(r.task).map(q=>mark(q))),day).completed,true);
 }
});

import {resolveLanguagesSlotTask} from '../assets/v3-languages-slot-candidate-20261212.js';
import {ordinaryDailySlotRoute,reconcileOrdinaryDailySlotState,ordinaryDailySlotSubmissionJournal,loadOrdinaryDailySlotBank} from '../assets/daily-approved-slot-route-20261206.js';
import {submitApprovedDailySlot} from '../assets/daily-approved-slot-evidence-20261206.js';
import {languageEvidence,buildDailyV3,V3_APPROVED} from '../assets/daily-tasks-v3-20261122.js';
import fs from 'node:fs';
test('real released banks open in both versioned sections, mark and reconcile independently',async()=>{
 const t=make().task,parts=resolveLanguagesSlotTask(t,day);
 let s=stateFor(t);s.xp=800;s.mp=20;
 for(const subject of ['latin','french']){
  const p=parts[subject],search=p.href.split('?')[1];
  const questions=await loadOrdinaryDailySlotBank({task:t,day,subject,readTopic:async id=>JSON.parse(fs.readFileSync('content/topics/'+id+'.json','utf8')),questionsForTopic:data=>data.questions});
  for(let i=0;i<5;i++){
   const session=ordinaryDailySlotRoute({state:s,day,subject,search,questions});assert.equal(session.eligible,true,session.reason);
   const q=session.items[0];
   const result=await submitApprovedDailySlot({...session.resolved,journal:ordinaryDailySlotSubmissionJournal(s,day,taskId),questions,slotId:q.slotId,answer:q.answer.accepted[0],now:day+'T12:00:00Z',markQuestion:(item,value)=>({ok:item.answer.accepted.includes(value)}),saveFirstAnswer:async e=>e});
   assert.equal(result.saved,true,result.reason);s={...s,formalAttemptLog:result.journal};
   const patch=reconcileOrdinaryDailySlotState(s,day,taskId);assert.ok(patch);s={...s,...patch};
   assert.equal(s.daily[0].progress,(subject==='latin'?0:5)+i+1);
   assert.equal(s.daily[0].done,subject==='french'&&i===4);
  }
  assert.equal(languageEvidence(s,day).progress,subject==='latin'?5:10);
 }
 assert.equal(s.xp,800);assert.equal(s.mp,20);
});
test('held planner issues both approved sections only on explicit pilot, never replacing saved plan',()=>{
 const state={today:day,daily:[],dailyLog:{},formalAttemptLog:[]};
 const options={languageSlotPilot:true,recoveryReservations:res()};
 const plan=buildDailyV3(state,[],V3_APPROVED,options),t=plan.find(t=>t.id===taskId);
 assert.equal(t.approvedLanguageSlotVersion,1);
 assert.equal(plan.reduce((n,t)=>n+t.target,0),175);
 assert.equal(buildDailyV3(state,[],V3_APPROVED,{...options,languageSlotPilot:false}).find(t=>t.id===taskId).approvedLanguageSlotVersion,undefined);
 const restored=buildDailyV3({...state,daily:plan,dailyLog:{[day]:{date:day,tasks:structuredClone(plan)}}},[],V3_APPROVED,options);
 assert.deepEqual(restored.find(t=>t.id===taskId).languageSplit,t.languageSplit);
});

import {preparePinnedV3Recovery,scorePinnedV3Recovery,reconcilePinnedV3RecoveryHistory} from '../assets/daily-v3-pinned-recovery-ledger-20261206.js';
import {pinnedV3RecoveryLinks,pinnedV3RecoverySession} from '../assets/daily-v3-pinned-recovery-route-20261206.js';
test('language Recovery preserves repeated original Latin credit separately from French',()=>{
 const entry=V3_ACADEMIC_WHITELIST.latin.find(x=>x.topicId===topicIds.latin);
 const t=make({reservations:{ready:true,ids:new Set(entry.concepts.slice(1).flatMap(g=>g.ids)),concepts:new Set()}}).task;
 const original=[...t.languageSplit.latin.approvedSlots,...t.languageSplit.french.approvedSlots.slice(0,2)].map(q=>mark(q));
 t.progress=7;
 const today='2026-12-13',memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v))};
 const state={...stateFor(t,original),today,daily:[],xp:800,mp:20};
 const input={state,date:day,today,taskId,storage,now:today+'T10:00:00Z'};
 const prepared=preparePinnedV3Recovery(input);
 assert.equal(prepared.eligible,true,prepared.reason);
 assert.equal(prepared.record.originalCorrect,7);
 assert.deepEqual(prepared.record.allocation.parts.map(p=>[p.subject,p.originalCorrect,p.remainingCredit]),[['latin',5,0],['french',2,3]]);
 assert.equal(prepared.record.allocation.items.length,3);
 const links=pinnedV3RecoveryLinks(input);assert.equal(links.eligible,true,links.reason);
 for(const part of links.sections){
  const questions=JSON.parse(fs.readFileSync('content/topics/'+part.topicId+'.json','utf8')).questions;
  const session=pinnedV3RecoverySession({...input,subject:part.subject,search:part.href.split('?')[1],questions});
  assert.equal(session.eligible,part.remaining>0,session.reason);
 }
 const recovered=prepared.record.allocation.items.map(q=>mark(q,{day:today,at:today+'T11:00:00Z',recoveryFor:day,attemptId:['v3-pinned-recovery',day,taskId,q.slotId].join(':')}));
 const withMarks={...state,formalAttemptLog:[...original,...recovered]};
 const score=scorePinnedV3Recovery({...input,state:withMarks});assert.equal(score.complete,true,score.reason);
 assert.equal(score.progress,10);assert.equal(score.extraSubmitted,0);
 const firstFrench=prepared.record.allocation.items.findIndex(q=>q.purpose==='missing-credit'&&q.subject==='french');
 for(const bad of [{subject:'latin'},{mode:'mastery'},{assisted:true},{slotId:'forged'}]){
  const marks=recovered.map((q,i)=>i===firstFrench?{...q,...bad}:q);
  assert.equal(scorePinnedV3Recovery({...input,state:{...state,formalAttemptLog:[...original,...marks]}}).complete,false);
 }
 assert.equal(scorePinnedV3Recovery({...input,today:'2026-12-16'}).eligible,false);
 const history=reconcilePinnedV3RecoveryHistory({state:withMarks,today,storage});
 assert.equal(history[day].tasks[0].done,true);assert.equal(state.dailyLog[day].tasks[0].progress,7);
 assert.equal(withMarks.xp,800);assert.equal(withMarks.mp,20);
});

import {reservePendingLanguageRecovery} from '../assets/v3-languages-slot-candidate-20261212.js';
test('unfinished exact language receipt protects both source pools from fresh daily allocation in next two days',()=>{
 const t=make().task;
 const journal=[...t.languageSplit.latin.approvedSlots,...t.languageSplit.french.approvedSlots.slice(0,2)].map(q=>mark(q));t.progress=7;
 for(const today of ['2026-12-13','2026-12-14']){
  const state={...stateFor(t,journal),today,daily:[]};
  const held=reservePendingLanguageRecovery(state,today,res());
  for(const p of Object.values(t.languageSplit))for(const id of p.approvedQuestionIds)assert.ok(held.ids.has(id));
  const plan=buildDailyV3(state,[],V3_APPROVED,{languageSlotPilot:true,ordinaryPracticeSlotPilot:true,recoveryReservations:res()});
  const next=plan.find(t=>t.id===taskId);
  assert.equal(next.approvedLanguageSlotVersion,1);
  assert.notEqual(next.languageSplit.latin.topicId,topicIds.latin);
  assert.notEqual(next.languageSplit.french.topicId,topicIds.french);
  assert.equal(state.dailyLog[day].tasks[0].progress,7);
  const storageMap=new Map(),storage={getItem:k=>storageMap.get(k)??null,setItem:(k,v)=>storageMap.set(k,v)};
  const result=preparePinnedV3Recovery({state:{...state,daily:plan},date:day,today,taskId,storage,now:today+'T10:00:00Z'});
  assert.equal(result.eligible,true,result.reason);
 }
 assert.equal(reservePendingLanguageRecovery({...stateFor(t,journal),today:'2026-12-16'},'2026-12-16',res()).ids.size,0);
});
