import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyRecoveryCoverage,projectRecoveryResult} from '../assets/recovery-v3-coverage-candidate-20261206.js';
import {EXTRA_ID} from '../assets/recovery-v3-evidence-candidate-20261206.js';
const date='2026-12-06',targets={'french-vocab':30,'latin-vocab':30,'languages-standard':10,'y8-standard-a':10,'y8-standard-b':10,'y8-mastery-a':20,'y8-mastery-b':20,'weakness-review':10,'due-review':10,'year9-light':15,'maths-daily':10};
function fixture(){
 const tasks=Object.entries(targets).map(([id,target])=>({id,target,progress:target,done:true,dailyV3:true,planDate:date,assignedSubject:'biology',assignedTopic:'topic-'+id,assignedYear:8}));
 const find=id=>tasks.find(t=>t.id===id);
 Object.assign(find('french-vocab'),{vocabSplit:true,progress:29,done:false});
 find('latin-vocab').vocabSplit=true;
 Object.assign(find('languages-standard'),{progress:9,done:false,languageSplit:{latin:{subject:'latin',year:8,target:5,topicId:'latin-topic'},french:{subject:'french',year:8,target:5,topicId:'french-topic'}}});
 find('maths-daily').done=false;
 const row={date,tasks,done:8,total:11,complete:false};
 const proofs=Object.fromEntries(tasks.map(t=>{
  const proof=t.id==='french-vocab'?{y78:19,y9:10}:t.id==='latin-vocab'?{y78:20,y9:10}:t.id==='languages-standard'?{latin:4,french:5}:t.id==='maths-daily'?{submitted:10,correct:8}:{correct:t.progress};
  proof.correctConceptIds=Array.from({length:t.id==='maths-daily'?8:t.progress},(_,i)=>'old-'+t.id+'-'+i);
  return [t.id,proof];
 }));
 const slot=(id,taskId,requiredCorrect,count,subject,year,topicId,math=false)=>({id,taskId,requiredCorrect,...(math?{requiredSubmitted:10}:{}),questions:Array.from({length:count},(_,i)=>({questionId:id+'-q'+i,conceptId:id+'-concept'+i,subject,year,topicId,...(math?{correctOptionId:'B'}:{})}))});
 const plan={version:3,date,originalCorrectConceptIds:Object.values(proofs).flatMap(p=>p.correctConceptIds),slots:[
  slot('french-vocab:y78','french-vocab',1,1,'french',8,'vocab-topic'),
  slot('languages-standard:latin','languages-standard',1,1,'latin',8,'latin-topic'),
  slot('maths-daily','maths-daily',9,10,'maths',9,'maths-topic',true),
  slot(EXTRA_ID,EXTRA_ID,5,5,'biology',8,'extra-topic')
 ]};
 const supply=new Map(plan.slots.flatMap(s=>s.questions.map(q=>[q.questionId,{...q,academicQA:'approved',taughtVerified:true,recoveryEligible:true,recoveryTaskIds:[s.taskId]}])));
 const records=plan.slots.flatMap(s=>s.questions.map(q=>({questionId:q.questionId,recoveryFor:date,day:'2026-12-07',at:'2026-12-07T12:00:00Z',formal:true,correct:true,dailyTaskId:s.taskId,subject:q.subject,year:q.year,topicId:q.topicId,...(q.correctOptionId?{selectedOptionId:q.correctOptionId}:{})})));
 return {row,proofs,plan,supply,records};
}
test('full historical assignment, grouped deficits and separate extra-five are required',()=>{
 const f=fixture();const gate=verifyRecoveryCoverage(f.row,f.plan,f.proofs,f.supply);
 assert.equal(gate.valid,true);assert.deepEqual(gate.missing.map(s=>s.key),['french-vocab:y78','languages-standard:latin','maths-daily']);
 const original=JSON.stringify(f.row);
 const incomplete=projectRecoveryResult(f.row,f.plan,f.proofs,f.supply,f.records.slice(0,-1));
 assert.equal(incomplete.complete,false);
 const full=projectRecoveryResult(f.row,f.plan,f.proofs,f.supply,f.records);
 assert.equal(full.complete,true);assert.equal(full.originalTaskCount,11);assert.equal(full.extraCorrect,5);
 assert.deepEqual(full.recoveredTaskIds,['french-vocab','languages-standard','maths-daily']);assert.equal(JSON.stringify(f.row),original);
});
test('missing cards, omitted quotas or invented original progress are rejected',()=>{
 let f=fixture();f.row.tasks.pop();assert.equal(verifyRecoveryCoverage(f.row,f.plan,f.proofs,f.supply).valid,false);
 f=fixture();f.plan.slots.splice(1,1);assert.equal(verifyRecoveryCoverage(f.row,f.plan,f.proofs,f.supply).valid,false);
 f=fixture();f.proofs['french-vocab'].y78=20;assert.equal(verifyRecoveryCoverage(f.row,f.plan,f.proofs,f.supply).valid,false);
 f=fixture();f.plan.originalCorrectConceptIds.pop();assert.equal(verifyRecoveryCoverage(f.row,f.plan,f.proofs,f.supply).valid,false);
 f=fixture();f.row.tasks.find(t=>t.id==='maths-daily').supplyBlocked=true;assert.equal(verifyRecoveryCoverage(f.row,f.plan,f.proofs,f.supply).valid,false);
});
test('wrong scope, absent release approval, and false maths completion remain blocked',()=>{
 let f=fixture(),q=f.plan.slots[0].questions[0];q.year=9;f.supply.get(q.questionId).year=9;
 assert.equal(verifyRecoveryCoverage(f.row,f.plan,f.proofs,f.supply).valid,false);
 f=fixture();q=f.plan.slots[0].questions[0];f.supply.get(q.questionId).recoveryEligible=false;
 assert.equal(verifyRecoveryCoverage(f.row,f.plan,f.proofs,f.supply).valid,false);
 f=fixture();f.row.tasks.find(t=>t.id==='maths-daily').done=true;assert.equal(verifyRecoveryCoverage(f.row,f.plan,f.proofs,f.supply).valid,false);
});
