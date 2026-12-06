import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {SCIENCE_STANDARD_B_INDEX as index} from '../assets/science-standard-b-candidate-index-20261206.js';
import {SCIENCE_STANDARD_B_PAYLOADS as payloads} from '../assets/science-standard-b-candidate-payloads-20261206.js';
import {SCIENCE_STANDARD_B_RELEASE,RELEASED_SCIENCE_STANDARD_B,scienceReleaseEntries} from '../assets/science-standard-b-release-20261206.js';
import {loadScienceStandardBOverlay,scienceStandardGroups,reuseReleasedScienceGroups} from '../assets/science-standard-b-runtime-20261206.js';
import {counterfactualScienceEntries,scienceCandidateManifest} from '../scripts/science-standard-b-preview-manifest-20261206.mjs';
import {buildDailyV3,V3_APPROVED,v3ScopedQuestionEvidence} from '../assets/daily-tasks-v3-20261122.js';
import {pinnedV3DailyPractice} from '../assets/daily-v3-pinned-practice-20261122.js';
const sha=q=>createHash('sha256').update(JSON.stringify(q)).digest('hex');
const base=()=>({today:'2026-12-07',daily:[],dailyLog:{},formalAttemptLog:[],seenCorrect:{},reviews:{},topicStats:{},skillStats:{},year:9});
const entries=counterfactualScienceEntries();
const manifest={...V3_APPROVED,year9Standard:entries};
const task=state=>buildDailyV3(state,[],manifest).find(t=>t.id==='y8-standard-b');
const opts=a=>({dailyLocked:true,taskId:a.id,assignment:a,subject:a.assignedSubject,year:9,topicId:a.assignedTopic,day:a.planDate});
const attempt=(a,id,correct=true)=>({day:a.planDate,dailyTaskId:a.id,subject:a.assignedSubject,year:9,topicId:a.assignedTopic,questionId:id,conceptId:a.approvedConceptByQuestion[id],formal:true,correct});
test('all 180 exact runtime payloads and referenced assets match hashes; old bank IDs isolated',()=>{
 assert.equal(index.items.length,180);assert.equal(Object.keys(payloads).length,180);
 const ids=new Set(),bankCache=new Map();let versions=0;
 for(const r of index.items){
  assert.ok(!ids.has(r.runtimeId));ids.add(r.runtimeId);
  const q=payloads[r.runtimeId];assert.ok(q);assert.equal(sha(q),r.runtimePayloadSHA256);
  assert.equal(q.id,r.runtimeId);assert.equal(q.topicId,r.topicId);assert.equal(q.conceptId,r.runtimeConceptId);
  assert.equal(r.dailyEligible,false);assert.equal(r.taughtVerified,false);assert.equal(r.independentApproved,false);
  if(!bankCache.has(r.topicId))bankCache.set(r.topicId,JSON.parse(fs.readFileSync('content/topics/'+r.topicId+'.json','utf8')).questions);
  const old=bankCache.get(r.topicId).find(q=>q.id===r.id);
  if(r.runtimeId===r.id){assert.ok(old);assert.equal(sha(old),r.sourcePayloadSHA256);}
  else {versions++;assert.ok(!old||sha(old)!==r.sourcePayloadSHA256);assert.ok(!bankCache.get(r.topicId).some(x=>x.id===r.runtimeId));}
  if(r.asset){assert.equal(createHash('sha256').update(fs.readFileSync(r.asset.path)).digest('hex'),r.asset.sha256);}
 }
 assert.equal(versions,100);
});
test('parent-authorised release is live and an unapproved candidate still cannot open Daily',()=>{
 assert.equal(SCIENCE_STANDARD_B_RELEASE.enabled,true);
 assert.equal(SCIENCE_STANDARD_B_RELEASE.parentAuthorized,true);
 assert.equal(SCIENCE_STANDARD_B_RELEASE.nonblindReviewAccepted,true);
 assert.equal(SCIENCE_STANDARD_B_RELEASE.physicalIpadAccepted,false);
 assert.equal(SCIENCE_STANDARD_B_RELEASE.parentWaivedPhysicalDevice,true);
 assert.ok(RELEASED_SCIENCE_STANDARD_B.length>=7);
 assert.ok(V3_APPROVED.year9Standard.some(e=>e.scienceStandardB&&e.academicQA==='approved'));
 assert.ok(buildDailyV3(base(),[],{...manifest,year9Standard:scienceCandidateManifest({includeRepaired:true})}).find(t=>t.id==='y8-standard-b').supplyBlocked);
 assert.deepEqual(scienceReleaseEntries({...SCIENCE_STANDARD_B_RELEASE,enabled:false}),[]);
 assert.deepEqual(scienceReleaseEntries({...SCIENCE_STANDARD_B_RELEASE,parentAuthorized:false}),[]);
 assert.deepEqual(scienceReleaseEntries({...SCIENCE_STANDARD_B_RELEASE,parentWaivedPhysicalDevice:false,physicalIpadAccepted:false}),[]);
 const live=buildDailyV3(base()).find(t=>t.id==='y8-standard-b');
 assert.equal(live.scienceStandardB,true);
 assert.equal(live.supplyBlocked,undefined);
 assert.equal(live.approvedQuestionIds.length,10);
});
test('counterfactual planner pins ten exact Science questions, overlay and actual scoped counting',async()=>{
 const state=base(),a=task(state);
 assert.ok(a&&!a.supplyBlocked&&a.scienceStandardB===true);assert.equal(a.approvedQuestionIds.length,10);
 assert.equal(new Set(Object.values(a.approvedConceptByQuestion)).size,10);
 const result=await loadScienceStandardBOverlay(opts(a),entries);
 assert.equal(result.issue,null);assert.deepEqual(result.items.map(q=>q.id),a.approvedQuestionIds);
 const pin=pinnedV3DailyPractice({...opts(a),questions:result.items});
 assert.equal(pin.issue,null);assert.deepEqual(pin.items.map(q=>q.id),a.approvedQuestionIds);
 // Live config rejects the same test assignment.
 assert.ok((await loadScienceStandardBOverlay(opts(a))).issue);
 assert.ok((await loadScienceStandardBOverlay({...opts(a),recovery:true},entries)).issue);
 assert.ok((await loadScienceStandardBOverlay({...opts(a),day:'2026-12-08'},entries)).issue);
 const tampered=structuredClone(a);tampered.approvedQuestionIds[0]='not-approved';
 assert.ok((await loadScienceStandardBOverlay(opts(tampered),entries)).issue);
 state.daily=buildDailyV3(state,[],manifest);
 state.formalAttemptLog=a.approvedQuestionIds.slice(0,5).map(id=>attempt(a,id));
 assert.equal(v3ScopedQuestionEvidence(state,a,a.planDate).correct,5);
 // Serialise and reopen in-memory: no real learner records are accessed.
 const restored=JSON.parse(JSON.stringify(state));
 const next=task(restored);assert.deepEqual(next.approvedQuestionIds,a.approvedQuestionIds);assert.equal(next.progress,5);
 restored.formalAttemptLog.push(...a.approvedQuestionIds.slice(5).map(id=>attempt(a,id)),attempt(a,a.approvedQuestionIds[0]));
 const complete=task(restored);assert.equal(complete.progress,10);assert.equal(complete.done,true);
 const wrong=base();wrong.formalAttemptLog=[attempt(a,a.approvedQuestionIds[0],false),attempt(a,a.approvedQuestionIds[0],true),{...attempt(a,a.approvedQuestionIds[1]),hintUsed:true}];
 assert.equal(v3ScopedQuestionEvidence(wrong,a,a.planDate).correct,0);
});
test('365-day counterfactual supply audit; no repeated group within seven days, no fabricated filler',()=>{
 const results=[];
 for(const includeRepaired of [false,true]){
  const pool=counterfactualScienceEntries({includeRepaired});
  const m={...V3_APPROVED,year9Standard:pool};
  const state=base(),last=new Map(),unique=new Set(),topics=new Set();
  let full=0,blocked=0;
  for(let d=0;d<365;d++){
   state.today=new Date(Date.UTC(2026,11,7+d)).toISOString().slice(0,10);state.daily=[];
   const a=buildDailyV3(state,[],m).find(x=>x.id==='y8-standard-b');
   if(a.supplyBlocked){blocked++;continue;}
   assert.equal(a.approvedQuestionIds.length,10);
   const groups=Object.values(a.approvedConceptByQuestion);
   assert.equal(new Set(groups).size,10);
   const entry=pool.find(t=>t.topicId===a.assignedTopic);
   assert.ok(entry);assert.equal(new Set(groups.map(c=>entry.concepts.find(g=>g.conceptId===c).sessionFamily)).size,10);
   for(const id of a.approvedQuestionIds){
    const group=a.approvedConceptByQuestion[id];
    if(last.has(group))assert.ok(d-last.get(group)>=7,'cross-topic repeat '+group);
    last.set(group,d);unique.add(id);state.formalAttemptLog.push(attempt(a,id));state.seenCorrect[id]=1;
   }
   topics.add(a.assignedTopic);state.dailyLog[state.today]={tasks:[a]};full++;
  }
  results.push({includeRepaired,full,blocked,uniqueQuestions:unique.size,topics:[...topics]});
 }
 console.log('SCIENCE_STANDARD_B_SIMULATION '+JSON.stringify(results));
 assert.ok(results[0].full>0);assert.equal(results[0].full+results[0].blocked,365);
});


