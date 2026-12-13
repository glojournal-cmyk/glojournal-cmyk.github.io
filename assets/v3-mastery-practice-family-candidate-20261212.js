import {heldLatinMasterySource,LATIN_MASTERY_RESERVATION_ALIASES,validateHeldLatinMasteryBank} from './v3-mastery-latin-source-candidate-20261212.js';
import {V3_ACADEMIC_WHITELIST} from './daily-v3-approved-content-20261122.js';
import {canAssignVerifiedYear8Mastery} from './year8-mastery-source-capacity-20261103.js';
import {hasSavedAssignment} from './daily-v3-ordinary-practice-slot-candidate-20261207.js';
import {buildApprovedDailySlots} from './daily-approved-slot-evidence-20261206.js';
// Review-only candidate. No planner, storage, rewards or live route imports.
// Daily presentation credit is distinct from a first independent assessment.
import {scoreApprovedDailySlots,validateApprovedDailySlots,approvedDailySlotSession} from './daily-approved-slot-evidence-20261206.js';
import {independentRecallFormats} from './mastery-v2-20261018.js';
const taskIds=new Set(['y8-mastery-a','y8-mastery-b']);
const empty=()=>({valid:false,attempts:0,correct:0,completed:false,independentConcepts:0});
const londonDay=at=>{
 if(typeof at!=='string'||!Number.isFinite(Date.parse(at)))return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at)).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day].join('-');
};
export function evaluateMasteryPracticeCandidate({entry,slots,day,taskId,journal=[],reviewedFamilies}={}){
 const pending=reason=>({eligible:false,passed:false,reason,attempted:0,correct:0,independentCorrect:0});
 const result=(daily,assessment)=>({daily,assessment});
 if(!taskIds.has(taskId)||Number(entry?.year)!==8||typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||londonDay(day+'T12:00:00Z')!==day||!Array.isArray(journal)||
   !validateApprovedDailySlots({entry,slots,target:20}))return result(empty(),pending('invalid-assignment'));
 // Keep cross-task records for the common scorer's reservation checks.
 // Own records must be exact-mode and original London date.
 const scoped=journal.filter(e=>e?.day!==day||e.dailyTaskId!==taskId||
   (e.mode==='mastery'&&londonDay(e.at)===day&&typeof e.assisted==='boolean'&&typeof e.hintUsed==='boolean'&&typeof e.scaffolded==='boolean'));
 const daily=scoreApprovedDailySlots({entry,slots,target:20,day,taskId,journal:scoped});
 if(!daily.valid)return result(daily,pending('invalid-daily-proof'));
 // This mapping must come from a separately reviewed question-level
 // manifest. Never infer academic independence from raw concept IDs or
 // from a topic's aggregate capacity. No map => Daily practice only.
 if(reviewedFamilies?.academicQA!=='approved'||reviewedFamilies.topicId!==entry.topicId||
    reviewedFamilies.subject!==entry.subject||Number(reviewedFamilies.year)!==8||
    !reviewedFamilies.byQuestion||typeof reviewedFamilies.byQuestion!=='object')
   return result(daily,pending('family-map-unavailable'));
 const byQuestion=reviewedFamilies.byQuestion;
 for(const q of slots){
  const g=entry.concepts.find(g=>g.conceptId===q.conceptId&&g.ids?.includes(q.questionId));
  const approved=Object.hasOwn(byQuestion,q.questionId)?byQuestion[q.questionId]:null;
  if(!approved||typeof approved.family!=='string'||!approved.family.trim()||approved.family!==q.family||
     approved.format!==g?.format)return result(daily,pending('family-map-mismatch'));
 }
 // The original first assessment needs twenty distinct reviewed families.
 // Repetition rounds can fill Daily quota but can never repair this set.
 if(new Set(slots.map(q=>byQuestion[q.questionId].family)).size!==20||
    slots.some(q=>q.presentation!==1||q.repeated))
   return result(daily,pending('insufficient-distinct-families'));
 let attempted=0,correct=0,independentCorrect=0;
 for(const q of slots){
  const expected=['v3-daily-slot',day,taskId,q.slotId].join(':');
  const matches=journal.filter(e=>e?.attemptId===expected);
  if(matches.length!==1)continue;
  const e=matches[0];
  if(!scoped.includes(e)||e.day!==day||e.dailyTaskId!==taskId||e.formal!==true||e.repair||e.recoveryFor||typeof e.correct!=='boolean')continue;
  if(!e||e.slotId!==q.slotId||e.questionId!==q.questionId||e.subject!==q.subject||
     Number(e.year)!==Number(q.year)||e.topicId!==q.topicId||e.format!==byQuestion[q.questionId].format||
     e.assisted!==false||e.hintUsed!==false||e.scaffolded!==false)continue;
  // Reuse common slot validation/reservation logic, including conflicts
  // with other Daily tasks. Ignore all retry events in this proof.
  const proof=scoreApprovedDailySlots({entry,slots:[q],target:1,day,taskId,journal:scoped.filter(x=>x?.day!==day||x.dailyTaskId!==taskId||x.attemptId===expected)});
  if(!proof.valid||proof.attempts!==1)continue;
  attempted++;
  if(e.correct&&proof.correct===1){correct++;if(independentRecallFormats.has(e.format))independentCorrect++;}
 }
 return result(daily,{eligible:true,passed:attempted===20&&correct>=17&&independentCorrect>=3,
   reason:attempted<20?'incomplete-independent-assessment':correct<17||independentCorrect<3?'threshold-not-met':'passed',
   attempted,correct,independentCorrect});
}

