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
 assert.equal(scoreReviewSlotCandidate(store(t,[cross,mark(t,q),...rest]),day,t.id).correct,10);
 assert.equal(scoreReviewSlotCandidate(store(t,[cross,...rest]),day,t.id).correct,9);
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

import {preparePinnedV3Recovery,scorePinnedV3Recovery,reconcilePinnedV3RecoveryHistory} from '../assets/daily-v3-pinned-recovery-ledger-20261206.js';
import {pinnedV3RecoveryLinks} from '../assets/daily-v3-pinned-recovery-route-20261206.js';
const mockStorage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))}};
test('review Recovery preserves six legitimate repetitions of one concept and completes only remaining four plus five extras',()=>{
 const t=make('due-review').task;
 assert.equal(new Set(t.approvedSlots.map(q=>q.questionId)).size,1);
 const original=t.approvedSlots.slice(0,6).map(q=>mark(t,q));
 t.progress=6;
 const today='2026-12-13',storage=mockStorage(),state={today,daily:[],dailyLog:{[day]:{date:day,tasks:[t]}},formalAttemptLog:original,xp:900,mp:20};
 const input={state,date:day,today,taskId:t.id,storage,now:today+'T10:00:00Z'};
 const prepared=preparePinnedV3Recovery(input);
 assert.equal(prepared.eligible,true,prepared.reason);
 assert.equal(prepared.record.originalCorrect,6);
 assert.equal(prepared.record.allocation.items.length,9);
 assert.equal(pinnedV3RecoveryLinks(input).eligible,true);
 const marks=prepared.record.allocation.items.map(q=>({...base,day:today,at:today+'T11:00:00Z',dailyTaskId:t.id,mode:'due',recoveryFor:day,questionId:q.questionId,slotId:q.slotId,attemptId:['v3-pinned-recovery',day,t.id,q.slotId].join(':'),correct:true}));
 const after={...state,formalAttemptLog:[...original,...marks]};
 const score=scorePinnedV3Recovery({...input,state:after});
 assert.equal(score.complete,true,score.reason);
 assert.equal(score.progress,10);assert.equal(score.extraSubmitted,5);
 const history=reconcilePinnedV3RecoveryHistory({state:after,today,storage});
 assert.equal(history[day].tasks[0].done,true);assert.equal(state.dailyLog[day].tasks[0].progress,6);
 assert.equal(after.xp,900);assert.equal(after.mp,20);
 assert.equal(scorePinnedV3Recovery({...input,state:{...after,formalAttemptLog:[...original,...marks.map((m,i)=>i===0?{...m,mode:'weak'}:m)]}}).complete,false);
 assert.equal(scorePinnedV3Recovery({...input,today:'2026-12-16'}).eligible,false);
 const forged={...state,dailyLog:{[day]:{date:day,tasks:[{...t,progress:7}]}}};
 assert.equal(scorePinnedV3Recovery({...input,state:forged}).eligible,false);
});

import {buildDailyV3,V3_APPROVED} from '../assets/daily-tasks-v3-20261122.js';
test('fresh pilot assigns genuine single due item even when legacy planner has no Year 9 due task',()=>{
 const oldTask={id:'due-review',planDate:previous,assignedYear:8,progress:0};
 const state={today:day,daily:[oldTask],dailyLog:{},formalAttemptLog:[],reviews:{[qid]:{due:day}}};
 const options={reviewSlotPilot:true,recoveryReservations:{ready:true,ids:new Set(),concepts:new Set(),vocab:new Set()}};
 const plan=buildDailyV3(state,[],V3_APPROVED,options);
 const task=plan.find(t=>t.id==='due-review');
 assert.equal(task.approvedReviewSlotVersion,1);
 assert.equal(task.assignedYear,9);assert.equal(task.target,10);
 assert.equal(new Set(task.approvedSlots.map(q=>q.questionId)).size,1);
 assert.equal(task.approvedSlots[0].questionId,qid);
 assert.equal(plan.reduce((n,t)=>n+t.target,0),175);
 assert.equal(buildDailyV3(state,[],V3_APPROVED,{...options,reviewSlotPilot:false}).find(t=>t.id==='due-review').approvedReviewSlotVersion,undefined);
 const issued={...state,daily:plan,dailyLog:{[day]:{date:day,tasks:structuredClone(plan)}}};
 const restored=buildDailyV3(issued,[],V3_APPROVED,options).find(t=>t.id==='due-review');
 assert.deepEqual(restored.approvedSlots,task.approvedSlots);
});

test('fresh review accepts exact unassigned six-card core shell but never issued or partially answered rows',()=>{
 const targets={'study-session':10,'year8-long-review':15,'tend-garden':1,'play-game':1,'french-vocab':30,'latin-vocab':30};
 const tasks=Object.entries(targets).map(([id,target])=>({id,target,progress:0,done:false,...(id.endsWith('-vocab')?{href:'/study/'+id.slice(0,-6)+'/practise?daily=1&locked=1&year=8&mode=y8vocab&task='+id}:{})}));
 const shell={date:day,tasks,done:0,total:6,complete:false};
 const state={today:day,daily:tasks,dailyLog:{[day]:shell},reviews:{[qid]:{due:day}}};
 const input={state,day,taskId:'due-review',subject:entry.subject,topicId:entry.topicId,reservations:reservations()};
 assert.equal(prepareReviewSlotCandidate(input).eligible,true);
 for(const row of [{...shell,tasks:tasks.map((t,i)=>i===0?{...t,progress:1}:t)},{...shell,tasks:tasks.map((t,i)=>i===0?{...t,assignedTopic:'real'}:t)},{...shell,replacementCreatedAt:day+'T09:00:00Z'},{...shell,tasks:tasks.map((t,i)=>i===0?{...t,dailyV3:true}:t)}]){
  assert.equal(prepareReviewSlotCandidate({...input,state:{...state,dailyLog:{[day]:row}}}).eligible,false);
 }
});

test('compacted dated receipt omits false masteryCheck; ordinary player and historical proof remain valid',()=>{
 for(const id of ['due-review','weakness-review']){
  const t=make(id).task,q=t.approvedSlots[0],s=store(t,[mark(t,q)]);
  delete s.dailyLog[day].tasks[0].masteryCheck;
  assert.equal(scoreReviewSlotCandidate(s,day,id).correct,1);
  assert.equal(reconcileOrdinaryDailySlotState(s,day,id).daily[0].progress,1);
  const saved=s.dailyLog[day].tasks[0];
  for(const value of [true,null,'false',1]){
   saved.masteryCheck=value;
   assert.equal(scoreReviewSlotCandidate(s,day,id).valid,false);
  }
 }
});