test('released Science shortage fallback preserves exact payloads, distinct families and same-day reservations',async()=>{
 const state=base();
 const entry=RELEASED_SCIENCE_STANDARD_B.find(e=>e.topicId==='bio-y9-b2');
 assert.ok(entry);
 assert.equal(new Set(entry.concepts.map(g=>g.sessionFamily||g.conceptId)).size,10);
 state.seenCorrect=Object.fromEntries(entry.concepts.flatMap(g=>g.ids.map(id=>[id,1])));
 assert.equal(scienceStandardGroups(entry,state,[entry],10).length,0);
 const pick=reuseReleasedScienceGroups([entry],state);
 assert.ok(pick);assert.equal(pick.groups.length,10);assert.equal(pick.reused,true);
 const a={id:'y8-standard-b',dailyV3:true,planDate:state.today,target:10,progress:0,assignedSubject:entry.subject,assignedYear:9,assignedTopic:entry.topicId,scienceStandardB:true,scienceReleaseId:entry.releaseId,approvedQuestionIds:pick.groups.map(g=>g.ids[0]),approvedConceptByQuestion:Object.fromEntries(pick.groups.map(g=>[g.ids[0],g.conceptId]))};
 const overlay=await loadScienceStandardBOverlay(opts(a));
 assert.equal(overlay.issue,null);assert.deepEqual(overlay.items.map(q=>q.id),a.approvedQuestionIds);
 const first=entry.concepts.find(g=>g.ids.some(id=>g.originalById?.[id]&&g.originalById[id]!==id));
 assert.ok(first,'fixture must exercise a versioned original ID');
 state.formalAttemptLog=[{day:state.today,formal:true,questionId:first.originalById[first.ids.find(id=>first.originalById[id]!==id)],dailyTaskId:'another-task'}];
 assert.equal(reuseReleasedScienceGroups([entry],state),null);
 assert.equal(reuseReleasedScienceGroups([{...entry,releaseId:'unpublished'}],base()),null);
 assert.equal(reuseReleasedScienceGroups([entry],base(),10,new Set([entry.topicId])),null);
});
test('production planner can use released Science after fresh and non-science pools are exhausted',()=>{
 const state=base();
 state.seenCorrect=Object.fromEntries(V3_APPROVED.year9Standard.flatMap(e=>e.concepts.flatMap(g=>g.ids.map(id=>[id,1]))));
 state.formalAttemptLog=V3_APPROVED.year9Standard.filter(e=>!e.scienceStandardB).flatMap(e=>e.concepts.flatMap(g=>g.ids.map(id=>({day:state.today,formal:true,questionId:id,dailyTaskId:'other-task'}))));
 const a=buildDailyV3(state).find(t=>t.id==='y8-standard-b');
 assert.equal(a.scienceStandardB,true);assert.equal(a.approvedReuse,true);assert.equal(a.progress,0);
 assert.equal(new Set(a.approvedQuestionIds).size,10);
 assert.equal(new Set(Object.values(a.approvedConceptByQuestion)).size,10);
});


test('a released Physics topic with ten IDs but nine semantic families still needs the separate within-session repetition policy',()=>{
 const entry=RELEASED_SCIENCE_STANDARD_B.find(e=>e.topicId==='phys-y9-p5');
 assert.equal(entry.concepts.length,10);
 assert.equal(new Set(entry.concepts.map(g=>g.sessionFamily||g.conceptId)).size,9);
 assert.equal(reuseReleasedScienceGroups([entry],base()),null);
});
