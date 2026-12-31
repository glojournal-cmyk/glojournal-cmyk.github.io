import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyMathDailyAssignment,makeVerifiedMathsSubmission} from '../assets/math-study/daily-v31-formal-submission.js';
import {mathsEvidence} from '../assets/daily-tasks-v3-20261122.js';
const day='2026-11-23';
const topics=['math-y9-indices','math-y9-standard-form','math-y9-changing-subject',
 'math-y9-straight-line-graphs','math-y9-simultaneous-equations'];
const grades=['G7','G7','G7','G7','G8','G8','G8','G8','G8-9','G8-9'];
const questions=grades.map((grade,i)=>({
 id:'qa-validated-'+i,year:9,subject:'maths',topicId:topics[Math.floor(i/2)],
 difficultyTarget:grade,academicQA:'approved',taughtVerified:true,
 mathDailyEnabled:true,renderRequired:true,templateId:'independent-concept-'+i,
 conceptFamilyId:'independent-concept-'+i,
 conceptFamilyEvidence:'synthetic semantic family evidence',
 conceptFamilyReviewer:'synthetic reviewer',
 correctOptionId:'B',sourceRef:'synthetic teacher handout',
 qaReviewer:'synthetic independent academic QA',mathsChecker:'synthetic calculus checker',
 options:['A','B','C','D','E','F'].map(x=>({id:x,latex:String(x.charCodeAt(0)),misconception:x==='B'?'':'synthetic error mechanism'}))
}));
const task={id:'maths-daily',planDate:day,dailyV3:true,supplyBlocked:false,
  assignedSubject:'maths',assignedYear:9,
  approvedQuestionIds:questions.map(q=>q.id),
  approvedConceptByQuestion:Object.fromEntries(questions.map(q=>[q.id,q.conceptFamilyId])), 
  approvedCorrectOptionByQuestion:Object.fromEntries(questions.map(q=>[q.id,q.correctOptionId]))};
const args={day,task,approvedQuestions:questions,questionId:questions[0].id,
  selectedOptionId:'A',submittedAt:'2026-11-23T12:00:00.000Z'};
test('ten signed questions 4/4/2, exactly two in each taught topic, A-F and per-distractor rationale',()=>{
 const v=verifyMathDailyAssignment(task,questions,day);
 assert.equal(v.valid,true,v.issues.join(';'));
 assert.equal(v.questions.length,10);
});
test('one wrong first formal submission is kept wrong, repeats can never rewrite it',()=>{
 const wrong=makeVerifiedMathsSubmission(args);
 assert.equal(wrong.accepted,true);
 assert.equal(wrong.formalAttempt.correct,false);
 assert.equal(wrong.formalAttempt.dailyTaskId,'maths-daily');
 assert.equal(wrong.formalAttempt.bankVersion,'maths-v31-formal-20261122');
 const repeat=makeVerifiedMathsSubmission({...args,selectedOptionId:'B',priorAttempts:[wrong.formalAttempt]});
 assert.equal(repeat.accepted,false);
 assert.ok(repeat.reasons.includes('already-submitted-first-attempt'));
 assert.equal(wrong.formalAttempt.selectedOptionId,'A');
});
test('correct option B is computed by the immutable key, not a caller-supplied correct:true',()=>{
 const marked=makeVerifiedMathsSubmission({...args,selectedOptionId:'B'});
 assert.equal(marked.accepted,true);assert.equal(marked.formalAttempt.correct,true);
 assert.equal(Object.hasOwn(marked,'xp'),false);
});
test('wrong day, unassigned ID, Recovery, hint, assisted answer or bad choice must never pass',()=>{
 for(const change of [
  {day:'2026-11-24'},{submittedAt:'2026-11-24T12:00:00Z'},
  {questionId:'fabricated'},{selectedOptionId:'G'},{recoveryFor:'2026-11-22'},
  {assisted:true},{hintUsed:true},{scaffolded:true}
 ])assert.equal(makeVerifiedMathsSubmission({...args,...change}).accepted,false,JSON.stringify(change));
});
test('a submitted timestamp must be real ISO and match London task date, including BST midnight',()=>{
 for(const stamp of [
   '2026-11-23-not-a-timestamp','2026-11-23T99:00:00Z',
   '2026-11-23T12:00:00','2026-11-23T12:00:00.000Zextra',
   '2026-11-23T12:00:00+99:00'
 ])assert.equal(makeVerifiedMathsSubmission({...args,submittedAt:stamp}).accepted,false,stamp);
 const summerDay='2026-07-01';
 const summerTask={...task,planDate:summerDay};
 const summer={...args,day:summerDay,task:summerTask};
 // A 30 June UTC instant is already 1 July in Britain in the summer.
 for(const stamp of ['2026-06-30T23:30:00.000Z','2026-07-01T00:30:00+01:00'])
  assert.equal(makeVerifiedMathsSubmission({...summer,submittedAt:stamp}).accepted,true,stamp);
 // But 1 July 23:30Z is 2 July in British Summer Time.
 assert.equal(makeVerifiedMathsSubmission({...summer,submittedAt:'2026-07-01T23:30:00.000Z'}).accepted,false);
});

