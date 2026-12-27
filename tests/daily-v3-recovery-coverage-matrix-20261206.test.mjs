import {V3_TASK_SPEC,V3_APPROVED,buildDailyV3,v3ScopedQuestionEvidence} from '../assets/daily-tasks-v3-20261122.js';
import test from 'node:test';
import assert from 'node:assert/strict';
;
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
import {RELEASED_SCIENCE_STANDARD_B} from '../assets/science-standard-b-release-20261206.js';
import {planV3PracticeRecovery} from '../assets/daily-v3-practice-recovery-plan-20261206.js';
import {planPinnedV3Recovery} from '../assets/daily-v3-pinned-recovery-plan-20261206.js';
import {prepareV3PracticeRecovery,scoreV3PracticeRecovery,extendV3PracticeRecovery} from '../assets/daily-v3-practice-recovery-ledger-20261206.js';
import {summariseQuestionAttempts} from '../assets/approved-repetition-20261206.js';
import {pinnedV3RecoveryLinks,pinnedV3RecoverySession} from '../assets/daily-v3-pinned-recovery-route-20261206.js';

const EXTRA=5;
const rows=[
  ['french-vocab',30,'20 older + 10 Year 9 correct','vocab ledger','approved taught words','original 30 plus 5 extra practice; credit target stays 30'],
  ['latin-vocab',30,'20 older + 10 Year 9 correct','vocab ledger','approved taught words','original 30 plus 5 extra practice; credit target stays 30'],
  ['languages-standard',10,'5 Latin + 5 French correct','pinned plan','approved grammar topics','original 10 plus 5 extra from the same assigned topics'],
  ['y8-standard-a',10,'10 correct','practice plan','approved Year 8 topic on the whitelist','original 10 plus 5 extra; blocked if the topic has fewer than 15 concepts'],
  ['y8-standard-b',10,'10 correct','pinned Year 9 plan','approved Year 9 or released science topic','original 10 plus 5 extra; no Year 8 substitution'],
  ['y8-mastery-a',20,'20 correct, not a Mastery pass','practice plan','approved Year 8 topic','needs 25 concepts; current whitelist maximum is 20, so +5 stays blocked'],
  ['y8-mastery-b',20,'20 correct, not a Mastery pass','practice plan','approved Year 8 topic','needs 25 concepts; current whitelist maximum is 20, so +5 stays blocked'],
  ['weakness-review',10,'10 correct','Year 9 pinned or Year 8 practice','the saved assigned topic if approved','original 10 plus 5 extra'],
  ['due-review',10,'10 correct','Year 9 pinned or Year 8 practice','the saved assigned topic if approved','original 10 plus 5 extra; Day 2/7 recall is a separate policy'],
  ['year9-light',15,'15 correct','practice plan','approved Year 9 topic','original 15 plus 5 extra; needs 20 concepts'],
  ['maths-daily',10,'10 first submissions and 9 correct','released Higher Maths plan','earlier questions in the same published release','original assessment plus 5 extra; no XP/MP']
];

test('all 11 Daily V3 tasks have an explicit Recovery row and the same credit target',()=>{
  assert.deepEqual(rows.map(r=>r[0]), V3_TASK_SPEC.map(r=>r[0]));
  assert.deepEqual(rows.map(r=>r[1]), V3_TASK_SPEC.map(r=>r[1]));
});

function concepts(entry){return Array.isArray(entry?.concepts)?entry.concepts.length:0}
const approved=[...V3_ACADEMIC_WHITELIST.latin,...V3_ACADEMIC_WHITELIST.french,...V3_ACADEMIC_WHITELIST.y9,...RELEASED_SCIENCE_STANDARD_B]
  .filter(e=>e?.academicQA==='approved'&&e.taughtVerified===true);

test('published pools with fewer than fifteen independent concepts are accurately named',()=>{
  const year8=approved.filter(e=>Number(e.year)===8);
  assert.equal(Math.max(...year8.map(concepts)),20);
  assert.ok(year8.every(e=>concepts(e)<20+EXTRA));
  const short=approved.filter(e=>concepts(e)<10+EXTRA&&['biology','chemistry','physics'].includes(e.subject));
  const names=short.map(e=>e.topicId+'='+concepts(e)).sort();
  assert.deepEqual(names,[
    'bio-y9-b1=13','bio-y9-b2=10','bio-y9-b3=13','bio-y9-school-20260927-01=11',
    'bio-y9-school-20260927-02=10','bio-y9-school-20260927-03=10','bio-y9-school-20260927-04=11',
    'chem-y9-c3=10','chem-y9-c4=12','chem-y9-c5=10','chem-y9-c6=10','phys-y9-p5=10'
  ]);
});

test('a 10-concept science topic supplies 15 Recovery slots by repeating approved questions',()=>{
  const topic=RELEASED_SCIENCE_STANDARD_B.find(e=>e.topicId==='phys-y9-p5');
  assert.equal(concepts(topic),10);
  const ids=topic.concepts.slice(0,10).map(g=>g.ids[0]);
  const task={id:'y8-standard-b',dailyV3:true,planDate:'2026-12-06',target:10,progress:0,done:false,
    assignedSubject:topic.subject,assignedYear:9,assignedTopic:topic.topicId,
    approvedQuestionIds:ids,
    approvedConceptByQuestion:Object.fromEntries(topic.concepts.slice(0,10).map(g=>[g.ids[0],g.conceptId])),
    href:'/study/'+topic.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+encodeURIComponent(topic.topicId)};
  const plan=planPinnedV3Recovery({state:{dailyLog:{'2026-12-06':{date:'2026-12-06',tasks:[task]}},formalAttemptLog:[],daily:[]},date:'2026-12-06',today:'2026-12-07',taskId:'y8-standard-b'});
  assert.equal(plan.eligible,true);
  assert.equal(plan.items.length,15);
  assert.equal(plan.items.filter(q=>q.purpose==='extra-practice').length,5);
  assert.equal(new Set(plan.items.map(q=>q.slotId)).size,15);
  assert.ok(plan.items.every(q=>ids.includes(q.questionId)));
});

test('twelve approved concepts supply a twenty-slot Year 9 Light recovery without a second reward',()=>{
  const topic=V3_ACADEMIC_WHITELIST.y9.find(e=>e.topicId==='chem-y9-c4');
  assert.equal(concepts(topic),12);
  const task={id:'year9-light',dailyV3:true,planDate:'2026-12-06',target:15,progress:0,done:false,
    assignedSubject:'chemistry',assignedYear:9,assignedTopic:topic.topicId,
    href:'/study/chemistry/practise?daily=1&locked=1&year=9&mode=standard&task=year9-light&topic='+topic.topicId};
  const state={xp:7902,mp:40,daily:[{id:'year9-light',progress:0}],dailyLog:{'2026-12-06':{date:'2026-12-06',tasks:[task]}},formalAttemptLog:[]};
  const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const prepared=prepareV3PracticeRecovery({state,date:'2026-12-06',today:'2026-12-07',taskId:'year9-light',storage,now:'2026-12-07T09:00:00.000Z'});
  assert.equal(prepared.eligible,true);
  assert.equal(prepared.record.allocation.items.length,20);
  assert.equal(new Set(prepared.record.allocation.items.map(q=>q.questionId)).size,12);
  const [first,repeat]=[prepared.record.allocation.items[0],prepared.record.allocation.items.find(q=>q.repeated)];
  const event=(q,changes={})=>({questionId:q.questionId,slotId:q.slotId,day:'2026-12-07',at:'2026-12-07T10:00:00.000Z',attemptId:'slot:'+q.slotId,
    recoveryFor:'2026-12-06',dailyTaskId:'year9-light',subject:'chemistry',topicId:topic.topicId,year:9,mode:'standard',formal:true,repair:false,correct:true,...changes});
  state.formalAttemptLog=[event(first),event(first,{at:'2026-12-07T10:05:00.000Z',attemptId:'slot:'+first.slotId,correct:false}),event(repeat,{correct:false})];
  const score=scoreV3PracticeRecovery({state,date:'2026-12-06',today:'2026-12-07',taskId:'year9-light',storage});
  assert.equal(score.recoveryCorrect,1);
  assert.equal(score.extraSubmitted,repeat.purpose==='extra-practice'?1:0);
  assert.equal(score.masteryAwarded,false);
  assert.equal(state.xp,7902);
  assert.equal(state.mp,40);
  const stats=summariseQuestionAttempts(state.formalAttemptLog);
  const row=stats.find(item=>item.questionId===first.questionId);
  assert.equal(row.attempts,new Set(state.formalAttemptLog.filter(e=>e.questionId===first.questionId).map(e=>e.attemptId)).size);
  assert.equal(row.recovery,row.attempts);
  assert.equal(row.correct,1);
  assert.equal(row.incorrect,repeat.questionId===first.questionId?1:0);
  assert.equal(stats.reduce((n,item)=>n+item.attempts,0),2);
});

