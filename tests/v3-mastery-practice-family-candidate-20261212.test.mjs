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

import {heldLatinMasterySource,validateHeldLatinMasteryBank,LATIN_MASTERY_RESERVATION_ALIASES} from '../assets/v3-mastery-latin-source-candidate-20261212.js';
test('held source candidate pins only real reviewed items and excludes legacy variants across both noun topics',()=>{
 const topics=['la-y8-core-verbs','la-y8-nouns-and-dictionary-entries','la-y8-nouns-with-genitives'];
 for(const topic of topics){
  const bank=JSON.parse(fs.readFileSync('content/topics/'+topic+'.json','utf8'));
  assert.equal(validateHeldLatinMasteryBank(topic,bank.questions),true);
  const {entry}=heldLatinMasterySource(topic),id=entry.concepts[0].ids[0];
  assert.equal(validateHeldLatinMasteryBank(topic,bank.questions.map(q=>q.id===id?{...q,prompt:q.prompt+' changed'}:q)),false);
  assert.equal(validateHeldLatinMasteryBank(topic,bank.questions.filter(q=>q.id!==id)),false);
  assert.equal(validateHeldLatinMasteryBank(topic,[...bank.questions,bank.questions.find(q=>q.id===id)]),false);
 }
 const input={state:{today:day},day,heldLatinPilot:true,reservations:{ready:true,ids:new Set(),concepts:new Set()},
  task:{id:taskId,dailyV3:true,planDate:day,assignedSubject:'latin',assignedYear:8,assignedTopic:topics[1],target:20,progress:0,done:false}};
 const a=prepareMasteryDailyPracticeCandidate(input);
 assert.equal(a.eligible,true,a.reason);assert.equal(a.assessmentAuthorized,true);
 assert.equal(new Set(a.slots.map(q=>q.family)).size,20);
 const bTask={...input.task,id:'y8-mastery-b',assignedTopic:topics[2]};
 const b=prepareMasteryDailyPracticeCandidate({...input,task:bTask,otherTasks:[a.task]});
 assert.equal(b.eligible,true,b.reason);assert.equal(b.assessmentAuthorized,false);
 assert.equal(b.practiceOnly,true);assert.equal(new Set(b.slots.map(q=>q.family)).size,15);
 assert.ok(b.slots.every(q=>!a.slots.some(x=>x.family===q.family)));
 const legacy=prepareMasteryDailyPracticeCandidate({...input,task:bTask,otherTasks:[input.task]});
 assert.equal(legacy.eligible,false);
 const alias=LATIN_MASTERY_RESERVATION_ALIASES.find(t=>t.topicId===topics[2]).concepts[0];
 const used=prepareMasteryDailyPracticeCandidate({...input,reservations:{ready:true,ids:new Set([alias.ids.at(-1)]),concepts:new Set()}});
 assert.equal(used.eligible,true);
 assert.ok(used.slots.every(q=>q.family!==alias.sessionFamily));
 const mark=(p,q)=>({at:day+'T12:00:00Z',day,dailyTaskId:p.task.id,mode:'mastery',attemptId:['v3-daily-slot',day,p.task.id,q.slotId].join(':'),questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,format:'typed_exact',assisted:false,hintUsed:false,scaffolded:false,correct:true});
 for(const p of [a,b]){
  const proof=evaluateMasteryPracticeCandidate({entry:p.entry,slots:p.slots,day,taskId:p.task.id,reviewedFamilies:p.reviewedFamilies,journal:[...a.slots.map(q=>mark(a,q)),...b.slots.map(q=>mark(b,q))]});
  assert.equal(proof.daily.completed,true);assert.equal(proof.assessment.passed,p===a);
 }
 const forged={...mark(a,a.slots[0]),dailyTaskId:'y8-mastery-b',attemptId:'foreign-variant',questionId:LATIN_MASTERY_RESERVATION_ALIASES.find(t=>t.topicId===topics[2]).concepts.find(g=>g.sessionFamily===a.slots[0].family).ids[0]};
 const proof=evaluateMasteryPracticeCandidate({entry:a.entry,slots:a.slots,day,taskId,reviewedFamilies:a.reviewedFamilies,journal:[...a.slots.map(q=>mark(a,q)),forged]});
 assert.equal(proof.assessment.passed,false);
});

