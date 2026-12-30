import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {HISTORICAL_BIOLOGY_ALCOHOL_RECOVERY_APPROVED as manifest} from '../assets/historical-biology-alcohol-recovery-approved-20261213.js';
import {planV3PracticeRecovery,approvedPracticeRecoveryTopics} from '../assets/daily-v3-practice-recovery-plan-20261206.js';
const date='2026-12-12',today='2026-12-13',topic=manifest[0].topicId;
const task={id:'y8-standard-a',title:'Alcohol recovery fixture',dailyV3:true,planDate:date,planVersion:3,target:10,progress:0,done:false,assignedSubject:'biology',assignedYear:8,assignedTopic:topic,href:'/study/biology/practise?daily=1&locked=1&year=8&mode=standard&task=y8-standard-a&topic='+topic};
const fixture=t=>({today,daily:[],dailyLog:{[date]:{date,tasks:[t],done:0,total:1,complete:false}},formalAttemptLog:[]});
test('six reviewed concepts match enabled bank, exact keys and allowed formats',()=>{
 const bank=JSON.parse(readFileSync(new URL('../content/topics/'+topic+'.json',import.meta.url),'utf8'));
 assert.equal(manifest[0].concepts.length,6);
 for(const group of manifest[0].concepts){
  assert.equal(group.ids.length,1);assert.ok(group.sourceRef);
  const q=bank.questions.find(x=>x.id===group.ids[0]);
  assert.ok(q);assert.equal(q.status,'enabled');assert.equal(q.preview,false);assert.equal(q.ordinary,true);
  assert.equal(q.conceptId,group.conceptId);assert.equal(q.format,group.format);
  assert.equal(q.answer.accepted[0],group.expectedAnswer);assert.ok(!q.answer.practiceFeedbackOnly);
  if(q.format==='mc_single')assert.equal(q.options.filter(x=>x===group.expectedAnswer).length,1);
 }
 assert.ok(!manifest[0].concepts.some(g=>/caffeine|association/.test(g.conceptId)));
});
test('allocate 10 missing credits without extra presentations without altering saved history',()=>{
 const state=fixture(task),before=JSON.stringify(state),out=planV3PracticeRecovery({state,date,today,taskId:task.id});
 assert.equal(out.eligible,true,JSON.stringify(out));assert.equal(out.items.length,10);
 assert.equal(out.items.filter(x=>x.purpose==='missing-credit').length,10);assert.equal(out.items.filter(x=>x.purpose==='extra-practice').length,0);
 assert.equal(new Set(out.items.map(x=>x.slotId)).size,10);assert.ok(out.items.some(x=>x.repeated));
 assert.ok(out.items.every(x=>manifest[0].concepts.some(g=>g.ids.includes(x.questionId))));
 assert.equal(JSON.stringify(state),before);assert.equal(out.masteryAwarded,false);
});
test('unverified old credit and future spring topic remain blocked',()=>{
 const missing={...task,progress:1},a=planV3PracticeRecovery({state:fixture(missing),date,today,taskId:missing.id});
 assert.equal(a.reason,'historical-evidence-mismatch');
 const p={...task,id:'year9-light',assignedSubject:'physics',assignedYear:9,assignedTopic:'phys-y9-p11',target:15,href:'/study/physics/practise?daily=1&locked=1&year=9&mode=standard&task=year9-light&topic=phys-y9-p11'};
 const b=planV3PracticeRecovery({state:fixture(p),date,today,taskId:p.id});assert.equal(b.reason,'unapproved-topic');
});