test('Mastery recovery repeats an approved 20-concept topic to supply 25 slots',()=>{
  const topic=V3_ACADEMIC_WHITELIST.latin.find(e=>e.topicId==='la-y8-perfect-cues');
  const task={id:'y8-mastery-a',dailyV3:true,planDate:'2026-12-06',target:20,progress:0,done:false,
    assignedSubject:'latin',assignedYear:8,assignedTopic:topic.topicId,
    href:'/study/latin/practise?daily=1&locked=1&year=8&mode=mastery&task=y8-mastery-a&topic='+topic.topicId};
  const plan=planV3PracticeRecovery({state:{dailyLog:{'2026-12-06':{date:'2026-12-06',tasks:[task]}},formalAttemptLog:[],daily:[]},date:'2026-12-06',today:'2026-12-07',taskId:'y8-mastery-a'});
  assert.equal(plan.eligible,true);
  assert.equal(plan.items.length,25);
  assert.equal(plan.items.filter(q=>q.repeated).length,5);
  assert.equal(plan.masteryAwarded,false);
});


test('question attempt totals count each identified presentation once, retaining legitimate repeats and legacy events',()=>{
  const base={questionId:'q1',subject:'latin',topicId:'topic',formal:true,correct:true,at:'2026-12-06T09:00:00.000Z',dailyTaskId:'y8-standard-a'};
  const first={...base,attemptId:'first',slotId:'q1'};
  const repeat={...base,attemptId:'second',slotId:'q1#2',correct:false,recoveryFor:'2026-12-06',at:'2026-12-07T09:00:00.000Z'};
  const rows=summariseQuestionAttempts([first,{...first,correct:false},repeat,{...repeat},base]);
  assert.equal(rows.length,1);
  assert.equal(rows[0].attempts,3);
  assert.equal(rows[0].correct,2);
  assert.equal(rows[0].incorrect,1);
  assert.equal(rows[0].daily,2);
  assert.equal(rows[0].recovery,1);
  assert.equal(rows[0].lastAt,repeat.at);
});


test('Recovery Home still links to all remaining repeated slots after first presentations are checked',()=>{
  const date='2026-12-06',today='2026-12-07',taskId='year9-light';
  const topic=V3_ACADEMIC_WHITELIST.y9.find(e=>e.topicId==='chem-y9-c4');
  const task={id:taskId,dailyV3:true,planDate:date,target:15,progress:0,done:false,assignedSubject:'chemistry',assignedYear:9,assignedTopic:topic.topicId,href:'/study/chemistry/practise?daily=1&locked=1&year=9&mode=standard&task='+taskId+'&topic='+topic.topicId};
  const state={xp:7902,mp:40,daily:[],dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog:[]};
  const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const input={state,date,today,taskId,storage};
  const prepared=prepareV3PracticeRecovery({...input,now:today+'T09:00:00.000Z'});
  assert.equal(prepared.eligible,true);
  const items=prepared.record.allocation.items;
  const mark=q=>({questionId:q.questionId,slotId:q.slotId,attemptId:'slot:'+q.slotId,day:today,at:today+'T10:00:00.000Z',recoveryFor:date,dailyTaskId:taskId,subject:'chemistry',topicId:topic.topicId,year:9,mode:'standard',formal:true,repair:false,correct:true});
  assert.equal(pinnedV3RecoveryLinks(input).sections[0].remaining,20);
  state.formalAttemptLog=items.filter(q=>!q.repeated).map(mark);
  const remaining=items.filter(q=>q.repeated);
  assert.equal(remaining.length,8);
  const links=pinnedV3RecoveryLinks(input);
  assert.equal(links.eligible,true);
  assert.equal(links.sections[0].remaining,8);
  assert.equal(links.exhausted,false);
  const questions=[...new Set(items.map(q=>q.questionId))].map(id=>({id,topicId:topic.topicId,status:'enabled',formal:true,answer:{accepted:['example']}}));
  const session=pinnedV3RecoverySession({...input,subject:'chemistry',search:new URL(links.sections[0].href,'https://example.invalid').search,questions});
  assert.equal(session.eligible,true);
  assert.deepEqual(session.remainingIds,remaining.map(q=>q.slotId));
  state.formalAttemptLog.push(...remaining.map(mark));
  const complete=pinnedV3RecoveryLinks(input);
  assert.equal(complete.complete,true);
  assert.equal(complete.sections[0].remaining,0);
  assert.equal(state.xp,7902);assert.equal(state.mp,40);
});


import {buildApprovedDailySlots,validateApprovedDailySlots,scoreApprovedDailySlots,approvedDailySlotSession,submitApprovedDailySlot} from '../assets/daily-approved-slot-evidence-20261206.js';
test('ordinary Daily repeated slots have distinct attempt identities but not invented independent concepts',()=>{
 const entry={subject:'physics',year:9,topicId:'approved-example',academicQA:'approved',taughtVerified:true,concepts:[{conceptId:'c1',ids:['q1']},{conceptId:'c2',ids:['q2']}]};
 const slots=buildApprovedDailySlots({entry,target:10});
 assert.equal(slots.length,10);assert.equal(new Set(slots.map(q=>q.slotId)).size,10);assert.equal(new Set(slots.map(q=>q.questionId)).size,2);
 assert.ok(slots.every((q,i)=>i===0||q.questionId!==slots[i-1].questionId));
 const day='2026-12-06',taskId='y8-standard-b';
 const event=q=>({day,dailyTaskId:taskId,attemptId:'v3-daily-slot:'+day+':'+taskId+':'+q.slotId,slotId:q.slotId,questionId:q.questionId,subject:entry.subject,year:entry.year,topicId:entry.topicId,formal:true,correct:true});
 const input={entry,slots,target:10,day,taskId};
 assert.equal(scoreApprovedDailySlots({...input,journal:[event(slots[0]),event(slots[0])]}).correct,1);
 const journal=slots.map(event);
 assert.deepEqual(scoreApprovedDailySlots({...input,journal}),{valid:true,attempts:10,correct:10,completed:true,independentConcepts:2});
 const wrong=[{...journal[0],correct:false},...journal];assert.equal(scoreApprovedDailySlots({...input,journal:wrong}).correct,9);
 const forged=structuredClone(slots);forged[1].questionId='unapproved';assert.equal(validateApprovedDailySlots({entry,slots:forged,target:10}),false);
 assert.equal(buildApprovedDailySlots({entry,target:10,reservedIds:['q1','q2']}).length,10);
 assert.equal(buildApprovedDailySlots({entry:{...entry,academicQA:'hold'},target:10}),null);
 const one=buildApprovedDailySlots({entry,target:10,reservedIds:['q1']});assert.equal(one.length,10);assert.ok(one.every(q=>q.questionId==='q2'));
 assert.equal(scoreApprovedDailySlots({...input,journal:[...journal,{...journal[0],dailyTaskId:'other-task'}]}).completed,true);
 assert.equal(scoreApprovedDailySlots({...input,taskId:'other-task',journal:[...journal,{...journal[0],dailyTaskId:'other-task'}]}).correct,0);
});


