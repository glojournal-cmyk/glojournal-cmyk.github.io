// Validate returned independent-review records without granting approval or modifying any bank.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const nonempty=x=>typeof x==='string'&&x.trim().length>0;
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
function unique(rows,label){assert.ok(Array.isArray(rows),label);const m=new Map();for(const r of rows){assert.ok(nonempty(r.id)&&!m.has(r.id),label+' duplicate or missing ID '+r.id);m.set(r.id,r);}return m;}
function validate(packet,solutions,review){
 const q=unique(packet.rows,'packet'),s=unique(solutions.rows,'solutions'),v=unique(review.rows,'review');
 assert.ok(q.size>0&&s.size===q.size&&v.size===q.size,'Return every item exactly once; HOLD allowed');
 assert.equal(solutions.packetSHA256,sha(packet));assert.equal(review.packetSHA256,sha(packet));assert.equal(review.solutionsSHA256,sha(solutions));
 assert.ok(nonempty(solutions.reviewer)&&solutions.reviewer===review.reviewer);
 assert.ok(review.attestsSeparateReviewer===true,'Reviewer declaration required; not authenticated by this script');
 assert.ok(solutions.attestsSolvedBeforeKey===true,'Blind solution declaration required');
 const counts={ACADEMIC_PASS:0,REVISE:0,HOLD:0};
 const rows=[];
 for(const [id,item] of q){
  const a=s.get(id),b=v.get(id);assert.ok(a&&b,id);assert.ok(digest(item.payloadSHA256),id+' invalid packet hash');
  assert.equal(a.payloadSHA256,item.payloadSHA256,id+' stale solution');assert.equal(b.payloadSHA256,item.payloadSHA256,id+' stale review');
  assert.ok(nonempty(a.independentAnswer),id+' missing solution (explain if not answerable)');
  assert.ok(Object.hasOwn(counts,b.decision)&&nonempty(b.reason),id+' decision or reason');
  assert.ok(['VERIFIED','NOT_VERIFIED','NOT_APPLICABLE'].includes(b.sourceStatus),id+' source status');
  assert.ok(['PASS','FAIL','UNRESOLVED'].includes(b.accuracy)&&['PASS','FAIL','UNRESOLVED'].includes(b.ambiguity)&&['PASS','FAIL','UNRESOLVED'].includes(b.level),id+' quality status');
  assert.ok(nonempty(b.answerComparison),id+' answer comparison');
  if(b.sourceStatus==='VERIFIED')assert.ok(nonempty(b.sourceTitle)&&nonempty(b.sourceLocator)&&nonempty(b.sourceEvidence),id+' evidence missing');
  if(item.stimulus?.image)assert.ok(['PASS','FAIL','UNRESOLVED'].includes(b.visualReview),id+' visual status');
  if(b.decision==='ACADEMIC_PASS'){
   assert.ok(b.accuracy==='PASS'&&b.ambiguity==='PASS'&&b.level==='PASS'&&b.sourceStatus==='VERIFIED',id+' academic pass conflicts with review');
   if(item.stimulus?.image)assert.equal(b.visualReview,'PASS',id+' image not verified');
  }
  for(const flag of ['taughtVerified','dailyEligible','masteryEligible','independentApproved','formalApproved'])assert.ok(!b[flag],id+' return cannot activate or certify approval');
  counts[b.decision]++;
  rows.push({id,payloadSHA256:item.payloadSHA256,lane:item.lane,reviewer:review.reviewer,submittedDecision:b.decision,sourceStatus:b.sourceStatus,scopeCaution:item.scopeCaution??null,acceptedForHumanReconciliation:false,independentApproved:false,taughtVerified:false,dailyEligible:false,masteryEligible:false});
 }
 return {summary:{packetItems:q.size,returned:q.size,submittedDecisions:counts,authenticatedReviewer:false,independentApproved:0,taughtVerified:0,formalNew:0,release:'HOLD',note:'Structural validity and declared review only. Parent or authorised reconciler must verify independence and evidence. Scope, marking, Daily and device release gates remain separate.'},rows};
}
if(process.argv[2]==='--self-test'){
 const id='synthetic-test',hash='a'.repeat(64);
 const p={rows:[{id,payloadSHA256:hash,lane:'VISUAL_SCOPE_HOLD',stimulus:{image:'/synthetic.svg'}}]};
 const s={reviewer:'Synthetic Reviewer',attestsSolvedBeforeKey:true,packetSHA256:sha(p),rows:[{id,payloadSHA256:hash,independentAnswer:'synthetic answer'}]};
 const v={reviewer:s.reviewer,attestsSeparateReviewer:true,packetSHA256:sha(p),solutionsSHA256:sha(s),rows:[{id,payloadSHA256:hash,decision:'ACADEMIC_PASS',reason:'synthetic reason',sourceStatus:'VERIFIED',sourceTitle:'synthetic source',sourceLocator:'p1',sourceEvidence:'synthetic evidence',accuracy:'PASS',ambiguity:'PASS',level:'PASS',answerComparison:'synthetic comparison',visualReview:'PASS'}]};
 assert.equal(validate(p,s,v).summary.formalNew,0);
 const cases=[
  x=>x.rows[0].payloadSHA256='b'.repeat(64),
  x=>x.rows.push({...x.rows[0]}),
  x=>x.rows=[],
  x=>x.rows[0].sourceEvidence='',
  x=>x.rows[0].sourceStatus='NOT_VERIFIED',
  x=>x.rows[0].visualReview='UNRESOLVED',
  x=>x.rows[0].dailyEligible=true,
  x=>x.rows[0].ambiguity='FAIL',
  x=>x.solutionsSHA256='c'.repeat(64),
  x=>x.attestsSeparateReviewer=false
 ];
 for(const alter of cases){const x=structuredClone(v);alter(x);assert.throws(()=>validate(p,s,x));}
 console.log('SCIENCE_REVIEW_RETURN_SELF_TEST '+JSON.stringify({positive:1,negative:cases.length,formalNew:0}));
}else{
 const [packet,solutions,review,out]=process.argv.slice(2);
 assert.ok(packet&&solutions&&review&&out,'Usage: node script.mjs packet.json solutions.json review.json output.json');
 const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
 const result=validate(read(packet),read(solutions),read(review));
 fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
 console.log('SCIENCE_REVIEW_RETURN '+JSON.stringify(result.summary));
}