import {ordinaryDailySlotRoute,resolveOrdinaryDailySlotTask,reconcileOrdinaryDailySlotState,ordinaryDailySlotSubmissionJournal,loadOrdinaryDailySlotBank} from '../assets/daily-approved-slot-route-20261206.js';
import {submitApprovedDailySlot} from '../assets/daily-approved-slot-evidence-20261206.js';
test('held Mastery route opens saved real Latin assignment, saves twenty, refuses changed receipt and never applies academic stage',async()=>{
 const topic='la-y8-core-verbs',bank=JSON.parse(fs.readFileSync('content/topics/'+topic+'.json','utf8')),questions=bank.questions;
 const candidate=prepareMasteryDailyPracticeCandidate({state:{today:day},day,heldLatinPilot:true,reservations:{ready:true,ids:new Set(),concepts:new Set()},
  task:{id:taskId,dailyV3:true,planDate:day,assignedSubject:'latin',assignedYear:8,assignedTopic:topic,target:20,progress:0,done:false}});
 assert.equal(candidate.eligible,true,candidate.reason);
 const t=candidate.task,other={id:'other',progress:3,target:10,done:false};
 const rewards={xp:123,mp:456,level:7,topicStats:{[topic]:{masteryV2:{stage:'learning'}}}};
 let state={...rewards,today:day,daily:[t,other],dailyLog:{[day]:{date:day,tasks:[structuredClone(t),other],total:2,done:0,complete:false}},formalAttemptLog:[]};
 const search='?'+t.href.split('?')[1];
 const p=resolveOrdinaryDailySlotTask(t,day,'latin');
 assert.ok(p);assert.equal(p.practiceOnly,false);
 const loaded=await loadOrdinaryDailySlotBank({task:t,day,subject:'latin',readTopic:async()=>bank,questionsForTopic:d=>d.questions});
 assert.equal(loaded.length,questions.length);
 const route=()=>ordinaryDailySlotRoute({state,day,subject:'latin',search,questions});
 assert.equal(route().eligible,true);
 assert.equal(ordinaryDailySlotRoute({state:{...state,dailyLog:{}},day,subject:'latin',search,questions}).eligible,false);
 assert.equal(ordinaryDailySlotRoute({state,day,subject:'latin',search:search.replace('mode=mastery','mode=standard'),questions}).eligible,false);
 const changed=questions.map(q=>q.id===p.slots[0].questionId?{...q,answer:{...q.answer,accepted:['wrong']}}:q);
 assert.equal(ordinaryDailySlotRoute({state,day,subject:'latin',search,questions:changed}).eligible,false);
 for(let i=0;i<20;i++){
  const session=route(),q=session.items[0];
  assert.ok(q,'missing slot '+i);
  const saved=await submitApprovedDailySlot({...session.resolved,questions,journal:ordinaryDailySlotSubmissionJournal(state,day,taskId),slotId:q.slotId,answer:q.answer.accepted[0],now:day+'T12:00:00Z',mode:'mastery',markQuestion:(item,answer)=>({ok:item.answer.accepted.includes(answer)}),saveFirstAnswer:async x=>x});
  assert.equal(saved.saved,true,saved.reason);
  state={...state,formalAttemptLog:saved.journal};
  const patch=reconcileOrdinaryDailySlotState(state,day,taskId);assert.ok(patch);
  state={...state,...patch};
  assert.equal(state.daily[0].progress,i+1);
  assert.deepEqual(state.daily[1],other);
  for(const [k,v] of Object.entries(rewards))assert.deepEqual(state[k],v);
 }
 assert.equal(state.daily[0].done,true);assert.equal(state.dailyLog[day].tasks[0].progress,20);
 assert.equal(route().score.completed,true);
 assert.equal(evaluateMasteryPracticeCandidate({...p,journal:state.formalAttemptLog}).assessment.passed,true);
 assert.equal(state.topicStats[topic].masteryV2.stage,'learning');
});

