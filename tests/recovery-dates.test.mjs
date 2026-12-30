import {mergeDailyHistory} from '../assets/daily-record-integrity-20261018.js';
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
 for(const other of [{assignment:null},{subject:'chemistry'},{year:9},{today:'2026-12-08'},{today:missed},{assignment:{...bioTask,dailyV3:true}},{assignment:{...bioTask,id:'y8-standard-b'}}]){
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


import {evaluateV3PinnedRecovery} from '../assets/daily-v3-recovery-evidence-candidate.js';
const v3Date='2026-12-06',v3Today='2026-12-07';
function v3Fixture(language=false){
 const make=(subject,year,n)=>({subject,year,topicId:subject+'-topic',target:n,
 approvedQuestionIds:Array.from({length:n},(_,i)=>subject+'-q'+i),
 approvedConceptByQuestion:Object.fromEntries(Array.from({length:n},(_,i)=>[subject+'-q'+i,subject+'-c'+i]))});
 const approved=p=>({subject:p.subject,year:p.year,topicId:p.topicId,academicQA:'approved',taughtVerified:true,
 concepts:p.approvedQuestionIds.map(id=>({ids:[id],conceptId:p.approvedConceptByQuestion[id]}))});
 const b=make('biology',9,10),l=make('latin',8,5),f=make('french',8,5);
 const task={id:language?'languages-standard':'y8-standard-b',dailyV3:true,planDate:v3Date,target:10,progress:0,done:false,
 ...(language?{languageSplit:{latin:l,french:f}}:{...b,assignedSubject:b.subject,assignedYear:b.year,assignedTopic:b.topicId})};
 const manifest={year9Standard:[approved(b)],languageGrammar:{latin:[approved(l)],french:[approved(f)]}};
 const state={daily:[{id:'today',progress:3}],dailyLog:{[v3Date]:{date:v3Date,tasks:[task]}},formalAttemptLog:[]};
 const e=(i,overrides={})=>{const part=language?(i<5?l:f):b;const day=v3Today;return {day,at:day+'T12:00:00Z',recoveryFor:v3Date,dailyTaskId:task.id,
 questionId:part.approvedQuestionIds[language?i%5:i],subject:part.subject,year:part.year,topicId:part.topicId,formal:true,correct:true,...overrides}};
 const run=(overrides={})=>evaluateV3PinnedRecovery({state,date:v3Date,today:v3Today,taskId:task.id,manifest,...overrides});
 return {state,task,manifest,e,run};
}
test('V3 candidate verifies 10 pinned correct answers without mutating today or history',()=>{
 const f=v3Fixture();f.task.progress=3;
 f.state.formalAttemptLog=Array.from({length:3},(_,i)=>f.e(i,{day:v3Date,at:v3Date+'T12:00:00Z',recoveryFor:null}));
 f.state.formalAttemptLog.push(...Array.from({length:7},(_,i)=>f.e(i+3)));
 const before=JSON.stringify(f.state);
 assert.deepEqual(f.run(),{eligible:true,reason:'pinned-evidence-only',originalCorrect:3,recoveryCorrect:7,complete:true,remaining:0});
 assert.equal(JSON.stringify(f.state),before);
});
test('V3 candidate blocks wrong topic, wrong date, replay, repair, assisted and previously wrong concepts',()=>{
 const f=v3Fixture();
 f.state.formalAttemptLog=[f.e(0,{day:v3Date,at:v3Date+'T12:00:00Z',recoveryFor:null,correct:false}),
 f.e(0),f.e(1,{topicId:'other'}),f.e(2,{recoveryFor:'2026-12-05'}),f.e(3,{repair:true}),
 f.e(4,{hintUsed:true}),f.e(4),f.e(5),f.e(5,{questionId:'biology-q5@replay'}),f.e(6,{at:'2026-12-08T12:00:00Z'}),
 f.e(7,{dailyTaskId:'today-other',recoveryFor:null}),f.e(7)];
 assert.equal(f.run().recoveryCorrect,2);assert.equal(f.run().complete,false);
});
test('V3 candidate enforces language split, dates, QA and historical evidence',()=>{
 const f=v3Fixture(true);f.state.formalAttemptLog=Array.from({length:5},(_,i)=>f.e(i));
 assert.equal(f.run().recoveryCorrect,5);assert.equal(f.run().complete,false);
 f.state.formalAttemptLog.push(...Array.from({length:5},(_,i)=>f.e(i+5)));
 assert.equal(f.run().complete,true);
 assert.equal(f.run({today:'2026-12-10'}).eligible,false);
 f.task.progress=1;assert.equal(f.run().reason,'historical-evidence-mismatch');f.task.progress=0;
 f.manifest.languageGrammar.latin[0].taughtVerified=false;assert.equal(f.run().reason,'unapproved-topic');
});
test('V3 candidate refuses missing dates, blocked tasks, and unsupported legacy or Maths assignments',()=>{
 const f=v3Fixture();f.task.supplyBlocked=true;assert.equal(f.run().eligible,false);f.task.supplyBlocked=false;
 f.task.id='maths-daily';assert.equal(f.run().reason,'unsupported-task');
 f.task.dailyV3=false;assert.equal(f.run().eligible,false);
 delete f.state.dailyLog[v3Date];assert.equal(f.run().reason,'missing-original-plan');
});


import {evaluateV3VocabularyRecovery} from '../assets/daily-v3-recovery-evidence-candidate.js';
function v3VocabFixture(subject='french'){
 const taskId=subject+'-vocab',task={id:taskId,dailyV3:true,planDate:v3Date,vocabSplit:true,target:30,progress:0,done:false};
 const pool=[8,9].flatMap(year=>Array.from({length:25},(_,i)=>({questionId:subject+'-'+year+'-'+i,concept:subject+'-y'+year+'-vocab-'+year+'word'+i,topicId:subject+'-y'+year+'-words',year})));
 const reverse={...pool[0],questionId:pool[0].questionId+'-reverse'};pool.push(reverse);
 const state={daily:[{id:taskId,progress:7}],dailyLog:{[v3Date]:{date:v3Date,tasks:[task]}},formalAttemptLog:[]};
 const e=(year,i,overrides={})=>{const p=pool.find(p=>p.questionId===subject+'-'+year+'-'+i);return {day:v3Today,at:v3Today+'T12:00:00Z',recoveryFor:v3Date,dailyTaskId:taskId,questionId:p.questionId,vocabConcept:p.concept,topicId:p.topicId,subject,year:8,formal:true,correct:true,...overrides}};
 const run=(overrides={})=>evaluateV3VocabularyRecovery({state,date:v3Date,today:v3Today,subject,pool,...overrides});
 return {state,task,pool,e,run};
}
test('French and Latin Recovery fill only the remaining 20+10 quotas',()=>{
 for(const subject of ['french','latin']){
  const f=v3VocabFixture(subject);f.task.progress=18;
  f.state.formalAttemptLog=[...Array.from({length:15},(_,i)=>f.e(8,i,{day:v3Date,at:v3Date+'T12:00:00Z',dailyVocab:subject,recoveryFor:null})),
   ...Array.from({length:3},(_,i)=>f.e(9,i,{day:v3Date,at:v3Date+'T12:00:00Z',dailyVocab:subject,recoveryFor:null})),
   ...Array.from({length:5},(_,i)=>f.e(8,i+15)),...Array.from({length:7},(_,i)=>f.e(9,i+3))];
  const before=JSON.stringify(f.state);assert.equal(f.run().complete,true);assert.equal(f.run().recoveryCorrect,12);assert.equal(f.run().older,20);assert.equal(f.run().newer,10);assert.equal(JSON.stringify(f.state),before);
 }
});
test('V3 vocabulary cannot substitute extra Year 8 words for missing Year 9 words',()=>{
 const f=v3VocabFixture();
 f.state.formalAttemptLog=[...Array.from({length:25},(_,i)=>f.e(8,i)),...Array.from({length:5},(_,i)=>f.e(9,i))];
 assert.equal(f.run().progress,25);assert.equal(f.run().remainingNewer,5);assert.equal(f.run().complete,false);
});
test('V3 vocabulary rejects forged concepts, wrong topic/date, replay, hints and same-day other credit',()=>{
 const f=v3VocabFixture();
 f.state.formalAttemptLog=[f.e(8,0),f.e(8,0,{questionId:f.pool.at(-1).questionId}),f.e(8,0,{questionId:f.pool[0].questionId+'@replay'}),f.e(8,1,{correct:false}),f.e(8,2,{hintUsed:true}),f.e(8,3,{topicId:'unapproved'}),f.e(8,4,{vocabConcept:'french-y9-vocab-fake'}),f.e(8,5,{recoveryFor:'2026-12-05'}),f.e(8,6,{repair:true}),f.e(8,7,{recoveryFor:null,dailyVocab:'french'}),f.e(8,7),f.e(8,8,{at:'2026-12-08T12:00:00Z'}),f.e(8,9,{questionId:'not-in-pool'})];
 assert.equal(f.run().progress,2);assert.equal(f.run().complete,false);
});
test('V3 vocabulary requires original split evidence and verified pool',()=>{
 const f=v3VocabFixture('latin');f.task.progress=1;
 assert.equal(f.run().reason,'historical-evidence-mismatch');
 f.state.dailyVocabByDay={[v3Date]:{latin:{splitConcepts:{[f.pool[0].concept]:true}}}};
 assert.equal(f.run().originalCorrect,1);
 assert.equal(f.run({pool:[]}).reason,'missing-verified-pool');
 assert.equal(f.run({today:'2026-12-10'}).eligible,false);
 f.task.supplyBlocked=true;assert.equal(f.run().eligible,false);
});


import {selectDailyVocabulary} from '../assets/daily-vocab-20261003.js';
import {year9DailyVocabulary} from '../assets/daily-vocab-y9-20261021.js';
import {approvedDailyWords} from '../assets/daily-v3-approved-words.js';
test('Recovery evidence pool uses the actual Daily selector and taught Year 9 whitelist',()=>{
 const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").toLowerCase().replace(/\([^)]*\)/g,'').replace(/[^a-z0-9' ]/g,'').replace(/\s+/g,' ').trim();
 for(const subject of ['french','latin']){
  const args={subject,year9Items:year9DailyVocabulary(subject),day:v3Date,evidencePoolOnly:true};
  const pool=selectDailyVocabulary(args),newer=pool.filter(p=>p.year===9);
  const approved=new Set(approvedDailyWords[subject].filter(x=>x.academicQA==='approved'&&x.taughtVerified===true).map(x=>x.topicId+'|'+subject+'-y9-vocab-'+norm(x.term)));
  assert.ok(new Set(newer.map(x=>x.concept)).size>=10);
  assert.ok(newer.every(x=>approved.has(x.topicId+'|'+x.concept)));
  assert.equal(new Set(pool.map(x=>x.questionId)).size,pool.length);
  assert.equal(selectDailyVocabulary({...args,approvedYear9Vocabulary:{}}).filter(p=>p.year===9).length,0);
  assert.ok(selectDailyVocabulary({...args,evidencePoolOnly:false,size:30}).every(q=>pool.some(p=>p.questionId===q.id&&p.concept===q._vocabConcept)));
 }
});


import {evaluateV3PracticeRecovery} from '../assets/daily-v3-recovery-evidence-candidate.js';
function practiceRecoveryFixture(taskId='y8-standard-a',subject='biology',mode=null){
 const year=taskId==='year9-light'?9:8,target=taskId.startsWith('y8-mastery')?20:year===9?15:10;
 mode=mode||(target===20?'mastery':'standard');
 const topicId=subject+'-y'+year+'-sample';
 const task={id:taskId,dailyV3:true,planDate:v3Date,target,progress:0,done:false,assignedSubject:subject,assignedTopic:topicId,assignedYear:year,
 href:'/study/'+subject+'/practise?daily=1&locked=1&task='+taskId+'&topic='+topicId+'&year='+year+'&mode='+mode};
 const approvedTopics=[{topicId,subject,year,academicQA:'approved',taughtVerified:true,concepts:Array.from({length:30},(_,i)=>({conceptId:'c'+i,ids:['q'+i,'alternate'+i]}))}];
 const state={daily:[{id:taskId,progress:4}],topicStats:{[topicId]:{masteryV2:{stage:'learning'}}},xp:100,mp:20,dailyLog:{[v3Date]:{date:v3Date,tasks:[task]}},formalAttemptLog:[]};
 const e=(i,overrides={})=>({day:v3Today,at:v3Today+'T12:00:00Z',recoveryFor:v3Date,dailyTaskId:taskId,questionId:'q'+i,subject,topicId,year,mode,formal:true,correct:true,...overrides});
 const run=(overrides={})=>evaluateV3PracticeRecovery({state,date:v3Date,today:v3Today,taskId,approvedTopics,...overrides});
 return {state,task,approvedTopics,e,run,target};
}
test('V3 Standard A and Year9 Light preserve historical progress and distinct subject/topic scope',()=>{
 for(const id of ['y8-standard-a','year9-light']){
  const f=practiceRecoveryFixture(id);f.task.progress=4;
  f.state.formalAttemptLog=Array.from({length:4},(_,i)=>f.e(i,{day:v3Date,at:v3Date+'T12:00:00Z',recoveryFor:null}));
  f.state.formalAttemptLog.push(...Array.from({length:f.target-4},(_,i)=>f.e(i+4)));
  const before=JSON.stringify(f.state),out=f.run();assert.equal(out.complete,true);assert.equal(out.originalCorrect,4);assert.equal(out.recoveryCorrect,f.target-4);assert.equal(JSON.stringify(f.state),before);
 }
});
test('V3 Mastery recovery never awards Mastery, XP or MP even at 20 correct',()=>{
 for(const id of ['y8-mastery-a','y8-mastery-b']){
  const f=practiceRecoveryFixture(id);
  f.state.formalAttemptLog=Array.from({length:20},(_,i)=>f.e(i));
  const before=JSON.stringify(f.state);assert.equal(f.run().complete,true);assert.equal(f.run().masteryAwarded,false);assert.equal(JSON.stringify(f.state),before);
  f.state.formalAttemptLog.pop();assert.equal(f.run().complete,false);
 }
});
test('V3 practice rejects alternate concept duplicates, unrelated answers and other-task reservations',()=>{
 const f=practiceRecoveryFixture();
 f.state.formalAttemptLog=[f.e(0),f.e(0,{questionId:'alternate0'}),f.e(0,{questionId:'q0@retry'}),f.e(1,{correct:false}),f.e(2,{assisted:true}),f.e(3,{topicId:'other'}),f.e(4,{year:9}),f.e(5,{mode:'quick'}),f.e(6,{recoveryFor:null,dailyTaskId:'today-other'}),f.e(6),f.e(7,{at:'2026-12-09T12:00:00Z'}),f.e(8,{questionId:'unknown'}),f.e(9,{repair:true})];
 assert.equal(f.run().progress,2);assert.equal(f.run().complete,false);
});
test('V3 practice blocks missing QA, shortage, missing original evidence and invalid route',()=>{
 const f=practiceRecoveryFixture();
 assert.equal(f.run({approvedTopics:[]}).reason,'unapproved-topic');
 f.approvedTopics[0].concepts=[];
 assert.equal(f.run().reason,'insufficient-approved-concepts');
 const g=practiceRecoveryFixture();g.task.progress=2;assert.equal(g.run().reason,'historical-evidence-mismatch');g.task.progress=0;
 g.task.href=g.task.href.replace('locked=1','locked=0');assert.equal(g.run().reason,'invalid-original-route');
 assert.equal(g.run({today:'2026-12-10'}).eligible,false);
});
test('Year 8 review candidates exclude historical retention stages and do not borrow Year9 scorer',()=>{
 for(const id of ['weakness-review','due-review']){
  const f=practiceRecoveryFixture(id,'biology',id==='due-review'?'due':'weak');
  f.state.formalAttemptLog=Array.from({length:10},(_,i)=>f.e(i));
  assert.equal(f.run().complete,true);
  f.task.masteryCheck=true;assert.equal(f.run().reason,'retention-requires-separate-policy');
 }
});


import {evaluateV3MathsRecovery,incorrectMathsFirstAnswers} from '../assets/daily-v3-recovery-evidence-candidate.js';
import {assignment as releasedMathsAssignment,releaseForDay} from '../assets/math-study/higher-daily-20261125.js';
function mathsRecoveryFixture(){
 const releasedAssignment=releasedMathsAssignment(v3Date),releaseId=releaseForDay(v3Date);
 const task={id:'maths-daily',dailyV3:true,planDate:v3Date,target:10,progress:0,done:false,assignedSubject:'maths',assignedYear:9,
 href:'/study/maths/higher-practice/?daily=1',approvedQuestionIds:releasedAssignment.map(p=>p[0]),approvedCorrectOptionByQuestion:Object.fromEntries(releasedAssignment)};
 const state={daily:[{id:'maths-daily',progress:4}],dailyLog:{[v3Date]:{date:v3Date,tasks:[task]}},formalAttemptLog:[],xp:100,mp:20};
 const event=(i,{original=false,wrong=false,...changes}={})=>{
  const [questionId,key]=releasedAssignment[i],day=original?v3Date:v3Today;
  return {questionId,selectedOptionId:wrong?(key==='A'?'B':'A'):key,correct:!wrong,at:day+'T12:00:00Z',day,subject:'maths',year:9,dailyTaskId:'maths-daily',
   attemptId:[original?'maths-daily':'maths-recovery',v3Date,questionId].join(':'),bankVersion:releaseId,formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,recoveryFor:original?null:v3Date,...changes};
 };
 const run=(changes={})=>evaluateV3MathsRecovery({state,date:v3Date,today:v3Today,releasedAssignment,releaseId,...changes});
 return {state,task,event,run,releasedAssignment,releaseId};
}
test('Maths Recovery resumes original immutable release with all ten submitted and at least nine correct',()=>{
 const f=mathsRecoveryFixture();f.task.progress=4;
 f.state.formalAttemptLog=[...Array.from({length:5},(_,i)=>f.event(i,{original:true,wrong:i===0})),...Array.from({length:5},(_,i)=>f.event(i+5))];
 const before=JSON.stringify(f.state),out=f.run();
 assert.equal(out.originalSubmitted,5);assert.equal(out.originalCorrect,4);assert.equal(out.submitted,10);assert.equal(out.correct,9);assert.equal(out.complete,true);assert.equal(JSON.stringify(f.state),before);
});
test('Maths Recovery cannot turn an already submitted 8/10 into 9/10',()=>{
 const f=mathsRecoveryFixture();f.task.progress=8;
 f.state.formalAttemptLog=[...Array.from({length:10},(_,i)=>f.event(i,{original:true,wrong:i<2})),f.event(0),f.event(1)];
 const out=f.run();assert.equal(out.submitted,10);assert.equal(out.correct,8);assert.equal(out.complete,false);assert.equal(out.remaining,0);
});
test('Maths mistake review uses verified wrong first choices during and after the credit window',()=>{
 const f=mathsRecoveryFixture(),input={state:f.state,date:v3Date,today:v3Today,
  releasedAssignment:f.releasedAssignment,releaseId:f.releaseId};
 const originalWrong=f.event(0,{original:true,wrong:true});
 const recoveredWrong=f.event(1,{wrong:true});
 f.state.formalAttemptLog=[originalWrong,f.event(2),f.event(0)];
 assert.equal(incorrectMathsFirstAnswers(input),null);
 f.state.formalAttemptLog.push(recoveredWrong,f.event(3,{wrong:true,hintUsed:true}));
 const before=JSON.stringify(f.state);
 const expected={submitted:3,correct:1,items:[originalWrong,recoveredWrong].map(e=>({
  questionId:e.questionId,key:f.task.approvedCorrectOptionByQuestion[e.questionId],choice:e.selectedOptionId}))};
 assert.deepEqual(incorrectMathsFirstAnswers(input),expected);
 const expired={...input,today:'2026-12-10'};
 assert.deepEqual(incorrectMathsFirstAnswers(expired),expected);
 assert.equal(evaluateV3MathsRecovery(expired).reason,'outside-window');
 assert.equal(JSON.stringify(f.state),before);
});
test('Maths Recovery rejects fake grading, changed release keys and blocked tasks',()=>{
 const f=mathsRecoveryFixture();
 f.state.formalAttemptLog=[f.event(0,{wrong:true,correct:true}),f.event(1,{bankVersion:'other'}),f.event(2,{hintUsed:true}),f.event(3,{attemptId:'fake'}),f.event(4)];
 assert.equal(f.run().submitted,1);assert.equal(f.run().correct,1);
 f.task.approvedCorrectOptionByQuestion[f.task.approvedQuestionIds[0]]='Z';assert.equal(f.run().reason,'release-assignment-mismatch');
 f.task.supplyBlocked=true;assert.equal(f.run().reason,'unavailable-assignment');
});
test('Maths Recovery preserves first wrong answer even if journal order changes and prevents cross-date credit',()=>{
 const f=mathsRecoveryFixture();
 f.state.formalAttemptLog=[f.event(0,{at:v3Today+'T13:00:00Z'}),f.event(0,{wrong:true}),f.event(1),f.event(1,{recoveryFor:null}),f.event(2,{day:'2026-12-09',at:'2026-12-09T12:00:00Z'}),f.event(3)];
 const out=f.run();assert.equal(out.submitted,3);assert.equal(out.correct,2);
 // A foreign row alone must never award credit, nor veto an independent original.
 f.state.formalAttemptLog=[f.event(1,{recoveryFor:null})];
 assert.equal(f.run().submitted,0);assert.equal(f.run().correct,0);
 assert.equal(f.run({today:'2026-12-10'}).eligible,false);
});


import {planPinnedV3Recovery} from '../assets/daily-v3-pinned-recovery-plan-20261206.js';
import {V3_ACADEMIC_WHITELIST as recoveryPlanWhitelist} from '../assets/daily-v3-approved-content-20261122.js';
function pinnedRecoveryPlanFixture(language=false){
 const date='2026-12-06',today='2026-12-07';
 const part=(entry,count)=>({subject:entry.subject,year:entry.year,topicId:entry.topicId,target:count,
  approvedQuestionIds:entry.concepts.slice(0,count).map(g=>g.ids[0]),
  approvedConceptByQuestion:Object.fromEntries(entry.concepts.slice(0,count).map(g=>[g.ids[0],g.conceptId]))});
 const latin=part(recoveryPlanWhitelist.latin.find(t=>t.concepts.length>=15),5);
 const french=part(recoveryPlanWhitelist.french.find(t=>t.concepts.length>=15),5);
 const y9=part(recoveryPlanWhitelist.y9[0],10);
 const task={id:language?'languages-standard':'y8-standard-b',dailyV3:true,planDate:date,target:10,progress:0,done:false,
  ...(language?{languageSplit:{latin,french}}:{assignedSubject:y9.subject,assignedYear:9,assignedTopic:y9.topicId,
    approvedQuestionIds:y9.approvedQuestionIds,approvedConceptByQuestion:y9.approvedConceptByQuestion})};
 const state={daily:[],dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog:[],seenCorrect:{}};
 const event=(p,i,correct)=>({questionId:p.approvedQuestionIds[i],day:date,at:date+'T12:00:00Z',subject:p.subject,year:p.year,topicId:p.topicId,dailyTaskId:task.id,correct,formal:true,repair:false});
 return {date,today,task,state,latin,french,y9,event,run:()=>planPinnedV3Recovery({state,date,today,taskId:task.id})};
}
test('pinned recovery allocates new approved concepts after original wrong answers',()=>{
 const f=pinnedRecoveryPlanFixture();
 f.state.formalAttemptLog=Array.from({length:10},(_,i)=>f.event(f.y9,i,i<7));
 f.task.progress=7;
 const before=JSON.stringify(f.state),out=f.run();
 assert.equal(out.eligible,true);assert.equal(out.remainingCredit,3);assert.equal(out.items.length,3);
 assert.equal(out.items.filter(x=>x.purpose==='extra-practice').length,0);
 assert.equal(out.items.filter(x=>x.purpose==='missing-credit').length,3);
 assert.equal(new Set(out.items.map(x=>x.conceptId)).size,3);
 assert.ok(out.items.every(x=>!f.y9.approvedQuestionIds.includes(x.questionId)&&x.topicId===f.y9.topicId));
 assert.equal(JSON.stringify(f.state),before);
});
test('pinned recovery preserves missing language quotas and excludes other tasks reserved concepts',()=>{
 const f=pinnedRecoveryPlanFixture(true);
 f.state.formalAttemptLog=[f.event(f.latin,0,true),f.event(f.latin,1,false),f.event(f.french,0,true),f.event(f.french,1,true),f.event(f.french,2,true)];
 f.task.progress=4;
 const reserved=f.latin.approvedQuestionIds[2];
 f.state.daily=[{id:'another-task',approvedQuestionIds:[reserved],approvedConceptByQuestion:{[reserved]:f.latin.approvedConceptByQuestion[reserved]}}];
 const out=f.run();assert.equal(out.eligible,true);
 assert.equal(out.items.filter(x=>x.subject==='latin'&&x.purpose==='missing-credit').length,4);
 assert.equal(out.items.filter(x=>x.subject==='french'&&x.purpose==='missing-credit').length,2);
 assert.equal(out.items.filter(x=>x.purpose==='extra-practice').length,0);
 assert.ok(out.items.every(x=>x.questionId!==reserved));
});
test('pinned recovery blocks insufficient approved supply, inconsistent historical credit and regeneration after a wrong recovery answer',()=>{
 const f=pinnedRecoveryPlanFixture(true);
 const narrow=recoveryPlanWhitelist.latin.find(t=>t.concepts.length===5);
 f.task.languageSplit.latin={subject:'latin',year:8,topicId:narrow.topicId,target:5,
  approvedQuestionIds:narrow.concepts.map(g=>g.ids[0]),approvedConceptByQuestion:Object.fromEntries(narrow.concepts.map(g=>[g.ids[0],g.conceptId]))};
 f.state.formalAttemptLog=[f.event(f.task.languageSplit.latin,0,false)];
 const repeated=f.run();
 assert.equal(repeated.eligible,true);
 assert.equal(repeated.items.filter(q=>q.purpose==='missing-credit'&&q.subject==='latin').length,5);
 assert.ok(repeated.items.some(q=>q.repeated===true));
 const g=pinnedRecoveryPlanFixture();g.task.progress=1;assert.equal(g.run().reason,'historical-evidence-mismatch');
 g.task.progress=0;g.state.formalAttemptLog=[{...g.event(g.y9,0,false),day:g.today,at:g.today+'T12:00:00Z',recoveryFor:g.date}];
 assert.equal(g.run().reason,'existing-recovery-requires-saved-plan');
});


import {preparePinnedV3Recovery,readPinnedV3Recovery,scorePinnedV3Recovery,reconcilePinnedV3RecoveryHistory,V3_PINNED_RECOVERY_KEY} from '../assets/daily-v3-pinned-recovery-ledger-20261206.js';
function fixedRecoveryFixture(language=false){
 const f=pinnedRecoveryPlanFixture(language),data=new Map();
 const storage={getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,String(v))};
 const now=f.today+'T09:00:00Z';
 const input={state:f.state,date:f.date,today:f.today,taskId:f.task.id,storage};
 const prepare=()=>preparePinnedV3Recovery({...input,now});
 const score=(changes={})=>scorePinnedV3Recovery({...input,...changes});
 const event=(q,changes={})=>({questionId:q.questionId,at:f.today+'T10:00:00Z',day:f.today,
   attemptId:'recovery-'+q.questionId,dailyTaskId:f.task.id,recoveryFor:f.date,subject:q.subject,year:q.year,topicId:q.topicId,
   formal:true,repair:false,correct:true,assisted:false,hintUsed:false,scaffolded:false,...changes});
 return {...f,data,storage,input,prepare,score,event};
}
test('fixed Recovery allocation survives a new store instance and does not rewrite original marks or current tasks',()=>{
 const f=fixedRecoveryFixture();
 f.task.progress=7;
 // Use original-day fixture, not the recovery event helper.
 f.state.formalAttemptLog=f.y9.approvedQuestionIds.map((questionId,i)=>({
  questionId,day:f.date,at:f.date+'T12:00:00Z',subject:f.y9.subject,year:9,topicId:f.y9.topicId,
  dailyTaskId:f.task.id,correct:i<7,formal:true,repair:false
 }));
 const initial=JSON.stringify(f.state),out=f.prepare();
 assert.equal(out.eligible,true);assert.equal(out.record.allocation.items.length,3);
 const serialized=f.data.get(V3_PINNED_RECOVERY_KEY);
 const reloaded={getItem:k=>k===V3_PINNED_RECOVERY_KEY?serialized:null,setItem(){throw Error('must not rewrite')}};
 assert.deepEqual(preparePinnedV3Recovery({...f.input,today:'2026-12-08',now:'2026-12-08T09:00:00Z',storage:reloaded}).record,out.record);
 assert.equal(JSON.stringify(f.state),initial);
 const items=out.record.allocation.items;
 f.state.formalAttemptLog.push(...items.filter(q=>q.purpose==='missing-credit').map(q=>f.event(q)));
 let result=f.score();assert.equal(result.progress,10);assert.equal(result.complete,true);assert.equal(result.extraSubmitted,0);
 f.state.formalAttemptLog.push(...items.filter(q=>q.purpose==='extra-practice').map(q=>f.event(q,{correct:false})));
 const before=JSON.stringify(f.state);result=f.score();
 assert.equal(result.complete,true);assert.equal(result.progress,10);assert.equal(result.recoveryCorrect,3);
 assert.equal(result.extraSubmitted,0);assert.equal(JSON.stringify(f.state),before);
 assert.equal(f.data.get(V3_PINNED_RECOVERY_KEY),serialized);
});
test('fixed Recovery ledger rejects cross-date, wrong-topic, replay, hints, conflicting credit and expired attempts',()=>{
 const f=fixedRecoveryFixture(),out=f.prepare();
 assert.equal(out.eligible,true);const q=out.record.allocation.items;
 f.state.formalAttemptLog=[
  f.event(q[0],{correct:false}),f.event(q[0],{at:f.today+'T11:00:00Z',attemptId:'later'}),
  f.event(q[1],{topicId:'wrong-topic'}),
  f.event(q[2],{hintUsed:true}),
  f.event(q[3],{recoveryFor:'2026-12-05'}),
  f.event(q[4],{at:f.today+'T08:00:00Z'}),
  f.event(q[5]),f.event(q[5],{dailyTaskId:'today-task',recoveryFor:null}),
  f.event(q[6]),f.event(q[6]),
  f.event(q[7],{day:'2026-12-09',at:'2026-12-09T12:00:00Z'})
 ];
 const score=f.score();assert.equal(score.recoveryCorrect,2);assert.equal(score.complete,false);
 assert.equal(f.score({today:'2026-12-10'}).eligible,false);
});
test('fixed Recovery ledger refuses corrupted or unavailable saves without touching the main learner record',()=>{
 const f=fixedRecoveryFixture();const before=JSON.stringify(f.state);
 assert.equal(preparePinnedV3Recovery({...f.input,now:f.today+'T09:00:00Z',storage:{getItem:()=>null,setItem(){throw Error('quota')}}}).reason,'plan-write-failed');
 assert.equal(JSON.stringify(f.state),before);
 assert.equal(f.prepare().eligible,true);
 const data=JSON.parse(f.data.get(V3_PINNED_RECOVERY_KEY)),k=f.date+'|'+f.task.id;
 data[k].allocation.items[0].questionId='unapproved-item';
 f.data.set(V3_PINNED_RECOVERY_KEY,JSON.stringify(data));
 assert.equal(f.score().reason,'invalid-or-repeated-saved-question');
 f.data.set(V3_PINNED_RECOVERY_KEY,'{broken');
 assert.equal(f.prepare().reason,'plan-storage-unavailable');
 assert.equal(JSON.stringify(f.state),before);
});

