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
const queue=[],blind=[],keys=[];
for(const r of source.rows){
 const original=candidates.get(r.id),scope=scopes.get(r.id),repair=repairMap.get(r.id),ev=repairEvidence.get(r.id);
 assert.ok(original&&scope&&scope.term==='AUTUMN');
 assert.equal(r.payloadSHA256,original.payloadSHA256);
 if(repair){assert.ok(ev);assert.equal(sha(repair.question),ev.payloadSHA256);}
 const q=repair?repair.question:original;
 const payloadSHA256=repair?ev.payloadSHA256:original.payloadSHA256;
 let lane;
 if(scope.extensionReason||r.decision==='EXTENSION_HOLD')lane='EXTENSION_SCOPE_HOLD';
 else if(r.decision==='VISUAL_QA_PENDING'||q.stimulus?.image)lane='VISUAL_QA_HOLD';
 else if(repair)lane=ev.hold==='MARKER_PROBE_FAILURE'?'MARKER_HOLD':'REPAIR_REVIEW_PENDING';
 else if(['DIRECT','APPLICATION'].includes(r.decision))lane='FIRST_REVIEW_QUEUE';
 else lane='SOURCE_EVIDENCE_HOLD';
 // Keep repairs distinct even when answer probes pass; scope may remain unresolved.
 const item={id:r.id,topicId:r.topicId,cluster:r.cluster,lane,payloadSHA256,originalPayloadSHA256:original.payloadSHA256,source:r.source,pages:r.pages,sourceDecision:r.decision,extensionReason:scope.extensionReason||null,repaired:!!repair,independentApproved:false,taughtVerified:false,dailyEligible:false,masteryEligible:false};
 queue.push(item);
 if(lane==='FIRST_REVIEW_QUEUE'){
  blind.push({id:r.id,topicId:r.topicId,payloadSHA256,prompt:q.prompt,stimulus:q.stimulus||{},source:r.source,pages:r.pages,review:{independentAnswer:null,academicAccuracy:null,ambiguity:null,scopeEvidence:null,difficulty:null,reviewer:null,decision:'PENDING',reason:null}});
  keys.push({id:r.id,payloadSHA256,answer:q.answer,authorRationale:r.rationale,sourceDecision:r.decision});
 }
}
assert.equal(new Set(queue.map(r=>r.id)).size,240);
const counts=Object.fromEntries([...queue.reduce((m,r)=>m.set(r.lane,(m.get(r.lane)||0)+1),new Map())]);
const summary={autumnCandidates:queue.length,lanes:counts,blindedQuestions:blind.length,blindedClusters:new Set(queue.filter(r=>r.lane==='FIRST_REVIEW_QUEUE').map(r=>r.cluster)).size,repairMarkerPass:source.summary.markerPass,repairProbes:source.summary.repairProbes,independentApproved:0,taughtVerified:0,formalNew:0,scope:'Independent reviewer must answer before opening separate key, verify cited source itself, compare all alternatives and sign exact payload hash. No author-only or CI approval. No production change.'};
const out=(name,v)=>fs.writeFileSync('test-results/'+name+'.json',JSON.stringify(v,null,2));
out('science-autumn-independent-review-queue-20261206',{summary,rows:queue});
out('science-autumn-independent-review-blind-20261206',{instructions:['Solve each question without the answer key.','Reopen original classroom material and check the exact page; topic scope alone is not proof of teaching.','Check scientific accuracy, ambiguity, level, alternative answers and misleading distractors.','Record reviewer identity and independent decision against exact payloadSHA256; never infer approval from CI.','For final release, taught verification and actual Daily/iPad acceptance are separate requirements.'],rows:blind});
out('science-autumn-independent-review-key-20261206',{notice:'Open only after independent solutions are recorded.',rows:keys});
console.log('AUTUMN_INDEPENDENT_QUEUE '+JSON.stringify(summary));
console.log('AUTUMN_INDEPENDENT_QUEUE_TOPICS '+JSON.stringify([...new Set(queue.map(r=>r.topicId))].map(t=>[t,queue.filter(r=>r.topicId===t&&r.lane==='FIRST_REVIEW_QUEUE').length])));
