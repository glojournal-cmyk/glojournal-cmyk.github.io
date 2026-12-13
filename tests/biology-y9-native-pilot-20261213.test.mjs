import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildDailyV3,V3_APPROVED} from '../assets/daily-tasks-v3-20261122.js';
import {pinnedV3DailyPractice} from '../assets/daily-v3-pinned-practice-20261122.js';
const bank=JSON.parse(fs.readFileSync('qa-staging/biology-native-pilot-20261213/bank.json','utf8'));
const rows=bank.questions,topic=bank.topicId,day='2026-12-14';
const allowed=new Set(rows.map(q=>q.id));
// Proposed exact marker, isolated until the runtime and reservation gates pass.
// Deliberately compare literal selected choices; no punctuation-stripping.
function exact(q,input,subject){
 if(subject!=='biology'||!allowed.has(q?.id))return null;
 if(q.format!=='mc_single'||q.answer?.mode!=='choice'||q.options?.length!==6||new Set(q.options).size!==6||q.answer.accepted?.length!==1||!q.options.includes(q.answer.accepted[0]))return {ok:false,score:0,total:0};
 const ok=typeof input==='string'&&q.options.includes(input)&&input===q.answer.accepted[0];
 return {ok,score:Number(ok),total:1};
}
test('held payload only; exact candidate keys and all 75 wrong options',()=>{
 assert.equal(rows.length,15);assert.equal(new Set(rows.map(q=>q.family)).size,15);
 assert.equal(bank.releaseAuthorized,false);
 let good=0,bad=0;
 for(const q of rows){
  for(const flag of ['formal','ordinary','dailyEligible','production','masteryEvidence'])assert.equal(q[flag],false);
  for(const option of q.options){const ok=option===q.answer.accepted[0];assert.equal(exact(q,option,'biology').ok,ok,q.id);ok?good++:bad++}
  assert.equal(exact(q,'','biology').ok,false);
  assert.equal(exact(q,q.answer.accepted[0]+' ','biology').ok,false);
  assert.equal(exact(q,q.answer.accepted[0],'physics'),null);
 }
 assert.deepEqual([good,bad],[15,75]);
});
test('actual Daily planner and pinned loader work with isolated hypothetical approval, without touching current production or learner state',()=>{
 const entry={subject:'biology',year:9,topicId:topic,title:bank.title,academicQA:'approved',taughtVerified:true,concepts:rows.map(q=>({conceptId:q.conceptId,ids:[q.id],label:q.prompt,expectedAnswer:q.answer.accepted[0],sessionFamily:q.family,rotationGroups:q.rotationGroups}))};
 const state={today:day,daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[]};
 const before=JSON.stringify(state);
 assert.ok(!V3_APPROVED.year9Standard.some(e=>e.topicId===topic));
 const assignment=buildDailyV3(state,[],{...V3_APPROVED,year9Standard:[entry],year9Due:[entry]}).find(t=>t.id==='y8-standard-b');
 assert.equal(assignment.assignedTopic,topic);assert.equal(assignment.approvedQuestionIds.length,10);
 const loaded=pinnedV3DailyPractice({dailyLocked:true,taskId:assignment.id,assignment,subject:'biology',year:9,topicId:topic,day,questions:rows.map(q=>({...q,status:'enabled',dailyEligible:true,formal:true}))});
 assert.equal(loaded.issue,null);assert.equal(loaded.items.length,10);
 assert.equal(new Set(loaded.items.map(q=>q.family)).size,10);
 assert.equal(JSON.stringify(state),before);
});
test('no registration, no false independent credit, and explicit original concept aliases retained',()=>{
 assert.ok(!fs.readFileSync('content/catalog.json','utf8').includes(topic));
 assert.ok(!fs.readFileSync('assets/daily-v3-approved-content-20261122.js','utf8').includes(topic));
 assert.ok(rows.every(q=>q.rotationGroups?.length&&q.source_review?.content_sha256&&q.sourceRef));
});
