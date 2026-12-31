import {reviewSlots} from './recovery-review-receipt.js';
// Dedicated pinned V3 Recovery route adapter. No writes or UI enablement.
// A quiz must use an existing persisted allocation, never V2 adaptive filler.
import {scorePinnedV3Recovery} from './daily-v3-pinned-recovery-ledger-20261206.js?runtime=a162202612310001';
import {scoreV3PracticeRecovery} from './daily-v3-practice-recovery-ledger-20261206.js?runtime=a162202612310001';
import {mixedDailyTask,partIncludesQuestion} from './daily-subject-scope-20261230.js?runtime=a162202612310001';
export function dynamicRecoveryTask(task){
 if(mixedDailyTask(task))return false;
 return task?.dailyV3===true&&(['y8-standard-a','y8-mastery-a','y8-mastery-b','year9-light'].includes(task.id)||
  (['weakness-review','due-review'].includes(task.id)&&Number(task.assignedYear)===8));
}
export const dynamicRecoveryInput=input=>dynamicRecoveryTask(input?.state?.dailyLog?.[input.date]?.tasks?.find(t=>t.id===input.taskId));
const fail=reason=>({eligible:false,reason,items:[],required:0});
const modes={'languages-standard':'standard','y8-standard-b':'standard','weakness-review':'weak','due-review':'due'};
const keys=['daily','locked','year','mode','task','topic','recover','v3recovery'];
const encode=(k,v)=>encodeURIComponent(k)+'='+encodeURIComponent(v);
const route=(date,id,part)=>'/study/'+part.subject+'/practise?'+[
 ['daily','1'],['locked','1'],['year',String(part.year)],['mode',part.mode||modes[id]],
 ['task',id],...(part.topicId?[['topic',part.topicId]]:[]),['recover',date],['v3recovery','1']
].map(([k,v])=>encode(k,v)).join('&');
function context(input){
 if(dynamicRecoveryInput(input)){
  const dynamic=scoreV3PracticeRecovery(input);
  if(!dynamic.eligible)return fail(dynamic.reason);
  const p=dynamic.record.allocation;
  return {eligible:true,score:{...dynamic,record:{...dynamic.record,scope:[{subject:p.subject,year:p.year,topicId:p.topicId,mode:p.mode}]}}};
 }
 const task=input?.state?.dailyLog?.[input.date]?.tasks?.find(t=>t.id===input.taskId);
 if(!mixedDailyTask(task)&&!Object.hasOwn(modes,input?.taskId||''))return fail('unsupported-pinned-task');
 const score=scorePinnedV3Recovery(input);
 if(!score.eligible)return fail(score.reason);
 return {eligible:true,score};
}
// Generate links for the exact persisted part; a language task may have
// two independent sections but both share one original dated allocation.
export function pinnedV3RecoveryLinks(input){
 const ctx=context(input);
 if(!ctx.eligible)return ctx;
 const {score}=ctx,{record}=score;
 const reviews=reviewSlots(record,input.pendingReviews);
 const pending=new Set(score.remainingItems.filter(slot=>!reviews.has(slot)));
 const sections=record.scope.map(part=>{
  const items=record.allocation.items.filter(q=>partIncludesQuestion(part,q));
  return {subject:part.subject,year:part.year,topicId:part.topicId,
    href:route(record.date,record.taskId,part),allocated:items.length,
    remaining:items.filter(q=>pending.has(q.slotId||q.questionId)).length};
 });
 return {eligible:true,sections,progress:score.progress,target:score.target||10,extraSubmitted:score.extraSubmitted,
   complete:score.complete,exhausted:score.exhausted&&!reviews.size,pendingReviewCount:reviews.size};
}
function parse(search){
 if(typeof search!=='string')return null;
 const parts=search.replace(/^\?/,'').split('&'),out={};
 try{
  for(const piece of parts){
   const i=piece.indexOf('=');
   if(i<1)return null;
   const k=decodeURIComponent(piece.slice(0,i).replace(/\+/g,' '));
   const v=decodeURIComponent(piece.slice(i+1).replace(/\+/g,' '));
   if(!keys.includes(k)||Object.hasOwn(out,k))return null;
   out[k]=v;
  }
 }catch{return null}
 return keys.filter(k=>k!=='topic').every(k=>Object.hasOwn(out,k))?out:null;
}
export function pinnedV3RecoverySession(input){
 const ctx=context(input);
 if(!ctx.eligible)return ctx;
 const {score}=ctx,{record}=score,q=parse(input.search);
 if(!q||q.daily!=='1'||q.locked!=='1'||q.v3recovery!=='1'||
    q.task!==record.taskId||q.recover!==record.date||q.mode!==(record.scope[0]?.mode||modes[record.taskId]))
  return fail('invalid-recovery-route');
 const part=record.scope.find(p=>p.subject===input.subject&&String(p.year)===q.year&&p.topicId===q.topic);
 if(!part)return fail('incorrect-recovery-section');
 const allocated=record.allocation.items.filter(p=>partIncludesQuestion(part,p));
 const key=p=>p.slotId||p.questionId;
 const reviews=reviewSlots(record,input.pendingReviews);
 const pending=new Set(score.remainingItems.filter(slot=>!reviews.has(slot)));
 const remaining=allocated.filter(p=>pending.has(key(p)));
 if(!remaining.length)return {...fail('section-finished'),finished:true,pendingReviewCount:reviews.size,progress:score.progress,extraSubmitted:score.extraSubmitted};
 if(!Array.isArray(input.questions))return fail('bank-not-loaded');
 const found=new Map(),allowed=new Map(remaining.map(p=>[p.questionId,p]));
 for(const item of input.questions){
  if(!item||!allowed.has(item.id))continue;
  if(found.has(item.id))return fail('ambiguous-bank-question');
  if(item.topicId!==allowed.get(item.id).topicId||item.formal===false||item._repair||item.status==='preview'||
     item.status==='disabled'||item.enabled===false||!item.answer||item.answer.reviewOnly||item.answer.practiceFeedbackOnly)
    return fail('ineligible-bank-question');
  found.set(item.id,item);
 }
 if(remaining.some(p=>!found.has(p.questionId)))return fail('approved-question-missing');
 return {eligible:true,reason:'fixed-recovery-section',date:record.date,taskId:record.taskId,
  subject:part.subject,year:part.year,topicId:part.topicId,mode:part.mode||modes[record.taskId],
  items:remaining.map(p=>({...found.get(p.questionId),slotId:key(p),repeated:p.repeated===true,_v3RecoveryPurpose:p.purpose,_v3RecoveryDate:record.date})),
  required:remaining.length,allocatedIds:allocated.map(key),
  remainingIds:remaining.map(key),progress:score.progress,extraSubmitted:score.extraSubmitted};
}
