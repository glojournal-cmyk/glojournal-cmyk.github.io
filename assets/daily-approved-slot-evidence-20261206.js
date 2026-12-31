import {historyForTask,appendIndexed} from './formal-history-date-index-20261228.js?runtime=a155202612310001';
const londonFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'});
// Pure helpers for explicit, immutable Daily repetition allocations.
// Not yet connected to the ordinary Daily planner, player or reward code.
// Only the caller's trusted approved topic may supply questions.
import {summariseQuestionAttempts} from './approved-repetition-20261206.js?runtime=a155202612310001';
import {DAILY_ELIGIBILITY_VERSION,reviewedDailyQuestion} from './daily-eligibility-20261230.js';
import {validPhysicsResponse} from './physics-stage9c.js?runtime=a155202612310001';
const valid=x=>typeof x==='string'&&x.length>0;
const base=x=>String(x||'').split('@')[0];
const scope=(a,b)=>a.subject===b.subject&&Number(a.year)===Number(b.year)&&a.topicId===b.topicId;
function reservedFamilies(entry,ids,concepts){
 const families=new Set();
 for(const g of [entry,...(entry.reservationEntries||[])].flatMap(e=>e.concepts||[])){
  if(!g||!Array.isArray(g.ids))continue;
  if(concepts.has(g.conceptId)||g.ids.some(id=>ids.has(id)||ids.has(g.originalById?.[id])))families.add(g.sessionFamily||g.conceptId);
 }
 return families;
}
const mixed=entry=>entry?.eligibilityVersion===DAILY_ELIGIBILITY_VERSION;
const validEntry=entry=>entry?.academicQA==='approved'&&valid(entry.subject)&&[8,9].includes(Number(entry.year))&&
 Array.isArray(entry.concepts)&&(mixed(entry)||(entry.taughtVerified===true&&valid(entry.topicId)));
