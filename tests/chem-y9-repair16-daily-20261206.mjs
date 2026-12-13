// Chemistry Y9 Repair 16 -> Daily V3 integration (QA by Grok Bot, parent approval by glojournal-cmyk).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
import {buildDailyV3,V3_TASK_SPEC} from '../assets/daily-tasks-v3-20261122.js';
const read=p=>fs.readFileSync(p,'utf8');
const dir='qa-staging/chem-y9-repair16-daily-20261206/';
const records=JSON.parse(read(dir+'records.json')),approval=JSON.parse(read(dir+'approval-20261206.json'));
assert.equal(records.previewFileSha256,approval.previewFileSha256);
assert.equal(records.bankSourceSha256,approval.bankSourceSha256);
assert.equal(approval.attribution,'QA by Grok Bot, parent approval by glojournal-cmyk');
assert.equal(records.items.length,49);
assert.equal(new Set(records.items.map(r=>r.previewItemId)).size,49);
assert.ok(records.items.every(r=>r.emulatedRun==='PASS'&&r.questionCheck==='MATCH'));
assert.ok(records.items.every(r=>r.status==='INCLUDED_IN_DAILY'||(r.status==='EXCLUDED'&&r.reason.length>40&&r.dailyId===null)));
const included=records.items.filter(r=>r.status==='INCLUDED_IN_DAILY');
assert.equal(included.length,17);assert.equal(records.counts.included,17);assert.equal(records.counts.excluded,32);

// Topic banks: only the 17 included items carry Repair 16 provenance.
const topics=Object.fromEntries(['chem-y9-c3','chem-y9-c4','chem-y9-c5','chem-y9-c6','chem-y9-c7'].map(t=>[t,JSON.parse(read('content/topics/'+t+'.json'))]));
const r16=Object.values(topics).flatMap(d=>d.questions.filter(q=>q.qaSource?.previewItemId?.startsWith('CHEM-Y9-AUT-')))
 .filter(q=>['chem-y9-c4','chem-y9-c7'].includes(q.topicId)); // c3/c5/c6 items are covered by the c3/c5/c6 fill records/test
