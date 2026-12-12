// Dedicated mark bridge: use the actual loaded bank, normal production
// marker, atomic first-mark writer and the existing durable formal journal.
// No general XP, Mastery MP, ordinary Daily bump or repair-variant credit.
import {pinnedV3RecoverySession,dynamicRecoveryInput} from './daily-v3-pinned-recovery-route-20261206.js';
import {reconcilePinnedV3RecoveryHistory,scorePinnedV3Recovery} from './daily-v3-pinned-recovery-ledger-20261206.js';
import {scoreV3PracticeRecovery,reconcileV3PracticeRecoveryHistory} from './daily-v3-practice-recovery-ledger-20261206.js';
const formats=new Set(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation']);
const fail=reason=>({saved:false,reason});
const attemptId=(date,taskId,id)=>['v3-pinned-recovery',date,taskId,id].join(':');
export async function submitPinnedV3Recovery({store,storage,date,today,taskId,subject,search,questions,questionId,slotId,answer,now,
 markQuestion,saveFirstAnswer,mergeEvidence}={}){
 const state=store.getState(),dynamic=dynamicRecoveryInput({state,date,taskId});
 const scoreRecovery=dynamic?scoreV3PracticeRecovery:scorePinnedV3Recovery;
 const reconcileRecovery=dynamic?reconcileV3PracticeRecoveryHistory:reconcilePinnedV3RecoveryHistory;
 const session=pinnedV3RecoverySession({state,storage,date,today,taskId,subject,search,questions});
 if(!session.eligible)return fail(session.reason);
 // The dedicated route shows one next item; do not allow skipping or
 // re-marking an already answered item through a stale button.
 const q=session.items[0];
 if(!q||q.id!==questionId||!(formats.has(q.format)||(state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId)?.scienceStandardB===true&&q?.format==='calculation'&&q.answer?.mode==='numeric'&&Number.isFinite(q.answer.value))))return fail('not-next-approved-question');
 // Versioned ordinary Daily recovery requires an explicit presentation pin.
 // Legacy callers retain their existing base-question route compatibility.
 const originalTask=state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
 const versioned=originalTask?.approvedSlotVersion===1||originalTask?.approvedReviewSlotVersion===1||originalTask?.approvedLanguageSlotVersion===1;
 if((versioned||slotId!==undefined)&&slotId!==(q.slotId||q.id))return fail('not-next-approved-slot');
 if(typeof answer!=='string'||!answer.trim()||(q.format==='mc_single'&&
    (!Array.isArray(q.options)||!q.options.includes(answer))))return fail('invalid-answer');
 if(typeof now!=='string'||!Number.isFinite(Date.parse(now))||Date.parse(now)<Date.parse(scoreRecovery({
   state,storage,date,today,taskId
 }).record?.createdAt))return fail('invalid-answer-time');
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(now)).map(x=>[x.type,x.value]));
 if([parts.year,parts.month,parts.day].join('-')!==today)return fail('answer-date-changed');
 let mark;
 try{mark=markQuestion(q,answer,subject,{})}catch{return fail('marking-failed')}
 if(typeof mark?.ok!=='boolean')return fail('invalid-mark');
 const slot=q.slotId||q.id;
 const proposed={at:now,day:today,attemptId:attemptId(date,taskId,slot),questionId:q.id,slotId:slot,correct:mark.ok,
  subject,year:session.year,topicId:session.topicId,format:q.format,mode:session.mode,
  dailyTaskId:taskId,recoveryFor:date,formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false};
 let saved;
 try{saved=await saveFirstAnswer(proposed)}catch{return fail('answer-not-durably-saved')}
 if(!saved||saved.attemptId!==proposed.attemptId||saved.questionId!==q.id||saved.recoveryFor!==date||
    (saved.slotId??saved.questionId)!==slot||saved.dailyTaskId!==taskId||saved.subject!==subject||saved.year!==session.year||saved.topicId!==session.topicId||
    saved.mode!==session.mode||saved.formal!==true||saved.repair!==false||saved.assisted!==false||
    saved.hintUsed!==false||saved.scaffolded!==false||typeof saved.correct!=='boolean')return fail('saved-answer-scope-mismatch');
 const live=store.getState(),journal=mergeEvidence(live.formalAttemptLog,[saved]),withEvidence={...live,formalAttemptLog:journal};
 const history=reconcileRecovery({state:withEvidence,history:live.dailyLog,today,storage});
 const score=scoreRecovery({state:withEvidence,date,today,taskId,storage});
 // Only the dated journal and original-date history may change. Preserve
 // current Daily assignments, XP/MP and all ordinary review state.
 try{store.setState({formalAttemptLog:journal,...(history!==live.dailyLog?{dailyLog:history}:{})})}
 catch{return {saved:true,reason:'journal-saved-reopen-required',feedback:null,correct:saved.correct}}
 const same=saved.at===proposed.at&&saved.correct===proposed.correct;
 return {saved:true,reason:same?'marked':'already-marked',correct:saved.correct,
  feedback:same?mark:null,progress:score.eligible?score.progress:null,extraSubmitted:score.eligible?score.extraSubmitted:null,
  complete:history?.[date]?.tasks?.find(t=>t.id===taskId)?.v3RecoveryCompleted===true};
}