test('pinned V3 reconciliation commits only fully evidenced original-date completion and restores it after expiry',()=>{
 const f=fixedRecoveryFixture(),out=f.prepare();assert.equal(out.eligible,true);
 const q=out.record.allocation.items;
 const other={id:'maths-daily',progress:10,target:10,done:false,dailyV3:true};
 f.state.dailyLog[f.date].tasks.push(other);
 const currentDay=[{id:f.task.id,progress:4,target:10}];f.state.daily=currentDay;
 const reconcile=today=>reconcilePinnedV3RecoveryHistory({state:f.state,today,storage:f.storage});
 f.state.formalAttemptLog=q.filter(x=>x.purpose==='missing-credit').map(x=>f.event(x));
 f.state.formalAttemptLog.push(...q.filter(x=>x.purpose==='extra-practice').map(x=>f.event(x)));
 const before=JSON.stringify(f.state),log=reconcile('2026-12-10');
 assert.equal(log[f.date].tasks[0].done,true);assert.equal(log[f.date].tasks[0].progress,10);
 assert.equal(log[f.date].tasks[0].v3RecoveryExtraSubmitted,0);
 assert.equal(log[f.date].tasks[1],other);assert.equal(log[f.date].done,1);assert.equal(log[f.date].complete,false);
 assert.equal(JSON.stringify(f.state),before);assert.equal(f.state.daily,currentDay);
 assert.equal(reconcilePinnedV3RecoveryHistory({state:{...f.state,dailyLog:log},today:'2026-12-10',storage:f.storage}),log);
});
test('archive reconciliation does not accept new work after expiry or malformed stored items',()=>{
 const f=fixedRecoveryFixture(),out=f.prepare();assert.equal(out.eligible,true);
 f.state.formalAttemptLog=out.record.allocation.items.map(q=>f.event(q,{day:'2026-12-10',at:'2026-12-10T12:00:00Z'}));
 assert.equal(reconcilePinnedV3RecoveryHistory({state:f.state,today:'2026-12-10',storage:f.storage}),f.state.dailyLog);
 const data=JSON.parse(f.data.get(V3_PINNED_RECOVERY_KEY));data[f.date+'|'+f.task.id].allocation.items[0]=null;
 f.data.set(V3_PINNED_RECOVERY_KEY,JSON.stringify(data));
 assert.equal(f.score().eligible,false);
 assert.equal(reconcilePinnedV3RecoveryHistory({state:f.state,today:f.today,storage:f.storage}),f.state.dailyLog);
});


