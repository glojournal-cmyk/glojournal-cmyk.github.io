import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildApprovedDailySlots} from '../assets/daily-approved-slot-evidence-20261206.js';
import {evaluateMasteryPracticeCandidate} from '../assets/v3-mastery-practice-family-candidate-20261212.js';
const day='2026-12-12',taskId='y8-mastery-a';
function fixture(n=20,{typed=3,alias=false}={}){
 const entry={subject:'french',year:8,topicId:'fixture-only',academicQA:'approved',taughtVerified:true,
   concepts:Array.from({length:n},(_,i)=>({conceptId:'c'+i,sessionFamily:alias&&i===1?'f0':'f'+i,format:i<typed?'typed_exact':'mc_single',ids:['q'+i]}))};
 const slots=buildApprovedDailySlots({entry,target:20});
 const reviewedFamilies={academicQA:'approved',subject:entry.subject,year:8,topicId:entry.topicId,
   byQuestion:Object.fromEntries(entry.concepts.map(g=>[g.ids[0],{family:g.sessionFamily,format:g.format}]))};
 const mark=(q,extra={})=>({at:day+'T12:00:00Z',day,dailyTaskId:taskId,mode:'mastery',attemptId:['v3-daily-slot',day,taskId,q.slotId].join(':'),
   questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,
   format:reviewedFamilies.byQuestion[q.questionId].format,assisted:false,hintUsed:false,scaffolded:false,correct:true,...extra});
 const run=(journal,extra={})=>evaluateMasteryPracticeCandidate({entry,slots,day,taskId,reviewedFamilies,journal,...extra});
 return {entry,slots,reviewedFamilies,mark,run};
}
test('short approved pool completes twenty Daily credits without a Mastery pass',()=>{
 const {slots,mark,run}=fixture(4);
 const r=run(slots.map(q=>mark(q)));
 assert.equal(r.daily.correct,20);assert.equal(r.daily.completed,true);
 assert.equal(r.assessment.eligible,false);assert.equal(r.assessment.passed,false);
 assert.equal(r.assessment.reason,'insufficient-distinct-families');
});
test('different question IDs in same reviewed family cannot establish twenty independent families',()=>{
 const {slots,mark,run}=fixture(20,{alias:true});
 const r=run(slots.map(q=>mark(q)));
 assert.equal(r.daily.completed,true);assert.equal(r.assessment.passed,false);
 assert.equal(r.assessment.reason,'insufficient-distinct-families');
});
test('twenty distinct families with 17 first correct and three independent correct passes before Daily quota',()=>{
 const {slots,mark,run}=fixture();
 const journal=slots.map(q=>mark(q,{correct:!['q17','q18','q19'].includes(q.questionId)}));
 const before=run(journal);
 assert.equal(before.daily.correct,17);assert.equal(before.daily.completed,false);
 assert.equal(before.assessment.passed,true);assert.equal(before.assessment.independentCorrect,3);
 const retry=slots.filter(q=>['q17','q18','q19'].includes(q.questionId)).map(q=>mark({...q,slotId:q.questionId+'#2'}));
 const after=run([...journal,...retry]);
 assert.equal(after.daily.completed,true);assert.deepEqual(after.assessment,before.assessment);
});
test('sixteen correct on first assessment cannot become a pass by repeating four mistakes',()=>{
 const {slots,mark,run}=fixture();
 const wrong=['q16','q17','q18','q19'];
 const initial=slots.map(q=>mark(q,{correct:!wrong.includes(q.questionId)}));
 const retries=slots.filter(q=>wrong.includes(q.questionId)).map(q=>mark({...q,slotId:q.questionId+'#2'}));
 const r=run([...initial,...retries]);
 assert.equal(r.daily.completed,true);assert.equal(r.assessment.correct,16);assert.equal(r.assessment.passed,false);
});
test('twenty correct but only two independent recalls does not pass',()=>{
 const {slots,mark,run}=fixture(20,{typed:2});
 const r=run(slots.map(q=>mark(q)));
 assert.equal(r.daily.completed,true);assert.equal(r.assessment.independentCorrect,2);assert.equal(r.assessment.passed,false);
});
test('missing or mismatched question-level academic mapping never certifies Mastery',()=>{
 const {slots,mark,run,reviewedFamilies}=fixture();
 const journal=slots.map(q=>mark(q));
 for(const mapping of [undefined,{...reviewedFamilies,byQuestion:{}},{...reviewedFamilies,academicQA:'pending'}]){
  const r=run(journal,{reviewedFamilies:mapping});
  assert.equal(r.daily.completed,true);assert.equal(r.assessment.passed,false);
 }
 const mismatch={...reviewedFamilies,byQuestion:{...reviewedFamilies.byQuestion,q0:{family:'wrong',format:'typed_exact'}}};
 assert.equal(run(journal,{reviewedFamilies:mismatch}).assessment.reason,'family-map-mismatch');
});
test('assisted, unverified metadata, late, wrong-mode and wrong-format marks cannot prove an independent assessment',()=>{
 const {slots,mark,run}=fixture();
 for(const extra of [{assisted:true},{hintUsed:true},{scaffolded:true},{assisted:undefined},{at:'2026-12-13T00:00:00Z'},{mode:'standard'},{format:'mc_single'}]){
  const r=run(slots.map(q=>mark(q,q.questionId==='q0'?extra:{})));
  assert.equal(r.assessment.attempted,19);assert.equal(r.assessment.passed,false);
 }
});
test('wrong task, cross-task duplicate, and fabricated late retry cannot fill academic evidence',()=>{
 const {slots,mark,run}=fixture();
 const q=slots.find(q=>q.questionId==='q0');
 const initial=slots.filter(x=>x!==q).map(x=>mark(x));
 const other=mark(q,{dailyTaskId:'y8-mastery-b',attemptId:'other'});
 const retry=mark({...q,slotId:q.questionId+'#2'});
 assert.equal(run([...initial,other,retry]).assessment.passed,false);
 assert.equal(run([...initial,other,mark(q)]).assessment.passed,false);
 assert.equal(run(initial,{taskId:'due-review'}).daily.valid,false);
});
