import {pendingRecoveryReview,recoveryReviewMark} from './recovery-review-receipt.js';
import {london} from './recovery-policy.js';

// These keys are persisted in historical plans. Never include the retry time.
export const planKey=(day,scope)=>day+'|'+scope;
export const slotKey=q=>q.slotId||q.questionId||q.id;
export const recoveryAttempt=(date,taskId,slot)=>['v3-pinned-recovery',date,taskId,slot].join(':');
export const fail=reason=>({eligible:false,reason,complete:false});
export function savePlan({storage,read,name,prior,key,record,error,quota=true}){
 try{
  // The route holds the plan lock. Detect stale callers before writing too.
  const payload=JSON.stringify({...prior,[key]:record});
  if(JSON.stringify(read(storage))!==JSON.stringify(prior))return fail('plan-changed-reopen');
  storage.setItem(name,payload);
  if(storage.getItem(name)!==payload)return fail(error+'-write-not-verified');
  return null;
 }catch(e){
  return {...fail(error+'-write-failed'),...(quota?{quotaExceeded:['QuotaExceededError','NS_ERROR_DOM_QUOTA_REACHED'].includes(e?.name)}:{})};
 }
}

// Scorers own subject-specific quotas. This is the only projection of a
// completed language, pinned or ordinary Recovery task onto a dated row.
export function projectCompletion(history,date,taskId,score,{target,original,correct,split}){
 const row=history?.[date];
 if(!score?.eligible||!score.complete||!Array.isArray(row?.tasks))return history;
 const matches=row.tasks.filter(t=>t.id===taskId);
 if(matches.length!==1||matches[0].done===true||matches[0].supplyBlocked||Number(matches[0].target)!==target)return history;
 const tasks=row.tasks.map(t=>t.id===taskId?{...t,progress:target,done:true,recovered:true,
  v3RecoveryCompleted:true,v3RecoveryOriginalCorrect:original,v3RecoveryCorrect:correct,
  v3RecoveryExtraSubmitted:score.extraSubmitted,...split}:t);
 const done=tasks.filter(t=>!t.supplyBlocked&&(t.done===true||
   t.id!=='maths-daily'&&Number(t.target)>0&&Number(t.progress)>=Number(t.target))).length;
 return {...history,[date]:{...row,tasks,done,total:tasks.length,complete:done===tasks.length}};
}

const rejected=reason=>({saved:false,reason});
const identity=['attemptId','questionId','subject','year','topicId','vocabConcept','mode',
 'dailyTaskId','recoveryFor','formal','repair','assisted','hintUsed','scaffolded'];