test('source self-reported maths correctness never substitutes for reviewer/teacher signoffs',()=>{
 const pending=questions.map(q=>({...q,academicQA:'pending'}));
 assert.equal(verifyMathDailyAssignment(task,pending,day).valid,false);
 const missing=questions.map(q=>({...q,mathsChecker:''}));
 assert.equal(verifyMathDailyAssignment(task,missing,day).valid,false);
 const misconception=questions.map(q=>({...q,options:q.options.map(o=>o.id==='A'?{...o,misconception:''}:o)}));
 assert.equal(verifyMathDailyAssignment(task,misconception,day).valid,false);
 const wrongKey={...task,approvedCorrectOptionByQuestion:{...task.approvedCorrectOptionByQuestion,[questions[0].id]:'A'}};
 assert.equal(verifyMathDailyAssignment(wrongKey,questions,day).valid,false);
});
test('different template labels cannot mint a second mark for an equivalent semantic concept',()=>{
 const duplicate=questions.map((q,i)=>i===1?{...q,conceptFamilyId:questions[0].conceptFamilyId}:q);
 const t={...task,approvedConceptByQuestion:Object.fromEntries(duplicate.map(q=>[q.id,q.conceptFamilyId]))};
 assert.equal(verifyMathDailyAssignment(t,duplicate,day).valid,false);
});

test('null/malformed task, bank and receipts never throw or grant student credit',()=>{
 assert.equal(verifyMathDailyAssignment(null,null,day).valid,false);
 assert.equal(makeVerifiedMathsSubmission({}).accepted,false);
 assert.equal(makeVerifiedMathsSubmission({...args,approvedQuestions:[]}).accepted,false);
});

test('dated Maths task compaction does not convert a finished failed 8/10 attempt to done',()=>{
 const wrapper=readFileSync('assets/index-BLVOhKhN.js','utf8');
 assert.ok(wrapper.includes("done: task.dailyV3===true && task.id==='maths-daily'"));
 assert.ok(wrapper.includes('? task.done===true : progress >= target'));
 // Scoring is still based on first formal keyed answers, not submitted count.
 const attempts=questions.map((q,i)=>({
   day,questionId:q.id,dailyTaskId:'maths-daily',subject:'maths',year:9,
   formal:true,correct:i<8,selectedOptionId:i<8?'B':'A',at:day+'T12:00:00Z'
 }));
 assert.equal(attempts.length,10);
 const failed=mathsEvidence(attempts,day,task);
 assert.equal(failed.submitted,10);
 assert.equal(failed.correct,8);
 assert.equal(failed.completed,false);
 const ninth=attempts.map((a,i)=>i===8?{...a,correct:true,selectedOptionId:'B'}:a);
 assert.equal(mathsEvidence(ninth,day,task).completed,true);
});