import {pinnedV3RecoveryLinks,pinnedV3RecoverySession} from '../assets/daily-v3-pinned-recovery-route-20261206.js';
test('pinned route resumes exact remaining IDs and rejects substituted or altered routes',()=>{
 const f=fixedRecoveryFixture(),created=f.prepare();assert.equal(created.eligible,true);
 const link=pinnedV3RecoveryLinks(f.input).sections[0];
 const allocated=created.record.allocation.items;
 const questions=allocated.map(q=>({id:q.questionId,topicId:q.topicId,formal:true,answer:{accepted:['answer']}}));
 const input={...f.input,subject:link.subject,search:link.href.split('?')[1],questions};
 const opened=pinnedV3RecoverySession(input);
 assert.equal(opened.eligible,true);assert.equal(opened.required,10);
 assert.deepEqual(opened.items.map(q=>q.id),allocated.map(q=>q.questionId));
 f.state.formalAttemptLog=[f.event(allocated[0],{correct:false}),f.event(allocated[1])];
 const resumed=pinnedV3RecoverySession(input);
 assert.equal(resumed.required,8);assert.deepEqual(resumed.items.map(q=>q.id),allocated.slice(2).map(q=>q.questionId));
 assert.equal(pinnedV3RecoverySession({...input,search:input.search+'&task=y8-standard-a'}).reason,'invalid-recovery-route');
 assert.equal(pinnedV3RecoverySession({...input,search:input.search.replace('v3recovery=1','v3recovery=0')}).reason,'invalid-recovery-route');
 assert.equal(pinnedV3RecoverySession({...input,subject:'physics'}).reason,'incorrect-recovery-section');
 assert.equal(pinnedV3RecoverySession({...input,questions:questions.slice(0,-1)}).reason,'approved-question-missing');
 assert.equal(pinnedV3RecoverySession({...input,questions:[...questions,questions.at(-1)]}).reason,'ambiguous-bank-question');
 assert.equal(pinnedV3RecoverySession({...input,questions:questions.map((q,i)=>i===2?{...q,formal:false}:q)}).reason,'ineligible-bank-question');
});
test('language Recovery route separates Latin and French without changing shared dated credit',()=>{
 const f=fixedRecoveryFixture(true),created=f.prepare();assert.equal(created.eligible,true);
 const links=pinnedV3RecoveryLinks(f.input);assert.equal(links.sections.length,2);
 const questions=created.record.allocation.items.map(q=>({id:q.questionId,topicId:q.topicId,formal:true,answer:{accepted:['answer']}}));
 for(const link of links.sections){
  const session=pinnedV3RecoverySession({...f.input,subject:link.subject,search:link.href.split('?')[1],questions});
  assert.equal(session.eligible,true);assert.equal(session.required,link.allocated);
  assert.ok(session.items.every(q=>q.topicId===link.topicId));
 }
 const latin=links.sections.find(s=>s.subject==='latin');
 f.state.formalAttemptLog=created.record.allocation.items.filter(q=>q.subject==='latin').map(q=>f.event(q));
 assert.equal(pinnedV3RecoverySession({...f.input,subject:'latin',search:latin.href.split('?')[1],questions}).reason,'section-finished');
 assert.equal(pinnedV3RecoveryLinks(f.input).complete,false);
 assert.equal(pinnedV3RecoveryLinks(f.input).sections.find(s=>s.subject==='french').remaining>0,true);
});


