import {pinnedCorrectionRound} from './daily-v3-pinned-practice-20261122.js?corrections=20261226b';
import * as recoveryClock from './recovery-policy.js';
import {year8SupplyGroups} from './year8-question-supply-manifest-20261111.js';
import {resolveLanguagesSlotTask} from './v3-languages-slot-candidate-20261212.js?runtime=a168202701010001';
import {resolveReviewSlotCandidate} from './v3-review-practice-slot-candidate-20261212.js?runtime=a168202701010001';
import {ordinaryPracticeCandidateRecoveryProof} from './daily-v3-ordinary-practice-slot-candidate-20261207.js?runtime=a168202701010001';
import {dailyVocabTotal,vocabularyEvidence} from './daily-vocab-total-20261020.js?v=20261023-final-credit1&runtime=a168202701010001';
import {usesLanguageVocabulary} from './daily-eligibility-20261230.js';
// Candidate V3 Recovery evidence evaluator. Read-only; NOT a scoring entrypoint.
// Pinned, vocabulary and approved practice evidence only; Maths, retention
// stage transitions and replacement plans need separate policies.
import {validateApprovedDailySlots,scoreApprovedDailySlots} from './daily-approved-slot-evidence-20261206.js?runtime=a168202701010001';
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&
 Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const age=(today,date)=>validDay(today)&&validDay(date)?
 (Date.parse(today+'T12:00:00Z')-Date.parse(date+'T12:00:00Z'))/86400000:NaN;