import {prepareV3PracticeRecovery,scoreV3PracticeRecovery,reconcileV3PracticeRecoveryHistory} from '../assets/daily-v3-practice-recovery-ledger-20261206.js';
import {pinnedV3RecoveryLinks,pinnedV3RecoverySession} from '../assets/daily-v3-pinned-recovery-route-20261206.js';
test('held Latin Mastery recovery restores 12 original + 8 missing, requires five extra, rejects changed bank and leaves academic stage alone',()=>{
 const topic='la-y8-core-verbs',bank=JSON.parse(fs.readFileSync('content/topics/'+topic+'.json','utf8'));
 const candidate=prepareMasteryDailyPracticeCandidate({state:{today:day},day,heldLatinPilot:true,reservations:{ready:true,ids:new Set(),concepts:new Set()},
  task:{id:taskId,dailyV3:true,planDate:day,assignedSubject:'latin',assignedYear:8,assignedTopic:topic,target:20,progress:0,done:false}});
 assert.equal(candidate.eligible,true);
 const task={...candidate.task,progress:12},today='2026-12-13',now=today+'T12:00:00Z';
 const todayTask={id:'maths-daily',target:10,progress:2,done:false,planDate:today};
 const journal=candidate.slots.slice(0,12).map(q=>({at:day+'T12:00:00Z',day,dailyTaskId:taskId,mode:'mastery',attemptId:['v3-daily-slot',day,taskId,q.slotId].join(':'),questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,format:'typed_exact',assisted:false,hintUsed:false,scaffolded:false,correct:true}));
 const rewards={xp:123,mp:456,level:7,topicStats:{[topic]:{masteryV2:{stage:'learning'}}}};
 let state={...rewards,today,daily:[todayTask],dailyLog:{[day]:{date:day,tasks:[task],total:1,done:0,complete:false}},formalAttemptLog:journal};
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 const input={state,date:day,today,taskId,storage,now};
 const prepared=prepareV3PracticeRecovery(input);
 assert.equal(prepared.eligible,true,prepared.reason);
 const p=prepared.record.allocation;
 assert.equal(p.originalCorrect,12);assert.equal(p.remainingCredit,8);assert.equal(p.items.length,13);
 const links=pinnedV3RecoveryLinks(input);assert.equal(links.eligible,true,links.reason);
 const search='?'+links.sections[0].href.split('?')[1];
 assert.equal(pinnedV3RecoverySession({...input,search,subject:'latin',questions:bank.questions}).eligible,true);
 assert.equal(pinnedV3RecoverySession({...input,search,subject:'latin',questions:bank.questions.map(q=>q.id===candidate.slots[0].questionId?{...q,prompt:q.prompt+' changed'}:q)}).eligible,false);
 const mark=(q,extra={})=>({at:today+'T12:01:00Z',day:today,dailyTaskId:taskId,recoveryFor:day,mode:'mastery',attemptId:['v3-pinned-recovery',day,taskId,q.slotId].join(':'),questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,format:'typed_exact',assisted:false,hintUsed:false,scaffolded:false,correct:true,...extra});
 const first=p.items[0];
 for(const extra of [{assisted:true},{hintUsed:undefined},{slotId:'wrong'},{mode:'standard'}]){
  const score=scoreV3PracticeRecovery({...input,state:{...state,formalAttemptLog:[...journal,mark(first,extra)]}});
  assert.equal(score.recoveryCorrect,0);
 }
 state={...state,formalAttemptLog:[...journal,...p.items.slice(0,8).map(q=>mark(q))]};
 const incomplete=scoreV3PracticeRecovery({...input,state});
 assert.equal(incomplete.progress,20);assert.equal(incomplete.complete,false);
 state={...state,formalAttemptLog:[...journal,...p.items.map(q=>mark(q))]};
 const score=scoreV3PracticeRecovery({...input,state});
 assert.equal(score.eligible,true,score.reason);assert.equal(score.complete,true);assert.equal(score.masteryAwarded,false);assert.equal(score.extraSubmitted,5);
 const history=reconcileV3PracticeRecoveryHistory({state,today,storage});
 assert.equal(history[day].tasks[0].progress,20);assert.equal(history[day].tasks[0].v3RecoveryOriginalCorrect,12);
 assert.equal(history[day].tasks[0].v3RecoveryCorrect,8);
 assert.deepEqual(state.daily,[todayTask]);
 for(const [k,v] of Object.entries(rewards))assert.deepEqual(state[k],v);
 assert.equal(scoreV3PracticeRecovery({...input,state,today:'2026-12-15'}).eligible,false);
});

