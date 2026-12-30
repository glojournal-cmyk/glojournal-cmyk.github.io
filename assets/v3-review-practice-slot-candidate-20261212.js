const londonFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'});
import {hasSavedAssignment} from './daily-v3-ordinary-practice-slot-candidate-20261207.js?runtime=a131202612300001';
// Isolated Year 9 ordinary review candidate. Never imports or alters Mastery state.
// Year 8 Day 2/7 and legacy review remain on their original path.
import {V3_ACADEMIC_WHITELIST} from './academic-registry.js?runtime=a131202612300001';
import {validateApprovedDailySlots,scoreApprovedDailySlots,approvedDailySlotSession} from './daily-approved-slot-evidence-20261206.js?runtime=a131202612300001';
const modes=Object.freeze({'weakness-review':'weak','due-review':'due'});
const formats=new Set(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation']);
const stop=reason=>({eligible:false,reason});
const family=g=>g.sessionFamily||g.conceptId;
const londonDay=at=>{
 if(typeof at!=='string'||!Number.isFinite(Date.parse(at)))return null;
 const p=Object.fromEntries(londonFormatter.formatToParts(new Date(at)).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day].join('-');
};
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&londonDay(d+'T12:00:00Z')===d;
const entries=V3_ACADEMIC_WHITELIST.y9.filter(e=>e.year===9&&e.academicQA==='approved'&&e.taughtVerified===true);
const entryFor=(subject,topicId)=>entries.find(e=>e.subject===subject&&e.topicId===topicId);
const href=(e,id)=>'/study/'+e.subject+'/practise?daily=1&locked=1&year=9&mode='+modes[id]+'&task='+id+'&topic='+encodeURIComponent(e.topicId)+'&v3slots=1';
const pendingRecall=(state,day)=>Object.values(state.topicStats||{}).some(t=>['check2','check7'].includes(t?.masteryV2?.stage)&&validDay(t.masteryV2.due)&&t.masteryV2.due<=day);
function latestIndependentFirst(state,day,entry){
 const first=new Map(),latest=new Map();
 for(const e of state.formalAttemptLog||[]){
  if(!e||e.subject!==entry.subject||e.topicId!==entry.topicId||Number(e.year)!==9||
     e.formal!==true||e.repair||e.recoveryFor||e.assisted!==false||e.hintUsed!==false||e.scaffolded!==false||
     typeof e.correct!=='boolean'||typeof e.questionId!=='string'||e.day>=day||
     !validDay(e.day)||londonDay(e.at)!==e.day)continue;
  const key=e.day+'|'+e.questionId,old=first.get(key);
  if(!old||e.at<old.at)first.set(key,e);
 }
 for(const e of first.values()){
  const old=latest.get(e.questionId);
  if(!old||e.day>old.day)latest.set(e.questionId,e);
 }
 return latest;
}
export function prepareReviewSlotCandidate({state={},day,taskId,subject,topicId,reservations,otherTasks=[]}={}){
 if(!Object.hasOwn(modes,taskId||'')||!validDay(day)||day<'2026-12-06'||state.today!==day||
    reservations?.ready!==true||!(reservations.ids instanceof Set)||!(reservations.concepts instanceof Set))return stop('invalid-scope-or-reservations');
 if(hasSavedAssignment(state,day)||(state.daily||[]).some(t=>t.id===taskId&&(!t.planDate||t.planDate===day))||
    (state.formalAttemptLog||[]).some(e=>e?.day===day&&e.dailyTaskId===taskId))return stop('existing-assignment');
 if(taskId==='due-review'&&pendingRecall(state,day))return stop('year8-retention-priority');
 const entry=entryFor(subject,topicId);
 if(!entry)return stop('unapproved-topic');
 const ids=new Set(reservations.ids),concepts=new Set(reservations.concepts);
 for(const t of otherTasks){
  if(t.id===taskId)return stop('duplicate-task');
  for(const p of [t,...Object.values(t.languageSplit||{})]){
   if((p.assignedTopic||p.topicId)===topicId)return stop('reserved-topic');
   for(const id of p.approvedQuestionIds||[])ids.add(id);
   for(const c of Object.values(p.approvedConceptByQuestion||{}))concepts.add(c);
  }
 }
 for(const e of state.formalAttemptLog||[]){
  if(e?.day!==day||e.formal!==true||e.repair||e.recoveryFor||!e.dailyTaskId)continue;
  if(e.questionId)ids.add(String(e.questionId).split('@')[0]);
  if(e.conceptId)concepts.add(e.conceptId);
 }
 const blocked=new Set(entry.concepts.filter(g=>concepts.has(g.conceptId)||g.ids.some(id=>ids.has(id)||ids.has(g.originalById?.[id]))).map(family));
 const latest=latestIndependentFirst(state,day,entry);
 const rows=[],used=new Set();
 for(const g of entry.concepts){
  if(!formats.has(g.format)||blocked.has(family(g))||!g.ids.length||g.ids.some(id=>used.has(id)))continue;
  const eligible=g.ids.filter(id=>taskId==='due-review'?validDay(state.reviews?.[id]?.due)&&state.reviews[id].due<=day:latest.get(id)?.correct===false);
  if(taskId==='due-review'&&!eligible.length)continue;
  const questionId=eligible[0]||g.ids[0];
  rows.push({questionId,conceptId:g.conceptId,family:family(g),subject,year:9,topicId,priority:eligible.length>0});
  g.ids.forEach(id=>used.add(id));
 }
 if(!rows.some(q=>q.priority))return stop('no-verified-review-evidence');
 const ordered=rows.sort((a,b)=>Number(b.priority)-Number(a.priority)||a.questionId.localeCompare(b.questionId));
 const distinct=[],families=new Set();
 for(const q of ordered){if(families.has(q.family))continue;families.add(q.family);distinct.push(q);if(distinct.length===10)break;}
 const slots=[],uses=new Map();
 for(let i=0;i<10;i++){
  const q=distinct[i%distinct.length],n=(uses.get(q.questionId)||0)+1;uses.set(q.questionId,n);
  const {priority,...item}=q;
  slots.push({...item,slotId:n===1?q.questionId:q.questionId+'#'+n,presentation:n,repeated:n>1});
 }
 if(!validateApprovedDailySlots({entry,slots,target:10}))return stop('invalid-slot-allocation');
 return {eligible:true,task:{id:taskId,dailyV3:true,planDate:day,assignedYear:9,assignedSubject:subject,assignedTopic:topicId,target:10,
  masteryCheck:false,progress:0,done:false,approvedReviewSlotVersion:1,approvedSlots:slots,approvedQuestionIds:[...uses.keys()],
  approvedConceptByQuestion:Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId])),href:href(entry,taskId)}};
}
export function resolveReviewSlotCandidate(t,day){
 const entry=entryFor(t?.assignedSubject,t?.assignedTopic);
 if(!entry||!Object.hasOwn(modes,t.id)||!validDay(day)||t.planDate!==day||t.dailyV3!==true||t.assignedYear!==9||
    t.target!==10||(t.masteryCheck!==undefined&&t.masteryCheck!==false)||t.supplyBlocked||t.approvedReviewSlotVersion!==1||t.href!==href(entry,t.id)||
    !validateApprovedDailySlots({entry,slots:t.approvedSlots,target:10}))return null;
 const ids=[...new Set(t.approvedSlots.map(q=>q.questionId))],map=Object.fromEntries(t.approvedSlots.map(q=>[q.questionId,q.conceptId]));
 if(JSON.stringify(t.approvedQuestionIds)!==JSON.stringify(ids)||Object.keys(t.approvedConceptByQuestion||{}).length!==ids.length||
    ids.some(id=>t.approvedConceptByQuestion[id]!==map[id]))return null;
 return {entry,slots:t.approvedSlots,target:10,day,taskId:t.id,href:t.href,mode:modes[t.id]};
}
export function scopedReviewSlotCandidate(state,day,taskId){
 if(state?.today!==day||state.dailyLog?.[day]?.date!==day)return null;
 const live=(state.daily||[]).filter(t=>t.id===taskId),saved=(state.dailyLog[day].tasks||[]).filter(t=>t.id===taskId);
 if(live.length!==1||saved.length!==1)return null;
 const a=resolveReviewSlotCandidate(live[0],day),b=resolveReviewSlotCandidate(saved[0],day);
 if(!a||!b||JSON.stringify(a.slots)!==JSON.stringify(b.slots))return null;
 const journal=(state.formalAttemptLog||[]).filter(e=>e?.day!==day||e.dailyTaskId!==taskId||
   (e.mode===modes[taskId]&&londonDay(e.at)===day&&typeof e.assisted==='boolean'&&typeof e.hintUsed==='boolean'&&typeof e.scaffolded==='boolean'));
 return {...a,journal};
}
export function scoreReviewSlotCandidate(state,day,taskId){
 const p=scopedReviewSlotCandidate(state,day,taskId);
 return p?scoreApprovedDailySlots(p):{valid:false,attempts:0,correct:0,completed:false,independentConcepts:0};
}
export function reviewSlotCandidateSession({state,day,taskId,subject,questions}={}){
 const p=scopedReviewSlotCandidate(state,day,taskId);
 if(!p||p.entry.subject!==subject)return stop('invalid-saved-assignment');
 return approvedDailySlotSession({...p,questions});
}

export function reconcileReviewSlotCandidate(state,day,taskId){
 const p=scopedReviewSlotCandidate(state,day,taskId);
 if(!p)return null;
 const proof=scoreApprovedDailySlots(p);
 const live=state.daily.find(t=>t.id===taskId),row=state.dailyLog[day],saved=row.tasks.find(t=>t.id===taskId);
 if(!proof.valid||[live,saved].some(t=>Number(t.progress||0)>proof.correct||t.done===true&&!proof.completed))return null;
 const update=t=>({...t,progress:proof.correct,done:proof.completed});
 const tasks=row.tasks.map(t=>t===saved?update(t):t),done=tasks.filter(t=>t.done===true&&!t.supplyBlocked).length;
 return {daily:state.daily.map(t=>t===live?update(t):t),dailyLog:{...state.dailyLog,[day]:{...row,tasks,done,total:tasks.length,complete:done===tasks.length}}};
}
