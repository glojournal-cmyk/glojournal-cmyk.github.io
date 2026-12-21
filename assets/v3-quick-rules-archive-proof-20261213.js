// Recover missing original Quick Rules marks from genuine local backups only.
import {planV3PracticeRecovery,approvedPracticeRecoveryTopics} from './daily-v3-practice-recovery-plan-20261206.js?runtime=26de9916b0ce0101';
const key=e=>String(e.attemptId||[e.at,e.subject,e.questionId,e.dailyTaskId||'',e.recoveryFor||''].join(':'));
const signature=e=>JSON.stringify([e.at,e.day,e.questionId,e.subject,Number(e.year),e.dailyTaskId,e.topicId,e.mode,e.correct,e.formal===true,!!e.repair,!!e.recoveryFor,!!e.assisted,!!e.hintUsed,!!e.scaffolded]);
const stop=reason=>({restored:false,reason});
export function restoreArchivedQuickRulesProof({state,date,today,taskId,snapshots}={}){
 const args={state,date,today,taskId};
 const before=planV3PracticeRecovery(args);
 if(before.eligible||!['historical-evidence-mismatch','historical-concept-mismatch'].includes(before.reason))return stop(before.reason);
 const task=state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
 if(taskId!=='weakness-review'||task?.assignedTopic!=='fr-y8-s01-quick-rules'||task.assignedSubject!=='french'||Number(task.assignedYear)!==8||task.approvedSlotVersion!==undefined||task.approvedReviewSlotVersion!==undefined)return stop('unsupported-archive-task');
 const entry=approvedPracticeRecoveryTopics.find(e=>e.subject==='french'&&Number(e.year)===8&&e.topicId===task.assignedTopic);
 const ids=new Set(entry?.concepts.flatMap(g=>g.ids)||[]);
 const valid=e=>e&&e.day===date&&e.subject==='french'&&Number(e.year)===8&&e.dailyTaskId===taskId&&e.topicId===task.assignedTopic&&e.mode==='weak'&&e.formal===true&&!e.repair&&!e.recoveryFor&&!e.assisted&&!e.hintUsed&&!e.scaffolded&&typeof e.correct==='boolean'&&typeof e.at==='string'&&ids.has(String(e.questionId||'').split('@')[0]);
 const existing=Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[];
 const seen=new Map(),added=[];
 for(const e of existing.filter(x=>x&&typeof x==='object')){
  const k=key(e),prior=seen.get(k);
  if(prior&&(valid(prior)||valid(e))&&signature(prior)!==signature(e))return stop('conflicting-archived-evidence');
  seen.set(k,e);
 }
 for(const snap of Object.values(snapshots||{})){
  let data;try{data=JSON.parse(snap?.data||'null')}catch{continue}
  if(data?.app!=='lux-scholar-garden'||!data.state)continue;
  const old=data.state,row=old.today===date?old.daily:old.dailyLog?.[date]?.tasks;
  if(!Array.isArray(row)||row.filter(t=>t.id===taskId).length!==1)continue;
  const t=row.find(t=>t.id===taskId);
  if(t.dailyV3!==true||t.planDate!==date||t.href!==task.href||t.assignedTopic!==task.assignedTopic||t.assignedSubject!==task.assignedSubject||Number(t.assignedYear)!==8||Number(t.target)!==Number(task.target)||t.approvedSlotVersion!==undefined||t.approvedReviewSlotVersion!==undefined||!Number.isInteger(Number(t.progress))||Number(t.progress)<0||Number(t.progress)>Number(task.progress))continue;
  for(const e of old.formalAttemptLog||[]){
   if(!valid(e))continue;
   const k=key(e),prior=seen.get(k);
   if(prior){if(signature(prior)!==signature(e))return stop('conflicting-archived-evidence');continue}
   seen.set(k,e);added.push(e);
  }
 }
 if(!added.length)return stop('no-archived-evidence');
 const journal=[...existing,...added].sort((a,b)=>String(a?.at||'').localeCompare(String(b?.at||'')));
 const proof=planV3PracticeRecovery({...args,state:{...state,formalAttemptLog:journal}});
 if(!proof.eligible||proof.originalCorrect!==Number(task.progress))return stop('archived-evidence-incomplete');
 return {restored:true,journal,added:added.length,proof};
}