import {buildDailyV3,V3_APPROVED} from '../assets/daily-tasks-v3-20261122.js';
import {reservePendingMasteryRecovery} from '../assets/v3-mastery-practice-family-candidate-20261212.js';
test('fresh Mastery planner opt-in retains quotas, legacy default, issued receipts and pending recovery families',()=>{
 const make=(id,topic)=>({id,title:id,detail:'fixture',xp:20,assignedSubject:'latin',assignedYear:8,assignedTopic:topic,target:20,progress:0,done:false,planDate:day,href:'/study/latin/practise?daily=1&locked=1&year=8&mode=mastery&task='+id+'&topic='+topic});
 const legacy=[make('y8-mastery-a','la-y8-core-verbs'),make('y8-mastery-b','la-y8-nouns-and-dictionary-entries')];
 const state={today:day,daily:[],dailyLog:{},formalAttemptLog:[]};
 const reservations={ready:true,ids:new Set(),concepts:new Set()};
 const base=buildDailyV3(state,legacy,V3_APPROVED,{recoveryReservations:reservations});
 const plan=buildDailyV3(state,legacy,V3_APPROVED,{recoveryReservations:reservations,masterySlotPilot:true});
 assert.equal(base.length,plan.length);assert.equal(plan.reduce((s,t)=>s+t.target,0),175);
 const selected=plan.filter(t=>legacy.some(l=>l.id===t.id));
 assert.ok(selected.every(t=>t.approvedMasteryPracticeVersion===1));
 assert.ok(base.filter(t=>legacy.some(l=>l.id===t.id)).every(t=>t.approvedMasteryPracticeVersion===undefined));
 assert.ok(selected.every(t=>t.approvedSlots.length===20&&t.progress===0&&t.masteryPracticeOnly===false));
 const dated={...state,daily:plan,dailyLog:{[day]:{date:day,tasks:structuredClone(plan)}}};
 const same=buildDailyV3(dated,legacy,V3_APPROVED,{recoveryReservations:reservations,masterySlotPilot:true});
 assert.deepEqual(same.filter(t=>legacy.some(l=>l.id===t.id)).map(t=>t.approvedSlots),selected.map(t=>t.approvedSlots));
 const next='2026-12-13',held=reservePendingMasteryRecovery({...dated,today:next},next,reservations);
 assert.ok(selected.every(t=>t.approvedSlots.every(q=>held.ids.has(q.questionId)&&held.concepts.has(q.conceptId))));
 assert.equal(reservations.ids.size,0);assert.equal(reservations.concepts.size,0);
 const nextTask={...selected[0],id:'y8-mastery-a',planDate:next,approvedMasteryPracticeVersion:undefined,progress:0};
 const blocked=prepareMasteryDailyPracticeCandidate({state:{today:next},task:nextTask,day:next,heldLatinPilot:true,reservations:held});
 assert.equal(blocked.eligible,false);
});