const baseId=id=>String(id||'').split('@')[0];
const independent=e=>e.correct===true&&e.assisted!==true&&e.hintUsed!==true&&e.scaffolded!==true;
const actualDay=stamp=>{
 if(typeof stamp!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(stamp))return null;
 const time=Date.parse(stamp);if(!Number.isFinite(time))return null;
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(time)).map(x=>[x.type,x.value]));
 return [parts.year,parts.month,parts.day].join('-');
};
// A versioned ordinary Daily assignment is credited by immutable presentation,
// not by distinct concepts. Legacy pin evidence retains its stricter rule.
export function originalOrdinarySlotProof({state,date,task,manifest}={}){
 if(task?.approvedSlotVersion!==1||task.id!=='y8-standard-b'||task.dailyV3!==true||
    task.planDate!==date||task.supplyBlocked===true||Number(task.assignedYear)!==9||Number(task.target)!==10)return null;
 const entry=manifest?.year9Standard?.find(e=>e.subject===task.assignedSubject&&Number(e.year)===9&&e.topicId===task.assignedTopic&&
   (task.scienceStandardB===true?!!task.scienceReleaseId&&e.releaseId===task.scienceReleaseId:!e.releaseId));
 if(!entry||!validateApprovedDailySlots({entry,slots:task.approvedSlots,target:10}))return null;
 const ids=[...new Set(task.approvedSlots.map(q=>q.questionId))],pins=task.approvedConceptByQuestion;
 if(JSON.stringify(ids)!==JSON.stringify(task.approvedQuestionIds)||!pins||Object.keys(pins).length!==ids.length||
    task.approvedSlots.some(q=>pins[q.questionId]!==q.conceptId))return null;
 const href='/study/'+entry.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+encodeURIComponent(entry.topicId)+'&v3slots=1';
 if(task.href!==href)return null;
 const journal=(state.formalAttemptLog||[]).filter(e=>e?.day===date&&!e.recoveryFor&&actualDay(e.at)===date);
 const proof=scoreApprovedDailySlots({entry,slots:task.approvedSlots,target:10,day:date,taskId:task.id,journal});
 if(!proof.valid||Number(task.progress)!==proof.correct)return null;
 return proof;
}
export function evaluateV3PinnedRecovery({state={},date,today,taskId,manifest}={}){
 const stop=reason=>({eligible:false,reason,originalCorrect:0,recoveryCorrect:0,complete:false});
 if(!recoveryClock.inWindow(today,date))return stop('outside-window');
 const row=state.dailyLog?.[date],tasks=row?.tasks;
 if(date<'2026-12-06'||row?.date!==date||!Array.isArray(tasks)||tasks.filter(t=>t.id===taskId).length!==1)return stop('missing-original-plan');
 const task=tasks.find(t=>t.id===taskId);
 if(task.dailyV3!==true||task.planDate!==date||task.supplyBlocked===true||task.done===true)return stop('unavailable-assignment');
 const language=taskId==='languages-standard';
 if(!language&&(!['y8-standard-b','due-review','weakness-review'].includes(taskId)||Number(task.assignedYear)!==9))return stop('unsupported-task');
 if(Number(task.target)!==10)return stop('invalid-target');
 if(language&&Number(task.progress)===0){
  const original=(state.formalAttemptLog||[]).filter(e=>e?.day===date&&e.dailyTaskId===taskId&&!e.recoveryFor&&e.formal===true&&!e.repair&&actualDay(e.at)===date);
  // A replaced split with no matching original marks must not earn credit
  // on a different topic. Its original receipts remain archived.
  if(original.length&&!original.some(e=>task.languageSplit?.[e.subject]?.topicId===e.topicId))return stop('historical-assignment-mismatch');
 }
 if(task.approvedLanguageSlotVersion!==undefined){
  const sections=resolveLanguagesSlotTask(task,date);
  if(!sections||!language)return stop('invalid-original-language-assignment');
  const journal=(state.formalAttemptLog||[]).filter(e=>e?.day===date&&!e.recoveryFor&&actualDay(e.at)===date&&
   (e.dailyTaskId!==taskId||(e.mode==='standard'&&typeof e.assisted==='boolean'&&typeof e.hintUsed==='boolean'&&typeof e.scaffolded==='boolean')));
  const proofs=Object.fromEntries(['latin','french'].map(s=>[s,scoreApprovedDailySlots({...sections[s],journal})]));
  const originalCorrect=proofs.latin.correct+proofs.french.correct;
  if(!proofs.latin.valid||!proofs.french.valid||Number(task.progress)!==originalCorrect)return stop('historical-language-evidence-mismatch');
  return {eligible:true,reason:'language-presentation-evidence-only',originalCorrect,originalBySubject:{latin:proofs.latin.correct,french:proofs.french.correct},recoveryCorrect:0,complete:originalCorrect===10,remaining:10-originalCorrect};
 }
 if(task.approvedReviewSlotVersion!==undefined){
  const p=resolveReviewSlotCandidate(task,date);
  if(!p)return stop('invalid-original-review-assignment');
  const journal=(state.formalAttemptLog||[]).filter(e=>e?.day===date&&!e.recoveryFor&&actualDay(e.at)===date&&
    (e.dailyTaskId!==taskId||(e.mode===p.mode&&typeof e.assisted==='boolean'&&typeof e.hintUsed==='boolean'&&typeof e.scaffolded==='boolean')));
  const proof=scoreApprovedDailySlots({...p,journal});
  if(!proof.valid||Number(task.progress)!==proof.correct||Boolean(task.done)!==proof.completed)return stop('historical-evidence-mismatch');
  return {eligible:true,reason:'review-presentation-evidence-only',originalCorrect:proof.correct,recoveryCorrect:0,complete:proof.completed,remaining:10-proof.correct};
 }
 if(task.approvedSlotVersion!==undefined){
  const slotProof=originalOrdinarySlotProof({state,date,task,manifest});
  if(!slotProof)return stop('invalid-original-slot-evidence');
  // Recovery credit is derived only from its separate persisted slot ledger.
  return {eligible:true,reason:'ordinary-slot-evidence-only',originalCorrect:slotProof.correct,recoveryCorrect:0,complete:slotProof.completed,remaining:10-slotProof.correct};
 }
 const parts=language?['latin','french'].map(s=>({part:task.languageSplit?.[s],subject:s,year:8,count:5,entries:manifest?.languageGrammar?.[s]})):
 [{part:{...task,topicId:task.assignedTopic},subject:task.assignedSubject,year:9,count:10,entries:taskId==='due-review'?manifest?.year9Due:manifest?.year9Standard}];
 const allowed=new Map(),concepts=new Set();
 for(const {part,subject,year,count,entries} of parts){
  const ids=part?.approvedQuestionIds,map=part?.approvedConceptByQuestion;
  const declaredSubject=language?part?.subject:part?.assignedSubject;
  const declaredYear=language?part?.year:part?.assignedYear;
  if(!subject||declaredSubject!==subject||Number(declaredYear)!==year||
     (language&&Number(part?.target)!==5)||!part?.topicId||
     !Array.isArray(ids)||ids.length!==count||new Set(ids).size!==count||
     !map||Object.keys(map).length!==count)return stop('invalid-pins');
  const entry=(entries||[]).find(e=>e?.academicQA==='approved'&&e.taughtVerified===true&&
   e.subject===subject&&Number(e.year)===year&&e.topicId===part.topicId&&
   (task.scienceStandardB===true?e.releaseId===task.scienceReleaseId:true));
  if(!entry||!Array.isArray(entry.concepts))return stop('unapproved-topic');
  for(const id of ids){
   const concept=map[id];
   if(typeof id!=='string'||!id||typeof concept!=='string'||!concept||
      allowed.has(id)||concepts.has(concept)||
      !entry.concepts.some(g=>g.conceptId===concept&&Array.isArray(g.ids)&&g.ids.includes(id)))return stop('unapproved-or-duplicate-pin');
   allowed.set(id,{subject,year,topicId:part.topicId,concept});concepts.add(concept);
  }
 }
 const journal=Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[];
 const relevant=e=>e?.formal===true&&e.repair!==true&&typeof e.correct==='boolean'&&e.questionId&&actualDay(e.at)===e.day;
 const original=new Map(),recovered=new Map();
 // Match the original day's Daily correction scoring, independently for each
 // language part, retaining all attempted concepts as reserved for Recovery.
 let originalCorrect=0;
 for(const subject of new Set([...allowed.values()].map(p=>p.subject))){
  const pins=Object.fromEntries([...allowed].filter(([,p])=>p.subject===subject).map(([id,p])=>[id,p.concept]));
  const rows=journal.filter(e=>{
   if(!relevant(e)||e.day!==date||e.recoveryFor||e.dailyTaskId!==taskId||e.subject!==subject)return false;
   const id=baseId(e.questionId),pin=allowed.get(id);
   return pin&&Number(e.year)===pin.year&&e.topicId===pin.topicId;
  });
  const proof=pinnedCorrectionRound(rows,pins,date,taskId);
  for(const [concept,ok] of proof.first)original.set(concept,ok);
  originalCorrect+=proof.credited.size;
 }
 if(!Number.isInteger(Number(task.progress))||Number(task.progress)!==originalCorrect)return stop('historical-evidence-mismatch');
 for(const e of journal){
  if(!relevant(e)||e.dailyTaskId!==taskId||e.recoveryFor!==date||
     !recoveryClock.inWindow(e.day,date,e.at)||e.day>today)continue;
  const id=baseId(e.questionId),pin=allowed.get(id);
  if(!pin||e.subject!==pin.subject||
     Number(e.year)!==pin.year||e.topicId!==pin.topicId||
     original.has(pin.concept)||recovered.has(pin.concept))continue;
  recovered.set(pin.concept,independent(e));
 }
 const recoveryCorrect=[...recovered.values()].filter(Boolean).length;
 return {eligible:true,reason:'pinned-evidence-only',originalCorrect,recoveryCorrect,
  complete:originalCorrect+recoveryCorrect===10,remaining:10-originalCorrect-recoveryCorrect};
}


