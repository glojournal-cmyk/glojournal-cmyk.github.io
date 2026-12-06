import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
// Extract the exact deployed-source functions without loading browser dependencies.
const s=fs.readFileSync('assets/daily-tasks-v3-20261122.js','utf8');
const w=fs.readFileSync('assets/daily-v3-approved-content-20261122.js','utf8');
const manifest=JSON.parse(w.slice(w.indexOf('Object.freeze(')+14,w.lastIndexOf(')')));
const start=s.indexOf('const dayOf='),end=s.indexOf('export function languageEvidence');
assert.ok(start>=0&&end>start);
const F=new Function(s.slice(start,end).replaceAll('export function ','function ')+';return {chooseApprovedTopic,distinctApprovedConcepts,v3ScopedQuestionEvidence};')();
const day='2026-12-06',ids=Array.from({length:10},(_,i)=>'Y9BIO-CELLDNA-'+String(i+1).padStart(3,'0'));
const make=(subject,topic,ids,concepts)=>({id:'y8-standard-b',dailyV3:true,planDate:day,assignedYear:9,assignedSubject:subject,assignedTopic:topic,target:10,approvedQuestionIds:ids,approvedConceptByQuestion:concepts});
const t=make('biology','bio-y9-b1',ids,Object.fromEntries(ids.map(i=>[i,i])));
const ev=(t,formal,overrides={})=>t.approvedQuestionIds.map(id=>({day,dailyTaskId:t.id,subject:t.assignedSubject,year:9,topicId:t.assignedTopic,questionId:id,formal,correct:true,...overrides}));
const approved=manifest.y9.find(x=>x.subject==='chemistry'&&x.academicQA==='approved');
const g=F.distinctApprovedConcepts(approved,{}).slice(0,10);
assert.equal(g.length,10);
const at=make(approved.subject,approved.topicId,g.map(x=>x.ids[0]),Object.fromEntries(g.map(x=>[x.ids[0],x.conceptId])));
const mixedIds=[...at.approvedQuestionIds.slice(0,9),ids[0]],mixed=make(at.assignedSubject,at.assignedTopic,mixedIds,Object.fromEntries(mixedIds.map(i=>[i,i])));
test('held candidate IDs absent from current approved V3 pools',()=>{
 assert.ok(!manifest.y9.some(e=>e.concepts?.some(c=>c.ids?.some(id=>/^Y9BIO-CELLDNA-\d{3}$/.test(id)))));
 assert.equal(F.chooseApprovedTopic(manifest.y9,{},9,'biology',10),null);
});
for(const [name,task,log,a,c] of [
 ['preview',t,ev(t,false),0,0],['unapproved in legitimate chemistry task',at,ev(t,true),0,0],
 ['supply blocked',{...t,supplyBlocked:true},ev(t,true),0,0],
 ['restored unauthorized formal',t,ev(t,true),0,0],['mixed unauthorized card',mixed,ev(mixed,true),0,0],
 ['approved',at,ev(at,true),10,10],['repeat',at,[...ev(at,true),...ev(at,true)],10,10],
 ['repair',at,ev(at,true,{repair:true}),0,0],['hint',at,ev(at,true,{hintUsed:true}),10,0],
 ['wrong then right',at,[...ev(at,true,{correct:false}),...ev(at,true)],10,0],
 ['wrong day',at,ev(at,true,{day:'2026-12-05'}),0,0],['recovery',at,ev(at,true,{recoveryFor:'2026-12-05'}),0,0],
 ['cross-task reservation',at,[...ev(at,true),...ev(at,true,{dailyTaskId:'due-review'})],0,0]
])test(name,()=>assert.deepEqual(F.v3ScopedQuestionEvidence({formalAttemptLog:log},task,day),{attempts:a,correct:c,completed:c===10}));
for(const taskId of ['due-review','weakness-review'])test('held restored '+taskId,()=>{
 const task={...t,id:taskId};assert.deepEqual(F.v3ScopedQuestionEvidence({formalAttemptLog:ev(task,true)},task,day),{attempts:0,correct:0,completed:false});
});
