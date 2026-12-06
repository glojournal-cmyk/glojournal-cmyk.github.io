// Exact-payload semantic overlap triage. No formal whitelist or student writes.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const res=p=>read('test-results/'+p+'.json');
const stage=p=>read('qa-staging/current-main-'+p+'-20261205.json');
const sha=q=>createHash('sha256').update(JSON.stringify(q)).digest('hex');
const groups=read('qa-staging/science-semantic-review-groups-20261206.json');
assert.equal(groups.release,'HOLD');
const original=[...res('current-main-y9-balanced-candidates').rows.filter(r=>['biology','physics'].includes(r.subject)),...res('current-main-science-candidate-batch2').rows,...res('science-school-audit-20261205').rows].filter(r=>!r.hold);
const v=res('current-main-science-visual-repair-20261205').rows;
const records=new Map();
const bankCache=new Map();
function bank(t){if(!bankCache.has(t))bankCache.set(t,read('content/topics/'+t+'.json'));return bankCache.get(t)}
function add(q,source,e){
 assert.ok(q&&q.id&&q.conceptId&&q.topicId);
 if(e?.payloadSHA256)assert.equal(sha(q),e.payloadSHA256,q.id+' payload changed');
 records.set(q.id,{q,source,payloadSHA256:sha(q)});
}
for(const e of original)add(bank(e.topicId).questions.find(q=>q.id===e.id),'existing',e);
for(const r of stage('science-school-repairs').rows){const e=v.find(e=>e.id===r.question.id&&e.hold!=='MARKER_PROBE_FAILURE');if(e)add(r.question,'repair',e);}
for(const i of [1,2,3]){const m=stage('science-new-draft-batch'+i),a=res('current-main-science-new-draft-batch'+i);for(const r of m.rows){const e=a.rows.find(x=>x.id===r.question.id);if(e&&e.hold!=='MARKER_PROBE_FAILURE')add(r.question,'draft-'+i,e);}}
for(const r of stage('science-visual-draft').rows){const e=v.find(e=>e.id===r.question.id&&e.hold!=='MARKER_PROBE_FAILURE');if(e)add(r.question,'visual',e);}
const gap=res('science-gap-draft-manifest-20261206'),gapReview=res('science-gap-draft-review-20261206');
for(const r of gap.rows){const e=gapReview.rows.find(x=>x.id===r.question.id&&x.hold!=='MARKER_PROBE_FAILURE');if(e)add(r.question,'gap-draft',e);}
const extension=res('science-semantic-gap-round2-manifest-20261206'),extensionReview=res('science-semantic-gap-round2-review-20261206');
const added=extension.rows.filter(r=>extensionReview.rows.some(e=>e.id===r.question.id&&e.hold!=='MARKER_PROBE_FAILURE'));
for(const r of added){assert.ok(!r.dailyEligible&&!r.taughtVerified&&!r.masteryEligible);add(r.question,'semantic-gap-round2',extensionReview.rows.find(e=>e.id===r.question.id));}
assert.equal(records.size,426+added.length);

// Reconstruct the exact V3 payload, including all previously staged repair overlays.
const queue=res('science-autumn-independent-queue-v3-20261206');
const packet=res('science-autumn-independent-questions-v3-20261206');
const spec=read('qa-staging/science-grok-review-reconciliation-20261206.json');
assert.equal(sha(packet),spec.packetSHA256);
assert.equal(spec.attestsSolvedBeforeKey,false);
assert.equal(spec.rows.length,35);
const overlayPaths=['','-batch2','-batch3','-batch4','-batch5'].map(s=>'qa-staging/science-autumn-answer-repairs'+s+'-20261206.json').concat(['qa-staging/science-autumn-visual-repairs-20261206.json','qa-staging/science-autumn-scale-tolerance-repairs-20261206.json','qa-staging/science-real-micrograph-candidates-20261206.json']);
for(const p of overlayPaths)for(const r of read(p).rows)records.set(r.question.id,{q:r.question,source:p,payloadSHA256:sha(r.question)});
const packetMap=new Map(packet.rows.map(q=>[q.id,q]));
const queueMap=new Map(queue.rows.map(q=>[q.id,q]));
assert.equal(packetMap.size,180);
for(const [id,p] of packetMap){assert.equal(records.get(id)?.payloadSHA256,p.payloadSHA256,id+' V3 source payload mismatch');assert.equal(queueMap.get(id)?.payloadSHA256,p.payloadSHA256);}

