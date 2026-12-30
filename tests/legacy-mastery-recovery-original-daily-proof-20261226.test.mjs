import test from 'node:test';
import assert from 'node:assert/strict';
import {year8SupplyGroups} from '../assets/year8-question-supply-manifest-20261111.js';
import {recoveryScope} from '../assets/academic-registry.js';
import {evaluateV3PracticeRecovery} from '../assets/daily-v3-recovery-evidence-candidate.js';
import {planV3PracticeRecovery} from '../assets/daily-v3-practice-recovery-plan-20261206.js';
const date='2026-12-26',today='2026-12-27';
function fixture(subject,topicId,taskId,score){
 const task={id:taskId,dailyV3:true,planDate:date,assignedSubject:subject,assignedYear:8,assignedTopic:topicId,target:20,progress:score,done:false,href:'/study/'+subject+'/practise?daily=1&locked=1&year=8&mode=mastery&task='+taskId+'&topic='+topicId};
 const approvedTopics=recoveryScope(date,today,task).topics;
 const topic=approvedTopics.find(t=>t.topicId===topicId&&t.subject===subject);
 assert.ok(topic);
 const approvedIds=new Set(topic.concepts.flatMap(g=>g.ids));
 const ids=year8SupplyGroups[topicId][1].filter(g=>g.some(id=>!approvedIds.has(id))).slice(0,20).map(g=>g.find(id=>!approvedIds.has(id)));
 assert.equal(ids.length,20);
 const formalAttemptLog=ids.map((questionId,i)=>({attemptId:'qa-original-'+i,day:date,at:date+'T10:'+String(i).padStart(2,'0')+':00Z',dailyTaskId:taskId,subject,topicId,questionId,year:8,mode:'mastery',formal:true,repair:false,correct:i<score,assisted:false,hintUsed:false,scaffolded:false}));
 return {date,today,taskId,approvedTopics,state:{daily:[],dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog},approvedIds,task};
}
test('exact independent full legacy Daily mastery marks can validate existing credit without opening the Daily bank to Recovery',()=>{
 for(const input of [fixture('biology','bio-y8-food-tests','y8-mastery-a',14),fixture('french','fr-y8-s03-home-family-and-descriptions','y8-mastery-b',17)]){
  const original=JSON.stringify(input.state);const proof=evaluateV3PracticeRecovery(input);
  assert.equal(proof.eligible,true);assert.equal(proof.originalDailyEvidence,true);assert.equal(proof.originalCorrect,input.task.progress);assert.equal(proof.recoveryCorrect,0);
  const plan=planV3PracticeRecovery(input);assert.equal(plan.eligible,true,plan.reason);
  assert.equal(plan.remainingCredit,20-input.task.progress);assert.equal(plan.items.length,20-input.task.progress);
  assert.ok(plan.items.every(q=>input.approvedIds.has(q.questionId)));
  assert.equal(JSON.stringify(input.state),original);
 }
});
test('ambiguous, incomplete, assisted, wrong-scope or invented original mastery credit still fails closed',()=>{
 const changes=[
  x=>x.state.formalAttemptLog.pop(),
  x=>x.state.formalAttemptLog[0].questionId=x.state.formalAttemptLog[1].questionId,
  x=>x.state.formalAttemptLog[0].attemptId=x.state.formalAttemptLog[1].attemptId,
  x=>x.state.formalAttemptLog[0].topicId='another-topic',
  x=>x.state.formalAttemptLog[0].assisted=true,
  x=>x.state.formalAttemptLog[0].mode='standard',
  x=>x.task.progress=15,
  x=>x.approvedTopics=[]
 ];
 for(const change of changes){const input=fixture('biology','bio-y8-food-tests','y8-mastery-a',14);change(input);assert.equal(evaluateV3PracticeRecovery(input).eligible,false);}
});
test('full legacy review receipt from the Daily source recognises only exact saved credit, new questions stay Recovery-approved',()=>{
 const date='2026-12-24',today='2026-12-26',taskId='weakness-review',subject='french',topicId='fr-y8-s01-quick-rules';
 const task={id:taskId,dailyV3:true,planDate:date,assignedSubject:subject,assignedYear:8,assignedTopic:topicId,target:10,progress:8,done:false,href:'/study/french/practise?daily=1&locked=1&year=8&mode=weak&task='+taskId+'&topic='+topicId};
 const approvedTopics=recoveryScope(date,today,task).topics,topic=approvedTopics.find(t=>t.topicId===topicId),approvedIds=new Set(topic.concepts.flatMap(g=>g.ids));
 const ids=year8SupplyGroups[topicId][1].filter(g=>g.some(id=>!approvedIds.has(id))).slice(0,10).map(g=>g.find(id=>!approvedIds.has(id)));
 assert.equal(ids.length,10);
 const formalAttemptLog=ids.map((questionId,i)=>({attemptId:'test-review-'+i,day:date,at:date+'T10:'+String(i).padStart(2,'0')+':00Z',dailyTaskId:taskId,subject,topicId,questionId,year:8,mode:'weak',formal:true,repair:false,correct:i<8}));
 const state={daily:[],dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog},input={date,today,taskId,approvedTopics,state};
 const original=JSON.stringify(state);const proof=evaluateV3PracticeRecovery(input);assert.equal(proof.originalCorrect,8);assert.equal(proof.originalDailyEvidence,true);
 const plan=planV3PracticeRecovery(input);assert.equal(plan.eligible,true,plan.reason);assert.equal(plan.remainingCredit,2);assert.equal(plan.items.length,2);assert.ok(plan.items.every(q=>approvedIds.has(q.questionId)));assert.equal(JSON.stringify(state),original);
 for(const bad of [formalAttemptLog.slice(0,9),formalAttemptLog.map((e,i)=>i?e:{...e,questionId:'unknown'}),formalAttemptLog.map((e,i)=>i?e:{...e,assisted:true}),formalAttemptLog.map((e,i)=>i?e:{...e,attemptId:formalAttemptLog[1].attemptId}),formalAttemptLog.map((e,i)=>i?e:{...e,day:today}),formalAttemptLog.map((e,i)=>i?e:{...e,correct:false})])assert.equal(evaluateV3PracticeRecovery({...input,state:{...state,formalAttemptLog:bad}}).eligible,false);
});
