import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareV3VocabRecovery,protectPendingVocabulary,scoreV3VocabRecovery} from '../assets/daily-v3-vocab-recovery-ledger-20261206.js';
import {vocabRecoveryHref,vocabRecoverySession,submitV3VocabRecovery} from '../assets/daily-v3-vocab-recovery-submit-20261206.js';
import {readVocabularyBanks} from '../assets/vocabulary-bank-read.js';
import {academicPlanInput,dailyAcademicReservations,dailyQuestionReserved,dailyVocabReservations} from '../assets/recovery-cross-plan-reservations-20261206.js';

function vocabularyFixture(dailyFirst){
 const date='2026-12-06',today='2026-12-07',subject='latin',id=subject+'-vocab';
 const task={id,planDate:date,dailyV3:true,vocabSplit:true,target:30,progress:0,done:false};
 const rows=new Map(),storage={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v)};
 const pool=[[8,55],[9,19]].flatMap(([year,count])=>Array.from({length:count},(_,i)=>{
  const questionId='latin-'+year+'-'+i,topicId='latin-'+year+'-words';
  return {questionId,topicId,concept:'latin-y'+year+'-vocab-word'+year+'-'+i,year,question:{
   id:questionId,topicId,format:'typed_exact',formal:true,prompt:'Translate the assigned word',answer:{accepted:['correct']}
  }};
 }));
 const daily=pool.filter(q=>q.year===9).slice(-10);
 const state={daily:[{...task,planDate:today}],dailyLog:{[date]:{date,tasks:[task]}},formalAttemptLog:[],dailyVocabByDay:{}};
 const event=(q,recoveryFor,slotId=q.questionId)=>({
  day:today,at:today+'T12:00:00Z',recoveryFor,subject,dailyTaskId:id,questionId:q.questionId,topicId:q.topicId,year:q.year,
  vocabConcept:q.concept,attemptId:slotId,slotId,formal:true,correct:true
 });
 if(dailyFirst)state.formalAttemptLog=daily.map(q=>({...event(q,null),dailyVocab:subject}));
 return {state,pool,date,today,subject,storage,rows,daily,event,now:today+'T09:00:00Z'};
}

for(const dailyFirst of [false,true])test('Latin Recovery preserves ten distinct Daily Year 9 words with a 19-concept bank ('+(dailyFirst?'Daily first':'Recovery first')+')',()=>{
 const f=vocabularyFixture(dailyFirst);
 const forecast=protectPendingVocabulary(f,{ready:true,ids:new Set(),vocab:new Set()});
 assert.equal(f.rows.size,0);
 const result=prepareV3VocabRecovery(f);
 assert.equal(result.eligible,true,result.reason);
 const items=result.record.items;
 assert.deepEqual(forecast.vocab,new Set(items.map(q=>q.concept)));
 assert.equal(new Set(items.map(q=>q.slotId)).size,35);
 assert.equal(items.filter(q=>q.year===9&&q.purpose==='missing-credit').length,10);
 assert.ok(items.some(q=>q.year===9&&q.repeated&&q.purpose==='missing-credit'));
 assert.ok(items.filter(q=>q.repeated).every(q=>q.presentation>=2));
 assert.equal(f.daily.some(q=>forecast.vocab.has(q.concept)),false);
 if(!dailyFirst)f.state.formalAttemptLog=f.daily.map(q=>({...f.event(q,null),dailyVocab:f.subject}));
 const dailyEvidence=structuredClone(f.state.formalAttemptLog);
 for(const q of items)f.state.formalAttemptLog.push(f.event(q,f.date,q.slotId));
 assert.equal(scoreV3VocabRecovery(f).complete,true);
 assert.deepEqual(f.state.formalAttemptLog.slice(0,10),dailyEvidence);
 assert.equal(f.state.daily[0].progress,0);
});

test('a repeat presentation has its own immutable slot and rejects stale submission from its first presentation',async()=>{
 const f=vocabularyFixture(false),prepared=prepareV3VocabRecovery(f);
 const items=prepared.record.items,index=items.findIndex(q=>q.repeated);
 f.state.formalAttemptLog=items.slice(0,index).map(q=>f.event(q,f.date,q.slotId));
 const search='?'+vocabRecoveryHref(f.date,f.subject).split('?')[1];
 const slot=vocabRecoverySession({...f,search}).question;
 assert.equal(slot.slotId,items[index].slotId);
 const args={...f,search,store:{getState:()=>f.state},questionId:slot.id,slotId:slot.id,answer:'correct'};
 assert.deepEqual(await submitV3VocabRecovery(args),{saved:false,reason:'not-next-approved-word'});
 assert.equal(f.state.formalAttemptLog.length,index);
});

