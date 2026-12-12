import assert from 'node:assert/strict';
import {test} from 'node:test';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
import {prepareReviewSlotCandidate,scoreReviewSlotCandidate,reviewSlotCandidateSession} from '../assets/v3-review-practice-slot-candidate-20261212.js';
const day='2026-12-12',previous='2026-12-11';
const entry=V3_ACADEMIC_WHITELIST.y9.find(e=>e.topicId==='fr-y9-u1-perfect-tense');
const qid=entry.concepts[0].ids[0],qid2=entry.concepts[1].ids[0];
const base={subject:entry.subject,topicId:entry.topicId,year:9,formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false};
const old=(extra={})=>({...base,day:previous,at:previous+'T10:00:00Z',questionId:qid,correct:false,...extra});
const reservations=()=>({ready:true,ids:new Set(),concepts:new Set()});
const make=(taskId='weakness-review',extra={})=>prepareReviewSlotCandidate({day,taskId,subject:entry.subject,topicId:entry.topicId,state:{today:day,formalAttemptLog:[old()],reviews:{[qid]:{due:day}}},reservations:reservations(),...extra});
const store=(task,journal)=>({today:day,daily:[task],dailyLog:{[day]:{date:day,tasks:[structuredClone(task)]}},formalAttemptLog:journal});
const mark=(task,q,extra={})=>({...base,day,at:day+'T12:00:00Z',dailyTaskId:task.id,mode:task.id==='due-review'?'due':'weak',questionId:q.questionId,slotId:q.slotId,attemptId:['v3-daily-slot',day,task.id,q.slotId].join(':'),correct:true,...extra});
test('Weakness first uses exact previous wrong item and then approved related items',()=>{
 const r=make();assert.equal(r.eligible,true);assert.equal(r.task.approvedSlots[0].questionId,qid);
 assert.equal(r.task.approvedSlots.length,10);
 assert.equal(scoreReviewSlotCandidate(store(r.task,r.task.approvedSlots.map(q=>mark(r.task,q))),day,r.task.id).completed,true);
});
test('same-day retry cannot erase first wrong; later independent correct resolves it',()=>{
 assert.equal(make('weakness-review',{state:{today:day,formalAttemptLog:[old(),old({correct:true,at:previous+'T11:00:00Z'})]}}).eligible,true);
 assert.equal(make('weakness-review',{state:{today:day,formalAttemptLog:[old({day:'2026-12-10',at:'2026-12-10T10:00:00Z'}),old({correct:true})]}}).eligible,false);
 for(const flag of ['assisted','hintUsed','scaffolded'])assert.equal(make('weakness-review',{state:{today:day,formalAttemptLog:[old({[flag]:true})]}}).eligible,false);
});
test('Due with one real due item uses only that item ten times, not future or invented due evidence',()=>{
 const r=make('due-review',{state:{today:day,reviews:{[qid]:{due:day},[qid2]:{due:'2026-12-13'},invented:{due:day}}}});
 assert.equal(r.eligible,true);assert.equal(new Set(r.task.approvedSlots.map(q=>q.questionId)).size,1);
 assert.equal(r.task.approvedSlots[0].questionId,qid);
 const s=scoreReviewSlotCandidate(store(r.task,r.task.approvedSlots.map(q=>mark(r.task,q))),day,r.task.id);
 assert.equal(s.completed,true);assert.equal(s.independentConcepts,1);
 assert.equal(make('due-review',{state:{today:day,reviews:{[qid]:{due:'2026-12-13'}}}}).eligible,false);
});
test('Year 8 Day 2/7 is protected from ordinary due replacement',()=>{
 for(const stage of ['check2','check7']){
  const state={today:day,reviews:{[qid]:{due:day}},topicStats:{x:{masteryV2:{stage,due:day}}}};
  assert.equal(make('due-review',{state}).reason,'year8-retention-priority');
 }
});
test('empty/reserved supply, invalid topic, and issued assignment block rather than invent questions',()=>{
 assert.equal(make('due-review',{reservations:{ready:true,ids:new Set([qid]),concepts:new Set()}}).eligible,false);
 assert.equal(make('weakness-review',{otherTasks:[{id:'year9-light',assignedTopic:entry.topicId}]}).eligible,false);
 assert.equal(make('weakness-review',{topicId:'invented'}).eligible,false);
 const t=make().task;assert.equal(make('weakness-review',{state:store(t,[])}).eligible,false);
});
test('wrong first mark requires a new authorized retry; same ID replay cannot mint credit',()=>{
 const t=make().task,q=t.approvedSlots[0],j=t.approvedSlots.map(x=>mark(t,x,{correct:x!==q}));
 assert.equal(scoreReviewSlotCandidate(store(t,j),day,t.id).correct,9);
 assert.equal(scoreReviewSlotCandidate(store(t,[...j,mark(t,q)]),day,t.id).correct,9);
 const next=mark(t,{...q,slotId:q.questionId+'#2'});
 assert.equal(scoreReviewSlotCandidate(store(t,[...j,next]),day,t.id).completed,true);
});
test('cross-task, wrong scope, late, assisted, recovery and missing flags cannot earn credit',()=>{
 const t=make().task,q=t.approvedSlots[0],rest=t.approvedSlots.slice(1).map(x=>mark(t,x));
 for(const extra of [{mode:'due'},{year:8},{topicId:'other'},{at:'2026-12-13T00:00:00Z'},{assisted:true},{hintUsed:true},{scaffolded:true},{assisted:undefined},{recoveryFor:previous}]){
  assert.equal(scoreReviewSlotCandidate(store(t,[mark(t,q,extra),...rest]),day,t.id).correct,9);
 }
 const cross=mark(t,q,{dailyTaskId:'year9-light',attemptId:'cross'});
 assert.equal(scoreReviewSlotCandidate(store(t,[cross,mark(t,q),...rest]),day,t.id).correct,9);
});
test('receipt tampering cannot produce a session or progress',()=>{
 const t=make().task,s=store(t,t.approvedSlots.map(q=>mark(t,q)));
 s.daily[0].approvedSlots[0].slotId='fake';
 assert.equal(scoreReviewSlotCandidate(s,day,t.id).valid,false);
 assert.equal(reviewSlotCandidateSession({state:s,day,taskId:t.id,subject:entry.subject,questions:[]}).eligible,false);
});

