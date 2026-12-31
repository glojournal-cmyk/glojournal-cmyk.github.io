import {supportsRecovery} from './academic-registry.js?runtime=a147202612310001';
import {submitRecovery} from './recovery-core.js?runtime=a147202612310001';
import {mixedDailyTask} from './daily-subject-scope-20261230.js?runtime=a147202612310001';
// Dedicated mark bridge: use the actual loaded bank, normal production
// marker, atomic first-mark writer and the existing durable formal journal.
// No general XP, Mastery MP, ordinary Daily bump or repair-variant credit.
import {pinnedV3RecoverySession,dynamicRecoveryInput} from './daily-v3-pinned-recovery-route-20261206.js?runtime=a147202612310001';
import {reconcilePinnedV3RecoveryHistory,scorePinnedV3Recovery} from './daily-v3-pinned-recovery-ledger-20261206.js?runtime=a147202612310001';
import {scoreV3PracticeRecovery,reconcileV3PracticeRecoveryHistory} from './daily-v3-practice-recovery-ledger-20261206.js?runtime=a147202612310001';
const fail=reason=>({saved:false,reason});
export async function submitPinnedV3Recovery({store,storage,date,today,taskId,subject,search,questions,questionId,slotId,answer,now,
 markQuestion,saveFirstAnswer,mergeEvidence,pendingReviews}={}){
 const state=store.getState(),dynamic=dynamicRecoveryInput({state,date,taskId});
 const scoreRecovery=dynamic?scoreV3PracticeRecovery:scorePinnedV3Recovery;
 const reconcileRecovery=dynamic?reconcileV3PracticeRecoveryHistory:reconcilePinnedV3RecoveryHistory;
 const session=pinnedV3RecoverySession({state,storage,date,today,taskId,subject,search,questions,pendingReviews});
 if(!session.eligible)return fail(session.reason);
 // The dedicated route shows one next item; do not allow skipping or
 // re-marking an already answered item through a stale button.
 const q=session.items[0];
 if(!q||q.id!==questionId||!supportsRecovery(q,state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId)))return fail('not-next-approved-question');
 // Versioned ordinary Daily recovery requires an explicit presentation pin.
 // Legacy callers retain their existing base-question route compatibility.
 const originalTask=state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
 const versioned=mixedDailyTask(originalTask)||originalTask?.approvedSlotVersion===1||originalTask?.approvedReviewSlotVersion===1||originalTask?.approvedLanguageSlotVersion===1;
 if((versioned||slotId!==undefined)&&slotId!==(q.slotId||q.id))return fail('not-next-approved-slot');
 const input={state,storage,date,today,taskId};
 return submitRecovery({store,input,q,answer,now,createdAt:scoreRecovery(input).record?.createdAt,taskId,subject,
  scope:{slotId:q.slotId||q.id,year:session.year,topicId:q.topicId,mode:session.mode},
  markQuestion,saveFirstAnswer,mergeEvidence,score:scoreRecovery,reconcile:reconcileRecovery});
}
