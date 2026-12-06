// Consolidated author-review handoff. No approvals or production writes.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const result=p=>read('test-results/'+p+'.json');
const v2=result('science-autumn-independent-review-queue-v2-20261206');
const old=new Map(result('science-semantic-triage-round2-20261206').rows.map(q=>[q.id,q]));
const author=result('science-autumn-source-consolidated-v2-20261206');
const decisions=new Map(author.rows.map(r=>[r.id,r]));
const drift=read('qa-staging/science-main-drift-register-20261206.json');
const sha=q=>createHash('sha256').update(JSON.stringify(q)).digest('hex');
const repair=new Map(),visual=new Map();
for(const s of ['','-batch2','-batch3','-batch4','-batch5']){
 const d=read('qa-staging/science-autumn-answer-repairs'+s+'-20261206.json');
 const e=new Map(result('science-autumn-answer-repairs'+s+'-20261206').rows.map(r=>[r.id,r]));
 for(const r of d.rows){const q=r.question,v=e.get(q.id);assert.ok(v&&v.hold!=='MARKER_PROBE_FAILURE'&&sha(q)===v.payloadSHA256&&!repair.has(q.id));repair.set(q.id,{q,evidence:v});}
}
for(const [spec,evid] of [['science-autumn-visual-repairs-20261206','science-autumn-visual-repair-20261206'],['science-autumn-scale-tolerance-repairs-20261206','science-autumn-scale-tolerance-repair-20261206']]){
 const e=new Map(result(evid).rows.map(r=>[r.id,r]));
 for(const r of read('qa-staging/'+spec+'.json').rows){const q=r.question,v=e.get(q.id);assert.ok(v&&v.failed.length===0&&sha(q)===v.payloadSHA256&&!repair.has(q.id)&&!visual.has(q.id));visual.set(q.id,{q,evidence:v});}
}
assert.equal(repair.size,15);assert.equal(visual.size,5);
const inspect=new Map(read('qa-staging/science-autumn-visual-inspection-20261206.json').rows.map(r=>[r[0],r]));
const queue=[],blind=[],keys=[];
function add(item,q,answer,reviewable){
 queue.push(item);
 if(!reviewable)return;
 blind.push({id:item.id,topicId:item.topicId,lane:item.lane,payloadSHA256:item.payloadSHA256,prompt:q.prompt,stimulus:q.stimulus||{},source:item.source,pages:item.pages,scopeCaution:item.scopeCaution,review:{independentAnswer:null,accuracy:null,ambiguity:null,sourceVerified:null,level:null,reviewer:null,decision:'PENDING',reason:null}});
 keys.push({id:item.id,payloadSHA256:item.payloadSHA256,answer,authorRationale:item.authorRationale});
}
for(const r of v2.rows){
 const original=old.get(r.id),fix=repair.get(r.id)||visual.get(r.id),q=fix?fix.q:original;
 assert.ok(q);
 let lane=r.lane,scopeCaution=null;
 if(repair.has(r.id)){lane='REPAIRED_ANSWER_REVIEW';scopeCaution='Recheck cited source and new stem; repair PASS is not taught verification.';}
 if(inspect.has(r.id)){
  const obs=inspect.get(r.id);assert.equal(r.lane,'VISUAL_QA_HOLD');
  if(visual.has(r.id))lane='REPAIRED_VISUAL_REVIEW';
  else if(obs[3]==='AUTHOR_VISUAL_PASS_SCOPE_HOLD'){lane='VISUAL_SCOPE_HOLD';scopeCaution='Mitosis classroom source still pending.';}
  else {assert.equal(obs[3],'AUTHOR_VISUAL_PASS');lane='VISUAL_REVIEW';}
 }
 const reviewable=['FIRST_REVIEW_QUEUE','REPAIRED_ANSWER_REVIEW','REPAIRED_VISUAL_REVIEW','VISUAL_REVIEW','VISUAL_SCOPE_HOLD'].includes(lane);
 add({...r,lane,previousLane:r.lane,payloadSHA256:fix?fix.evidence.payloadSHA256:r.payloadSHA256,repairType:repair.has(r.id)?'ANSWER':visual.has(r.id)?'VISUAL':null,scopeCaution,authorRationale:inspect.get(r.id)?.[4]||decisions.get(r.id)?.rationale||null,independentApproved:false,taughtVerified:false,dailyEligible:false,masteryEligible:false},q,q.answer,reviewable);
}
const micro=read('qa-staging/science-real-micrograph-candidates-20261206.json');
const me=new Map(result('science-real-micrograph-candidate-audit-20261206').rows.map(r=>[r.id,r]));
for(const r of micro.rows){
 const q=r.question,e=me.get(q.id);assert.ok(e&&e.failed.length===0&&sha(q)===e.payloadSHA256);
 add({id:q.id,topicId:q.topicId,cluster:q.conceptId,lane:q.topicId==='bio-y9-b5'?'NEW_MICROGRAPH_SCOPE_HOLD':'NEW_MICROGRAPH_REVIEW',payloadSHA256:e.payloadSHA256,source:r.sourcePage,pages:'Original photo and annotated preview',scopeCaution:r.sourceScope,authorRationale:r.visualObservation,newCandidate:true,independentApproved:false,taughtVerified:false,dailyEligible:false,masteryEligible:false},q,q.answer,true);
}
assert.equal(queue.length,243);assert.equal(new Set(queue.map(r=>r.id)).size,243);assert.equal(blind.length,180);assert.equal(keys.length,180);
assert.ok(queue.every(r=>!r.independentApproved&&!r.taughtVerified&&!r.dailyEligible&&!r.masteryEligible));
const counts={};for(const r of queue)counts[r.lane]=(counts[r.lane]||0)+1;
const summary={priorAutumnCandidates:240,newMicrographCandidates:3,candidates:243,reviewPacketQuestions:blind.length,lanes:counts,answerRepairs:repair.size,visualRepairs:visual.size,independentApproved:0,taughtVerified:0,formalNew:0,currentMainIntegration:'HOLD',mainSnapshot:drift.mainCommit};
const out=(p,x)=>fs.writeFileSync('test-results/'+p+'.json',JSON.stringify(x,null,2));
out('science-autumn-independent-queue-v3-20261206',{summary,rows:queue,drift});
out('science-autumn-independent-questions-v3-20261206',{instructions:['Solve without opening key.','Some rows are scope holds: academic review is permitted, release is not.','Reopen original classroom sources and independently verify exact figures.','Approve only exact payload hash; never infer taught verification from author review.'],rows:blind});
out('science-autumn-independent-key-v3-20261206',{notice:'Open only after independent answer recording.',rows:keys});
console.log('AUTUMN_INDEPENDENT_QUEUE_V3 '+JSON.stringify(summary));