/** Held candidate: exact legacy Mastery topic, approved taught items only.
 * Existing aggregate capacity does not authorize unseen items or certification.
 * No production dispatch; no automatic stage, XP, MP or retention updates. */
export function prepareMasteryDailyPracticeCandidate({state={},task,day,reservations,otherTasks=[],heldLatinPilot=false}={}){
 const stop=reason=>({eligible:false,reason});
 if(!taskIds.has(task?.id)||state.today!==day||londonDay(day+'T12:00:00Z')!==day||day<'2026-12-06'||
    task.dailyV3!==true||task.planDate!==day||Number(task.assignedYear)!==8||Number(task.target)!==20||
    task.masteryCheck===true||task.recoveryFallback||task.supplyBlocked||task.done||Number(task.progress||0)!==0||
    task.approvedMasteryPracticeVersion!==undefined||hasSavedAssignment(state,day)||
    (state.daily||[]).some(t=>t.id===task.id&&(!t.planDate||t.planDate===day))||
    (state.formalAttemptLog||[]).some(e=>e.day===day&&e.dailyTaskId===task.id))return stop('invalid-or-issued-assignment');
 if(!canAssignVerifiedYear8Mastery(task.assignedTopic))return stop('unverified-mastery-capacity');
 if(reservations?.ready!==true||!(reservations.ids instanceof Set)||!(reservations.concepts instanceof Set))return stop('reservation-unavailable');
 const held=heldLatinPilot===true&&task.assignedSubject==='latin'?heldLatinMasterySource(task.assignedTopic):null;
 const entry=held?.entry||[...V3_ACADEMIC_WHITELIST.latin,...V3_ACADEMIC_WHITELIST.french].find(e=>e.year===8&&e.subject===task.assignedSubject&&e.topicId===task.assignedTopic&&e.academicQA==='approved'&&e.taughtVerified===true);
 if(!entry)return stop('question-level-approval-unavailable');
 const ids=new Set(reservations.ids),concepts=new Set(reservations.concepts);
 for(const t of otherTasks){
  if(t.id===task.id)return stop('duplicate-task');
  for(const p of [t,...Object.values(t.languageSplit||{})]){
   if((p.assignedTopic||p.topicId)===entry.topicId)return stop('other-task-topic-conflict');
   // An unpinned legacy sibling assignment may choose any variant from
   // its topic. Reserve its entire lexical pool before making new slots.
   if(held&&!p.approvedQuestionIds?.length){
    const aliases=LATIN_MASTERY_RESERVATION_ALIASES.find(a=>a.topicId===(p.assignedTopic||p.topicId));
    for(const g of aliases?.concepts||[]){concepts.add(g.conceptId);for(const id of g.ids)ids.add(id);}
   }
   for(const id of p.approvedQuestionIds||[])ids.add(id);
   for(const c of Object.values(p.approvedConceptByQuestion||{}))concepts.add(c);
  }
 }
 for(const e of state.formalAttemptLog||[]){
  if(e?.day!==day||e.formal!==true||e.repair||e.recoveryFor||!e.dailyTaskId)continue;
  if(e.questionId)ids.add(String(e.questionId).split('@')[0]);
  if(e.conceptId)concepts.add(e.conceptId);
 }
 const slots=buildApprovedDailySlots({entry,target:20,state,reservedIds:ids,reservedConcepts:concepts});
 if(!slots)return stop('no-approved-unreserved-questions');
 const distinct=new Set(slots.map(q=>q.family)).size;
 const assessmentAuthorized=!!held&&distinct===20&&slots.every(q=>!q.repeated&&q.presentation===1);
 return {eligible:true,entry,slots,practiceOnly:!assessmentAuthorized,assessmentAuthorized,reviewedFamilies:held?.reviewedFamilies,task:{
  ...task,approvedMasteryPracticeVersion:1,approvedSlots:slots,masteryPracticeOnly:!assessmentAuthorized,approvedQuestionIds:[...new Set(slots.map(q=>q.questionId))],
  approvedConceptByQuestion:Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId])),
  href:'/study/'+entry.subject+'/practise?daily=1&locked=1&year=8&mode=mastery&task='+task.id+'&topic='+encodeURIComponent(entry.topicId)+'&v3slots=1'
 }};
}