test('actual legacy recordAttempt must block Maths Daily BEFORE core XP or any persistence side-effect',()=>{
 const wrapper=readFileSync('assets/index-BLVOhKhN.js','utf8');
 const start=wrapper.indexOf('function patchedRecordAttempt(questionId, correct, subject, meta = {}) {');
 assert.ok(start>=0,'legacy wrapper must exist');
 const firstStateRead=wrapper.indexOf('  const before = store.getState();',start);
 const firstCore=wrapper.indexOf('  const result = originalRecordAttempt(',start);
 assert.ok(firstStateRead>start&&firstCore>firstStateRead,
   'the block must run before the first store read or XP-awarding core');
 const prefix=wrapper.slice(start,firstStateRead);
 assert.match(prefix,/maths-daily-requires-durable-verified-submission/);
 assert.match(prefix,/awarded:0,xp:0,mp:0/);
 // Execute the exact pre-XP function prefix against both route and metadata.
 // No Scholar store is provided, so any unsafe fallthrough would be exposed.
 const make=window=>new Function('window',prefix+
   '\nreturn {passedThrough:true};\n}\nreturn patchedRecordAttempt;')(window);
 const normal=make({location:{search:'?task=y8-standard-a'}});
 const mathsRoute=make({location:{search:'?task=maths-daily'}});
 const noWindow=make(undefined);
 for(const result of [
  mathsRoute('math-question',true,'maths',{}),
  normal('math-question',true,'maths',{progressionTask:'maths-daily'}),
  normal('math-question',true,'maths',{dailyTaskId:'maths-daily'}),
  noWindow('math-question',true,'maths',{progressionTask:'maths-daily'})
 ]){
  assert.equal(result.blocked,true);
  assert.equal(result.awarded,0);
  assert.equal(result.xp,0);
  assert.equal(result.mp,0);
 }
 assert.deepEqual(normal('other-question',true,'physics',{progressionTask:'y8-standard-a'}),
   {passedThrough:true});
 assert.deepEqual(normal('free-maths',true,'maths',{}),{passedThrough:true});
});

test('generic bumpDaily and legacy QuizSession cannot credit V3 evidence-owned tasks',()=>{
 const wrapper=readFileSync('assets/index-BLVOhKhN.js','utf8');
 const quiz=readFileSync('assets/quiz-session-rWAnuDVj.js','utf8');
 const helperStart=wrapper.indexOf('function v3EvidenceOwnedTask(task) {');
 const helperEnd=wrapper.indexOf('\nfunction patchedAward(',helperStart);
 const bumpStart=wrapper.indexOf('function patchedBumpDaily(taskId, increment=1) {');
 const bumpEnd=wrapper.indexOf('\nstore.setState({',bumpStart);
 assert.ok(helperStart>=0&&helperEnd>helperStart&&bumpStart>helperEnd&&bumpEnd>bumpStart);
 const calls=[];
 const state={daily:[
   {id:'maths-daily',assignedYear:9,dailyV3:true},
   {id:'languages-standard',assignedYear:8,dailyV3:true},
   {id:'y8-standard-b',assignedYear:9,dailyV3:true},
   {id:'due-review',assignedYear:9,dailyV3:true},
   {id:'y8-standard-a',assignedYear:8,dailyV3:true}
 ]};
 const store={getState:()=>state};
 const code=wrapper.slice(helperStart,helperEnd)+'\n'+wrapper.slice(bumpStart,bumpEnd)+
   '\nreturn patchedBumpDaily;';
 const bump=new Function('originalBumpDaily','store',code)(
   (id,n)=>{calls.push([id,n]);return 'legacy';},store);
 for(const id of ['maths-daily','languages-standard','y8-standard-b','due-review']){
   assert.equal(bump(id,1),null,'generic Daily bypass must block '+id);
 }
 assert.deepEqual(calls,[],'no signed V3 task enters the old generic counter');
 assert.equal(bump('y8-standard-a',1),'legacy');
 state.daily.find(t=>t.id==='y8-standard-b').assignedYear=8;
 state.daily.find(t=>t.id==='due-review').assignedYear=8;
 assert.equal(bump('y8-standard-b',1),'legacy','Year 8 Standard B remains operational');
 assert.equal(bump('due-review',1),'legacy','Year 8 Due Review remains operational');
 assert.deepEqual(calls,[['y8-standard-a',1],['y8-standard-b',1],['due-review',1]]);
 for(const token of ['c!==`maths-daily`','c!==`languages-standard`',
   'sessionYear===9&&[`y8-standard-b`,`due-review`]']){
   assert.ok(quiz.includes(token),'legacy quiz bypass: '+token);
 }
 assert.ok(wrapper.includes('(!v3EvidenceOwnedTask(task)||task.done===true)'),
   'all evidence-owned tasks must actually pass before full-day completion');
});