test('ordinary Daily fixed slot player restores the next exact presentation after reload',()=>{
 const entry={subject:'physics',year:9,topicId:'approved-example',academicQA:'approved',taughtVerified:true,concepts:[{conceptId:'c1',ids:['q1']},{conceptId:'c2',ids:['q2']}]};
 const slots=buildApprovedDailySlots({entry,target:10}),day='2026-12-06',taskId='y8-standard-b';
 const questions=['q1','q2'].map(id=>({id,topicId:entry.topicId,status:'enabled',formal:true,format:'typed_exact',answer:{accepted:['answer']}}));
 const event=q=>({day,dailyTaskId:taskId,attemptId:'v3-daily-slot:'+day+':'+taskId+':'+q.slotId,slotId:q.slotId,questionId:q.questionId,subject:entry.subject,year:9,topicId:entry.topicId,formal:true,correct:true});
 const args={entry,slots,target:10,day,taskId,questions};
 assert.equal(approvedDailySlotSession(args).remaining,10);
 const reopened=JSON.parse(JSON.stringify({...args,journal:slots.slice(0,3).map(event)}));
 const session=approvedDailySlotSession(reopened);
 assert.equal(session.remaining,7);
 assert.deepEqual(session.items.map(q=>q.slotId),slots.slice(3).map(q=>q.slotId));
 assert.equal(session.items[0].id,slots[3].questionId);
 assert.equal(session.score.correct,3);
 assert.equal(approvedDailySlotSession({...args,questions:questions.slice(0,1)}).eligible,false);
 assert.equal(approvedDailySlotSession({...args,questions:[...questions,questions[0]]}).eligible,false);
 assert.equal(approvedDailySlotSession({...args,questions:[{...questions[0],status:'preview'},questions[1]]}).eligible,false);
 const complete=approvedDailySlotSession({...args,journal:slots.map(event)});
 assert.equal(complete.remaining,0);assert.equal(complete.score.completed,true);
});


import {combineProtectedFirstAnswers,firstAnswerBackup,readFirstAnswerBackup} from '../assets/recovery-first-answer-backup-20261206.js';
test('ordinary Daily slot first marks are saved before credit and survive portable backup without overwriting',async()=>{
 const entry={subject:'physics',year:9,topicId:'approved-example',academicQA:'approved',taughtVerified:true,concepts:[{conceptId:'c1',ids:['q1']}]};
 const slots=buildApprovedDailySlots({entry,target:2}),day='2026-12-06',taskId='y8-standard-b';
 const questions=[{id:'q1',topicId:entry.topicId,status:'enabled',formal:true,format:'typed_exact',answer:{accepted:['answer']}}];
 const saved=new Map(),saveFirstAnswer=async e=>{if(!saved.has(e.attemptId))saved.set(e.attemptId,e);return saved.get(e.attemptId)};
 const args={entry,slots,target:2,day,taskId,questions,now:day+'T10:00:00Z',slotId:slots[0].slotId,answer:'answer',markQuestion:()=>({ok:true}),saveFirstAnswer};
 const failed=await submitApprovedDailySlot({...args,saveFirstAnswer:async()=>{throw Error('unavailable')}});
 assert.equal(failed.saved,false);assert.equal(saved.size,0);
 const first=await submitApprovedDailySlot(args);assert.equal(first.saved,true);assert.equal(first.score.correct,1);
 const replay=await submitApprovedDailySlot({...args,markQuestion:()=>({ok:false})});
 assert.equal(replay.reason,'already-marked');assert.equal(replay.score.correct,1);assert.equal(saved.size,1);
 const second=await submitApprovedDailySlot({...args,journal:first.journal,slotId:slots[1].slotId});
 assert.equal(second.score.completed,true);assert.equal(second.score.independentConcepts,1);
 const restored=readFirstAnswerBackup(JSON.parse(JSON.stringify(firstAnswerBackup(second.journal))));
 assert.deepEqual(restored.map(e=>e.slotId),slots.map(q=>q.slotId));
 assert.equal(scoreApprovedDailySlots({...args,journal:restored}).correct,2);
 assert.throws(()=>combineProtectedFirstAnswers(restored,[{...restored[0],correct:false}]),/Conflicting first answer/);
});
test('existing repeated Recovery first mark retains slot identity in portable backup',()=>{
 const answer={at:'2026-12-07T10:00:00Z',day:'2026-12-07',recoveryFor:'2026-12-06',attemptId:'v3-pinned-recovery:2026-12-06:year9-light:q1#2',questionId:'q1',slotId:'q1#2',dailyTaskId:'year9-light',subject:'chemistry',year:9,topicId:'topic',mode:'standard',formal:true,correct:true};
 const restored=readFirstAnswerBackup(firstAnswerBackup([answer]));
 assert.equal(restored[0].slotId,'q1#2');
});


test('ordinary Daily prefers unshared families but another scoped receipt cannot revoke its marks',()=>{
 const entry={subject:'physics',year:9,topicId:'approved-family-example',academicQA:'approved',taughtVerified:true,concepts:[{conceptId:'c1',sessionFamily:'shared',ids:['q1-v2'],originalById:{'q1-v2':'q1-original'}},{conceptId:'c2',sessionFamily:'shared',ids:['q2']},{conceptId:'c3',ids:['q3']}]};
 for(const reservation of [{reservedIds:['q1-original']},{reservedIds:['q1-v2']},{reservedConcepts:['c1']}]) {
  const slots=buildApprovedDailySlots({entry,target:3,...reservation});
  assert.equal(slots.length,3);
  assert.ok(slots.every(q=>q.questionId==='q3'));
 }
 const day='2026-12-06',taskId='y8-standard-b',slots=buildApprovedDailySlots({entry,target:3});
 const journal=slots.map(q=>({day,dailyTaskId:taskId,attemptId:'v3-daily-slot:'+day+':'+taskId+':'+q.slotId,slotId:q.slotId,questionId:q.questionId,conceptId:q.conceptId,subject:entry.subject,year:entry.year,topicId:entry.topicId,formal:true,correct:true}));
 const input={entry,slots,target:3,day,taskId,journal};
 assert.equal(scoreApprovedDailySlots(input).completed,true);
 const other={day,dailyTaskId:'other-task',attemptId:'other',questionId:'q1-original',subject:entry.subject,year:entry.year,topicId:entry.topicId,formal:true,correct:true};
 const score=scoreApprovedDailySlots({...input,journal:[...journal,other]});
 assert.equal(score.completed,true);
 assert.equal(score.correct,slots.length);
 assert.equal(scoreApprovedDailySlots({...input,journal:[other]}).correct,0);
 assert.equal(scoreApprovedDailySlots({...input,journal:[...journal,{...other,day:'2026-12-05'}]}).completed,true);
});


test('protected Recovery backup rejects mismatched or malformed slot identity but retains legacy records',()=>{
 const answer={at:'2026-12-07T10:00:00Z',day:'2026-12-07',recoveryFor:'2026-12-06',attemptId:'v3-pinned-recovery:2026-12-06:year9-light:q1',questionId:'q1',dailyTaskId:'year9-light',subject:'chemistry',year:9,topicId:'topic',mode:'standard',formal:true,correct:true};
 assert.equal(readFirstAnswerBackup(firstAnswerBackup([answer]))[0].questionId,'q1');
 for(const slotId of ['q2','q2#2','q1#1','q1#02','q1#0','',17]){
  const attemptId='v3-pinned-recovery:2026-12-06:year9-light:'+(slotId||'q1');
  assert.throws(()=>firstAnswerBackup([{...answer,slotId,attemptId}]),/Invalid protected answer slot|Invalid protected Recovery answer/);
 }
 for(const slotId of ['q1','q1#2','q1#10']){
  const attemptId='v3-pinned-recovery:2026-12-06:year9-light:'+slotId;
  const restored=readFirstAnswerBackup(firstAnswerBackup([{...answer,slotId,attemptId}]))[0];
  assert.equal(restored.slotId??restored.questionId,slotId);
 }
});