import {submitPinnedV3Recovery} from '../assets/daily-v3-pinned-recovery-submit-20261206.js';
function pinnedSubmitFixture(){
 const f=fixedRecoveryFixture(),allocation=f.prepare().record.allocation.items,link=pinnedV3RecoveryLinks(f.input).sections[0];
 const questions=allocation.map(q=>({id:q.questionId,topicId:q.topicId,format:'typed_exact',formal:true,answer:{accepted:['correct']}}));
 const state=f.state;state.daily=[{id:'todays-task',progress:3}];state.xp=100;state.mp=20;
 const durable=new Map(),patches=[];
 const store={getState:()=>state,setState:patch=>{patches.push(Object.keys(patch));Object.assign(state,patch)}};
 const input={...f.input,store,subject:link.subject,search:link.href.split('?')[1],questions,now:f.today+'T10:00:00Z',
  markQuestion:(q,answer)=>({ok:answer===q.answer.accepted[0],model:q.answer.accepted[0]}),
  saveFirstAnswer:async e=>{if(!durable.has(e.attemptId))durable.set(e.attemptId,{...e});return durable.get(e.attemptId)},
  mergeEvidence:(rows,extra)=>[...(rows||[]),...extra.filter(e=>!(rows||[]).some(r=>r.attemptId===e.attemptId))]};
 const submit=(i,answer='correct',changes={})=>submitPinnedV3Recovery({...input,questionId:questions[i].id,answer,...changes});
 return {...f,allocation,questions,state,durable,patches,store,input,submit};
}
test('actual pinned submit bridge saves first mark before credit, rejects stale replay and never updates ordinary Daily or rewards',async()=>{
 const f=pinnedSubmitFixture(),today=JSON.stringify(f.state.daily);
 assert.equal((await f.submit(1)).reason,'not-next-approved-question');
 assert.equal((await f.submit(0,'correct',{saveFirstAnswer:async()=>{throw Error('quota')}})).reason,'answer-not-durably-saved');
 assert.equal(f.state.formalAttemptLog.length,0);
 const first=await f.submit(0,'wrong');assert.equal(first.saved,true);assert.equal(first.correct,false);
 assert.equal(first.progress,0);assert.equal(f.durable.size,1);
 assert.equal((await f.submit(0)).reason,'not-next-approved-question');
 for(let i=1;i<f.questions.length;i++)assert.equal((await f.submit(i)).saved,true);
 assert.equal(f.state.dailyLog[f.date].tasks[0].done,false);
 assert.equal(f.state.formalAttemptLog.length,10);assert.equal(f.durable.size,10);
 assert.equal(JSON.stringify(f.state.daily),today);assert.equal(f.state.xp,100);assert.equal(f.state.mp,20);
 assert.ok(f.patches.flat().every(k=>['formalAttemptLog','dailyLog'].includes(k)));
});
test('pinned submit bridge commits only missed-date completion after all outstanding items and restores atomic first mark',async()=>{
 const f=pinnedSubmitFixture();
 // Simulate a first wrong answer saved by another tab before its journal
 // update reaches this view; the new submission must not overwrite it.
 const q=f.questions[0];
 const stale=await f.submit(0,'correct',{saveFirstAnswer:async e=>({...e,correct:false,at:f.today+'T09:59:00Z'})});
 assert.equal(stale.reason,'already-marked');assert.equal(stale.correct,false);assert.equal(stale.feedback,null);
 assert.equal(f.state.formalAttemptLog[0].correct,false);
 const g=pinnedSubmitFixture();
 for(let i=0;i<g.questions.length;i++){
  const result=await g.submit(i,i<10?'correct':'wrong');
  assert.equal(result.saved,true);
  assert.equal(result.complete,i===g.questions.length-1);
 }
 assert.equal(g.state.dailyLog[g.date].tasks[0].v3RecoveryCompleted,true);
 assert.equal(g.state.dailyLog[g.date].tasks[0].progress,10);
 assert.equal(g.state.daily[0].progress,3);assert.equal(g.state.xp,100);assert.equal(g.state.mp,20);
});


import {prepareV3VocabRecovery,scoreV3VocabRecovery,V3_VOCAB_RECOVERY_KEY} from '../assets/daily-v3-vocab-recovery-ledger-20261206.js';
function fixedVocabFixture(subject='french'){
 const f=v3VocabFixture(subject),data=new Map(),storage={getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,v)};
 const input={state:f.state,date:v3Date,today:v3Today,subject,pool:f.pool,storage,now:v3Today+'T09:00:00Z'};
 const event=(q,changes={})=>({questionId:q.questionId,vocabConcept:q.concept,topicId:q.topicId,year:q.year,subject,
  dailyTaskId:subject+'-vocab',recoveryFor:v3Date,day:v3Today,at:v3Today+'T10:00:00Z',attemptId:'vocab:'+q.questionId,
  formal:true,repair:false,correct:true,assisted:false,hintUsed:false,scaffolded:false,...changes});
 return {...f,data,storage,input,event,prepare:(overrides={})=>prepareV3VocabRecovery({...input,...overrides}),score:(overrides={})=>scoreV3VocabRecovery({...input,...overrides})};
}
test('fixed French and Latin Recovery allocate 20+10 missing lexical credits, survive reopen',()=>{
 for(const subject of ['french','latin']){
  const f=fixedVocabFixture(subject);f.task.progress=18;
  f.state.formalAttemptLog=[...Array.from({length:15},(_,i)=>f.e(8,i,{day:v3Date,at:v3Date+'T12:00:00Z',dailyVocab:subject,recoveryFor:null})),
   ...Array.from({length:3},(_,i)=>f.e(9,i,{day:v3Date,at:v3Date+'T12:00:00Z',dailyVocab:subject,recoveryFor:null}))];
  const before=JSON.stringify(f.state),created=f.prepare();
  assert.equal(created.eligible,true);const items=created.record.items;
  assert.equal(items.length,12);assert.equal(items.filter(q=>q.year===8&&q.purpose==='missing-credit').length,5);
  assert.equal(items.filter(q=>q.year===9&&q.purpose==='missing-credit').length,7);
  assert.equal(new Set(items.map(q=>q.concept)).size,12);assert.equal(JSON.stringify(f.state),before);
  const payload=f.data.get(V3_VOCAB_RECOVERY_KEY);
  assert.deepEqual(f.prepare({today:'2026-12-08',now:'2026-12-08T09:00:00Z',storage:{getItem:()=>payload,setItem(){throw Error('no rewrite')}}}).record,created.record);
  f.state.formalAttemptLog.push(...items.filter(q=>q.purpose==='missing-credit').map(q=>f.event(q)));
  assert.equal(f.score().progress,30);assert.equal(f.score().complete,true);
  f.state.formalAttemptLog.push(...items.filter(q=>q.purpose==='extra-practice').map(q=>f.event(q,{correct:false})));
  assert.equal(f.score().complete,true);assert.equal(f.score().older,20);assert.equal(f.score().newer,10);
  assert.equal(f.task.progress,18);assert.equal(f.state.daily[0].progress,7);
 }
});
test('fixed vocabulary Recovery rejects first-wrong replay, reverse variants, wrong year and other task credit',()=>{
 const f=fixedVocabFixture(),created=f.prepare();assert.equal(created.eligible,true);
 const q=created.record.items;
 f.state.formalAttemptLog=[f.event(q[0],{correct:false}),f.event(q[0],{at:v3Today+'T11:00:00Z',attemptId:'later'}),
  f.event(q[1],{year:9}),f.event(q[2],{hintUsed:true}),f.event(q[3]),f.event(q[3],{dailyTaskId:'today-task',recoveryFor:null}),
  f.event(q[4]),f.event(q[4]),f.event(q[0],{questionId:f.pool.at(-1).questionId}),
  f.event(q[5],{topicId:'unapproved'}),f.event(q[6],{day:'2026-12-09',at:'2026-12-09T12:00:00Z'})];
 assert.equal(f.score().progress,2);assert.equal(f.score().complete,false);
 assert.equal(f.score({today:'2026-12-10'}).eligible,false);
});
test('fixed vocabulary Recovery fails closed on quota shortage and storage failure, reserves other dates',()=>{
 const f=fixedVocabFixture('latin');
 assert.equal(f.prepare({pool:f.pool.filter(p=>p.year===8)}).reason,'insufficient-year-9-approved-vocab');
 assert.equal(f.prepare({storage:{getItem:()=>null,setItem(){throw Error('quota')}}}).reason,'vocab-plan-write-failed');
 assert.equal(f.prepare().eligible,true);
 const second='2026-12-05';
 // Second missed day must be a real V3 date; use the following day instead.
 const next='2026-12-07',today='2026-12-08';
 f.state.dailyLog[next]={date:next,tasks:[{...f.task,planDate:next}]};
 assert.equal(f.prepare({date:next,today,now:today+'T09:00:00Z'}).eligible,true);
 const data=JSON.parse(f.data.get(V3_VOCAB_RECOVERY_KEY));data[v3Date+'|latin'].items[0].concept='forged';
 f.data.set(V3_VOCAB_RECOVERY_KEY,JSON.stringify(data));assert.equal(f.score().eligible,false);
});
test('Recovery question pool returns the actual checked Daily question objects, not fabricated word prompts',()=>{
 for(const subject of ['french','latin']){
  const args={subject,year9Items:year9DailyVocabulary(subject),day:v3Date};
  const metadata=selectDailyVocabulary({...args,evidencePoolOnly:true});
  const questions=selectDailyVocabulary({...args,recoveryQuestionPoolOnly:true});
  assert.deepEqual(questions.map(({question,...p})=>p),metadata);
  assert.ok(questions.every(p=>p.question.id===p.questionId&&p.question.topicId===p.topicId&&p.question.answer.accepted.length));
 }
});


import {vocabRecoveryHref,vocabRecoverySession,submitV3VocabRecovery} from '../assets/daily-v3-vocab-recovery-submit-20261206.js';
import {reconcileV3VocabRecoveryHistory} from '../assets/daily-v3-vocab-recovery-ledger-20261206.js';
test('vocabulary submit bridge saves each first lexical mark and completes only original-date 20+10',async()=>{
 for(const subject of ['latin','french']){
  const f=fixedVocabFixture(subject);
  f.input.pool=f.pool.map(p=>({...p,question:{id:p.questionId,topicId:p.topicId,format:'typed_exact',formal:true,prompt:'Translate the word',answer:{accepted:['correct']}}}));
  const prepared=f.prepare();assert.equal(prepared.eligible,true);
  const search='?'+vocabRecoveryHref(v3Date,subject).split('?')[1];
  const state=f.state,initial=JSON.stringify(state.daily);state.xp=100;state.mp=20;
  const store={getState:()=>state,setState:patch=>Object.assign(state,patch)},durable=new Map();
  const args={...f.input,store,search,now:v3Today+'T10:00:00Z',answer:'correct',
   markQuestion:(q,answer)=>({ok:answer==='correct',model:'correct'}),
   saveFirstAnswer:async e=>{if(!durable.has(e.attemptId))durable.set(e.attemptId,e);return durable.get(e.attemptId)},
   mergeEvidence:(rows,extra)=>[...rows,...extra.filter(e=>!rows.some(r=>r.attemptId===e.attemptId))]};
  const submit=(q,changes={})=>submitV3VocabRecovery({...args,questionId:q.questionId,...changes});
  const items=prepared.record.items;
  assert.equal(vocabRecoverySession({...f.input,search:search+'&redo=1'}).eligible,false);
  assert.equal((await submit(items[1])).saved,false);
  assert.equal((await submit(items[0],{saveFirstAnswer:async()=>{throw Error('quota')}})).reason,'answer-not-durably-saved');
  assert.equal(state.formalAttemptLog.length,0);
  for(let i=0;i<items.length;i++){
   const q=items[i],result=await submit(q,{answer:q.purpose==='extra-practice'?'wrong':'correct'});
   assert.equal(result.saved,true);assert.equal(result.complete,i===items.length-1);
   assert.equal(durable.size,i+1);assert.equal(state.formalAttemptLog.at(-1).year,q.year);
   assert.equal(state.formalAttemptLog.at(-1).vocabConcept,q.concept);
   assert.equal(state.formalAttemptLog.at(-1).dailyVocab,undefined);
  }
  const task=state.dailyLog[v3Date].tasks[0];assert.equal(task.progress,30);assert.equal(task.done,true);
  assert.equal(task.v3RecoveryOlder,20);assert.equal(task.v3RecoveryNewer,10);assert.equal(task.v3RecoveryExtraSubmitted,0);
  assert.equal(JSON.stringify(state.daily),initial);assert.equal(state.xp,100);assert.equal(state.mp,20);
 }
});
test('vocabulary history reconciliation completes a task with all required words',()=>{
 const f=fixedVocabFixture(),p=f.prepare();assert.equal(p.eligible,true);
 f.state.formalAttemptLog=p.record.items.filter(q=>q.purpose==='missing-credit').map(q=>f.event(q));
 f.state.formalAttemptLog.push(...p.record.items.filter(q=>q.purpose==='extra-practice').map(q=>f.event(q)));
 const history=reconcileV3VocabRecoveryHistory(f.input);
 assert.equal(history[v3Date].tasks[0].done,true);assert.equal(f.state.dailyLog[v3Date].tasks[0].done,false);
});


