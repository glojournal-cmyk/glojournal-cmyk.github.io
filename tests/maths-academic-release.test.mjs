import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {DAYS,BANK_SHA256,RELEASE_APPROVAL,RELEASE_VERSION} from '../assets/math-study/academic-daily-release-config.js';
import {validateRelease,approvedMathsStatus,approvedMathsDay} from '../assets/math-study/academic-daily-release.js';
import * as held from '../assets/math-study/higher-daily-20261125.js';
const dir='qa-staging/maths-academic-gate-20261129/';
const bank=JSON.parse(fs.readFileSync(dir+'bank-revised40-review.json','utf8'));
const review=JSON.parse(fs.readFileSync(dir+'revised40-review-register.json','utf8'));
const byRevision=new Map(bank.questions.map(q=>[q.revisionId,q]));
const startDate='2026-12-01';
const dayAt=n=>new Date(Date.parse(startDate+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
const records=DAYS.flatMap(d=>d.rows.map(r=>({
 id:r.id,sha256:r.sha256,correctOptionId:r.correctOptionId,gradeBand:'G8',conceptFamily:r.family,
 status:'APPROVED',independent:true,taughtVerified:true,answerVerified:true,distractorsVerified:true,workedSolutionVerified:true,
 reviewer:'SYNTHETIC TEST FIXTURE — NOT A REVIEWER',evidence:'SYNTHETIC REHEARSAL — NO ACADEMIC AUTHORIZATION',reviewDate:'2026-11-30'
})));
const fixture={startDate,bankSHA256:BANK_SHA256,records};
const now=day=>new Date(day+'T12:00:00Z');
const receipt=(mod,day,id,key)=>({...mod.dailyAnswer(day,id,key,now(day)),attemptId:['maths-daily',day,id].join(':')});
const wrong=key=>key==='A'?'B':'A';
test('actual release remains held; registry contains all 174 pending revisions',()=>{
 assert.equal(RELEASE_APPROVAL.startDate,null);assert.equal(RELEASE_APPROVAL.records.length,0);
 assert.deepEqual(approvedMathsStatus(),{released:false,scheduledQuestions:150,formalApproved:0});
 assert.equal(review.records.length,200);assert.equal(review.records.filter(r=>r.previouslyCandidate).length,174);assert.equal(review.records.filter(r=>r.scheduled).length,150);
 for(const r of review.records){assert.equal(r.status,'PENDING');assert.equal(r.reviewer,null);assert.equal(r.independent,false);assert.equal(r.correctOptionId,byRevision.get(r.id).correctOptionId)}
 assert.equal(approvedMathsDay(startDate),null);
 assert.ok(held.assignment(startDate).every(([id])=>!byRevision.has(id)));
 for(const d of DAYS)for(const q of d.rows)assert.throws(()=>held.dailyAnswer(startDate,q.id,q.correctOptionId,now(startDate)));
});
test('exact revision approval gate rejects missing, duplicate, altered or unsupported evidence',()=>{
 assert.ok(validateRelease(fixture));
 const patch=p=>({...fixture,records:[{...records[0],...p},...records.slice(1)]});
 const cases=[{...fixture,startDate:null},{...fixture,startDate:'2026-02-30'},{...fixture,bankSHA256:'wrong'},
 {...fixture,records:records.slice(1)},{...fixture,records:[records[1],...records.slice(1)]},
 ...[{id:'wrong'},{sha256:'wrong'},{correctOptionId:wrong(records[0].correctOptionId)},{gradeBand:'G5'},{conceptFamily:'wrong'},
 {reviewer:''},{evidence:''},{independent:false},{taughtVerified:false},{answerVerified:false},{distractorsVerified:false},{workedSolutionVerified:false},{reviewDate:startDate},{status:'PENDING'}].map(patch)];
 for(const bad of cases)assert.equal(validateRelease(bad),null);
});
test('isolated temporary activation rehearsal: exact scoring, old dates, wrong versions, first receipts',async()=>{
 // This temporary module copy is never deployed, imported by the live app or stored as approval.
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'maths-release-fixture-'));
 try{
  for(const f of ['academic-daily-release.js','academic-daily-release-config.js','higher-daily-20261125.js'])fs.copyFileSync('assets/math-study/'+f,path.join(tmp,f));
  fs.writeFileSync(path.join(tmp,'package.json'),'{"type":"module"}');
  const file=path.join(tmp,'academic-daily-release-config.js');
  const original=fs.readFileSync(file,'utf8'),marker='export const RELEASE_APPROVAL=';
  assert.equal(original.split(marker).length,2);
  fs.writeFileSync(file,original.split(marker)[0]+marker+JSON.stringify(fixture)+';\n');
  const mod=await import(pathToFileURL(path.join(tmp,'higher-daily-20261125.js')).href);
  const ids=new Set();let choicesChecked=0;
  for(let n=0;n<DAYS.length;n++){
   const day=dayAt(n),assignment=mod.assignment(day),rows=DAYS[n].rows;
   assert.deepEqual(assignment,rows.map(q=>[q.id,q.correctOptionId]));
   assert.equal(new Set(rows.map(q=>q.family)).size,10);
   const valid=rows.map(q=>receipt(mod,day,q.id,q.correctOptionId));
   for(const q of rows){
    ids.add(q.id);assert.equal(byRevision.get(q.id).correctOptionId,q.correctOptionId);
    for(const option of 'ABCDEF'){
     const ans=receipt(mod,day,q.id,option);
     assert.equal(ans.bankVersion,RELEASE_VERSION);assert.equal(ans.questionSHA256,q.sha256);
     assert.equal(ans.correct,option===q.correctOptionId);
     assert.equal(mod.dailyScore([ans],day).correct,Number(ans.correct));choicesChecked++;
    }
   }
   for(const count of [0,8,9,10]){
    const answers=valid.map((row,i)=>i<count?row:receipt(mod,day,row.questionId,wrong(row.selectedOptionId)));
    const result=mod.dailyScore(answers,day);assert.equal(result.correct,count);assert.equal(result.submitted,10);assert.equal(result.passed,count>=9);
    const bonus=mod.includeEarnedMaths([],answers,day);
    assert.equal(bonus.length,Number(count>=9));if(bonus.length){assert.equal(bonus[0].xp,0);assert.equal(mod.includeEarnedMaths(bonus,answers,day),bonus)}
    assert.equal(held.dailyScore(answers,day).submitted,0);
   }
   const badFields=[{bankVersion:'higher-35-20261125'},{bankVersion:'higher-academic-gate-20261129'},{questionSHA256:'wrong'},{questionSHA256:undefined},{hintUsed:true},{assisted:true},{scaffolded:true},{repair:true},{correct:false},{attemptId:'wrong'},{day:dayAt(n+1)}];
   for(const p of badFields)assert.equal(mod.dailyScore(valid.map(r=>({...r,...p})),day).submitted,0);
   const legacy=held.assignment(day).map(([id,key])=>receipt(held,day,id,key));
   assert.equal(mod.dailyScore(legacy,day).submitted,0);
   assert.equal(mod.dailyScore([...valid,...legacy],day).correct,10);
   assert.equal(mod.dailyScore(valid.slice(0,9),day).passed,false);
   const disputed=receipt(mod,day,valid[0].questionId,wrong(valid[0].selectedOptionId));
   assert.equal(mod.dailyScore([...valid,disputed],day).correct,9);
  }
  assert.equal(ids.size,150);assert.equal(choicesChecked,900);
  for(const day of [dayAt(-1),dayAt(DAYS.length),dayAt(40)]){
   assert.deepEqual(mod.assignment(day),held.assignment(day));
   const old=held.assignment(day).map(([id,key])=>receipt(held,day,id,key));
   assert.equal(mod.dailyScore(old,day).passed,true);
   assert.equal(mod.dailyScore(old,day).correct,10);
  }
  console.log('MATHS_RELEASE_REHEARSAL 150 revisions, 900 options, 60 completion thresholds, 1650 rejected altered receipts; synthetic approval only');
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
});
