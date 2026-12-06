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
const core=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const markers=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'].map(p=>{const s=fs.readFileSync(p,'utf8');return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),v=>v.normalize('NFC').trim());});
const seen=new Set(),rows=[];
const changedOperation=new Set(['bio-y9-b4-gap-20261206-zone-comparison','bio-y9-b4-gap-20261206-zone-diameter','bio-y9-school-20260927-05-gap-20261206-growth-ratio','bio-school-20260927-053','bio-y9-b6-viral-infection-risk-68fbfd3d38-typed','bio-school-20260927-065']);
for(const [id,originalHash,prompt,text,acceptedOrNumeric,mustFail,feedback,alt] of spec.rows){
 assert.ok(!seen.has(id));seen.add(id);
 const p=packetMap.get(id),entry=records.get(id),old=entry?.q;
 assert.ok(p&&old&&sha(old)===originalHash&&p.payloadSHA256===originalHash,id);
 const q=structuredClone(old);
 if(prompt!==null)q.prompt=prompt;
 if(text!==null){q.stimulus=q.stimulus||{};if(text==='')delete q.stimulus.text;else q.stimulus.text=text;}
 if(alt!==undefined){assert.ok(q.stimulus?.image);q.stimulus.imageAlt=alt;}
 const numeric=!Array.isArray(acceptedOrNumeric);
 let positives,negatives=[...mustFail,'','unrelated 987zx'];
 if(numeric){
  const a=acceptedOrNumeric;
  q.format='calculation';
  q.answer={mode:'numeric',value:a.value,units:a.units,tolerance:a.tolerance,working:feedback,modelAnswer:String(a.value)+(a.units.length?' '+a.units[0]:''),checkFinalQuantity:true,unitInPrompt:a.unitInPrompt,...(a.requireRequestedUnit?{requireRequestedUnit:true}:{})};
  positives=[String(a.value),...a.units.map(u=>a.value+' '+u)];
  if(a.tolerance){for(const n of [a.value-a.tolerance,a.value+a.tolerance])positives.push(String(n),...a.units.slice(0,2).map(u=>n+' '+u));negatives.push(String(a.value-a.tolerance-0.1),String(a.value+a.tolerance+0.1));}
  q.task={label:'CALCULATE',instruction:'Enter your final numerical answer.'};
 }else{
  q.answer={...q.answer,mode:'exact_or_equivalent',accepted:acceptedOrNumeric};
  if(q.answer.numericFinalForms)q.answer.numericFinalForms=[...acceptedOrNumeric];
  positives=acceptedOrNumeric;
  negatives.push(acceptedOrNumeric[0]+'; unrelated 987zx');
 }
 q.feedback={short:feedback,steps:[feedback],commonError:'Read the exact question and give the requested answer or quantity.',remember:feedback};
 assert.equal(q.id,old.id);assert.equal(q.conceptId,old.conceptId);
 const subject=bank(q.topicId).subject;
 const probes=[...new Set(positives)].map(v=>[v,true]).concat([...new Set(negatives)].map(v=>[v,false])).flatMap(([v,want])=>markers.map((marker,i)=>{try{const z=marker(q,v,subject,{});const got=z.ok===true&&!z.reviewOnly&&Number(z.score)>=Number(z.total||1);return {v,want,got,marker:i,pass:got===want};}catch(e){return {v,want,marker:i,pass:false,error:String(e)}}}));
 const failed=probes.filter(x=>!x.pass);
 const asset=q.stimulus?.image? q.stimulus.image.replace(/^\//,''):null;
 const assetSHA256=asset?createHash('sha256').update(fs.readFileSync(asset)).digest('hex'):null;
 rows.push({id,topicId:q.topicId,originalPayloadSHA256:originalHash,payloadSHA256:sha(q),sourceQuestion:old,question:q,assetSHA256,probes,failed,academicQA:'AUTHOR_REPAIR_PENDING_SEPARATE_REVIEW',reviewerProposal:'Grok Bot (xAI)',changedOperation:changedOperation.has(id),semanticDedupPending:true,legacyCreditIsolationRequired:changedOperation.has(id),taughtVerified:false,dailyEligible:false,masteryEligible:false,independentApproved:false,formalApproved:false});
}
assert.equal(seen.size,35);
const summary={packetQuestions:180,reconciledProposals:rows.length,markerPass:rows.filter(r=>!r.failed.length).length,markerHold:rows.filter(r=>r.failed.length).length,probes:rows.reduce((n,r)=>n+r.probes.length,0),failedProbes:rows.reduce((n,r)=>n+r.failed.length,0),changedOperation:rows.filter(r=>r.changedOperation).length,visualAltRevisions:rows.filter(r=>r.sourceQuestion.stimulus?.imageAlt!==r.question.stimulus?.imageAlt).length,blindAttestation:false,independentApproved:0,taughtVerified:0,formalNew:0,release:'HOLD'};
fs.writeFileSync('test-results/science-grok-review-reconciliation-20261206.json',JSON.stringify({summary,rows},null,2));
console.log('SCIENCE_GROK_RECONCILIATION '+JSON.stringify(summary));
for(const r of rows.filter(r=>r.failed.length))console.log('SCIENCE_GROK_RECONCILIATION_HOLD '+JSON.stringify({id:r.id,failed:r.failed}));
assert.equal(summary.failedProbes,0);
