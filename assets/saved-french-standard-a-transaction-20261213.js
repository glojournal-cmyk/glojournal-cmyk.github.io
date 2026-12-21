import {publishProgress} from './recovery-core.js?runtime=3d252bedc0210001';
// Review-only transaction coordinator. Do not attach to a student route until
// every legacy submission path participates in the same origin-wide barrier.
// A successful commit changes only one dated task, not marks, XP or MP.
import {prepareSavedFrenchStandardARepair,resolveOrdinaryPracticeSlotCandidate} from './daily-v3-ordinary-practice-slot-candidate-20261207.js?runtime=3d252bedc0210001';
import {approvedDailySlotSession} from './daily-approved-slot-evidence-20261206.js?runtime=3d252bedc0210001';
import {checkSavedFrenchRepairEvidence} from './saved-french-standard-a-evidence-20261213.js';
import {compareAndSwapFrenchVault} from './saved-french-standard-a-vault-20261213.js?runtime=3d252bedc0210001';
import {currentDailyRecoveryReservations,withV3RecoveryWriteLock} from './recovery-cross-plan-reservations-20261206.js?runtime=3d252bedc0210001';
const stop=reason=>({eligible:false,reason});
const signature=state=>JSON.stringify([state.today,state.daily,state.dailyLog?.[state.today],state.formalAttemptLog||[],state.recoveryTaskByDay?.[state.today],state.dailyCurriculumEvidenceByDay?.[state.today]]);
export async function commitSavedFrenchStandardARepair({store,day,db,local,session,indexedDB,loadBank,locks,
  scan=checkSavedFrenchRepairEvidence,commit=compareAndSwapFrenchVault,getReservations=currentDailyRecoveryReservations,isActive=()=>true}={}){
 if(!store?.getState||!store?.setState||typeof loadBank!=='function')return stop('repair-context-unavailable');
 return withV3RecoveryWriteLock(async()=>{
  const source=store.getState(),before=signature(source);
  if(source.today!==day)return stop('not-current-date');
  const first=await scan({day,local,session,indexedDB});
  if(first?.verified!==true)return stop('unverified-archive');
  const held=getReservations(local,day);
  const proposal=prepareSavedFrenchStandardARepair({state:source,day,archive:first.archive,receiptCheck:first.receiptCheck,reservations:held});
  if(!proposal.eligible)return proposal;
  const resolved=resolveOrdinaryPracticeSlotCandidate(proposal.task,day);
  const bank=await loadBank(resolved.entry.topicId);
  if(!Array.isArray(bank))return stop('bank-unavailable');
  const selected=approvedDailySlotSession({...resolved,questions:bank,journal:[]});
  if(!selected.eligible||selected.items.length!==10||
     selected.items.some(q=>q.conceptId!==proposal.task.approvedConceptByQuestion[q.id]))
   return stop('approved-bank-not-verified');
  // Verify absence of any evidence AGAIN after the asynchronous bank fetch.
  const latest=await scan({day,local,session,indexedDB});
  const current=store.getState(),nextHeld=getReservations(local,day);
  if(signature(current)!==before||latest?.verified!==true)return stop('state-changed-or-unverified');
  const checked=prepareSavedFrenchStandardARepair({state:current,day,archive:latest.archive,receiptCheck:latest.receiptCheck,reservations:nextHeld});
  if(!checked.eligible||JSON.stringify(checked.task)!==JSON.stringify(proposal.task))return stop('repair-no-longer-eligible');
  if(!isActive())return stop('repair-entry-closed');
  const row=await commit({db,day,expected:current.dailyLog[day],proposal:checked});
  if(!row)return stop('dated-vault-changed');
  // Never overwrite an unrelated task update that happened during the vault
  // transaction. The durable row is retained for explicit reconciliation.
  const live=store.getState();
  if(signature(live)!==before)return {eligible:false,reason:'vault-committed-reconcile-required',committed:true,row};
  const task=row.tasks.find(t=>t.id===checked.task.id);
  publishProgress(store,live,{daily:live.daily.map(t=>t.id===task.id?task:t),dailyLog:{...live.dailyLog,[day]:row}});
  const saved=store.getState();
  if(JSON.stringify(saved.dailyLog?.[day])!==JSON.stringify(row)||
     JSON.stringify(saved.daily?.find(t=>t.id===task.id))!==JSON.stringify(task))
   return {eligible:false,reason:'vault-committed-reconcile-required',committed:true,row};
  return {eligible:true,committed:true,task,row};
 },locks);
}
