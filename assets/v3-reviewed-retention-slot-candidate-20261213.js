import {heldLatinMasterySource,validateHeldLatinMasteryBank} from './v3-mastery-latin-source-candidate-20261212.js';
import {evaluateReviewedRetentionCandidate} from './v3-mastery-practice-family-candidate-20261212.js';
import {validateApprovedDailySlots,scoreApprovedDailySlots,approvedDailySlotSession} from './daily-approved-slot-evidence-20261206.js';
const londonDay=at=>{
 if(typeof at!=='string'||!Number.isFinite(Date.parse(at)))return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at)).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day].join('-');
};
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&londonDay(d+'T12:00:00Z')===d;
export const hasReviewedRetention=(state,day,id)=>id==='due-review'&&[...(state?.daily||[]),...(state?.dailyLog?.[day]?.tasks||[])].some(t=>t.id===id&&(t.approvedRetentionSlotVersion!==undefined||(t.masteryCheck===true&&String(t.href||'').includes('v3slots=1'))));
export function resolveReviewedRetention(t,day){
 if(t?.id!=='due-review'||!validDay(day)||t.planDate!==day||t.dailyV3!==true||t.masteryCheck!==true||t.approvedRetentionSlotVersion!==1||
    t.assignedYear!==8||t.assignedSubject!=='latin'||t.target!==10||t.supplyBlocked||!['check2','check7'].includes(t.retentionStage)||
    !validDay(t.retentionDue)||t.retentionDue>day)return null;
 const held=heldLatinMasterySource(t.assignedTopic);
 if(!held||!validateApprovedDailySlots({entry:held.entry,slots:t.approvedSlots,target:10}))return null;
 const slots=t.approvedSlots,ids=[...new Set(slots.map(q=>q.questionId))],map=Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId]));
 const href='/study/latin/practise?daily=1&locked=1&year=8&mode=due&task=due-review&topic='+encodeURIComponent(t.assignedTopic)+'&v3slots=1';
 if(t.href!==href||JSON.stringify(t.approvedQuestionIds)!==JSON.stringify(ids)||Object.keys(t.approvedConceptByQuestion||{}).length!==ids.length||
    ids.some(id=>t.approvedConceptByQuestion[id]!==map[id])||new Set(slots.slice(0,5).map(q=>q.family)).size!==5||
    slots.slice(0,5).some(q=>q.repeated||q.presentation!==1))return null;
 return {entry:held.entry,slots,target:10,day,taskId:t.id,mode:'due',href,reviewedRetention:true,retentionStage:t.retentionStage,retentionDue:t.retentionDue};
}
export function scopedReviewedRetention(state,day){
 if(state?.today!==day||state.dailyLog?.[day]?.date!==day)return null;
 const live=(state.daily||[]).filter(t=>t.id==='due-review'),saved=(state.dailyLog[day].tasks||[]).filter(t=>t.id==='due-review');
 if(live.length!==1||saved.length!==1)return null;
 const a=resolveReviewedRetention(live[0],day),b=resolveReviewedRetention(saved[0],day);
 if(!a||!b||a.href!==b.href||a.retentionStage!==b.retentionStage||a.retentionDue!==b.retentionDue||JSON.stringify(a.slots)!==JSON.stringify(b.slots))return null;
 const journal=(state.formalAttemptLog||[]).filter(e=>e?.day!==day||e.dailyTaskId!=='due-review'||(e.mode==='due'&&londonDay(e.at)===day&&
 typeof e.assisted==='boolean'&&typeof e.hintUsed==='boolean'&&typeof e.scaffolded==='boolean'));
 return {...a,journal};
}
export function reviewedRetentionSession({state,day,subject,search,questions}){
 const p=scopedReviewedRetention(state,day);
 if(!p||subject!=='latin'||new URLSearchParams(search).toString()!==p.href.split('?')[1]||
 !validateHeldLatinMasteryBank(p.entry.topicId,questions))return {eligible:false,reason:'invalid-reviewed-retention-receipt-or-bank',items:[]};
 return {...approvedDailySlotSession({...p,questions}),resolved:p};
}
export function reviewedRetentionScore(state,day){
 const p=scopedReviewedRetention(state,day);
 return p?scoreApprovedDailySlots(p):{valid:false,attempts:0,correct:0,completed:false,independentConcepts:0};
}
export function reconcileReviewedRetention(state,day){
 const proof=reviewedRetentionScore(state,day);
 if(!proof.valid)return null;
 const row=state.dailyLog[day],live=state.daily.find(t=>t.id==='due-review'),saved=row.tasks.find(t=>t.id==='due-review');
 if([live,saved].some(t=>Number(t.progress||0)>proof.correct||t.done===true&&!proof.completed))return null;
 const update=t=>({...t,progress:proof.correct,done:proof.completed});
 const tasks=row.tasks.map(t=>t===saved?update(t):t),done=tasks.filter(t=>t.done===true&&!t.supplyBlocked).length;
 return {daily:state.daily.map(t=>t===live?update(t):t),dailyLog:{...state.dailyLog,[day]:{...row,tasks,done,total:tasks.length,complete:done===tasks.length}}};
}
export function reviewedRetentionAcademicPatch(state,day,questions){
 if(!scopedReviewedRetention(state,day))return null;
 const task=state.daily.find(t=>t.id==='due-review');
 return evaluateReviewedRetentionCandidate({state,task,day,questions}).academicPatch||null;
}

// Protect an unfinished historical recall's approved practice supply during
// its two-day Recovery window. The current academic stage is irrelevant:
// a passed first-five recall may still have unfinished Daily presentations.
export function reservePendingReviewedRetention(state,day,reservations){
 if(reservations?.ready!==true||!(reservations.ids instanceof Set)||!(reservations.concepts instanceof Set))return reservations;
 const ids=new Set(reservations.ids),concepts=new Set(reservations.concepts);
 for(const [date,row] of Object.entries(state.dailyLog||{})){
  const age=(Date.parse(day+'T12:00:00Z')-Date.parse(date+'T12:00:00Z'))/86400000;
  if(![1,2].includes(age)||row?.date!==date||!Array.isArray(row.tasks))continue;
  const tasks=row.tasks.filter(t=>t.id==='due-review');
  if(tasks.length!==1||tasks[0].done===true)continue;
  const t=tasks[0],p=resolveReviewedRetention(t,date);
  if(!p)continue;
  const journal=(state.formalAttemptLog||[]).filter(e=>e?.day===date&&!e.recoveryFor&&
   londonDay(e.at)===date&&(e.dailyTaskId!==t.id||e.mode==='due'&&typeof e.assisted==='boolean'&&typeof e.hintUsed==='boolean'&&typeof e.scaffolded==='boolean'));
  const proof=scoreApprovedDailySlots({...p,journal});
  if(!proof.valid||proof.completed||Number(t.progress)!==proof.correct)continue;
  const families=new Set(p.entry.concepts.map(g=>g.sessionFamily||g.conceptId));
  for(const g of [p.entry,...(p.entry.reservationEntries||[])].flatMap(e=>e.concepts||[])){
   if(!families.has(g.sessionFamily||g.conceptId))continue;
   concepts.add(g.conceptId);for(const id of g.ids)ids.add(id);
  }
 }
 return {...reservations,ids,concepts};
}
