import test from 'node:test';
import assert from 'node:assert/strict';
import {buildApprovedDailySlots,scoreApprovedDailySlots} from '../assets/daily-approved-slot-evidence-20261206.js';
import {dailySubmissionReservation} from '../assets/recovery-cross-plan-reservations-20261206.js';
import {mergeDailyRecordRow,mergeDailyHistory,reconcileOriginalCurriculumHistory} from '../assets/daily-record-integrity-20261018.js';
const day='2026-12-26',entry={subject:'biology',year:9,topicId:'approved-topic',taughtVerified:true,academicQA:'approved',concepts:[{conceptId:'c1',ids:['q1']},{conceptId:'c2',ids:['q2']}]};
const slots=buildApprovedDailySlots({entry,target:3,reservedIds:['q1','q2']});
const answer=(q,taskId,date=day,correct=true)=>({questionId:q.questionId,slotId:q.slotId,attemptId:['v3-daily-slot',date,taskId,q.slotId].join(':'),day:date,dailyTaskId:taskId,subject:entry.subject,topicId:entry.topicId,year:entry.year,formal:true,correct});
test('approved supply may be reused, but three independently issued presentation receipts are required for each task/date',()=>{
 assert.equal(slots.length,3);assert.equal(new Set(slots.map(q=>q.slotId)).size,3);
 const a=slots.map(q=>answer(q,'standard-b')),b=slots.map(q=>answer(q,'review'));
 const proof=(taskId,journal)=>scoreApprovedDailySlots({entry,slots,target:3,day,taskId,journal});
 assert.equal(proof('standard-b',[...a,...b]).completed,true);
 assert.equal(proof('review',a).correct,0);
 assert.equal(proof('review',[...a,...b]).completed,true);
 assert.equal(proof('review',a.map(x=>({...x,dailyTaskId:'review'}))).correct,0);
 assert.equal(proof('review',b.map(x=>({...x,day:'2026-12-25'}))).correct,0);
 assert.equal(proof('review',[b[0],b[0],b[0]]).correct,1);
 assert.equal(buildApprovedDailySlots({entry:{...entry,taughtVerified:false},target:3}),null);
});
test('an existing Recovery question does not override the independent Daily assignment',()=>{
 const storage={getItem:()=>JSON.stringify({'2026-12-25|review':{date:'2026-12-25',items:[{questionId:'q1'}]}})};
 assert.equal(dailySubmissionReservation({storage,day,taskId:'standard-b',state:{daily:[{id:'standard-b',planDate:day,dailyV3:true}]},question:{id:'q1'}}).allowed,true);
});
test('a dated zero-score pin is not replaced by another topic; exact original receipts recover stale score only',()=>{
 const ids=Array.from({length:10},(_,i)=>'q'+i),map=Object.fromEntries(ids.map(q=>[q,'c'+q]));
 const a={id:'y8-standard-b',planDate:day,target:10,progress:0,done:false,dailyV3:true,assignedSubject:'biology',assignedYear:9,assignedTopic:'original',href:'/study/biology/practise?topic=original',approvedQuestionIds:ids,approvedConceptByQuestion:map};
 const b={...a,assignedTopic:'competing',href:'/study/biology/practise?topic=competing',progress:7};
 const row=t=>({date:day,tasks:[t],complete:false,done:0,total:1});
 const merged=mergeDailyRecordRow(row(a),row(b),day);
 assert.equal(merged.tasks[0].assignedTopic,'original');assert.deepEqual(merged.preRestoreTasks,[b]);
 const logs=ids.map((questionId,i)=>({questionId,attemptId:'original-'+i,day,at:day+'T12:00:00Z',dailyTaskId:a.id,year:9,subject:'biology',topicId:'original',mode:'standard',formal:true,correct:i<9}));
 const state={formalAttemptLog:[...logs,{...logs[9],attemptId:'other',topicId:'competing',correct:true}]};
 const before=JSON.stringify(state);
 const repaired=reconcileOriginalCurriculumHistory(state,{[day]:merged});
 assert.equal(repaired[day].tasks[0].progress,9);
 assert.equal(repaired[day].tasks[0].assignedTopic,'original');
 assert.deepEqual(repaired[day].preRestoreTasks,[b]);
 assert.equal(JSON.stringify(state),before);
});
test('restore the sole proven legacy Year 9 Light sitting without transferring any marks to a zero-attempt replacement',()=>{
 const original={id:'year9-light',planDate:day,dailyV3:true,assignedSubject:'chemistry',assignedYear:9,assignedTopic:'old',href:'/study/chemistry/practise?topic=old',target:15,progress:11,done:false};
 const replacement={...original,assignedTopic:'new',href:'/study/chemistry/practise?topic=new',approvedSlotVersion:1,progress:0};
 const row={date:day,tasks:[replacement],preRestoreTasks:[original],done:0,total:1,complete:false};
 const attempts=Array.from({length:15},(_,i)=>({attemptId:'original-'+i,questionId:'old-q'+i,dailyTaskId:'year9-light',day,at:day+'T12:00:00Z',formal:true,correct:i<11,subject:'chemistry',year:9,topicId:'old',mode:'standard'}));
 const state={formalAttemptLog:attempts},history={[day]:row},before=JSON.stringify({state,history});
 const result=reconcileOriginalCurriculumHistory(state,history)[day];
 assert.deepEqual(result.tasks[0],original);
 assert.ok(result.preRestoreTasks.some(t=>t.assignedTopic==='new'));
 assert.equal(JSON.stringify({state,history}),before);
 const competing={...attempts[0],attemptId:'competing',topicId:'new',correct:false};
 assert.equal(reconcileOriginalCurriculumHistory({formalAttemptLog:[...attempts,competing]},history)[day].tasks[0].assignedTopic,'new');
 assert.equal(reconcileOriginalCurriculumHistory({formalAttemptLog:attempts.slice(0,9)},history)[day].tasks[0].assignedTopic,'new');
});

