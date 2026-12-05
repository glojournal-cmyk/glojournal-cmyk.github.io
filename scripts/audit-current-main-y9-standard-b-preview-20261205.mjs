// Isolated counterfactual only. Do not import into student runtime.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {standardRotationContext,chooseRotatingStandard,reserveStandardPick} from '../assets/daily-v3-standard-rotation-20261205.js';
import {pinnedV3DailyPractice} from '../assets/daily-v3-pinned-practice-20261122.js';
import {V3_ACADEMIC_WHITELIST as W} from '../assets/daily-v3-approved-content-20261122.js';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const scope=read('qa-staging/current-main-y9-source-scope-20261205.json');
const preview=read('qa-staging/current-main-y9-latin-standard-b-preview-20261205.json');
const review=read('test-results/current-main-y9-balanced-candidates.json');
const rows=new Map(review.rows.map(r=>[r.id,r]));
const bank=t=>{const b=fs.readFileSync('content/topics/'+t+'.json');return {blob:createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),questions:JSON.parse(b).questions}};
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const original=JSON.stringify(W);
const ids=preview.topics.flatMap(t=>t.concepts.flatMap(g=>g.ids));
assert.equal(ids.length,72);assert.equal(new Set(ids).size,72);
assert.deepEqual([...ids].sort(),[...scope.latin.documentScopeMatchedIds].sort());
assert.equal(preview.newFormalDailyEligible,0);
const productionIds=new Set(W.y9.flatMap(t=>t.concepts.flatMap(g=>g.ids)));
assert.ok(ids.every(id=>!productionIds.has(id)));
const banks=new Map();
for(const t of preview.topics){
 assert.equal(t.dailyEligible,false);assert.equal(t.taughtVerified,false);
 const b=bank(t.topicId);banks.set(t.topicId,b.questions);assert.equal(b.blob,t.bankSourceSha);
 assert.equal(new Set(t.concepts.map(g=>g.conceptId)).size,t.concepts.length);
 for(const g of t.concepts){
  const q=b.questions.find(q=>q.id===g.ids[0]),a=rows.get(g.ids[0]);
  assert.ok(q&&a&&!a.hold&&a.status==='CONTENT_AND_TARGETED_MARKER_PASS');
  assert.equal(q.conceptId,g.conceptId);assert.deepEqual(q.answer.accepted,g.expected);
  assert.equal(a.payloadSHA256,sha(q));assert.equal(a.bankBlob,b.blob);
 }
}
// Simulate approval only in transient memory; persisted candidates remain held.
const hypothetical=preview.topics.map(t=>({...t,academicQA:'approved',taughtVerified:true}));
const state={daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[],reviews:{}};
const used=new Set(),lastUse=new Map(),days=[];let blocked=0;
for(let d=0;d<365;d++){
 const day=new Date(Date.UTC(2026,11,6+d)).toISOString().slice(0,10);state.today=day;state.daily=[];
 const before=JSON.stringify(state),ctx=standardRotationContext(state);
 assert.equal(chooseRotatingStandard(preview.topics,ctx,10,new Set(),lastUse,9,'latin'),null);
 const pick=chooseRotatingStandard(hypothetical,ctx,10,new Set(),lastUse,9,'latin');
 if(!pick){blocked++;continue;}
 const topic=pick.entry.topicId,selected=pick.groups.map(g=>g.ids[0]);
 assert.equal(selected.length,10);assert.equal(new Set(selected).size,10);
 const assignment={id:'y8-standard-b',dailyV3:true,assignedYear:9,assignedSubject:'latin',assignedTopic:topic,target:10,planDate:day,approvedQuestionIds:selected,approvedConceptByQuestion:Object.fromEntries(pick.groups.map(g=>[g.ids[0],g.conceptId]))};
 const p=pinnedV3DailyPractice({dailyLocked:true,taskId:assignment.id,assignment,subject:'latin',year:9,topicId:topic,day,questions:banks.get(topic)});
 assert.equal(p.issue,null);assert.deepEqual(p.items.map(q=>q.id),selected);
 assert.equal(JSON.stringify(state),before);
 reserveStandardPick(ctx,pick);
 for(const g of pick.groups){const id=g.ids[0];used.add(id);state.seenCorrect[id]=1;state.formalAttemptLog.push({day,questionId:id,conceptId:g.conceptId,subject:'latin',topicId:topic,year:9,formal:true,correct:true,dailyTaskId:assignment.id});}
 lastUse.set(topic,day);state.dailyLog[day]={tasks:[assignment]};days.push({day,topic,selected});
}
assert.equal(used.size,72);assert.equal(JSON.stringify(W),original);
const catalog=read('content/catalog.json').topics.filter(t=>Number(t.year)===9&&['biology','physics'].includes(t.subject));
const science=catalog.map(t=>{
 const b=bank(t.topicId);
 const approved=W.y9.filter(e=>e.topicId===t.topicId&&e.academicQA==='approved'&&e.taughtVerified===true).flatMap(e=>e.concepts);
 const checked=review.rows.filter(r=>r.topicId===t.topicId&&!r.hold);
 const eligible=b.questions.filter(q=>q.status==='enabled'&&q.formal!==false&&!q.guided&&!q.answer?.reviewOnly&&!q.answer?.practiceFeedbackOnly&&q.conceptId);
 const pool=new Set(eligible.map(q=>q.conceptId));
 const union=new Set([...approved.map(g=>g.conceptId),...checked.map(g=>g.conceptId)]);
 return {topicId:t.topicId,subject:t.subject,title:t.title,bankBlob:b.blob,totalQuestions:b.questions.length,rawEligibleConcepts:pool.size,approvedConcepts:new Set(approved.map(g=>g.conceptId)).size,targetedCandidateConcepts:new Set(checked.map(g=>g.conceptId)).size,minimumForOneSession:10,planningTarget:30,approvedGapTo10:Math.max(0,10-new Set(approved.map(g=>g.conceptId)).size),gapAfterCandidateReviewTo10:Math.max(0,10-union.size),gapAfterCandidateReviewTo30:Math.max(0,30-union.size),rawBankGapTo30:Math.max(0,30-pool.size),scope:'Candidate inventory, not taught verification or independent academic approval'};
});
const result={latin:{staged:ids.length,uniqueReached:used.size,fullDays:days.length,blockedDays:blocked,mode:'isolated hypothetical approval, all correct; no learner records or live runtime'},science,release:'HOLD',formalNew:0};
fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/current-main-y9-standard-b-preview.json',JSON.stringify({result,days},null,2));console.log('Y9_STANDARD_B_PREVIEW '+JSON.stringify(result));