test('portable backup preserves repeated academic and Maths Recovery slots and accepts old base-slot snapshots',()=>{
 const day='2026-12-07',recoveryFor='2026-12-06',at=day+'T10:00:00Z';
 const common={day,recoveryFor,at,formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,correct:true};
 const academic={...common,attemptId:'v3-pinned-recovery:'+recoveryFor+':year9-light:q1',questionId:'q1',slotId:'q1',dailyTaskId:'year9-light',subject:'chemistry',year:9,topicId:'topic',mode:'standard'};
 const repeat={...academic,attemptId:academic.attemptId+'#2',slotId:'q1#2'};
 const maths={...common,attemptId:'maths-recovery-extra:'+recoveryFor+':m1',questionId:'m1',dailyTaskId:'maths-daily',subject:'maths',year:9,bankVersion:'released',selectedOptionId:'A'};
 const mathRepeat={...maths,attemptId:maths.attemptId+'#2',slotId:'m1#2'};
 const old={...academic};delete old.slotId;
 assert.equal(combineProtectedFirstAnswers([old],[academic]).length,1);
 const rows=[academic,repeat,maths,mathRepeat];
 const restored=readFirstAnswerBackup(JSON.parse(JSON.stringify(firstAnswerBackup(rows))));
 assert.equal(restored.length,4);
 assert.equal(restored.find(e=>e.attemptId===repeat.attemptId).slotId,'q1#2');
 assert.equal(restored.find(e=>e.attemptId===mathRepeat.attemptId).slotId,'m1#2');
 assert.equal(combineProtectedFirstAnswers(restored,rows).length,4);
 assert.throws(()=>combineProtectedFirstAnswers(rows,[{...mathRepeat,correct:false}]),/Conflicting first answer/);
 assert.throws(()=>firstAnswerBackup([{...repeat,slotId:'q2#2'}]),/Invalid protected answer slot/);
 assert.throws(()=>firstAnswerBackup([{...mathRepeat,slotId:undefined}]),/Invalid protected Maths answer/);
});


import {resolveOrdinaryDailySlotTask,ordinaryDailySlotEvidence,ordinaryDailySlotRoute,reconcileOrdinaryDailySlotState,loadOrdinaryDailySlotBank,mergeOrdinaryDailySlotJournal} from '../assets/daily-approved-slot-route-20261206.js';
;
test('saved Standard B slot plan uses trusted live whitelist and projects exact daily credit, not fresh assignments',()=>{
 const entry=V3_APPROVED.year9Standard.find(e=>!e.scienceStandardB&&e.concepts.length>=2);
 assert.ok(entry);
 const blocked=entry.concepts.slice(2).flatMap(g=>g.ids);
 const slots=buildApprovedDailySlots({entry,target:10,reservedIds:blocked});
 assert.equal(slots.length,10);assert.ok(slots.some(q=>q.repeated));
 const day='2026-12-06',id='y8-standard-b',href='/study/'+entry.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+encodeURIComponent(entry.topicId)+'&v3slots=1';
 const task={id,dailyV3:true,planDate:day,target:10,progress:0,assignedSubject:entry.subject,assignedYear:9,assignedTopic:entry.topicId,href,approvedSlotVersion:1,approvedSlots:slots,approvedQuestionIds:[...new Set(slots.map(q=>q.questionId))],approvedConceptByQuestion:Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId]))};
 assert.ok(resolveOrdinaryDailySlotTask(task,day));
 const journal=slots.map(q=>({day,dailyTaskId:id,attemptId:'v3-daily-slot:'+day+':'+id+':'+q.slotId,slotId:q.slotId,questionId:q.questionId,subject:entry.subject,year:9,topicId:entry.topicId,formal:true,correct:true}));
 const state={today:day,daily:[task],formalAttemptLog:journal.slice(0,4)};
 const questions=task.approvedQuestionIds.map(id=>({id,topicId:entry.topicId,status:'enabled',formal:true,format:'typed_exact',answer:{accepted:['test']}}));
 assert.equal(ordinaryDailySlotEvidence(state,task,day).correct,4);
 assert.equal(v3ScopedQuestionEvidence(state,task,day).correct,4);
 assert.equal(ordinaryDailySlotRoute({state,day,subject:entry.subject,search:'?'+href.split('?')[1],questions}).remaining,6);
 assert.equal(ordinaryDailySlotRoute({state,day,subject:entry.subject,search:'?'+href.split('?')[1]+'&recover=2026-12-05',questions}).eligible,false);
 assert.equal(v3ScopedQuestionEvidence({...state,formalAttemptLog:journal},task,day).completed,true);
 assert.equal(v3ScopedQuestionEvidence(state,{...task,approvedSlotVersion:2},day).correct,0);
 assert.equal(v3ScopedQuestionEvidence(state,{...task,approvedSlots:slots.map((q,i)=>i? q:{...q,questionId:'unapproved'})},day).correct,0);
 const normal=buildDailyV3({today:day,daily:[],dailyLog:{},formalAttemptLog:[],seenCorrect:{}});
 assert.ok(normal.every(t=>t.approvedSlotVersion==null),'feature remains unissued until player/reward integration');
 const reopened=buildDailyV3({...state,daily:normal.map(t=>t.id===id?task:t)});
 assert.equal(reopened.find(t=>t.id===id).progress,4);
 const history={date:day,tasks:reopened,done:0,total:11,complete:false};
 const savedState={...state,daily:reopened,dailyLog:{[day]:history,'2026-12-05':{tasks:[]}},xp:7902,mp:40};
 const patch=reconcileOrdinaryDailySlotState({...savedState,formalAttemptLog:journal},day);
 assert.equal(patch.daily.find(t=>t.id===id).progress,10);
 assert.equal(patch.dailyLog[day].tasks.find(t=>t.id===id).done,true);
 assert.equal(patch.dailyLog['2026-12-05'],savedState.dailyLog['2026-12-05']);
 assert.equal(patch.xp,undefined);assert.equal(patch.mp,undefined);
 assert.equal(reconcileOrdinaryDailySlotState({...savedState,today:'2026-12-07'},day),null);

});


test('ordinary Daily wrong answers get additional immutable slots only after a full round, then finish at original target',()=>{
 const entry={subject:'physics',year:9,topicId:'approved-example',academicQA:'approved',taughtVerified:true,concepts:[{conceptId:'c1',ids:['q1']},{conceptId:'c2',ids:['q2']}]};
 const slots=buildApprovedDailySlots({entry,target:4}),day='2026-12-06',taskId='y8-standard-b';
 const questions=['q1','q2'].map(id=>({id,topicId:entry.topicId,status:'enabled',formal:true,format:'typed_exact',answer:{accepted:['answer']}}));
 const event=(q,correct=true)=>({day,dailyTaskId:taskId,attemptId:'v3-daily-slot:'+day+':'+taskId+':'+q.slotId,slotId:q.slotId,questionId:q.questionId||q.id,subject:entry.subject,year:9,topicId:entry.topicId,formal:true,correct});
 const args={entry,slots,target:4,day,taskId,questions};
 const journal=slots.map((q,i)=>event(q,i!==0));
 const partial=approvedDailySlotSession({...args,journal:journal.slice(0,3)});
 assert.equal(partial.remaining,1);assert.equal(partial.items[0].slotId,slots[3].slotId);
 const retry=approvedDailySlotSession({...args,journal});
 assert.equal(retry.remaining,1);assert.equal(retry.score.correct,3);assert.equal(retry.items[0].slotId,slots[0].questionId+'#3');
 assert.equal(approvedDailySlotSession(JSON.parse(JSON.stringify({...args,journal}))).items[0].slotId,retry.items[0].slotId);
 const wrongAgain=[...journal,event(retry.items[0],false)];
 const next=approvedDailySlotSession({...args,journal:wrongAgain});
 assert.equal(next.remaining,1);assert.equal(next.items[0].slotId,slots[0].questionId+'#4');
 const complete=approvedDailySlotSession({...args,journal:[...wrongAgain,event(next.items[0]),event(next.items[0])]});
 assert.equal(complete.remaining,0);assert.deepEqual(complete.score,{valid:true,attempts:6,correct:4,completed:true,independentConcepts:2});
 assert.equal(slots.length,4);
 const noEarlyCredit=approvedDailySlotSession({...args,journal:[journal[0],event(retry.items[0])]});
 assert.equal(noEarlyCredit.score.correct,0);assert.equal(noEarlyCredit.remaining,3);
});