test('reconcile an archived schema-2 language sitting from exact approved first receipts without rewriting attempts',async()=>{
 const {V3_ACADEMIC_WHITELIST:registry}=await import('../assets/daily-v3-approved-content-20261122.js');
 const {planPinnedV3Recovery}=await import('../assets/daily-v3-pinned-recovery-plan-20261206.js');
 const {preparePinnedV3Recovery,scorePinnedV3Recovery}=await import('../assets/daily-v3-pinned-recovery-ledger-20261206.js');
 const parts={},marks=[];
 for(const subject of ['latin','french']){
  const topic=registry[subject].find(t=>t.academicQA==='approved'&&t.taughtVerified&&t.concepts.length>=5);
  const concepts=topic.concepts.slice(0,5),ids=concepts.map(g=>g.ids[0]);
  parts[subject]={subject,year:8,target:5,topicId:topic.topicId,approvedQuestionIds:ids,approvedConceptByQuestion:Object.fromEntries(concepts.map(g=>[g.ids[0],g.conceptId]))};
  ids.forEach((questionId,slot)=>marks.push({schema:2,slot,attemptId:subject+'-'+slot,questionId,day,at:day+'T12:00:00Z',dailyTaskId:'languages-standard',mode:'standard',formal:true,repair:false,subject,year:8,topicId:topic.topicId,correct:subject==='french'||slot<3}));
 }
 const base={id:'languages-standard',planDate:day,dailyV3:true,target:10,progress:0,done:false};
 const original={...base,progress:5,languageSplit:parts};
 const different={...base,languageSplit:{latin:{topicId:'different-latin'},french:{topicId:'different-french'}},approvedLanguageSlotVersion:1};
 const history={[day]:{date:day,tasks:[different],preRestoreTasks:[original],done:0,total:1,complete:false}};
 const state={today:'2026-12-27',formalAttemptLog:marks},before=JSON.stringify({state,history});
 const repaired=reconcileOriginalCurriculumHistory(state,history),task=repaired[day].tasks[0];
 assert.equal(task.progress,8);assert.equal(task.languageEvidence.latin.correct,3);assert.equal(task.languageEvidence.french.correct,5);
 assert.deepEqual(task.languageSplit,parts);assert.ok(repaired[day].preRestoreTasks.some(t=>t===different));
 const plan=planPinnedV3Recovery({state:{...state,dailyLog:repaired},date:day,today:state.today,taskId:base.id});
 assert.equal(plan.eligible,true);assert.equal(plan.originalCorrect,8);assert.equal(plan.remainingCredit,2);assert.equal(plan.extraItems,5);
 // The five-concept source must reuse previously presented questions;
 // durable preparation must accept the same approved scope as preview.
 const memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
 const input={state:{...state,dailyLog:repaired},date:day,today:state.today,taskId:base.id,storage,now:state.today+'T12:00:00Z'};
 const prepared=preparePinnedV3Recovery(input);
 assert.equal(prepared.eligible,true,prepared.reason);
 assert.equal(scorePinnedV3Recovery(input).progress,8);
 const recovered=prepared.record.allocation.items.map((q,i)=>({day:state.today,at:state.today+'T12:01:00Z',recoveryFor:day,dailyTaskId:base.id,attemptId:'recovery-'+i,questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,correct:true}));
 const score=journal=>scorePinnedV3Recovery({...input,state:{...input.state,formalAttemptLog:[...marks,...journal]}});
 assert.equal(score(recovered).complete,true);
 assert.equal(score(recovered.map((a,i)=>i===1?{...a,attemptId:recovered[0].attemptId}:a)).complete,false);

 assert.equal(JSON.stringify({state,history}),before);
 // A stale dated receipt vault cannot replace verified original evidence on reload.
 assert.equal(mergeDailyHistory(history,repaired,state)[day].tasks[0].progress,8);
 assert.equal(mergeDailyHistory(repaired,history,state)[day].tasks[0].progress,8);
 for(const bad of [marks.slice(0,9),[...marks.slice(0,9),marks[0]],marks.map((a,i)=>i===0?{...a,questionId:'unapproved'}:a),marks.map((a,i)=>i===0?{...a,slot:2}:a)]){
  assert.equal(reconcileOriginalCurriculumHistory({...state,formalAttemptLog:bad},history)[day].tasks[0],different);
 }
 assert.equal(reconcileOriginalCurriculumHistory({...state,today:day},history)[day].tasks[0],different);
});

