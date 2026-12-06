// Consolidate exact evidence without promoting draft/author-reviewed content.
import fs from 'node:fs';import assert from 'node:assert/strict';
import {V3_ACADEMIC_WHITELIST as W} from '../assets/daily-v3-approved-content-20261122.js';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const result=p=>read('test-results/'+p+'.json');
const stage=p=>read('qa-staging/current-main-'+p+'-20261205.json');
const catalog=read('content/catalog.json').topics.filter(t=>Number(t.year)===9&&['biology','physics'].includes(t.subject));
const first=result('current-main-y9-balanced-candidates').rows.filter(r=>['biology','physics'].includes(r.subject));
const second=result('current-main-science-candidate-batch2').rows;
const school=result('science-school-audit-20261205').rows;
const visualRepair=result('current-main-science-visual-repair-20261205').rows;
const repairManifest=stage('science-school-repairs');
const repairRows=repairManifest.rows.filter(r=>visualRepair.some(x=>x.id===r.question.id&&x.hold!=='MARKER_PROBE_FAILURE')).map(r=>({id:r.question.id,topicId:r.question.topicId,conceptId:r.question.conceptId,hold:null}));
const checked=[...first,...second,...school].filter(r=>!r.hold);
const allExisting=new Map(checked.map(r=>[r.id,r]));
for(const r of repairRows)allExisting.set(r.id,r);
const drafts=[];
for(const i of [1,2,3]){
 const m=stage('science-new-draft-batch'+i),a=result('current-main-science-new-draft-batch'+i);
 for(const r of m.rows){
  assert.ok(!r.dailyEligible&&!r.taughtVerified&&!r.masteryEligible);
  const e=a.rows.find(x=>x.id===r.question.id);
  assert.ok(e);drafts.push({id:r.question.id,topicId:r.question.topicId,conceptId:r.question.conceptId,pass:e.hold!=='MARKER_PROBE_FAILURE'});
 }
}
for(const r of stage('science-visual-draft').rows){
 const e=visualRepair.find(x=>x.id===r.question.id);assert.ok(e);drafts.push({id:r.question.id,topicId:r.question.topicId,conceptId:r.question.conceptId,pass:e.hold!=='MARKER_PROBE_FAILURE'});
}
const gapManifest=result('science-gap-draft-manifest-20261206'),gapReview=result('science-gap-draft-review-20261206');
for(const r of gapManifest.rows){assert.ok(!r.dailyEligible&&!r.taughtVerified&&!r.masteryEligible);const e=gapReview.rows.find(x=>x.id===r.question.id);assert.ok(e);drafts.push({id:r.question.id,topicId:r.question.topicId,conceptId:r.question.conceptId,pass:e.hold!=='MARKER_PROBE_FAILURE'});}
assert.equal(new Set(drafts.map(x=>x.id)).size,drafts.length);
assert.ok(drafts.every(r=>!allExisting.has(r.id)));
const unique=a=>new Set(a.map(x=>x.conceptId)).size;
const rows=catalog.map(t=>{
 const existing=[...allExisting.values()].filter(r=>r.topicId===t.topicId);
 const newRows=drafts.filter(r=>r.topicId===t.topicId&&r.pass);
 const original=read('content/topics/'+t.topicId+'.json').questions;
 const eligible=original.filter(q=>q.status==='enabled'&&q.formal!==false&&!q.guided&&!q.answer?.reviewOnly&&!q.answer?.practiceFeedbackOnly&&q.conceptId);
 const approved=W.y9.filter(e=>e.topicId===t.topicId&&e.academicQA==='approved'&&e.taughtVerified===true).flatMap(e=>e.concepts);
 return {topicId:t.topicId,subject:t.subject,title:t.title,rawOriginalConceptIds:unique(eligible),existingCheckedIds:existing.length,existingCheckedConceptIds:unique(existing),draftMarkerPassIds:newRows.length,draftConceptIds:unique(newRows),combinedExactConceptIdUpperBound:unique([...existing,...newRows]),candidateGapTo10LowerBound:Math.max(0,10-unique([...existing,...newRows])),candidateGapTo30LowerBound:Math.max(0,30-unique([...existing,...newRows])),formalApproved:unique(approved),formalGapTo10:Math.max(0,10-unique(approved))};
});
const summary={topics:rows.length,existingCheckedIds:allExisting.size,existingCheckedUniqueConceptIds:unique([...allExisting.values()]),drafted:drafts.length,draftMarkerPass:drafts.filter(r=>r.pass).length,draftUniqueConceptIds:unique(drafts.filter(r=>r.pass)),combinedGlobalExactConceptIdUpperBound:unique([...allExisting.values(),...drafts.filter(r=>r.pass)]),candidateTenThresholdTopics:rows.filter(t=>t.combinedExactConceptIdUpperBound>=10).length,remainingCandidateGapTo10LowerBound:rows.reduce((n,t)=>n+t.candidateGapTo10LowerBound,0),formalApproved:rows.reduce((n,t)=>n+t.formalApproved,0),formalNew:0,bySubject:Object.fromEntries(['biology','physics'].map(s=>[s,{topics:rows.filter(t=>t.subject===s).length,tenThreshold:rows.filter(t=>t.subject===s&&t.combinedExactConceptIdUpperBound>=10).length,gap10LowerBound:rows.filter(t=>t.subject===s).reduce((n,t)=>n+t.candidateGapTo10LowerBound,0)}])),scope:'Exact ID accounting only: repaired payloads are hypothetical replacements, not merged. Semantic overlaps within and across topics may reduce effective supply. No taught verification, independent approval or device testing. Candidate counts are an upper bound, not actual Daily capacity.'};
fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/current-main-science-consolidated-supply-20261206.json',JSON.stringify({summary,rows},null,2));console.log('SCIENCE_CONSOLIDATED_20261206 '+JSON.stringify(summary));console.log('SCIENCE_GAPS_20261206 '+JSON.stringify(rows.filter(t=>t.candidateGapTo10LowerBound>0).map(t=>[t.topicId,t.combinedExactConceptIdUpperBound,t.candidateGapTo10LowerBound])));