// Reserve the whole independently reviewed source of unfinished versioned
// Mastery tasks before issuing tomorrow's slots. A later Recovery plan needs
// approved supply; do not consume it via a new fixed slot on the same family.
export function reservePendingMasteryRecovery(state,day,reservations){
 if(reservations?.ready!==true||!(reservations.ids instanceof Set)||!(reservations.concepts instanceof Set))return reservations;
 const ids=new Set(reservations.ids),concepts=new Set(reservations.concepts);
 for(const [date,row] of Object.entries(state.dailyLog||{})){
  const days=(Date.parse(day+'T12:00:00Z')-Date.parse(date+'T12:00:00Z'))/86400000;
  if(![1,2].includes(days)||row?.date!==date||!Array.isArray(row.tasks))continue;
  for(const task of row.tasks){
   if(task.approvedMasteryPracticeVersion!==1||task.done===true||row.tasks.filter(t=>t.id===task.id).length!==1)continue;
   const p=resolveMasteryPracticeSlotTask(task,date);
   if(!p)continue;
   const journal=masteryPracticeJournal(state,date,task.id).filter(e=>e?.day===date&&!e.recoveryFor);
   const proof=scoreApprovedDailySlots({...p,journal});
   if(!proof.valid||proof.completed||Number(task.progress)!==proof.correct)continue;
   for(const g of p.entry.concepts){concepts.add(g.conceptId);for(const id of g.ids)ids.add(id);}
  }
 }
 return {...reservations,ids,concepts};
}
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&londonDay(d+'T12:00:00Z')===d;
export function resolveMasteryPracticeSlotTask(t,day){
 if(!taskIds.has(t?.id)||!validDay(day)||day<'2026-12-06'||t.planDate!==day||t.dailyV3!==true||
    t.assignedYear!==8||t.target!==20||t.supplyBlocked===true||t.masteryCheck===true||t.recoveryFallback||
    t.approvedMasteryPracticeVersion!==1)return null;
 const held=t.assignedSubject==='latin'?heldLatinMasterySource(t.assignedTopic):null;
 const entry=held?.entry||V3_ACADEMIC_WHITELIST.french.find(e=>e.subject===t.assignedSubject&&e.topicId===t.assignedTopic&&e.year===8&&e.academicQA==='approved'&&e.taughtVerified===true);
 if(!entry||!canAssignVerifiedYear8Mastery(entry.topicId)||!validateApprovedDailySlots({entry,slots:t.approvedSlots,target:20}))return null;
 const slots=t.approvedSlots,ids=[...new Set(slots.map(q=>q.questionId))],map=Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId]));
 const practiceOnly=!held||new Set(slots.map(q=>q.family)).size!==20||slots.some(q=>q.repeated||q.presentation!==1);
 const href='/study/'+entry.subject+'/practise?daily=1&locked=1&year=8&mode=mastery&task='+t.id+'&topic='+encodeURIComponent(entry.topicId)+'&v3slots=1';
 if(t.masteryPracticeOnly!==practiceOnly||t.href!==href||JSON.stringify(t.approvedQuestionIds)!==JSON.stringify(ids)||
    Object.keys(t.approvedConceptByQuestion||{}).length!==ids.length||ids.some(id=>t.approvedConceptByQuestion[id]!==map[id]))return null;
 return {entry,slots,target:20,day,taskId:t.id,mode:'mastery',href,practiceOnly,reviewedFamilies:held?.reviewedFamilies};
}
export function masteryPracticeJournal(state,day,taskId){
 return (state.formalAttemptLog||[]).filter(e=>e?.day!==day||e.dailyTaskId!==taskId||
 (e.mode==='mastery'&&londonDay(e.at)===day&&typeof e.assisted==='boolean'&&typeof e.hintUsed==='boolean'&&typeof e.scaffolded==='boolean'));
}
export function scopedMasteryPracticeSlotTask(state,day,taskId){
 if(state?.today!==day||state.dailyLog?.[day]?.date!==day)return null;
 const live=(state.daily||[]).filter(t=>t.id===taskId),saved=(state.dailyLog[day].tasks||[]).filter(t=>t.id===taskId);
 if(live.length!==1||saved.length!==1)return null;
 const a=resolveMasteryPracticeSlotTask(live[0],day),b=resolveMasteryPracticeSlotTask(saved[0],day);
 if(!a||!b||a.href!==b.href||a.practiceOnly!==b.practiceOnly||JSON.stringify(a.slots)!==JSON.stringify(b.slots))return null;
 return {...a,journal:masteryPracticeJournal(state,day,taskId)};
}
export function scoreMasteryPracticeSlotTask(state,day,taskId){
 const p=scopedMasteryPracticeSlotTask(state,day,taskId);
 return p?evaluateMasteryPracticeCandidate({...p,journal:state.formalAttemptLog||[]}):{daily:empty(),assessment:{eligible:false,passed:false}};
}
export function masteryPracticeSlotSession({state,day,subject,search,questions}={}){
 const params=new URLSearchParams(search),p=scopedMasteryPracticeSlotTask(state,day,params.get('task'));
 if(!p||p.entry.subject!==subject||params.toString()!==p.href.split('?')[1])return {eligible:false,reason:'invalid-mastery-saved-route',items:[]};
 if(p.entry.subject==='latin'&&!validateHeldLatinMasteryBank(p.entry.topicId,questions))return {eligible:false,reason:'reviewed-mastery-bank-changed',items:[]};
 return {...approvedDailySlotSession({...p,questions}),resolved:p};
}
export function reconcileMasteryPracticeSlotTask(state,day,taskId){
 const p=scopedMasteryPracticeSlotTask(state,day,taskId);
 if(!p)return null;
 const proof=scoreMasteryPracticeSlotTask(state,day,taskId).daily;
 const row=state.dailyLog[day],live=state.daily.find(t=>t.id===taskId),saved=row.tasks.find(t=>t.id===taskId);
 if(!proof.valid||[live,saved].some(t=>Number(t.progress||0)>proof.correct||t.done===true&&!proof.completed))return null;
 const update=t=>({...t,progress:proof.correct,done:proof.completed});
 const tasks=row.tasks.map(t=>t===saved?update(t):t),done=tasks.filter(t=>t.done===true&&!t.supplyBlocked).length;
 // Academic proof is deliberately NOT applied to topicStats here.
 return {daily:state.daily.map(t=>t===live?update(t):t),dailyLog:{...state.dailyLog,[day]:{...row,tasks,done,total:tasks.length,complete:done===tasks.length}}};
}