test('parent-authorised original-only Recovery retains exact legacy first credit and reissues only independently receipted supported questions',async()=>{
 const {readFileSync}=await import('node:fs');
 const {recoveryScope,originalReceiptRecoveryIds}=await import('../assets/academic-registry.js');
 const {prepareV3PracticeRecovery,scoreV3PracticeRecovery,reconcileV3PracticeRecoveryHistory}=await import('../assets/daily-v3-practice-recovery-ledger-20261206.js');
 const today='2026-12-27';
 for(const [id,subject,year,topic,target,correct] of [['y8-standard-a','physics',8,'phys-y8-forces-newton-motion',10,5],['year9-light','chemistry',9,'chem-y9-c1',15,11]]){
  const bank=JSON.parse(readFileSync(new URL('../content/topics/'+topic+'.json',import.meta.url))).questions;
  // Public test fixture only, never the student's original journal.
  const supported=bank.filter(q=>q.status==='enabled'&&['mc_single','typed_exact','typed_short'].includes(q.format)&&q.answer&&!q.answer.reviewOnly&&!q.answer.practiceFeedbackOnly);
  const unsupported=bank.filter(q=>q.status==='enabled'&&q.format==='matching'&&q.answer);
  const picked=[...supported.slice(0,target-1),unsupported[0]];
  const task={id,dailyV3:true,planDate:day,target,progress:correct,done:false,assignedSubject:subject,assignedYear:year,assignedTopic:topic,href:'/study/'+subject+'/practise?daily=1&locked=1&year='+year+'&mode=standard&task='+id+'&topic='+topic};
  const journal=picked.map((q,slot)=>({schema:2,slot,day,at:day+'T12:00:00Z',attemptId:'original-'+id+'-'+slot,questionId:q.id,format:q.format,subject,year,topicId:topic,dailyTaskId:id,mode:'standard',formal:true,repair:false,correct:slot<correct}));
  const state={today,formalAttemptLog:journal,dailyLog:{[day]:{date:day,tasks:[task]}}},baseline=JSON.stringify(state);
  const ids=originalReceiptRecoveryIds(day,today,task,state);
  assert.ok(ids.length);assert.ok(!ids.includes(unsupported[0].id));assert.ok(ids.every(x=>picked.some(q=>q.id===x)));
  assert.ok(ids.every(x=>{const q=picked.find(q=>q.id===x),st=q.stimulus||{};return !Object.entries(st).some(([k,v])=>!['text','direction','marks','image','imageAlt'].includes(k)&&v!=null&&v!=='');}));
  assert.equal(recoveryScope(day,today,task,state).topics[0].originalReceiptOnly,true);
  assert.equal(originalReceiptRecoveryIds(day,today,task,{...state,formalAttemptLog:journal.slice(1)}).length,0);
  assert.equal(originalReceiptRecoveryIds(day,'2026-12-30',task,state).length,0);
  assert.equal(originalReceiptRecoveryIds(day,today,{...task,assignedTopic:'different'},state).length,0);
  const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
  const input={state,date:day,today,taskId:id,storage,now:today+'T12:00:00Z'};
  const p=prepareV3PracticeRecovery(input);assert.equal(p.eligible,true,p.reason);
  const allocation=p.record.allocation;assert.equal(allocation.originalCorrect,correct);assert.equal(allocation.remainingCredit,target-correct);assert.equal(allocation.extraItems,5);
  assert.ok(allocation.items.every(q=>ids.includes(q.questionId)));
  assert.equal(scoreV3PracticeRecovery(input).progress,correct);
  const additions=allocation.items.map(q=>({attemptId:['v3-pinned-recovery',day,id,q.slotId].join(':'),slotId:q.slotId,day:today,at:today+'T12:01:00Z',recoveryFor:day,dailyTaskId:id,questionId:q.questionId,subject,year,topicId:topic,mode:'standard',formal:true,repair:false,correct:true}));
  const score=marks=>scoreV3PracticeRecovery({...input,state:{...state,formalAttemptLog:[...journal,...marks]}});
  assert.equal(score(additions).complete,true);
  if(id==='year9-light'){
   const completedState={...state,formalAttemptLog:[...journal,...additions]};
   const completed=reconcileV3PracticeRecoveryHistory({state:completedState,history:state.dailyLog,today,storage});
   assert.equal(completed[day].tasks[0].progress,15);
   const stale={...task,progress:0,assignedTopic:'competing',approvedSlotVersion:1};
   const vault={[day]:{date:day,tasks:[stale],preRestoreTasks:[task,completed[day].tasks[0]],done:0,total:1,complete:false}};
   const merged=mergeDailyHistory(vault,completed,completedState);
   assert.equal(merged[day].tasks[0].progress,11);
   const rechecked=reconcileV3PracticeRecoveryHistory({state:completedState,history:merged,today,storage});
   assert.equal(rechecked[day].tasks[0].progress,15);assert.equal(rechecked[day].tasks[0].recovered,true);
   const incomplete=reconcileV3PracticeRecoveryHistory({state:{...completedState,formalAttemptLog:[...journal,...additions.slice(0,-1)]},history:merged,today,storage});
   assert.equal(incomplete[day].tasks[0].progress,11);
  }
  assert.equal(score(additions.slice(0,-1)).complete,false);
  assert.equal(score(additions.map((a,i)=>i===1?{...a,attemptId:additions[0].attemptId}:a)).complete,false);
  assert.equal(JSON.stringify(state),baseline);
 }
});