test('ordinary Daily does not credit preplayed future rounds after earlier slots are completed',()=>{
 const entry={subject:'physics',year:9,topicId:'approved-example',academicQA:'approved',taughtVerified:true,concepts:[{conceptId:'c1',ids:['q1']}]};
 const slots=buildApprovedDailySlots({entry,target:2}),day='2026-12-06',taskId='y8-standard-b';
 const questions=[{id:'q1',topicId:entry.topicId,status:'enabled',formal:true,format:'typed_exact',answer:{accepted:['answer']}}];
 const event=(slotId,correct=true)=>({day,dailyTaskId:taskId,attemptId:'v3-daily-slot:'+day+':'+taskId+':'+slotId,slotId,questionId:'q1',subject:entry.subject,year:9,topicId:entry.topicId,formal:true,correct});
 const args={entry,slots,target:2,day,taskId,questions};
 const first=event('q1',false),last=event('q1#2'),premature=event('q1#3');
 const valid=approvedDailySlotSession({...args,journal:[first,last,premature]});
 assert.equal(valid.score.completed,true);assert.equal(valid.score.correct,2);
 for(const journal of [[first,premature,last],[first,premature,last,premature],[premature,first,last]]){
  const session=approvedDailySlotSession({...args,journal});
  assert.equal(session.score.completed,false);
  assert.equal(session.score.correct,1);
  assert.equal(session.score.attempts,2);
  assert.equal(session.items[0].slotId,'q1#3');
 }
});


test('opt-in production Standard B pilot fills ten slots from a genuinely short approved pool, preserving default and saved plans',()=>{
 const entry=V3_APPROVED.year9Standard.find(e=>!e.scienceStandardB&&e.concepts.length>=2);
 assert.ok(entry);
 const day='2026-12-07',kept=new Set(entry.concepts.slice(0,2).flatMap(g=>g.ids));
 const entries=V3_APPROVED.year9Standard;
 const seenCorrect=Object.fromEntries(entries.flatMap(e=>e.concepts.flatMap(g=>g.ids.map(id=>[id,1]))));
 const formalAttemptLog=entries.flatMap(e=>e.concepts.flatMap(g=>g.ids.filter(id=>e.topicId!==entry.topicId||!kept.has(id)).map(id=>({day,dailyTaskId:'other-task',questionId:id,conceptId:g.conceptId,subject:e.subject,year:9,topicId:e.topicId,formal:true,correct:true}))));
 const state={today:day,daily:[],dailyLog:{},formalAttemptLog,seenCorrect};
 const defaultPlan=buildDailyV3(state);
 assert.equal(defaultPlan.find(t=>t.id==='y8-standard-b').supplyBlocked,true);
 const plan=buildDailyV3(state,[],V3_APPROVED,{ordinarySlotPilot:true});
 const task=plan.find(t=>t.id==='y8-standard-b');
 assert.equal(task.approvedSlotVersion,1);
 const selected=entries.find(e=>e.topicId===task.assignedTopic);assert.ok(selected);
 assert.equal(task.approvedSlots.length,10);
 assert.ok(task.approvedSlots.every(q=>selected.concepts.some(g=>g.ids.includes(q.questionId)&&g.conceptId===q.conceptId)));
 assert.ok(resolveOrdinaryDailySlotTask(task,day));
 assert.equal(plan.reduce((n,t)=>n+t.target,0),175);
 const restored=buildDailyV3({...state,daily:JSON.parse(JSON.stringify(plan))});
 assert.deepEqual(restored.find(t=>t.id==='y8-standard-b').approvedSlots,task.approvedSlots);
 const held=buildDailyV3(state,[],V3_APPROVED,{ordinarySlotPilot:true,recoveryReservations:{ready:false,ids:new Set(),concepts:new Set()}});
 assert.equal(held.find(t=>t.id==='y8-standard-b').supplyBlocked,true);
});


test('published Science short-pool slot player verifies actual runtime hashes and retains exact ten presentations',async()=>{
 const entry=V3_APPROVED.year9Standard.find(e=>e.scienceStandardB&&e.topicId==='phys-y9-p5');
 assert.ok(entry);
 const day='2026-12-07',id='y8-standard-b';
 const slots=buildApprovedDailySlots({entry,target:10});
 assert.equal(slots.length,10);
 assert.ok(new Set(slots.map(q=>q.family)).size<10);
 const task={id,dailyV3:true,planDate:day,target:10,progress:0,assignedSubject:entry.subject,assignedYear:9,assignedTopic:entry.topicId,scienceStandardB:true,scienceReleaseId:entry.releaseId,href:'/study/'+entry.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+encodeURIComponent(entry.topicId)+'&v3slots=1',approvedSlotVersion:1,approvedSlots:slots,approvedQuestionIds:[...new Set(slots.map(q=>q.questionId))],approvedConceptByQuestion:Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId]))};
 const questions=await loadOrdinaryDailySlotBank({task,day,subject:entry.subject,readTopic:()=>{throw Error('must not read unversioned bank')}});
 assert.equal(questions.length,task.approvedQuestionIds.length);
 const state={today:day,daily:[task],formalAttemptLog:[]};
 const session=ordinaryDailySlotRoute({state,day,subject:entry.subject,search:'?'+task.href.split('?')[1],questions});
 assert.equal(session.remaining,10);
 assert.deepEqual(session.items.map(q=>q.id),slots.map(q=>q.questionId));
 await assert.rejects(loadOrdinaryDailySlotBank({task:{...task,scienceReleaseId:'unreleased'},day,subject:entry.subject}));
 const forged={...task,approvedSlots:slots.map((q,i)=>i?q:{...q,questionId:'unapproved'})};
 await assert.rejects(loadOrdinaryDailySlotBank({task:forged,day,subject:entry.subject}));
});


test('ordinary slot journal replay detects conflicting saved first marks and preserves other learning records',()=>{
 const day='2026-12-07',taskId='y8-standard-b';
 const mark=(slot,minute,correct)=>({at:day+'T12:0'+minute+':00Z',day,attemptId:'v3-daily-slot:'+day+':'+taskId+':'+slot,questionId:'q1',slotId:slot,dailyTaskId:taskId,subject:'physics',year:9,topicId:'approved-topic',mode:'standard',format:'typed_exact',formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,correct});
 const first=mark('q1',1,false),second=mark('q1#2',2,true),third=mark('q1#3',3,true);
 const legacy={at:day+'T12:00:00Z',questionId:'other',correct:true,subject:'latin'};
 const base=[legacy,first,third];
 const restored=mergeOrdinaryDailySlotJournal(base,[first,second,third]);
 assert.deepEqual(restored.map(e=>e.questionId),['other','q1','q1','q1']);
 assert.deepEqual(restored.slice(1).map(e=>e.slotId),['q1','q1#2','q1#3']);
 assert.equal(restored[1].correct,false);
 assert.equal(restored[0],legacy);assert.equal(base.length,3);
 assert.equal(mergeOrdinaryDailySlotJournal(restored,[first,second,third]),restored);
 assert.throws(()=>mergeOrdinaryDailySlotJournal(restored,[{...first,correct:true}]),/Conflicting first answer/);
 assert.throws(()=>mergeOrdinaryDailySlotJournal(restored,[legacy]),/Unexpected Daily slot archive entry/);
 assert.throws(()=>mergeOrdinaryDailySlotJournal(restored,null),/Invalid Daily slot archive/);
});


test('ordinary repeated Daily marks cannot credit legacy or forged attempt identities',()=>{
 const entry={subject:'physics',year:9,topicId:'approved-example',academicQA:'approved',taughtVerified:true,concepts:[{conceptId:'c1',ids:['q1']}]};
 const slots=buildApprovedDailySlots({entry,target:2}),day='2026-12-07',taskId='y8-standard-b';
 const row={day,dailyTaskId:taskId,slotId:'q1',questionId:'q1',subject:entry.subject,year:9,topicId:entry.topicId,formal:true,correct:true};
 const input={entry,slots,target:2,day,taskId};
 for(const attemptId of ['legacy','v3-daily-slot:'+day+':other-task:q1','v3-daily-slot:'+day+':'+taskId+':q1#2'])assert.equal(scoreApprovedDailySlots({...input,journal:[{...row,attemptId}]}).correct,0);
 const attemptId='v3-daily-slot:'+day+':'+taskId+':q1';
 assert.equal(scoreApprovedDailySlots({...input,journal:[{...row,attemptId}]}).correct,1);
 assert.equal(scoreApprovedDailySlots({...input,journal:[{...row,attemptId,questionId:'q1@repair'}]}).correct,0);
});