import {approvedPracticeRecoveryTopics,planV3PracticeRecovery} from '../assets/daily-v3-practice-recovery-plan-20261206.js';
import {prepareV3PracticeRecovery,scoreV3PracticeRecovery,reconcileV3PracticeRecoveryHistory,V3_PRACTICE_RECOVERY_KEY} from '../assets/daily-v3-practice-recovery-ledger-20261206.js';
function realPracticeRecoveryFixture(id='y8-standard-a',topicId='la-y8-perfect-cues',mode='standard'){
 const topic=approvedPracticeRecoveryTopics.find(t=>t.topicId===topicId),year=Number(topic.year),target=id.startsWith('y8-mastery')?20:id==='year9-light'?15:10;
 const task={id,dailyV3:true,planDate:v3Date,target,progress:0,done:false,assignedSubject:topic.subject,assignedTopic:topicId,assignedYear:year,
  href:'/study/'+topic.subject+'/practise?daily=1&locked=1&task='+id+'&topic='+topicId+'&year='+year+'&mode='+mode};
 const state={daily:[{id,progress:4}],dailyLog:{[v3Date]:{date:v3Date,tasks:[task]}},formalAttemptLog:[],xp:100,mp:20};
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const input={state,date:v3Date,today:v3Today,taskId:id,storage,now:v3Today+'T09:00:00Z'};
 const event=(q,changes={})=>({questionId:q.questionId,day:v3Today,at:v3Today+'T10:00:00Z',attemptId:'practice:'+q.questionId,
  recoveryFor:v3Date,dailyTaskId:id,subject:topic.subject,topicId,year,mode,formal:true,repair:false,correct:true,...changes});
 return {topic,task,state,data,storage,input,event,prepare:(overrides={})=>prepareV3PracticeRecovery({...input,...overrides}),score:(overrides={})=>scoreV3PracticeRecovery({...input,...overrides})};
}
test('actual approved Standard A, Year 8 review and Year 9 Light allocate fresh same-topic concepts',()=>{
 for(const [id,topic,mode,target] of [['y8-standard-a','la-y8-perfect-cues','standard',10],['weakness-review','fr-y8-s06-present-tense','weak',10],['due-review','fr-y8-s07-passe-compose','due',10],['year9-light','chem-y9-c7','standard',15]]){
  const f=realPracticeRecoveryFixture(id,topic,mode),p=f.prepare();
  assert.equal(p.eligible,true);assert.equal(p.record.allocation.items.length,target);
  assert.ok(p.record.allocation.items.every(q=>q.topicId===topic));
  const items=p.record.allocation.items;
  assert.deepEqual(f.prepare({today:'2026-12-08',now:'2026-12-08T09:00:00Z'}).record,p.record);
  f.state.formalAttemptLog=items.filter(q=>q.purpose==='missing-credit').map(q=>f.event(q));
  assert.equal(f.score().progress,target);assert.equal(f.score().complete,true);
  f.state.formalAttemptLog.push(...items.filter(q=>q.purpose==='extra-practice').map(q=>f.event(q,{correct:false})));
  assert.equal(f.score().complete,true);
  const history=reconcileV3PracticeRecoveryHistory({...f.input,today:'2026-12-10'});
  assert.equal(history[v3Date].tasks[0].progress,target);assert.equal(history[v3Date].tasks[0].done,true);
  assert.equal(f.task.done,false);assert.equal(f.state.daily[0].progress,4);assert.equal(f.state.xp,100);assert.equal(f.state.mp,20);
 }
});
test('actual Mastery topics finish original credit without awarding Mastery',()=>{
 for(const id of ['y8-mastery-a','y8-mastery-b']){
  const f=realPracticeRecoveryFixture(id,'la-y8-perfect-cues','mastery');
  const p=f.prepare();
  assert.equal(p.eligible,true);
  assert.equal(p.record.allocation.items.length,20);
  assert.equal(p.record.allocation.items.filter(q=>q.repeated).length,0);
  assert.equal(new Set(p.record.allocation.items.map(q=>q.slotId)).size,20);
  const blocked=realPracticeRecoveryFixture(id,'la-y8-perfect-cues','mastery');
  blocked.task.masteryCheck=true;assert.equal(blocked.prepare().reason,'retention-requires-separate-policy');
  const unknown=realPracticeRecoveryFixture(id,'la-y8-perfect-cues','mastery');
  unknown.task.masteryCheck=false;unknown.task.assignedTopic='bio-y8-unapproved';unknown.task.href=unknown.task.href.replace('la-y8-perfect-cues','bio-y8-unapproved');
  assert.equal(unknown.prepare().reason,'unapproved-topic');
 }
});
test('dynamic practice fixed plan excludes historical wrong concepts, rejects duplicate marks and wrong scope',()=>{
 const f=realPracticeRecoveryFixture('year9-light','chem-y9-c7','standard');
 const groups=f.topic.concepts;
 f.task.progress=3;
 f.state.formalAttemptLog=groups.slice(0,4).map((g,i)=>f.event({questionId:g.ids[0]},{
  day:v3Date,at:v3Date+'T12:00:00Z',recoveryFor:null,correct:i<3}));
 const p=f.prepare();assert.equal(p.eligible,true);assert.equal(p.record.allocation.items.length,12);
 const items=p.record.allocation.items;assert.ok(items.every(q=>!groups.slice(0,4).some(g=>g.conceptId===q.conceptId)));
 f.state.formalAttemptLog.push(f.event(items[0],{correct:false}),f.event(items[0],{at:v3Today+'T11:00:00Z',attemptId:'retry'}),
  f.event(items[1],{hintUsed:true}),f.event(items[2],{mode:'quick'}),f.event(items[3]),f.event(items[3]),f.event(items[4]),f.event(items[4],{dailyTaskId:'other',recoveryFor:null}));
 assert.equal(f.score().recoveryCorrect,2);assert.equal(f.score().progress,5);assert.equal(f.score().masteryAwarded,false);
 const raw=JSON.parse(f.data.get(V3_PRACTICE_RECOVERY_KEY));raw[v3Date+'|year9-light'].allocation.items[0].conceptId='bad';
 f.data.set(V3_PRACTICE_RECOVERY_KEY,JSON.stringify(raw));assert.equal(f.score().eligible,false);
});


test('shared Recovery route and mark bridge respect dynamic Year 9 Light target, original mode',async()=>{
 const f=realPracticeRecoveryFixture('year9-light','chem-y9-c7','standard'),p=f.prepare();assert.equal(p.eligible,true);
 const links=pinnedV3RecoveryLinks(f.input);assert.equal(links.eligible,true);assert.equal(links.target,15);
 const link=links.sections[0],items=p.record.allocation.items;
 const questions=items.map(q=>({id:q.questionId,topicId:q.topicId,format:'typed_exact',formal:true,answer:{accepted:['correct']}}));
 const search='?'+link.href.split('?')[1],store={getState:()=>f.state,setState:patch=>Object.assign(f.state,patch)},durable=new Map();
 const args={...f.input,store,subject:link.subject,search,questions,now:v3Today+'T10:00:00Z',answer:'correct',
  markQuestion:(q,answer)=>({ok:answer==='correct',model:'correct'}),saveFirstAnswer:async e=>{if(!durable.has(e.attemptId))durable.set(e.attemptId,e);return durable.get(e.attemptId)},
  mergeEvidence:(rows,extra)=>[...rows,...extra.filter(e=>!rows.some(r=>r.attemptId===e.attemptId))]};
 assert.equal(pinnedV3RecoverySession({...args,search:search.replace('mode=standard','mode=quick')}).eligible,false);
 for(let i=0;i<items.length;i++){
  const result=await submitPinnedV3Recovery({...args,questionId:items[i].questionId,answer:items[i].purpose==='extra-practice'?'wrong':'correct'});
  assert.equal(result.saved,true);assert.equal(result.complete,i===items.length-1);
 }
 assert.equal(f.state.dailyLog[v3Date].tasks[0].progress,15);assert.equal(f.state.dailyLog[v3Date].tasks[0].done,true);
 assert.equal(f.state.daily[0].progress,4);assert.equal(f.state.xp,100);assert.equal(f.state.mp,20);assert.equal(durable.size,15);
});

import {prepareMathsRecovery,scoreMathsRecovery,mathsRecoveryAnswer,reconcileMathsRecoveryHistory,MATHS_RECOVERY_KEY} from '../assets/math-study/higher-recovery-20261206.js';
function fixedMathsRecoveryFixture(){
 const f=mathsRecoveryFixture(),data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const input={state:f.state,date:v3Date,today:v3Today,storage,now:v3Today+'T09:00:00Z'};
 return {...f,data,storage,input,prepare:(changes={})=>prepareMathsRecovery({...input,...changes}),score:(changes={})=>scoreMathsRecovery({...input,...changes})};
}
test('released Maths fixed recovery resumes only unanswered slots',()=>{
 const f=fixedMathsRecoveryFixture();
 f.task.progress=4;f.state.formalAttemptLog=Array.from({length:5},(_,i)=>f.event(i,{original:true,wrong:i===0}));
 const created=f.prepare();assert.equal(created.eligible,true);assert.equal(created.record.extra.length,0);
 assert.ok(created.record.extra.every(q=>q.sourceDate<v3Date));
 assert.ok(created.record.extra.every(q=>!f.releasedAssignment.some(([id])=>id===q.questionId)));
 const payload=f.data.get(MATHS_RECOVERY_KEY);
 assert.deepEqual(f.prepare({today:'2026-12-08',now:'2026-12-08T09:00:00Z'}).record,created.record);
 assert.equal(f.data.get(MATHS_RECOVERY_KEY),payload);
 for(let i=5;i<10;i++){
  const [id,key]=f.releasedAssignment[i];f.state.formalAttemptLog.push(mathsRecoveryAnswer(f.input,id,key,v3Today+'T10:00:00Z'));
 }
 assert.equal(f.score().correct,9);assert.equal(f.score().submitted,10);assert.equal(f.score().complete,true);
 for(const q of created.record.extra){
  const wrong=q.key==='A'?'B':'A';f.state.formalAttemptLog.push(mathsRecoveryAnswer(f.input,q.questionId,wrong,v3Today+'T11:00:00Z'));
 }
 const result=f.score();assert.equal(result.correct,9);assert.equal(result.extraSubmitted,0);assert.equal(result.complete,true);
 const before=JSON.stringify(f.state),history=reconcileMathsRecoveryHistory({...f.input,today:'2026-12-10'});
 assert.equal(history[v3Date].tasks[0].progress,10);assert.equal(history[v3Date].tasks[0].v3RecoveryMathsCorrect,9);
 assert.equal(history[v3Date].tasks[0].done,true);assert.equal(JSON.stringify(f.state),before);
 // Simulate the WebKit vault restoring its older row over the freshly
 // reconciled row; keep the full verified receipt in either merge order.
 for(const [older,newer] of [[f.state.dailyLog,history],[history,f.state.dailyLog]]){
  const merged=mergeDailyHistory(older,newer),task=merged[v3Date].tasks[0];
  assert.equal(task.v3RecoveryCompleted,true);
  assert.equal(task.v3RecoveryOriginalCorrect,4);assert.equal(task.v3RecoveryCorrect,5);
  assert.equal(task.v3RecoveryMathsCorrect,9);assert.equal(task.v3RecoveryExtraSubmitted,0);
  assert.equal(task.recovered,true);assert.equal(task.done,true);assert.equal(task.progress,10);
  assert.match(task.detail,/9\/10 first answers correct/);
 }
 const incompatible=JSON.parse(JSON.stringify(history));
 incompatible[v3Date].tasks[0].approvedQuestionIds.reverse();
 assert.equal(mergeDailyHistory(f.state.dailyLog,incompatible)[v3Date].tasks[0].v3RecoveryCompleted,undefined);
 const invalid=JSON.parse(JSON.stringify(history));
 invalid[v3Date].tasks[0].v3RecoveryExtraSubmitted=6;
 assert.equal(mergeDailyHistory(f.state.dailyLog,invalid)[v3Date].tasks[0].v3RecoveryCompleted,undefined);
});

test('a saved Maths plan with five legacy extra slots completes from the original sitting',()=>{
 const f=fixedMathsRecoveryFixture(),fresh=f.prepare();
 const legacy={...fresh.record,extra:f.releasedAssignment.slice(0,5).map(([questionId,key])=>({questionId,key,sourceDate:v3Date}))};
 const serialized=JSON.stringify({[v3Date]:legacy});
 f.data.set(MATHS_RECOVERY_KEY,serialized);
 assert.deepEqual(f.prepare().record,legacy);
 for(const [id,key] of f.releasedAssignment)f.state.formalAttemptLog.push(mathsRecoveryAnswer(f.input,id,key,v3Today+'T10:00:00Z'));
 assert.equal(f.score().complete,true);
 assert.equal(f.score().extraSubmitted,0);
 assert.equal(f.data.get(MATHS_RECOVERY_KEY),serialized);
});
test('Maths fixed recovery cannot reopen a failed completed assessment or replace its wrong answer',()=>{
 const f=fixedMathsRecoveryFixture();f.task.progress=8;
 f.state.formalAttemptLog=Array.from({length:10},(_,i)=>f.event(i,{original:true,wrong:i<2}));
 assert.equal(f.prepare().reason,'original-first-attempt-cannot-pass');
 const g=fixedMathsRecoveryFixture();g.task.progress=0;g.state.formalAttemptLog=[g.event(0,{original:true,wrong:true})];
 const created=g.prepare();assert.equal(created.eligible,true);
 assert.throws(()=>mathsRecoveryAnswer(g.input,g.releasedAssignment[0][0],g.releasedAssignment[0][1],v3Today+'T10:00:00Z'));
 assert.equal(g.score().remainingItems[0].questionId,g.releasedAssignment[1][0]);
});
test('Maths fixed recovery blocks corrupted storage, forged extra keys, cross-date and outside-window submissions',()=>{
 const f=fixedMathsRecoveryFixture();
 assert.equal(f.prepare({storage:{getItem:()=>null,setItem(){throw Error('quota')}}}).reason,'maths-plan-write-failed');
 const p=f.prepare();assert.equal(p.eligible,true);
 const first=f.releasedAssignment[0],event=mathsRecoveryAnswer(f.input,first[0],first[1],v3Today+'T10:00:00Z');
 f.state.formalAttemptLog=[event,{...event,recoveryFor:null,attemptId:'maths-daily:'+v3Today+':'+first[0]}];
 assert.equal(f.score().correct,1);assert.equal(f.score().submitted,1);
 f.state.formalAttemptLog=f.state.formalAttemptLog.slice(1);
 assert.equal(f.score().correct,0);assert.equal(f.score().submitted,0);
 f.state.formalAttemptLog.push(event,event);
 assert.equal(f.score().correct,1);assert.equal(f.score().submitted,1);
 assert.equal(f.score({today:'2026-12-10'}).eligible,false);
 const data=JSON.parse(f.data.get(MATHS_RECOVERY_KEY));data[v3Date].assignment[0][1]='Z';
 f.data.set(MATHS_RECOVERY_KEY,JSON.stringify(data));assert.equal(f.score().eligible,false);
});


