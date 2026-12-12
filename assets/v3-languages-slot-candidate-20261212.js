// Isolated Languages Standard 5+5 candidate; no production imports or state writes.
import {V3_ACADEMIC_WHITELIST} from './daily-v3-approved-content-20261122.js';
import {buildApprovedDailySlots,validateApprovedDailySlots,scoreApprovedDailySlots,approvedDailySlotSession} from './daily-approved-slot-evidence-20261206.js';
const subjects=['latin','french'],taskId='languages-standard';
const formats=new Set(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation']);
const entryFor=(s,id)=>V3_ACADEMIC_WHITELIST[s].find(e=>e.topicId===id&&e.year===8&&e.academicQA==='approved'&&e.taughtVerified===true&&e.concepts.every(g=>formats.has(g.format)));
const dayOf=at=>{
 if(typeof at!=='string'||!Number.isFinite(Date.parse(at)))return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at)).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day].join('-');
};
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>='2026-12-06'&&dayOf(d+'T12:00:00Z')===d;
const stop=reason=>({eligible:false,reason});
const href=p=>'/study/languages/standard/?latin='+encodeURIComponent(p.latin.topicId)+'&french='+encodeURIComponent(p.french.topicId);
export function prepareLanguagesSlotCandidate({state={},day,topicIds,reservations,otherTasks=[]}={}){
 if(!validDay(day)||state.today!==day||!topicIds||reservations?.ready!==true||
    !(reservations.ids instanceof Set)||!(reservations.concepts instanceof Set))return stop('invalid-scope-or-reservations');
 // Never replace an issued task, even if it has zero credit.
 if(state.dailyLog?.[day]!=null||(state.daily||[]).some(t=>t.id===taskId)||
    (state.formalAttemptLog||[]).some(e=>e.day===day&&e.dailyTaskId===taskId))return stop('existing-assignment');
 const ids=new Set(reservations.ids),concepts=new Set(reservations.concepts),topics=new Set();
 for(const task of otherTasks){
  if(task.id===taskId)return stop('duplicate-task');
  for(const part of [task,...Object.values(task.languageSplit||{})]){
   if(part.assignedTopic||part.topicId)topics.add(part.assignedTopic||part.topicId);
   for(const id of part.approvedQuestionIds||[])ids.add(id);
   for(const c of Object.values(part.approvedConceptByQuestion||{}))concepts.add(c);
  }
 }
 for(const e of state.formalAttemptLog||[]){
  if(e?.day!==day||e.formal!==true||e.repair||e.recoveryFor||!e.dailyTaskId)continue;
  if(e.questionId)ids.add(String(e.questionId).split('@')[0]);
  if(e.conceptId)concepts.add(e.conceptId);
 }
 const parts={};
 for(const s of subjects){
  const entry=entryFor(s,topicIds[s]);
  if(!entry||topics.has(entry.topicId))return stop('unapproved-or-reserved-topic');
  const slots=buildApprovedDailySlots({entry,target:5,state,reservedIds:ids,reservedConcepts:concepts});
  if(!slots)return stop('no-approved-unreserved-questions');
  const qids=[...new Set(slots.map(q=>q.questionId))];
  const byQuestion=Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId]));
  parts[s]={subject:s,year:8,topicId:entry.topicId,target:5,approvedSlots:slots,approvedQuestionIds:qids,approvedConceptByQuestion:byQuestion};
  for(const q of slots){ids.add(q.questionId);concepts.add(q.conceptId)}
 }
 return {eligible:true,task:{id:taskId,dailyV3:true,planDate:day,target:10,progress:0,done:false,approvedLanguageSlotVersion:1,languageSplit:parts,href:href(parts)}};
}
function resolve(task,day){
 if(!validDay(day)||task?.id!==taskId||task.dailyV3!==true||task.planDate!==day||task.target!==10||
    task.supplyBlocked||task.approvedLanguageSlotVersion!==1||!task.languageSplit)return null;
 const parts=task.languageSplit,ids=new Set(),concepts=new Set(),out={};
 if(Object.keys(parts).length!==2)return null;
 for(const s of subjects){
  const p=parts[s],entry=entryFor(s,p?.topicId);
  if(!entry||p.subject!==s||p.year!==8||p.target!==5||!validateApprovedDailySlots({entry,slots:p.approvedSlots,target:5}))return null;
  const qids=[...new Set(p.approvedSlots.map(q=>q.questionId))],map=Object.fromEntries(p.approvedSlots.map(q=>[q.questionId,q.conceptId]));
  if(JSON.stringify(p.approvedQuestionIds)!==JSON.stringify(qids)||Object.keys(p.approvedConceptByQuestion||{}).length!==qids.length||
     qids.some(id=>p.approvedConceptByQuestion[id]!==map[id]||ids.has(id)))return null;
  const cs=new Set(Object.values(map));if([...cs].some(c=>concepts.has(c)))return null;
  qids.forEach(id=>ids.add(id));cs.forEach(c=>concepts.add(c));
  out[s]={entry,slots:p.approvedSlots,target:5,day,taskId};
 }
 if(task.href!==href(parts))return null;
 return out;
}
function scope(state,day){
 if(state?.today!==day||state.dailyLog?.[day]?.date!==day)return null;
 const live=(state.daily||[]).filter(t=>t.id===taskId),saved=(state.dailyLog[day].tasks||[]).filter(t=>t.id===taskId);
 if(live.length!==1||saved.length!==1)return null;
 const a=resolve(live[0],day),b=resolve(saved[0],day);
 if(!a||!b||subjects.some(s=>JSON.stringify(a[s].slots)!==JSON.stringify(b[s].slots)))return null;
 return a;
}
function journalFor(state,day){
 return (state.formalAttemptLog||[]).filter(e=>e?.day!==day||e.dailyTaskId!==taskId||
   (e.mode==='standard'&&dayOf(e.at)===day&&e.assisted!==undefined&&e.hintUsed!==undefined&&e.scaffolded!==undefined));
}
export function scoreLanguagesSlotCandidate(state,day){
 const parts=scope(state,day);
 if(!parts)return {valid:false,progress:0,completed:false};
 const journal=journalFor(state,day),result={};
 for(const s of subjects)result[s]=scoreApprovedDailySlots({...parts[s],journal});
 if(subjects.some(s=>!result[s].valid))return {valid:false,progress:0,completed:false};
 return {valid:true,...result,progress:result.latin.correct+result.french.correct,completed:subjects.every(s=>result[s].completed)};
}
export function languagesSlotCandidateSession({state,day,subject,questions}={}){
 const parts=scope(state,day);
 if(!parts||!subjects.includes(subject))return stop('invalid-saved-assignment');
 return approvedDailySlotSession({...parts[subject],questions,journal:journalFor(state,day)});
}