// Original Daily repeat credit must survive the dated Recovery boundary.
import {preparePinnedV3Recovery,scorePinnedV3Recovery,reconcilePinnedV3RecoveryHistory,extendPinnedV3Recovery} from '../assets/daily-v3-pinned-recovery-ledger-20261206.js';
test('saved repeated ordinary Standard B uses original slot credit, not distinct concept count, in Recovery',()=>{
 const entry=V3_ACADEMIC_WHITELIST.y9.find(e=>e.topicId==='chem-y9-c4');
 const slots=buildApprovedDailySlots({entry:{...entry,concepts:entry.concepts.slice(0,2)},target:10});
 const date='2026-12-06',today='2026-12-07',taskId='y8-standard-b';
 const ids=[...new Set(slots.map(q=>q.questionId))];
 const task={id:taskId,dailyV3:true,planDate:date,target:10,progress:3,done:false,assignedSubject:entry.subject,assignedYear:9,assignedTopic:entry.topicId,approvedSlotVersion:1,approvedSlots:slots,approvedQuestionIds:ids,approvedConceptByQuestion:Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId])),href:'/study/'+entry.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+entry.topicId+'&v3slots=1'};
 const event=q=>({day:date,at:date+'T09:00:00Z',dailyTaskId:taskId,attemptId:'v3-daily-slot:'+date+':'+taskId+':'+q.slotId,slotId:q.slotId,questionId:q.questionId,subject:entry.subject,year:9,topicId:entry.topicId,formal:true,correct:true});
 const state={xp:7902,mp:40,daily:[],dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog:slots.slice(0,3).map(event)};
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const input={state,date,today,taskId,storage,now:today+'T09:00:00Z'};
 const plan=preparePinnedV3Recovery(input);
 assert.equal(plan.eligible,true,plan.reason);assert.equal(plan.record.originalCorrect,3);assert.equal(plan.record.allocation.items.length,12);
 assert.equal(plan.record.allocation.items.filter(q=>q.purpose==='missing-credit').length,7);
 assert.equal(plan.record.allocation.items.filter(q=>q.purpose==='extra-practice').length,5);
 assert.equal(scorePinnedV3Recovery(input).progress,3);
 assert.equal(preparePinnedV3Recovery(input).eligible,true);
 const allocated=plan.record.allocation.items[0];
 const correctMark={at:today+'T10:00:00Z',day:today,recoveryFor:date,dailyTaskId:taskId,attemptId:'v3-pinned-recovery:'+date+':'+taskId+':'+allocated.slotId,slotId:allocated.slotId,questionId:allocated.questionId,subject:allocated.subject,year:allocated.year,topicId:allocated.topicId,formal:true,correct:true};
 for(const forged of [{...correctMark,questionId:'unapproved'},{...correctMark,attemptId:'forged'},{...correctMark,slotId:'not-allocated'},{...correctMark,slotId:undefined}]){
  const forgedState={...state,formalAttemptLog:[...state.formalAttemptLog,forged]};
  assert.equal(scorePinnedV3Recovery({...input,state:forgedState}).progress,3);
 }
 assert.equal(scorePinnedV3Recovery({...input,state:{...state,formalAttemptLog:[...state.formalAttemptLog,correctMark,correctMark]}}).progress,4);

 const bad={...state,dailyLog:{[date]:{date,tasks:[{...task,progress:4}]}}};
 assert.equal(preparePinnedV3Recovery({...input,state:bad}).eligible,false);
 state.formalAttemptLog.push(...plan.record.allocation.items.map((q,i)=>({at:today+'T10:00:00Z',day:today,recoveryFor:date,dailyTaskId:taskId,attemptId:'v3-pinned-recovery:'+date+':'+taskId+':'+q.slotId,slotId:q.slotId,questionId:q.questionId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,correct:true})));
 assert.equal(scorePinnedV3Recovery(input).complete,true);
 // Force a wrong first missing-credit answer and exhaust all fresh concepts.
 // A new slot may be allocated but the original wrong mark stays untouched.
 const wrongState={...state,formalAttemptLog:state.formalAttemptLog.map(e=>e.attemptId==='v3-pinned-recovery:'+date+':'+taskId+':'+allocated.slotId?{...e,correct:false}:e)};
 const existing=scorePinnedV3Recovery({...input,state:wrongState});
 assert.equal(existing.exhausted,true);assert.equal(existing.progress,9);
 const extension=extendPinnedV3Recovery({...input,state:wrongState,now:today+'T11:00:00Z'});
 assert.equal(extension.eligible,true,extension.reason);assert.equal(extension.added,1);
 const retry=extension.record.allocation.items.at(-1);
 assert.equal(retry.purpose,'missing-credit');assert.ok(!plan.record.allocation.items.some(q=>q.slotId===retry.slotId));
 assert.equal(scorePinnedV3Recovery({...input,state:wrongState}).progress,9);
 // Restore the original saved allocation for the independent completion case.
 storage.setItem('lux-v3-pinned-recovery-plans-v1',JSON.stringify({[date+'|'+taskId]:plan.record}));
 const history=reconcilePinnedV3RecoveryHistory({state,today,storage});
 assert.equal(history[date].tasks[0].done,true);assert.equal(history[date].tasks[0].progress,10);
 assert.equal(state.dailyLog[date].tasks[0].progress,3);assert.equal(state.xp,7902);assert.equal(state.mp,40);
});


import {loadScienceStandardBRecovery} from '../assets/science-standard-b-runtime-20261206.js';
test('published Science repeated Daily can open a dated Recovery allocation with exact runtime payload hashes',async()=>{
 const entry=RELEASED_SCIENCE_STANDARD_B.find(e=>e.topicId==='phys-y9-p5');
 assert.ok(entry);
 const date='2026-12-06',today='2026-12-07',taskId='y8-standard-b';
 const slots=buildApprovedDailySlots({entry:{...entry,concepts:entry.concepts.slice(0,2)},target:10});
 const ids=[...new Set(slots.map(q=>q.questionId))];
 const task={id:taskId,dailyV3:true,planDate:date,target:10,progress:0,done:false,assignedSubject:entry.subject,assignedYear:9,assignedTopic:entry.topicId,scienceStandardB:true,scienceReleaseId:entry.releaseId,approvedSlotVersion:1,approvedSlots:slots,approvedQuestionIds:ids,approvedConceptByQuestion:Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId])),href:'/study/'+entry.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+encodeURIComponent(entry.topicId)+'&v3slots=1'};
 const state={daily:[],dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog:[],xp:7902,mp:40};
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const input={state,date,today,taskId,storage,now:today+'T09:00:00Z'};
 const plan=preparePinnedV3Recovery(input);assert.equal(plan.eligible,true,plan.reason);
 const items=plan.record.allocation.items;assert.equal(items.length,15);
 const result=await loadScienceStandardBRecovery({task,date,items});assert.equal(result.issue,null);assert.equal(result.items.length,new Set(items.map(q=>q.questionId)).size);
 const links=pinnedV3RecoveryLinks(input);assert.equal(links.eligible,true);
 const session=pinnedV3RecoverySession({...input,subject:entry.subject,search:'?'+links.sections[0].href.split('?')[1],questions:result.items.map(q=>({...q,preview:false,formal:true}))});
 assert.equal(session.eligible,true,session.reason);assert.equal(session.items.length,15);
 assert.ok((await loadScienceStandardBRecovery({task:{...task,scienceReleaseId:'unreleased'},date,items})).issue);
 assert.ok((await loadScienceStandardBRecovery({task,date,items:[{...items[0],questionId:'unapproved'}]})).issue);
 assert.equal(state.xp,7902);assert.equal(state.mp,40);
});


 test('short practice Recovery allocates unique retry slots after wrong first marks, keeping prior marks',()=>{
 const date='2026-12-06',today='2026-12-07',taskId='weakness-review';
 const topic=V3_ACADEMIC_WHITELIST.french.find(e=>e.topicId==='fr-y8-s01-quick-rules');
 const task={id:taskId,dailyV3:true,planDate:date,target:10,progress:0,done:false,assignedSubject:'french',assignedYear:8,assignedTopic:topic.topicId,href:'/study/french/practise?daily=1&locked=1&year=8&mode=weak&task='+taskId+'&topic='+topic.topicId};
 const state={today,daily:[],dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog:[],xp:7902,mp:40};
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const input={state,date,today,taskId,storage};
 const p=prepareV3PracticeRecovery({...input,now:today+'T09:00:00Z'});assert.equal(p.eligible,true,p.reason);
 const mark=(q,correct,at)=>({day:today,at:today+'T'+at+'Z',attemptId:'v3-pinned-recovery:'+date+':'+taskId+':'+q.slotId,questionId:q.questionId,slotId:q.slotId,recoveryFor:date,dailyTaskId:taskId,subject:'french',topicId:topic.topicId,year:8,mode:'weak',formal:true,repair:false,correct});
 const initial=p.record.allocation.items;
 state.formalAttemptLog=initial.map((q,i)=>mark(q,i!==0,'10:00:00'));
 const before=scoreV3PracticeRecovery(input);assert.equal(before.exhausted,true);assert.equal(before.progress,9);assert.equal(before.extraSubmitted,5);
 const retry=extendV3PracticeRecovery({...input,now:today+'T11:00:00Z'});assert.equal(retry.eligible,true,retry.reason);assert.equal(retry.added,1);
 const appended=retry.record.allocation.items.at(-1);
 assert.equal(new Set(retry.record.allocation.items.map(q=>q.slotId)).size,16);
 assert.deepEqual(retry.record.allocation.items.slice(0,15),initial);
 state.formalAttemptLog.push(mark(appended,false,'11:01:00'));
 const second=extendV3PracticeRecovery({...input,now:today+'T11:02:00Z'});assert.equal(second.eligible,true,second.reason);
 const last=second.record.allocation.items.at(-1);assert.equal(new Set(second.record.allocation.items.map(q=>q.slotId)).size,17);
 state.formalAttemptLog.push(mark(last,true,'11:03:00'));
 const done=scoreV3PracticeRecovery(input);assert.equal(done.complete,true);assert.equal(done.progress,10);assert.equal(done.extraSubmitted,5);
 assert.equal(state.xp,7902);assert.equal(state.mp,40);
 });


