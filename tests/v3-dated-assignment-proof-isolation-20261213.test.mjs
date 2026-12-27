import assert from 'node:assert/strict';
import test from 'node:test';
import {mergeDailyRecordRow,mergeDailyHistory} from '../assets/daily-record-integrity-20261018.js';
const date='2026-12-12',id='weakness-review';
const task=(subject,topic,progress)=>({id,dailyV3:true,planVersion:3,planDate:date,target:10,progress,done:progress===10,assignedSubject:subject,assignedTopic:topic,assignedYear:8,href:'/study/'+subject+'/practise?daily=1&locked=1&year=8&mode=weak&task='+id+'&topic='+topic,...(progress?{verifiedCorrectIds:Array.from({length:progress},(_,i)=>topic+'-q'+i),verifiedCorrectSlots:progress,verifiedCorrectAssignment:[date,id,subject,topic,8,'weak',10].join('|')}: {})});
const french=task('french','fr-y8-s01-quick-rules',0),chem=task('chemistry','chem-y8-formulae-valency',8);
const row=t=>({date,tasks:[t],done:0,total:1,complete:false});
test('zero French row cannot inherit eight Chemistry answers',()=>{
 for(const [a,b] of [[french,chem],[chem,french]]){
  const before=JSON.stringify([a,b]),merged=mergeDailyRecordRow(row(a),row(b),date);
  assert.deepEqual(merged.tasks[0],a);assert.ok(merged.preRestoreTasks.some(t=>JSON.stringify(t)===JSON.stringify(b)));assert.equal(JSON.stringify([a,b]),before);
 }
});
test('two different started assignments remain separate; previous saved row preserved',()=>{
 const started=task('french','fr-y8-s01-quick-rules',1);
 assert.deepEqual(mergeDailyRecordRow(row(started),row(chem),date).tasks[0],started);
 assert.deepEqual(mergeDailyRecordRow(row(chem),row(started),date).tasks[0],chem);
});
test('same assignment preserves real progression and different-date rows remain isolated',()=>{
 const later=task('chemistry','chem-y8-formulae-valency',9);
 assert.equal(mergeDailyRecordRow(row(chem),row(later),date).tasks[0].progress,9);
 const prior={'2026-12-11':{...row(french),date:'2026-12-11'}};
 const result=mergeDailyHistory(prior,{[date]:row(chem)});
 assert.deepEqual(result['2026-12-11'],prior['2026-12-11']);assert.deepEqual(result[date].tasks[0],chem);
});
test('different language split never receives the earlier five marks',()=>{
 const old={id:'languages-standard',dailyV3:true,planDate:date,target:10,progress:5,
   languageSplit:{latin:{topicId:'old',approvedQuestionIds:['old-1']}}};
 const incoming={...old,progress:0,languageSplit:{latin:{topicId:'new',approvedQuestionIds:['new-1']}}};
 assert.deepEqual(mergeDailyRecordRow(row(old),row(incoming),date).tasks[0],{...old,done:false});
});
test('retain scored competing language behind empty original issued scope without losing either',()=>{
 const prev={id:'languages-standard',dailyV3:true,planDate:date,target:10,progress:0,done:false,languageSplit:{latin:{topicId:'stale',approvedQuestionIds:['stale-q']}}};
 const restored={...prev,progress:5,languageSplit:{latin:{topicId:'original',approvedQuestionIds:['original-q']}}};
 const result=mergeDailyRecordRow(row(prev),row(restored),date);
 assert.deepEqual(result.tasks[0],prev);
 assert.deepEqual(result.preRestoreTasks,[restored]);
 assert.deepEqual(mergeDailyRecordRow(result,row(restored),date).preRestoreTasks,[restored]);
});
test('zero-score competing scoped assignments remain separate in audit history',()=>{
 const first=task('chemistry','old-topic',0),second=task('biology','new-topic',0);
 const result=mergeDailyRecordRow(row(first),row(second),date);
 assert.deepEqual(result.tasks[0],{...first,done:false});
 assert.deepEqual(result.preRestoreTasks,[second]);
});