import {masteryPracticeAcademicPatch} from '../assets/v3-mastery-practice-family-candidate-20261212.js';
test('only an original verified 17/20 independent first assessment starts Day 2; no recovery or practice-only pass',()=>{
 const topic='la-y8-core-verbs',questions=JSON.parse(fs.readFileSync('content/topics/'+topic+'.json','utf8')).questions;
 const candidate=prepareMasteryDailyPracticeCandidate({state:{today:day},day,heldLatinPilot:true,reservations:{ready:true,ids:new Set(),concepts:new Set()},
  task:{id:taskId,dailyV3:true,planDate:day,assignedSubject:'latin',assignedYear:8,assignedTopic:topic,target:20,progress:0,done:false}});
 assert.equal(candidate.eligible,true);
 const task={...candidate.task,progress:17},prior={state:'practising',attempted:23,correct:15,masteryV2:{stage:'learning',attempts:[]}};
 const journal=candidate.slots.map((q,i)=>({at:day+'T12:00:00Z',day,dailyTaskId:taskId,mode:'mastery',attemptId:['v3-daily-slot',day,taskId,q.slotId].join(':'),questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,format:'typed_exact',assisted:false,hintUsed:false,scaffolded:false,correct:i<17}));
 const state={today:day,daily:[task],dailyLog:{[day]:{date:day,tasks:[structuredClone(task)]}},topicStats:{[topic]:prior,other:{state:'mastered'}},formalAttemptLog:journal,xp:100,mp:200};
 const patch=masteryPracticeAcademicPatch(state,day,taskId,questions);
 assert.ok(patch);assert.equal(patch.topicStats[topic].masteryV2.stage,'check2');
 assert.equal(patch.topicStats[topic].masteryV2.due,new Date(Date.parse(day+'T12:00:00Z')+172800000).toISOString().slice(0,10));
 assert.equal(patch.topicStats[topic].attempted,23);assert.deepEqual(patch.topicStats.other,state.topicStats.other);
 assert.deepEqual(Object.keys(patch),['topicStats']);
 assert.equal(masteryPracticeAcademicPatch({...state,...patch},day,taskId,questions),null);
 for(const bad of [
  {...state,formalAttemptLog:journal.slice(0,19)},
  {...state,formalAttemptLog:journal.map((e,i)=>i===0?{...e,correct:false}:e)},
  {...state,formalAttemptLog:journal.map((e,i)=>i===0?{...e,assisted:true}:e)},
  {...state,formalAttemptLog:journal.map((e,i)=>i===0?{...e,recoveryFor:day}:e)},
  {...state,today:'2026-12-13'},
  {...state,topicStats:{[topic]:{...prior,masteryV2:{stage:'learning',attempts:[{id:'legacy'}]}}}},
  {...state,topicStats:{[topic]:{...prior,masteryV2:{stage:'check7'}}}}
 ])assert.equal(masteryPracticeAcademicPatch(bad,day,taskId,questions),null);
 assert.equal(masteryPracticeAcademicPatch(state,day,taskId,questions.map(q=>q.id===candidate.slots[0].questionId?{...q,prompt:'changed'}:q)),null);
});

import {prepareReviewedRetentionCandidate,evaluateReviewedRetentionCandidate} from '../assets/v3-mastery-practice-family-candidate-20261212.js';
test('reviewed Day 2 and Day 7 require four of five original distinct recall families, never Daily retries',()=>{
 const topic='la-y8-core-verbs',questions=JSON.parse(fs.readFileSync('content/topics/'+topic+'.json','utf8')).questions;
 const run=(date,mastery,wrong=1)=>{
  const state={today:date,daily:[],dailyLog:{},formalAttemptLog:[],xp:100,mp:200,topicStats:{[topic]:{state:'practising',attempted:23,masteryV2:mastery}}};
  const task={id:'due-review',dailyV3:true,planDate:date,assignedSubject:'latin',assignedYear:8,assignedTopic:topic,target:10,progress:0,done:false,masteryCheck:true};
  const reservations={ready:true,ids:new Set(),concepts:new Set()};
  const p=prepareReviewedRetentionCandidate({state,day:date,task,reservations});
  assert.equal(p.eligible,true,p.reason);
  assert.equal(p.task.approvedSlots.length,10);
  assert.equal(new Set(p.task.approvedSlots.slice(0,5).map(q=>q.family)).size,5);
  const saved={...state,daily:[p.task],dailyLog:{[date]:{date,tasks:[structuredClone(p.task)]}}};
  assert.equal(prepareReviewedRetentionCandidate({state:saved,day:date,task,reservations}).eligible,false);
  const mark=(q,i)=>({at:date+'T12:00:00Z',day:date,dailyTaskId:'due-review',mode:'due',attemptId:['v3-daily-slot',date,'due-review',q.slotId].join(':'),questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,format:'typed_exact',assisted:false,hintUsed:false,scaffolded:false,correct:i>=wrong});
  const marks=p.task.approvedSlots.map(mark);
  const evaluate=(log,extra={})=>evaluateReviewedRetentionCandidate({state:{...saved,formalAttemptLog:log,...extra},task:p.task,day:date,questions});
  assert.equal(evaluate(marks.slice(0,4)).academicPatch,undefined);
  assert.equal(evaluate(marks.map((e,i)=>i===0?{...e,assisted:true}:e)).academicPatch,undefined);
  assert.equal(evaluate(marks.map((e,i)=>i===0?{...e,recoveryFor:date}:e)).academicPatch,undefined);
  assert.equal(evaluate([...marks,marks[0]]).academicPatch,undefined);
  const retry={...marks[0],slotId:marks[0].slotId+'#2',attemptId:marks[0].attemptId+'#2',correct:true};
  const result=evaluate([...marks,retry]);
  assert.equal(result.attempted,5);assert.equal(result.correct,5-wrong);assert.equal(result.passed,wrong<=1);
  assert.deepEqual(Object.keys(result.academicPatch),['topicStats']);
  assert.equal(result.academicPatch.topicStats[topic].attempted,23);
  assert.equal(evaluate(marks,result.academicPatch).eligible,false);
  return result.academicPatch.topicStats[topic].masteryV2;
 };
 const initial={stage:'check2',sourceFamilyVersion:1,passedMasteryAt:'2026-12-12',passedMasteryTarget:20,due:'2026-12-14',checks:[]};
 const day2=run('2026-12-14',initial);assert.equal(day2.stage,'check7');assert.equal(day2.due,'2026-12-19');
 const day7=run('2026-12-19',day2);assert.equal(day7.stage,'mastered');assert.equal(day7.masteredAt,'2026-12-19');
 assert.equal(run('2026-12-14',initial,2).stage,'needs-reinforcement');
 assert.equal(run('2026-12-19',day2,2).stage,'needs-reinforcement');
});

