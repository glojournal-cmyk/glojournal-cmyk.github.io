import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildApprovedDailySlots} from '../assets/daily-approved-slot-evidence-20261206.js';
import {evaluateMasteryPracticeCandidate} from '../assets/v3-mastery-practice-family-candidate-20261212.js';
const day='2026-12-12',taskId='y8-mastery-a';
function fixture(n=20,{typed=3,alias=false}={}){
 const entry={subject:'french',year:8,topicId:'fixture-only',academicQA:'approved',taughtVerified:true,
   concepts:Array.from({length:n},(_,i)=>({conceptId:'c'+i,sessionFamily:alias&&i===1?'f0':'f'+i,format:i<typed?'typed_exact':'mc_single',ids:['q'+i]}))};
 const slots=buildApprovedDailySlots({entry,target:20});
 const reviewedFamilies={academicQA:'approved',subject:entry.subject,year:8,topicId:entry.topicId,
   byQuestion:Object.fromEntries(entry.concepts.map(g=>[g.ids[0],{family:g.sessionFamily,format:g.format}]))};
 const mark=(q,extra={})=>({at:day+'T12:00:00Z',day,dailyTaskId:taskId,mode:'mastery',attemptId:['v3-daily-slot',day,taskId,q.slotId].join(':'),
   questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,
   format:reviewedFamilies.byQuestion[q.questionId].format,assisted:false,hintUsed:false,scaffolded:false,correct:true,...extra});
 const run=(journal,extra={})=>evaluateMasteryPracticeCandidate({entry,slots,day,taskId,reviewedFamilies,journal,...extra});
 return {entry,slots,reviewedFamilies,mark,run};
}
test('short approved pool completes twenty Daily credits without a Mastery pass',()=>{
 const {slots,mark,run}=fixture(4);
 const r=run(slots.map(q=>mark(q)));
 assert.equal(r.daily.correct,20);assert.equal(r.daily.completed,true);
 assert.equal(r.assessment.eligible,false);assert.equal(r.assessment.passed,false);
 assert.equal(r.assessment.reason,'insufficient-distinct-families');
});
test('different question IDs in same reviewed family cannot establish twenty independent families',()=>{
 const {slots,mark,run}=fixture(20,{alias:true});
 const r=run(slots.map(q=>mark(q)));
 assert.equal(r.daily.completed,true);assert.equal(r.assessment.passed,false);
 assert.equal(r.assessment.reason,'insufficient-distinct-families');
});
test('twenty distinct families with 17 first correct and three independent correct passes before Daily quota',()=>{
 const {slots,mark,run}=fixture();
 const journal=slots.map(q=>mark(q,{correct:!['q17','q18','q19'].includes(q.questionId)}));
 const before=run(journal);
 assert.equal(before.daily.correct,17);assert.equal(before.daily.completed,false);
 assert.equal(before.assessment.passed,true);assert.equal(before.assessment.independentCorrect,3);
 const retry=slots.filter(q=>['q17','q18','q19'].includes(q.questionId)).map(q=>mark({...q,slotId:q.questionId+'#2'}));
 const after=run([...journal,...retry]);
 assert.equal(after.daily.completed,true);assert.deepEqual(after.assessment,before.assessment);
});
test('sixteen correct on first assessment cannot become a pass by repeating four mistakes',()=>{
 const {slots,mark,run}=fixture();
 const wrong=['q16','q17','q18','q19'];
 const initial=slots.map(q=>mark(q,{correct:!wrong.includes(q.questionId)}));
 const retries=slots.filter(q=>wrong.includes(q.questionId)).map(q=>mark({...q,slotId:q.questionId+'#2'}));
 const r=run([...initial,...retries]);
 assert.equal(r.daily.completed,true);assert.equal(r.assessment.correct,16);assert.equal(r.assessment.passed,false);
});
test('twenty correct but only two independent recalls does not pass',()=>{
 const {slots,mark,run}=fixture(20,{typed:2});
 const r=run(slots.map(q=>mark(q)));
 assert.equal(r.daily.completed,true);assert.equal(r.assessment.independentCorrect,2);assert.equal(r.assessment.passed,false);
});
test('missing or mismatched question-level academic mapping never certifies Mastery',()=>{
 const {slots,mark,run,reviewedFamilies}=fixture();
 const journal=slots.map(q=>mark(q));
 for(const mapping of [undefined,{...reviewedFamilies,byQuestion:{}},{...reviewedFamilies,academicQA:'pending'}]){
  const r=run(journal,{reviewedFamilies:mapping});
  assert.equal(r.daily.completed,true);assert.equal(r.assessment.passed,false);
 }
 const mismatch={...reviewedFamilies,byQuestion:{...reviewedFamilies.byQuestion,q0:{family:'wrong',format:'typed_exact'}}};
 assert.equal(run(journal,{reviewedFamilies:mismatch}).assessment.reason,'family-map-mismatch');
});
test('assisted, unverified metadata, late, wrong-mode and wrong-format marks cannot prove an independent assessment',()=>{
 const {slots,mark,run}=fixture();
 for(const extra of [{assisted:true},{hintUsed:true},{scaffolded:true},{assisted:undefined},{at:'2026-12-13T00:00:00Z'},{mode:'standard'},{format:'mc_single'}]){
  const r=run(slots.map(q=>mark(q,q.questionId==='q0'?extra:{})));
  assert.equal(r.assessment.attempted,19);assert.equal(r.assessment.passed,false);
 }
});
test('wrong task, cross-task duplicate, and fabricated late retry cannot fill academic evidence',()=>{
 const {slots,mark,run}=fixture();
 const q=slots.find(q=>q.questionId==='q0');
 const initial=slots.filter(x=>x!==q).map(x=>mark(x));
 const other=mark(q,{dailyTaskId:'y8-mastery-b',attemptId:'other'});
 const retry=mark({...q,slotId:q.questionId+'#2'});
 assert.equal(run([...initial,other,retry]).assessment.passed,false);
 assert.equal(run([...initial,other,mark(q)]).assessment.passed,false);
 assert.equal(run(initial,{taskId:'due-review'}).daily.valid,false);
});

