import test from 'node:test';
import assert from 'node:assert/strict';
import {V3_TASK_SPEC} from '../assets/daily-tasks-v3-20261122.js';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
import {RELEASED_SCIENCE_STANDARD_B} from '../assets/science-standard-b-release-20261206.js';
import {planV3PracticeRecovery} from '../assets/daily-v3-practice-recovery-plan-20261206.js';
import {planPinnedV3Recovery} from '../assets/daily-v3-pinned-recovery-plan-20261206.js';
import {prepareV3PracticeRecovery,scoreV3PracticeRecovery} from '../assets/daily-v3-practice-recovery-ledger-20261206.js';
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

test('published pools that cannot supply five extra approved questions are named, not filled',()=>{
  const year8=approved.filter(e=>Number(e.year)===8);
  assert.equal(Math.max(...year8.map(concepts)),20);
  assert.ok(year8.every(e=>concepts(e)<20+EXTRA));
  const short=approved.filter(e=>concepts(e)<10+EXTRA&&['biology','chemistry','physics'].includes(e.subject));
  const names=short.map(e=>e.topicId+'='+concepts(e)).sort();
  assert.deepEqual(names,[
    'bio-y9-b1=13','bio-y9-b2=10','bio-y9-b3=13','bio-y9-school-20260927-01=11',
    'bio-y9-school-20260927-02=10','bio-y9-school-20260927-03=10','bio-y9-school-20260927-04=11',
    'chem-y9-c4=12','phys-y9-p5=10'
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


import {combineProtectedFirstAnswers,firstAnswerBackup,readFirstAnswerBackup} from '../assets/recovery-first-answer-backup-20261206.js';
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