import {reviewedRetentionAcademicPatch} from '../assets/v3-reviewed-retention-slot-candidate-20261213.js';
test('reviewed retention real fixed route survives stage change and ten-credit completion without rewriting first five marks',async()=>{
 const topic='la-y8-core-verbs',bank=JSON.parse(fs.readFileSync('content/topics/'+topic+'.json','utf8')),questions=bank.questions,id='due-review';
 for(const stage of ['check2','check7'])for(const wrong of [1,2]){
  const original={stage,sourceFamilyVersion:1,due:day,passedMasteryAt:'2026-12-06',checks:[]};
  let state={today:day,daily:[],dailyLog:{},formalAttemptLog:[],topicStats:{[topic]:{state:'practising',masteryV2:original}},xp:123,mp:456};
  const p=prepareReviewedRetentionCandidate({state,day,task:{id,dailyV3:true,planDate:day,assignedSubject:'latin',assignedYear:8,assignedTopic:topic,target:10,progress:0,done:false,masteryCheck:true},reservations:{ready:true,ids:new Set(),concepts:new Set()}});
  assert.equal(p.eligible,true,p.reason);
  const t=p.task;state={...state,daily:[t],dailyLog:{[day]:{date:day,tasks:[structuredClone(t)],total:1,done:0,complete:false}}};
  const search='?'+t.href.split('?')[1];
  assert.equal((await loadOrdinaryDailySlotBank({task:t,day,subject:'latin',readTopic:async()=>bank,questionsForTopic:d=>d.questions})).length,questions.length);
  const route=()=>ordinaryDailySlotRoute({state,day,subject:'latin',search,questions});
  assert.equal(route().eligible,true);
  assert.equal(ordinaryDailySlotRoute({state:{...state,dailyLog:{}},day,subject:'latin',search,questions}).eligible,false);
  assert.equal(ordinaryDailySlotRoute({state,day,subject:'latin',search,questions:questions.filter(q=>q.id!==t.approvedSlots[0].questionId)}).eligible,false);
  const expected=wrong===2?'needs-reinforcement':stage==='check2'?'check7':'mastered';
  for(let i=0;i<10+wrong;i++){
   const session=route(),q=session.items[0];assert.ok(q,'missing '+i);
   const result=await submitApprovedDailySlot({...session.resolved,questions,journal:ordinaryDailySlotSubmissionJournal(state,day,id),slotId:q.slotId,
    answer:i<wrong?'not a valid answer':q.answer.accepted[0],now:day+'T12:00:00Z',
    markQuestion:(item,answer)=>({ok:item.answer.accepted.includes(answer)}),saveFirstAnswer:async x=>x});
   assert.equal(result.saved,true,result.reason);
   state={...state,formalAttemptLog:result.journal};
   const patch=reconcileOrdinaryDailySlotState(state,day,id);assert.ok(patch);
   state={...state,...patch};
   const academic=reviewedRetentionAcademicPatch(state,day,questions);
   if(academic)state={...state,...academic};
   assert.equal(state.topicStats[topic].masteryV2.stage,i<4?stage:expected);
   assert.equal(state.daily[0].progress,Math.max(0,i+1-wrong));
   assert.equal(state.xp,123);assert.equal(state.mp,456);
  }
  assert.equal(route().score.completed,true);assert.equal(state.dailyLog[day].tasks[0].progress,10);
  assert.equal(reviewedRetentionAcademicPatch(state,day,questions),null);
 }
});

