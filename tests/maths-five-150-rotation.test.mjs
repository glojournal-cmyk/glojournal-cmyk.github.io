import test from 'node:test';
import assert from 'node:assert/strict';
import {assignment,releaseForDay,releasedMathsTask,rotationStart,EXPANDED_FIVE} from '../assets/math-study/higher-daily-20261125.js';
import {revisedQuestions} from '../assets/math-study/higher-practice-revised-20261130.js';
import fs from 'node:fs';
const approved=JSON.parse(fs.readFileSync(new URL('../qa-staging/maths-academic-gate-20261129/formal-approval-20261202.json',import.meta.url))).items;
const day=i=>new Date(Date.UTC(2027,0,5+i)).toISOString().slice(0,10);
test('15-day cohort: exact approval, five topics, 2 per topic, unique lineages and keys',()=>{
 const seen=new Set();
 for(let n=0;n<15;n++){
  const date=day(n),pairs=assignment(date,'five-150-20270105');
  assert.deepEqual(pairs,assignment('2026-12-'+String(n+1).padStart(2,'0')));
  if(EXPANDED_FIVE)assert.deepEqual(assignment(date),pairs);
  else assert.equal(releaseForDay(date),'higher-35-20261125');
  const topics=new Map();
  for(const [id,k] of pairs){
   const q=revisedQuestions.find(x=>x.id===id),record=approved.find(x=>x.revisionId===id);
   assert.ok(record.dailyEligible&&record.taughtVerified&&record.academicQA==='approved');
   assert.equal(q.sourceId,record.sourceId);assert.equal(q.topic,record.topicId);assert.equal(q.key,k);
   assert(!seen.has(q.sourceId));seen.add(q.sourceId);topics.set(q.topic,1+(topics.get(q.topic)||0));
  }
  assert.deepEqual([...topics.values()],[2,2,2,2,2]);
  for(const version of ['higher-35-20261125','five-150-20270105']){
   const task=releasedMathsTask(date,[],version);
   assert.deepEqual(assignment(date,rotationStart(date,task)),assignment(date,version));
  }
 }
 assert.equal(seen.size,150);
});
test('cycle boundary, frozen history and no duplicated source in any 15-day window',()=>{
 assert.equal(releaseForDay('2027-01-04'),'y9-word-papers-200-20261216');
 if(!EXPANDED_FIVE)return;
 const qmap=new Map(revisedQuestions.map(q=>[q.id,q.sourceId]));
 for(let start=0;start<30;start++){
  const ids=Array.from({length:15},(_,i)=>assignment(day(start+i)).map(([id])=>qmap.get(id))).flat();
  assert.equal(new Set(ids).size,150);
 }
});