import {extendV3PracticeRecovery} from '../assets/daily-v3-practice-recovery-ledger-20261206.js';
test('exhausted dynamic Recovery appends only new approved concepts for actual deficits and keeps all first marks',()=>{
 const f=realPracticeRecoveryFixture('year9-light','chem-y9-c7','standard'),created=f.prepare();
 assert.equal(created.eligible,true);
 const extend=(changes={})=>extendV3PracticeRecovery({...f.input,now:v3Today+'T11:00:00Z',...changes});
 assert.equal(extend().reason,'finish-current-allocation-first');
 const items=created.record.allocation.items;
 f.state.formalAttemptLog=items.map((q,i)=>f.event(q,{correct:i!==0&&i!==1}));
 assert.equal(f.score().progress,13);assert.equal(f.score().extraSubmitted,0);assert.equal(f.score().exhausted,true);
 const before=JSON.stringify(f.state),stored=f.data.get(V3_PRACTICE_RECOVERY_KEY);
 const failure=extend({storage:{getItem:k=>f.storage.getItem(k),setItem(){throw Error('quota')}}});
 assert.equal(failure.reason,'practice-retry-write-failed');assert.equal(f.data.get(V3_PRACTICE_RECOVERY_KEY),stored);
 const retry=extend();assert.equal(retry.eligible,true);assert.equal(retry.added,2);
 assert.deepEqual(retry.record.allocation.items.slice(0,items.length),items);
 assert.equal(JSON.stringify(f.state),before);
 const additions=retry.record.allocation.items.slice(items.length);
 assert.ok(additions.every(q=>q.purpose==='missing-credit'&&!items.some(p=>p.conceptId===q.conceptId)));
 assert.equal(extend().reason,'finish-current-allocation-first');
 // A mark preceding this additional allocation must not earn credit.
 f.state.formalAttemptLog.push(f.event(additions[0],{at:v3Today+'T10:30:00Z'}));
 assert.equal(f.score().progress,13);
 f.state.formalAttemptLog.push(...additions.map(q=>f.event(q,{at:v3Today+'T11:30:00Z'})));
 assert.equal(f.score().progress,15);assert.equal(f.score().complete,true);
 assert.equal(extend().reason,'already-complete');
 const history=reconcileV3PracticeRecoveryHistory({...f.input,today:'2026-12-10'});
 assert.equal(history[v3Date].tasks[0].done,true);assert.equal(history[v3Date].tasks[0].progress,15);
 assert.equal(f.state.daily[0].progress,4);assert.equal(f.state.xp,100);assert.equal(f.state.mp,20);
});


import {extendPinnedV3Recovery} from '../assets/daily-v3-pinned-recovery-ledger-20261206.js';
import {extendV3VocabRecovery} from '../assets/daily-v3-vocab-recovery-ledger-20261206.js';
test('exhausted Languages Standard appends a fresh concept only in each deficient language',()=>{
 const f=fixedRecoveryFixture(true),created=f.prepare();assert.equal(created.eligible,true);
 const extend=(changes={})=>extendPinnedV3Recovery({...f.input,now:f.today+'T11:00:00Z',...changes});
 assert.equal(extend().reason,'finish-current-allocation-first');
 const items=created.record.allocation.items,wrong=new Set(['latin','french'].map(s=>items.find(q=>q.subject===s&&q.purpose==='missing-credit').questionId));
 f.state.formalAttemptLog=items.map(q=>f.event(q,{correct:!wrong.has(q.questionId)}));
 assert.equal(f.score().progress,8);assert.equal(f.score().extraSubmitted,0);assert.equal(f.score().exhausted,true);
 const before=JSON.stringify(f.state),payload=f.data.get(V3_PINNED_RECOVERY_KEY);
 assert.equal(extend({storage:{getItem:k=>f.storage.getItem(k),setItem(){throw Error('quota')}}}).reason,'plan-retry-write-failed');
 assert.equal(f.data.get(V3_PINNED_RECOVERY_KEY),payload);
 const retry=extend();assert.equal(retry.eligible,true);assert.equal(retry.added,2);
 assert.deepEqual(retry.record.allocation.items.slice(0,items.length),items);
 const more=retry.record.allocation.items.slice(items.length);
 assert.deepEqual(more.map(q=>q.subject).sort(),['french','latin']);
 assert.ok(more.every(q=>q.purpose==='missing-credit'&&!items.some(p=>p.conceptId===q.conceptId)));
 assert.equal(JSON.stringify(f.state),before);
 f.state.formalAttemptLog.push(f.event(more[0],{at:f.today+'T10:30:00Z'}));
 assert.equal(f.score().progress,8);
 f.state.formalAttemptLog.push(...more.map(q=>f.event(q,{at:f.today+'T11:30:00Z'})));
 assert.equal(f.score().complete,true);assert.equal(f.score().progress,10);assert.equal(extend().reason,'already-complete');
});
test('exhausted vocabulary appends only missing year quota and keeps original lexical first marks',()=>{
 for(const subject of ['french','latin']){
  const f=fixedVocabFixture(subject);
  f.task.progress=18;
  f.state.formalAttemptLog=[...Array.from({length:15},(_,i)=>f.e(8,i,{day:v3Date,at:v3Date+'T12:00:00Z',dailyVocab:subject,recoveryFor:null})),
   ...Array.from({length:3},(_,i)=>f.e(9,i,{day:v3Date,at:v3Date+'T12:00:00Z',dailyVocab:subject,recoveryFor:null}))];
  const created=f.prepare();assert.equal(created.eligible,true);
  const items=created.record.items,wrong=items.find(q=>q.year===9&&q.purpose==='missing-credit');
  f.state.formalAttemptLog.push(...items.map(q=>f.event(q,{correct:q.questionId!==wrong.questionId})));
  assert.equal(f.score().older,20);assert.equal(f.score().newer,9);assert.equal(f.score().exhausted,true);
  const extend=()=>extendV3VocabRecovery({...f.input,now:v3Today+'T11:00:00Z'});
  const retry=extend();assert.equal(retry.eligible,true);assert.equal(retry.added,1);
  assert.deepEqual(retry.record.items.slice(0,items.length),items);
  const q=retry.record.items.at(-1);assert.equal(q.year,9);assert.equal(q.purpose,'missing-credit');
  assert.ok(!items.some(p=>p.concept===q.concept));
  f.state.formalAttemptLog.push(f.event(q,{at:v3Today+'T11:30:00Z'}));
  assert.equal(f.score().complete,true);assert.equal(f.score().progress,30);
  assert.equal(f.task.progress,18);assert.equal(f.state.daily[0].progress,7);
 }
});

test('vocabulary allocation rejects an unrenderable first variant while preserving its lexical history',()=>{
 const f=fixedVocabFixture();
 const pool=f.pool.map(p=>({...p,question:{id:p.questionId,topicId:p.topicId,format:'typed_exact',formal:true,prompt:'Translate the word',stimulus:{text:'word'},answer:{accepted:['correct']}}}));
 pool[0].question.stimulus.diagram={src:'unrendered.svg'};
 const p=f.prepare({pool});assert.equal(p.eligible,true);
 assert.ok(!p.record.items.some(q=>q.questionId===pool[0].questionId));
 assert.ok(p.record.items.some(q=>q.concept===pool[0].concept&&q.questionId!==pool[0].questionId)||
    p.record.items.filter(q=>q.year===8&&q.purpose==='missing-credit').length===20);
 const corrupted=pool.map(p=>({...p,question:{...p.question,status:'preview'}}));
 assert.equal(f.prepare({pool:corrupted}).eligible,false);
});


import {V3_RECOVERY_PLAN_KEYS,exportV3RecoveryPlans,stageV3RecoveryPlanRestore} from '../assets/daily-v3-recovery-backup-20261206.js';
test('full Recovery backup carries all four fixed plan maps and merges append-only records without deleting newer allocations',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const base={version:1,date:v3Date,createdOn:v3Today,createdAt:v3Today+'T09:00:00Z'};
 const [p,d,v,m]=V3_RECOVERY_PLAN_KEYS;
 const q={questionId:'first'},more={questionId:'fresh',allocatedAt:v3Today+'T10:00:00Z'};
 const pinned={...base,taskId:'languages-standard',allocation:{items:[q]}};
 const dynamic={...base,taskId:'year9-light',allocation:{items:[q]}};
 const vocab={...base,subject:'french',items:[q]};
 const maths={...base,originalQuestionIds:[],assignment:Array.from({length:10},(_,i)=>['m'+i,'A']),extra:Array.from({length:5},(_,i)=>({questionId:'extra'+i,key:'A'}))};
 for(const [k,id,r] of [[p,v3Date+'|languages-standard',pinned],[d,v3Date+'|year9-light',dynamic],[v,v3Date+'|french',vocab],[m,v3Date,maths]])storage.setItem(k,JSON.stringify({[id]:r}));
 const backup=exportV3RecoveryPlans(storage);
 assert.equal(Object.keys(backup.plans).length,4);
 const newer={...pinned,allocation:{items:[q,more]}};
 storage.setItem(p,JSON.stringify({[v3Date+'|languages-standard']:newer}));
 const before=JSON.stringify([...data]);
 const staged=Object.fromEntries(stageV3RecoveryPlanRestore(storage,backup));
 assert.deepEqual(staged[p][v3Date+'|languages-standard'],newer);
 assert.deepEqual(staged[m][v3Date],maths);
 assert.deepEqual(stageV3RecoveryPlanRestore(storage,undefined),[]);
 assert.equal(JSON.stringify([...data]),before);
 const blank={getItem:()=>null};
 const expectedRestore={...backup.plans};
 if(Object.hasOwn(backup,'frenchReassessment')){
  assert.deepEqual(backup.frenchReassessment,{});
  expectedRestore['lux-french-separate-reassessment-v1']=backup.frenchReassessment;
 }
 assert.deepEqual(Object.fromEntries(stageV3RecoveryPlanRestore(blank,backup)),expectedRestore);
 const conflict=JSON.parse(JSON.stringify(backup));conflict.plans[p][v3Date+'|languages-standard'].allocation.items[0].questionId='different';
 assert.throws(()=>stageV3RecoveryPlanRestore(storage,conflict),/Conflicting Recovery/);
 assert.equal(JSON.stringify([...data]),before);
 data.set(v,'{bad');
 assert.throws(()=>exportV3RecoveryPlans(storage));
 assert.throws(()=>stageV3RecoveryPlanRestore(storage,backup));
});


import {backupDailyPlanReady,assertFullProgressBackup} from '../assets/full-progress-backup-guard-20261023.js';
import {prepareLatest30DayExport} from '../assets/latest-30-day-export-20261023.js';
import {assessImport,mergeImportProgress} from '../assets/backup-import-safety-20261023.js';
test('full V3 backup accepts eleven dated tasks and includes IndexedDB-only Recovery evidence without passing incomplete Maths',async()=>{
 const today='2026-12-07',date='2026-12-06';
 const ids=['french-vocab','latin-vocab','languages-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light','maths-daily'];
 const daily=ids.map(id=>({id,planDate:today,dailyV3:true,target:id.includes('vocab')?30:10,progress:0,done:false}));
 daily.at(-1).progress=10; // Progress alone does not pass Maths.
 const live={today,daily,xp:100,dailyLog:{[today]:{date:today,tasks:daily,done:0,total:11,complete:false}},dailyCompleteAwarded:{},dailyVocabByDay:{},formalAttemptLog:[]};
 const entry={questionId:'saved-recovery-only',attemptId:'maths-recovery:'+date+':saved-recovery-only',day:today,recoveryFor:date,
  subject:'maths',year:9,dailyTaskId:'maths-daily',at:today+'T09:00:00Z',correct:true,formal:true,repair:false,bankVersion:'higher-150-20261129',selectedOptionId:'A'};
 const before=JSON.stringify(live);
 const payload=JSON.parse(await prepareLatest30DayExport(()=>live,()=>JSON.stringify({app:'lux-scholar-garden',state:live}),{storage:null,readJournal:async()=>[entry]}));
 assert.equal(backupDailyPlanReady(payload.state),true);
 assert.equal(assertFullProgressBackup(payload,live),true);
 assert.equal(payload.state.daily.length,11);assert.equal(payload.state.daily.at(-1).done,false);
 assert.equal(payload.recent30Days.days.at(-1).total,11);assert.equal(payload.recent30Days.days.at(-1).done,0);
 assert.ok(payload.state.formalAttemptLog.some(e=>e.attemptId===entry.attemptId));
 assert.equal(assessImport(payload,live).legacy,false);
 assert.equal(JSON.stringify(live),before);
 const old={...payload,state:{...live,daily:daily.slice(0,10).map(t=>({...t,dailyV3:false}))}};
 const imported=mergeImportProgress(old,live,(a,b)=>({...b,...a}));
 assert.equal(imported.backup.state.daily.length,11);
 assert.equal(backupDailyPlanReady({...live,daily:daily.slice(0,10)}),false);
});


