import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {DAYS,BANK_SHA256,RELEASE_APPROVAL} from '../assets/math-study/academic-daily-release-config.js';
import {loadRevised40MathsPreview} from '../assets/math-study/revised40-bank-intake.mjs';
const dir='qa-staging/maths-academic-gate-20261129/';
const names={bank:'bank-revised40-review.json',manifest:'candidate_manifest-revised40.json',schedule:'schedule-revised40.json',register:'revised40-review-register.json'};
const data=Object.fromEntries(Object.entries(names).map(([k,f])=>[k,fs.readFileSync(dir+f)]));
const [bank,manifest,schedule,register]=Object.keys(names).map(k=>JSON.parse(data[k]));
const pins=JSON.parse(fs.readFileSync(dir+'revised40-pins.json'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const canonical=v=>Array.isArray(v)?'['+v.map(canonical).join(', ')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+': '+canonical(v[k])).join(', ')+'}':JSON.stringify(v);
const input=Object.fromEntries(['bank','manifest','schedule'].map(k=>[k,Uint8Array.from(data[k]).buffer]));
const prior=JSON.parse(fs.readFileSync(dir+'candidate_manifest.json'));
test('all four exact-byte hashes, all 200 per-question hashes and pending academic register',()=>{
 for(const k of Object.keys(names))assert.equal(sha(data[k]),pins[k],k+' hash');
 assert.equal(BANK_SHA256,pins.bank);assert.equal(manifest.registerSHA256,pins.register);
 assert.equal(manifest.items.length,200);assert.equal(register.records.length,200);
 let changed=0;
 for(const [i,q] of bank.questions.entries()){
  const m=manifest.items[i],r=register.records[i];
  assert.equal(q.sourceId,m.sourceId);assert.equal(q.revisionId,m.revisionId);
  assert.equal(sha(canonical(q)),m.questionSHA256);
  assert.equal(r.sha256,m.questionSHA256);assert.equal(r.id,m.revisionId);assert.equal(r.correctOptionId,q.correctOptionId);
  assert.equal(r.status,'PENDING');assert.equal(r.independent,false);assert.equal(r.formalApproval,false);assert.equal(r.dailyEligible,false);
  if(m.questionSHA256!==prior.items[i].questionSHA256){changed++;assert.notEqual(m.revisionId,prior.items[i].revisionId)}
  else assert.equal(m.revisionId,prior.items[i].revisionId);
 }
 assert.equal(changed,40);assert.equal(RELEASE_APPROVAL.records.length,0);
});
test('150 exact revisions, 15 days, five topics daily, no adjacent family, 24 unused and 26 held',async()=>{
 const used=new Set();let previous=new Set(),changed=0;
 assert.equal(DAYS.length,15);
 for(const [i,d] of schedule.days.entries()){
  const result=await loadRevised40MathsPreview({...input,day:d.day});
  assert.equal(result.status,'QA_ONLY_NO_CREDIT');assert.equal(result.runtimeEligibleCount,0);
  assert.equal(result.questions.length,10);
  assert.equal(DAYS[i].previewDay,d.day);
  const families=new Set(),topics=new Map();
  for(const [j,q] of result.questions.entries()){
   const r=d.rows[j],config=DAYS[i].rows[j];
   assert.equal(q.id,r.revisionId);assert.equal(q.id,config.id);assert.equal(q.correctOptionId,config.correctOptionId);assert.equal(r.questionSHA256,config.sha256);
   assert.ok(!used.has(q.sourceId));used.add(q.sourceId);
   assert.ok(!families.has(r.previewFamily)&&!previous.has(r.previewFamily));families.add(r.previewFamily);
   topics.set(q.topicId,(topics.get(q.topicId)||0)+1);
   assert.equal(q.academicQA,'pending');for(const k of ['dailyEligible','masteryEligible','mpEligible','mathDailyEnabled','taughtVerified','independentGradeCalibrated'])assert.equal(q[k],false);
   if(register.records.find(x=>x.id===q.id).changed)changed++;
  }
  assert.equal(topics.size,5);assert.ok([...topics.values()].every(n=>n===2));previous=families;
 }
 assert.equal(used.size,150);assert.equal(changed,35);
 assert.equal(schedule.unused.length,24);assert.ok(schedule.unused.every(r=>!used.has(r.sourceId)));
 assert.equal(manifest.items.filter(r=>!r.dailyCandidate).length,26);
 for(const k of Object.keys(input)){
  const b=input[k].slice(0);new Uint8Array(b)[10]^=1;
  await assert.rejects(loadRevised40MathsPreview({...input,[k]:b,day:schedule.days[0].day}),/SHA256 mismatch/);
 }
 await assert.rejects(loadRevised40MathsPreview({...input,bank:Uint8Array.from(fs.readFileSync(dir+'bank.json')).buffer,day:schedule.days[0].day}),/SHA256 mismatch/);
 await assert.rejects(loadRevised40MathsPreview({...input,day:'2026-12-15'}),/No verified preview/);
 console.log('REVISED40_SCHEDULE_QA '+JSON.stringify({days:15,questions:150,changedScheduled:35,remaining:24,held:26,hashes:200,formalApproval:0}));
});
