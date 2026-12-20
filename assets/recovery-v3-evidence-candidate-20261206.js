// Candidate pure Recovery V3 scorer. Not connected to production.
// The caller must supply a trusted, immutable academically reviewed recovery
// plan and durable marked answer records, never arbitrary client declarations.
const DAY=86400000;
const london=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function parts(ms){return Object.fromEntries(london.formatToParts(new Date(ms)).map(p=>[p.type,p.value]));}
function londonDay(ms){const p=parts(ms);return p.year+'-'+p.month+'-'+p.day;}
function validDay(day){return typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day+'T00:00:00Z'))&&new Date(day+'T00:00:00Z').toISOString().slice(0,10)===day;}
function midnight(day){
 const utc=Date.parse(day+'T00:00:00Z');
 let ms=utc;
 for(let i=0;i<3;i++){const p=parts(ms);const local=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);ms+=utc-local;}
 return ms;
}
// Policy candidate: exactly 48 elapsed hours after the missed London day ends.
// Historical receipts can be reconstructed later, but only from in-window events.
export function recoveryWindow(date){
 if(!validDay(date))return null;
 const next=new Date(Date.parse(date+'T00:00:00Z')+DAY).toISOString().slice(0,10);
 const opensAt=midnight(next);
 return {opensAt,closesAt:opensAt+2*DAY};
}
export function recoveryOpen(date,instant=new Date()){
 const w=recoveryWindow(date),ms=new Date(instant).getTime();
 return !!w&&ms>=w.opensAt&&ms<w.closesAt;
}
const taskIds=new Set(['french-vocab','latin-vocab','languages-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light','maths-daily']);
export const EXTRA_ID='recovery-extra-five';
const string=x=>typeof x==='string'&&x.trim().length>0;
const subjects=new Set(['french','latin','biology','chemistry','physics','maths']);
const invalid=reason=>({valid:false,reason,complete:false,slots:{}});
// Slots can represent a task or a quota (e.g. French 5 + Latin 5).
// Each has a unique id, actual taskId, requiredCorrect and approved question
// descriptors. Maths additionally requires submitted count and exact option keys.
// No synthetic plan or guessed approval is created here.
export function scoreRecoveryEvidence(plan,records=[]){
 if(!plan||plan.version!==3||!validDay(plan.date)||!Array.isArray(plan.slots)||!plan.slots.length||!Array.isArray(plan.originalCorrectConceptIds)||!Array.isArray(records))return invalid('invalid-plan');
 if(!plan.originalCorrectConceptIds.every(string))return invalid('invalid-original-evidence');
 const original=new Set(plan.originalCorrectConceptIds),ids=new Map(),concepts=new Set(),slotIds=new Set();
 let extra=0,ordinary=0;
 for(const slot of plan.slots){
  if(!slot||!string(slot.id)||slotIds.has(slot.id)||!(taskIds.has(slot.taskId)||slot.taskId===EXTRA_ID)||!Number.isInteger(slot.requiredCorrect)||slot.requiredCorrect<1||!Array.isArray(slot.questions)||slot.questions.length<slot.requiredCorrect)return invalid('invalid-slot');
  slotIds.add(slot.id);
  if(slot.taskId===EXTRA_ID){extra++;if(slot.requiredCorrect!==5||slot.requiredSubmitted!=null)return invalid('invalid-extra-five');}else ordinary++;
  if(slot.taskId==='maths-daily'){
   if(slot.requiredCorrect!==9||slot.requiredSubmitted!==10||slot.questions.length!==10)return invalid('invalid-maths-quota');
  }else if(slot.requiredSubmitted!=null)return invalid('unexpected-submission-quota');
  for(const q of slot.questions){
   if(!q||!string(q.questionId)||q.questionId.includes('@')||!string(q.conceptId)||ids.has(q.questionId)||concepts.has(q.conceptId)||original.has(q.conceptId)||!subjects.has(q.subject)||![8,9].includes(q.year)||!string(q.topicId))return invalid('invalid-or-repeated-question');
   if(slot.taskId==='maths-daily'&&(q.subject!=='maths'||q.year!==9||!['A','B','C','D','E','F'].includes(q.correctOptionId)))return invalid('invalid-maths-key');
   ids.set(q.questionId,{q,slot});concepts.add(q.conceptId);
  }
 }
 if(extra!==1||ordinary<1)return invalid('missing-task-or-extra-five');
 const first=new Map(),window=recoveryWindow(plan.date);
 for(const r of records){
  if(!r||!string(r.questionId)||r.recoveryFor!==plan.date||r.formal!==true||r.repair===true||typeof r.correct!=='boolean')continue;
  const id=r.questionId.split('@')[0],entry=ids.get(id);if(!entry)continue;
  const {q,slot}=entry,ms=Date.parse(r.at);
  if(!Number.isFinite(ms)||ms<window.opensAt||ms>=window.closesAt||r.day!==londonDay(ms)||r.dailyTaskId!==slot.taskId||r.subject!==q.subject||Number(r.year)!==q.year||r.topicId!==q.topicId)continue;
  let correct=r.correct===true&&r.assisted!==true&&r.hintUsed!==true&&r.scaffolded!==true;
  const submitted=slot.taskId!=='maths-daily'||(['A','B','C','D','E','F'].includes(r.selectedOptionId)&&r.correct===(r.selectedOptionId===q.correctOptionId));
  if(slot.taskId==='maths-daily')correct=correct&&submitted&&r.selectedOptionId===q.correctOptionId;
  const previous=first.get(id);
  if(!previous||ms<previous.ms)first.set(id,{ms,correct,submitted});
  else if(ms===previous.ms&&(previous.correct!==correct||previous.submitted!==submitted))first.set(id,{ms,correct:false,submitted:false});
 }
 const results=Object.create(null);
 for(const slot of plan.slots){
  const answers=slot.questions.map(q=>first.get(q.questionId)).filter(Boolean);
  const correct=answers.filter(a=>a.correct).length,submitted=answers.filter(a=>a.submitted).length;
  results[slot.id]={taskId:slot.taskId,correct,submitted,requiredCorrect:slot.requiredCorrect,complete:correct>=slot.requiredCorrect&&submitted>=(slot.requiredSubmitted||0)};
 }
 return {valid:true,complete:Object.values(results).every(r=>r.complete),slots:results};
}
