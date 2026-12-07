// Candidate only: extend immutable ordinary practice slots beyond Standard B.
// No production route, planner, XP, MP or Mastery integration in this stage.
import {approvedPracticeRecoveryTopics} from './daily-v3-practice-recovery-plan-20261206.js';
import {buildApprovedDailySlots,validateApprovedDailySlots,scoreApprovedDailySlots} from './daily-approved-slot-evidence-20261206.js';
const SPECS=Object.freeze({'y8-standard-a':{year:8,target:10},'year9-light':{year:9,target:15}});
const formats=new Set(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation']);
const stop=reason=>({eligible:false,reason});
const dayOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const topicFor=t=>approvedPracticeRecoveryTopics.find(e=>e.academicQA==='approved'&&e.taughtVerified===true&&e.subject===t.assignedSubject&&e.topicId===t.assignedTopic&&Number(e.year)===Number(t.assignedYear));
const route=(t,entry,versioned=false)=>'/study/'+entry.subject+'/practise?daily=1&locked=1&year='+entry.year+'&mode=standard&task='+t.id+'&topic='+encodeURIComponent(entry.topicId)+(versioned?'&v3slots=1':'');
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
    state.dailyLog?.[day]||(state.daily||[]).some(t=>t.planDate===day&&t.id===task.id)||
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
export function scoreOrdinaryPracticeSlotCandidate(state,task,day){
 const resolved=resolveOrdinaryPracticeSlotCandidate(task,day);
 if(!resolved||state.today!==day)return {valid:false,attempts:0,correct:0,completed:false,independentConcepts:0};
 return scoreApprovedDailySlots({...resolved,journal:state.formalAttemptLog||[]});
}
