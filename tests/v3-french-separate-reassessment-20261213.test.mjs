import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {REASSESS_KEY,reassessmentScope,reassessmentQuestions,reassessmentState,submitReassessment} from '../assets/v3-french-separate-reassessment-20261213.js';
const date='2026-12-12',today='2026-12-13',base={dailyV3:true,planDate:date,done:false,supplyBlocked:false};
const vocab={...base,id:'french-vocab',vocabSplit:true,progress:12,target:30,href:'/study/french/practise?daily=1&locked=1&year=8&mode=y8vocab&task=french-vocab'};
const quick={...base,id:'weakness-review',progress:9,target:10,assignedSubject:'french',assignedYear:8,assignedTopic:'fr-y8-s01-quick-rules',href:'/study/french/practise?daily=1&locked=1&year=8&mode=weak&task=weakness-review&topic=fr-y8-s01-quick-rules'};
const bank=JSON.parse(fs.readFileSync(new URL('../content/topics/fr-y8-s01-quick-rules.json',import.meta.url),'utf8'));
const pool=[...Array.from({length:40},(_,i)=>word(8,i)),...Array.from({length:20},(_,i)=>word(9,i))];
function word(year,i){const id='synthetic-'+year+'-'+i;return {year,concept:id,questionId:id,topicId:'topic-'+year,question:{id,topicId:'topic-'+year,format:'typed_exact',prompt:'Word '+i,answer:{accepted:['answer']},status:'enabled',stimulus:{text:'word'}}}}
const marker=(q,a)=>({ok:q.answer.accepted.includes(a),model:q.answer.accepted[0]});
const store=()=>{const map=new Map;return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
test('exact scope, full replacement quotas, no unapproved year or mixed subjects',()=>{
 assert.ok(reassessmentScope({date,today,task:vocab}));assert.ok(reassessmentScope({date,today,task:quick}));
 assert.equal(reassessmentScope({date,today:'2026-12-15',task:vocab}),null);
 assert.equal(reassessmentScope({date,today,task:{...quick,assignedSubject:'chemistry'}}),null);
 const rows=reassessmentQuestions({task:vocab,pool});
 assert.equal(rows.length,35);assert.equal(rows.filter(r=>!r.extra&&r.year===8).length,20);assert.equal(rows.filter(r=>!r.extra&&r.year===9).length,10);assert.equal(new Set(rows.map(r=>r.concept)).size,35);
 assert.deepEqual(reassessmentQuestions({task:vocab,pool:pool.filter(p=>p.year===8)}),[]);
 const rules=reassessmentQuestions({task:quick,bank});
 assert.equal(rules.length,15);assert.equal(new Set(rules.slice(0,10).map(r=>r.concept)).size,10);assert.equal(new Set(rules.map(r=>r.slot)).size,15);assert.equal(rules.filter(r=>r.extra).length,5);
});
test('new evidence saved and independently re-marked, old marks untouched, replay refused',()=>{
 const storage=store(),scope=reassessmentScope({date,today,task:quick}),rows=reassessmentQuestions({task:quick,bank}),before=JSON.stringify(quick),args={scope,rows,storage,mark:marker};
 assert.equal(reassessmentState(args).correct,0);
 for(const r of rows){const result=submitReassessment({...args,slot:r.slot,answer:r.question.answer.accepted[0]});assert.equal(result.ok,true);assert.equal(submitReassessment({...args,slot:r.slot,answer:r.question.answer.accepted[0]}).ok,false)}
 const final=reassessmentState(args);assert.equal(final.passed,true);assert.equal(final.correct,10);assert.equal(final.extraSubmitted,5);assert.equal(JSON.stringify(quick),before);
 const saved=JSON.parse(storage.getItem(REASSESS_KEY));saved[scope.key].answers[0].correct=false;storage.setItem(REASSESS_KEY,JSON.stringify(saved));assert.equal(reassessmentState(args).ok,false);
});
test('wrong first answer stays wrong; quota or changed assignment fails closed',()=>{
 const storage=store(),scope=reassessmentScope({date,today,task:vocab}),rows=reassessmentQuestions({task:vocab,pool}),args={scope,rows,storage,mark:marker};
 for(let i=0;i<rows.length;i++)assert.equal(submitReassessment({...args,slot:rows[i].slot,answer:i===0?'wrong':'answer'}).ok,true);
 const final=reassessmentState(args);assert.equal(final.finished,true);assert.equal(final.passed,false);assert.equal(final.correct,29);assert.equal(vocab.progress,12);
 assert.equal(reassessmentState({...args,scope:reassessmentScope({date,today,task:{...vocab,progress:13}})}).ok,false);
 assert.equal(submitReassessment({...args,storage:{getItem:()=>null,setItem:()=>{throw Error('quota')}},slot:rows[0].slot,answer:'answer'}).ok,false);
});
