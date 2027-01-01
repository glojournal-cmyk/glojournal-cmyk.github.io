import {version as selectionPolicy} from '../policy.js';
import {savePlan,projectCompletion} from '../recovery-core.js?runtime=a168202701010001';
import * as recoveryClock from '../recovery-policy.js';
// Recovery of the released Higher Maths rotation only. No held V3.1
// source questions, grade changes, fresh Daily credits or reward awards.
import {assignment,releaseForDay,schoolDay,rotationStart} from './higher-daily-20261125.js?runtime=a168202701010001';
import {evaluateV3MathsRecovery,incorrectMathsFirstAnswers} from '../daily-v3-recovery-evidence-candidate.js?runtime=a168202701010001';
export const MATHS_RECOVERY_KEY='lux-v3-maths-recovery-plans-v1';
const fail=reason=>({eligible:false,reason,complete:false});
const dateAt=(day,n)=>new Date(Date.parse(day+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const dayOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&dateAt(d,0)===d;
const age=(a,b)=>dayOk(a)&&dayOk(b)?(Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/86400000:NaN;
const atDay=at=>typeof at==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(at)&&Number.isFinite(Date.parse(at))?schoolDay(new Date(at)):null;
const rotation=(state,date)=>rotationStart(date,state.dailyLog?.[date]?.tasks?.find(t=>t.id==='maths-daily'));
const sameIds=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===a.length&&a.every(id=>b.includes(id));
const proof=({state,date,today})=>evaluateV3MathsRecovery({state,date,today,releasedAssignment:assignment(date,rotation(state,date)),releaseId:releaseForDay(date,rotation(state,date))});
export const mathsRecoveryHref=date=>'/study/maths/higher-practice/?daily=1&recover='+encodeURIComponent(date)+'&v3recovery=1';
export const mathsMistakeReviewHref=date=>'/study/maths/higher-practice/?review='+encodeURIComponent(date);
export function mathsMistakeReview({state,date,today}){
 if(!dayOk(date))return null;
 return incorrectMathsFirstAnswers({state,date,today,releasedAssignment:assignment(date,rotation(state,date)),releaseId:releaseForDay(date,rotation(state,date))});
}
function read(storage){
 try{const raw=storage.getItem(MATHS_RECOVERY_KEY),data=raw===null?{}:JSON.parse(raw);return data&&typeof data==='object'&&!Array.isArray(data)?data:null}catch{return null}
}
const copy=x=>JSON.parse(JSON.stringify(x));
// Historical extra slots only: validate against earlier released sets, not
// tomorrow's assessment. Use the same release and exact published keys.
// At a release boundary with insufficient eligible supply, hold Recovery.
function extraPool(date,today){
 const release=releaseForDay(date),reserved=new Set();
 // Other missed dates may not have prepared their plans yet. Protect
 // their entire released sets, as well as today's and upcoming sets.
 for(let offset=-4;offset<=age(today,date)+4;offset++)
  for(const [id] of assignment(dateAt(date,offset)))reserved.add(id);
 const found=new Map();
 for(let back=1;back<=35;back++){
  const d=dateAt(date,-back);
  if(releaseForDay(d)!==release)continue;
  for(const [id,key] of assignment(d))if(!reserved.has(id)&&!found.has(id))found.set(id,{questionId:id,key,sourceDate:d});
 }
 return found;
}
function conflictingMathsPlans(record,all){
 const ids=new Set(record.assignment.map(([id])=>id));
 for(const [d,other] of Object.entries(all)){
  if(d===record.date)continue;
  if(!dayOk(d)||other?.date!==d)throw Error('invalid-maths-reservation');
  if(!recoveryClock.intersects(d,record.date))continue;
  if(!Array.isArray(other.assignment)||other.assignment.length!==10||!Array.isArray(other.extra)||![5,recoveryClock.extras(d)].includes(other.extra.length)||
   other.assignment.some(q=>!Array.isArray(q)||typeof q[0]!=='string')||
   other.extra.some(q=>typeof q?.questionId!=='string'))throw Error('invalid-maths-reservation');
  // Shared IDs on distinct verified dates are not a shared answer.
  if(other.assignment.some(([id])=>ids.has(id))&&
     ![undefined,'higher-35-20261125','five-150-20270105',selectionPolicy,'daily-final-v1','daily-final-v2','daily-final-v3'].some(start=>releaseForDay(d,start)===other.releaseId&&
       JSON.stringify(assignment(d,start))===JSON.stringify(other.assignment)))return true;
 }
 return false;
}
function validate(record,input){
 try{
  const {state,date,today}=input,original=proof({...input,state:{...state,formalAttemptLog:(state.formalAttemptLog||[]).filter(e=>e?.day===date&&!e.recoveryFor)}});
  if(!original.eligible)return original;
  if(!record||record.version!==1||record.date!==date||record.releaseId!==releaseForDay(date,rotation(state,date))||
   !recoveryClock.inWindow(record.createdOn,date,record.createdAt)||record.createdOn>today||atDay(record.createdAt)!==record.createdOn||
   JSON.stringify(record.assignment)!==JSON.stringify(assignment(date,rotation(state,date)))||
   !sameIds(record.originalQuestionIds,original.originalQuestionIds)||
   record.originalCorrect!==original.originalCorrect||
   !Array.isArray(record.extra)||![5,recoveryClock.extras(date)].includes(record.extra.length))return fail('invalid-saved-maths-plan');
 const pool=record.extra.length?extraPool(date,record.createdOn):new Map(),seen=new Set();
  for(const q of record.extra){
   const slot=q?.slotId||q?.questionId;
   const fromPool=pool.get(q?.questionId);
   const fromAssignment=record.assignment.find(item=>item[0]===q?.questionId);
   const known=fromPool&&fromPool.key===q.key&&fromPool.sourceDate===q.sourceDate||fromAssignment&&fromAssignment[1]===q.key;
   if(!known||seen.has(slot)||(seen.has(q.questionId)&&!q.repeated))return fail('invalid-saved-maths-extra');
   seen.add(slot);seen.add(q.questionId);
  }
  return {eligible:true,record:copy(record)};
 }catch{return fail('invalid-saved-maths-plan')}
}
function freshPlanReadiness(input){
 const {state={},date}=input;
 const original=proof(input);
 if(!original.eligible)return original;

 if(original.originalSubmitted===10||original.originalSubmitted-original.originalCorrect>1)
  return {...original,eligible:false,reason:'original-first-attempt-cannot-pass'};
 if((state.formalAttemptLog||[]).some(e=>e?.recoveryFor===date&&e.dailyTaskId==='maths-daily'))return fail('existing-recovery-requires-saved-plan');
 return original;
}
export function mathsRecoveryReadiness(input){
 const all=read(input.storage);
 if(!all)return fail('maths-plan-storage-unavailable');
 if(!Object.hasOwn(all,input.date))return freshPlanReadiness(input);
 const score=scoreMathsRecovery(input);
 return score.exhausted?{...score,eligible:false,reason:'original-first-attempt-cannot-pass'}:score;
}
export function prepareMathsRecovery(input={}){
 const {state={},date,today,storage,now}=input;
 if(!recoveryClock.inWindow(today,date,now)||atDay(now)!==today)return fail('outside-window');
 const all=read(storage);if(!all)return fail('maths-plan-storage-unavailable');
 if(Object.hasOwn(all,date)){
  const checked=validate(all[date],input);if(!checked.eligible)return checked;
  try{if(conflictingMathsPlans(checked.record,all))return fail('conflicting-maths-recovery-reservation')}
  catch{return fail('maths-reservation-unavailable')}
  return checked;
 }
 const p=freshPlanReadiness(input);if(!p.eligible)return p;
 const record={version:1,date,createdOn:today,createdAt:now,releaseId:releaseForDay(date,rotation(state,date)),assignment:assignment(date,rotation(state,date)),
  originalQuestionIds:p.originalQuestionIds,originalCorrect:p.originalCorrect,extra:[]};
 const checked=validate(record,input);if(!checked.eligible)return checked;
 try{if(conflictingMathsPlans(record,all))return fail('conflicting-maths-recovery-reservation')}
 catch{return fail('maths-reservation-unavailable')}
 const error=savePlan({storage,read,name:MATHS_RECOVERY_KEY,prior:all,key:date,record,error:'maths-plan'});
 if(error)return error;
 return checked;
}
export function scoreMathsRecovery(input={}){
 const {state={},date,today,storage}=input;
 if(!recoveryClock.inWindow(today,date))return fail('outside-window');
 const all=read(storage);if(!all)return fail('maths-plan-storage-unavailable');
 const checked=validate(all[date],input);if(!checked.eligible)return checked;
 const record=checked.record,p=proof(input);if(!p.eligible)return p;
 try{if(conflictingMathsPlans(record,all))return fail('conflicting-maths-recovery-reservation')}
 catch{return fail('maths-reservation-unavailable')}
 const extra=new Map(record.extra.map(q=>[q.slotId||q.questionId,q])),first=new Map(),conflicts=new Set();
 for(const e of state.formalAttemptLog||[]){
  const slot=e?.slotId||e?.questionId;
  const q=extra.get(slot)||(record.extra.filter(item=>item.questionId===e?.questionId).length===1?extra.get(record.extra.find(item=>item.questionId===e.questionId).slotId||e.questionId):null);
  if(!q||e.subject!=='maths'||e.formal!==true||!recoveryClock.inWindow(e.day,date,e.at)||e.day>today||
   atDay(e.at)!==e.day||Date.parse(e.at)<Date.parse(record.createdAt))continue;
  const slotKey=q.slotId||q.questionId;
  if(e.dailyTaskId!=='maths-daily'||e.recoveryFor!==date){conflicts.add(slotKey);continue}
  if(e.attemptId!==['maths-recovery-extra',date,slotKey].join(':')||
   e.year!==9||e.bankVersion!==record.releaseId||e.repair!==false||e.assisted!==false||e.hintUsed!==false||e.scaffolded!==false||
   !/^[A-F]$/.test(e.selectedOptionId)||e.correct!==(e.selectedOptionId===q.key))continue;
  const time=Date.parse(e.at),prior=first.get(slotKey);
  if(!prior||time<prior.time)first.set(slotKey,{time,choice:e.selectedOptionId});
  else if(time===prior.time&&prior.choice!==e.selectedOptionId)first.set(slotKey,{time,choice:null});
 }
 for(const id of conflicts)first.set(id,{choice:null,conflict:true});
 const extraSubmitted=[...first.values()].filter(q=>q.choice!==null).length;
 const remainingOriginal=p.remainingQuestionIds.map(id=>({questionId:id,key:record.assignment.find(q=>q[0]===id)[1],purpose:'original'}));
 const remainingExtra=recoveryClock.extras(date)===0?[]:record.extra.filter(q=>!first.has(q.slotId||q.questionId)).map(q=>({...q,purpose:'extra'}));
 return {...p,record,extraSubmitted,remainingItems:[...remainingOriginal,...remainingExtra],complete:p.complete&&extraSubmitted>=recoveryClock.extras(date),
  exhausted:remainingOriginal.length+remainingExtra.length===0&&!(p.complete&&extraSubmitted>=recoveryClock.extras(date))};
}
export function mathsRecoveryAnswer(input,questionId,choice,now){
 const score=scoreMathsRecovery(input),q=score.remainingItems?.[0];
 if(!score.eligible||!q||q.questionId!==questionId||!['A','B','C','D','E','F'].includes(choice)||
   atDay(now)!==input.today||Date.parse(now)<Date.parse(score.record.createdAt))throw Error('Recovery answer or date no longer valid');
 const slot=q.slotId&&q.slotId!==questionId?q.slotId:questionId;
 return {attemptId:[q.purpose==='extra'?'maths-recovery-extra':'maths-recovery',input.date,slot].join(':'),
  questionId,...(slot===questionId?{}:{slotId:slot}),selectedOptionId:choice,correct:choice===q.key,at:now,day:input.today,subject:'maths',year:9,dailyTaskId:'maths-daily',
  bankVersion:score.record.releaseId,formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,recoveryFor:input.date};
}
export function reconcileMathsRecoveryHistory({state={},history=state.dailyLog,today,storage}={}){
 if(!dayOk(today)||!history)return history;
 const all=read(storage);if(!all)return history;
 let next=history;
 for(const date of Object.keys(all)){
  if(!dayOk(date)||age(today,date)<1)continue;
  const row=next[date],task=row?.tasks?.find(t=>t.id==='maths-daily');
  if(!task||task.done===true)continue;
  const last=recoveryClock.lastDay(date),result=scoreMathsRecovery({state:{...state,dailyLog:next},date,today:today<last?today:last,storage});
  if(!result.eligible||!result.complete)continue;
  next=projectCompletion(next,date,'maths-daily',result,{target:10,original:result.originalCorrect,
   correct:result.correct-result.originalCorrect,split:{v3RecoveryMathsCorrect:result.correct,
   detail:result.correct+'/10 first answers correct · recovered on original date'}});
 }
 return next;
}
