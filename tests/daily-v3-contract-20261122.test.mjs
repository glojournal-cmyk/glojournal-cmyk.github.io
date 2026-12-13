import test from 'node:test';
import assert from 'node:assert/strict';
import {
  V3_TASK_SPEC,V3_TARGET,V3_APPROVED,buildDailyV3,languageEvidence,
  chooseApprovedTopic,distinctApprovedConcepts,validateMathQuestion,mathsEvidence,V3_START_DATE
} from '../assets/daily-tasks-v3-20261122.js';
import {V3_RECOVERY_START} from '../assets/recovery-task-ledger-20261017.js';

const day='2026-12-06';

test('V3 go-live is the fresh UK day 6 Dec 2026 and the Recovery ledger uses the same boundary',()=>{
  assert.equal(V3_START_DATE,'2026-12-06');
  assert.equal(V3_RECOVERY_START,V3_START_DATE);
  assert.equal(buildDailyV3({today:'2026-12-05',daily:[],dailyLog:{}},['legacy']).length,1,'5 Dec keeps its legacy plan');
});
const prior=(id,target,extra={})=>({id,target,progress:0,planDate:day,assignedYear:8,...extra});
const old=()=>[
  prior('french-vocab',30),prior('latin-vocab',30),prior('latin-standard',10),
  prior('y8-standard-a',10,{assignedTopic:'chem-y8-example',assignedSubject:'chemistry'}),
  prior('y8-standard-b',10,{assignedTopic:'phys-y8-example'}),
  prior('y8-mastery-a',20),prior('y8-mastery-b',20),
  prior('weakness-review',10),prior('due-review',10),
  prior('year9-light',15,{assignedTopic:'fr-y9-example'})
];
const state=(extras={})=>({today:day,daily:[],dailyLog:{},formalAttemptLog:[],seenCorrect:{},...extras});
const topic=(subject,year,topicId,concepts)=>({
  subject,year,topicId,title:topicId,academicQA:'approved',taughtVerified:true,
  concepts:Array.from({length:concepts},(_,i)=>({conceptId:topicId+'-'+i,ids:[topicId+'-q'+i]}))
});
const makeMath=(id,grade='7')=>({
  id,subject:'maths',year:9,topicId:'math-y9-indices',topic:'indices',grade,difficultyTarget:grade==='8-9'?'G8-9':'G'+grade,
  templateId:'unique-template-'+id,
  conceptFamilyId:'unique-template-'+id,
  conceptFamilyEvidence:'synthetic concept check',
  conceptFamilyReviewer:'synthetic reviewer',
  academicQA:'approved',taughtVerified:true,
  mathDailyEnabled:true,renderRequired:true,
  sourceRef:'teacher-confirmed-index-law-source',qaReviewer:'independent-reviewer',
  options:Array.from({length:6},(_,i)=>({id:'ABCDEF'[i],text:String(i+1),
    ...(i?{misconception:'confuses law '+i}:{})})),
  correctOptionId:'A',workedSolution:['Apply the law of indices.','Simplify the powers.']
});
test('fixed V3 contract: eleven tasks and 175 questions',()=>{
  assert.equal(V3_TASK_SPEC.length,11);
  assert.equal(new Set(V3_TASK_SPEC.map(x=>x[0])).size,11);
  assert.equal(V3_TARGET,175);
  assert.deepEqual(V3_TASK_SPEC.map(x=>x[1]),[30,30,10,10,10,20,20,10,10,15,10]);
});
test('unapproved supply cannot be invented and weakness review is retained',()=>{
  const snapshot=JSON.stringify(state());
  const empty={...V3_APPROVED,languageGrammar:{latin:[],french:[]},year9Standard:[]};
  const result=buildDailyV3(state(),old(),empty);
  assert.deepEqual(result.map(x=>x.id),V3_TASK_SPEC.map(x=>x[0]));
  assert.ok(result.some(x=>x.id==='weakness-review'));
  for(const id of ['languages-standard','y8-standard-b','maths-daily']){
    const card=result.find(x=>x.id===id);
    assert.equal(card.supplyBlocked,true,id);
    assert.equal(card.progress,0,id);
    assert.equal(card.done,false,id);
  }
  assert.equal(JSON.stringify(state()),snapshot);
});
test('in-progress legacy tasks remain original until next day; no receipt migration',()=>{
  const priorDaily=old().map(x=>({...x}));priorDaily[3].progress=7;
  const s=state({daily:priorDaily,dailyLog:{'2026-12-06':{tasks:priorDaily}}});
  const r=buildDailyV3(s,old());
  assert.deepEqual(r,old());
  assert.equal(s.daily[3].progress,7);
  assert.equal(s.dailyLog[day].tasks[3].progress,7);
});
test('a saved V2 day is not replaced when the live list was already rewritten as V3',()=>{
  const saved=old().map(x=>({...x}));saved[0].progress=12;saved[0].done=false;
  const v3=V3_TASK_SPEC.map(([id,target])=>({id,target,progress:0,planDate:day,dailyV3:true,planVersion:3}));
  const legacy=old();
  const r=buildDailyV3(state({daily:v3,dailyLog:{[day]:{tasks:saved}}}),legacy);
  assert.equal(r,legacy);
  assert.ok(!r.some(t=>t.id==='languages-standard'||t.id==='maths-daily'));
  assert.equal(r.find(t=>t.id==='latin-standard').id,'latin-standard');
});
test('an already saved untouched V2 assignment stays fixed for that study date',()=>{
  const saved=old();
  const legacy=old();
  const r=buildDailyV3(state({daily:saved,dailyLog:{[day]:{tasks:saved}}}),legacy);
  assert.equal(r,legacy);
  assert.equal(r.length,10);
});
test('a brand-new study date with no saved plan still receives the V3 contract',()=>{
  const r=buildDailyV3(state(),old());
  assert.equal(r.length,11);
  assert.equal(r.reduce((n,t)=>n+t.target,0),175);
});
test('historical dates retain V2 plan, including original credit',()=>{
  const legacy=old();legacy[3].progress=10;
  assert.equal(buildDailyV3({...state(),today:'2026-12-05'},legacy),legacy);
});
test('source QA check uses distinct eligible concepts rather than question ID variants',()=>{
  const t=topic('chemistry',9,'chem-y9-tested',10);
  t.concepts[0].ids.push('chem-y9-tested-reversed');
  const s=state({seenCorrect:{'chem-y9-tested-reversed':1}});
  assert.equal(distinctApprovedConcepts(t,s).length,9);
  assert.equal(chooseApprovedTopic([t],s,9,'chemistry',10),null);
  assert.ok(chooseApprovedTopic([t],s,9,'chemistry',9));
  t.taughtVerified=false;
  assert.equal(chooseApprovedTopic([t],state(),9,'chemistry',5),null);
});
test('eligible topics at 0, 5, 9, 10, 15, 20 concept levels',()=>{
  for(const n of [0,5,9,10,15,20]){
    const entry=topic('biology',9,'bio-y9-'+n,n);
    const chosen=chooseApprovedTopic([entry],state(),9,'biology',10);
    assert.equal(Boolean(chosen),n>=10,'available='+n);
  }
});
test('Standard B Year 9 is assigned only with ten certified Year 9 concepts',()=>{
  const approved={...V3_APPROVED,year9Standard:[topic('biology',9,'bio-y9-certified',10)]};
  const plan=buildDailyV3(state(),old(),approved);
  const b=plan.find(t=>t.id==='y8-standard-b');
  assert.equal(b.assignedYear,9);assert.equal(b.supplyBlocked,undefined);
  assert.match(b.href,/year=9/);assert.ok(!b.href.includes('year=8'));
  assert.equal(plan.find(t=>t.id==='y8-standard-a').assignedYear,8);
});
test('Languages Standard requires independent signed Latin 5 + French 5, never Latin alone',()=>{
  const approved={...V3_APPROVED,languageGrammar:{
    latin:[topic('latin',8,'la-y8-case-functions',5)],
    french:[topic('french',8,'fr-y8-verb-agreement',5)]
  }};
  const assigned=buildDailyV3(state(),old(),approved);
  const task=assigned.find(t=>t.id==='languages-standard');
  assert.equal(task.supplyBlocked,undefined);
  const events=subject=>task.languageSplit[subject].approvedQuestionIds.map(id=>({
    day,year:8,dailyTaskId:'languages-standard',subject,
    questionId:id,topicId:task.languageSplit[subject].topicId,
    correct:true,formal:true
  }));
  const s=state({daily:assigned,formalAttemptLog:[
    ...events('latin'),
    ...Array.from({length:5},(_,i)=>({
      day,year:8,dailyTaskId:'languages-standard',subject:'latin',
      questionId:'unapproved-latin-'+i,topicId:task.languageSplit.latin.topicId,
      correct:true,formal:true
    }))
  ]});
  assert.deepEqual(languageEvidence(s,day).latin,{attempts:5,correct:5},
    'unapproved extra Latin cannot count as five more');
  assert.equal(languageEvidence(s,day).french.correct,0);
  assert.equal(languageEvidence(s,day).progress,5);
  assert.equal(languageEvidence(s,day).completed,false);
  s.formalAttemptLog.push(...events('french'));
  assert.equal(languageEvidence(s,day).completed,true);
  assert.equal(languageEvidence(s,day).progress,10);
  const unsigned=state({formalAttemptLog:[...events('latin'),...events('french')]});
  assert.equal(languageEvidence(unsigned,day).progress,0,
    'matching self-reported task IDs without pinned daily assignment never count');
});
test('Language card preserves independently assigned approved Latin and French sources',()=>{
  const approved={...V3_APPROVED,languageGrammar:{
    latin:[topic('latin',8,'la-y8-case-functions',5)],
    french:[topic('french',8,'fr-y8-verb-agreement',5)]
  }};
  const plan=buildDailyV3(state(),old(),approved);
  const task=plan.find(t=>t.id==='languages-standard');
  assert.equal(task.languageSplit.latin.target,5);
  assert.equal(task.languageSplit.french.target,5);
  assert.equal(task.languageSplit.latin.approvedQuestionIds.length,5);
  assert.equal(task.languageSplit.french.approvedQuestionIds.length,5);
});
test('six-option Maths answer validator rejects filler, repeated answers and missing marking',()=>{
  const accepted=makeMath('math-001');
  assert.equal(validateMathQuestion(accepted).valid,true);
  assert.ok(validateMathQuestion({...accepted,academicQA:'pending'}).issues.includes('not-academic-qa-approved'));
  assert.ok(validateMathQuestion({...accepted,options:accepted.options.slice(0,5)}).issues.includes('six-options-required'));
  assert.ok(validateMathQuestion({...accepted,correctOptionId:'z'}).issues.includes('unique-correct-id-required'));
  const duplicated={...accepted,options:[...accepted.options.slice(0,5),{id:'F',text:'1',misconception:'same'}]};
  assert.ok(validateMathQuestion(duplicated).issues.includes('duplicate-or-empty-options'));
});
test('Maths plan requires genuine 4/4/2 band supply, never lower-level filler',()=>{
  const few=Array.from({length:4},(_,i)=>makeMath('g7-'+i,'7'));
  const topics=['math-y9-indices','math-y9-standard-form','math-y9-changing-subject',
    'math-y9-straight-line-graphs','math-y9-simultaneous-equations'];
  const enough=[...few,...Array.from({length:4},(_,i)=>makeMath('g8-'+i,'8')),
    ...Array.from({length:2},(_,i)=>makeMath('g89-'+i,'8-9'))]
    .map((q,i)=>({...q,topicId:topics[Math.floor(i/2)]}));
  assert.equal(buildDailyV3(state(),old(),{...V3_APPROVED,maths:few})
    .find(t=>t.id==='maths-daily').supplyBlocked,true);
  assert.equal(buildDailyV3(state(),old(),{...V3_APPROVED,maths:enough})
    .find(t=>t.id==='maths-daily').supplyBlocked,true,
    'Passing metadata alone cannot launch a non-existent iPad Maths player');
  const routed=buildDailyV3(state(),old(),{...V3_APPROVED,maths:enough,mathsRuntimeReady:true})
    .find(t=>t.id==='maths-daily');
  assert.equal(routed.supplyBlocked,undefined);
  assert.equal(routed.approvedQuestionIds.length,10);
  assert.equal(new Set(Object.values(routed.approvedConceptByQuestion)).size,10);
});
test('Maths only counts unique submitted question IDs and distinguishes 9/10 target',()=>{
  const attempts=Array.from({length:10},(_,i)=>({
    questionId:'m'+i,day,correct:i!==0,submittedAt:day+'T10:00:00Z'
  }));
  attempts.push({...attempts[1],correct:true});
  const e=mathsEvidence(attempts,day);
  assert.equal(e.submitted,10);assert.equal(e.correct,9);
  assert.equal(e.completed,true);assert.equal(e.targetMet,true);
  assert.equal(mathsEvidence(attempts.slice(0,9),day).completed,false);
});
test('existing V3 plan keeps assignments across planner rebuild',()=>{
  const approved={...V3_APPROVED,year9Standard:[topic('chemistry',9,'chem-y9-certified',10)]};
  const initial=buildDailyV3(state(),old(),approved);
  const saved=initial.map(t=>({...t}));
  saved[3].progress=7;
  const changed=buildDailyV3(state({daily:saved}),old(),V3_APPROVED);
  assert.equal(changed.find(t=>t.id==='y8-standard-a').progress,7);
  assert.equal(changed.find(t=>t.id==='y8-standard-b').assignedTopic,'chem-y9-certified');
});

