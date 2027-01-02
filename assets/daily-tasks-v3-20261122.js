import {hasSavedAssignment as recorded} from './daily-v3-ordinary-practice-slot-candidate-20261207.js?runtime=a168202701010001';
import {fresh,rotate,expandedScope} from './selection.js';
import {version as policy} from './policy.js';
import {subjectDailyEntry as selectionScope} from './daily-subject-scope-20261230.js?runtime=a168202701010001';
import {summariseQuestionAttempts as exposureSummary} from './approved-repetition-20261206.js?runtime=a168202701010001';
const londonFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'});
import {pinnedCorrectionRound} from './daily-v3-pinned-practice-20261122.js?corrections=20261226b';
import {prepareLanguagesSlotCandidate,scoreLanguagesSlotCandidate} from './v3-languages-slot-candidate-20261212.js?runtime=a168202701010001';
// Daily Tasks V3 contract and safety gates. No learner state is mutated here.
import {RELEASED_SCIENCE_STANDARD_B} from './science-standard-b-release-20261206.js';
import {scienceStandardGroups,reuseReleasedScienceGroups} from './science-standard-b-runtime-20261206.js?runtime=a168202701010001';
import {standardRotationContext} from './daily-v3-standard-rotation-20261205.js';
import {prepareReviewSlotCandidate} from './v3-review-practice-slot-candidate-20261212.js?runtime=a168202701010001';
import {ordinaryDailySlotEvidence} from './daily-approved-slot-route-20261206.js?runtime=a168202701010001';
import {selectFreshOrdinaryPracticeSlotCandidate} from './daily-v3-ordinary-practice-slot-candidate-20261207.js?runtime=a168202701010001';
import {buildApprovedDailySlots} from './daily-approved-slot-evidence-20261206.js?runtime=a168202701010001';
import {V3_ACADEMIC_WHITELIST} from './academic-registry.js?runtime=a168202701010001';
import {approvedDailyWords} from './daily-v3-approved-words.js';
import {dailyURL, releasedMathsTask, includeEarnedMaths} from './math-study/higher-daily-20261125.js?runtime=a168202701010001';
import {selectMathsV31Daily} from './math-study/daily-v31-selector.js';
import {mathsOriginalGradeDemandDecision} from './math-study/math-v311-grade-demand-gate.js';
import {issueMixedDailyTask,mixedDailyEvidence,mixedDailyTask} from './daily-subject-scope-20261230.js?runtime=a168202701010001';
import {PHYSICS_WORKBOOK_ISSUANCE} from './physics-stage9c.js?runtime=a168202701010001';
import {dailyVocabTotal,languageVocabularyTask} from './daily-vocab-total-20261020.js?v=20261023-final-credit1&runtime=a168202701010001';
import {usesLanguageVocabulary} from './daily-eligibility-20261230.js';
// Academic QA manifests start EMPTY. Absence of verification blocks supply;
// it must never be interpreted as permission to select arbitrary catalog items.
export const V3_START_DATE = '2026-12-06';
export const V3_TASK_SPEC = Object.freeze([
  ['french-vocab',30],['latin-vocab',30],['languages-standard',10],
  ['y8-standard-a',10],['y8-standard-b',10],
  ['y8-mastery-a',20],['y8-mastery-b',20],['weakness-review',10],
  ['due-review',10],['year9-light',15],['maths-daily',10]
]);
export const V3_TARGET = V3_TASK_SPEC.reduce((sum,[,n])=>sum+n,0);
// Whitelist approves only explicitly listed question IDs, never the rest of a bank.
export const V3_APPROVED = Object.freeze({
  languageGrammar:{latin:V3_ACADEMIC_WHITELIST.latin,french:V3_ACADEMIC_WHITELIST.french},
  year9Standard:RELEASED_SCIENCE_STANDARD_B.length?[...V3_ACADEMIC_WHITELIST.y9,...RELEASED_SCIENCE_STANDARD_B]:V3_ACADEMIC_WHITELIST.y9,
  year9Due:V3_ACADEMIC_WHITELIST.y9,
  year9Vocabulary:approvedDailyWords,
  maths:[] // separately supplied; never fabricate filler
});