// Never return a second credit. The durable insert wins even if a different
// answer was submitted by another tab or state projection needs reopening.
export async function submitRecovery({store,input,q,answer,now,createdAt,taskId,subject,scope={},markQuestion,
 saveFirstAnswer,mergeEvidence,score,reconcile}){
 const {date,today}=input;
 if(q?.answer?.reviewRule&&(q.formal===false||q.enabled===false||['disabled','preview'].includes(q.status)))
  return rejected('ineligible-bank-question');
 if(typeof answer!=='string'||!answer.trim()||(q.format==='mc_single'&&!q.options?.includes(answer)))return rejected('invalid-answer');
 if(typeof now!=='string'||!Number.isFinite(Date.parse(now))||Date.parse(now)<Date.parse(createdAt))return rejected('invalid-answer-time');
 if(london(new Date(now))!==today)return rejected('answer-date-changed');
 let mark;
 try{mark=markQuestion(q,answer,subject,{})}catch{return rejected('marking-failed')}
 const rubric=q.answer?.reviewRule;
 const withhold=mark?.manual===true&&!!rubric;
 if(mark?.manual&&!withhold)return rejected('marking-failed');
 if(rubric&&(!Number.isInteger(mark?.score)||mark.score<0||mark.score>rubric.total||
    mark.total!==rubric.total||mark.ok!==(!withhold&&mark.score===mark.total)))return rejected('invalid-mark');
 if(typeof mark?.ok!=='boolean')return rejected('invalid-mark');
 if(q.physicsFields&&(!Number.isInteger(mark.score)||mark.score<0||mark.score>q.stimulus.marks||
    mark.total!==q.stimulus.marks||mark.ok!==(mark.score===mark.total)))return rejected('invalid-mark');
 const proposed={at:now,day:today,attemptId:recoveryAttempt(date,taskId,scope.slotId||q.id),
  ...(rubric?{rubricVersion:rubric.version,marksPossible:mark.total}:{}),
  ...(q.physicsFields?{marksEarned:mark.score,marksPossible:mark.total}:{}),
  ...(withhold?{reviewStatus:'pending',response:answer,reviewPrompt:q.prompt}:rubric?{marksEarned:mark.score}:{}),
  questionId:q.id,correct:withhold?null:mark.ok,subject,...scope,format:q.format,dailyTaskId:taskId,recoveryFor:date,
  formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false};
 if(withhold&&!pendingRecoveryReview(proposed))return rejected('invalid-review-receipt');
 let saved;
 try{saved=await saveFirstAnswer(proposed)}catch{return rejected('answer-not-durably-saved')}
 if(!saved||identity.some(k=>saved[k]!==proposed[k])||slotKey(saved)!==slotKey(proposed)||
    saved.dailyVocab)return rejected('saved-answer-scope-mismatch');
 if(pendingRecoveryReview(saved)&&!saved.adultGrade)return {saved:true,reason:'pending-review',complete:false,receipt:saved};
 if(saved.adultGrade)saved=recoveryReviewMark(saved);
 if(typeof saved?.correct!=='boolean')return rejected('saved-answer-scope-mismatch');
 try{
  const live=store.getState(),journal=mergeEvidence(live.formalAttemptLog,[saved]);
  const next={...input,state:{...live,formalAttemptLog:journal}};
  const result=score(next),history=reconcile({...next,history:live.dailyLog});
  publishProgress(store,live,{formalAttemptLog:journal,dailyLog:history});
  const same=saved.at===now&&saved.correct===mark.ok&&(!rubric||
   (saved.marksEarned===mark.score&&saved.marksPossible===mark.total&&saved.rubricVersion===rubric.version));
  return {saved:true,reason:same?'marked':'already-marked',correct:saved.correct,feedback:same?mark:null,
   ...(scope.vocabConcept?{older:result.older,newer:result.newer}:{}),
   progress:result.eligible?result.progress:null,extraSubmitted:result.eligible?result.extraSubmitted:null,
   complete:history?.[date]?.tasks?.find(t=>t.id===taskId)?.v3RecoveryCompleted===true};
 }catch{return {saved:true,reason:'journal-saved-reopen-required',feedback:null,correct:saved.correct}}
}

// One synchronous owner of incremental Daily and Recovery projections.
// Restoring a complete checkpoint uses a separate verified migration path.
// Always validate the snapshot from which a projection was computed.
const progressFields=['today','daily','dailyLog','formalAttemptLog','recoveryTaskByDay',
 'recoveryVocabByDay','dailyCurriculumEvidenceByDay','dailyVocabByDay'];
export function publishProgress(store,expected,delta){
 const live=store.getState();
 if(!expected||progressFields.some(k=>live[k]!==expected[k]))
  throw Error('Recovery evidence changed. Reopen to reconcile.');
 const patch={};
 for(const [key,value] of Object.entries(delta)){
  if(value===expected[key])continue;
  if(live[key]!==expected[key])throw Error('Progress changed. Reopen to reconcile.');
  patch[key]=value;
 }
 if(!Object.keys(patch).length)return false;
 const codec=globalThis.__luxPrimaryProgressCodec
 if(codec?.commitProjection){
  const stable=patch.formalAttemptLog?.at(-1)?.attemptId||'reconcile:'+String(expected.today)
  codec.commitProjection(stable,live,()=>store.setState(patch))
 }else store.setState(patch);
 return true;
}
// Existing consumers retain the named export, never a second writer.
export {publishProgress as publishRecovery};