test('unopened Day 2/7 recall does not shrink eleven-card V3 daily quota',()=>{
  const legacy=old();
  const due=legacy.find(t=>t.id==='due-review');
  due.target=5;due.masteryCheck=true;due.href='/study/latin/practise?daily=1&locked=1&mode=due&task=due-review';
  const plan=buildDailyV3(state(),legacy);
  assert.equal(plan.length,11);
  assert.equal(plan.find(t=>t.id==='due-review').target,10);
  assert.equal(plan.reduce((n,t)=>n+t.target,0),175);
  assert.equal(plan.find(t=>t.id==='due-review').progress,0);
});

test('actual reviewed whitelists activate both Language parts and an exclusively Year 9 Standard B',()=>{
  const plan=buildDailyV3(state(),old());
  const lang=plan.find(t=>t.id==='languages-standard');
  const b=plan.find(t=>t.id==='y8-standard-b');
  assert.equal(lang.supplyBlocked,undefined);
  assert.equal(lang.languageSplit.latin.approvedQuestionIds.length,5);
  assert.equal(lang.languageSplit.french.approvedQuestionIds.length,5);
  assert.equal(b.supplyBlocked,undefined);
  assert.equal(b.assignedYear,9);
  assert.equal(b.approvedQuestionIds.length,10);
  assert.equal(plan.reduce((sum,t)=>sum+t.target,0),175);
});
test('when future tense question supply is depleted, Standard B falls back to independently reviewed Year 9 perfect tense',()=>{
  const future=V3_APPROVED.year9Standard.find(t=>t.topicId.includes('future-tense'));
  const perfect=V3_APPROVED.year9Standard.find(t=>t.topicId.includes('perfect-tense'));
  assert.ok(future&&perfect);
  const seen=Object.fromEntries(future.concepts.map(c=>[c.ids[0],1]));
  const plan=buildDailyV3(state({seenCorrect:seen}),old(),{...V3_APPROVED,year9Standard:[future,perfect]});
  const b=plan.find(t=>t.id==='y8-standard-b');
  assert.equal(b.assignedTopic,perfect.topicId);
  assert.equal(b.approvedQuestionIds.length,10);
});
test('when fresh Year 9 supply is exhausted, Standard B reuses approved Year 9 questions without inventing credit',()=>{
  const seen=Object.fromEntries(V3_APPROVED.year9Standard.flatMap(t=>t.concepts).flatMap(c=>c.ids.map(id=>[id,1])));
  const b=buildDailyV3(state({seenCorrect:seen}),old()).find(t=>t.id==='y8-standard-b');
  assert.equal(b.assignedYear,9);assert.equal(b.progress,0);assert.equal(b.done,undefined);
  assert.equal(b.supplyBlocked,undefined);assert.equal(b.approvedReuse,true);
  assert.equal(new Set(b.approvedQuestionIds).size,10);
  const entry=V3_APPROVED.year9Standard.find(e=>e.topicId===b.assignedTopic);
  assert.ok(b.approvedQuestionIds.every(id=>entry.concepts.some(g=>g.ids.includes(id))));
});
test('exhausted grammar and non-science Standard B reuse only approved items and retain same-day reservations',()=>{
  const latin=topic('latin',8,'latin-reuse',6),french=topic('french',8,'french-reuse',5),year9=topic('biology',9,'biology-reuse',11);
  const manifest={...V3_APPROVED,languageGrammar:{latin:[latin],french:[french]},year9Standard:[year9]};
  const seen=Object.fromEntries([latin,french,year9].flatMap(e=>e.concepts.map(g=>[g.ids[0],1])));
  const prior=[latin,year9].map(e=>({day,formal:true,questionId:e.concepts[0].ids[0],conceptId:e.concepts[0].conceptId,dailyTaskId:'another-task'}));
  const plan=buildDailyV3(state({seenCorrect:seen,formalAttemptLog:prior}),old(),manifest);
  const lang=plan.find(t=>t.id==='languages-standard'),b=plan.find(t=>t.id==='y8-standard-b');
  assert.equal(lang.approvedReuse,true);assert.equal(b.approvedReuse,true);
  assert.equal(lang.languageSplit.latin.approvedQuestionIds.length,5);assert.equal(lang.languageSplit.french.approvedQuestionIds.length,5);
  assert.ok(!lang.languageSplit.latin.approvedQuestionIds.includes(latin.concepts[0].ids[0]));
  assert.ok(!b.approvedQuestionIds.includes(year9.concepts[0].ids[0]));
  assert.equal(b.approvedQuestionIds.length,10);assert.equal(b.progress,0);assert.equal(plan.reduce((n,t)=>n+t.target,0),175);
  const blocked=buildDailyV3(state({seenCorrect:seen,formalAttemptLog:[...prior,{day,formal:true,questionId:year9.concepts[1].ids[0],dailyTaskId:'other'}]}),old(),manifest).find(t=>t.id==='y8-standard-b');
  assert.equal(blocked.supplyBlocked,true);
});

