// Candidate coverage gate for an immutable historical V3 assignment.
// No state writes or fallback selection. verifiedByTask and reviewedSupply
// must be built from durable original-day evidence and released academic
// manifests, not from the pupil's UI or the proposed plan itself.
import {scoreRecoveryEvidence,EXTRA_ID} from './recovery-v3-evidence-candidate-20261206.js';
const expected=Object.freeze({'french-vocab':30,'latin-vocab':30,'languages-standard':10,'y8-standard-a':10,'y8-standard-b':10,'y8-mastery-a':20,'y8-mastery-b':20,'weakness-review':10,'due-review':10,'year9-light':15,'maths-daily':10});
const ids=Object.keys(expected),n=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
const own=(o,k)=>o&&Object.hasOwn(o,k);
const fail=reason=>({valid:false,complete:false,reason});
function quotas(task,proof){
 const id=task.id;
 if(!proof||!n(task.progress,task.target)||typeof task.done!=='boolean')return null;
 if(id==='maths-daily'){
   if(!n(proof.submitted,10)||!n(proof.correct,proof.submitted)||task.progress!==proof.submitted||task.done!==(proof.submitted===10&&proof.correct>=9))return null;
   // A missed/failed Maths task needs a separately approved recovery set.
   // Never replace or improve its original first-pass mark.
   return task.done?[]:[{key:id,taskId:id,requiredCorrect:9,requiredSubmitted:10,subject:'maths',year:9}];
 }
 if(id==='languages-standard'){
   const parts=['latin','french'];
   if(!parts.every(s=>n(proof[s],5))||task.progress!==proof.latin+proof.french||task.done!==(task.progress===10))return null;
   if(!parts.every(s=>task.languageSplit?.[s]?.subject===s&&task.languageSplit[s].year===8&&task.languageSplit[s].target===5&&task.languageSplit[s].topicId))return null;
   return parts.filter(s=>proof[s]<5).map(s=>({key:id+':'+s,taskId:id,requiredCorrect:5-proof[s],subject:s,year:8,topicId:task.languageSplit[s].topicId}));
 }
 if(id==='french-vocab'||id==='latin-vocab'){
   if(task.vocabSplit!==true||!n(proof.y78,20)||!n(proof.y9,10)||task.progress!==proof.y78+proof.y9||task.done!==(task.progress===30))return null;
   const subject=id.split('-')[0];
   return [{key:id+':y78',taskId:id,requiredCorrect:20-proof.y78,subject,yearBand:'y78'},{key:id+':y9',taskId:id,requiredCorrect:10-proof.y9,subject,year:9}].filter(x=>x.requiredCorrect>0);
 }
 if(!n(proof.correct,task.target)||task.progress!==proof.correct||task.done!==(task.progress===task.target))return null;
 if(task.done)return [];
 if(!task.assignedSubject||!task.assignedTopic||![8,9].includes(task.assignedYear))return null;
 return [{key:id,taskId:id,requiredCorrect:task.target-proof.correct,subject:task.assignedSubject,year:task.assignedYear,topicId:task.assignedTopic}];
}
// Plan coverage checks precede any recovery scoring. Every missing quota from
// the original 11 tasks must be represented exactly once. The extra five are
// a separate obligation, not a twelfth historical Daily task.
export function verifyRecoveryCoverage(row,plan,verifiedByTask,reviewedSupply){
 if(!row||row.date!==plan?.date||!Array.isArray(row.tasks)||row.tasks.length!==11||new Set(row.tasks.map(t=>t.id)).size!==11||!ids.every(id=>row.tasks.some(t=>t.id===id&&t.dailyV3===true&&t.target===expected[id]&&(!t.planDate||t.planDate===row.date)))||!verifiedByTask||!(reviewedSupply instanceof Map))return fail('missing-original-v3-assignment');
 const missing=[],originalConcepts=new Set();
 for(const task of row.tasks){
   if(!own(verifiedByTask,task.id))return fail('missing-original-evidence:'+task.id);
   const req=quotas(task,verifiedByTask[task.id]);
   if(!req)return fail('unverified-original-quota:'+task.id);
   const proof=verifiedByTask[task.id],credited=task.id==='maths-daily'?proof.correct:task.progress;
   if(!Array.isArray(proof.correctConceptIds)||proof.correctConceptIds.length!==credited||new Set(proof.correctConceptIds).size!==credited||proof.correctConceptIds.some(x=>typeof x!=='string'||!x.trim()))return fail('missing-original-concepts:'+task.id);
   for(const concept of proof.correctConceptIds)originalConcepts.add(concept);
   if(req.length&&task.supplyBlocked===true)return fail('original-supply-blocked:'+task.id);
   missing.push(...req);
 }
 if(!missing.length)return fail('already-complete');
 if(!Array.isArray(plan.originalCorrectConceptIds)||plan.originalCorrectConceptIds.length!==originalConcepts.size||new Set(plan.originalCorrectConceptIds).size!==originalConcepts.size||plan.originalCorrectConceptIds.some(x=>!originalConcepts.has(x)))return fail('original-concept-evidence-mismatch');
 const wanted=new Map(missing.map(x=>[x.key,x]));
 wanted.set(EXTRA_ID,{key:EXTRA_ID,taskId:EXTRA_ID,requiredCorrect:5});
 if(!Array.isArray(plan.slots)||plan.slots.length!==wanted.size)return fail('missing-or-extra-slots');
 const seen=new Set();
 for(const slot of plan.slots){
   const requirement=wanted.get(slot?.id);
   if(!requirement||seen.has(slot.id)||slot.taskId!==requirement.taskId||slot.requiredCorrect!==requirement.requiredCorrect||slot.requiredSubmitted!==requirement.requiredSubmitted||!Array.isArray(slot.questions))return fail('wrong-quota');
   seen.add(slot.id);
   for(const q of slot.questions){
     const approved=reviewedSupply.get(q?.questionId);
     if(!approved||approved.academicQA!=='approved'||approved.taughtVerified!==true||approved.recoveryEligible!==true||!Array.isArray(approved.recoveryTaskIds)||!approved.recoveryTaskIds.includes(slot.taskId)||['conceptId','subject','year','topicId','correctOptionId'].some(key=>q[key]!==approved[key]))return fail('unreviewed-recovery-question');
     if((requirement.subject&&q.subject!==requirement.subject)||(requirement.topicId&&q.topicId!==requirement.topicId)||(requirement.year&&q.year!==requirement.year)||(requirement.yearBand==='y78'&&q.year!==8))return fail('wrong-question-scope');
   }
 }
 const structural=scoreRecoveryEvidence(plan,[]);
 if(!structural.valid)return fail(structural.reason);
 return {valid:true,missing:missing.map(x=>({...x})),extra:5};
}
// Pure, all-or-nothing dated projection. Never modifies the supplied row;
// retains original evidence/progress and does not touch today's tasks or XP/MP.
// A recovered marker is separate from the original score. Integration must
// use this projection with a versioned durable receipt, never mutate a row.
export function projectRecoveryResult(row,plan,verifiedByTask,reviewedSupply,records){
 const gate=verifyRecoveryCoverage(row,plan,verifiedByTask,reviewedSupply);
 if(!gate.valid)return gate;
 const score=scoreRecoveryEvidence(plan,records);
 if(!score.valid||!score.complete)return {valid:score.valid,complete:false,reason:score.reason||'recovery-incomplete',slots:score.slots};
 const recoveredTaskIds=[...new Set(gate.missing.map(s=>s.taskId))];
 return {valid:true,complete:true,date:row.date,originalTaskCount:11,recoveredTaskIds,extraCorrect:score.slots[EXTRA_ID].correct,slots:score.slots};
}