const dayOf=x=>String(x||'').slice(0,10);
const validDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x);
const canonical=x=>String(x??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const approveTopic=(entry,year,subject)=>entry?.academicQA==='approved'&&
  entry?.taughtVerified===true&&Number(entry.year)===year&&
  entry.subject===subject&&Array.isArray(entry.concepts);
export function distinctApprovedConcepts(entry,state={},excluded=new Set()){
  if(!approveTopic(entry,Number(entry?.year),entry?.subject))return [];
  const correct=state.seenCorrect||{};
  const usedQuestionIds=new Set(Object.keys(correct).filter(id=>Number(correct[id])>0));
  const answered=(state.formalAttemptLog||[]).filter(e=>e?.correct===true&&
    e?.formal!==false&&e?.repair!==true&&e?.questionId).map(e=>String(e.questionId).split('@')[0]);
  for(const id of answered)usedQuestionIds.add(id);
  const groups=new Map();
  for(const group of entry.concepts){
    if(!group?.conceptId||!Array.isArray(group.ids)||!group.ids.length)continue;
    if(excluded.has(group.conceptId))continue;
    if(group.ids.some(id=>usedQuestionIds.has(id)))continue;
    if(!groups.has(group.conceptId))groups.set(group.conceptId,group);
  }
  return [...groups.values()];
}
function lastStandardUse(state,taskId,subject){
  const last=new Map();
  for(const [date,row] of Object.entries(state.dailyLog||{})){
    if(date>=state.today||!validDate(date)||!Array.isArray(row?.tasks))continue;
    const task=row.tasks.find(t=>t.id===taskId&&t.dailyV3===true);
    const topic=taskId==='languages-standard'?task?.languageSplit?.[subject]?.topicId:task?.assignedTopic;
    if(topic&&date>(last.get(topic)||''))last.set(topic,date);
  }
  return last;
}
export function chooseApprovedTopic(entries,state,year,subject,count,reserved=new Set(),last=new Map()){
  return (entries||[]).filter(e=>approveTopic(e,year,subject)&&!reserved.has(e.topicId))
    .map(e=>({entry:e,available:distinctApprovedConcepts(e,state).length}))
    .filter(e=>e.available>=count)
    .sort((a,b)=>(last.get(a.entry.topicId)||'').localeCompare(last.get(b.entry.topicId)||'')||b.available-a.available||a.entry.topicId.localeCompare(b.entry.topicId))[0]?.entry||null;
}
// Parent-approved fallback for exhausted fresh pools. Reuse only explicitly
// approved items on another date; retain distinct concepts per sitting and
// all same-day reservations. Science release keeps its existing rotation gate.
function repeatApprovedPick(entries,state,year,subject,count,reserved,last){
 const ctx=standardRotationContext(state);
 const choices=[];
 for(const entry of entries||[]){
  if(entry.scienceStandardB||!approveTopic(entry,year,subject||entry.subject)||reserved.has(entry.topicId))continue;
  const groups=[],usedIds=new Set(),usedConcepts=new Set();
  for(const g of entry.concepts){
   if(typeof g?.conceptId!=='string'||!g.conceptId||usedConcepts.has(g.conceptId)||ctx.reservedConcepts.has(g.conceptId)||!Array.isArray(g.ids)||!g.ids.length||g.ids.some(id=>typeof id!=='string'||!id||ctx.reservedIds.has(id)||usedIds.has(id)))continue;
   const ids=[...new Set(g.ids)].sort((a,b)=>Number(ctx.seen.has(a))-Number(ctx.seen.has(b))||Math.max(ctx.counts.get(a)||0,Number(state.seenCorrect?.[a])||0)-Math.max(ctx.counts.get(b)||0,Number(state.seenCorrect?.[b])||0)||a.localeCompare(b));
   if(ids.length!==g.ids.length)continue;
   usedConcepts.add(g.conceptId);for(const id of ids)usedIds.add(id);
   groups.push({...g,ids,fresh:!ids.some(id=>ctx.seen.has(id)),attempts:ids.reduce((n,id)=>n+Math.max(ctx.counts.get(id)||0,Number(state.seenCorrect?.[id])||0),0),lastExposure:Math.max(...ids.map(id=>ctx.exposed.get(id)??-Infinity))});
  }
  groups.sort((a,b)=>Number(b.fresh)-Number(a.fresh)||a.attempts-b.attempts||a.lastExposure-b.lastExposure||a.conceptId.localeCompare(b.conceptId));
  if(groups.length>=count)choices.push({entry,groups:groups.slice(0,count),reused:true,fresh:groups.slice(0,count).filter(g=>g.fresh).length,attempts:groups.slice(0,count).reduce((n,g)=>n+g.attempts,0)});
 }
 return choices.sort((a,b)=>b.fresh-a.fresh||a.attempts-b.attempts||(last.get(a.entry.topicId)||'').localeCompare(last.get(b.entry.topicId)||'')||a.entry.topicId.localeCompare(b.entry.topicId))[0]||null;
}
// A composite or Y9 Daily cannot earn credit from generic button presses.
// All counted answers must be dated, assigned, formal, unassisted and match
// the EXACT approved question-to-concept mapping.
export function v3ScopedQuestionEvidence(state,task,day){
  // Only an active, exact Year 9 signed ten-question assignment may count.
  // A blocked/stale/partially restored card must never credit tagged replay
  // answers, even if its old approvedQuestionIds survived a partial save.
  const none={attempts:0,correct:0,completed:false};
  if(task?.approvedSlotVersion!=null||task?.approvedReviewSlotVersion===1)return ordinaryDailySlotEvidence(state,task,day);
  const ids=task?.approvedQuestionIds,concepts=task?.approvedConceptByQuestion||{};
  if(!task||task.supplyBlocked===true||task.dailyV3!==true||
     task.planDate!==day||Number(task.assignedYear)!==9||
     !['y8-standard-b','due-review','weakness-review'].includes(task.id)||
     !task.assignedTopic||!task.assignedSubject||
     !Array.isArray(ids)||ids.length!==10||new Set(ids).size!==10||
     Object.keys(concepts).length!==10||
     new Set(ids.map(id=>concepts[id])).size!==10||
     ids.some(id=>typeof id!=='string'||!id||
       typeof concepts[id]!=='string'||!concepts[id]))return none;
  const allowed=new Set(ids);
  // Only marks explicitly attributed to this assignment can count.
  const journal=(state.formalAttemptLog||[]).filter(e=>
    e?.day===day&&e.dailyTaskId===task.id&&e.subject===task.assignedSubject&&
    Number(e.year)===Number(task.assignedYear)&&e.topicId===task.assignedTopic&&e.formal===true&&
    !e.repair&&!e.recoveryFor&&typeof e.correct==='boolean'&&e.questionId&&
    allowed.has(String(e.questionId).split('@')[0]));
  const round=pinnedCorrectionRound(journal,concepts,day,task.id);
  const correct=round.credited.size;
  return {attempts:round.first.size,correct:Math.min(Number(task.target)||10,correct),
    completed:correct>=Number(task.target)};
}

export function languageEvidence(state,day,taskId='languages-standard'){
  if(state.daily?.some(t=>t.id===taskId&&t.approvedLanguageSlotVersion===1))return scoreLanguagesSlotCandidate(state,day);
  const result={latin:{attempts:0,correct:0},french:{attempts:0,correct:0}};
  // Never infer language assignment from a question's self-reported
  // dailyTaskId. Blocked or missing 5+5 Academic QA supply MUST stay 0/10
  // even if a restored/browser replay journal contains matching labels.
  const assigned=(Array.isArray(state?.daily)?state.daily:[]).find(t=>
    t?.id===taskId&&t?.planDate===day);
  const parts=assigned?.languageSplit;
  const pinnedIds=new Set(),pinnedConcepts=new Set();
  const approved=taskId==='languages-standard'&&assigned?.dailyV3===true&&
    assigned?.supplyBlocked!==true&&Number(assigned?.target)===10&&
    ['latin','french'].every(subject=>{
      const part=parts?.[subject],ids=part?.approvedQuestionIds,
        concepts=part?.approvedConceptByQuestion;
      if(part?.subject!==subject||Number(part?.year)!==8||
         !part?.topicId||Number(part?.target)!==5||
         !Array.isArray(ids)||ids.length!==5||new Set(ids).size!==5||
         !concepts||Object.keys(concepts).length!==5)return false;
      for(const id of ids){
        const concept=concepts[id];
        if(typeof id!=='string'||!id||
           typeof concept!=='string'||!concept||
           pinnedIds.has(id)||pinnedConcepts.has(concept))return false;
        pinnedIds.add(id);pinnedConcepts.add(concept);
      }
      return true;
    });
  if(!approved)return {...result,progress:0,completed:false};
  for(const subject of ['latin','french']){
    const journal=(state.formalAttemptLog||[]).filter(e=>
      e?.day===day&&e.dailyTaskId===taskId&&e.subject===subject&&Number(e.year)===8&&
      e.formal===true&&e.repair!==true&&e.recoveryFor==null&&
      e.questionId&&typeof e.correct==='boolean');
    const split=parts[subject],concepts=split.approvedConceptByQuestion;
    const round=pinnedCorrectionRound(journal.filter(e=>e.topicId===split.topicId),concepts,day,taskId);
    result[subject]={attempts:round.first.size,correct:Math.min(5,round.credited.size)};
  }
  return {...result,progress:result.latin.correct+result.french.correct,
    completed:result.latin.correct>=5&&result.french.correct>=5};
}
export function validateMathQuestion(q){
  const issues=[];
  if(!q?.id||typeof q.id!=='string')issues.push('missing-id');
  if(!['indices','standard-form','changing-subject','straight-line-graphs','simultaneous-equations'].includes(q?.topic))issues.push('topic-unverified');
  if(!['7','8','8-9'].includes(String(q?.grade)))issues.push('invalid-grade');
  if(q?.academicQA!=='approved'||q?.taughtVerified!==true)issues.push('not-academic-qa-approved');
  const gradeDemand=mathsOriginalGradeDemandDecision(q);
  if(!gradeDemand.ok)issues.push(gradeDemand.reason);
  if(!String(q?.conceptFamilyId||'').trim()||
     !String(q?.conceptFamilyEvidence||'').trim()||
     !String(q?.conceptFamilyReviewer||'').trim())
    issues.push('semantic-concept-family-signoff-required');
  if(!Array.isArray(q?.options)||q.options.length!==6)issues.push('six-options-required');
  const options=Array.isArray(q?.options)?q.options:[];
  if(new Set(options.map(x=>canonical(x?.text))).size!==6||options.some(x=>!canonical(x?.text)))issues.push('duplicate-or-empty-options');
  if(!options.some(x=>x?.id===q?.correctOptionId)||options.filter(x=>x?.id===q?.correctOptionId).length!==1)issues.push('unique-correct-id-required');
  if(new Set(options.map(x=>x?.id)).size!==6)issues.push('duplicate-option-ids');
  if(!['A','B','C','D','E','F'].every(id=>options.some(x=>x?.id===id)))issues.push('option-IDs-must-be-A-F');
  if(options.some(x=>!String(x?.misconception||'').trim()&&x?.id!==q?.correctOptionId))issues.push('distractor-rationale-required');
  if(!Array.isArray(q?.workedSolution)||q.workedSolution.length<2||q.workedSolution.some(x=>!String(x).trim()))issues.push('worked-solution-required');
  if(!String(q?.sourceRef||'').trim()||!String(q?.qaReviewer||'').trim())issues.push('qa-provenance-required');
  return {valid:issues.length===0,issues};
}
// Use the same explicit London-date contract as the verified Maths submission
// boundary. A stored "day" label alone never proves when an answer happened.
const mathsAnswerOnSchoolDay=(stamp,day)=>{
  if(typeof stamp!=='string'||
     !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(stamp))
    return false;
  const time=Date.parse(stamp);
  if(!Number.isFinite(time))return false;
  const parts=Object.fromEntries(londonFormatter.formatToParts(new Date(time)).map(x=>[x.type,x.value]));
  return [parts.year,parts.month,parts.day].join('-')===day;
};
export function mathsEvidence(attempts=[],day,task=null){
  // The two-argument mode is a legacy isolated test helper only. Production
  // must always provide the full, pinned, QA-gated Maths assignment.
  const ids=Array.isArray(task?.approvedQuestionIds)?task.approvedQuestionIds:[];
  const accepted=task?new Set(ids):null;
  const correctIds=task?.approvedCorrectOptionByQuestion||{};
  const families=task?.approvedConceptByQuestion||{};
  // Source V3.1 has 0/200 formal independent Grade7+ approvals. An old or
  // tampered dated task must not credit any of these original IDs based only
  // on a pinned A–F key. Future release requires a versioned, independently
  // source-hashed question/grade-evidence snapshot in each assignment.
  if(task&&ids.some(id=>typeof id==='string'&&id.startsWith('LUX-MATH-Y9-')))
    return {submitted:0,correct:0,attemptFinished:false,completed:false,targetMet:false};
  if(task&&(!validDate(day)||task.id!=='maths-daily'||
     task.dailyV3!==true||task.supplyBlocked===true||task.planDate!==day||
     task.assignedSubject!=='maths'||Number(task.assignedYear)!==9||
     ids.length!==10||accepted.size!==10||
     Object.keys(correctIds).length!==10||Object.keys(families).length!==10||
     new Set(ids.map(id=>families[id])).size!==10||
     ids.some(id=>typeof id!=='string'||!id||
       !['A','B','C','D','E','F'].includes(correctIds[id])||
       typeof families[id]!=='string'||!families[id])))
    return {submitted:0,correct:0,attemptFinished:false,completed:false,targetMet:false};
  const seen=new Map();
  const firstTimes=new Map();
  for(const a of attempts){
    if(a?.day!==day||!a.questionId||!validDate(day))continue;
    const id=String(a.questionId).split('@')[0];
    if(task){
      if(!accepted.has(id)||!Object.hasOwn(correctIds,id)||
         a.dailyTaskId!=='maths-daily'||a.subject!=='maths'||
         Number(a.year)!==9||a.formal!==true)continue;
      // Restored evidence can arrive in a different order from submission.
      // A missing timestamp cannot establish that a later choice came first.
      const stamp=a.submittedAt||a.at;
      const time=Date.parse(stamp);
      const order=Number.isFinite(time)?time:-Infinity;
      const earliest=firstTimes.get(id);
      if(earliest!==undefined&&order>earliest)continue;
      // Reserve the FIRST formal submitted ID even if the answer payload was
      // malformed or assisted. It can never be replaced by a later correct
      // submission, hint reset or an untrusted bare correct:true assertion.
      const firstValid=typeof a.correct==='boolean'&&
        mathsAnswerOnSchoolDay(a.submittedAt||a.at,day)&&
        ['A','B','C','D','E','F'].includes(a.selectedOptionId)&&
        a.correct===(a.selectedOptionId===correctIds[id])&&
        a.repair!==true&&a.hintUsed!==true&&
        a.scaffolded!==true&&a.assisted!==true&&!a.recoveryFor;
      if(order===earliest){
        const previous=seen.get(id);
        if(!firstValid||previous?.selectedOptionId!==a.selectedOptionId)seen.set(id,null);
      }else{
        firstTimes.set(id,order);
        seen.set(id,firstValid?a:null);
      }
    }else if(typeof a.correct==='boolean'&&(a.submittedAt||a.at)&&!seen.has(id)){
      seen.set(id,a); // legacy two-argument isolated QA only
    }
  }
  const graded=[...seen.values()].filter(Boolean);
  const submitted=Math.min(10,graded.length);
  const correct=graded.filter(a=>a.correct).length;
  const targetMet=submitted===10&&correct>=9;
  // 10 submitted but fewer than nine correct is a *completed attempt*, NOT
  // Daily clearance, Mastery, XP or MP. Never reward an unpassed Maths check.
  return {submitted,correct,attemptFinished:submitted===10,
    completed:targetMet,targetMet};
}
const blocked=(id,title,target,year,reason,day)=>({
  id,title,target,progress:0,done:false,supplyBlocked:true,
  detail:reason,href:'/study',xp:0,planDate:day,assignedYear:year,
  dailyV3:true,planVersion:3
});
const tagged=(task,day)=>({...task,planDate:day,dailyV3:true,planVersion:3});
const isStarted=t=>Number(t?.progress)>0||t?.done===true||
  (Array.isArray(t?.verifiedCorrectIds)&&t.verifiedCorrectIds.length>0);
function refreshLegacyProgress(task,legacy){
  const current=legacy.find(t=>t.id===task.id);
  if(!current||current.assignedTopic!==task.assignedTopic||
     current.assignedSubject!==task.assignedSubject||current.target!==task.target)return task;
  const progress=task.vocabSplit||current.correctOnlyEvidence ? current.progress : Math.max(task.progress||0,current.progress||0);
  return {...task,progress,done:progress>=task.target};
}

function year9WeakTask(state,entries,reserved,day){
  // Prefer the last independent response on a previous day. Retried or aided
  // work cannot erase a genuinely unresolved gap.
  const last=new Map();
  for(const e of state.formalAttemptLog||[]){
    if(!validDate(e?.day)||e.day>=day||Number(e.year)!==9||e.formal!==true||
       e.repair||e.recoveryFor||e.assisted||e.hintUsed||e.scaffolded||
       typeof e.correct!=='boolean'||!e.questionId)continue;
    const key=[e.subject,e.topicId,String(e.questionId).split('@')[0]].join('|');
    if(!last.has(key)||String(e.at||e.day)>=String(last.get(key).at||last.get(key).day))last.set(key,e);
  }
  const candidates=[];
  for(const entry of entries||[]){
    if(!approveTopic(entry,9,entry.subject)||reserved.has(entry.topicId))continue;
    const missed=g=>g.ids.find(id=>last.get([entry.subject,entry.topicId,id].join('|'))?.correct===false);
    const weak=entry.concepts.filter(missed);
    if(!weak.length)continue;
    const groups=[...weak,...entry.concepts.filter(g=>!missed(g))].slice(0,10);
    const ids=groups.map(g=>missed(g)||g.ids[0]);
    if(new Set(ids).size!==10||new Set(groups.map(g=>g.conceptId)).size!==10)continue;
    candidates.push({entry,groups,ids,count:weak.length});
  }
  const match=candidates.sort((a,b)=>b.count-a.count||a.entry.topicId.localeCompare(b.entry.topicId))[0];
  if(!match)return null;
  const {entry,groups,ids}=match;
  return tagged({id:'weakness-review',title:'Weakness Review · Year 9 · '+entry.title,
    detail:'Previous errors first, followed by related approved questions.',
    href:'/study/'+entry.subject+'/practise?daily=1&locked=1&year=9&mode=weak&task=weakness-review&topic='+encodeURIComponent(entry.topicId),
    target:10,progress:0,done:false,xp:15,assignedYear:9,assignedSubject:entry.subject,
    assignedTopic:entry.topicId,approvedQuestionIds:ids,
    approvedConceptByQuestion:Object.fromEntries(groups.map((g,i)=>[ids[i],g.conceptId]))},day);
}
export function buildDailyV3(state,legacy=[],manifest=V3_APPROVED,{mathAttempts=null,recoveryReservations=null,ordinarySlotPilot=false,ordinaryPracticeSlotPilot=false,reviewSlotPilot=false,languageSlotPilot=false,registerLearning={},singleStudentDaily=false}={}){
  if(mathAttempts===null)mathAttempts=(state.formalAttemptLog||[]).filter(e=>e?.dailyTaskId==='maths-daily');
  const day=dayOf(state.today);
  if(!validDate(day)||day<V3_START_DATE)return legacy;
  // Assignment snapshot rule (2026-12-06):
  // A same-day V2 plan that was already saved, or any V2 slot with real
  // progress, stays the assignment for that study date. V3 begins on the
  // next day that has no saved V2 plan. Progress, attempts and historical
  // rows are not rewritten here. No extra five-question Recovery penalty
  // is applied: the repository has no approved rule that adds five
  // questions to a Recovery unit, so Recovery keeps the unfinished
  // remainder of the original target.
  const V2_IDS=['french-vocab','latin-vocab','latin-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light'];
  const v2Rows=list=>(list||[]).filter(t=>t&&t.dailyV3!==true&&(V2_IDS.includes(t.id)||String(t.id).startsWith('y8-mastery-topup-')));
  const persisted=[
    ...v2Rows((state.daily||[]).filter(t=>t?.planDate===day)),
    ...v2Rows(state.dailyLog?.[day]?.tasks)
  ];
  const canonical=V2_IDS.every(id=>persisted.some(t=>t.id===id));
  const started=persisted.some(isStarted)||(state.formalAttemptLog||[]).some(e=>
    e?.day===day&&V2_IDS.includes(e?.dailyTaskId)&&!e.recoveryFor);
  if(Array.isArray(legacy)&&legacy.some(t=>t?.id==='latin-standard')&&
     persisted.some(t=>t.id==='latin-standard')&&(started||canonical))return legacy;
  let dated=(state.daily||[]).filter(t=>t?.planDate===day);
  // A stale six-card Home snapshot can coexist with an independently saved
  // complete V3 dated plan. Reuse that exact plan instead of issuing new
  // topics or question IDs. Do not substitute a dated plan for an existing
  // complete V3 live assignment, including a conflicting one.
  const canonicalV3=tasks=>Array.isArray(tasks)&&tasks.length===11&&
    tasks.every(t=>t?.dailyV3===true&&t.planDate===day)&&
    ['french-vocab','latin-vocab','languages-standard','y8-standard-a','y8-standard-b',
     'y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light','maths-daily']
      .every(id=>tasks.filter(t=>t.id===id).length===1);
  const savedPlan=state.dailyLog?.[day]?.tasks;
  if(!canonicalV3(dated)&&canonicalV3(savedPlan)){
    dated=savedPlan;
    state={...state,daily:dated};
  }
  // Never overwrite an already-started V2 date. Historical ledgers remain
  // wholly owned by the existing planner/recovery implementation.
  if(dated.length&&!dated.every(t=>t.dailyV3===true)&&
     (dated.some(isStarted)||(state.formalAttemptLog||[]).some(e=>
       e.day===day&&e.dailyTaskId)))return legacy;
  if([10,11].includes(dated.length)&&dated.every(t=>t.dailyV3===true)){
    const languages=languageEvidence(state,day);
    const assignedMath=dated.find(t=>t.id==='maths-daily');
    const maths=mathsEvidence(mathAttempts,day,assignedMath||{supplyBlocked:true});
    const released=assignedMath?.href===dailyURL ? includeEarnedMaths(dated,mathAttempts,day).find(t=>t.id==='maths-daily') : null;
    return dated.map(t=>mixedDailyTask(t)?refreshMixedDailyTask(state,t,day):
      usesLanguageVocabulary(t)||(singleStudentDaily&&['french-vocab','latin-vocab'].includes(t.id))?
      refreshLanguageVocabulary(state,t,day):singleStudentDaily&&t.supplyBlocked?
      issueMixedDailyTask(state,t,day,recoveryReservations):t.id==='languages-standard'?
      {...t,progress:languages.progress,done:languages.completed,
        languageEvidence:languages}:t.id==='maths-daily'?
      released||{...t,progress:maths.submitted,done:maths.completed,mathsEvidence:maths}:
      (['y8-standard-a','year9-light'].includes(t.id)&&t.approvedSlotVersion===1)||
      (t.id==='y8-standard-b'&&Number(t.assignedYear)===9)||
      (['due-review','weakness-review'].includes(t.id)&&Number(t.assignedYear)===9)
      ? {...t,progress:v3ScopedQuestionEvidence(state,t,day).correct,
          done:v3ScopedQuestionEvidence(state,t,day).completed}
      :refreshLegacyProgress(t,legacy));
  }
  // Only fresh plans are filtered. Never regenerate a saved dated plan.
  const productionManifest=manifest===V3_APPROVED;
 const newIssue=productionManifest&&singleStudentDaily&&fresh(state,day,recoveryReservations,mathAttempts,recorded(state,day));
  // Pending Recovery remains independently scoped; its prospective pins do not remove Daily supply.
  if(recoveryReservations){
    const keep=g=>recoveryReservations.ready&&
      !recoveryReservations.concepts.has(g.conceptId)&&!g.ids.some(id=>recoveryReservations.ids.has(id));
    const filter=entries=>(entries||[]).map(entry=>({...entry,concepts:(entry.concepts||[]).filter(keep)}));
    manifest={...manifest,languageGrammar:{latin:filter(manifest.languageGrammar?.latin),french:filter(manifest.languageGrammar?.french)},
      year9Standard:filter(manifest.year9Standard),year9Due:filter(manifest.year9Due)};
  }
  const old=new Map(legacy.map(t=>[t.id,t]));
  const passthrough=id=>old.get(id)?tagged(old.get(id),day):
    blocked(id,'Supply unavailable · '+id,V3_TASK_SPEC.find(e=>e[0]===id)?.[1]||10,8,'Existing planner source unavailable.',day);
  const reserved=new Set(['y8-standard-a','y8-mastery-a','y8-mastery-b','due-review','year9-light']
    .map(id=>old.get(id)?.assignedTopic).filter(Boolean));
  const lastB=lastStandardUse(state,'y8-standard-b');
  const strictStdBPick=(manifest.year9Standard||[]).flatMap(e=>{
    const groups=e.scienceStandardB===true?scienceStandardGroups(e,state,manifest.year9Standard,10,reserved):
      chooseApprovedTopic([e],state,9,e.subject,10,reserved)?distinctApprovedConcepts(e,state).slice(0,10):[];
    return groups.length===10?[{entry:e,groups}]:[];
  }).sort((a,b)=>(lastB.get(a.entry.topicId)||'').localeCompare(lastB.get(b.entry.topicId)||'')||a.entry.topicId.localeCompare(b.entry.topicId))[0];
  // Reserve fresh Standard B as before. A reuse fallback must yield to actual due/error review.
  if(strictStdBPick)reserved.add(strictStdBPick.entry.topicId);
  const languagePicks={},languageGroups={},languageReused={};
  for(const s of ['latin','french']){
    const last=lastStandardUse(state,'languages-standard',s);
    const fresh=chooseApprovedTopic(manifest.languageGrammar?.[s],state,8,s,5,reserved,last);
    const pick=fresh?{entry:fresh,groups:distinctApprovedConcepts(fresh,state).slice(0,5)}:repeatApprovedPick(manifest.languageGrammar?.[s],state,8,s,5,reserved,last);
    if(pick){languagePicks[s]=pick.entry;languageGroups[s]=pick.groups;languageReused[s]=pick.reused===true;reserved.add(pick.entry.topicId);}
  }
  const languageReady=languagePicks.latin&&languagePicks.french;
  const language=languageReady?tagged({
    id:'languages-standard',title:'Languages Standard · Latin 5 + French 5',
    detail:'Grammar and application; each language is credited independently.'+(Object.values(languageReused).some(Boolean)?' Previously approved questions reused because fresh supply is exhausted.':''),
    ...(Object.values(languageReused).some(Boolean)?{approvedReuse:true}:{}),
    target:10,progress:0,done:false,xp:15,
    languageSplit:Object.fromEntries(['latin','french'].map(s=>[s,{
      subject:s,topicId:languagePicks[s].topicId,year:8,target:5,
      approvedQuestionIds:languageGroups[s].map(g=>g.ids[0]),
      approvedConceptByQuestion:Object.fromEntries(languageGroups[s].map(g=>[g.ids[0],g.conceptId])),
      ...(languageReused[s]?{approvedReuse:true}:{})
    }])),
    href:'/study/languages/standard/?latin='+encodeURIComponent(languagePicks.latin.topicId)+
      '&french='+encodeURIComponent(languagePicks.french.topicId)
  },day):blocked('languages-standard','Languages Standard · Latin 5 + French 5',10,8,
    'Academic QA: two taught, approved five-concept grammar pools are required. No automatic credit.',day);
  const mathBank=(manifest.maths||[]).filter(q=>validateMathQuestion(q).valid);
  // The saved receipt is the ONLY source of former question/template reservations.
  // The selector never mutates student state, and there is no fresh fallback.
  const mathsHistory=Object.entries(state.dailyLog||{}).flatMap(([historyDate,row])=>{
    const task=(row?.tasks||[]).find(t=>t.id==='maths-daily');
    return task?.approvedQuestionIds?.length?[{
      date:historyDate,questionIds:task.approvedQuestionIds,
      templateIds:Object.values(task.approvedTemplateByQuestion||task.approvedConceptByQuestion||{}),
      conceptFamilyIds:Object.values(task.approvedConceptByQuestion||{})
    }]:[];
  });
  const mathSelection=selectMathsV31Daily({
    approvedQuestions:mathBank,day,history:mathsHistory
  });
  const selectedMath=mathSelection.questions;
  // Runtime must have proven real WebKit maths rendering, marking and storage.
  // An uploaded JSON mathematical PASS alone never opens a scoring session.
  const mathReady=manifest.mathsRuntimeReady===true&&mathSelection.ready&&
    selectedMath.every(q=>validateMathQuestion(q).valid);
  const mathsAssignment=mathReady?tagged({
    id:'maths-daily',title:'Maths Daily · GCSE Higher',target:10,
    progress:0,done:false,
    detail:'10 independently approved MC questions; target 9/10 does not replace written working.',
    href:'/study/maths/daily/',xp:15,assignedSubject:'maths',assignedYear:9,
    approvedQuestionIds:selectedMath.map(q=>q.id),
    approvedConceptByQuestion:Object.fromEntries(selectedMath.map(q=>[q.id,q.conceptFamilyId])),
    approvedTemplateByQuestion:Object.fromEntries(selectedMath.map(q=>[q.id,q.templateId])),
    approvedCorrectOptionByQuestion:Object.fromEntries(selectedMath.map(q=>[q.id,q.correctOptionId])),
  },day):null;
  const maths=mathsEvidence(mathAttempts,day,mathsAssignment||{supplyBlocked:true});
  const mathsTask=mathsAssignment?
    {...mathsAssignment,progress:maths.submitted,done:maths.completed,mathsEvidence:maths}:
    (productionManifest && releasedMathsTask(day,mathAttempts,newIssue?'daily-final-v3':undefined)) || blocked('maths-daily','Maths Daily · GCSE Higher',10,9,
      'Maths V3.1 awaiting individual taught/grade/distractor QA and a verified iPad quiz renderer. No practice or credit until approved.',day);
  // Year 9 Due requires question-level saved due evidence and QA approval.
  // Year 8 Mastery Day 2/7 recall always remains the priority.
  const originalDue=passthrough('due-review');
  const pendingYear8Recall=originalDue.masteryCheck===true;
  const dueCandidates=(manifest.year9Due||[]).filter(e=>
    approveTopic(e,9,e.subject)&&!reserved.has(e.topicId)).map(entry=>{
      // A concept is due only when an EXACT approved member question has a
      // saved due date. Do not select g.ids[0] when only a different
      // alternate ID is due; do not re-use the same concept or question twice.
      const usedConcepts=new Set(),usedIds=new Set(),dueGroups=[];
      for(const g of entry.concepts){
        if(!g?.conceptId||!Array.isArray(g.ids)||usedConcepts.has(g.conceptId))continue;
        const questionId=g.ids.find(id=>id&&!usedIds.has(id)&&
          state.reviews?.[id]?.due&&dayOf(state.reviews[id].due)<=day);
        if(!questionId)continue;
        usedConcepts.add(g.conceptId);usedIds.add(questionId);
        dueGroups.push({conceptId:g.conceptId,questionId});
      }
      return {entry,dueGroups};
    }).filter(x=>x.dueGroups.length>=10)
    .sort((a,b)=>b.dueGroups.length-a.dueGroups.length||
      a.entry.topicId.localeCompare(b.entry.topicId));
  const year9Due=!pendingYear8Recall?dueCandidates[0]:null;
  const due=year9Due?tagged({
    id:'due-review',title:'Due Review · Year 9 · '+(year9Due.entry.title||year9Due.entry.topicId),
    detail:'Ten distinct Year 9 concepts backed by actual saved due dates; not consolidation.',
    target:10,progress:0,xp:15,assignedSubject:year9Due.entry.subject,
    assignedYear:9,assignedTopic:year9Due.entry.topicId,
    assignedLabel:year9Due.entry.title||year9Due.entry.topicId,
    approvedQuestionIds:year9Due.dueGroups.slice(0,10).map(g=>g.questionId),
    approvedConceptByQuestion:Object.fromEntries(year9Due.dueGroups.slice(0,10)
      .map(g=>[g.questionId,g.conceptId])),
    href:'/study/'+year9Due.entry.subject+'/practise?daily=1&locked=1&year=9&mode=due&task=due-review&topic='+encodeURIComponent(year9Due.entry.topicId)
  },day):(pendingYear8Recall&&Number(originalDue.target)===5&&Number(originalDue.progress)===0
    ? {...originalDue,target:10,detail:'Year 8 Day 2/7 recall within a 10-question Due Review; five additional unassisted consolidation questions required. Existing recall evidence is assessed separately.'}
    : originalDue);
  if(year9Due)reserved.add(year9Due.entry.topicId);
  const weak=year9WeakTask(state,manifest.year9Standard,reserved,day)||passthrough('weakness-review');
  if(weak.assignedTopic)reserved.add(weak.assignedTopic);
  const stdBPick=strictStdBPick||repeatApprovedPick(manifest.year9Standard,state,9,null,10,reserved,lastB)||
    (productionManifest?reuseReleasedScienceGroups(manifest.year9Standard,state,10,reserved,lastB):null);
  // Opt-in acceptance path only: do not issue fixed slots on production
  // until the new player, reward handling and Recovery have passed QA.
  let slotTask=null;
  if(!stdBPick&&productionManifest&&ordinarySlotPilot===true&&(!recoveryReservations||recoveryReservations.ready)){
    const ctx=standardRotationContext(state);
    const ids=new Set(ctx.reservedIds),concepts=new Set(ctx.reservedConcepts);
    for(const task of [language,weak,due,...legacy]){
      if(!task||task.id==='y8-standard-b')continue;
      for(const part of [task,...Object.values(task.languageSplit||{})]){
        for(const id of part.approvedQuestionIds||[])ids.add(id);
        for(const concept of Object.values(part.approvedConceptByQuestion||{}))concepts.add(concept);
      }
    }
    for(const id of recoveryReservations?.ids||[])ids.add(id);
    for(const concept of recoveryReservations?.concepts||[])concepts.add(concept);
    const choices=(manifest.year9Standard||[]).filter(e=>approveTopic(e,9,e.subject)&&!reserved.has(e.topicId))
      .map(entry=>{
        if(entry.scienceStandardB){
          const published=RELEASED_SCIENCE_STANDARD_B.find(e=>e.topicId===entry.topicId&&e.releaseId===entry.releaseId&&e.subject===entry.subject);
          if(!published||entry.concepts.some(g=>!published.concepts.some(p=>JSON.stringify(p)===JSON.stringify(g))))return {entry,slots:null};
          entry={...entry,reservationEntries:RELEASED_SCIENCE_STANDARD_B};
        }
        return {entry,slots:buildApprovedDailySlots({entry,state,target:10,reservedIds:ids,reservedConcepts:concepts})};
      })
      .filter(c=>c.slots?.length===10)
      .sort((a,b)=>new Set(b.slots.map(q=>q.family)).size-new Set(a.slots.map(q=>q.family)).size||
        (lastB.get(a.entry.topicId)||'').localeCompare(lastB.get(b.entry.topicId)||'')||a.entry.topicId.localeCompare(b.entry.topicId));
    if(choices.length){
      const {entry,slots}=choices[0];
      slotTask=tagged({id:'y8-standard-b',title:'Standard B · Year 9 · '+(entry.title||entry.topicId),
        detail:'Approved repeated practice: ten correct answers; repeated presentations are not new independent concepts.',
        href:'/study/'+entry.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+encodeURIComponent(entry.topicId)+'&v3slots=1',
        target:10,progress:0,done:false,xp:15,assignedSubject:entry.subject,assignedTopic:entry.topicId,assignedLabel:entry.title||entry.topicId,assignedYear:9,
        approvedReuse:true,approvedSlotVersion:1,approvedSlots:slots,
        ...(entry.scienceStandardB?{scienceStandardB:true,scienceReleaseId:entry.releaseId}:{}),
        approvedQuestionIds:[...new Set(slots.map(q=>q.questionId))],
        approvedConceptByQuestion:Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId]))},day);
    }
  }
  const stdB=stdBPick?.entry, stdBGroups=stdBPick?.groups||[];
  const standardB=slotTask||(stdB?tagged({
    id:'y8-standard-b',title:'Standard B · Year 9 · '+(stdB.title||stdB.topicId),
    detail:'Ten distinct Academic-QA-approved Year 9 concepts.'+(stdBPick.reused?' Previously approved questions reused because fresh supply is exhausted.':''),
    ...(stdBPick.reused?{approvedReuse:true}:{}),
    href:'/study/'+stdB.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+encodeURIComponent(stdB.topicId),
    target:10,progress:0,xp:15,assignedSubject:stdB.subject,
    assignedTopic:stdB.topicId,assignedLabel:stdB.title||stdB.topicId,assignedYear:9,
    ...(stdB.scienceStandardB===true?{scienceStandardB:true,scienceReleaseId:stdB.releaseId}:{}),
    approvedQuestionIds:stdBGroups.map(g=>g.ids[0]),
    approvedConceptByQuestion:Object.fromEntries(stdBGroups.map(g=>[g.ids[0],g.conceptId]))
  },day):blocked('y8-standard-b','Standard B · Year 9',10,9,
    'Year 9 question supply: fewer than ten independently approved taught concepts. No Year 8 substitution.',day));
  const vocab=id=>{
    const task={...passthrough(id),title:id==='latin-vocab'?'Latin Vocab':'French Vocab',vocabSplit:true,correctOnlyEvidence:true,detail:'30 vocabulary words: target 20 Year 7–8 + 10 independently approved Year 9; short supply must be disclosed; no sentences.'};
    // Preserve the pre-integration order for an issued task, even when it has zero answers.
    // During a cold start the shell may write a six-card placeholder before
    // V3 issuance. It is not a pinned vocabulary assignment.
    const prior=savedPlan?.find?.(t=>t?.id===id);
    const placeholder=prior&&savedPlan.length===6&&!started&&!isStarted(prior)&&
      !prior.dailyV3&&!prior.planDate&&!prior.vocabSplit&&!prior.eligibilityVersion&&
      !prior.vocabularyBaseline&&!prior.assignedSubject;
    const issued=dated.some(t=>t?.id===id)||(prior&&!placeholder);
    return singleStudentDaily?languageVocabularyTask(state,issued?task:{...task,vocabularyOrder:'exposure-v1'},day):task;
  };
  let plan=[vocab('french-vocab'),vocab('latin-vocab'),language,
    passthrough('y8-standard-a'),standardB,
    passthrough('y8-mastery-a'),passthrough('y8-mastery-b'),weak,due,
    passthrough('year9-light'),mathsTask];
  // Held integration: only new dated 5+5 assignments; retain legacy receipts.
  if(productionManifest&&languageSlotPilot===true&&recoveryReservations?.ready===true){
    const i=plan.findIndex(t=>t.id==='languages-standard'),current=plan[i];
    const otherTasks=plan.filter(t=>t.id!=='languages-standard');
    const ranked=s=>[...(manifest.languageGrammar?.[s]||[])].sort((a,b)=>Number(b.topicId===current.languageSplit?.[s]?.topicId)-Number(a.topicId===current.languageSplit?.[s]?.topicId)||a.topicId.localeCompare(b.topicId));
    outer:for(const la of ranked('latin'))for(const fr of ranked('french')){
      const result=prepareLanguagesSlotCandidate({state,day,topicIds:{latin:la.topicId,french:fr.topicId},reservations:recoveryReservations,otherTasks});
      if(result.eligible){
        plan[i]=tagged({...result.task,title:'Languages Standard · Latin 5 + French 5',detail:'Five correct presentations in each language; approved repeated practice if needed.',xp:15,supplyBlocked:false},day);
        break outer;
      }
    }
  }
  // Explicit opt-in from Home. Historical replacement plans do not opt in.
  // Prefer the original proposed topic; a fresh same-subject/year taught
  // approved alternative is allowed before issuance only. Saved plans stay frozen.
  if(productionManifest&&ordinaryPracticeSlotPilot===true&&recoveryReservations?.ready===true){
    for(const id of ['y8-standard-a','year9-light']){
      const index=plan.findIndex(t=>t.id===id);
      const task=plan[index];
      const candidate=selectFreshOrdinaryPracticeSlotCandidate({state,task,day,reservations:recoveryReservations,otherTasks:plan.filter(t=>t.id!==id)});
      if(candidate.eligible)plan[index]=candidate.task;
      // Legacy unapproved/unavailable topics remain on their existing route.
      // This opt-in pilot is not approval of those banks.
    }
  }
  // Explicit review pilot only; Home does not opt in until Recovery and browser QA.
  if(productionManifest&&reviewSlotPilot===true&&recoveryReservations?.ready===true){
    for(const id of ['due-review','weakness-review']){
      const index=plan.findIndex(t=>t.id===id),task=plan[index];
      if(task.masteryCheck===true)continue;
      // A genuinely due/weak approved topic may have fewer than ten concepts.
      // The legacy planner refuses that allocation before the slot pilot runs.
      // Search the narrow whitelist rather than requiring a legacy Year 9 pin.
      // Never take a topic reserved by another task or replace Day 2/7 recall.
      const topics=(id==='due-review'?manifest.year9Due:manifest.year9Standard)||[];
      const ranked=[...topics].sort((a,b)=>Number(b.topicId===task.assignedTopic)-Number(a.topicId===task.assignedTopic)||a.topicId.localeCompare(b.topicId));
      const candidates=ranked.map(e=>({entry:e,result:prepareReviewSlotCandidate({state,day,taskId:id,subject:e.subject,topicId:e.topicId,reservations:recoveryReservations,otherTasks:plan.filter(t=>t.id!==id)})})).filter(x=>x.result.eligible);
      const chosen=candidates.find(x=>x.entry.topicId===task.assignedTopic)||candidates.sort((a,b)=>new Set(b.result.task.approvedSlots.map(q=>q.family)).size-new Set(a.result.task.approvedSlots.map(q=>q.family)).size||a.entry.topicId.localeCompare(b.entry.topicId))[0];
      if(chosen){
        const {entry,result}=chosen;
        const title=(id==='due-review'?'Due Review':'Weakness Review')+' · Year 9 · '+(entry.title||entry.topicId);
        const detail=id==='due-review'?'Verified due questions; approved repetitions fill the ten practice presentations.':'Previous errors first, then related approved practice; repetitions may fill the ten presentations.';
        // Explicitly drop legacy blocked/recall metadata rather than spreading
        // a prior task across a different approved assignment.
        plan[index]=tagged({...result.task,title,detail,xp:15,assignedLabel:entry.title||entry.topicId,supplyBlocked:false},day);
      }
    }
  }
  if(singleStudentDaily){
    const ids=new Set(recoveryReservations?.ids),concepts=new Set(recoveryReservations?.concepts);
    // Standard B already rotates Year 9 subjects. The Workbook is available
    // through mixed slots only, so admit Physics alongside the legacy choices
    // after two intervening Standard B assignments, or on its first rotation.
    const recentStandardB=Object.entries(state.dailyLog||{})
      .filter(([date])=>date<day).sort(([a],[b])=>b.localeCompare(a))
      .map(([,row])=>row?.tasks?.find(task=>task.id==='y8-standard-b'&&!task.supplyBlocked))
      .filter(Boolean).slice(0,2);
    const rotatePhysics=productionManifest&&PHYSICS_WORKBOOK_ISSUANCE&&!recentStandardB.some(task=>task.assignedSubject==='physics');
    plan=plan.map(task=>{
      const physics=rotatePhysics&&task.id==='y8-standard-b'&&task.assignedSubject!=='physics'?
        issueMixedDailyTask(state,{...task,assignedSubject:'physics'},day,{ids,concepts}):null;
      let issued=mixedDailyTask(physics)?physics:issueMixedDailyTask(state,task,day,{ids,concepts,topics:recoveryReservations?.topics,freshLearning:newIssue?registerLearning:null});
      // A V2 single-topic preflight can exhaust before V3 has considered
      // its verified mixed supply. Never change an existing or started plan.
      if(newIssue&&task.supplyBlocked&&!task.assignedSubject&&task.target===20&&
         /^y8-mastery-[ab]$/.test(task.id)&&!task.masteryCheck&&!task.done&&!task.progress){
        const subjects=['biology','chemistry','physics','latin','french']
        const prior=plan.find(t=>t.id==='y8-mastery-a')?.assignedSubject
        const offset=Date.parse(day)/86400000%subjects.length
        for(let j=0;j<subjects.length;j++){
          const subject=subjects[(offset+j)%subjects.length]
          if(task.id==='y8-mastery-b'&&subject===prior)continue
          const trial=issueMixedDailyTask(state,{...task,assignedSubject:subject,assignedYear:8},day,{ids,concepts})
          if(!mixedDailyTask(trial))continue
          const part=trial.mixedDailySections[0],mode='daily-mastery'
          const entry=expandedScope(selectionScope(subject,8,mode),mode,policy)
          const slots=rotate({entry,mode,task:task.id,day,summary:new Map(),state,base:part.slots,
            learning:registerLearning,reservedTopics:recoveryReservations.topics,ids,concepts})
          if(slots.length!==20||new Set(slots.map(x=>x.family)).size!==20||
             slots.some(x=>registerLearning[x.topicId]===false||recoveryReservations.topics?.has(x.topicId)||
               ids.has(x.questionId)||concepts.has(x.conceptId)||concepts.has(x.family)))continue
          issued={...trial,mixedDailySections:[{...part,slots}],mixedSupplyReplacement:true}
          break
        }
      }
      for(const part of issued.mixedDailySections||[])for(const slot of part.slots){
        ids.add(slot.questionId);concepts.add(slot.conceptId);
      }
      return issued;
    });
  }
  // Distinct cards, fixed normal quotas, never copied completion credit.
  if(plan.length!==V3_TASK_SPEC.length||new Set(plan.map(t=>t.id)).size!==V3_TASK_SPEC.length||
    plan.reduce((n,t)=>n+t.target,0)!==V3_TARGET)throw Error('Daily V3 specification mismatch');
  if(!newIssue)return plan;
  // Existing immutable task and Recovery branches return above, before reading any exposure.
  const summary=new Map(exposureSummary(state.formalAttemptLog).map(x=>[x.questionId,x]));
  const taken=new Set(recoveryReservations.ids),covered=new Set(recoveryReservations.concepts);
  // Replacement cards have already been allocated. Reserve their immutable
  // pins before any earlier card is rotated, not after it takes those IDs.
  for(const fixed of plan)if(fixed.mixedSupplyReplacement)
    for(const part of fixed.mixedDailySections)for(const pin of part.slots){
      taken.add(pin.questionId);covered.add(pin.conceptId);covered.add(pin.family)
    }
  let good=0;for(const event of state.formalAttemptLog){if(event.subject==="french"&&event.formal===true&&event.correct===true&&event.day<day&&++good>=5)break}
  return plan.map(card=>{
   if(card.id==='latin-vocab'&&card.vocabularyBaseline&&card.vocabularyOrder==='exposure-v1'&&!card.progress&&!card.done)
    return {...card,vocabularyBaseline:{...card.vocabularyBaseline,variantPolicy:policy}};
   if(card.mixedSupplyReplacement||!mixedDailyTask(card)||card.done||card.progress||card.masteryCheck)return card;
   const mode=card.id.startsWith('y8-mastery-')?'daily-mastery':card.id==='weakness-review'?'weak':card.id==='due-review'?'due':'standard';
   const sections=card.mixedDailySections.map(part=>{
    const entry=expandedScope(selectionScope(part.subject,part.year,mode),mode,policy);
    const slots=rotate({learning:registerLearning,reservedTopics:recoveryReservations.topics,entry,mode,task:card.id,day,summary,state,base:part.slots,readyForStretch:good>=5,ids:taken,concepts:covered});
    for(const p of slots){taken.add(p.questionId);covered.add(p.conceptId);if(p.family)covered.add(p.family)}
    return {...part,slots};
   });
   return {...card,mixedDailySections:sections};
  });
}

function refreshLanguageVocabulary(state, task, day) {
  if (task.done) return task;
  if (!usesLanguageVocabulary(task)) return languageVocabularyTask(state,task,day);
  const progress = Math.max(task.progress, dailyVocabTotal(state,task.id.slice(0,-6),day).progress);
  return {...task, progress, done:progress >= task.target};
}
function refreshMixedDailyTask(state,task,day){
  if(task.done)return task;
  const result=mixedDailyEvidence(state,task,day);
  if(!result.valid)return task;
  return {...task,progress:Math.max(task.progress,result.correct),done:result.completed};
}