test('reviewed retention recovery restores three original plus seven missing and five extra but never passes Day 2',()=>{
 const topic='la-y8-core-verbs',questions=JSON.parse(fs.readFileSync('content/topics/'+topic+'.json','utf8')).questions,id='due-review',today='2026-12-13';
 const prior={state:'practising',masteryV2:{stage:'check2',sourceFamilyVersion:1,passedMasteryAt:'2026-12-10',due:day,checks:[]}};
 const original={today:day,daily:[],dailyLog:{},formalAttemptLog:[],topicStats:{[topic]:prior}};
 const p=prepareReviewedRetentionCandidate({state:original,day,task:{id,dailyV3:true,planDate:day,assignedSubject:'latin',assignedYear:8,assignedTopic:topic,target:10,progress:0,done:false,masteryCheck:true},reservations:{ready:true,ids:new Set(),concepts:new Set()}});
 assert.equal(p.eligible,true,p.reason);
 const task={...p.task,progress:3},todayTask={id:'maths-daily',target:10,progress:2,done:false,planDate:today};
 const journal=task.approvedSlots.slice(0,3).map(q=>({at:day+'T12:00:00Z',day,dailyTaskId:id,mode:'due',attemptId:['v3-daily-slot',day,id,q.slotId].join(':'),questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,format:'typed_exact',assisted:false,hintUsed:false,scaffolded:false,correct:true}));
 const state={...original,today,daily:[todayTask],dailyLog:{[day]:{date:day,tasks:[task],total:1,done:0,complete:false}},formalAttemptLog:journal,xp:100,mp:200};
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 const input={state,date:day,today,taskId:id,storage,now:today+'T12:00:00Z'};
 const plan=prepareV3PracticeRecovery(input);assert.equal(plan.eligible,true,plan.reason);
 const allocation=plan.record.allocation;assert.equal(allocation.originalCorrect,3);assert.equal(allocation.remainingCredit,7);assert.equal(allocation.items.length,12);
 const links=pinnedV3RecoveryLinks(input);assert.equal(links.eligible,true,links.reason);
 const search='?'+links.sections[0].href.split('?')[1];
 assert.equal(pinnedV3RecoverySession({...input,search,subject:'latin',questions}).eligible,true);
 assert.equal(pinnedV3RecoverySession({...input,search,subject:'latin',questions:questions.filter(q=>q.id!==task.approvedSlots[0].questionId)}).eligible,false);
 const mark=q=>({at:today+'T12:01:00Z',day:today,dailyTaskId:id,recoveryFor:day,mode:'due',attemptId:['v3-pinned-recovery',day,id,q.slotId].join(':'),questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,format:'typed_exact',assisted:false,hintUsed:false,scaffolded:false,correct:true});
 const partial=scoreV3PracticeRecovery({...input,state:{...state,formalAttemptLog:[...journal,...allocation.items.slice(0,7).map(mark)]}});
 assert.equal(partial.progress,10);assert.equal(partial.complete,false);
 const recovered={...state,formalAttemptLog:[...journal,...allocation.items.map(mark)]};
 const score=scoreV3PracticeRecovery({...input,state:recovered});
 assert.equal(score.eligible,true,score.reason);assert.equal(score.complete,true);assert.equal(score.masteryAwarded,false);assert.equal(score.extraSubmitted,5);
 const history=reconcileV3PracticeRecoveryHistory({state:recovered,today,storage});
 assert.equal(history[day].tasks[0].progress,10);assert.equal(history[day].tasks[0].v3RecoveryOriginalCorrect,3);
 assert.equal(history[day].tasks[0].v3RecoveryCorrect,7);
 assert.deepEqual(recovered.topicStats[topic],prior);assert.deepEqual(recovered.daily,[todayTask]);
 assert.equal(reviewedRetentionAcademicPatch({...recovered,dailyLog:history},today,questions),null);
});

