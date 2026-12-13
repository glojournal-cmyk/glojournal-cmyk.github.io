// Candidate only: extend immutable ordinary practice slots beyond Standard B.
// No production route, planner, XP, MP or Mastery integration in this stage.
import {V3_ACADEMIC_WHITELIST} from './daily-v3-approved-content-20261122.js';
const approvedPracticeRecoveryTopics=Object.freeze([...V3_ACADEMIC_WHITELIST.latin,...V3_ACADEMIC_WHITELIST.french,...V3_ACADEMIC_WHITELIST.y9]);
import {buildApprovedDailySlots,validateApprovedDailySlots,scoreApprovedDailySlots,approvedDailySlotSession} from './daily-approved-slot-evidence-20261206.js';
const SPECS=Object.freeze({'y8-standard-a':{year:8,target:10},'year9-light':{year:9,target:15}});
const formats=new Set(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation']);
const stop=reason=>({eligible:false,reason});
const dayOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const topicFor=t=>approvedPracticeRecoveryTopics.find(e=>e.academicQA==='approved'&&e.taughtVerified===true&&e.subject===t.assignedSubject&&e.topicId===t.assignedTopic&&Number(e.year)===Number(t.assignedYear));
const route=(t,entry,versioned=false)=>'/study/'+entry.subject+'/practise?daily=1&locked=1&year='+entry.year+'&mode=standard&task='+t.id+'&topic='+encodeURIComponent(entry.topicId)+(versioned?'&v3slots=1':'');
// Core AT() creates SIX starter cards, including two undated V1 vocab
// cards, before curriculum hydration. These can be sealed to today's row.
// Permit initial issuance only for a genuinely empty retired shell or the
// exact six-card V1 signature. Never bypass a dated vocabulary assignment.
const retiredShellIds=new Set(['study-session','year8-long-review','tend-garden','play-game']);
const coreShellTargets=Object.freeze({'study-session':10,'year8-long-review':15,'tend-garden':1,'play-game':1,'french-vocab':30,'latin-vocab':30});
const isEmptyStartupShell=(row,day)=>row?.date===day&&Array.isArray(row.tasks)&&
 row.tasks.length>0&&new Set(row.tasks.map(t=>t?.id)).size===row.tasks.length&&
 Number(row.total)===row.tasks.length&&Number(row.done)===0&&row.complete===false&&
 !row.recoveryFallback&&!row.replacementCreatedAt&&!row.verifiedOriginalCompletionReceipt&&
 row.tasks.every(t=>!t.dailyV3&&!t.done&&Number(t.progress)===0&&
 !t.assignedTopic&&!t.approvedSlots&&!t.verifiedCorrectIds)&&
 (row.tasks.every(t=>retiredShellIds.has(t.id))||
  (row.tasks.length===6&&row.tasks.every(t=>Object.hasOwn(coreShellTargets,t.id)&&Number(t.target)===coreShellTargets[t.id]&&
   !t.planDate&&!t.assignedSubject&&!t.assignedYear&&!t.approvedQuestionIds&&!t.languageSplit&&!t.vocabSplit&&
   (!t.id.endsWith('-vocab')||t.href==='/study/'+t.id.slice(0,-6)+'/practise?daily=1&locked=1&year=8&mode=y8vocab&task='+t.id))));
export const hasSavedAssignment=(state,day)=>state.dailyLog?.[day]!=null&&!isEmptyStartupShell(state.dailyLog[day],day);
const scope=(task,day)=>{
 const spec=SPECS[task?.id];
 if(!spec||!dayOk(day)||day<'2026-12-06'||task.dailyV3!==true||task.planDate!==day||
    Number(task.assignedYear)!==spec.year||Number(task.target)!==spec.target||
    task.masteryCheck===true||task.recoveryFallback===true||task.supplyBlocked===true)return null;
 const entry=topicFor(task);
 if(!entry||!entry.concepts?.length||!entry.concepts.every(g=>formats.has(g.format)))return null;
 return {entry,spec};
};
export function prepareOrdinaryPracticeSlotCandidate({state={},task,day,reservations,otherTasks=[]}={}){
 const context=scope(task,day);
 if(!context||state.today!==day||task.href!==route(task,context.entry))return stop('unapproved-or-invalid-scope');
 if(task.done===true||Number(task.progress||0)!==0||task.approvedSlotVersion!==undefined||
    hasSavedAssignment(state,day)||(state.daily||[]).some(t=>t.planDate===day&&t.id===task.id)||
    (state.formalAttemptLog||[]).some(e=>e.day===day&&e.dailyTaskId===task.id))return stop('existing-assignment-or-evidence');
 if(reservations?.ready!==true||!(reservations.ids instanceof Set)||!(reservations.concepts instanceof Set))return stop('reservation-unavailable');
 const ids=new Set(reservations.ids),concepts=new Set(reservations.concepts);
 for(const t of otherTasks){
  if(t.id===task.id||t.assignedTopic===task.assignedTopic||Object.values(t.languageSplit||{}).some(p=>p.topicId===task.assignedTopic))return stop('other-task-scope-conflict');
  for(const p of [t,...Object.values(t.languageSplit||{})]){
   for(const id of p.approvedQuestionIds||[])ids.add(id);
   for(const c of Object.values(p.approvedConceptByQuestion||{}))concepts.add(c);
  }
 }
 for(const e of state.formalAttemptLog||[]){
  if(e?.day!==day||e.formal!==true||e.repair===true||e.recoveryFor||!e.dailyTaskId)continue;
  if(e.questionId)ids.add(String(e.questionId).split('@')[0]);
  if(e.conceptId)concepts.add(e.conceptId);
 }
 const {entry,spec}=context;
 const slots=buildApprovedDailySlots({entry,target:spec.target,state,reservedIds:ids,reservedConcepts:concepts});
 if(!slots)return stop('no-approved-unreserved-questions');
 const result={...task,approvedSlotVersion:1,approvedReuse:slots.some(q=>q.repeated),approvedSlots:slots,
  approvedQuestionIds:[...new Set(slots.map(q=>q.questionId))],
  approvedConceptByQuestion:Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId])),
  href:route(task,entry,true),progress:0,done:false};
 return {eligible:true,task:result,independentConcepts:new Set(slots.map(q=>q.conceptId)).size};
}
export function selectFreshOrdinaryPracticeSlotCandidate(input={}){
 const direct=prepareOrdinaryPracticeSlotCandidate(input);
 if(direct.eligible)return direct;
 const {state={},task,day,reservations,otherTasks=[]}=input,spec=SPECS[task?.id];
 if(!spec||!dayOk(day)||state.today!==day||task.dailyV3!==true||task.planDate!==day||
    Number(task.assignedYear)!==spec.year||Number(task.target)!==spec.target||
    !task.assignedTopic||!task.assignedSubject||task.masteryCheck||task.recoveryFallback||task.supplyBlocked||
    task.done||Number(task.progress||0)!==0||task.approvedSlotVersion!==undefined||
    hasSavedAssignment(state,day)||(state.daily||[]).some(t=>t.planDate===day&&t.id===task.id)||
    (state.formalAttemptLog||[]).some(e=>e.day===day&&e.dailyTaskId===task.id)||
    reservations?.ready!==true)return direct;
 // A signed exact topic has priority. If unavailable, a different topic
 // is allowed only before issuance, in the SAME subject/year, on the
 // existing taught-item whitelist, with all cross-task exclusions intact.
 const historical=new Map();
 for(const [date,row] of Object.entries(state.dailyLog||{})){
  if(date>=day)continue;
  for(const t of row?.tasks||[])if(t.id===task.id&&t.assignedTopic){
   const prior=historical.get(t.assignedTopic)||'';
   if(date>prior)historical.set(t.assignedTopic,date);
  }
 }
 const choices=approvedPracticeRecoveryTopics.filter(e=>e.subject===task.assignedSubject&&Number(e.year)===spec.year&&e.topicId!==task.assignedTopic&&e.academicQA==='approved'&&e.taughtVerified===true&&e.concepts?.length&&e.concepts.every(g=>formats.has(g.format)))
  .sort((a,b)=>(historical.get(a.topicId)||'').localeCompare(historical.get(b.topicId)||'')||Math.min(b.concepts.length,spec.target)-Math.min(a.concepts.length,spec.target)||a.topicId.localeCompare(b.topicId));
 for(const entry of choices){
  const label=entry.title||entry.topicId;
  const alternate={...task,assignedTopic:entry.topicId,assignedLabel:label,title:(task.id==='year9-light'?'Year 9 Light':'Standard A')+' · '+entry.subject+' · '+label,
   detail:'Approved taught practice · same subject and year · '+spec.target+' correct; repeat presentations do not establish new concepts.',
   href:route(task,entry),progress:0,done:false};
  const result=prepareOrdinaryPracticeSlotCandidate({...input,task:alternate});
  if(result.eligible)return {...result,originalProposedTopic:task.assignedTopic};
 }
 return direct;
}
export function resolveOrdinaryPracticeSlotCandidate(task,day){
 const context=scope(task,day);
 if(!context||task.approvedSlotVersion!==1||task.href!==route(task,context.entry,true))return null;
 const {entry,spec}=context,slots=task.approvedSlots;
 if(!validateApprovedDailySlots({entry,slots,target:spec.target}))return null;
 const ids=[...new Set(slots.map(q=>q.questionId))],concepts=Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId]));
 if(JSON.stringify(task.approvedQuestionIds)!==JSON.stringify(ids)||!task.approvedConceptByQuestion||
    Object.keys(task.approvedConceptByQuestion).length!==ids.length||ids.some(id=>task.approvedConceptByQuestion[id]!==concepts[id]))return null;
 return {entry,slots,target:spec.target,day,taskId:task.id,mode:'standard',href:task.href};
}
const empty=()=>({valid:false,attempts:0,correct:0,completed:false,independentConcepts:0});
function scopedJournal(state,day,taskId){
 const journal=Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[];
 return journal.filter(e=>{
  if(e?.day!==day||e.dailyTaskId!==taskId)return true; // preserve cross-task reservation evidence
  if(e.mode!=='standard'||!Number.isFinite(Date.parse(e.at)))return false;
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(e.at)).map(x=>[x.type,x.value]));
  return [parts.year,parts.month,parts.day].join('-')===day;
 });
}
export function scoreOrdinaryPracticeSlotCandidate(state,task,day){
 const resolved=resolveOrdinaryPracticeSlotCandidate(task,day);
 if(!resolved||state.today!==day)return empty();
 return scoreApprovedDailySlots({...resolved,journal:scopedJournal(state,day,task.id)});
}
function sameAssignment(a,b,day){
 const x=resolveOrdinaryPracticeSlotCandidate(a,day),y=resolveOrdinaryPracticeSlotCandidate(b,day);
 return !!x&&!!y&&a.id===b.id&&x.href===y.href&&JSON.stringify(x.slots)===JSON.stringify(y.slots);
}
// Requires the exact persisted current-day receipt; no URL or runtime-only
// card may generate its own assignment or earn credit.
function liveScope(state,day,taskId){
 if(state?.today!==day||!Object.hasOwn(SPECS,taskId||''))return null;
 const live=(state.daily||[]).filter(t=>t.id===taskId),saved=(state.dailyLog?.[day]?.tasks||[]).filter(t=>t.id===taskId);
 if(state.dailyLog?.[day]?.date!==day||live.length!==1||saved.length!==1||!sameAssignment(live[0],saved[0],day))return null;
 return {task:live[0],saved:saved[0],resolved:resolveOrdinaryPracticeSlotCandidate(live[0],day)};
}
export function ordinaryPracticeCandidateJournal(state,day,taskId){return scopedJournal(state,day,taskId)}
export function ordinaryPracticeCandidateSession({state,day,subject,search,questions}={}){
 const params=new URLSearchParams(search),current=liveScope(state,day,params.get('task'));
 if(!current||current.resolved.entry.subject!==subject||params.toString()!==current.resolved.href.split('?')[1])return stop('invalid-saved-practice-route');
 const allowed=new Set(current.resolved.slots.map(q=>q.questionId));
 if(!Array.isArray(questions)||questions.some(q=>allowed.has(q?.id)&&!formats.has(q.format)))return stop('unsupported-practice-bank-format');
 return {...approvedDailySlotSession({...current.resolved,questions,journal:scopedJournal(state,day,current.task.id)}),resolved:current.resolved};
}
// The candidate returns a narrow patch. No reward/level mutation, no
// inferred mastery, no update if the saved receipt has been changed.
export function reconcileOrdinaryPracticeCandidate(state,day,taskId){
 const current=liveScope(state,day,taskId);
 if(!current)return null;
 const proof=scoreOrdinaryPracticeSlotCandidate(state,current.task,day);
 if(!proof.valid||[current.task,current.saved].some(t=>Number(t.progress||0)>proof.correct||t.done===true&&!proof.completed))return null;
 const update=t=>({...t,progress:proof.correct,done:proof.completed});
 const row=state.dailyLog[day],tasks=row.tasks.map(t=>t===current.saved?update(t):t);
 const done=tasks.filter(t=>t.done===true&&!t.supplyBlocked).length;
 return {daily:state.daily.map(t=>t===current.task?update(t):t),dailyLog:{...state.dailyLog,[day]:{...row,tasks,done,total:tasks.length,complete:done===tasks.length}}};
}
// Recovery can use presentation-level original credit, never the number
// of unique concept IDs. A partial historical receipt must match the
// original-day first marks exactly; no credit from later Recovery marks.
export function ordinaryPracticeCandidateRecoveryProof({state={},date,today,taskId}={}){
 if(!dayOk(date)||!dayOk(today)||![1,2].includes((Date.parse(today+'T12:00:00Z')-Date.parse(date+'T12:00:00Z'))/86400000) )return stop('outside-window');
 const row=state.dailyLog?.[date],tasks=(row?.tasks||[]).filter(t=>t.id===taskId);
 if(row?.date!==date||tasks.length!==1)return stop('missing-original-plan');
 const task=tasks[0],resolved=resolveOrdinaryPracticeSlotCandidate(task,date);
 if(!resolved)return stop('invalid-original-slot-assignment');
 const journal=scopedJournal(state,date,taskId).filter(e=>e.day===date&&!e.recoveryFor);
 const proof=scoreApprovedDailySlots({...resolved,journal});
 if(!proof.valid||Number(task.progress)!==proof.correct||Boolean(task.done)!==proof.completed)return stop('historical-evidence-mismatch');
 return {eligible:true,originalSlotVersion:1,originalAssignmentSignature:JSON.stringify([resolved.href,resolved.slots]),originalCorrect:proof.correct,originalAttempts:proof.attempts,independentConcepts:proof.independentConcepts,remainingCredit:resolved.target-proof.correct,extraItems:5,complete:proof.completed,masteryAwarded:false};
}