test('Recovery respects issued grammar pins and both identities from a legacy encounter',()=>{
 const f=vocabularyFixture(false),[pinned,legacy]=f.pool;
 f.state.daily.push({id:'languages-standard',dailyV3:true,planDate:f.today,
  languageSplit:{latin:{approvedQuestionIds:[pinned.questionId]}}});
 const legacyEncounter={...f.event(legacy,null),vocabConcept:'older-record-word-alias',dailyTaskId:'languages-standard'};
 f.state.formalAttemptLog.push(legacyEncounter);
 const result=prepareV3VocabRecovery(f);
 assert.equal(result.eligible,true,result.reason);
 assert.ok(result.record.items.every(q=>q.concept!==pinned.concept&&q.concept!==legacy.concept));
 for(const q of result.record.items)f.state.formalAttemptLog.push(f.event(q,f.date,q.slotId));
 assert.equal(scoreV3VocabRecovery(f).complete,true);
 assert.deepEqual(f.state.formalAttemptLog[0],legacyEncounter);
});

test('issued adaptive Daily topics and committed Recovery vocabulary protect their shared question IDs in both directions',()=>{
 const f=vocabularyFixture(false),topicId='latin-issued-adaptive-topic';
 for(const q of f.pool.slice(0,6)){q.topicId=topicId;q.question.topicId=topicId}
 f.state.daily.push({id:'y8-mastery-a',dailyV3:true,planDate:f.today,assignedSubject:f.subject,assignedTopic:topicId});
 const result=prepareV3VocabRecovery(f);
 assert.equal(result.eligible,true,result.reason);
 assert.ok(result.record.items.every(q=>q.topicId!==topicId));
 const held=dailyAcademicReservations(f.storage,f.today,f.state);
 assert.equal(held.ready,true);
 assert.ok(result.record.items.every(q=>dailyQuestionReserved({id:q.questionId},held)));
 assert.ok(f.pool.slice(0,6).every(q=>!dailyQuestionReserved({id:q.questionId},held)));
});

test('Recovery reserves the unanswered words of the current protected Daily draft without a second quota hold',()=>{
 const f=vocabularyFixture(false),id='latin-vocab';
 const daily=f.pool.filter(q=>q.year===9).slice(0,10);
 const key=JSON.stringify(['latin',8,'locked-task','',id,'y8vocab',id,'',f.today]);
 const drafts=[[key,{daily:true,dailyTaskId:id,planDate:f.today,base:daily.map(q=>({id:q.questionId}))}]];
 const result=prepareV3VocabRecovery({...f,drafts});
 assert.equal(result.eligible,true,result.reason);
 assert.ok(result.record.items.every(q=>!daily.some(d=>d.concept===q.concept)));
 const year9Missing=result.record.items.filter(q=>q.year===9&&q.purpose==='missing-credit');
 assert.equal(new Set(year9Missing.map(q=>q.concept)).size,9);
 assert.equal(year9Missing.filter(q=>q.repeated).length,1);
});

test('an open Daily draft holds its exact question for all other allocators while the original task can still submit',()=>{
 const f=vocabularyFixture(false),id='latin-vocab',q=f.pool[0];
 const key=JSON.stringify(['latin',8,'locked-task','',id,'y8vocab',id,'',f.today]);
 const prior=globalThis.LuxPracticeDrafts;
 globalThis.LuxPracticeDrafts={entries:()=>[[key,{daily:true,dailyTaskId:id,planDate:f.today,base:[{id:q.questionId}]}]]};
 try{
  const held=dailyAcademicReservations(f.storage,f.today,f.state,'y8-mastery-a');
  assert.equal(dailyQuestionReserved({id:q.questionId},held),true);
  assert.equal(dailyQuestionReserved({id:q.questionId},dailyVocabReservations(f.storage,f.today,f.subject,f.state)),false);
  assert.ok(academicPlanInput({...f,taskId:'y8-mastery-a'},'practice').reservedItems.some(p=>p.questionId===q.questionId));
 }finally{if(prior===undefined)delete globalThis.LuxPracticeDrafts;else globalThis.LuxPracticeDrafts=prior}
});

test('the shared vocabulary reader retries failed banks and never publishes partial supply',async()=>{
 const topics=['latin-school','latin-grammar','latin-year9'].map(topicId=>({topicId}));
 const attempts=new Map();
 const result=await readVocabularyBanks(topics,async id=>{
  const count=(attempts.get(id)||0)+1;attempts.set(id,count);
  if(id==='latin-year9'&&count===1)throw Error('temporary network failure');
  return {topicId:id};
 });
 assert.deepEqual(result,topics);
 assert.equal(attempts.get('latin-year9'),2);
 await assert.rejects(readVocabularyBanks(topics,async id=>{
  if(id==='latin-year9')throw Error('unavailable');
  return {topicId:id};
 }),/unavailable/);
 await assert.rejects(readVocabularyBanks(topics,()=>new Promise(()=>{}),{timeout:20}),/timed out/);
});
