import assert from 'node:assert/strict';
import {test} from 'node:test';
import {approvedPracticeRecoveryTopics} from '../assets/daily-v3-practice-recovery-plan-20261206.js';
import {prepareOrdinaryPracticeSlotCandidate as prepare,resolveOrdinaryPracticeSlotCandidate as resolve,scoreOrdinaryPracticeSlotCandidate as score,ordinaryPracticeCandidateSession as session,reconcileOrdinaryPracticeCandidate as reconcile,ordinaryPracticeCandidateRecoveryProof as recoveryProof} from '../assets/daily-v3-ordinary-practice-slot-candidate-20261207.js';
const day='2026-12-08',state={today:day,daily:[],dailyLog:{},formalAttemptLog:[],xp:42,mp:21};
const reservations={ready:true,ids:new Set(),concepts:new Set()};
const taskFor=(id,topic,target)=>{
 const e=approvedPracticeRecoveryTopics.find(t=>t.topicId===topic);
 return {id,dailyV3:true,planDate:day,target,progress:0,done:false,assignedSubject:e.subject,assignedYear:e.year,assignedTopic:topic,href:'/study/'+e.subject+'/practise?daily=1&locked=1&year='+e.year+'&mode=standard&task='+id+'&topic='+topic};
};
const task=taskFor('y8-standard-a','la-y8-case-functions',10);
test('Standard A 5 approved concepts can provide 10 unique presentation slots, not ten independent concepts',()=>{
 const p=prepare({state,task,day,reservations});assert.equal(p.eligible,true,p.reason);
 assert.equal(p.task.approvedSlots.length,10);assert.equal(p.independentConcepts,5);
 assert.equal(new Set(p.task.approvedSlots.map(q=>q.slotId)).size,10);
 assert.ok(p.task.approvedSlots.some(q=>q.repeated));
 assert.ok(resolve(p.task,day));assert.equal(state.xp,42);assert.equal(state.mp,21);
 assert.equal(state.daily.length,0);assert.equal(task.approvedSlots,undefined);
});
test('Year 9 Light preserves 15-slot target in twelve-concept Chemistry topic',()=>{
 const t=taskFor('year9-light','chem-y9-c4',15),p=prepare({state,task:t,day,reservations});
 assert.equal(p.eligible,true,p.reason);assert.equal(p.task.approvedSlots.length,15);assert.equal(p.independentConcepts,12);
 assert.ok(resolve(p.task,day));
});
test('fail closed for empty supply, unavailable reservations, other task scope and saved date',()=>{
 const e=approvedPracticeRecoveryTopics.find(t=>t.topicId===task.assignedTopic);
 for(const overrides of [{reservations:{ready:false}},{reservations:{ready:true,ids:new Set(e.concepts.flatMap(g=>g.ids)),concepts:new Set()}},{otherTasks:[{id:'languages-standard',languageSplit:{latin:{topicId:task.assignedTopic}}}]},{state:{...state,dailyLog:{[day]:{tasks:[]}}}},{state:{...state,formalAttemptLog:[{day,dailyTaskId:task.id}]}},{task:{...task,id:'y8-mastery-a',target:20}},{task:{...task,assignedTopic:'unapproved'}}]){
  assert.equal(prepare({state,task,day,reservations,...overrides}).eligible,false);
 }
});
test('first marks count presentation credit but not independent Mastery and cannot change assignment',()=>{
 const p=prepare({state,task,day,reservations});assert.equal(p.eligible,true);
 const slots=p.task.approvedSlots;
 const marks=slots.map(q=>({questionId:q.questionId,slotId:q.slotId,day,at:day+'T12:00:00Z',attemptId:'v3-daily-slot:'+day+':'+task.id+':'+q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,mode:'standard',dailyTaskId:task.id,formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,correct:true}));
 const proof=score({...state,formalAttemptLog:marks},p.task,day);
 assert.equal(proof.completed,true);assert.equal(proof.correct,10);assert.equal(proof.independentConcepts,5);
 assert.equal(resolve({...p.task,href:p.task.href.replace('year=8','year=9')},day),null);
 assert.equal(resolve({...p.task,approvedSlots:slots.map((q,i)=>i===1?{...q,slotId:slots[0].slotId}:q)},day),null);
 assert.equal(score({...state,today:'2026-12-09'},p.task,day).valid,false);
});

test('saved route, first answer reconciliation and dated Recovery use the same exact presentation receipt',()=>{
 const p=prepare({state,task,day,reservations});assert.equal(p.eligible,true,p.reason);
 const assigned=p.task,slots=assigned.approvedSlots;
 const live={...state,daily:[assigned],dailyLog:{[day]:{date:day,tasks:[assigned],done:0,total:1,complete:false}}};
 const bank=slots.filter((q,i,all)=>all.findIndex(x=>x.questionId===q.questionId)===i).map(q=>({id:q.questionId,topicId:q.topicId,status:'enabled',format:'mc_single',answer:{accepted:['yes']},options:['yes','no']}));
 const input={state:live,day,subject:assigned.assignedSubject,search:'?'+assigned.href.split('?')[1],questions:bank};
 assert.equal(session(input).eligible,true);
 assert.equal(session({...input,state:{...live,dailyLog:{}}}).eligible,false);
 assert.equal(session({...input,search:input.search+'&extra=1'}).eligible,false);
 const q=slots[0],mark={questionId:q.questionId,slotId:q.slotId,day,at:day+'T12:00:00Z',attemptId:'v3-daily-slot:'+day+':'+task.id+':'+q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,mode:'standard',dailyTaskId:task.id,formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,correct:true};
 const answered={...live,formalAttemptLog:[mark]};
 const patch=reconcile(answered,day,task.id);
 assert.equal(patch.daily[0].progress,1);assert.equal(patch.dailyLog[day].tasks[0].progress,1);
 assert.deepEqual(Object.keys(patch).sort(),['daily','dailyLog']);
 assert.equal(reconcile({...answered,dailyLog:{[day]:{date:day,tasks:[{...assigned,href:'/study'}]}}},day,task.id),null);
 assert.equal(score({...answered,formalAttemptLog:[{...mark,mode:'mastery'}]},assigned,day).correct,0);
 assert.equal(score({...answered,formalAttemptLog:[{...mark,at:'2026-12-09T12:00:00Z'}]},assigned,day).correct,0);
 const today='2026-12-09',historical={...answered,...patch,today};
 const proof=recoveryProof({state:historical,date:day,today,taskId:task.id});
 assert.equal(proof.eligible,true,proof.reason);assert.equal(proof.originalCorrect,1);assert.equal(proof.remainingCredit,9);assert.equal(proof.extraItems,5);
 assert.equal(recoveryProof({state:{...historical,formalAttemptLog:[]},date:day,today,taskId:task.id}).eligible,false);
 assert.equal(recoveryProof({state:{...historical,today:'2026-12-11'},date:day,today:'2026-12-11',taskId:task.id}).eligible,false);
});