import {reclaimVerifiedDuplicateBackups,KEYS} from '../assets/backup-vault-20261011.js';
import {retryV3VocabPlanWrite} from '../assets/daily-v3-vocab-recovery-ledger-20261206.js';
test('quota retry reclaims only exact verified duplicate and reruns allocation under lock',async()=>{
 const snap={savedAt:'2026-12-12T10:00:00Z',data:JSON.stringify({app:'lux-scholar-garden',state:{xp:7902,daily:[]}})};
 const distinct={...snap,savedAt:'2026-12-12T11:00:00Z'};
 const data=new Map([[KEYS[0],JSON.stringify(snap)],[KEYS[1],JSON.stringify(distinct)],['lux-scholar-garden-v1','primary']]);
 const storage={getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k)};
 let locked=false,attempts=0;
 const lock=async action=>{assert.equal(locked,false);locked=true;try{return await action()}finally{locked=false}};
 const result=await retryV3VocabPlanWrite(()=>{assert.equal(locked,true);return ++attempts===1?{eligible:false,quotaExceeded:true}:{eligible:true}},lock,async()=>{
  assert.equal(locked,false);
  return reclaimVerifiedDuplicateBackups({storage,readSnapshot:async()=>snap});
 });
 assert.equal(result.eligible,true);assert.equal(attempts,2);
 assert.equal(data.has(KEYS[0]),false);assert.equal(data.get(KEYS[1]),JSON.stringify(distinct));assert.equal(data.get('lux-scholar-garden-v1'),'primary');
});
test('unverified or stalled backup read preserves every local copy and avoids retry',async()=>{
 const raw=JSON.stringify({data:JSON.stringify({app:'lux-scholar-garden',state:{xp:12,daily:[]}})});
 const data=new Map([[KEYS[0],raw]]);let release,attempts=0;
 const storage={getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k)};
 const failure={eligible:false,quotaExceeded:true};
 const result=await retryV3VocabPlanWrite(()=>{attempts++;return failure},async fn=>fn(),()=>reclaimVerifiedDuplicateBackups({storage,readSnapshot:()=>new Promise(resolve=>{release=resolve}),timeoutMs:10}));
 assert.equal(result,failure);assert.equal(attempts,1);
 release(JSON.parse(raw));await new Promise(resolve=>setTimeout(resolve,5));assert.equal(data.get(KEYS[0]),raw);
});
test('non-quota failure does not remove backups or rerun allocation',async()=>{
 const failure={eligible:false,reason:'vocab-plan-write-failed'};
 assert.equal(await retryV3VocabPlanWrite(()=>failure,async fn=>fn(),()=>assert.fail('must not reclaim')),failure);
});

import {prepareMathsRecovery,MATHS_RECOVERY_KEY} from '../assets/math-study/higher-recovery-20261206.js';
import {assignment,releaseForDay} from '../assets/math-study/higher-daily-20261125.js?v=word-papers-20261206';
test('historical Maths Recovery quota failure retries a fresh verified plan without changing historical credit',async()=>{
 const date='2026-12-11',today='2026-12-13',pins=assignment(date);
 const task={id:'maths-daily',dailyV3:true,planDate:date,assignedSubject:'maths',assignedYear:9,target:10,progress:0,done:false,href:'/study/maths/higher-practice/?daily=1',approvedQuestionIds:pins.map(q=>q[0]),approvedCorrectOptionByQuestion:Object.fromEntries(pins)};
 const state={today,dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog:[],xp:7902,mp:40};
 const before=JSON.stringify(state),data=new Map();let attempts=0,locked=false,reclaimed=false;
 const storage={getItem:k=>data.get(k)??null,setItem(k,v){assert.equal(k,MATHS_RECOVERY_KEY);assert.equal(locked,true);attempts++;if(!reclaimed){const e=new Error('quota');e.name='QuotaExceededError';throw e;}data.set(k,v);}};
 const input={state,date,today,storage,now:today+'T12:00:00Z'};
 const lock=async fn=>{assert.equal(locked,false);locked=true;try{return await fn()}finally{locked=false}};
 const result=await retryV3VocabPlanWrite(()=>prepareMathsRecovery(input),lock,async()=>{assert.equal(locked,false);reclaimed=true;return 1});
 assert.equal(result.eligible,true,JSON.stringify(result));assert.equal(attempts,2);assert.equal(JSON.stringify(state),before);assert.ok(data.has(MATHS_RECOVERY_KEY));
});

import {mergeMarkedEvidence} from '../assets/durable-study-evidence-20261018.js';
test('historical French Quick rules requires exact archived answer evidence and retains saved credit',()=>{
 const date='2026-12-11',today='2026-12-13',taskId='y8-standard-a';
 const topic=V3_ACADEMIC_WHITELIST.french.find(e=>e.topicId==='fr-y8-s01-quick-rules');
 assert.ok(topic);
 const task={id:taskId,dailyV3:true,planDate:date,target:10,progress:1,done:false,
  assignedSubject:'french',assignedYear:8,assignedTopic:topic.topicId,
  href:'/study/french/practise?daily=1&locked=1&year=8&mode=standard&task='+taskId+'&topic='+topic.topicId};
 const state={today,dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog:[],daily:[],xp:7902,mp:40};
 const before=JSON.stringify(state),input={state,date,today,taskId};
 assert.equal(planV3PracticeRecovery(input).reason,'historical-evidence-mismatch');
 const archived={questionId:topic.concepts[0].ids[0],subject:'french',year:8,topicId:topic.topicId,day:date,at:date+'T12:00:00Z',dailyTaskId:taskId,mode:'standard',formal:true,repair:false,correct:true,attemptId:'saved-original'};
 const wrong=mergeMarkedEvidence(state.formalAttemptLog,[{...archived,dailyTaskId:'another-task'}]);
 assert.equal(planV3PracticeRecovery({...input,state:{...state,formalAttemptLog:wrong}}).reason,'historical-evidence-mismatch');
 const journal=mergeMarkedEvidence(state.formalAttemptLog,[archived,archived]);
 assert.equal(journal.length,1);
 const plan=planV3PracticeRecovery({...input,state:{...state,formalAttemptLog:journal}});
 assert.equal(plan.eligible,true,JSON.stringify(plan));
 assert.equal(plan.originalCorrect,1);assert.equal(plan.remainingCredit,9);
 assert.equal(plan.items.length,14);assert.equal(JSON.stringify(state),before);
});