function candidates({entry,state={},mode,reservedIds=[],reservedConcepts=[]}={}){
 if(!validEntry(entry))return [];
 const counts=new Map(summariseQuestionAttempts(state.formalAttemptLog).map(x=>[x.questionId,x.attempts]));
 const ids=new Set(reservedIds),concepts=new Set(reservedConcepts),used=new Set(),groups=new Set(),rows=[];
 const blockedFamilies=reservedFamilies(entry,ids,concepts);
 for(const g of entry.concepts){
  if(!valid(g?.conceptId)||groups.has(g.conceptId)||(!mixed(entry)&&(concepts.has(g.conceptId)||blockedFamilies.has(g.sessionFamily||g.conceptId)))||!Array.isArray(g.ids)||!g.ids.length||g.ids.some(id=>!valid(id)||used.has(id)||(!mixed(entry)&&(ids.has(id)||ids.has(g.originalById?.[id]))))||new Set(g.ids).size!==g.ids.length)continue;
  groups.add(g.conceptId);
  const attempts=id=>Math.max(counts.get(id)||0,Number(state.seenCorrect?.[id])||0);
  const priority=id=>{
   if(!mixed(entry))return attempts(id);
   const review=state.reviews?.[id];
   const preferred=mode==='due'?review?.due&&review.due<=state.today:mode==='weak'&&review?.wrong===true;
   return Number(!preferred)*20+Number(ids.has(id)||blockedFamilies.has(g.sessionFamily||g.conceptId))*30+Math.min(attempts(id),15);
  };
  const selected=[...g.ids].sort((a,b)=>priority(a)-priority(b)||a.localeCompare(b))[0];
  for(const id of g.ids)used.add(id);
  rows.push({questionId:selected,conceptId:g.conceptId,family:g.sessionFamily||g.conceptId,subject:entry.subject,year:Number(entry.year),topicId:mixed(entry)?g.topicId:entry.topicId,attempts:priority(selected)});
 }
 return rows;
}
export function buildApprovedDailySlots(input={}){
 const {entry,target}=input;
 if(!Number.isInteger(target)||target<1||target>200)return null;
 const preferred=candidates(input),rows=preferred.length?preferred:candidates({...input,reservedIds:[],reservedConcepts:[]});
 if(!rows.length)return null;
 // First use as many distinct semantic families as possible. Then fill
 // only from the same approved topic. Avoid adjacent repeats if possible.
 const ranked=[...rows].sort((a,b)=>a.attempts-b.attempts||a.questionId.localeCompare(b.questionId));
 const first=[],families=new Set();
 const topics=new Set();
 const diverse=mixed(entry)?[...ranked.filter(q=>{if(topics.has(q.topicId))return false;topics.add(q.topicId);return true;}),...ranked]:ranked;
 for(const q of diverse){if(families.has(q.family))continue;families.add(q.family);first.push(q);if(first.length===target)break;}
 if(input.distinct&&first.length!==target)return null;
 const slots=first.map(q=>({...q,slotId:q.questionId,presentation:1,repeated:false}));
 const uses=new Map(slots.map(q=>[q.questionId,1]));
 const rest=target-slots.length;
 for(let i=0;i<rest;i++){
  const last=slots.at(-1)?.questionId;
  const sorted=[...ranked].sort((a,b)=>(a.attempts+(uses.get(a.questionId)||0))-(b.attempts+(uses.get(b.questionId)||0))||a.questionId.localeCompare(b.questionId));
  const q=sorted.find(x=>x.questionId!==last)||sorted[0];
  const n=(uses.get(q.questionId)||0)+1;uses.set(q.questionId,n);
  slots.push({...q,slotId:n===1?q.questionId:q.questionId+'#'+n,presentation:n,repeated:n>1});
 }
 return slots.map(({attempts,...q})=>q);
}
export function validateApprovedDailySlots({entry,slots,target}={}){
 if(!Number.isInteger(target)||target<1||target>200||!Array.isArray(slots)||slots.length!==target||!validEntry(entry))return false;
 const seen=new Map(),keys=new Set();
 for(const q of slots){
  if(!q||q.subject!==entry.subject||Number(q.year)!==Number(entry.year)||(!mixed(entry)&&q.topicId!==entry.topicId)||
    !valid(q.topicId)||!valid(q.questionId)||!valid(q.conceptId)||!valid(q.slotId)||keys.has(q.slotId))return false;
  const group=entry.concepts.find(g=>g.conceptId===q.conceptId&&g.ids?.includes(q.questionId)&&(!mixed(entry)||g.topicId===q.topicId));
  if(!group||q.family!==(group.sessionFamily||group.conceptId))return false;
  const n=(seen.get(q.questionId)||0)+1;
  if(q.presentation!==n||q.repeated!==(n>1)||q.slotId!==(n===1?q.questionId:q.questionId+'#'+n))return false;
  seen.set(q.questionId,n);keys.add(q.slotId);
 }
 return true;
}
// Rendering adapter: reject partial or ambiguous bank loads and stale scope.
export function approvedDailySlotSession({entry,slots,target,day,taskId,mode,questions,journal=[]}={}){
 const {score,rounds}=scoreWithRounds({entry,slots,target,day,taskId,mode,journal});
 const stop=reason=>({eligible:false,reason,items:[]});
 if(!score.valid||!Array.isArray(questions))return stop('invalid-assignment-or-bank');
 const allowed=new Map(slots.map(q=>[q.questionId,q])),bank=new Map();
 for(const q of questions){
  if(!q||!allowed.has(q.id))continue;
  const pin=allowed.get(q.id);
  const concept=q._reviewedScienceDaily?q._eligibilityConceptId:q.conceptId;
  if(bank.has(q.id)||q.topicId!==pin.topicId||!reviewedDailyQuestion(q)||(mixed(entry)&&concept!==pin.conceptId))return stop('invalid-approved-bank-item');
  bank.set(q.id,q);
 }
 if([...allowed.keys()].some(id=>!bank.has(id)))return stop('approved-question-missing');
 const {all,first}=rounds;
 const items=all.filter(q=>!first.has(q.slotId)).map(q=>({...bank.get(q.questionId),slotId:q.slotId,presentation:q.presentation,repeated:q.repeated}));
 return {eligible:true,items,remaining:items.length,score};
}
function markedDailySlots({entry,slots,day,taskId,mode,journal,after=-1}){
 const pins=new Map(slots.map(q=>[q.slotId,q])),first=new Map(),seenAttempts=new Set();
 let lastIndex=after;
 for(const [index,e] of journal.entries()){
  if(e?.day!==day||e.dailyTaskId!==taskId||e.formal!==true||e.repair===true||e.recoveryFor||typeof e.correct!=='boolean'||!valid(e.attemptId)||seenAttempts.has(e.attemptId))continue;
  if(mixed(entry)&&(e.mode!==mode||e.assisted!==false||e.hintUsed!==false||e.scaffolded!==false))continue;
  // An attempt already present before this round opened cannot be replayed
  // later to obtain credit for a slot that had not yet been allocated.
  seenAttempts.add(e.attemptId);
  if(index<=after)continue;
  const q=pins.get(e.slotId);
  if(!q||e.attemptId!==['v3-daily-slot',day,taskId,q.slotId].join(':')||!scope(e,q)||e.questionId!==q.questionId)continue;
  if(!first.has(q.slotId)){
   first.set(q.slotId,e.correct===true&&!e.assisted&&!e.hintUsed&&!e.scaffolded);
   lastIndex=index;
  }
 }
 return {first,lastIndex};
}
// The initial assignment never changes. A completed round's wrong first
// marks deterministically authorise exactly one new presentation each.
// Never expose a new round until all earlier slots have a real first mark.
// Reload derives the same sequence from the protected journal.
function deriveDailySlotRounds({entry,slots,day,taskId,mode,journal}){
 const all=[...slots],uses=new Map();
 for(const q of all)uses.set(q.questionId,Math.max(uses.get(q.questionId)||0,q.presentation));
 let round=[...slots];
 const initial=markedDailySlots({entry,slots:round,day,taskId,mode,journal});
 const first=new Map(initial.first);let lastIndex=initial.lastIndex;
 // Each finished round requires new distinct attempt IDs. This bound is
 // based on evidence length, not a cap on the learner's permitted retries.
 for(let step=0;step<=journal.length;step++){
  if(round.some(q=>!first.has(q.slotId)))break;
  const wrong=round.filter(q=>first.get(q.slotId)===false);
  if(!wrong.length)break;
  const next=[];
  for(const q of wrong){
   const n=(uses.get(q.questionId)||0)+1;uses.set(q.questionId,n);
   next.push({...q,slotId:q.questionId+'#'+n,presentation:n,repeated:true});
  }
  all.push(...next);
  round=next;
  const marks=markedDailySlots({entry,slots:round,day,taskId,mode,journal,after:lastIndex});
  for(const [id,correct] of marks.first)first.set(id,correct);
  lastIndex=marks.lastIndex;
 }
 return {all,first};
}
export function scoreApprovedDailySlots(input={}){return scoreWithRounds(input).score}
function scoreWithRounds({entry,slots,target,day,taskId,mode,journal=[]}){
 const empty={valid:false,attempts:0,correct:0,completed:false,independentConcepts:0};
 if(!valid(day)||!valid(taskId)||!validateApprovedDailySlots({entry,slots,target}))return {score:empty};
 const scoped=historyForTask(journal,day,taskId);
 const rounds=deriveDailySlotRounds({entry,slots,day,taskId,mode,journal:scoped});
 const {all,first}=rounds;
 const correct=[...first.values()].filter(Boolean).length;
 const families=new Set(all.filter(q=>first.get(q.slotId)===true).map(q=>q.family));
 return {rounds,score:{valid:true,attempts:first.size,correct,completed:correct===target,independentConcepts:families.size,
  ...(mode==='daily-mastery'?{creditedFamilies:[...families].sort()}: {})}};
}