// Separate, idempotent academic transition. Only an original same-day,
// bank-verified, twenty-family first assessment can start Day 2 retention.
// This never reads Recovery credit or Daily completion as a pass.
export function masteryPracticeAcademicPatch(state,day,taskId,questions){
 const p=scopedMasteryPracticeSlotTask(state,day,taskId);
 if(!p||p.practiceOnly||p.entry.subject!=='latin'||!validateHeldLatinMasteryBank(p.entry.topicId,questions))return null;
 const proof=evaluateMasteryPracticeCandidate({...p,journal:state.formalAttemptLog||[]}).assessment;
 if(!proof.passed||proof.attempted!==20||proof.correct<17||proof.independentCorrect<3)return null;
 const topic=p.entry.topicId,prior=state.topicStats?.[topic]||{},current=prior.masteryV2||{};
 if(prior.state==='mastered'||!['learning','needs-reinforcement'].includes(current.stage||'learning')||
    current.passedMasteryAt===day)return null;
 // Retain the existing legacy round evidence rather than silently
 // discarding a genuinely in-progress legacy assessment.
 if(Array.isArray(current.attempts)&&current.attempts.length)return null;
 const due=new Date(Date.parse(day+'T12:00:00Z')+2*86400000).toISOString().slice(0,10);
 return {topicStats:{...(state.topicStats||{}),[topic]:{...prior,masteryRule:2,masteryV2:{
  stage:'check2',attempts:[],passedMasteryAt:day,passedMasteryTarget:20,due,checks:[]
 }}}};
}