test('unapproved Maths card is never completed by arbitrary ten marked submissions',()=>{
 // Explicitly unapproved manifest (V3_APPROVED itself now carries the approved gate bank).
 const UNAPPROVED={...V3_APPROVED,maths:[],mathsRuntimeReady:false};
 const initial=buildDailyV3(state(),old(),UNAPPROVED);
 const fake=Array.from({length:10},(_,i)=>({
   questionId:'fabricated-'+i,day,subject:'maths',year:9,
   dailyTaskId:'maths-daily',correct:true,formal:true,submittedAt:day+'T12:00:00Z'
 }));
 const reb=buildDailyV3(state({daily:initial}),old(),UNAPPROVED,{mathAttempts:fake});
 const card=reb.find(x=>x.id==='maths-daily');
 assert.equal(card.supplyBlocked,true);
 assert.equal(card.progress,0);
 assert.equal(card.done,false);
});
test('Maths task credit is scoped to ten pinned, unassisted, first submitted formal answers',()=>{
 const topics=['math-y9-indices','math-y9-standard-form','math-y9-changing-subject',
   'math-y9-straight-line-graphs','math-y9-simultaneous-equations'];
 const questions=[
   ...Array.from({length:4},(_,i)=>makeMath('v7-'+i,'7')),
   ...Array.from({length:4},(_,i)=>makeMath('v8-'+i,'8')),
   ...Array.from({length:2},(_,i)=>makeMath('v89-'+i,'8-9'))
 ].map((q,i)=>({...q,topicId:topics[Math.floor(i/2)]}));
 const original=buildDailyV3(state(),old(),{...V3_APPROVED,maths:questions,mathsRuntimeReady:true});
 const task=original.find(x=>x.id==='maths-daily');
 const attempts=task.approvedQuestionIds.map((questionId,i)=>({
   questionId,day,subject:'maths',year:9,dailyTaskId:'maths-daily',
   correct:i!==0,selectedOptionId:i===0?'B':'A',
   formal:true,submittedAt:day+'T12:00:00Z'
 }));
 const later={submittedAt:day+'T12:01:00Z'};
 const scoped=mathsEvidence([...attempts,
    {...attempts[0],...later,correct:true,selectedOptionId:'A'},{...attempts[1],questionId:'not-assigned',correct:true},
    {...attempts[2],...later,repair:true,questionId:attempts[2].questionId},
    {...attempts[3],...later,hintUsed:true,questionId:attempts[3].questionId}],day,task);
 // Persisted credit must verify the actual active Maths task, the ten
 // reviewed concept families, and a real London-local answer timestamp.
 for(const bad of [
   {...task,id:'ordinary-maths-practise'},
   {...task,dailyV3:false},
   {...task,assignedSubject:'physics'},
   {...task,approvedConceptByQuestion:{}},
   {...task,approvedCorrectOptionByQuestion:{}},
   {...task,approvedQuestionIds:task.approvedQuestionIds.slice(0,9)},
   {...task,planDate:'2026-12-05'}
 ]){
   assert.equal(mathsEvidence(attempts,day,bad).submitted,0,
     'incorrectly signed task must never credit: '+bad.id);
 }
 const oldStamp=attempts.map(e=>({...e,submittedAt:'2001-01-01T12:00:00Z'}));
 assert.equal(mathsEvidence(oldStamp,day,task).submitted,0,
   'forged task day cannot make a 2001 answer into a 2026 Daily result');
 const unstamped=attempts.map(e=>({...e,submittedAt:'2026-12-06T12:00:00'}));
 assert.equal(mathsEvidence(unstamped,day,task).submitted,0,
   'timezone-less timestamps do not prove the London submission day');
 const summerDay='2026-07-01',summerTask={...task,planDate:summerDay};
 const summer=attempts.map(e=>({...e,day:summerDay,
   submittedAt:'2026-06-30T23:30:00Z'}));
 assert.equal(mathsEvidence(summer,summerDay,summerTask).submitted,10,
   '30 June 23:30Z is 1 July in BST');
 const nextDay=summer.map(e=>({...e,submittedAt:'2026-07-01T23:30:00Z'}));
 assert.equal(mathsEvidence(nextDay,summerDay,summerTask).submitted,0,
   '1 July 23:30Z is 2 July in BST');
 assert.equal(scoped.submitted,10);
 assert.equal(scoped.correct,9);
 assert.equal(scoped.completed,true);
 assert.equal(scoped.targetMet,true);
 assert.equal(mathsEvidence(attempts.slice(0,9),day,task).completed,false);
 const eight=attempts.map((a,i)=>i===1?{...a,correct:false,selectedOptionId:'B'}:a);
 const eightEvidence=mathsEvidence(eight,day,task);
 assert.equal(eightEvidence.submitted,10);
 assert.equal(eightEvidence.correct,8);
 assert.equal(eightEvidence.attemptFinished,true);
 assert.equal(eightEvidence.completed,false,'Ten attempted but below 9/10 must not clear Maths Daily');
 assert.equal(mathsEvidence(attempts.map(({selectedOptionId,...rest})=>rest),day,task).submitted,0,
   'correct:true without actual selected option cannot mint credit');
 const noSelected=attempts.map(a=>({...a}));
 const malformedFirst={...noSelected[0],selectedOptionId:null,correct:true};
 const correctedLater={...noSelected[0],...later,selectedOptionId:'A',correct:true};
 const invalidFirst=mathsEvidence([malformedFirst,correctedLater,...noSelected.slice(1)],day,task);
 assert.equal(invalidFirst.submitted,9,
   'Malformed first formal attempt must reserve its ID and block later correct repeats');
 assert.equal(invalidFirst.completed,false);

});