import {reservePendingReviewedRetention} from '../assets/v3-reviewed-retention-slot-candidate-20261213.js';
test('held planner issues reviewed retention only on a fresh due date; historical unfinished practice protects its families',()=>{
 const topic='la-y8-core-verbs',id='due-review',date=day,next='2026-12-13';
 const current={stage:'check2',sourceFamilyVersion:1,due:date,passedMasteryAt:'2026-12-10',checks:[]};
 const state={today:date,daily:[],dailyLog:{},formalAttemptLog:[],topicStats:{[topic]:{masteryV2:current}}};
 const legacy=[{id,title:'Due Review',assignedSubject:'latin',assignedYear:8,assignedTopic:topic,masteryCheck:true,planDate:date,target:5,progress:0,done:false,href:'/study/latin/practise?daily=1&locked=1&year=8&mode=due&task=due-review&topic='+topic}];
 const reservations={ready:true,ids:new Set(),concepts:new Set()};
 const plan=buildDailyV3(state,legacy,V3_APPROVED,{masterySlotPilot:true,recoveryReservations:reservations});
 const t=plan.find(t=>t.id===id);
 assert.equal(t.approvedRetentionSlotVersion,1,t.detail);assert.equal(t.target,10);
 assert.equal(plan.reduce((n,t)=>n+t.target,0),175);
 const journal=t.approvedSlots.slice(0,3).map(q=>({at:date+'T12:00:00Z',day:date,dailyTaskId:id,mode:'due',attemptId:['v3-daily-slot',date,id,q.slotId].join(':'),questionId:q.questionId,slotId:q.slotId,subject:q.subject,year:q.year,topicId:q.topicId,formal:true,repair:false,format:'typed_exact',assisted:false,hintUsed:false,scaffolded:false,correct:true}));
 const historical={...t,progress:3};
 const later={...state,today:next,daily:[],formalAttemptLog:journal,dailyLog:{[date]:{date,tasks:[historical]}}};
 const held=reservePendingReviewedRetention(later,next,reservations);
 assert.ok(t.approvedSlots.every(q=>held.ids.has(q.questionId)&&held.concepts.has(q.conceptId)));
 assert.equal(reservations.ids.size,0);
 const newPlan=buildDailyV3(later,legacy.map(t=>({...t,planDate:next})),V3_APPROVED,{masterySlotPilot:true,recoveryReservations:reservations});
 const deferred=newPlan.find(t=>t.id===id);
 assert.equal(deferred.supplyBlocked,true);assert.equal(deferred.approvedRetentionSlotVersion,undefined);
 assert.equal(later.topicStats[topic].masteryV2.due,date);
 assert.equal(newPlan.reduce((n,t)=>n+t.target,0),175);
 assert.equal(reservePendingReviewedRetention({...later,today:'2026-12-15'},'2026-12-15',reservations).ids.size,0);
});

import {addMasteryEvidence as legacyMasteryEvidence} from '../assets/mastery-v2-20261018.js';
test('legacy adaptive attempts cannot bypass a reviewed-family assessment or retention receipt',()=>{
 for(const stage of ['learning','needs-reinforcement','check2','check7','mastered']){
  const current={stage,sourceFamilyVersion:1,due:day,checks:[],attempts:[]};
  let stat={masteryV2:current};
  for(let i=0;i<25;i++){
   const entry={day,at:day+'T12:00:00Z',questionId:'legacy-'+i,attemptId:'legacy-'+i,year:8,mode:i<20?'mastery':'due',format:'typed_exact',correct:true,formal:true,assisted:false,hintUsed:false,scaffolded:false};
   stat={...stat,masteryV2:legacyMasteryEvidence(stat,entry)};
  }
  assert.deepEqual(stat.masteryV2,current);
 }
 const old={stage:'check2',due:day,checks:[]};
 let stat={masteryV2:old};
 for(let i=0;i<5;i++)stat={...stat,masteryV2:legacyMasteryEvidence(stat,{day,questionId:'old-'+i,year:8,mode:'due',correct:true,formal:true})};
 assert.equal(stat.masteryV2.stage,'check7');
});