import {prepareMasteryDailyPracticeCandidate} from '../assets/v3-mastery-practice-family-candidate-20261212.js';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
import {verifiedYear8MasteryConcepts} from '../assets/year8-mastery-source-capacity-20261103.js';
import fs from 'node:fs';
test('actual approved 15-item passé composé subset supports practice, never certifies mastery',()=>{
 const task={id:taskId,dailyV3:true,planDate:day,assignedSubject:'french',assignedYear:8,assignedTopic:'fr-y8-s07-passe-compose',target:20,progress:0,done:false};
 const input={state:{today:day},task,day,reservations:{ready:true,ids:new Set(),concepts:new Set()}};
 const p=prepareMasteryDailyPracticeCandidate(input);
 assert.equal(p.eligible,true,p.reason);assert.equal(p.assessmentAuthorized,false);
 const journal=p.slots.map(q=>({at:day+'T12:00:00Z',day,dailyTaskId:taskId,mode:'mastery',attemptId:['v3-daily-slot',day,taskId,q.slotId].join(':'),questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,format:'typed_equivalent',assisted:false,hintUsed:false,scaffolded:false,correct:true}));
 const result=evaluateMasteryPracticeCandidate({entry:p.entry,slots:p.slots,day,taskId,journal});
 assert.equal(result.daily.correct,20);assert.equal(result.assessment.passed,false);
 assert.equal(prepareMasteryDailyPracticeCandidate({...input,task:{...task,assignedSubject:'latin',assignedTopic:'la-y8-core-verbs'}}).reason,'question-level-approval-unavailable');
 assert.equal(prepareMasteryDailyPracticeCandidate({...input,otherTasks:[{id:'languages-standard',languageSplit:{french:{topicId:task.assignedTopic}}}]}).eligible,false);
 assert.equal(prepareMasteryDailyPracticeCandidate({...input,state:{today:day,daily:[task]}}).eligible,false);
});
test('conflicting duplicate of the immutable first assessment cannot turn assisted work into mastery',()=>{
 const {slots,mark,run}=fixture(),q=slots[0];
 const marks=slots.map(x=>mark(x));
 const result=run([mark(q,{assisted:true}),...marks]);
 assert.equal(result.assessment.passed,false);
 assert.equal(result.assessment.attempted,19);
});
test('inventory all registered mastery topics: aggregate counts are not item-level releases',()=>{
 const rows=[];
 for(const [id,capacity] of Object.entries(verifiedYear8MasteryConcepts)){
  const bank=JSON.parse(fs.readFileSync('content/topics/'+id+'.json','utf8'));
  const enabled=bank.questions.filter(q=>q.status==='enabled'&&q.formal!==false&&!q.preview&&!q._repair&&q.answer&&!q.answer.reviewOnly&&!q.answer.practiceFeedbackOnly);
  const raw=new Set(enabled.map(q=>q.conceptId));
  const approved=[...V3_ACADEMIC_WHITELIST.latin,...V3_ACADEMIC_WHITELIST.french].find(e=>e.topicId===id);
  for(const group of approved?.concepts||[])for(const questionId of group.ids){
   const question=enabled.find(q=>q.id===questionId);
   assert.ok(question,id+' '+questionId);
   assert.equal(question.format,group.format);
   assert.equal(question.conceptId,group.conceptId);
  }
  rows.push({topic:id,registered:capacity.concepts,raw:raw.size,enabled:enabled.length,explicitDailyApproval:approved?.concepts.length||0});
 }
 assert.equal(rows.length,15);
 console.log('MASTERY_SOURCE_INVENTORY',JSON.stringify(rows));
});