import {mergeDailyRecordRow} from '../assets/daily-record-integrity-20261018.js';
test('eleven-task history never treats ten Maths submissions with eight correct as a pass',()=>{
 const math={id:'maths-daily',dailyV3:true,target:10,progress:10,done:false,supplyBlocked:false,
  approvedQuestionIds:Array.from({length:10},(_,i)=>'math-'+i),
  approvedCorrectOptionByQuestion:Object.fromEntries(Array.from({length:10},(_,i)=>['math-'+i,'A']))};
 const base=old().map(t=>({...t,progress:t.target,done:true}));
 const prior={date:day,tasks:[...base,math],done:10,total:11,complete:false};
 const merged=mergeDailyRecordRow(prior,prior,day);
 assert.equal(merged.tasks.length,11);
 assert.equal(merged.tasks.find(t=>t.id==='maths-daily').done,false);
 assert.equal(merged.done,10);
 assert.equal(merged.complete,false);
 const stale=mergeDailyRecordRow(prior,{date:day,tasks:base,done:10,total:10,complete:true},day);
 // A historical original ten-task receipt may still take priority; never fabricate a Maths pass.
 assert.ok(!stale.tasks.some(t=>t.id==='maths-daily'&&t.done===true));
});

test('Year 9 review uses unresolved earlier errors and saved due dates, reserving separate topics',()=>{
 const source=V3_APPROVED.year9Standard.filter(t=>t.subject==='french');
 const errors=source.flatMap(topic=>topic.concepts.map(g=>({
   day:'2026-12-05',questionId:g.ids[0],dailyTaskId:'year9-light',topicId:topic.topicId,
   formal:true,subject:topic.subject,year:9,correct:false
 })));
 const reviews=Object.fromEntries(source[1].concepts.slice(0,10).map(g=>[g.ids[0],{due:day}]));
 const manifest={...V3_APPROVED,year9Standard:source,year9Due:source};
 const seenCorrect=Object.fromEntries(source.flatMap(t=>t.concepts.map(g=>[g.ids[0],1])));
 const fresh=buildDailyV3(state({formalAttemptLog:errors,reviews,seenCorrect}),old(),manifest);
 const weak=fresh.find(t=>t.id==='weakness-review'),due=fresh.find(t=>t.id==='due-review');
 // Every concept in every fixture topic has an unresolved error. The largest
 // eligible remaining topic therefore wins; adding a reviewed bank must not
 // make the fixture assume that the first manifest topic always wins.
 const expectedWeak=source.filter(t=>t.topicId!==source[1].topicId&&t.concepts.length>=10)
   .sort((a,b)=>b.concepts.length-a.concepts.length||a.topicId.localeCompare(b.topicId))[0];
 assert.ok(expectedWeak);
 assert.equal(weak.assignedTopic,expectedWeak.topicId);
 assert.equal(due.assignedTopic,source[1].topicId);
 assert.notEqual(weak.assignedTopic,due.assignedTopic);
 for(const t of [weak,due]){
   assert.equal(t.assignedYear,9);assert.equal(new Set(t.approvedQuestionIds).size,10);
   const answers=t.approvedQuestionIds.map(id=>({day,year:9,subject:t.assignedSubject,
     topicId:t.assignedTopic,questionId:id,dailyTaskId:t.id,formal:true,correct:true}));
   const reopened=buildDailyV3(state({daily:fresh,formalAttemptLog:answers}),old(),manifest);
   assert.equal(reopened.find(x=>x.id===t.id).done,true);
 }
 const cleared=errors.map(e=>({...e,correct:true}));
 assert.equal(buildDailyV3(state({formalAttemptLog:cleared,seenCorrect}),old(),manifest)
   .find(t=>t.id==='weakness-review').assignedYear,8);
});

test('WebKit hydration cannot add empty shell tasks to the V3 archive',()=>{
 const plan=buildDailyV3(state(),old());
 const shell={date:day,tasks:['study-session','year8-long-review','tend-garden','play-game']
   .map(id=>({id,target:10,progress:0,done:false}))};
 const original=mergeDailyRecordRow(null,{date:day,tasks:plan},day);
 assert.equal(original.total,11);
 assert.deepEqual(mergeDailyRecordRow(original,shell,day),original);
 assert.deepEqual(mergeDailyRecordRow(shell,original,day),original);
 const archived={...original,legacyExtraTasks:[{id:'saved-original',progress:1}]};
 assert.deepEqual(mergeDailyRecordRow(archived,shell,day),archived);
 const earned={date:day,tasks:[{...shell.tasks[0],progress:1}]};
 assert.equal(mergeDailyRecordRow(original,earned,day).tasks.find(t=>t.id==='study-session').progress,1);
});
