import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildDailyV3,V3_APPROVED} from '../assets/daily-tasks-v3-20261122.js';
import {pinnedV3DailyPractice} from '../assets/daily-v3-pinned-practice-20261122.js';
const bank=JSON.parse(fs.readFileSync('qa-staging/biology-native-pilot-20261213/bank.json','utf8'));
const rows=bank.questions,topic=bank.topicId,day='2026-12-14';
const allowed=new Set(rows.map(q=>q.id));
// Execute the actual candidate-first production entrypoint in both bundles.
const grades=['assets/quiz-session-y8fix-20260920.js','assets/quiz-session-rWAnuDVj.js'].map(path=>{
 const src=fs.readFileSync(path,'utf8'),start=src.indexOf('function B(e,t,n,r){'),end=src.indexOf('let bioReviewed=',start);
 assert.ok(start>=0&&end>start);
 return new Function(src.slice(start,end)+'return null;};return B;')();
});
function exact(q,input,subject){
 const answers=grades.map(grade=>grade(q,input,subject));
 assert.deepEqual(answers[0],answers[1]);
 return answers[0];
}
test('held payload only; actual quiz entrypoints accept 15 keys and reject 75 wrong options',()=>{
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
 assert.equal(exact({...rows[0],id:'unrelated-biology-id'},rows[0].answer.accepted[0],'biology'),null);
 assert.equal(exact({...rows[0],options:[]},rows[0].answer.accepted[0],'biology').reviewOnly,true);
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

import {eligibleBiologyPilotRows} from '../assets/biology-native-pilot-rotation-20261213.js';
const audit=JSON.parse(fs.readFileSync('qa-staging/biology-native-pilot-20261213/released-science-alias-audit.json','utf8'));
test('cross-bank aliases: recent attempts, old correct without dates, unresolved wrong and reserved concept fail closed',()=>{
 const match=audit.evidence.find(e=>e.knownReleasedMatches.length);
 const old=match.knownReleasedMatches[0],id=old.ids[0];
 const base={today:day,daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[]};
 const chosen=state=>eligibleBiologyPilotRows(rows,audit,state).map(q=>q.id);
 assert.equal(chosen(base).length,15);
 for(const patch of [
 {seenCorrect:{[id]:1}},
 {formalAttemptLog:[{questionId:id,day:'2026-12-12',formal:true,correct:true}]},
 {formalAttemptLog:[{questionId:id,day:'2026-12-01',formal:true,correct:false}]},
 {daily:[{planDate:day,approvedQuestionIds:[id],approvedConceptByQuestion:{[id]:old.conceptId}}]}
 ]){
  const s={...base,...patch},before=JSON.stringify(s);
  assert.ok(!chosen(s).includes(match.id));assert.equal(JSON.stringify(s),before);
 }
 assert.ok(chosen({...base,formalAttemptLog:[{questionId:id,day:'2026-12-01',formal:true,correct:true}]}).includes(match.id));
 assert.equal(eligibleBiologyPilotRows(rows,{...audit,evidence:[]},base).length,0);
 assert.equal(eligibleBiologyPilotRows(rows,{...audit,releaseAuthorized:true},base).length,0);
});

import {prepareBiologyPilotManifest} from '../assets/biology-native-pilot-rotation-20261213.js';
const nativeAudit=JSON.parse(fs.readFileSync('qa-staging/biology-native-pilot-20261213/native-bank-alias-audit.json','utf8'));
test('actual Standard B planner excludes aliases reserved by other Daily tasks and Recovery',()=>{
 const state={today:day,daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[]};
 const base={...V3_APPROVED,year9Standard:[],year9Due:[]};
 const matches=audit.evidence.filter(e=>e.knownReleasedMatches.length);
 assert.equal(matches.length,7);
 const old=matches[0].knownReleasedMatches[0],old2=matches[1].knownReleasedMatches[0];
 const otherTasks=[{id:'year9-light',planDate:day,approvedQuestionIds:[old.ids[0]],approvedConceptByQuestion:{[old.ids[0]]:old.conceptId}}];
 const recoveryReservations={ready:true,ids:new Set(old2.ids),concepts:new Set([old2.conceptId])};
 const before=JSON.stringify(state);
 const manifest=prepareBiologyPilotManifest({bank,audit,nativeAudit,state,manifest:base,otherTasks,recoveryReservations});
 assert.equal(manifest.year9Standard[0].concepts.length,13);
 const plan=buildDailyV3(state,[],manifest);
 const assignment=plan.find(t=>t.id==='y8-standard-b');
 assert.equal(assignment.assignedTopic,topic);
 assert.equal(assignment.approvedQuestionIds.length,10);
 assert.ok(!assignment.approvedQuestionIds.includes(matches[0].id));
 assert.ok(!assignment.approvedQuestionIds.includes(matches[1].id));
 assert.equal(JSON.stringify(state),before);
 assert.equal(manifest.year9Due.length,0);
 const allRelated=matches.flatMap(e=>e.knownReleasedMatches.flatMap(m=>m.ids));
 const shortage=prepareBiologyPilotManifest({bank,audit,nativeAudit,state,manifest:base,recoveryReservations:{ready:true,ids:new Set(allRelated),concepts:new Set()}});
 assert.equal(shortage.year9Standard.length,0);
 assert.equal(buildDailyV3(state,[],shortage).find(t=>t.id==='y8-standard-b').supplyBlocked,true);
 assert.equal(prepareBiologyPilotManifest({bank,audit,nativeAudit,state,manifest:base,recoveryReservations:{ready:false}}),null);
 assert.equal(prepareBiologyPilotManifest({bank:{...bank,releaseAuthorized:true},audit,nativeAudit,state,manifest:base}),null);
});

import {v3ScopedQuestionEvidence} from '../assets/daily-tasks-v3-20261122.js';
import {planPinnedV3Recovery} from '../assets/daily-v3-pinned-recovery-plan-20261206.js';
test('held Biology assignment cannot create actual Daily credit or historical Recovery allocation',()=>{
 const oldDay='2026-12-13',ids=rows.slice(0,10).map(q=>q.id);
 const task={id:'y8-standard-b',dailyV3:true,planDate:oldDay,assignedSubject:'biology',assignedTopic:topic,assignedYear:9,target:10,progress:0,done:false,approvedQuestionIds:ids,approvedConceptByQuestion:Object.fromEntries(rows.slice(0,10).map(q=>[q.id,q.conceptId]))};
 const journal=ids.map(questionId=>({day:oldDay,at:oldDay+'T12:00:00Z',dailyTaskId:task.id,subject:'biology',year:9,topicId:topic,questionId,formal:true,correct:true,repair:false}));
 const original={today:oldDay,daily:[task],dailyLog:{[oldDay]:{date:oldDay,tasks:[task]}},formalAttemptLog:journal};
 const before=JSON.stringify(original);
 assert.deepEqual(v3ScopedQuestionEvidence(original,task,oldDay),{attempts:0,correct:0,completed:false});
 const future={...original,today:day,daily:[],formalAttemptLog:[]};
 assert.equal(planPinnedV3Recovery({state:future,date:oldDay,today:day,taskId:task.id}).eligible,false);
 assert.equal(JSON.stringify(original),before);
});

test('native-bank reservations also prevent related Year 8 DNA variants from being selected',()=>{
 const state={today:day,daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[]};
 const base={...V3_APPROVED,year9Standard:[],year9Due:[]};
 const input={bank,audit,nativeAudit,state,manifest:base};
 const candidate=nativeAudit.evidence.find(e=>e.id.endsWith('-172'));
 const match=candidate.matches.find(m=>m.topicId==='bio-y8-dna-structure');
 assert.ok(match?.ids.length);
 assert.equal(prepareBiologyPilotManifest({...input,nativeAudit:null}),null);
 const held=prepareBiologyPilotManifest({...input,state:{...state,seenCorrect:{[match.ids[0]]:1}}});
 assert.ok(held.year9Standard[0].concepts.length>=10);
 assert.ok(!held.year9Standard[0].concepts.some(g=>g.ids.includes(candidate.id)));
});


test('teacher-source supported subset cannot be padded to a ten-question Daily assignment',()=>{
 const source=JSON.parse(fs.readFileSync('qa-staging/biology-native-pilot-20261213/teacher-source-crosscheck-20261213.json','utf8'));
 assert.equal(source.rows.length,15);
 assert.equal(new Set(source.rows.map(r=>r.id)).size,15);
 assert.ok(source.rows.every(r=>allowed.has(r.id)&&r.releaseAuthorized===false&&r.contentKeyCheck==='pass'));
 const supported=new Set(source.rows.filter(r=>r.sourceScope==='supported').map(r=>r.id));
 assert.equal(supported.size,9);
 const subset={...bank,questions:rows.filter(q=>supported.has(q.id))};
 const state={today:day,daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[]};
 const base={...V3_APPROVED,year9Standard:[],year9Due:[]};
 const filteredNative={...nativeAudit,evidence:nativeAudit.evidence.filter(e=>supported.has(e.id))};
 const manifest=prepareBiologyPilotManifest({bank:subset,audit,nativeAudit:filteredNative,state,manifest:base});
 assert.ok(manifest);
 assert.equal(manifest.year9Standard.length,0);
 assert.equal(manifest.year9Due.length,0);
 assert.equal(buildDailyV3(state,[],manifest).find(t=>t.id==='y8-standard-b').supplyBlocked,true);
});