// Submit bridge. The caller must supply a currently trusted topic and persisted
// allocation; no fabricated answer, progress or rewards are written here.
export async function submitApprovedDailySlot({entry,slots,target,day,taskId,questions,journal=[],slotId,answer,now,markQuestion,saveFirstAnswer,mode='standard'}={}){
 const fail=reason=>({saved:false,reason});
 const session=approvedDailySlotSession({entry,slots,target,day,taskId,mode,questions,journal});
 const q=session.items[0];
 if(!session.eligible||!q||q.slotId!==slotId||!(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation'].includes(q.format)||((entry?.scienceStandardB===true||q._reviewedScienceDaily===true)&&q?.format==='calculation'&&q.answer?.mode==='numeric'&&Number.isFinite(q.answer.value))))return fail('not-next-approved-slot');
 if(typeof answer!=='string'||!answer.trim()||(q.format==='mc_single'&&!q.options?.includes(answer))||
    !validPhysicsResponse(q,answer))return fail('invalid-answer');
 if(typeof now!=='string'||!Number.isFinite(Date.parse(now)))return fail('invalid-answer-time');
 const dateParts=Object.fromEntries(londonFormatter.formatToParts(new Date(now)).map(x=>[x.type,x.value]));
 if([dateParts.year,dateParts.month,dateParts.day].join('-')!==day)return fail('answer-date-changed');
 let mark;try{mark=markQuestion(q,answer,entry.subject,{})}catch{return fail('marking-failed')}
 if(typeof mark?.ok!=='boolean')return fail('invalid-mark');
 if(q.physicsFields&&(!Number.isInteger(mark.score)||mark.score<0||mark.score>q.stimulus.marks||
    mark.total!==q.stimulus.marks||mark.ok!==(mark.score===mark.total)))return fail('invalid-mark');
 const proposed={at:now,day,attemptId:['v3-daily-slot',day,taskId,slotId].join(':'),questionId:q.id,slotId,subject:entry.subject,year:Number(entry.year),topicId:q.topicId,mode,format:q.format,dailyTaskId:taskId,formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,correct:mark.ok,
  ...(q.physicsFields?{marksEarned:mark.score,marksPossible:mark.total}:{})};
 let saved;try{saved=await saveFirstAnswer(proposed)}catch{return fail('answer-not-durably-saved')}
 if(!saved||['attemptId','day','dailyTaskId','slotId','questionId','subject','year','topicId','mode','format','formal','repair','assisted','hintUsed','scaffolded'].some(k=>saved[k]!==proposed[k])||saved.recoveryFor||typeof saved.correct!=='boolean')return fail('saved-answer-scope-mismatch');
 const next=journal.some(e=>e.attemptId===saved.attemptId)?journal:appendIndexed(journal,[saved]);
 const isFirst=saved.at===proposed.at&&saved.correct===proposed.correct&&
  saved.marksEarned===proposed.marksEarned&&saved.marksPossible===proposed.marksPossible;
 return {saved:true,reason:isFirst?'marked':'already-marked',entry:saved,journal:next,
  score:scoreApprovedDailySlots({entry,slots,target,day,taskId,mode,journal:next})};
}