test('December 7 provenance audit separates taught-outline candidates, GCSE-ahead and preview holds; never releases automatically',()=>{
 const provenance=JSON.parse(fs.readFileSync('qa-reports/y8-mastery-fill-20261207/new-item-provenance.json','utf8'));
 const fixture=JSON.parse(fs.readFileSync('tests/fixtures/y8-mastery-fill-cases-20261207.json','utf8'));
 const cases=new Map(fixture.cases.map(c=>[c.id,c])),ids=new Set(),counts={outlineCandidate:0,gcseAheadHold:0,previewHold:0},rows=[];
 for(const p of provenance){
  assert.ok(!ids.has(p.id),'duplicate provenance '+p.id);ids.add(p.id);
  const c=cases.get(p.id);assert.ok(c,'missing marker fixture '+p.id);
  const bank=JSON.parse(fs.readFileSync(c.bank,'utf8')),matches=bank.questions.filter(q=>q.id===p.id);
  assert.equal(matches.length,1,p.id);
  const q=matches[0];assert.equal(q.conceptId,p.conceptId,p.id);assert.equal(q.topicId,p.topicId,p.id);
  assert.ok(['TGS Y8 outline','TGS GCSE spec (ahead of Y8)'].includes(p.basis),p.id);
  // Preview takes priority. An outline is NOT proof of individual taught coverage.
  const bucket=bank.status==='preview'||q.status==='preview'?'previewHold':p.basis==='TGS GCSE spec (ahead of Y8)'?'gcseAheadHold':'outlineCandidate';
  counts[bucket]++;
  rows.push({id:p.id,topic:p.topicId,format:q.format,basis:p.basis,sourceRef:p.sourceRef,bucket,releaseAuthorized:false});
 }
 assert.equal(provenance.length,130);
 assert.deepEqual(counts,{outlineCandidate:16,gcseAheadHold:97,previewHold:17});
 assert.equal(rows.filter(r=>r.releaseAuthorized).length,0);
 console.log('MASTERY_PROVENANCE_SCOPE',JSON.stringify(counts));
});

