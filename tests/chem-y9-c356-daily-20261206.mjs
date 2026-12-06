// Chemistry Y9 c3/c5/c6 Daily fill: QA by Grok Bot, parent approval by glojournal-cmyk (pending for the original items until merge).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
import {buildDailyV3,V3_TASK_SPEC} from '../assets/daily-tasks-v3-20261122.js';
const read=p=>fs.readFileSync(p,'utf8');
const T=['chem-y9-c3','chem-y9-c5','chem-y9-c6'];
const rec=JSON.parse(read('qa-staging/chem-y9-c356-daily-20261206/records.json'));
assert.equal(rec.attribution,'QA by Grok Bot, parent approval by glojournal-cmyk');
assert.equal(rec.repair16.length,19);
assert.equal(rec.counts.repair16Included,14);assert.equal(rec.counts.repair16Excluded,5);assert.equal(rec.original.length,16);
assert.deepEqual(Object.fromEntries(T.map(t=>[t,rec.perTopic[t].total])),{'chem-y9-c3':10,'chem-y9-c5':10,'chem-y9-c6':10});
assert.ok(rec.original.every(r=>r.markerCases==='PASS'&&r.workedSolution.length>10&&r.status==='INCLUDED_IN_DAILY'));
const blob=p=>{const b=fs.readFileSync(p);return crypto.createHash('sha1').update(Buffer.concat([Buffer.from('blob '+b.length+'\0'),b])).digest('hex');};
const wl=new Map(V3_ACADEMIC_WHITELIST.y9.map(t=>[t.topicId,t]));
const allWl=V3_ACADEMIC_WHITELIST.y9.flatMap(t=>t.concepts.map(g=>g.conceptId));
assert.equal(new Set(allWl).size,allWl.length,'conceptIds globally unique');
const fam=new Set(rec.repair16.map(r=>r.existingQuestionRef));
const byId=new Map();
for(const t of T){
 const d=JSON.parse(read('content/topics/'+t+'.json'));const qs=new Map(d.questions.map(q=>[q.id,q]));
 const e=wl.get(t);assert.ok(e&&e.academicQA==='approved'&&e.taughtVerified===true,t);
 assert.equal(e.bankSourceSha,blob('content/topics/'+t+'.json'),t+' bankSourceSha');
 assert.ok(e.concepts.length>=10,t+' at least ten concepts');assert.equal(e.concepts.length,10);
 assert.equal(new Set(e.concepts.map(g=>g.conceptId)).size,e.concepts.length);
 for(const g of e.concepts){
  assert.equal(g.ids.length,1);const q=qs.get(g.ids[0]);assert.ok(q,g.ids[0]);byId.set(q.id,q);
  assert.equal(q.conceptId,g.conceptId);assert.equal(q.status,'enabled');assert.equal(q.format,'typed_short');assert.notEqual(q.preview,true);
  assert.equal(q.answer.mode,'exact_or_equivalent');assert.equal(g.expectedAnswer,q.answer.accepted[0]);assert.equal(g.label,q.prompt);
  assert.match(g.reviewNote,/QA by Grok Bot.*parent approval by glojournal-cmyk/);
  assert.ok(q.feedback.steps.length>=1&&q.feedback.short);
  // Concept owner: Repair 16 family reference or an anchor question that is NOT a family reference.
  const owner=q.qaSource.previewItemId?q.qaSource.crosswalk.existingQuestionRef:q.qaSource.anchor.existingQuestionRef;
  assert.equal(qs.get(owner)?.conceptId,q.conceptId,q.id+' concept owner');
  if(!q.qaSource.previewItemId){assert.ok(!fam.has(owner),q.id+' anchor must not be a family reference');assert.match(q.qaSource.parentApproval,/批准，直接上/);assert.match(q.qaSource.parentApproval,/16:45 GMT/);assert.match(q.qaSource.parentApproval,/parent approval by glojournal-cmyk/i);assert.ok(!q.stimulus.image);}
  if(q.stimulus.image){const f=q.stimulus.image.replace(/^\//,'');assert.ok(f.startsWith('content/diagrams/chem-y9-repair16/'));const b=fs.readFileSync(f);
   assert.ok(/\.svg$/.test(f)?/^<svg[\s>]/.test(b.toString()):b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),f);assert.ok(q.stimulus.imageAlt.length>10);}
 }
}
// The five same-family Repair 16 items stay out of Daily.
for(const r of rec.repair16.filter(r=>r.status==='EXCLUDED'))assert.ok(![...byId.keys()].some(id=>id.endsWith('-r16-'+r.previewItemId.slice(12).toLowerCase())),r.previewItemId);
// Marking with the live quiz marker (manual QA cases: correct, variant and wrong answers).
const core=read('assets/index-BLVOhKhN.core.js'),norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const s=read('assets/quiz-session-y8fix-20260920.js');
const B=new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),t=>t.normalize('NFC').trim());
const cases={
 "chem-y9-c3-r16-sp-006":[["condenser", "Condenser", "the condenser", "Liebig condenser"], ["flask", "thermometer", "fractionating column", "condensor"]],
 "chem-y9-c3-r16-sp-007":[["Y", "lower port", "Lower port", "the lower connection"], ["X", "y", "upper port", "top"]],
 "chem-y9-c3-r16-sp-012":[["78", "78 °C", "78°C", "78.0"], ["100", "22", "178", "7.8"]],
 "chem-y9-c3-fill10-01":[["residue", "Residue", "the residue", "residue."], ["filtrate", "solute", "precipitate", "sediment", "residues"]],
 "chem-y9-c3-fill10-02":[["65.5", "65.5 g", "65.5g", "65.50", "65.5 grams"], ["94.5", "14.5", "65", "66", "65.5 kg", "80.0"]],
 "chem-y9-c3-fill10-03":[["B", "mixture B", "B."], ["A", "C", "b", "A and B", "B and C"]],
 "chem-y9-c3-fill10-04":[["crystallisation", "Crystallisation", "crystallization", "Crystallization"], ["evaporation", "filtration", "distillation", "evaporation to dryness", "chromatography"]],
 "chem-y9-c3-fill10-05":[["fractionating column", "Fractionating column", "a fractionating column", "the fractionating column"], ["condenser", "column", "fractional distillation", "Liebig condenser"]],
 "chem-y9-c3-fill10-06":[["distillate", "Distillate", "the distillate"], ["filtrate", "residue", "solvent", "solution", "condensate"]],
 "chem-y9-c3-fill10-07":[["100", "100 °C", "100°C", "100.0"], ["99", "0", "78", "373", "1000", "110"]],
 "chem-y9-c5-r16-at-001":[["3; 7", "3, 7", "Z=3; A=7", "atomic number 3; mass number 7"], ["7; 3", "3; 4", "4; 7", "3"]],
 "chem-y9-c5-r16-at-003":[["8", "8 electrons", "eight"], ["16", "9", "7", "4"]],
 "chem-y9-c5-r16-at-004":[["12", "12.0"], ["11", "13", "6"]],
 "chem-y9-c5-r16-at-005":[["+7", "+7 e", "7+"], ["-7", "0", "+14", "+8", "7"]],
 "chem-y9-c5-r16-at-009":[["Y"], ["X", "Z", "y"]],
 "chem-y9-c5-fill10-01":[["A", "pair A", "A."], ["B", "C", "a", "A and B"]],
 "chem-y9-c5-fill10-02":[["2,8,4", "2, 8, 4", "2.8.4", "2 8 4"], ["2,8,3", "2,4,8", "2,8,8,4", "2,12", "4", "2;8;4"]],
 "chem-y9-c5-fill10-03":[["6", "Group 6", "group 6", "six"], ["2", "3", "8", "16", "0"]],
 "chem-y9-c5-fill10-04":[["carbon", "Carbon", "C", "carbon-14"], ["nitrogen", "oxygen", "c", "carbon-12", "silicon"]],
 "chem-y9-c5-fill10-05":[["2", "two", "2 electrons"], ["8", "1", "18", "4"]],
 "chem-y9-c6-r16-am-001":[["A", "A."], ["B", "C", "a"]],
 "chem-y9-c6-r16-am-002":[["C"], ["A", "B", "c"]],
 "chem-y9-c6-r16-am-003":[["B; Bohr", "B, Bohr", "B; Bohr model", "b; bohr"], ["C; Bohr", "B; Rutherford", "B", "Bohr"]],
 "chem-y9-c6-r16-am-006":[["B; increase", "B; increases", "B, increases mass"], ["A; increase", "B; decrease", "B; no effect", "B"]],
 "chem-y9-c6-r16-am-011":[["0.5", "0.5 %", "0.5%", "0.50"], ["5", "0.005", "2", "1.5", "50"]],
 "chem-y9-c6-r16-am-012":[["96; X", "96%; X", "96, experiment X", "96.0; X"], ["96; Y", "4; X", "1; Y", "96"]],
 "chem-y9-c6-fill10-01":[["electrons", "electron", "Electrons", "the electron"], ["protons", "neutrons", "nucleus", "ions"]],
 "chem-y9-c6-fill10-02":[["Chadwick", "chadwick", "James Chadwick", "J. Chadwick"], ["Rutherford", "Bohr", "Thomson", "Dalton"]],
 "chem-y9-c6-fill10-03":[["B, D, A, C", "B,D,A,C", "BDAC", "B D A C", "B; D; A; C"], ["B, D, C, A", "D, B, A, C", "B, A, D, C", "b, d, a, c", "C, A, D, B"]],
 "chem-y9-c6-fill10-04":[["peer review", "Peer review", "peer-review", "Peer review."], ["review", "publication", "replication", "peer", "reproducibility"]]
};
let checks=0;
assert.equal(Object.keys(cases).length,30);
for(const [id,q] of byId){const c=cases[id];assert.ok(c,id);
 assert.equal(B(q,q.answer.accepted[0],'chemistry',{})?.ok,true,id+' key');
 for(const v of c[0]){assert.equal(B(q,v,'chemistry',{})?.ok,true,id+' should accept '+v);checks++;}
 for(const v of c[1]){assert.equal(B(q,v,'chemistry',{})?.ok,false,id+' should reject '+v);checks++;}}
