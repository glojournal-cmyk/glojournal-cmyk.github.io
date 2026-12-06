// Build blinded independent reviewer packet; author does not grant approval.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const results=p=>read('test-results/'+p+'.json');
const source=results('science-autumn-source-consolidated-v2-20261206');
const scopes=new Map(results('science-tgs-scope-20261206').rows.map(r=>[r.id,r]));
const candidates=new Map(results('science-semantic-triage-round2-20261206').rows.map(r=>[r.id,r]));
const repairRows=['','-batch2','-batch3','-batch4'].flatMap(s=>read('qa-staging/science-autumn-answer-repairs'+s+'-20261206.json').rows);
const repairMap=new Map(repairRows.map(r=>[r.question.id,r]));
const repairEvidence=new Map(source.repairs.map(r=>[r.id,r]));
const sha=q=>createHash('sha256').update(JSON.stringify(q)).digest('hex');
assert.equal(source.rows.length,240);assert.equal(repairMap.size,13);
const supplement=read('qa-staging/science-autumn-source-supplement-20261206.json');
const bySelector=new Map([...candidates.values()].map(q=>[q.selector,q]));
const supplemental=new Map();
const norm=x=>String(x).normalize('NFKC').toLowerCase().trim();
for(const [selector,expected,source,locator,lane,rationale] of supplement.rows){
 const q=bySelector.get(selector);assert.ok(q,selector);
 assert.ok(!supplemental.has(q.id)&&supplement.sources[source]&&locator&&rationale);
 const actual=q.answer.accepted??q.answer.value;
 const equal=typeof expected==='number'?typeof actual==='number'&&Math.abs(actual-expected)<1e-9:Array.isArray(actual)&&JSON.stringify(actual.map(norm).sort())===JSON.stringify(expected.split('|').map(norm).sort());
 assert.ok(equal,selector+' source supplement key mismatch');
 supplemental.set(q.id,{selector,source,locator,lane,rationale});
}
const extra=read('qa-staging/science-autumn-answer-repairs-batch5-20261206.json').rows;
const extraEvidence=results('science-autumn-answer-repairs-batch5-20261206').rows;
assert.equal(extra.length,2);assert.equal(extraEvidence.length,2);
for(const r of extra){assert.ok(supplemental.has(r.question.id)&&!repairMap.has(r.question.id));repairMap.set(r.question.id,r);}
for(const r of extraEvidence){assert.ok(!repairEvidence.has(r.id));repairEvidence.set(r.id,r);}
const queue=[],blind=[],keys=[],supplementDecisions=[];
for(const r of source.rows){
 const original=candidates.get(r.id),scope=scopes.get(r.id),repair=repairMap.get(r.id),ev=repairEvidence.get(r.id);
 assert.ok(original&&scope&&scope.term==='AUTUMN');
 assert.equal(r.payloadSHA256,original.payloadSHA256);
 if(repair){assert.ok(ev);assert.equal(sha(repair.question),ev.payloadSHA256);}
 const q=repair?repair.question:original;
 const sup=supplemental.get(r.id);
 const payloadSHA256=repair?ev.payloadSHA256:original.payloadSHA256;
 let lane;
 if(scope.extensionReason||r.decision==='EXTENSION_HOLD')lane='EXTENSION_SCOPE_HOLD';
 else if(r.decision==='VISUAL_QA_PENDING'||q.stimulus?.image)lane='VISUAL_QA_HOLD';
 else if(repair)lane=ev.hold==='MARKER_PROBE_FAILURE'?'MARKER_HOLD':'REPAIR_REVIEW_PENDING';
 else if(['DIRECT','APPLICATION'].includes(r.decision))lane='FIRST_REVIEW_QUEUE';
 else lane='SOURCE_EVIDENCE_HOLD';
 // Keep repairs distinct even when answer probes pass; scope may remain unresolved.
 const originalLane=lane;
 if(sup){
  if(repair)lane=ev.hold==='MARKER_PROBE_FAILURE'?'MARKER_HOLD':'REPAIR_REVIEW_PENDING';
  else if(!q.stimulus?.image&&(!scope.extensionReason||sup.selector==='p1:brownian-motion')&&(r.decision!=='EXTENSION_HOLD'||sup.selector==='p1:brownian-motion'))lane=sup.lane;
  supplementDecisions.push({id:r.id,...sup,originalLane,newLane:lane});
 }
 const item={id:r.id,topicId:r.topicId,cluster:r.cluster,lane,payloadSHA256,originalPayloadSHA256:original.payloadSHA256,source:sup?sup.source:r.source,pages:sup?sup.locator:r.pages,sourceDecision:r.decision,originalLane,sourceSupplement:sup||null,extensionReason:scope.extensionReason||null,repaired:!!repair,independentApproved:false,taughtVerified:false,dailyEligible:false,masteryEligible:false};
 queue.push(item);
 if(lane==='FIRST_REVIEW_QUEUE'){
  blind.push({id:r.id,topicId:r.topicId,payloadSHA256,prompt:q.prompt,stimulus:q.stimulus||{},source:item.source,pages:item.pages,review:{independentAnswer:null,academicAccuracy:null,ambiguity:null,scopeEvidence:null,difficulty:null,reviewer:null,decision:'PENDING',reason:null}});
  keys.push({id:r.id,payloadSHA256,answer:q.answer,authorRationale:sup?sup.rationale:r.rationale,sourceDecision:r.decision});
 }
}
assert.equal(new Set(queue.map(r=>r.id)).size,240);
const counts=Object.fromEntries([...queue.reduce((m,r)=>m.set(r.lane,(m.get(r.lane)||0)+1),new Map())]);
const summary={autumnCandidates:queue.length,lanes:counts,blindedQuestions:blind.length,blindedClusters:new Set(queue.filter(r=>r.lane==='FIRST_REVIEW_QUEUE').map(r=>r.cluster)).size,repairMarkerPass:[...repairEvidence.values()].filter(r=>r.hold!=='MARKER_PROBE_FAILURE').length,repairProbes:[...repairEvidence.values()].reduce((n,r)=>n+r.tests.length,0),supplementReviewed:supplementDecisions.length,changedLanes:supplementDecisions.filter(r=>r.originalLane!==r.newLane).length,independentApproved:0,taughtVerified:0,formalNew:0,scope:'Independent reviewer must answer before opening separate key, verify cited source itself, compare all alternatives and sign exact payload hash. No author-only or CI approval. No production change.'};
const out=(name,v)=>fs.writeFileSync('test-results/'+name+'.json',JSON.stringify(v,null,2));
assert.equal(supplementDecisions.length,22);assert.equal(repairMap.size,15);
out('science-autumn-independent-review-queue-v2-20261206',{summary,rows:queue,supplementDecisions,additionalSources:supplement.sources});
out('science-autumn-independent-review-blind-v2-20261206',{instructions:['Solve each question without the answer key.','Reopen original classroom material and check the exact page; topic scope alone is not proof of teaching.','Check scientific accuracy, ambiguity, level, alternative answers and misleading distractors.','Record reviewer identity and independent decision against exact payloadSHA256; never infer approval from CI.','For final release, taught verification and actual Daily/iPad acceptance are separate requirements.'],rows:blind});
out('science-autumn-independent-review-key-v2-20261206',{notice:'Open only after independent solutions are recorded.',rows:keys});
console.log('AUTUMN_INDEPENDENT_QUEUE_V2 '+JSON.stringify(summary));
console.log('AUTUMN_INDEPENDENT_QUEUE_V2_TOPICS '+JSON.stringify([...new Set(queue.map(r=>r.topicId))].map(t=>[t,queue.filter(r=>r.topicId===t&&r.lane==='FIRST_REVIEW_QUEUE').length])));