test('overall Daily Complete XP requires a verified pass of every evidence-owned V3 card',()=>{
 const wrapper=readFileSync('assets/index-BLVOhKhN.js','utf8');
 const helperStart=wrapper.indexOf('function v3EvidenceOwnedTask(task) {');
 const helperEnd=wrapper.indexOf('\nfunction patchedAward(',helperStart);
 const awardStart=wrapper.indexOf('function patchedAward(kind, options = {}) {');
 const awardEnd=wrapper.indexOf('  if (options?.amount != null || !(kind in STUDY_REWARD_XP))',awardStart);
 assert.ok(helperStart>=0&&helperEnd>helperStart&&awardStart>=0&&awardEnd>awardStart);
 const code=wrapper.slice(helperStart,helperEnd)+'\n'+wrapper.slice(awardStart,awardEnd)+
   '\nreturn {passedThrough:true};\n}\nreturn patchedAward;';
 const tasks=[
   {id:'maths-daily',assignedYear:9,dailyV3:true},
   {id:'languages-standard',assignedYear:8,dailyV3:true},
   {id:'y8-standard-b',assignedYear:9,dailyV3:true},
   {id:'due-review',assignedYear:9,dailyV3:true},
   // A partially restored V3-only card without a V3 marker is still not
   // permitted to claim a full-day award merely from raw progress.
   {id:'maths-daily',assignedYear:9},
   {id:'languages-standard',assignedYear:8}
 ];
 for(const task of tasks){
   const state={daily:[{...task,progress:10,target:10,done:false}],
     dailyCompleteAwarded:{[day]:true}};
   const store={getState:()=>state,setState:patch=>Object.assign(state,patch)};
   store.persist={batch:fn=>fn()};
   const award=new Function('store','todayKey','globalThis',code)(store,()=>day,{__luxPrimaryProgressCodec:{projecting:()=>true,commitProjection(){throw Error("unexpected nested transaction")}}});
   assert.equal(award('daily_complete',{}).awarded,0,'unpassed '+task.id);
   assert.equal(state.dailyCompleteAwarded[day],undefined,
     'unearned receipt must not consume the genuine later completion for '+task.id);
   state.daily[0].done=true;
   assert.deepEqual(award('daily_complete',{}),{passedThrough:true},
     'normal reward path remains after actual pass: '+task.id);
 }
});
test('actual Scholar recordAttempt wrapper persists the A-F selected answer and assistance/recovery flags',()=>{
 const wrapper=readFileSync('assets/index-BLVOhKhN.js','utf8');
 const idx=wrapper.indexOf('  const evidenceEntry={');
 assert.ok(idx>=0);
 const end=wrapper.indexOf('  // Persist a small, verified answer event',idx);
 assert.ok(end>idx,'end of first-answer evidence record must exist');
 const proof=wrapper.slice(idx,end);
 for(const token of [
   'selectedOptionId:', 'meta.selectedOptionId', 'assisted: meta.assisted===true',
   'hintUsed: meta.hintUsed===true','scaffolded: meta.scaffolded===true',
   'recoveryFor: inRecovery ? recoverDate : null'
 ])assert.ok(proof.includes(token),token);
 assert.ok(wrapper.includes('void saveMarkedAnswer({'),'durable IndexedDB backup retained');
 assert.ok(wrapper.includes('formalAttemptLog:globalThis.LuxWeeklyEvidence.append('));
 assert.ok(wrapper.includes('approvedCorrectOptionByQuestion:Object.fromEntries('),
   'dated Maths answer key survives compact backup');
});