// Vocabulary is dynamic rather than a signed set of 30 question IDs.
// The trusted caller must supply the complete evidencePoolOnly output from
// the existing Daily vocabulary selector using verified taught source banks.
// Never derive the pool from a student's answer log or a URL parameter.
export function evaluateV3VocabularyRecovery({state={},date,today,subject,pool}={},proofAt){
 const stop=reason=>({eligible:false,reason,complete:false});
 if(!['french','latin'].includes(subject)||!(proofAt===undefined?recoveryClock.inWindow(today,date):Number.isFinite(Date.parse(proofAt))&&recoveryClock.inWindow(recoveryClock.london(Date.parse(proofAt)),date,proofAt)))return stop('outside-window-or-subject');
 const taskId=subject+'-vocab',row=state.dailyLog?.[date],tasks=row?.tasks;
 if(date<'2026-12-06'||row?.date!==date||!Array.isArray(tasks)||tasks.filter(t=>t.id===taskId).length!==1)return stop('missing-original-plan');
 const task=tasks.find(t=>t.id===taskId);
 if(usesLanguageVocabulary(task)){
  if(task.dailyV3!==true||task.planDate!==date||task.supplyBlocked||task.done||task.target!==30)return stop('unavailable-assignment');
  const originalCorrect=dailyVocabTotal(state,subject,date).progress;
  const originalConcepts=new Set(task.vocabularyBaseline?.concepts||[]);
  for(const [concept,correct] of vocabularyEvidence(state,subject,date))if(correct)originalConcepts.add(concept);
  if(originalCorrect!==Number(task.progress)||originalConcepts.size<originalCorrect)return stop('historical-evidence-mismatch');
  return {eligible:true,languageOnly:true,originalCorrect,originalConcepts:[...originalConcepts].sort(),
   progress:originalCorrect,remaining:30-originalCorrect,complete:originalCorrect===30};
 }
 if(task.dailyV3!==true||task.planDate!==date||task.vocabSplit!==true||task.supplyBlocked===true||task.done===true||Number(task.target)!==30)return stop('unavailable-assignment');
 if(!Array.isArray(pool)||!pool.length)return stop('missing-verified-pool');
 const pins=new Map(),concepts=new Set(),olderTerms=new Set(),newerTerms=new Set();
 const prefix8=subject+'-y8-vocab-',prefix9=subject+'-y9-vocab-';
 for(const p of pool){
  const year=Number(p?.year),prefix=year===8?prefix8:year===9?prefix9:null;
  if(!prefix||typeof p?.concept!=='string'||!p.concept.startsWith(prefix)||p.concept.length<=prefix.length||
     typeof p.questionId!=='string'||!p.questionId||!p.topicId)return stop('invalid-pool');
  const prior=pins.get(p.questionId);
  if(prior&&(prior.concept!==p.concept||prior.topicId!==p.topicId||prior.year!==year))return stop('ambiguous-pool');
  pins.set(p.questionId,{...p,year});concepts.add(p.concept);
  (year===8?olderTerms:newerTerms).add(p.concept.slice(prefix.length));
 }
 if([...newerTerms].some(t=>olderTerms.has(t)))return stop('cross-year-duplicate');
 const journal=Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[];
 const original=new Set(),recovered=new Set();
 const qualifies=e=>{
  const pin=pins.get(baseId(e?.questionId));
  return pin&&e.subject===subject&&e.dailyTaskId===taskId&&e.vocabConcept===pin.concept&&
    e.topicId===pin.topicId&&e.formal===true&&e.repair!==true&&independent(e)&&
    actualDay(e.at)===e.day ? pin.concept:null;
 };
 for(const [concept,ok] of Object.entries(state.dailyVocabByDay?.[date]?.[subject]?.splitConcepts||{})){
  if(ok===true&&concepts.has(concept))original.add(concept);
 }
 for(const e of journal){
  const concept=qualifies(e);
  if(!concept)continue;
  if(e.day===date&&!e.recoveryFor&&e.dailyVocab===subject)original.add(concept);
 }
 const count=set=>({older:[...set].filter(c=>c.startsWith(prefix8)).length,
  newer:[...set].filter(c=>c.startsWith(prefix9)).length});
 const totals=set=>{const c=count(set);return Math.min(20,c.older)+Math.min(10,c.newer)};
 if(Number(task.progress)!==totals(original))return stop('historical-evidence-mismatch');
 for(const e of journal){
  const concept=qualifies(e);
  if(!concept||e.recoveryFor!==date||!recoveryClock.inWindow(e.day,date,e.at)||e.day>today||
    original.has(concept))continue;
  recovered.add(concept);
 }
 const combined=new Set([...original,...recovered]),c=count(combined);
 const older=Math.min(20,c.older),newer=Math.min(10,c.newer);
 const used=totals(original),progress=older+newer;
 return {eligible:true,reason:'split-vocab-evidence-only',originalCorrect:used,recoveryCorrect:progress-used,
  progress,older,newer,originalConcepts:[...original].sort(),recoveredConcepts:[...recovered].sort(),remainingOlder:20-older,remainingNewer:10-newer,complete:progress===30};
}


