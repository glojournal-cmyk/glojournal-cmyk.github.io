import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import {markBiologyV41Choice} from '../assets/biology-v41-exact-choice-20261206.js';
import {pinnedV3DailyPractice} from '../assets/daily-v3-pinned-practice-20261122.js';
import {selectProgressionQuestions} from '../assets/daily-curriculum-20261004.js';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const json=p=>JSON.parse(read(p));
const dir='qa-staging/biology-v43/';
const html=read(dir+'review.html');
const data=JSON.parse(html.match(/<script id="qa-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
const manifest=json('qa-staging/biology-v43-grok-review-queue-20261206.json');
const topics=['bio-y9-b1','bio-y9-b2','bio-y9-b3','bio-y9-b4','bio-y9-b5','bio-y9-b7'];
const banks=topics.map(t=>json(dir+'native-banks/'+t+'.json'));
const rows=banks.flatMap(b=>b.questions);
const source=new Map(data.questions.map(q=>[q.id,q]));
const core=read('assets/index-BLVOhKhN.core.js');
const start=core.indexOf('function AC(e,t){'),end=core.indexOf('function jC(',start);
assert.ok(start>=0&&end>start);
const nativeFilter=new Function(core.slice(start,end)+';return AC;')();
const quiz=read('assets/quiz-session-y8fix-20260920.js');
const bStart=quiz.indexOf('function B(e,t,n,r){'),next=quiz.indexOf('let bioReviewed=',bStart);
assert.ok(bStart>=0&&next>bStart);
// Execute the exact candidate-first entrypoint before any other scorer dependency.
const grade=new Function('markBiologyV41Choice',quiz.slice(bStart,next)+'throw Error("candidate fell through to legacy marker");};return B;')(markBiologyV41Choice);
const held=/^Y9BIO-CELLDNA-\d{3}$/;
const ids=rows.map(q=>q.id);
test('native held banks match frozen Grok-reconciled review content except image transport path',()=>{
  assert.equal(rows.length,191);assert.equal(new Set(ids).size,191);
  assert.deepEqual(rows.filter(q=>q.reviewCandidate).map(q=>q.id).sort(),manifest.candidateIds.slice().sort());
  for(const bank of banks){assert.equal(bank.status,'disabled');assert.equal(bank.year,9);assert.equal(bank.subject,'biology');
    for(const q of bank.questions){assert.match(q.id,held);assert.equal(q.topicId,bank.topicId);assert.equal(q.status,'disabled');
      for(const flag of ['formal','production','dailyEligible','preview','ordinary'])assert.equal(q[flag],false);
      const original=source.get(q.id);assert.ok(original);
      const expected=original.stimulus.image?{...original,stimulus:{...original.stimulus,image:'/'+dir+'images/'+original.stimulus.image.split('/').pop()}}:original;
      assert.deepEqual(q,expected,q.id);
    }
  }
  assert.equal(manifest.parentApprovalStatus,'WAIVED_BY_PARENT');
});
test('54 real QA PNG files byte-identical to frozen embedded assets and 69 references resolve',()=>{
  const files=fs.readdirSync(new URL(dir+'images/',root));
  assert.deepEqual(files.sort(),Object.keys(data.images).sort());assert.equal(files.length,54);
  for(const name of files){const bytes=fs.readFileSync(new URL(dir+'images/'+name,root));
    assert.deepEqual(bytes,Buffer.from(data.images[name].split(',')[1],'base64'),name);
  }
  const figures=rows.filter(q=>q.stimulus.image);assert.equal(figures.length,69);
  for(const q of figures){assert.ok(q.stimulus.image.startsWith('/'+dir+'images/'));assert.ok(fs.existsSync(new URL(q.stimulus.image.slice(1),root)));}
});
test('actual app bank filter and progression selector deny all held native questions',()=>{
  for(const bank of banks){assert.equal(nativeFilter(bank,{includePreview:true}).length,0);assert.equal(nativeFilter(bank,{includePreview:false}).length,0);}
  for(const mode of ['standard','mastery'])assert.equal(selectProgressionQuestions(rows,mode,15).length,0);
  // No unintended change to native filter on an existing approved ordinary bank.
  const legacy=json('content/topics/bio-y9-b1.json');
  assert.ok(nativeFilter(legacy,{includePreview:true}).length>0);
  assert.deepEqual(nativeFilter({...legacy,questions:[...legacy.questions,...rows]}, {includePreview:true}),nativeFilter(legacy,{includePreview:true}));
});
test('exact production candidate grading entrypoint passes all 1146 real choices',()=>{
 let good=0,bad=0;
 for(const q of rows){for(const option of q.options){const expected=option===q.answer.accepted[0];const r=grade(q,option,'biology');assert.equal(r.ok,expected,q.id);assert.equal(r.score,Number(expected));expected?good++:bad++;}
 assert.equal(grade(q,'','biology').ok,false);assert.equal(grade(q,q.answer.accepted[0]+' ','biology').ok,false);}
 assert.equal(good,191);assert.equal(bad,955);
});
test('restored pinned tasks cannot display any held IDs even if caller bypasses native filter',()=>{
 const qs=banks.find(b=>b.topicId==='bio-y9-b4').questions.slice(0,10),day='2026-12-06';
 for(const taskId of ['y8-standard-b','due-review','weakness-review']){
  const input={dailyLocked:true,taskId,subject:'biology',year:9,topicId:'bio-y9-b4',day,questions:qs,assignment:{id:taskId,assignedSubject:'biology',assignedYear:9,assignedTopic:'bio-y9-b4',planDate:day,target:10,dailyV3:true,approvedQuestionIds:qs.map(q=>q.id)}};
  const r=pinnedV3DailyPractice(input);assert.equal(r.applicable,true);assert.equal(r.items.length,0);assert.equal(r.issue,'biology-v43-academic-runtime-hold');
  // Even an accidental status flip does not override the namespace hold.
  const r2=pinnedV3DailyPractice({...input,questions:qs.map(q=>({...q,status:'enabled',formal:true,dailyEligible:true}))});assert.equal(r2.items.length,0);
 }
 const chemistry=json('content/topics/chem-y9-c7.json');
 const qs2=chemistry.questions.slice(0,10),topicId=chemistry.topicId||'chem-y9-c7';
 const result=pinnedV3DailyPractice({dailyLocked:true,taskId:'y8-standard-b',subject:'chemistry',year:9,topicId,day,questions:qs2,assignment:{id:'y8-standard-b',assignedSubject:'chemistry',assignedYear:9,assignedTopic:topicId,planDate:day,target:10,dailyV3:true,approvedQuestionIds:qs2.map(q=>q.id)}});
 assert.equal(result.items.length,10);
});
test('no catalog or formal V3 whitelist registration',()=>{
 const catalog=read('content/catalog.json'),whitelist=read('assets/daily-v3-approved-content-20261122.js');
 assert.ok(!catalog.includes('qa-staging/biology-v43'));assert.ok(!whitelist.includes('Y9BIO-CELLDNA-'));
});

const ledger=json(dir+'parent-approval-ledger.json');
// Review-only gate; never issues a production receipt or mutates a bank.
function reviewDisposition(entry,q){
 if(!entry||!q||q.reviewCandidate!==true||entry.id!==q.id||
   entry.topicId!==q.topicId||entry.content_sha256!==q.source_review?.content_sha256||
   entry.grokQA!=='recorded'||entry.scopeStatus!=='verified'||
   entry.finalAcademicDisposition!=='pass'||entry.parentApproval!=='waived'||
   ledger.parentProcedure?.status!=='WAIVED_BY_PARENT'||
   ledger.parentProcedure?.sourceSha256!==ledger.sourceSha256||
   entry.parentEvidence!=='2026-12-06: skip 家長正式批准')return 'HOLD';
 return 'REVIEW_COMPLETE_TECHNICAL_HOLD';
}
test('166 parent-procedure-waived entries are uniquely bound to frozen candidates, never recall or photo holds',()=>{
 assert.equal(ledger.state,'HOLD_QA_ONLY');
 assert.equal(ledger.sourceSha256,manifest.sourceSha256);
 assert.equal(ledger.frozenReviewBlob,'d25698ec56d9d1ed560fdfbba3c48cce5fc928a3');
 assert.equal(ledger.qaRecord,manifest.qaRecord);
 assert.equal(ledger.parentProcedure.status,'WAIVED_BY_PARENT');
 assert.equal(ledger.parentProcedure.sourceSha256,manifest.sourceSha256);
 assert.equal(manifest.counts.parentApproved,0);
 assert.equal(manifest.counts.parentProcedureWaived,166);
 assert.equal(ledger.records.length,166);
 assert.equal(new Set(ledger.records.map(e=>e.id)).size,166);
 assert.deepEqual(ledger.records.map(e=>e.id).sort(),manifest.candidateIds.slice().sort());
 const corrected=new Map(manifest.changedContentHashes.map(x=>[x.id,x.content_sha256]));
 for(const e of ledger.records){
   const q=rows.find(q=>q.id===e.id),original=source.get(e.id);
   assert.ok(q&&original&&q.reviewCandidate);
   assert.equal(e.topicId,q.topicId);
   assert.match(e.content_sha256,/^[a-f0-9]{64}$/);
   assert.equal(e.content_sha256,q.source_review.content_sha256);
   assert.equal(e.content_sha256,original.source_review.content_sha256);
   assert.equal(e.correctedByGrok,corrected.has(e.id));
   if(e.correctedByGrok)assert.equal(e.content_sha256,corrected.get(e.id));
   assert.equal(e.scopeScaffolded,manifest.scopeScaffoldedPendingReview.includes(e.id));
   assert.equal(e.grokQA,'recorded');
   assert.equal(e.scopeStatus,'pending');assert.equal(e.finalAcademicDisposition,'pending');
   assert.equal(e.parentApproval,'waived');assert.equal(e.parentEvidence,'2026-12-06: skip 家長正式批准');
   assert.equal(e.formal,false);assert.equal(e.dailyEligible,false);
   assert.equal(reviewDisposition(e,q),'HOLD');
 }
 assert.equal(ledger.records.filter(e=>e.correctedByGrok).length,15);
 assert.equal(ledger.records.filter(e=>e.scopeScaffolded).length,6);
});
test('review decision rejects missing, mismatched, stale or incomplete evidence and cannot release credit',()=>{
 const e=ledger.records[0],q=rows.find(q=>q.id===e.id);
 // Synthetic evidence only, never persisted as actual approval.
 const mock={...e,scopeStatus:'verified',finalAcademicDisposition:'pass',parentApproval:'waived',parentEvidence:'2026-12-06: skip 家長正式批准'};
 assert.equal(reviewDisposition(mock,q),'REVIEW_COMPLETE_TECHNICAL_HOLD');
 for(const patch of [{id:'wrong'},{topicId:'wrong'},{content_sha256:'0'.repeat(64)},{grokQA:'pending'},{scopeStatus:'pending'},{finalAcademicDisposition:'partial'},{parentApproval:'pending'},{parentApproval:'approved'},{parentEvidence:null},{parentEvidence:' '}])assert.equal(reviewDisposition({...mock,...patch},q),'HOLD');
 assert.equal(reviewDisposition(null,q),'HOLD');
 assert.equal(reviewDisposition(mock,{...q,reviewCandidate:false}),'HOLD');
 assert.equal(reviewDisposition(mock,{...q,source_review:{...q.source_review,content_sha256:'0'.repeat(64)}}),'HOLD');
 assert.equal(mock.formal,false);assert.equal(mock.dailyEligible,false);
});
