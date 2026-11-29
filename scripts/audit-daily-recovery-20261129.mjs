// Read-only diagnostic for a locally exported Scholar progress backup.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const core=new Set(['latin-vocab','french-vocab','latin-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light']);
const obsolete=new Set(['mistake-review','study-session','adaptive-focus','year8-long-review','y8-practise','y8-mastery','tend-garden','play-game']);
const base=id=>String(id).split('@')[0];
const valid=a=>a?.questionId&&a.correct===true&&a.formal!==false&&!a.repair;
export function auditRecovery(state){
 const findings=[];
 const entries=Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[];
 const dates=new Set([...Object.keys(state.dailyLog||{}),...Object.keys(state.recoveryTaskByDay||{}),...Object.keys(state.recoveryVocabByDay||{})]);
 for(const date of [...dates].sort()){
  const row=state.dailyLog?.[date],tasks=row?.tasks||[];
  if(date>='2026-11-03'&&tasks.some(t=>obsolete.has(t.id))&&[...core].some(id=>!tasks.some(t=>t.id===id)))
   findings.push({date,kind:'noncanonical-plan',taskIds:tasks.map(t=>t.id)});
  const events=entries.filter(a=>a.recoveryFor===date&&valid(a));
  const proofs={...(state.recoveryTaskByDay?.[date]||{})};
  for(const [subject,proof] of Object.entries(state.recoveryVocabByDay?.[date]||{}))proofs[subject+'-vocab']=proof;
  for(const [taskId,proof] of Object.entries(proofs)){
   const task=tasks.find(t=>t.id===taskId);
   const confirmed=new Set(events.filter(a=>a.dailyTaskId===taskId&&
     (!task?.assignedSubject||a.subject===task.assignedSubject)&&
     (!task?.assignedTopic||a.topicId===task.assignedTopic)&&
     (!task?.assignedYear||Number(a.year)===Number(task.assignedYear))).map(a=>base(a.questionId)));
   const proofIds=new Set(Object.entries(proof?.items||{}).filter(([,ok])=>ok===true).map(([id])=>base(id)));
   const conflicting=[...proofIds].filter(id=>!confirmed.has(id)&&events.some(a=>base(a.questionId)===id&&a.dailyTaskId&&a.dailyTaskId!==taskId));
   const unverified=[...proofIds].filter(id=>!confirmed.has(id)&&!conflicting.includes(id));
   const needed=Math.max(1,Number(proof?.totalNeeded)||Number(task?.target||0)-Number(proof?.originalCount||0));
   if(conflicting.length||unverified.length||proof?.completed===true&&proofIds.size<needed)
    findings.push({date,taskId,kind:'review-recovery-proof',explicitlyConfirmed:confirmed.size,proofCorrect:proofIds.size,conflicting,unverified,completionBelowThreshold:proof?.completed===true&&proofIds.size<needed,action:'review against dated receipts; do not automatically deduct'});
  }
 }
 return {readOnly:true,findings,warning:'Missing journal events are not proof of invalid work. No changes to scores, XP, MP, or backups.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(!process.argv[2])throw Error('Usage: node scripts/audit-daily-recovery-20261129.mjs <backup.json>');
 let payload=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
 if(typeof payload.data==='string')payload=JSON.parse(payload.data);
 const state=payload.state||payload;
 if(!state.dailyLog&&!state.formalAttemptLog&&!state.recoveryTaskByDay&&!state.recoveryVocabByDay)throw Error('Unrecognised progress backup');
 console.log(JSON.stringify(auditRecovery(state),null,2));
}
