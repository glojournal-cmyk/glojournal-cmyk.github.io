// Recover only original dated vocabulary evidence from existing local backup
// snapshots. Never infer a year split from a saved aggregate or import a
// complete old state over live progress. No writes in this helper.
import {evaluateV3VocabularyRecovery} from './daily-v3-recovery-evidence-candidate.js?runtime=3d252bedc0210001';
const key=e=>String(e.attemptId||[e.at,e.subject,e.questionId,e.dailyTaskId||'',e.recoveryFor||''].join(':'));
export function restoreArchivedVocabProof({state,date,today,subject,pool,snapshots}={}){
 const input={state,date,today,subject,pool},before=evaluateV3VocabularyRecovery(input);
 if(before.eligible||before.reason!=='historical-evidence-mismatch')return {restored:false,reason:before.reason};
 const taskId=subject+'-vocab',task=state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
 const existing=Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[];
 const pins=new Map(pool.map(p=>[p.questionId,p]));
 const valid=e=>{
  const pin=pins.get(String(e?.questionId||'').split('@')[0]);
  return pin&&e.day===date&&e.subject===subject&&e.dailyTaskId===taskId&&e.dailyVocab===subject&&
   e.formal===true&&!e.repair&&!e.recoveryFor&&!e.assisted&&!e.hintUsed&&!e.scaffolded&&
   e.vocabConcept===pin.concept&&e.topicId===pin.topicId&&typeof e.correct==='boolean'&&typeof e.at==='string';
 };
 const signature=e=>JSON.stringify([e.at,e.day,e.questionId,e.subject,e.dailyTaskId,e.dailyVocab,e.topicId,e.vocabConcept,e.correct,
  e.formal===true,!!e.repair,!!e.recoveryFor,!!e.assisted,!!e.hintUsed,!!e.scaffolded]);
 const seen=new Map(existing.filter(e=>e&&typeof e==='object').map(e=>[key(e),e])),added=[];
 for(const snap of Object.values(snapshots||{})){
  let data;try{data=JSON.parse(snap?.data||'null')}catch{continue}
  if(data?.app!=='lux-scholar-garden'||!data.state)continue;
  const old=data.state;
  const row=old.today===date?old.daily:old.dailyLog?.[date]?.tasks;
  if(!Array.isArray(row)||row.filter(t=>t.id===taskId).length!==1)continue;
  const t=row.find(t=>t.id===taskId);
  if(t.planDate!==date||t.dailyV3!==true||t.vocabSplit!==true||t.href!==task.href||Number(t.target)!==30||
     !Number.isFinite(Number(t.progress))||Number(t.progress)<0||Number(t.progress)>Number(task.progress))continue;
  for(const e of old.formalAttemptLog||[]){
   if(!valid(e))continue;
   const k=key(e),prior=seen.get(k);
   if(prior){if(signature(prior)!==signature(e))return {restored:false,reason:'conflicting-archived-vocab-evidence'};continue}
   seen.set(k,e);added.push(e);
  }
 }
 if(!added.length)return {restored:false,reason:'no-archived-vocab-evidence'};
 const journal=[...existing,...added].sort((a,b)=>String(a?.at||'').localeCompare(String(b?.at||'')));
 const proof=evaluateV3VocabularyRecovery({...input,state:{...state,formalAttemptLog:journal}});
 if(!proof.eligible||proof.originalCorrect!==Number(task.progress))return {restored:false,reason:'archived-vocab-evidence-incomplete'};
 return {restored:true,journal,added:added.length,proof};
}