// Dynamic legacy-planner assignments within V3. Require a trusted per-item
// academic whitelist; a nominal topic capacity or an enabled bank is not proof.
// A Daily recovery completion is NOT a Mastery pass, recall stage or XP/MP award.
// Legacy Daily and Recovery use different approved supply lists.
// Verify the already-recorded original mark from the exact full Daily sitting,
// not from the narrower bank of questions permitted for NEW Recovery marks.
// This cannot authorise a new Recovery topic, question or credit.
function originalLegacyDailyCount(journal,task,date,mode){
 const spec={
  'y8-mastery-a':[20,'mastery'],'y8-mastery-b':[20,'mastery'],
  'weakness-review':[10,'weak'],'due-review':[10,'due'],'y8-standard-a':[10,'standard']
 }[task.id];
 if(!spec||Number(task.assignedYear)!==8||Number(task.target)!==spec[0]||mode!==spec[1]||
    task.approvedSlotVersion!==undefined||task.approvedReviewSlotVersion!==undefined)return null;
 const source=year8SupplyGroups[task.assignedTopic];
 if(source?.[0]!==task.assignedSubject||!Array.isArray(source[1]))return null;
 const allowed=new Map();
 for(const [i,group] of source[1].entries())for(const id of group){
   if(allowed.has(id)&&allowed.get(id)!==i)return null;
   allowed.set(id,i);
 }
 const rows=journal.filter(e=>e?.day===date&&e.dailyTaskId===task.id&&e.formal===true&&!e.repair&&!e.recoveryFor);
 if(rows.length!==spec[0])return null;
 const attempts=new Set(),families=new Set();
 for(const e of rows){
   const family=allowed.get(baseId(e.questionId));
   if(e.subject!==task.assignedSubject||e.topicId!==task.assignedTopic||Number(e.year)!==8||
      e.mode!==mode||actualDay(e.at)!==date||typeof e.correct!=='boolean'||!e.attemptId||
      family===undefined||families.has(family)||attempts.has(e.attemptId)||e.assisted||e.hintUsed||e.scaffolded)return null;
   families.add(family);attempts.add(e.attemptId);
 }
 const score=rows.filter(e=>e.correct===true).length;
 return Number(task.progress)===score?score:null;
}
export function evaluateV3PracticeRecovery({state={},date,today,taskId,approvedTopics}={}){
 const stop=reason=>({eligible:false,reason,complete:false});
 if(!recoveryClock.inWindow(today,date))return stop('outside-window');
 const row=state.dailyLog?.[date],tasks=row?.tasks;
 if(date<'2026-12-06'||row?.date!==date||!Array.isArray(tasks)||tasks.filter(t=>t.id===taskId).length!==1)return stop('missing-original-plan');
 const task=tasks.find(t=>t.id===taskId);
 if(task.dailyV3!==true||task.planDate!==date||task.supplyBlocked===true||task.done===true)return stop('unavailable-assignment');
 const spec={
  'y8-standard-a':{year:8,target:10,modes:['standard']},
  'y8-mastery-a':{year:8,target:20,modes:['mastery','year8long']},
  'y8-mastery-b':{year:8,target:20,modes:['mastery','year8long']},
  'year9-light':{year:9,target:15,modes:['standard']},
  'weakness-review':{year:8,target:10,modes:['weak']},
  'due-review':{year:8,target:10,modes:['due','weak']}
 }[taskId];
 if(!spec||Number(task.assignedYear)!==spec.year||Number(task.target)!==spec.target)return stop('unsupported-task-or-target');
 if(task.masteryCheck===true)return stop('retention-requires-separate-policy');
 const subject=task.assignedSubject,topicId=task.assignedTopic;
 if(!['latin','french','biology','chemistry','physics'].includes(subject)||!topicId)return stop('missing-assignment-scope');
 let url;try{url=new URL(task.href,'https://local.invalid')}catch{return stop('invalid-original-route')}
 const mode=url.searchParams.get('mode');
 if(url.origin!=='https://local.invalid'||url.pathname!=='/study/'+subject+'/practise'||
    url.searchParams.get('daily')!=='1'||url.searchParams.get('locked')!=='1'||
    url.searchParams.get('task')!==taskId||url.searchParams.get('topic')!==topicId||
    Number(url.searchParams.get('year'))!==spec.year||!spec.modes.includes(mode))return stop('invalid-original-route');
 const topic=(Array.isArray(approvedTopics)?approvedTopics:[]).find(t=>t?.academicQA==='approved'&&
    t.taughtVerified===true&&t.subject===subject&&Number(t.year)===spec.year&&t.topicId===topicId);
 if(!topic||!Array.isArray(topic.concepts))return stop('unapproved-topic');
 const allowed=new Map(),families=new Set();
 for(const group of topic.concepts){
  if(typeof group?.conceptId!=='string'||!group.conceptId||!Array.isArray(group.ids)||!group.ids.length)return stop('invalid-approved-concepts');
  if(families.has(group.conceptId))return stop('duplicate-approved-concept');
  families.add(group.conceptId);
  for(const id of group.ids){
   if(typeof id!=='string'||!id||allowed.has(id))return stop('ambiguous-approved-question');
   allowed.set(id,group.conceptId);
  }
 }
 if(families.size<1)return stop('insufficient-approved-concepts');
 const journal=Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[];
 const valid=e=>e?.formal===true&&e.repair!==true&&typeof e.correct==='boolean'&&
  e.subject===subject&&e.topicId===topicId&&Number(e.year)===spec.year&&actualDay(e.at)===e.day&&allowed.has(baseId(e.questionId));
 const family=e=>allowed.get(baseId(e.questionId));
 const orig=new Set(),recover=new Set();
 for(const e of journal){
  if(!valid(e))continue;
  const c=family(e);
  if(e.day===date&&!e.recoveryFor&&e.dailyTaskId===taskId&&spec.modes.includes(e.mode)&&independent(e))orig.add(c);

 }
 // For versioned practice, the immutable ordinary presentation journal
 // is authoritative; concept deduplication cannot recreate its score.
 if(task.approvedSlotVersion!==undefined){
  const proof=ordinaryPracticeCandidateRecoveryProof({state,date,today,taskId});
  if(!proof.eligible)return stop(proof.reason);
  return {...proof,reason:'approved-ordinary-presentation-evidence',progress:proof.originalCorrect,remaining:proof.remainingCredit,recoveryCorrect:0};
 }
 // Never infer missing historical IDs or reduce a previously saved score.
 const ordinaryScore=Math.min(spec.target,orig.size);
 const originalDailyEvidence=Number(task.progress)!==ordinaryScore
   ?originalLegacyDailyCount(journal,task,date,mode):null;
 if(Number(task.progress)!==ordinaryScore&&originalDailyEvidence===null)return stop('historical-evidence-mismatch');
 for(const e of journal){
  if(!valid(e)||e.dailyTaskId!==taskId||e.recoveryFor!==date||
     !recoveryClock.inWindow(e.day,date,e.at)||e.day>today||!spec.modes.includes(e.mode)||!independent(e))continue;
  const c=family(e);
  if(!orig.has(c))recover.add(c);
 }
 const originalCorrect=originalDailyEvidence??ordinaryScore,recoveryCorrect=Math.min(spec.target-originalCorrect,recover.size);
 const progress=originalCorrect+recoveryCorrect;
 return {eligible:true,reason:'approved-practice-evidence-only',...(originalDailyEvidence!==null?{originalDailyEvidence:true}:{}),originalCorrect,recoveryCorrect,progress,
   remaining:spec.target-progress,complete:progress===spec.target,masteryAwarded:false};
}


