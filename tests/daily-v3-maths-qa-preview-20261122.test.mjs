import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const qa=JSON.parse(read('qa-staging/math-v31-original-sample10.json'));
const html=read('study/maths/daily/index.html');
const js=read('assets/math-study/daily-v31-qa-preview.js');
const count=(key)=>qa.questions.reduce((n,q)=>n+(q[key]==='G7'?0:0),0);
test('Reviewer sample contains exactly ten original Maths V3.1 IDs with six options',()=>{
 assert.equal(qa.status,'QA_ONLY_NOT_APPROVED');
 assert.equal(qa.questions.length,10);
 assert.equal(new Set(qa.questions.map(q=>q.id)).size,10);
 assert.equal(new Set(qa.questions.map(q=>q.templateId)).size,10);
 for(const q of qa.questions){
  assert.match(q.id,/^LUX-MATH-Y9-/);
  assert.equal(q.options.length,6,q.id);
  assert.deepEqual(new Set(q.options.map(o=>o.id)),new Set(['A','B','C','D','E','F']));
  assert.equal(q.options.filter(o=>o.id===q.correctOptionId).length,1);
  assert.ok(q.stem.includes('$'),'MathJax needed for '+q.id);
  assert.ok(q.workedSolutionSteps.length>=2);
 }
});
test('Reviewer sample has five topics two each, four G7/four G8/two G8-9',()=>{
 const buckets={};
 const grades={'G7':0,'G8':0,'G8-9':0};
 for(const q of qa.questions){
  buckets[q.topicId]=(buckets[q.topicId]||0)+1;
  assert.ok(Object.hasOwn(grades,q.difficultyTarget));
  grades[q.difficultyTarget]++;
 }
 assert.equal(Object.keys(buckets).length,5);
 assert.ok(Object.values(buckets).every(n=>n===2));
 assert.deepEqual(grades,{'G7':4,'G8':4,'G8-9':2});
});
test('Live Maths Daily page is fail-closed, never imports Scholar state or writes a student store',()=>{
 assert.match(html,/ACADEMIC QA HOLD/);
 assert.match(html,/NOT AVAILABLE FOR DAILY CREDIT/);
 assert.ok(html.includes('daily-v31-qa-preview.js'));
 assert.ok(js.includes("params.get('qa')==='1'"));
 assert.ok(js.includes("QA_ONLY_NOT_APPROVED"));
 assert.ok(js.includes('mathsRichTextHTML'));
 assert.ok(js.includes('mathsOptionHTML'));
 assert.doesNotMatch(js,/MathJax|cdn\.jsdelivr|katex\.min\.js/);
 assert.ok(js.includes('root.dataset.questionId=q.id'));
 assert.ok(js.includes('optionId===q.correctOptionId'));
 assert.doesNotMatch(js,/\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b|__luxStore|bumpDaily|award\(/);
 // The common archive guard compares Storage identity; it must not read or write a learner value here.
 const withoutGuard=html.replace('o===localStorage&&','').replace('this===localStorage)','false)');
 assert.match(html,/o===localStorage&&/);
 assert.match(html,/this===localStorage\)return stop/);
 const student=read('assets/math-study/daily-v31-student.js');
 const entry=student.slice(student.indexOf('async function openStudentDaily()'),student.lastIndexOf('if(typeof document'));
 assert.ok(entry.includes("params.has(key)"));
 const deny=()=>{throw Error('Student data accessed from preview')};
 const run=new Function('location','localStorage','URLSearchParams','V3_APPROVED','assignment',entry+';return openStudentDaily()');
 return run({search:'?qa=1'},new Proxy({},{get:deny}),URLSearchParams,new Proxy({},{get:deny}),deny).then(()=>{
 assert.doesNotMatch(withoutGuard,/__luxStore|bumpDaily|localStorage|indexedDB|MathJax|cdn\.jsdelivr/);});
});