import {combineProtectedFirstAnswers,firstAnswerBackup,readFirstAnswerBackup,mergeProtectedIntoHistory} from '../assets/recovery-first-answer-backup-20261206.js';
test('protected first-answer backup rejects conflicting marks and keeps first answers across a partial restore',()=>{
 const day='2026-12-07',date='2026-12-06';
 const q={attemptId:'maths-recovery:'+date+':q1',questionId:'q1',day,at:day+'T09:00:00Z',recoveryFor:date,subject:'maths',year:9,dailyTaskId:'maths-daily',bankVersion:'higher-150-20261129',selectedOptionId:'B',correct:false,formal:true,repair:false};
 const newMark={...q,attemptId:'maths-recovery-extra:'+date+':q2',questionId:'q2',correct:true,selectedOptionId:'C'};
 const pinned={attemptId:'v3-pinned-recovery:'+date+':french-vocab:q3',questionId:'q3',day,at:day+'T10:00:00Z',recoveryFor:date,subject:'french',year:8,dailyTaskId:'french-vocab',topicId:'fr-y8-s05',mode:'y8vocab',vocabConcept:'french-y8-vocab-word',correct:false,formal:true};
 const ordinary={attemptId:'ordinary',questionId:'q4',at:day+'T08:00:00Z',correct:true};
 const before=JSON.stringify([q,newMark,pinned,ordinary]);
 const backup=firstAnswerBackup([q,pinned,ordinary]);
 assert.equal(backup.answers.length,2);
 const recovered=mergeProtectedIntoHistory([ordinary,newMark],readFirstAnswerBackup(backup));
 assert.equal(recovered.length,4);assert.equal(recovered.find(e=>e.attemptId===q.attemptId).correct,false);
 assert.equal(combineProtectedFirstAnswers([q],[{...q,hintUsed:false,assisted:false,scaffolded:false,id:q.attemptId}]).length,1);
 assert.throws(()=>combineProtectedFirstAnswers([q],[{...q,correct:true,selectedOptionId:'A'}]),/Conflicting first answer/);
 assert.throws(()=>readFirstAnswerBackup({version:1,answers:[ordinary]}),/Invalid first-answer backup/);
 assert.equal(JSON.stringify([q,newMark,pinned,ordinary]),before);
});


import {reservedAcademicRecoveryItems,academicRecoveryReservationConflict} from '../assets/recovery-cross-plan-reservations-20261206.js';
test('pinned and dynamic recovery prefer disjoint concepts in either order; unrelated plans cannot award credit',()=>{
 for(const dynamicFirst of [true,false]){
  const p=fixedRecoveryFixture(),d=realPracticeRecoveryFixture('year9-light','chem-y9-c7','standard');
  // Use the same real approved chemistry topic for both historical tasks.
  const entry=d.topic,groups=entry.concepts.slice(0,10);
  Object.assign(p.task,{assignedSubject:entry.subject,assignedYear:9,assignedTopic:entry.topicId,
   approvedQuestionIds:groups.map(g=>g.ids[0]),approvedConceptByQuestion:Object.fromEntries(groups.map(g=>[g.ids[0],g.conceptId]))});
  const state={...p.state,daily:[],dailyLog:{[v3Date]:{date:v3Date,tasks:[p.task,d.task]}}};
  const pinnedInput={...p.input,state},dynamicInput={...d.input,state,storage:p.storage};
  const preparePinned=()=>preparePinnedV3Recovery({...pinnedInput,now:v3Today+'T09:00:00Z'});
  const prepareDynamic=()=>prepareV3PracticeRecovery(dynamicInput);
  const first=dynamicFirst?prepareDynamic():preparePinned(),second=dynamicFirst?preparePinned():prepareDynamic();
  assert.equal(first.eligible,true);assert.equal(second.eligible,true);
  assert.equal(academicRecoveryReservationConflict(first.record.allocation.items,second.record.allocation.items),false);
  assert.equal(first.record.allocation.items.length+second.record.allocation.items.length,25);
  const originalPinned=dynamicFirst?second:first;
  const pinnedBefore=p.data.get(V3_PINNED_RECOVERY_KEY),dynamicBefore=p.data.get(V3_PRACTICE_RECOVERY_KEY);
  assert.equal(scorePinnedV3Recovery(pinnedInput).eligible,true);
  assert.equal(scorePinnedV3Recovery(pinnedInput).recoveryCorrect,0);
  assert.equal(scoreV3PracticeRecovery(dynamicInput).eligible,true);
  assert.equal(scoreV3PracticeRecovery(dynamicInput).recoveryCorrect,0);
  assert.equal(p.data.get(V3_PINNED_RECOVERY_KEY),pinnedBefore);
  assert.equal(p.data.get(V3_PRACTICE_RECOVERY_KEY),dynamicBefore);
 }
});
test('academic recovery reservation checks adjacent dates and malformed plans without writing',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null};
 const item={questionId:'x',conceptId:'c'};
 const record={date:v3Date,taskId:'year9-light',allocation:{items:[item]}};
 data.set(V3_PRACTICE_RECOVERY_KEY,JSON.stringify({[v3Date+'|year9-light']:record}));
 assert.deepEqual(reservedAcademicRecoveryItems({storage,date:'2026-12-07',taskId:'y8-standard-b',ownKey:V3_PINNED_RECOVERY_KEY}),[item]);
 assert.equal(academicRecoveryReservationConflict([{questionId:'alternate-x',conceptId:'c'}],[item]),true);
 assert.deepEqual(reservedAcademicRecoveryItems({storage,date:'2026-12-10',taskId:'y8-standard-b',ownKey:V3_PINNED_RECOVERY_KEY}),[]);
 data.set(V3_PRACTICE_RECOVERY_KEY,'{bad');
 assert.throws(()=>reservedAcademicRecoveryItems({storage,date:v3Date,taskId:'y8-standard-b',ownKey:V3_PINNED_RECOVERY_KEY}));
});


import {currentDailyRecoveryReservations,dailyQuestionReserved,dailySubmissionReservation,replaceReservedDailySlot,withV3RecoveryWriteLock,V3_RECOVERY_WRITE_LOCK} from '../assets/recovery-cross-plan-reservations-20261206.js';
import {buildDailyV3,V3_TASK_SPEC,V3_APPROVED} from '../assets/daily-tasks-v3-20261122.js';
test('fresh V3 Daily avoids active academic Recovery reservations but leaves saved current assignments intact',()=>{
 const today='2026-12-07',date='2026-12-06';
 const topic=V3_APPROVED.year9Standard.find(t=>t.concepts.length>=20),group=topic.concepts[0];
 const storage={getItem:k=>k===V3_PINNED_RECOVERY_KEY?JSON.stringify({[date+'|y8-standard-b']:{
   date,createdOn:today,taskId:'y8-standard-b',allocation:{items:[{questionId:group.ids[0],conceptId:group.conceptId}]}
 }}):null};
 const holds=currentDailyRecoveryReservations(storage,today);
 assert.equal(holds.ready,true);assert.equal(dailyQuestionReserved({id:'alternate',conceptId:group.conceptId},holds),true);
 const legacy=V3_TASK_SPEC.map(([id,target])=>({id,target,progress:0,done:false}));
 const state={today,daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[],reviews:{}};
 const manifest={...V3_APPROVED,year9Standard:[topic],year9Due:[]};
 const before=JSON.stringify(state);
 const fresh=buildDailyV3(state,legacy,manifest,{recoveryReservations:holds});
 const task=fresh.find(t=>t.id==='y8-standard-b');
 assert.equal(task.supplyBlocked===true,false);assert.equal(task.approvedQuestionIds.length,10);
 assert.ok(!Object.values(task.approvedConceptByQuestion).includes(group.conceptId));
 assert.equal(JSON.stringify(state),before);
 const saved=buildDailyV3(state,legacy,manifest);
 const prior=saved.find(t=>t.id==='y8-standard-b');
 assert.ok(Object.values(prior.approvedConceptByQuestion).includes(group.conceptId));
 const again=buildDailyV3({...state,daily:saved},legacy,manifest,{recoveryReservations:holds});
 assert.deepEqual(again.find(t=>t.id==='y8-standard-b').approvedQuestionIds,prior.approvedQuestionIds);
 const corrupt=currentDailyRecoveryReservations({getItem:()=>'{bad'},today);
 assert.equal(corrupt.ready,false);
 const blocked=buildDailyV3(state,legacy,manifest,{recoveryReservations:corrupt});
 assert.equal(blocked.find(t=>t.id==='y8-standard-b').supplyBlocked,true);
 assert.equal(blocked.length,11);
});
test('fresh Daily Vocabulary excludes all directions of an active Recovery lexical concept, without altering evidence pool',()=>{
 const today='2026-12-07',date='2026-12-06',subject='latin';
 const args={subject,year9Items:year9DailyVocabulary(subject),day:today};
 const pool=selectDailyVocabulary({...args,evidencePoolOnly:true});
 const first=selectDailyVocabulary(args);
 assert.equal(first.length,30);
 const held=first.find(q=>q._dailyYear9===true),concept=held._vocabConcept;
 const storage={getItem:k=>k==='lux-v3-vocab-recovery-plans-v1'?JSON.stringify({[date+'|latin']:{date,createdOn:today,subject,items:[{questionId:held.id,concept}]}}):null};
 const holds=currentDailyRecoveryReservations(storage,today);
 const selected=selectDailyVocabulary({...args,recoveryReservations:holds});
 assert.equal(selected.length,30);assert.ok(selected.every(q=>q._vocabConcept!==concept));
 assert.equal(selected.filter(q=>q._dailyYear9).length,10);
 assert.equal(selected.filter(q=>q._dailyYear8).length,20);
 assert.deepEqual(selectDailyVocabulary({...args,evidencePoolOnly:true,recoveryReservations:holds}),pool);
 assert.equal(currentDailyRecoveryReservations(storage,'2026-12-10').vocab.size,0);
 assert.equal(selectDailyVocabulary({...args,recoveryReservations:currentDailyRecoveryReservations({getItem:()=>'{bad'},today)}).length,0);
});