// Higher Maths uses its separately published immutable rotation, not the
// held V3.1 original-source bank. The trusted caller must supply the actual
// released assignment and release identity; never trust a saved A–F key alone.
// A Recovery candidate may finish the original FIRST-submission assessment
// only, not rewrite an already submitted wrong answer or award XP/MP.
export function evaluateV3MathsRecovery({state={},date,today,releasedAssignment,releaseId}={}){
 if(!recoveryClock.inWindow(today,date))return {eligible:false,reason:'outside-window',complete:false};
 const {firstChoices,...result}=verifiedMathsFirstAnswers({state,date,today,releasedAssignment,releaseId});
 return result;
}

// Review is read-only. A dated mistake is still available after the credit window closes.
export function incorrectMathsFirstAnswers({state={},date,today,releasedAssignment,releaseId}={}){
 if(!Number.isFinite(recoveryClock.opens(date))||!Number.isFinite(recoveryClock.opens(today))||date>=today)return null;
 const result=verifiedMathsFirstAnswers({state,date,today,releasedAssignment,releaseId});
 if(!result.eligible||result.submitted-result.correct<2)return null;
 const items=releasedAssignment.flatMap(([questionId,key])=>{
  const choice=result.firstChoices.get(questionId)?.choice;
  return choice&&choice!==key?[{questionId,key,choice}]:[];
 });
 return {submitted:result.submitted,correct:result.correct,items};
}