import fs from 'node:fs';
import {HISTORICAL_FRENCH_RECOVERY_APPROVED} from '../assets/historical-french-recovery-approved-20261213.js';
test('screenshot French Mastery A/B exact topics use only 40 individually reviewed questions and retain dated targets',()=>{
 const date='2026-12-11',today='2026-12-13',storageData=new Map();
 const storage={getItem:k=>storageData.get(k)??null,setItem:(k,v)=>storageData.set(k,v)};
 const tasks=HISTORICAL_FRENCH_RECOVERY_APPROVED.map((entry,i)=>({id:'y8-mastery-'+['a','b'][i],dailyV3:true,planDate:date,target:20,progress:0,done:false,
 assignedSubject:'french',assignedYear:8,assignedTopic:entry.topicId,href:'/study/french/practise?daily=1&locked=1&year=8&mode=mastery&task=y8-mastery-'+['a','b'][i]+'&topic='+entry.topicId}));
 const state={today,daily:[],dailyLog:{[date]:{date,tasks}},formalAttemptLog:[],xp:7902,mp:40};
 const before=JSON.stringify(state);
 for(const [i,entry] of HISTORICAL_FRENCH_RECOVERY_APPROVED.entries()){
  const taskId=tasks[i].id;
  const bank=JSON.parse(fs.readFileSync(new URL('../content/topics/'+entry.topicId+'.json',import.meta.url),'utf8'));
  assert.equal(entry.concepts.length,20);
  assert.equal(new Set(entry.concepts.map(g=>g.conceptId)).size,20);
  assert.ok(!V3_ACADEMIC_WHITELIST.french.some(e=>e.topicId===entry.topicId),'Recovery-only approval must not broaden new Daily selection');
  for(const group of entry.concepts){
   const q=bank.questions.find(q=>q.id===group.ids[0]);
   assert.ok(q&&q.status==='enabled'&&q.formal!==false&&q.format==='mc_single');
   assert.equal(q.conceptId,group.conceptId);
   assert.deepEqual(q.answer.accepted,[group.expectedAnswer]);
   assert.equal(q.options.filter(o=>o===group.expectedAnswer).length,1);
  }
  const input={state,date,today,taskId,storage,now:today+'T12:00:00Z'};
  const prepared=prepareV3PracticeRecovery(input);
  assert.equal(prepared.eligible,true,JSON.stringify(prepared));
  const items=prepared.record.allocation.items;
  assert.equal(items.length,25);assert.equal(items.filter(q=>q.purpose==='missing-credit').length,20);
  assert.equal(items.filter(q=>q.purpose==='extra-practice').length,5);
  assert.equal(new Set(items.map(q=>q.slotId)).size,25);
  assert.ok(items.every(q=>entry.concepts.some(g=>g.ids.includes(q.questionId))));
  const links=pinnedV3RecoveryLinks(input);
  assert.equal(links.eligible,true,JSON.stringify(links));
  const session=pinnedV3RecoverySession({...input,subject:'french',search:new URL(links.sections[0].href,'https://example.invalid').search,questions:bank.questions});
  assert.equal(session.eligible,true,JSON.stringify(session));
  assert.equal(session.remainingIds.length,25);
 }
 assert.equal(JSON.stringify(state),before);
});
test('spring Boyle topic remains held without proof of earlier teaching',()=>{
 const date='2026-12-11',today='2026-12-13',taskId='year9-light';
 const task={id:taskId,dailyV3:true,planDate:date,target:15,progress:0,done:false,assignedSubject:'physics',assignedYear:9,assignedTopic:'phys-y9-p11',href:'/study/physics/practise?daily=1&locked=1&year=9&mode=standard&task='+taskId+'&topic=phys-y9-p11'};
 assert.equal(planV3PracticeRecovery({state:{dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog:[]},date,today,taskId}).reason,'unapproved-topic');
});

import {HISTORICAL_QUICK_RULES_EXTRA} from '../assets/historical-french-recovery-approved-20261213.js';
test('historical Quick rules remains playable when every original approved question is reserved by today',()=>{
 const date='2026-12-11',today='2026-12-13',taskId='y8-standard-a';
 const topic=V3_ACADEMIC_WHITELIST.french.find(e=>e.topicId==='fr-y8-s01-quick-rules');
 const original=topic.concepts[0],task={id:taskId,dailyV3:true,planDate:date,target:10,progress:1,done:false,
 assignedSubject:'french',assignedYear:8,assignedTopic:topic.topicId,href:'/study/french/practise?daily=1&locked=1&year=8&mode=standard&task='+taskId+'&topic='+topic.topicId};
 const archived={questionId:original.ids[0],subject:'french',year:8,topicId:topic.topicId,day:date,at:date+'T12:00:00Z',dailyTaskId:taskId,mode:'standard',formal:true,repair:false,correct:true,attemptId:'old-quick'};
 const pins=Object.fromEntries(topic.concepts.map(g=>[g.ids[0],g.conceptId]));
 const state={today,daily:[{...task,planDate:today,progress:0,approvedQuestionIds:Object.keys(pins),approvedConceptByQuestion:pins}],dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog:[archived],xp:7902,mp:40};
 const before=JSON.stringify(state),data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const input={state,date,today,taskId,storage,now:today+'T12:00:00Z'};
 const result=prepareV3PracticeRecovery(input);assert.equal(result.eligible,true,JSON.stringify(result));
 const items=result.record.allocation.items;
 assert.equal(items.length,14);assert.equal(items.filter(q=>q.purpose==='missing-credit').length,9);
 assert.equal(items.filter(q=>q.purpose==='extra-practice').length,5);
 assert.equal(new Set(items.map(q=>q.slotId)).size,14);
 assert.ok(items.every(q=>!Object.keys(pins).includes(q.questionId)&&HISTORICAL_QUICK_RULES_EXTRA.some(g=>g.ids.includes(q.questionId))));
 // Exactly the seven individually reviewed Recovery-only questions, not any
 // of today's reserved questions or arbitrary unreviewed bank entries.
 assert.equal(HISTORICAL_QUICK_RULES_EXTRA.length,7);
 assert.deepEqual([...new Set(items.map(q=>q.questionId))].sort(),
   HISTORICAL_QUICK_RULES_EXTRA.flatMap(g=>g.ids).sort());
 assert.equal(JSON.stringify(state),before);
});

test('partially corrected pinned Daily keeps its nine earned credits entering 72h Recovery',()=>{
 const topic=RELEASED_SCIENCE_STANDARD_B.find(e=>e.topicId==='phys-y9-p5');
 const date='2026-12-06',taskId='y8-standard-b',ids=topic.concepts.slice(0,10).map(g=>g.ids[0]);
 const task={id:taskId,dailyV3:true,planDate:date,target:10,progress:9,done:false,
  assignedSubject:topic.subject,assignedYear:9,assignedTopic:topic.topicId,
  approvedQuestionIds:ids,approvedConceptByQuestion:Object.fromEntries(topic.concepts.slice(0,10).map(g=>[g.ids[0],g.conceptId])),
  href:'/study/'+topic.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task='+taskId+'&topic='+topic.topicId};
 const initial=ids.map((questionId,i)=>({at:date+'T12:00:00Z',day:date,dailyTaskId:taskId,questionId,subject:topic.subject,year:9,topicId:topic.topicId,formal:true,correct:i>1,attemptId:'first-'+i}));
 const correction={...initial[0],at:date+'T12:05:00Z',correct:true,attemptId:'v3-daily-correction:'+date+':'+taskId+':retry'};
 const state={dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog:[...initial,correction],daily:[]};
 const plan=planPinnedV3Recovery({state,date,today:'2026-12-07',taskId});
 assert.equal(plan.eligible,true,plan.reason);
 assert.equal(plan.originalCorrect,9);
 assert.equal(plan.remainingCredit,1);
 assert.equal(plan.items.length,6);
 assert.equal(initial[0].correct,false);
});