// Build an immutable, separately versioned candidate bundle. This is not an approval.
const prior=read('test-results/science-grok-review-reconciliation-20261206.json');
assert.equal(prior.summary.markerPass,35);
assert.equal(prior.summary.failedProbes,0);
const revised=new Map(prior.rows.map(x=>[x.id,x]));
const decisionPairs=packet.rows.map(p=>[p.id,p.payloadSHA256,revised.has(p.id)?'REVISE':'ACADEMIC_PASS']);
assert.equal(sha(decisionPairs),'618a67a4986dbe27b2bef918e6dbfb5e98329af13c46b281489d00c8e849c0bc','Exact Grok return decision mapping');
assert.equal(decisionPairs.filter(r=>r[2]==='ACADEMIC_PASS').length,145);
const changed=new Set(prior.rows.filter(x=>x.changedOperation).map(x=>x.id));
assert.equal(changed.size,6);
const items=[],byTopic=new Map(),byRuntime=new Map();
const rawQueue=new Map(queue.rows.map(r=>[r.id,r]));
for(const [i,p] of packet.rows.entries()){
 const rec=records.get(p.id),fix=revised.get(p.id),original=rec.q;
 assert.equal(sha(original),p.payloadSHA256);
 assert.equal(decisionPairs[i][2]==='REVISE',!!fix,'decision mismatch '+p.id);
 const q=fix?fix.question:original, payload=sha(q);
 assert.equal(q.id,p.id);
 if(fix)assert.equal(payload,fix.payloadSHA256);
 assert.equal(q.status,'enabled');
 assert.notEqual(q.formal,false);
 const originalBank=bank(q.topicId).questions.find(x=>x.id===q.id);
 // Preserve IDs of byte-identical existing questions only. New or edited
 // questions must never inherit completion credit from old payloads.
 const runtimeId=originalBank&&sha(originalBank)===payload?q.id:q.id+'-sb-'+payload.slice(0,12);
 const runtime=structuredClone(q);
 runtime.id=runtimeId;
 runtime.conceptId=changed.has(q.id)?q.id+'-operation-'+payload.slice(0,12):q.conceptId;
 // Same topic, exact answer/stimulus, no mutation of original bank.
 assert.ok(!byRuntime.has(runtimeId),runtimeId);
 const row=rawQueue.get(q.id);
 const cluster=changed.has(q.id)?runtime.conceptId:(row.cluster||q.conceptId);
 const item={id:q.id,runtimeId,topicId:q.topicId,subject:bank(q.topicId).subject,originalPayloadSHA256:p.payloadSHA256,sourcePayloadSHA256:payload,runtimePayloadSHA256:sha(runtime),cluster,originalConceptId:q.conceptId,runtimeConceptId:runtime.conceptId,reviewerDecision:fix?'REVISE':'ACADEMIC_PASS',reviewState:fix?'POST_REPAIR_AUTHOR_VERIFIED_PENDING_SEPARATE_REVIEW':'GROK_NONBLIND_RECOMMENDED_PASS',changedOperation:changed.has(q.id),sourceLane:row.lane,scopeCaution:row.scopeCaution??null,taughtVerified:false,dailyEligible:false,independentApproved:false};
 if(runtime.stimulus?.image){
  const path=runtime.stimulus.image.replace(/^\//,'');
  assert.ok(fs.existsSync(path),path);
  item.asset={path,sha256:createHash('sha256').update(fs.readFileSync(path)).digest('hex')};
 }
 byRuntime.set(runtimeId,runtime);items.push(item);
 if(!byTopic.has(q.topicId))byTopic.set(q.topicId,[]);
 byTopic.get(q.topicId).push(item);
}
assert.equal(items.length,180);assert.equal(byRuntime.size,180);
const catalog=read('content/catalog.json').topics;
const topics=[...byTopic].map(([topicId,rows])=>({topicId,title:catalog.find(t=>t.topicId===topicId)?.title??topicId,subject:rows[0].subject,year:9,reviewedCandidates:rows.length,passGroups:new Set(rows.filter(r=>r.reviewerDecision==='ACADEMIC_PASS').map(r=>r.cluster)).size,allGroups:new Set(rows.map(r=>r.cluster)).size}));
const summary={release:'HOLD',packetSHA256:spec.packetSHA256,reviewSHA256:spec.reviewSHA256,solutionsSHA256:spec.solutionsSHA256,attestsSolvedBeforeKey:false,reviewerReportedPass:145,authorRepaired:35,outsidePacketHold:63,formalNew:0,independentApproved:0,taughtVerified:0,versionedRuntimeIds:items.filter(r=>r.runtimeId!==r.id).length,topicCount:topics.length};
const out='test-results/science-standard-b-integration';
fs.mkdirSync(out,{recursive:true});
const index={summary,topics,items};
const payloads=Object.fromEntries(byRuntime);
fs.writeFileSync(out+'/candidate-index.json',JSON.stringify(index,null,2));
fs.writeFileSync(out+'/candidate-payloads.json',JSON.stringify(payloads));
fs.writeFileSync(out+'/candidate-index.mjs','// Generated candidate metadata, not release approval.\nexport const SCIENCE_STANDARD_B_INDEX = '+JSON.stringify(index)+';\n');
fs.writeFileSync(out+'/candidate-payloads.mjs','// Generated isolated payloads; do not import into ordinary practice.\nexport const SCIENCE_STANDARD_B_PAYLOADS = '+JSON.stringify(payloads)+';\n');
console.log('SCIENCE_STANDARD_B_BUILD '+JSON.stringify(summary));
console.log('SCIENCE_STANDARD_B_TOPICS '+JSON.stringify(topics));
for(const file of ['candidate-index.mjs','candidate-payloads.mjs']){
 const body=fs.readFileSync(out+'/'+file).toString('base64');
 for(let i=0;i<body.length;i+=6000)console.log('SCIENCE_BUNDLE_CHUNK '+JSON.stringify({file,part:i/6000,data:body.slice(i,i+6000)}));
}