const diff=JSON.parse(read('qa-staging/chem-y9-c356-daily-20261206/marker-differential-20261206.json'));assert.deepEqual(diff.keyFail,[]);
// Daily V3: structure unchanged; c3, c5 and c6 each enter the Standard B rotation with ten fill/Repair 16 items.
const legacyFor=day=>[['french-vocab',30,8],['latin-vocab',30,8],['latin-standard',10,8],['y8-standard-a',10,8],['y8-standard-b',10,8],['y8-mastery-a',20,8],['y8-mastery-b',20,8],['weakness-review',10,8],['due-review',10,8],['year9-light',15,9]].map(([id,target,assignedYear])=>({id,target,assignedYear,progress:0,planDate:day}));
const prior={daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[]};const seen={};
for(let i=0;i<30&&T.some(t=>!seen[t]);i++){
 const day=new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10);
 const plan=buildDailyV3({...prior,today:day},legacyFor(day));
 assert.equal(plan.length,11);assert.equal(V3_TASK_SPEC.length,11);assert.equal(plan.reduce((n,t)=>n+t.target,0),175);
 const b=plan.find(t=>t.id==='y8-standard-b');
 if(T.includes(b.assignedTopic)&&!seen[b.assignedTopic]){
  seen[b.assignedTopic]=day;assert.equal(b.assignedSubject,'chemistry');assert.equal(b.approvedQuestionIds.length,10);
  assert.ok(b.approvedQuestionIds.every(id=>byId.has(id)));assert.equal(new Set(Object.values(b.approvedConceptByQuestion)).size,10);}
 for(const id of b.approvedQuestionIds||[])prior.seenCorrect[id]=1;
 prior.dailyLog[day]={tasks:plan};
}
for(const t of T)assert.ok(seen[t],t+' must enter the Standard B rotation');
console.log('chem-y9-c356-daily: 14 Repair 16 + 16 original, '+checks+' marking checks, Standard B days '+JSON.stringify(seen));