test('a restored retry cannot displace the earlier first choice and clear a failed Daily', () => {
 const first = questions.map((q, i) => ({
  day, at: day+'T12:00:00Z', dailyTaskId:task.id, questionId:q.id,
  subject:'maths', year:9, formal:true, correct:i<8, selectedOptionId:i<8?'B':'A'
 }));
 const retry = {...first[8], at:day+'T14:00:00+01:00', selectedOptionId:'B', correct:true};
 for(const history of [[retry, ...first], [...first, retry]]) {
  const score = mathsEvidence(history, day, task);
  assert.equal(score.submitted,10);
  assert.equal(score.correct,8);
  assert.equal(score.completed,false);
 }
 const genuinePass = first.map((a,i)=>i===8 ? {...a,selectedOptionId:'B',correct:true} : a);
 const lateWrong = {...genuinePass[8],at:day+'T16:00:00Z',selectedOptionId:'A',correct:false};
 assert.equal(mathsEvidence([lateWrong,...genuinePass],day,task).completed,true);
});

test('ambiguous simultaneous receipts cannot create a mark and exact duplicates count once', () => {
 const first = makeVerifiedMathsSubmission({...args, selectedOptionId:'B'}).formalAttempt;
 const conflict = {...first,correct:false,selectedOptionId:'A'};
 for(const pair of [[first,conflict],[conflict,first]]) {
  assert.equal(mathsEvidence(pair,day,task).correct,0);
 }
 const copy = {...first};
 assert.equal(mathsEvidence([first,copy],day,task).submitted,1);
 assert.equal(mathsEvidence([first,copy],day,task).correct,1);
});

test('upgraded 200-bank preview IDs and provisional bands cannot create formal credit',()=>{
  // 29 Nov QA-only preview day 1, derived from the 174 internal candidates.
  // These are NOT independent grade, taught, concept or renderer approvals.
  const preview=[
    ["LUX-MATH-Y9-INDICES-013","math-y9-indices","G8","exp-system","D"],
    ["LUX-MATH-Y9-INDICES-031","math-y9-indices","G7","idx-common-base","F"],
    ["LUX-MATH-Y9-STANDARD_FORM-019","math-y9-standard-form","G7","sf-square","C"],
    ["LUX-MATH-Y9-STANDARD_FORM-027","math-y9-standard-form","G8","staged-rate","D"],
    ["LUX-MATH-Y9-REARRANGING-011","math-y9-changing-subject","G8-9","quadratic-inverse","A"],
    ["LUX-MATH-Y9-REARRANGING-039","math-y9-changing-subject","G8","radical-rational-inverse","C"],
    ["LUX-MATH-Y9-GRAPHS-009","math-y9-straight-line-graphs","G7","perpendicular-through-point","B"],
    ["LUX-MATH-Y9-GRAPHS-012","math-y9-straight-line-graphs","G8","bisector-intersection","B"],
    ["LUX-MATH-Y9-SIMULTANEOUS-024","math-y9-simultaneous-equations","G8-9","line-parabola","B"],
    ["LUX-MATH-Y9-SIMULTANEOUS-027","math-y9-simultaneous-equations","G7","boat-rate","B"]
  ].map(([id,topicId,difficultyTarget,conceptFamilyId,correctOptionId],i)=>({
    ...questions[i],id,topicId,difficultyTarget,conceptFamilyId,correctOptionId,
    templateId:conceptFamilyId,academicQA:'pending',taughtVerified:false,
    mathDailyEnabled:false,renderRequired:true,independentGradeCalibrated:false,
    qaReviewer:'',mathsChecker:'',conceptFamilyEvidence:'',conceptFamilyReviewer:''
  }));
  const previewTask={...task,approvedQuestionIds:preview.map(q=>q.id),
    approvedCorrectOptionByQuestion:Object.fromEntries(preview.map(q=>[q.id,q.correctOptionId])),
    approvedConceptByQuestion:Object.fromEntries(preview.map(q=>[q.id,q.conceptFamilyId]))};
  assert.equal(verifyMathDailyAssignment(previewTask,preview,day).valid,false);
  for(const q of preview){
    const result=makeVerifiedMathsSubmission({...args,task:previewTask,approvedQuestions:preview,
      questionId:q.id,selectedOptionId:q.correctOptionId,correct:true});
    assert.equal(result.accepted,false,q.id);
    assert.equal(Object.hasOwn(result,'formalAttempt'),false);
  }
  // Merely switching candidate flags to true must still fail source grade/provenance.
  const forged=preview.map(q=>({...q,academicQA:'approved',taughtVerified:true,mathDailyEnabled:true}));
  assert.equal(verifyMathDailyAssignment(previewTask,forged,day).valid,false);
});