test('overlapping Maths Recovery still rejects a conflicting original assignment',()=>{
 const f=fixedMathsRecoveryFixture(),p=f.prepare();assert.equal(p.eligible,true);
 const adjacent=new Set();
 for(let n=-2;n<=3;n++){
  const d=new Date(Date.parse(v3Date+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
  for(const [id] of releasedMathsAssignment(d))adjacent.add(id);
 }
 assert.ok(p.record.extra.every(q=>!adjacent.has(q.questionId)));
 const otherDate='2026-12-05',otherAssignment=p.record.assignment;
 const stored=JSON.parse(f.data.get(MATHS_RECOVERY_KEY));
 stored[otherDate]={...p.record,date:otherDate,assignment:otherAssignment,extra:p.record.extra};
 f.data.set(MATHS_RECOVERY_KEY,JSON.stringify(stored));
 assert.equal(f.score().reason,'conflicting-maths-recovery-reservation');
 assert.equal(f.prepare().reason,'conflicting-maths-recovery-reservation');
});

test('dynamic Recovery retry excludes a reserved concept even if another ledger uses a different question ID',()=>{
 const f=realPracticeRecoveryFixture('year9-light','chem-y9-c7','standard'),created=f.prepare();
 assert.equal(created.eligible,true);
 const items=created.record.allocation.items;
 f.state.formalAttemptLog=items.map((q,i)=>f.event(q,{correct:i!==0&&i!==1}));
 assert.equal(f.score().exhausted,true);
 const reserved=f.topic.concepts.find(g=>!items.some(q=>q.conceptId===g.conceptId));
 assert.ok(reserved);
 const hold={date:v3Date,taskId:'y8-standard-b',allocation:{items:[{
  questionId:'other-approved-catalog-variant',conceptId:reserved.conceptId
 }]}};
 f.data.set(V3_PINNED_RECOVERY_KEY,JSON.stringify({[v3Date+'|y8-standard-b']:hold}));
 const before=JSON.stringify(f.state);
 const retry=extendV3PracticeRecovery({...f.input,now:v3Today+'T11:00:00Z'});
 assert.equal(retry.eligible,true);assert.equal(retry.added,2);
 assert.deepEqual(retry.record.allocation.items.slice(0,items.length),items);
 assert.ok(retry.record.allocation.items.every(q=>q.conceptId!==reserved.conceptId));
 assert.equal(f.score().eligible,true);
 assert.equal(JSON.stringify(f.state),before);
});

test('both academic retry paths keep their own plan when an unrelated reservation changes',()=>{
 for(const pinned of [false,true]){
  const f=pinned?fixedRecoveryFixture(true):realPracticeRecoveryFixture('year9-light','chem-y9-c7','standard');
  const created=f.prepare();assert.equal(created.eligible,true);
  const items=created.record.allocation.items;
  f.state.formalAttemptLog=items.map((q,i)=>f.event(q,{correct:i!==0}));
  assert.equal(f.score().exhausted,true);
  const own=pinned?V3_PINNED_RECOVERY_KEY:V3_PRACTICE_RECOVERY_KEY;
  const other=pinned?V3_PRACTICE_RECOVERY_KEY:V3_PINNED_RECOVERY_KEY;
  const original=f.data.get(own);let reads=0,writes=0;
  const storage={getItem:k=>{
   if(k===other&&++reads>=3)return '{malformed';
   return f.storage.getItem(k);
  },setItem:(k,v)=>{writes++;f.storage.setItem(k,v)}};
  const retry=(pinned?extendPinnedV3Recovery:extendV3PracticeRecovery)({...f.input,storage,now:v3Today+'T11:00:00Z'});
  assert.equal(retry.eligible,true,retry.reason);
  assert.equal(retry.added,1);assert.equal(writes,1);
  assert.deepEqual(retry.record.allocation.items.slice(0,items.length),items);
 }
});

test('resumed academic allocations accept independent shared supply without rewriting',()=>{
 for(const pinned of [true,false]){
  const f=pinned?fixedRecoveryFixture(true):realPracticeRecoveryFixture('year9-light','chem-y9-c7','standard');
  const created=f.prepare();assert.equal(created.eligible,true);
  const own=pinned?V3_PINNED_RECOVERY_KEY:V3_PRACTICE_RECOVERY_KEY;
  const other=pinned?V3_PRACTICE_RECOVERY_KEY:V3_PINNED_RECOVERY_KEY;
  const hold={date:v3Date,taskId:'other-task',allocation:{items:[created.record.allocation.items[0]]}};
  f.data.set(other,JSON.stringify({[v3Date+'|other-task']:hold}));
  const before=f.data.get(own);
  assert.equal(f.prepare().eligible,true);
  assert.equal(f.data.get(own),before);
 }
});
test('fresh and retry academic plans do not overwrite a changed same-ledger map observed before write',()=>{
 for(const pinned of [true,false])for(const retry of [false,true]){
  const f=pinned?fixedRecoveryFixture(true):realPracticeRecoveryFixture('year9-light','chem-y9-c7','standard');
  const own=pinned?V3_PINNED_RECOVERY_KEY:V3_PRACTICE_RECOVERY_KEY;
  if(retry){
   const p=f.prepare();assert.equal(p.eligible,true);
   f.state.formalAttemptLog=p.record.allocation.items.map((q,i)=>f.event(q,{correct:i!==0}));
   assert.equal(f.score().exhausted,true);
  }
  const before=f.data.get(own),base=JSON.parse(before||'{}');
  // Another tab inserts an unrelated dated reservation after the initial map read.
  const other={date:'2026-12-05',taskId:'other-task',allocation:{items:[{questionId:'unrelated-id',conceptId:'unrelated-concept'}]}};
  const changed=JSON.stringify({...base,['2026-12-05|other-task']:other});
  let reads=0,writes=0;
  const storage={getItem:k=>{
   if(k===own&&++reads>=2)f.data.set(own,changed);
   return f.storage.getItem(k);
  },setItem:(k,v)=>{writes++;f.storage.setItem(k,v)}};
  const action=retry?(pinned?extendPinnedV3Recovery:extendV3PracticeRecovery):(pinned?preparePinnedV3Recovery:prepareV3PracticeRecovery);
  // For retry, the score reads the map before extension captures it; simulate a later change.
  if(retry)reads=-2;
  const out=action({...f.input,storage,now:v3Today+'T11:00:00Z'});
  assert.equal(out.reason,'plan-changed-reopen');
  assert.equal(writes,0);assert.equal(f.data.get(own),changed);
 }
});

test('open V3 Daily session can submit its own sitting despite independent Recovery plans, without changing drafts or evidence',()=>{
 const day='2026-12-07',date='2026-12-06',taskId='y8-standard-b',data=new Map();
 const storage={getItem:k=>data.get(k)??null,setItem(){throw Error('read-only check')}};
 const state={daily:[{id:taskId,planDate:day,dailyV3:true}],formalAttemptLog:[{questionId:'earlier-checked'}]};
 const question={id:'q2@variant',conceptId:'concept-2'},input={storage,day,taskId,state,question};
 const before=JSON.stringify(state);
 assert.equal(dailySubmissionReservation(input).allowed,true);
 data.set(V3_PINNED_RECOVERY_KEY,JSON.stringify({[date+'|due-review']:{date,createdOn:day,taskId:'due-review',allocation:{items:[{questionId:'q2',conceptId:'concept-2'}]}}}));
 assert.equal(dailySubmissionReservation(input).allowed,true);
 assert.equal(dailySubmissionReservation({...input,question:{id:'different',conceptId:'concept-2'}}).allowed,true);
 assert.equal(dailySubmissionReservation({...input,question:{id:'unused',conceptId:'unused'}}).allowed,true);
 assert.equal(dailySubmissionReservation({...input,recovery:true}).allowed,true);
 assert.equal(dailySubmissionReservation({...input,state:{daily:[{id:taskId,planDate:day,dailyV3:false}]}}).allowed,true);
 assert.equal(JSON.stringify(state),before);
 data.set(V3_PINNED_RECOVERY_KEY,'{bad');
 assert.equal(dailySubmissionReservation(input).allowed,true);
 assert.equal(dailySubmissionReservation({...input,question:{...question,_repair:true}}).allowed,true);
 data.delete(V3_PINNED_RECOVERY_KEY);
 data.set('lux-v3-vocab-recovery-plans-v1',JSON.stringify({[date+'|latin']:{date,createdOn:day,subject:'latin',items:[{questionId:'latin-other-direction',concept:'word-1'}]}}));
 assert.equal(dailySubmissionReservation({...input,question:{id:'latin-current',_vocabConcept:'word-1'}}).allowed,true);
 assert.equal(JSON.stringify(state),before);
});

test('unchecked adaptive Daily keeps its exact issued question despite other assignments',()=>{
 const day='2026-12-07',date='2026-12-06',taskId='year9-light',data=new Map();
 const storage={getItem:k=>data.get(k)??null,setItem(){throw Error('read-only')}};
 const topic={topicId:'topic',subject:'chemistry',year:9,concepts:[
  {conceptId:'a',ids:['q1','q1alt']},{conceptId:'b',ids:['q2']},{conceptId:'c',ids:['q3']},
  {conceptId:'d',ids:['q4']},{conceptId:'e',ids:['q5']} ]};
 const q=id=>({id,topicId:'topic',formal:true,answer:{correct:'a'}});
 const base=[q('q1'),q('q2')],state={daily:[{id:taskId,planDate:day,dailyV3:true,assignedSubject:'chemistry',assignedYear:9,assignedTopic:'topic'}],
  formalAttemptLog:[{questionId:'q3',day,formal:true}]};
 const sessionLog=[{questionId:'q1',correct:true}],before=JSON.stringify({base,state,sessionLog});
 data.set(V3_PINNED_RECOVERY_KEY,JSON.stringify({[date+'|due-review']:{date,createdOn:day,taskId:'due-review',allocation:{items:[
  {questionId:'q2',conceptId:'b'},{questionId:'q4',conceptId:'d'}]}}}));
 const input={storage,day,taskId,state,base,question:base[1],sessionLog,approvedTopics:[topic],
  candidates:[q('q1alt'),q('q3'),q('q4'),q('unknown'),{...q('q5'),topicId:'other'},q('q5')]};
 const result=replaceReservedDailySlot(input);
 assert.equal(result.replaced,false);assert.equal(result.reason,'no-longer-reserved');assert.equal(JSON.stringify({base,state,sessionLog}),before);
 assert.equal(replaceReservedDailySlot({...input,checked:true}).replaced,false);
 assert.equal(replaceReservedDailySlot({...input,sessionLog:[...sessionLog,{questionId:'q2'}]}).replaced,false);
 assert.equal(replaceReservedDailySlot({...input,state:{...state,daily:[{...state.daily[0],approvedQuestionIds:['q1','q2']}]}}).reason,'pinned-assignment');
 assert.equal(replaceReservedDailySlot({...input,candidates:input.candidates.slice(0,-1)}).replaced,false);
 data.set(V3_PINNED_RECOVERY_KEY,'{bad');
 assert.equal(replaceReservedDailySlot(input).replaced,false);
});
test('unchecked vocabulary keeps its exact issued word and lexical quota',()=>{
 const day='2026-12-07',date='2026-12-06',taskId='latin-vocab';
 const storage={getItem:k=>k==='lux-v3-vocab-recovery-plans-v1'?JSON.stringify({[date+'|latin']:{date,createdOn:day,subject:'latin',items:[{questionId:'q2',concept:'b'}]}}):null};
 const q=(id,concept,year=8)=>({id,_dailyVocab:'latin',_vocabConcept:concept,_dailyYear8:year===8,_dailyYear9:year===9,formal:true,answer:{exact:'x'}});
 const base=[q('q1','a'),q('q2','b',9)],state={daily:[{id:taskId,planDate:day,dailyV3:true}]};
 const input={storage,day,taskId,state,base,question:base[1],sessionLog:[{questionId:'q1'}],
  candidates:[q('q3','c'),q('q4','a',9),q('q5','b',9),q('q6','d',9)]};
 const result=replaceReservedDailySlot(input);
 assert.equal(result.replaced,false);assert.equal(base[1]._dailyYear9,true);assert.equal(replaceReservedDailySlot({...input,candidates:input.candidates.slice(0,-1)}).replaced,false);
});

test('shared Recovery write lock fails closed when busy or unsupported and releases on failure',async()=>{
 let busy=false,entered=0,release,started;
 const ready=new Promise(resolve=>{started=resolve});
 const locks={async request(name,options,cb){
  assert.equal(name,V3_RECOVERY_WRITE_LOCK);
  assert.equal(options.mode,'exclusive');assert.equal(options.ifAvailable,true);
  if(busy)return cb(null);
  busy=true;try{return await cb({name})}finally{busy=false}
 }};
 const first=withV3RecoveryWriteLock(async()=>{
  entered++;await new Promise(resolve=>{release=resolve;started()});return {eligible:true};
 },locks);
 await ready;
 const blocked=await withV3RecoveryWriteLock(()=>{entered++;return {eligible:true}},locks);
 assert.equal(blocked.reason,'recovery-write-busy');assert.equal(entered,1);
 release();assert.equal((await first).eligible,true);
 assert.equal((await withV3RecoveryWriteLock(()=>{entered++;return {eligible:true}},locks)).eligible,true);
 assert.equal(entered,2);
 assert.equal((await withV3RecoveryWriteLock(()=>{entered++},null)).reason,'recovery-write-lock-unavailable');
 assert.equal((await withV3RecoveryWriteLock(()=>{entered++},{request(){throw Error('not supported')}})).reason,'recovery-write-lock-unavailable');
 await assert.rejects(withV3RecoveryWriteLock(()=>{throw Error('write failed')},locks),/write failed/);
 assert.equal((await withV3RecoveryWriteLock(()=>({eligible:true}),locks)).eligible,true);
 assert.equal(entered,2);
});

import {approve as approveOutage} from '../assets/recovery-policy.js';
test('outage approval preserves existing first answers and extends the window without adding extras',()=>receiptFixture(()=>{
 const previous=fixedMathsRecoveryFixture();
 previous.task.progress=4;
 previous.state.formalAttemptLog=Array.from({length:5},(_,i)=>previous.event(i,{original:true,wrong:i===0}));
 const saved=previous.prepare().record;
 const before=JSON.stringify(previous.state);
 assert.equal(saved.extra.length,0);
 approveOutage(v3Date,'extend',Date.parse(v3Today+'T10:00:00Z'));
 assert.deepEqual(previous.prepare().record,saved);
 assert.equal(previous.score().remainingItems.length,5);
 assert.equal(JSON.stringify(previous.state),before);
 const fresh=fixedMathsRecoveryFixture().prepare();
 assert.equal(fresh.eligible,true,fresh.reason);assert.equal(fresh.record.extra.length,0);
 for(const language of ['latin','french']){
  const f=fixedVocabFixture(language),made=f.prepare();
  assert.equal(made.eligible,true,made.reason);
  assert.equal(made.record.items.length,30);
  assert.equal(f.score().complete,false);
  assert.deepEqual(f.prepare().record,made.record);
 }
 for(const split of [true,false]){
  const p=pinnedRecoveryPlanFixture(split).run();
  assert.equal(p.eligible,true,p.reason);assert.equal(p.items.length,10);
 }
 const f=realPracticeRecoveryFixture('y8-standard-a','la-y8-perfect-cues','standard');
 const p=f.prepare();assert.equal(p.eligible,true,p.reason);
 assert.equal(p.record.allocation.items.length,10);
 assert.equal(f.score().complete,false);
 assert.equal(f.state.xp,100);assert.equal(f.state.mp,20);
}));
