// Explicit ordinary Daily slot assignments. This stage recognises saved
// non-science Standard B allocations only. It never issues a new plan.
import {V3_ACADEMIC_WHITELIST} from './daily-v3-approved-content-20261122.js';
import {validateApprovedDailySlots,scoreApprovedDailySlots,approvedDailySlotSession} from './daily-approved-slot-evidence-20261206.js';
export function resolveOrdinaryDailySlotTask(task,day){
 if(task?.id!=='y8-standard-b'||task.dailyV3!==true||task.planDate!==day||
   task.supplyBlocked===true||task.scienceStandardB===true||task.approvedSlotVersion!==1||
   Number(task.assignedYear)!==9||Number(task.target)!==10||!Array.isArray(task.approvedSlots))return null;
 const entry=V3_ACADEMIC_WHITELIST.y9.find(e=>e.topicId===task.assignedTopic&&e.subject===task.assignedSubject&&Number(e.year)===9);
 if(!entry||!validateApprovedDailySlots({entry,slots:task.approvedSlots,target:10}))return null;
 const ids=[...new Set(task.approvedSlots.map(q=>q.questionId))];
 const concepts=Object.fromEntries(task.approvedSlots.map(q=>[q.questionId,q.conceptId]));
 if(!Array.isArray(task.approvedQuestionIds)||JSON.stringify(task.approvedQuestionIds)!==JSON.stringify(ids)||
   !task.approvedConceptByQuestion||Object.keys(task.approvedConceptByQuestion).length!==ids.length||
   ids.some(id=>task.approvedConceptByQuestion[id]!==concepts[id]))return null;
 const href='/study/'+entry.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+encodeURIComponent(entry.topicId)+'&v3slots=1';
 if(task.href!==href)return null;
 return {entry,slots:task.approvedSlots,target:10,day,taskId:task.id,href};
}
export function ordinaryDailySlotEvidence(state,task,day){
 const resolved=resolveOrdinaryDailySlotTask(task,day);
 if(!resolved)return {attempts:0,correct:0,completed:false,valid:false,independentConcepts:0};
 return scoreApprovedDailySlots({...resolved,journal:state.formalAttemptLog||[]});
}
export function ordinaryDailySlotRoute({state,day,subject,search,questions}={}){
 const params=new URLSearchParams(search);
 const task=state?.daily?.find(t=>t.id==='y8-standard-b'&&t.planDate===day);
 const resolved=resolveOrdinaryDailySlotTask(task,day);
 if(!resolved||state.today!==day||resolved.entry.subject!==subject||
   params.toString()!==resolved.href.split('?')[1])return {eligible:false,reason:'invalid-ordinary-daily-slot-route',items:[]};
 return {...approvedDailySlotSession({...resolved,questions,journal:state.formalAttemptLog||[]}),resolved};
}

// Re-read the current saved assignment after an asynchronous journal write.
// Never replace other tasks, other dates or a concurrently changed assignment.
export function reconcileOrdinaryDailySlotState(state,day){
 const task=state?.daily?.find(t=>t.id==='y8-standard-b'&&t.planDate===day);
 const resolved=resolveOrdinaryDailySlotTask(task,day);
 if(!resolved||state.today!==day)return null;
 const proof=ordinaryDailySlotEvidence(state,task,day);
 if(!proof.valid)return null;
 const row=state.dailyLog?.[day],saved=row?.tasks?.find(t=>t.id===task.id);
 if(saved&&(!resolveOrdinaryDailySlotTask(saved,day)||JSON.stringify(saved.approvedSlots)!==JSON.stringify(task.approvedSlots)))return null;
 const updated={...task,progress:proof.correct,done:proof.completed};
 const daily=state.daily.map(t=>t===task?updated:t);
 const tasks=row?.tasks?.map(t=>t===saved?{...t,progress:proof.correct,done:proof.completed}:t);
 const history=tasks&&saved?{...state.dailyLog,[day]:{...row,tasks,done:tasks.filter(t=>t.done===true).length,total:tasks.length,complete:tasks.every(t=>t.done===true)}}:state.dailyLog;
 return {daily,dailyLog:history};
}