test('upgraded intake rejects unpinned file bytes, even with forged approval metadata',async()=>{
 const {loadUpgradedMathsPreview}=await import('../assets/math-study/upgraded-bank-intake.mjs');
 const raw=new TextEncoder().encode(JSON.stringify({runtimeEligibleCount:200,academicQA:'approved'})).buffer;
 await assert.rejects(loadUpgradedMathsPreview({bank:raw,manifest:raw,schedule:raw,day:'2026-11-30'}),/SHA256 mismatch/);
 await assert.rejects(loadUpgradedMathsPreview({}),/Invalid .* bytes/);
});
test('upgraded file picker is QA-only; never substitutes for the formal student intake',()=>{
 assert.ok(html.includes('?qa=1&amp;bank=upgraded'));
 assert.ok(js.includes("params.get('bank')==='upgraded'"));
 assert.ok(js.includes("import('./upgraded-bank-intake.mjs')"));
 const intake=read('assets/math-study/upgraded-bank-intake.mjs');
 assert.ok(intake.includes('runtimeEligibleCount:0'));
 assert.ok(intake.includes('mathDailyEnabled:false'));
 assert.ok(intake.includes('academicQA:\'pending\''));
 assert.doesNotMatch(intake,/\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b|bumpDaily|award\(/);
 const student=read('assets/math-study/daily-v31-student.js');
 assert.ok(student.includes("['qa','recover'"));
 assert.ok(!student.includes('upgraded-bank-intake.mjs'));
});

test('exact latest staged bank passes all ten dated QA selections and denies altered inputs',async()=>{
 const {loadUpgradedMathsPreview}=await import('../assets/math-study/upgraded-bank-intake.mjs');
 const {mathsRichTextHTML,mathsOptionHTML,latexMathML}=await import('../assets/math-study/math-v31-native-mathml.js');
 const dir='qa-staging/maths-academic-gate-20261129/';
 const bytes=f=>Uint8Array.from(fs.readFileSync(dir+f)).buffer;
 const data={bank:bytes('bank.json'),manifest:bytes('candidate_manifest.json'),schedule:bytes('schedule.json')};
 const pack=JSON.parse(new TextDecoder().decode(data.bank));
 const manifest=JSON.parse(new TextDecoder().decode(data.manifest));
 const schedule=JSON.parse(new TextDecoder().decode(data.schedule));
 assert.equal(pack.questions.length,200);
 assert.equal(pack.review.formalApproval,false);
 assert.equal(manifest.candidateCount,174);
 assert.equal(manifest.formalIndependentApprovalCount,0);
 assert.equal(manifest.runtimeEligibleCount,0);
 assert.equal(schedule.days.length,10);
 for(const q of pack.questions){
  assert.equal(q.dailyEligible,false,q.sourceId);
  assert.ok(mathsRichTextHTML(q.stem));
  for(const o of q.options)assert.match(mathsOptionHTML(o),/^<math xmlns=/);
  for(const step of q.workedSolutionSteps)assert.ok(mathsRichTextHTML(step));
  assert.match(latexMathML(q.correctAnswerLatex),/^<math xmlns=/);
 }
 const ids=new Set();
 for(const {day} of schedule.days){
  const result=await loadUpgradedMathsPreview({...data,day});
  assert.equal(result.status,'QA_ONLY_NO_CREDIT');
  assert.equal(result.questions.length,10);
  assert.equal(result.runtimeEligibleCount,0);
  for(const q of result.questions){
   assert.ok(!ids.has(q.id));ids.add(q.id);
   assert.equal(q.academicQA,'pending');
   for(const key of ['dailyEligible','masteryEligible','mpEligible','mathDailyEnabled','taughtVerified','independentGradeCalibrated'])assert.equal(q[key],false);
  }
 }
 assert.equal(ids.size,100);
 for(const key of Object.keys(data)){
  const tampered=data[key].slice(0);new Uint8Array(tampered)[10]^=1;
  await assert.rejects(loadUpgradedMathsPreview({...data,[key]:tampered,day:schedule.days[0].day}),/SHA256 mismatch/);
 }
 await assert.rejects(loadUpgradedMathsPreview({...data,day:'2026-12-10'}),/No verified preview/);
});

test('existing Higher-35 dated receipts and newest academic-gate bank remain version-isolated',async()=>{
 const {assignment,dailyAnswer,dailyScore,includeEarnedMaths}=await import('../assets/math-study/higher-daily-20261125.js');
 // main #318 switches Higher Maths Daily to the revised 150 rotation from 2026-12-01;
 // start=null pins the legacy Higher-35 schedule so its receipts stay version-isolated.
 const LEGACY=null;
 const bank=JSON.parse(read('qa-staging/maths-academic-gate-20261129/bank.json'));
 const bySource=new Map(bank.questions.map(q=>[q.sourceId,q]));
 const byRevision=new Map(bank.questions.map(q=>[q.revisionId,q]));
 const oldKeys=new Map();
 const sourceOf=id=>id.match(/^LUX-MATH-Y9-(?:INDICES|STANDARD_FORM|REARRANGING|GRAPHS|SIMULTANEOUS)-\d{3}/)?.[0];
 let denied=0,positive=0;
 for(let offset=0;offset<21;offset++){
  const day=new Date(Date.UTC(2026,10,25+offset)).toISOString().slice(0,10);
  const now=new Date(day+'T12:00:00Z');
  const keys=assignment(day,LEGACY);
  assert.equal(keys.length,10);
  const valid=[],newRows=[],sourceRows=[],foreignVersionRows=[];
  for(const [id,key] of keys){
   oldKeys.set(id,key);
   const sourceId=sourceOf(id),q=bySource.get(sourceId);
   assert.ok(q,'Expected latest source lineage '+id);
   assert.ok(!byRevision.has(id),'Old receipt must not identify a new question');
   const receipt=dailyAnswer(day,id,key,now,LEGACY);
   const row={...receipt,attemptId:['maths-daily',day,id].join(':')};
   valid.push(row);
   for(const [target,rows] of [[q.revisionId,newRows],[sourceId,sourceRows]]){
    assert.throws(()=>dailyAnswer(day,target,q.correctOptionId,now,LEGACY),/Reopen/);
    rows.push({...row,questionId:target,attemptId:['maths-daily',day,target].join(':'),selectedOptionId:q.correctOptionId,correct:true});
    denied++;
   }
   foreignVersionRows.push({...row,bankVersion:'academic-gate-20261129'});
   denied++;
  }
  assert.equal(dailyScore(valid,day,LEGACY).passed,true);
  assert.equal(dailyScore(valid,day,LEGACY).correct,10);
  assert.equal(includeEarnedMaths([],valid,day,LEGACY).length,1);
  positive+=10;
  for(const rows of [newRows,sourceRows,foreignVersionRows]){
   const score=dailyScore(rows,day,LEGACY);
   assert.equal(score.submitted,0);
   assert.equal(score.correct,0);
   assert.equal(score.passed,false);
   assert.deepEqual(includeEarnedMaths([],rows,day,LEGACY),[]);
   assert.equal(dailyScore([...valid,...rows],day,LEGACY).correct,10);
  }
 }
 assert.equal(oldKeys.size,35);
 assert.equal([...oldKeys].filter(([id,key])=>bySource.get(sourceOf(id)).correctOptionId!==key).length,31);
 assert.equal(positive,210);
 assert.equal(denied,630);
});
