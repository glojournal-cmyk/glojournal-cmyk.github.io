import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadUpgradedMathsPreview} from '../assets/math-study/upgraded-bank-intake.mjs';
import {mathsRichTextHTML,mathsOptionHTML,latexMathML} from '../assets/math-study/math-v31-native-mathml.js';
const dir='qa-staging/maths-academic-gate-20261129/';
const read=f=>fs.readFileSync(f,'utf8');
const bytes=f=>Uint8Array.from(fs.readFileSync(dir+f)).buffer;
const input={bank:bytes('bank.json'),manifest:bytes('candidate_manifest.json'),schedule:bytes('schedule.json')};
const pack=JSON.parse(read(dir+'bank.json')), manifest=JSON.parse(read(dir+'candidate_manifest.json')), schedule=JSON.parse(read(dir+'schedule.json'));
test('exact 200 bank, 174 internally reviewed candidates, zero runtime eligibility',()=>{
 assert.equal(pack.questions.length,200);
 assert.equal(pack.review.formalApproval,false);
 assert.equal(manifest.candidateCount,174);
 assert.equal(manifest.formalIndependentApprovalCount,0);
 assert.equal(manifest.runtimeEligibleCount,0);
 for(const q of pack.questions){
  assert.equal(q.dailyEligible,false);
  assert.ok(mathsRichTextHTML(q.stem));
  for(const o of q.options)assert.match(mathsOptionHTML(o),/^<math xmlns=/);
  for(const step of q.workedSolutionSteps)assert.ok(mathsRichTextHTML(step));
  assert.match(latexMathML(q.correctAnswerLatex),/^<math xmlns=/);
 }
});
test('all ten staged QA dates use 100 unique revisions; reject changed bytes and unavailable day',async()=>{
 const ids=new Set();
 for(const d of schedule.days){
  const result=await loadUpgradedMathsPreview({...input,day:d.day});
  assert.equal(result.runtimeEligibleCount,0);
  assert.equal(result.status,'QA_ONLY_NO_CREDIT');
  assert.equal(result.questions.length,10);
  for(const q of result.questions){
   assert.ok(!ids.has(q.id));ids.add(q.id);
   assert.equal(q.academicQA,'pending');
   for(const k of ['dailyEligible','masteryEligible','mpEligible','mathDailyEnabled','taughtVerified','independentGradeCalibrated'])assert.equal(q[k],false);
  }
 }
 assert.equal(ids.size,100);
 for(const key of Object.keys(input)){
  const changed=input[key].slice(0);new Uint8Array(changed)[10]^=1;
  await assert.rejects(loadUpgradedMathsPreview({...input,[key]:changed,day:schedule.days[0].day}),/SHA256 mismatch/);
 }
 await assert.rejects(loadUpgradedMathsPreview({...input,day:'2026-12-10'}),/No verified preview/);
});
test('isolated reviewer route has no student or scoring module',()=>{
 const html=read('study/maths/academic-review/index.html');
 const js=read('assets/math-study/daily-v31-qa-preview.js');
 assert.match(html,/ACADEMIC QA HOLD/);
 assert.ok(html.includes('?qa=1&amp;bank=upgraded'));
 assert.doesNotMatch(html,/daily-v31-student|id="formal-maths"|__luxStore/);
 assert.doesNotMatch(js,/\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b|__luxStore|bumpDaily|award\(/);
});
