import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
import {buildDailyV3,languageEvidence,V3_APPROVED} from '../assets/daily-tasks-v3-20261122.js';

const entries=[...V3_ACADEMIC_WHITELIST.latin,...V3_ACADEMIC_WHITELIST.french,...V3_ACADEMIC_WHITELIST.y9];
const load=t=>fs.readFileSync('content/topics/'+t.topicId+'.json','utf8');
const sourceSha=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const day='2026-12-06';
const state=(extra={})=>({today:day,daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[],...extra});
const syntheticLegacy=()=>[
 ['french-vocab',30,8],['latin-vocab',30,8],['latin-standard',10,8],
 ['y8-standard-a',10,8],['y8-standard-b',10,8],['y8-mastery-a',20,8],
 ['y8-mastery-b',20,8],['weakness-review',10,8],['due-review',10,8],['year9-light',15,9]
].map(([id,target,assignedYear])=>({id,target,assignedYear,progress:0,planDate:day}));
test('Standard tasks have at least eight fresh assignments worth of reviewed questions per component',()=>{
 for(const [topics,quota] of [[V3_APPROVED.languageGrammar.latin,5],[V3_APPROVED.languageGrammar.french,5],[V3_APPROVED.year9Standard,10]]){
   assert.ok(topics.reduce((n,t)=>n+Math.floor(t.concepts.length/quota),0)>=8);
 }
 const concepts=entries.flatMap(t=>t.concepts.map(g=>g.conceptId));
 const ids=entries.flatMap(t=>t.concepts.flatMap(g=>g.ids));
 assert.ok(ids.length>=160);
 assert.equal(new Set(ids).size,ids.length);
 assert.equal(new Set(concepts).size,ids.length);
 assert.ok(entries.every(t=>t.academicQA==='approved'&&t.taughtVerified===true&&t.teacherSource));
 assert.ok(entries.every(t=>t.concepts.every(q=>q.sourceRef&&q.label&&q.expectedAnswer)));
});
test('Every approved ID resolves to the SAME unchanged source bank, correct key, and active unscaffolded formal status',()=>{
 for(const t of entries){
   const src=load(t);
   assert.equal(sourceSha(src),t.bankSourceSha,'Source changed: repeat independent academic QA before import: '+t.topicId);
   const d=JSON.parse(src);
   assert.equal(d.topicId,t.topicId);
   assert.equal(Number(d.year),t.year);
   assert.equal(d.subject,t.subject);
   assert.equal(d.status,'enabled');
   for(const group of t.concepts){
     assert.equal(group.ids.length,1,'Only one independent approved attempt per concept in initial whitelist');
     const q=d.questions.filter(r=>r.id===group.ids[0]);
     assert.equal(q.length,1,group.ids[0]);
     const item=q[0];
     assert.equal(item.conceptId,group.conceptId,group.ids[0]);
     assert.equal(item.status,'enabled',group.ids[0]);
     assert.notEqual(item.preview,true,group.ids[0]);
     assert.notEqual(item.formal,false,group.ids[0]);
     assert.notEqual(item._repair,true,group.ids[0]);
     assert.equal(item.format,group.format,group.ids[0]);
     assert.ok(item.answer?.accepted?.includes(group.expectedAnswer),group.ids[0]);
     assert.ok(item.feedback?.short?.trim()&&item.feedback?.steps?.some(s=>s.length>10),group.ids[0]);
     if(item.format==='mc_single'){
       assert.equal(item.answer.accepted.length,1,group.ids[0]);
       assert.equal(item.options.filter(x=>x===group.expectedAnswer).length,1,group.ids[0]);
       assert.equal(new Set(item.options).size,item.options.length,group.ids[0]);
     }else{
       assert.ok(['typed_equivalent','typed_exact','controlled_translation','typed_short'].includes(item.format),group.ids[0]);
       assert.equal(item.answer.mode,'exact_or_equivalent',group.ids[0]);
       // Accent forgiveness is required, EXCEPT for a reviewed accent-sensitive item
       // (e.g. a vs à) whose accepted answers contain no diacritics at all, so a
       // missing accent can never be penalised there.
       if(t.subject==='french'){
         const sensitive=typeof item.answer.accentSensitive==='string'&&item.answer.accentSensitive.length>20&&
           item.answer.accepted.every(v=>v.normalize('NFD')===v.normalize('NFD').replace(/[\u0300-\u036f]/g,''));
         assert.equal(item.answer.normalization?.ignoreFrenchDiacriticsForScore,sensitive?false:true,group.ids[0]);
       }
     }
   }
 }
});
test('Every approved Year 9 topic genuinely has ten independently keyed, pre-existing question IDs',()=>{
 for(const t of V3_APPROVED.year9Standard){
  assert.equal(t.year,9);
  assert.ok(t.concepts.length>=10);
  if(t.scienceStandardB===true){
   assert.equal(t.academicQA,'approved');
   assert.equal(t.taughtVerified,true);
   assert.equal(new Set(t.concepts.map(g=>g.conceptId)).size,t.concepts.length);
   assert.ok(t.concepts.every(g=>g.ids.length&&g.expectedAnswer&&g.label));
   continue;
  }
  assert.equal(new Set(t.concepts.map(g=>g.label)).size,t.concepts.length);
  assert.equal(new Set(t.concepts.map(g=>g.expectedAnswer.toLocaleLowerCase())).size,t.concepts.length);
 }
});
test('Real Language 5+5 per-subject completed receipt is isolated from old Latin Standard credit',()=>{
 const plan=buildDailyV3(state(),syntheticLegacy());
 const split=plan.find(t=>t.id==='languages-standard').languageSplit;
 const oldHistory=Array.from({length:10},(_,i)=>({day,dailyTaskId:'latin-standard',subject:'latin',questionId:'prior-'+i,correct:true,formal:true}));
 const latin=split.latin.approvedQuestionIds.map(id=>({day,dailyTaskId:'languages-standard',subject:'latin',year:8,topicId:split.latin.topicId,questionId:id,correct:true,formal:true}));
 let s=state({daily:plan,formalAttemptLog:[...oldHistory,...latin]});
 let result=languageEvidence(s,day);
 assert.equal(result.progress,5);
 assert.equal(result.completed,false);
 assert.equal(result.french.correct,0);
 const french=split.french.approvedQuestionIds.map(id=>({day,dailyTaskId:'languages-standard',subject:'french',year:8,topicId:split.french.topicId,questionId:id,correct:true,formal:true}));
 s.formalAttemptLog.push(...french);
 result=languageEvidence(s,day);
 assert.equal(result.completed,true);
 assert.equal(result.progress,10);
 assert.equal(result.latin.correct,5);
 assert.equal(result.french.correct,5);
});
test('One subject cannot take the other subject’s marked ID, nor extra out-of-pool answers',()=>{
 const plan=buildDailyV3(state(),syntheticLegacy());
 const split=plan.find(t=>t.id==='languages-standard').languageSplit;
 const extra=[
   ...split.latin.approvedQuestionIds.map(id=>({day,dailyTaskId:'languages-standard',subject:'french',year:8,topicId:split.french.topicId,questionId:id,correct:true,formal:true})),
   ...Array.from({length:8},(_,i)=>({day,dailyTaskId:'languages-standard',subject:'latin',year:8,topicId:split.latin.topicId,questionId:'unapproved-'+i,correct:true,formal:true}))
 ];
 const result=languageEvidence(state({daily:plan,formalAttemptLog:extra}),day);
 assert.equal(result.progress,0);
 assert.equal(result.completed,false);
});

test('Eight consecutive fully correct days select distinct approved Standard questions and preserve dated assignments',()=>{
 const prior=state(),used=new Set();
 for(let i=0;i<8;i++){
   const today=new Date(Date.UTC(2026,11,11+i)).toISOString().slice(0,10);
   const before=JSON.stringify(prior.dailyLog);
   const plan=buildDailyV3({...prior,today},syntheticLegacy().map(t=>({...t,planDate:today})));
   assert.equal(plan.reduce((sum,t)=>sum+t.target,0),175);
   const lang=plan.find(t=>t.id==='languages-standard'),b=plan.find(t=>t.id==='y8-standard-b');
   assert.equal(b.assignedYear,9);
   for(const [row,count] of [[lang.languageSplit.latin,5],[lang.languageSplit.french,5],[b,10]]){
     assert.equal(row.approvedQuestionIds.length,count);
     for(const id of row.approvedQuestionIds){
       assert.ok(!used.has(id),today+' repeated '+id);
       used.add(id);prior.seenCorrect[id]=1;
     }
   }
   assert.equal(JSON.stringify(prior.dailyLog),before);
   prior.dailyLog[today]={tasks:plan};
 }
 assert.equal(used.size,160);
});