function verifiedMathsFirstAnswers({state,date,today,releasedAssignment,releaseId}){
 const stop=reason=>({eligible:false,reason,complete:false});
 const row=state.dailyLog?.[date],tasks=row?.tasks;
 if(date<'2026-12-06'||row?.date!==date||!Array.isArray(tasks)||tasks.filter(t=>t.id==='maths-daily').length!==1)return stop('missing-original-plan');
 const task=tasks.find(t=>t.id==='maths-daily');
 if(task.dailyV3!==true||task.planDate!==date||task.supplyBlocked===true||task.done===true||
    task.assignedSubject!=='maths'||Number(task.assignedYear)!==9||Number(task.target)!==10||
    task.href!=='/study/maths/higher-practice/?daily=1')return stop('unavailable-assignment');
 if(typeof releaseId!=='string'||!releaseId||!Array.isArray(releasedAssignment)||releasedAssignment.length!==10||
    releasedAssignment.some(p=>!Array.isArray(p)||p.length!==2||typeof p[0]!=='string'||!p[0]||!/^[A-F]$/.test(p[1])))return stop('missing-trusted-release');
 const keys=new Map(releasedAssignment),ids=task.approvedQuestionIds,answers=task.approvedCorrectOptionByQuestion;
 if(keys.size!==10||!Array.isArray(ids)||ids.length!==10||!answers||Object.keys(answers).length!==10||
    releasedAssignment.some(([id,key],i)=>ids[i]!==id||answers[id]!==key))return stop('release-assignment-mismatch');
 const journal=Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[];
 const original=new Map(),recovery=new Map();
 const stamp=e=>e.submittedAt||e.at;
 const wellFormed=e=>e.subject==='maths'&&e.year===9&&e.formal===true&&e.repair===false&&
  e.assisted===false&&e.hintUsed===false&&e.scaffolded===false&&e.bankVersion===releaseId&&
  /^[A-F]$/.test(e.selectedOptionId)&&e.correct===(e.selectedOptionId===keys.get(e.questionId))&&
  actualDay(stamp(e))===e.day;
 // Select chronological first submission; invalid or conflicting first
 // answers reserve the slot but cannot earn credit or be replaced.
 const remember=(map,e,valid)=>{
  const t=Date.parse(stamp(e)),order=Number.isFinite(t)?t:-Infinity;
  const old=map.get(e.questionId);
  if(!old||order<old.order)map.set(e.questionId,{order,choice:valid?e.selectedOptionId:null});
  else if(order===old.order&&(!valid||old.choice!==e.selectedOptionId))map.set(e.questionId,{order,choice:null});
 };
 for(const e of journal){
  if(e?.dailyTaskId!=='maths-daily'||e.formal!==true||!keys.has(e.questionId))continue;
  if(e.day===date&&!e.recoveryFor){
   remember(original,e,wellFormed(e)&&e.attemptId===['maths-daily',date,e.questionId].join(':'));
  }else if(e.recoveryFor===date&&recoveryClock.inWindow(e.day,date,e.at)&&e.day<=today){
   remember(recovery,e,wellFormed(e)&&e.attemptId===['maths-recovery',date,e.questionId].join(':'));
  }
 }
 if([...original.values()].some(a=>a.choice===null))return stop('ambiguous-original-first-submission');
 const originalCorrect=[...original].filter(([id,a])=>a.choice===keys.get(id)).length;
 // The separately released Higher Maths card displays correct answers
 // until it passes, at which point it displays ten completed.
 if(Number(task.progress)!==originalCorrect)return stop('historical-evidence-mismatch');
 // Only this assignment's dated first attempts above may consume its slots.
 // Do not reserve by question ID across dates or erase a previously verified mark.
 const combined=new Map(original);
 for(const [id,a] of recovery)if(!combined.has(id))combined.set(id,a);
 const submitted=[...combined.values()].filter(a=>a.choice!==null).length;
 const correct=[...combined].filter(([id,a])=>a.choice===keys.get(id)).length;
 return {eligible:true,reason:'released-maths-first-submission-only',originalSubmitted:original.size,
  originalCorrect,submitted,correct,remaining:10-combined.size,attemptFinished:submitted===10,
  firstChoices:combined,
  originalQuestionIds:[...keys.keys()].filter(id=>original.has(id)),remainingQuestionIds:[...keys.keys()].filter(id=>!combined.has(id)),
  blockedQuestionIds:[],
  complete:submitted===10&&correct>=9,masteryAwarded:false};
}