import {ordinaryDailySlotRoute,ordinaryDailySlotSubmissionJournal,reconcileOrdinaryDailySlotState,mergeOrdinaryDailySlotJournal,resolveOrdinaryDailySlotTask} from '../assets/daily-approved-slot-route-20261206.js';
import {submitApprovedDailySlot} from '../assets/daily-approved-slot-evidence-20261206.js';
test('shared player route opens exact saved Year 9 review, persists first mark with real mode and reconciles without touching other tasks',async()=>{
 for(const taskId of ['weakness-review','due-review']){
  const t=make(taskId).task;
  const q=t.approvedSlots[0];
  const bank=[...new Set(t.approvedQuestionIds)].map(id=>({id,topicId:entry.topicId,status:'enabled',formal:true,format:'typed_exact',prompt:'synthetic runtime fixture',answer:{accepted:['yes']}}));
  const state=store(t,[]),other={id:'maths-daily',progress:3,done:false};
  state.daily.push(other);state.dailyLog[day].tasks.push({...other});
  const search=t.href.split('?')[1];
  const session=ordinaryDailySlotRoute({state,day,subject:entry.subject,search,questions:bank});
  assert.equal(session.eligible,true);
  assert.equal(session.items[0].id,q.questionId);
  const result=await submitApprovedDailySlot({...session.resolved,questions:bank,journal:ordinaryDailySlotSubmissionJournal(state,day,taskId),slotId:q.slotId,answer:'yes',now:day+'T12:00:00Z',markQuestion:()=>({ok:true}),saveFirstAnswer:async x=>x});
  assert.equal(result.saved,true);assert.equal(result.entry.mode,taskId==='due-review'?'due':'weak');
  const journal=mergeOrdinaryDailySlotJournal([], [result.entry]);
  const patch=reconcileOrdinaryDailySlotState({...state,formalAttemptLog:journal},day,taskId);
  assert.equal(patch.daily[0].progress,1);assert.deepEqual(patch.daily[1],other);
  assert.equal(patch.dailyLog[day].tasks[0].progress,1);
  const reopened={...state,...patch,formalAttemptLog:journal};
  assert.equal(ordinaryDailySlotRoute({state:reopened,day,subject:entry.subject,search,questions:bank}).items.length,9);
  assert.equal(ordinaryDailySlotRoute({state:reopened,day,subject:entry.subject,search:search.replace('year=9','year=8'),questions:bank}).eligible,false);
  assert.equal(resolveOrdinaryDailySlotTask({...t,masteryCheck:true},day),null);
  assert.equal(reconcileOrdinaryDailySlotState({...reopened,formalAttemptLog:[]},day,taskId),null);
 }
});
