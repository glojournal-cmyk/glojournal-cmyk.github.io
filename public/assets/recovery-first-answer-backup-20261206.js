import {pendingRecoveryReview,recoveryReviewMark,validRecoveryReviewGrade} from './recovery-review-receipt.js';
import * as recoveryClock from './recovery-policy.js';
// The immutable first-answer identities used by Maths and V3 Recovery.
// Backup merge must never choose the later/correct answer on a conflict.
const prefixes=['v3-pinned-recovery:','maths-recovery:','maths-recovery-extra:','maths-daily:','v3-daily-slot:'];
export const protectedFirstAnswer=e=>typeof e?.attemptId==='string'&&prefixes.some(p=>e.attemptId.startsWith(p));
const day=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const validSlot=(slot,question)=>typeof slot==='string'&&(slot===question||(slot.startsWith(question+'#')&&/^(?:[2-9]|[1-9][0-9]+)$/.test(slot.slice(question.length+1))));
const fields=['attemptId','questionId','slotId','at','day','recoveryFor','dailyTaskId','subject','year','topicId','mode','format','vocabConcept','bankVersion','selectedOptionId','correct','formal','repair','assisted','hintUsed','scaffolded','dailyVocab','rubricVersion','marksEarned','marksPossible','reviewStatus','response','reviewPrompt','adultGrade'];
function normalize(e){
 // Formal history can contain the projected boolean and grade. Canonicalize
 // that projection back to the unchanged first answer for backup comparison.
 if(e?.reviewStatus==='pending'&&typeof e.correct==='boolean'){
  const receipt={...e,correct:null,marksEarned:undefined},mark=recoveryReviewMark(receipt);
  if(!mark||mark.correct!==e.correct||mark.marksEarned!==e.marksEarned)
   throw Error('Inconsistent adult Recovery grade projection');
  e=receipt;
 }
 if(!protectedFirstAnswer(e)||!day(e.day)||typeof e.at!=='string'||!Number.isFinite(Date.parse(e.at))||
  typeof e.questionId!=='string'||!e.questionId||(typeof e.correct!=='boolean'&&!pendingRecoveryReview(e))||e.formal!==true||
  e.repair===true||e.assisted===true||e.hintUsed===true||e.scaffolded===true||e.dailyVocab)
  throw Error('Invalid protected first-answer record');
 const id=e.attemptId,prefix=id.split(':')[0],ordinary=prefix==='v3-daily-slot',maths=prefix!=='v3-pinned-recovery'&&!ordinary,recovery=prefix!=='maths-daily'&&!ordinary;
 const slot=e.slotId??e.questionId;
 if(!validSlot(slot,e.questionId))throw Error(ordinary?'Invalid protected ordinary Daily answer':'Invalid protected answer slot');
 if(slot!==e.questionId&&!ordinary&&!['v3-pinned-recovery','maths-recovery-extra'].includes(prefix))throw Error('Unexpected repeated first-answer slot');
 if(recovery&&(!day(e.recoveryFor)||!recoveryClock.inWindow(e.day,e.recoveryFor,e.at)))
  throw Error('Invalid protected Recovery date');
 if(!recovery&&e.recoveryFor)throw Error('Invalid ordinary Maths date');
 if(ordinary){
  if(!['latin','french','biology','chemistry','physics'].includes(e.subject)||![8,9].includes(e.year)||
    !['languages-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light'].includes(e.dailyTaskId)||
    !e.topicId||!e.mode||!validSlot(e.slotId,e.questionId)||
    id!==[prefix,e.day,e.dailyTaskId,e.slotId].join(':'))throw Error('Invalid protected ordinary Daily answer');
 }else if(maths){
  if(e.subject!=='maths'||e.year!==9||e.dailyTaskId!=='maths-daily'||typeof e.bankVersion!=='string'||!e.bankVersion||
    !/^[A-F]$/.test(e.selectedOptionId||'')||id!==[prefix,recovery?e.recoveryFor:e.day,slot].join(':'))
   throw Error('Invalid protected Maths answer');
 }else if(!['latin','french','biology','chemistry','physics'].includes(e.subject)||![8,9].includes(e.year)||
   !['french-vocab','latin-vocab','languages-standard','y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light'].includes(e.dailyTaskId)||
   !e.topicId||!e.mode||(e.slotId!=null&&!validSlot(e.slotId,e.questionId))||id!==[prefix,e.recoveryFor,e.dailyTaskId,slot].join(':'))
  throw Error('Invalid protected Recovery answer');
 if(e.reviewStatus!=null&&!pendingRecoveryReview(e))throw Error('Invalid pending Recovery receipt');
 if(e.adultGrade&&!validRecoveryReviewGrade(e))throw Error('Invalid adult Recovery grade');
 const out={};
 for(const k of fields)if(e[k]!=null&&k!=='slotId')out[k]=e[k];
 if(e.reviewStatus==='pending')out.correct=null;
 if(e.adultGrade){
  const {approvalId,reviewer,earned,postedAt}=e.adultGrade;
  out.adultGrade={approvalId,reviewer,earned,postedAt};
 }
 // Ordinary Daily scoring needs explicit slot IDs; legacy Recovery first
 // presentations with absent and explicit base slots normalize identically.
 if(ordinary||slot!==e.questionId)out.slotId=slot;
 for(const k of ['repair','assisted','hintUsed','scaffolded'])out[k]=false;
 return Object.fromEntries(Object.keys(out).sort().map(k=>[k,out[k]]));
}
export function combineProtectedFirstAnswers(...sources){
 const rows=new Map();
 for(const source of sources){
  if(source==null)continue;
  if(!Array.isArray(source))throw Error('Invalid protected answer collection');
  for(const e of source){
   if(!protectedFirstAnswer(e))continue;
   const clean=normalize(e),prior=rows.get(clean.attemptId);
   if(prior&&JSON.stringify(prior)!==JSON.stringify(clean)){
    const {adultGrade:previousGrade,...previousReceipt}=prior;
    const {adultGrade:nextGrade,...nextReceipt}=clean;
    if(JSON.stringify(previousReceipt)!==JSON.stringify(nextReceipt)||
       !pendingRecoveryReview(nextReceipt)||(previousGrade&&nextGrade))
     throw Error('Conflicting first answer: '+clean.attemptId);
    if(!previousGrade&&nextGrade)rows.set(clean.attemptId,clean);
   }
   if(!prior)rows.set(clean.attemptId,clean);
  }
 }
 return [...rows.values()].sort((a,b)=>a.at.localeCompare(b.at)||a.attemptId.localeCompare(b.attemptId));
}
export function firstAnswerBackup(rows){
 return {version:1,answers:combineProtectedFirstAnswers(rows)};
}
export function readFirstAnswerBackup(payload){
 if(payload==null)return [];
 if(payload.version!==1||!Array.isArray(payload.answers)||payload.answers.some(e=>!protectedFirstAnswer(e)))
  throw Error('Invalid first-answer backup');
 return combineProtectedFirstAnswers(payload.answers);
}
// Keep non-protected history intact. Protected IDs have precisely one
// answer. Never sum or alter reward balances.
export function mergeProtectedIntoHistory(history,...sources){
 const base=Array.isArray(history)?history:[];
 const protectedRows=combineProtectedFirstAnswers(base,...sources);
 return [...base.filter(e=>!protectedFirstAnswer(e)),...protectedRows.map(row=>pendingRecoveryReview(row)?recoveryReviewMark(row):row).filter(Boolean)].sort((a,b)=>String(a?.at||'').localeCompare(String(b?.at||'')));
}