// Items later included by the c3/c5/c6 Daily fill (qa-staging/chem-y9-c356-daily-20261206).
const laterIncluded=new Set(JSON.parse(read('qa-staging/chem-y9-c356-daily-20261206/records.json')).repair16.filter(r=>r.status==='INCLUDED_IN_DAILY').map(r=>r.previewItemId));
assert.equal(r16.length,17);
const byPreview=new Map(r16.map(q=>[q.qaSource.previewItemId,q]));
const whitelist=new Map(V3_ACADEMIC_WHITELIST.y9.flatMap(t=>t.concepts.map(g=>[g.ids[0],{t,g}])));
const wlConcepts=V3_ACADEMIC_WHITELIST.y9.flatMap(t=>t.concepts.map(g=>g.conceptId));
assert.equal(new Set(wlConcepts).size,wlConcepts.length,'one approved item per concept');
for(const r of included){
 const q=byPreview.get(r.previewItemId);assert.ok(q,r.previewItemId);
 assert.equal(q.id,r.dailyId);assert.equal(q.topicId,r.topicId);
 assert.equal(q.qaSource.contentSha256,r.contentSha256);
 assert.equal(q.qaSource.bankSourceSha256,records.bankSourceSha256);
 assert.equal(q.format,'typed_short');assert.equal(q.status,'enabled');assert.equal(q.answer.mode,'exact_or_equivalent');
 assert.equal(q.answer.accepted[0],r.key,q.id);
 // Concept: shares the crosswalk family reference conceptId, which is otherwise not approved for Daily.
 const ref=topics[q.topicId].questions.find(x=>x.id===r.existingQuestionRef);
 assert.ok(ref,r.existingQuestionRef);assert.equal(q.conceptId,ref.conceptId,q.id);
 assert.ok(!whitelist.has(ref.id),q.id+' family reference already approved');
 const w=whitelist.get(q.id);assert.ok(w,q.id+' whitelisted');
 assert.equal(w.t.topicId,q.topicId);assert.equal(w.g.conceptId,q.conceptId);assert.equal(w.g.label,q.prompt);
 assert.equal(w.g.expectedAnswer,r.key);assert.match(w.g.reviewNote,/QA by Grok Bot.*parent approval by glojournal-cmyk/);
 if(q.stimulus.image){
  const file=q.stimulus.image.replace(/^\//,'');const svg=read(file);
  assert.ok(file.startsWith('content/diagrams/chem-y9-repair16/'));
  assert.match(svg,/^<svg[\s>]/);assert.ok(q.stimulus.imageAlt.length>10);
 }
}
// Excluded items never reach a topic bank or the whitelist.
for(const r of records.items.filter(r=>r.status==='EXCLUDED'&&!laterIncluded.has(r.previewItemId)))assert.ok(!byPreview.has(r.previewItemId)&&![...whitelist.keys()].some(id=>id.includes(r.previewItemId.slice(13).toLowerCase())),r.previewItemId);
// c4 is a new approved Year 9 topic with at least ten distinct concepts.
const c4=V3_ACADEMIC_WHITELIST.y9.find(t=>t.topicId==='chem-y9-c4');
assert.ok(c4&&c4.academicQA==='approved'&&c4.taughtVerified===true&&c4.concepts.length===12);

// Marking with the live quiz marker.
const core=read('assets/index-BLVOhKhN.core.js'),norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const s=read('assets/quiz-session-y8fix-20260920.js');
const B=new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),t=>t.normalize('NFC').trim());
const cases={
 'ch-001':[['0.50','.50'],['0.5','0.55','0.05','50']],
 'ch-002':[['0.75'],['0.7','0.8','0.57']],
 'ch-003':[['A; 10 mm','a; 1 cm','A;10mm'],['B; 10 mm','A; 20 mm','A']],
 'ch-007':[['C','dye c','Dye C.'],['A','B','c']],
 'ch-008':[['B','sample B'],['A','C','b']],
 'ch-010':[['0.17'],['0.2','0.71','0.16']],
 'ch-013':[['A and C; 0.67','C and A, 0.67'],['A and B; 0.67','A and C; 0.6']],
 'ch-014':[[...['0.625','5/8'].flatMap(a=>['0.625','5/8'].flatMap(b=>['yes','equal','agree'].flatMap(t=>[`${a}; ${b}; ${t}`,`${a}, ${b}, ${t}`]))),'0.63; 0.63; yes'],['0.625; 0.625; no','0.6; 0.6; yes','0.625; 0.65; yes','5/8; 0.625; no','5/0; 0.625; yes','0.625; 0.63; yes','0.625; 0.625; yes mm']],
 'ch-015':[['A','sample A'],['B','C','a']],
 'ch-016':[['0.875','7/8'],['0.125','0.8','0.88']],
 'ch-018':[['60','60 mm','6 cm'],['30','90','60 cm']],
 'ch-023':[['1.26; invalid','1.26, not valid','1.26; Invalid'],['1.26; valid','1.25; invalid','0.80; invalid','1.26']],
 'eq-001':[['H₂O','H2O'],['h2o','H2O2','HO']],
 'eq-002':[['6','6 atoms','six'],['3','5','12']],
 'eq-004':[['2; 4','O2=2; H2O=4','2,4'],['4; 2','2; 2','1; 2']],
 'eq-007':[['2','2 molecules'],['1','3','4']],
 'eq-009':[['O'],['o','H','C']]
};
let checks=0;
for(const q of r16){
 const c=cases[q.id.split('-r16-')[1]];assert.ok(c,q.id);
 for(const v of c[0]){assert.equal(B(q,v,'chemistry',{})?.ok,true,q.id+' should accept '+v);checks++;}
 for(const v of c[1]){assert.equal(B(q,v,'chemistry',{})?.ok,false,q.id+' should reject '+v);checks++;}
}
const diff=JSON.parse(read(dir+'marker-differential-20261206.json'));
assert.deepEqual(diff.keyFail,[]);
// Every app-only acceptance is a formatting variant of the correct answer, never a different value.
assert.ok(diff.lenient.every(l=>/(\.\"|MM\"|CM\"|Rf = |R=|\(l\))/.test(l)),'unexpected lenient marking');

// Daily V3: structure unchanged; c4 enters the Standard B rotation (after the
// never-used science topics released by PR #335, which sort first alphabetically).
const legacyFor=day=>[['french-vocab',30,8],['latin-vocab',30,8],['latin-standard',10,8],['y8-standard-a',10,8],['y8-standard-b',10,8],['y8-mastery-a',20,8],['y8-mastery-b',20,8],['weakness-review',10,8],['due-review',10,8],['year9-light',15,9]].map(([id,target,assignedYear])=>({id,target,assignedYear,progress:0,planDate:day}));
const prior={daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[]};
let c4Day=null,b=null;
for(let i=0;i<20&&!c4Day;i++){
 const day=new Date(Date.UTC(2026,11,7+i)).toISOString().slice(0,10);
 const plan=buildDailyV3({...prior,today:day},legacyFor(day));
 assert.equal(plan.length,11);assert.equal(V3_TASK_SPEC.length,11);
 assert.equal(plan.reduce((n,t)=>n+t.target,0),175);
 const t=plan.find(t=>t.id==='y8-standard-b');
 if(t.assignedTopic==='chem-y9-c4'){c4Day=day;b=t;}
 for(const id of t.approvedQuestionIds||[])prior.seenCorrect[id]=1;
 prior.dailyLog[day]={tasks:plan};
}
assert.ok(c4Day,'chem-y9-c4 must enter the Standard B rotation');
assert.equal(b.assignedSubject,'chemistry');
assert.equal(b.approvedQuestionIds.length,10);
assert.ok(b.approvedQuestionIds.every(id=>id.startsWith('chem-y9-c4-r16-')));
assert.equal(new Set(Object.values(b.approvedConceptByQuestion)).size,10);
console.log('chem-y9-repair16-daily: 17 included, 32 excluded, '+checks+' marking checks, Standard B = chem-y9-c4 on '+c4Day);
