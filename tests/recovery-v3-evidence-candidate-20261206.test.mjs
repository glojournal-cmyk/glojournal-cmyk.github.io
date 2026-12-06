import test from 'node:test';
import assert from 'node:assert/strict';
import {recoveryWindow,recoveryOpen,scoreRecoveryEvidence,EXTRA_ID} from '../assets/recovery-v3-evidence-candidate-20261206.js';
const date='2026-12-06',at='2026-12-07T12:00:00Z';
const question=(id,subject='biology',year=8,topicId='topic')=>({questionId:id,conceptId:'concept-'+id,subject,year,topicId});
const slot=(id,taskId,requiredCorrect,questions)=>({id,taskId,requiredCorrect,questions});
const base=()=>({version:3,date,originalCorrectConceptIds:['already-earned'],slots:[
 slot('science','y8-standard-a',2,['s1','s2','s3'].map(x=>question(x))),
 slot('extra',EXTRA_ID,5,['e1','e2','e3','e4','e5','e6'].map(x=>question(x)))
]});
const row=(q,taskId,overrides={})=>({questionId:q.questionId,recoveryFor:date,day:'2026-12-07',at,formal:true,repair:false,correct:true,dailyTaskId:taskId,subject:q.subject,year:q.year,topicId:q.topicId,...overrides});
const rows=p=>p.slots.flatMap(s=>s.questions.map(q=>row(q,s.taskId)));
test('exact 48-hour London recovery window, including DST and invalid dates',()=>{
 const w=recoveryWindow(date);
 assert.equal(w.opensAt,Date.parse('2026-12-07T00:00:00Z'));
 assert.equal(w.closesAt,Date.parse('2026-12-09T00:00:00Z'));
 assert.equal(recoveryOpen(date,w.opensAt-1),false);
 assert.equal(recoveryOpen(date,w.opensAt),true);
 assert.equal(recoveryOpen(date,w.closesAt-1),true);
 assert.equal(recoveryOpen(date,w.closesAt),false);
 assert.equal(recoveryWindow('2026-02-30'),null);
 const spring=recoveryWindow('2026-03-27');
 assert.equal(spring.opensAt,Date.parse('2026-03-28T00:00:00Z'));
 assert.equal(spring.closesAt,Date.parse('2026-03-30T00:00:00Z'));
 const autumn=recoveryWindow('2026-10-23');
 assert.equal(autumn.opensAt,Date.parse('2026-10-23T23:00:00Z'));
 assert.equal(autumn.closesAt,Date.parse('2026-10-25T23:00:00Z'));
});
test('one extra-five slot per missed day; four extras never complete the day',()=>{
 const p=base(),r=rows(p);
 const partial=scoreRecoveryEvidence(p,r.filter(e=>!['e5','e6'].includes(e.questionId)));
 assert.equal(partial.valid,true);assert.equal(partial.slots.science.complete,true);
 assert.equal(partial.slots.extra.correct,4);assert.equal(partial.complete,false);
 assert.equal(scoreRecoveryEvidence(p,r.filter(e=>e.questionId!=='e6')).complete,true);
 assert.equal(scoreRecoveryEvidence(p,r).complete,true);
 p.slots.push(slot('extra2',EXTRA_ID,5,Array.from({length:5},(_,i)=>question('more'+i))));
 assert.equal(scoreRecoveryEvidence(p,r).valid,false);
});
test('repeat, wrong-first, aided, late, wrong day/task/topic and unapproved evidence never earns credit',()=>{
 const p=base(),q=p.slots[0].questions[0],r=p.slots[0].questions[1];
 const records=[
 row(q,'y8-standard-a',{correct:false}),
 row(q,'y8-standard-a',{questionId:q.questionId+'@retry',at:'2026-12-07T12:01:00Z'}),
 row(r,'y8-standard-a',{assisted:true}),
 row(r,'y8-standard-a',{at:'2026-12-09T00:00:00Z',day:'2026-12-09'}),
 row(r,'y8-standard-a',{day:'2026-12-08'}),
 row(r,'y8-standard-a',{recoveryFor:'2026-12-05'}),
 row(r,EXTRA_ID),row(r,'y8-standard-a',{topicId:'other'}),
 row(question('unapproved'),'y8-standard-a')
 ];
 const result=scoreRecoveryEvidence(p,records);
 assert.equal(result.slots.science.correct,0);assert.equal(result.slots.extra.correct,0);
 assert.equal(result.complete,false);
 assert.equal(scoreRecoveryEvidence(p,[...records].reverse()).slots.science.correct,0);
});
test('recovery plan fails closed for duplicated concepts, originally earned concepts and missing supplement',()=>{
 let p=base();p.slots[1].questions[0].conceptId=p.slots[0].questions[0].conceptId;
 assert.equal(scoreRecoveryEvidence(p,[]).valid,false);
 p=base();p.slots[0].questions[0].conceptId='already-earned';
 assert.equal(scoreRecoveryEvidence(p,[]).valid,false);
 p=base();p.slots.pop();assert.equal(scoreRecoveryEvidence(p,[]).valid,false);
});
test('Maths preserves 10 independent submissions and at least 9 correct; no fabricated choice',()=>{
 const p=base();const qs=Array.from({length:10},(_,i)=>({...question('m'+i,'maths',9,'math-topic'),correctOptionId:'B'}));
 p.slots[0]={...slot('math','maths-daily',9,qs),requiredSubmitted:10};
 const r=rows(p).map(e=>e.dailyTaskId==='maths-daily'?{...e,selectedOptionId:'B'}:e);
 const nine=r.map(e=>e.questionId==='m0'?{...e,selectedOptionId:'A',correct:false}:e);
 assert.equal(scoreRecoveryEvidence(p,nine).complete,true);
 assert.equal(scoreRecoveryEvidence(p,nine.filter(e=>e.questionId!=='m0')).complete,false);
 assert.equal(scoreRecoveryEvidence(p,nine.map(e=>e.questionId==='m1'?{...e,selectedOptionId:'A',correct:false}:e)).complete,false);
 assert.equal(scoreRecoveryEvidence(p,nine.map(e=>e.questionId==='m0'?{...e,selectedOptionId:'Z'}:e)).complete,false);
 assert.equal(scoreRecoveryEvidence(p,nine.map(e=>e.questionId==='m0'?{...e,selectedOptionId:'B',correct:false}:e)).complete,false);
});