test('all 33 booklet-verified Latin core verb questions match the exact bank and real markers',()=>{
 const reviewed=JSON.parse(fs.readFileSync('qa-reports/y8-mastery-crosscheck-20261212/latin-core-verbs-source-review.json','utf8'));
 const bank=JSON.parse(fs.readFileSync('content/topics/'+reviewed.topicId+'.json','utf8'));
 const core=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
 const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
 const markers=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'].map(p=>{const s=fs.readFileSync(p,'utf8');return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),t=>t.normalize('NFC').trim())});
 assert.equal(reviewed.rows.length,33);
 assert.equal(new Set(reviewed.rows.map(r=>r.family)).size,32);
 let probes=0;
 const full=(B,q,v)=>{const mark=B(q,v,'latin',{});return !!(mark.ok&&(mark.score||0)/(mark.total||1)>=.999)};
 for(const row of reviewed.rows){
  const q=bank.questions.find(q=>q.id===row.id);
  assert.ok(q,row.id);assert.equal(q.status,'enabled');assert.equal(q.format,row.format);
  assert.equal(q.conceptId,row.conceptId);assert.equal(q.prompt,row.prompt);
  assert.deepEqual(q.stimulus,row.stimulus);assert.deepEqual(q.answer,row.answer);
  assert.equal(row.releaseAuthorized,false);
  const other=reviewed.rows.filter(r=>r.family!==row.family&&r.stimulus.direction===row.stimulus.direction).map(r=>r.answer.accepted[0]).filter(v=>!q.answer.accepted.includes(v));
  const negatives=['','not a valid answer',...other];
  if(q.stimulus.direction==='English → Latin')negatives.push(row.latin.split(',')[0]);
  if(row.latin==='inquit')negatives.push('they say');
  if(row.latin==='inquiunt')negatives.push('he says','she says');
  for(const B of markers){
   for(const v of q.answer.accepted){probes++;assert.equal(full(B,q,v),true,row.id+' should accept '+v)}
   for(const v of negatives){probes++;assert.equal(full(B,q,v),false,row.id+' should reject '+v)}
  }
 }
 console.log('LATIN_CORE_VERB_SOURCE_MARKER_PROBES',JSON.stringify({items:33,families:32,probes}));
});

test('both directions of all 35 booklet noun entries retain one cross-topic lexical family and pass real scoring',()=>{
 const report=JSON.parse(fs.readFileSync('qa-reports/y8-mastery-crosscheck-20261212/latin-nouns-source-review.json','utf8'));
 const core=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
 const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
 const markers=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'].map(p=>{const s=fs.readFileSync(p,'utf8');return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),t=>t.normalize('NFC').trim())});
 assert.equal(report.topics.length,2);
 const [forward,reverse]=report.topics;
 assert.equal(forward.rows.length,35);assert.equal(reverse.rows.length,35);
 assert.equal(new Set(report.topics.flatMap(t=>t.rows.map(q=>q.family))).size,35);
 for(let i=0;i<35;i++){
  assert.equal(forward.rows[i].family,reverse.rows[i].family);
  assert.equal(forward.rows[i].conceptId,reverse.rows[i].conceptId);
 }
 let probes=0;
 const full=(B,q,v)=>{const m=B(q,v,'latin',{});return !!(m.ok&&(m.score||0)/(m.total||1)>=.999)};
 for(const topic of report.topics){
  const bank=JSON.parse(fs.readFileSync('content/topics/'+topic.topicId+'.json','utf8'));
  for(const row of topic.rows){
   const q=bank.questions.find(q=>q.id===row.id);
   assert.ok(q,row.id);assert.equal(q.status,'enabled');assert.equal(q.format,row.format);
   assert.equal(q.conceptId,row.conceptId);assert.equal(q.prompt,row.prompt);assert.deepEqual(q.stimulus,row.stimulus);assert.deepEqual(q.answer,row.answer);
   assert.equal(row.releaseAuthorized,false);
   const negatives=['','not a valid answer',...topic.rows.filter(x=>x.family!==row.family).map(x=>x.answer.accepted[0]).filter(v=>!q.answer.accepted.includes(v))];
   if(q.stimulus.direction==='English → Latin'){
    const [nom,gen]=row.latin.split(', ');
    negatives.push(nom,gen,nom+', '+nom);
    if(nom!==gen)negatives.push(gen+', '+nom);
   }
   for(const B of markers){
    for(const v of q.answer.accepted){probes++;assert.equal(full(B,q,v),true,row.id+' should accept '+v)}
    for(const v of negatives){probes++;assert.equal(full(B,q,v),false,row.id+' should reject '+v)}
   }
  }
 }
 console.log('LATIN_NOUN_SOURCE_MARKER_PROBES',JSON.stringify({items:70,families:35,probes}));
});
