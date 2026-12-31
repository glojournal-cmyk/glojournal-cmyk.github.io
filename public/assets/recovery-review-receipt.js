import {inWindow, london} from './recovery-policy.js';

// Pending rows use the same primary key as a marked first answer. Do not
// project them into the formal journal or the score, even as wrong answers.
export function pendingRecoveryReview(row){
 return row?.reviewStatus==='pending'&&row.correct===null&&row.formal===true&&
   row.rubricVersion==='review-20261219.1'&&
   Number.isSafeInteger(row.marksPossible)&&row.marksPossible>0&&row.marksPossible<=20&&
   row.marksEarned==null&&typeof row.response==='string'&&!!row.response.trim()&&row.response.length<=12000&&
   typeof row.reviewPrompt==='string'&&!!row.reviewPrompt.trim()&&row.reviewPrompt.length<=12000&&
   typeof row.questionId==='string'&&!!row.questionId&&typeof row.at==='string'&&
   Number.isFinite(Date.parse(row.at))&&london(Date.parse(row.at))===row.day&&
   inWindow(row.day,row.recoveryFor,row.at)&&
   row.attemptId===['v3-pinned-recovery',row.recoveryFor,row.dailyTaskId,row.slotId||row.questionId].join(':');
}

// Grade metadata is monotonic. The receipt and original timestamp remain
// unchanged in storage. Only a verified receipt has a derived formal mark.
export function validRecoveryReviewGrade(row){
 const grade=row?.adultGrade;
 return pendingRecoveryReview(row)&&grade&&
   typeof grade.approvalId==='string'&&/^[\w.-]{1,96}$/.test(grade.approvalId)&&
   typeof grade.reviewer==='string'&&!!grade.reviewer.trim()&&grade.reviewer.length<=96&&
   Number.isInteger(grade.earned)&&grade.earned>=0&&grade.earned<=row.marksPossible&&
   typeof grade.postedAt==='string'&&Date.parse(grade.postedAt)>=Date.parse(row.at);
}

export function recoveryReviewMark(row){
 if(!validRecoveryReviewGrade(row))return null;
 return {...row,correct:row.adultGrade.earned===row.marksPossible,marksEarned:row.adultGrade.earned};
}

// Intersect with the original allocation. A saved receipt cannot hide
// another subject's slot or an answer from another dated session.
export function reviewSlots(record, rows=[]){
 const allocated=new Map(record.allocation.items.map(q=>[q.slotId||q.questionId,q]));
 const result=new Set();
 for(const row of rows){
   const slot=row.slotId||row.questionId;
   const q=allocated.get(slot);
   if(!q||row.recoveryFor!==record.date||row.dailyTaskId!==record.taskId||
      row.questionId!==q.questionId||row.subject!==q.subject||row.year!==q.year||
      row.topicId!==q.topicId||Date.parse(row.at)<Date.parse(q.allocatedAt||record.createdAt)||
      !pendingRecoveryReview(row)||row.adultGrade)continue;
   result.add(slot);
 }
 return result;
}

// This is a local handoff to an adult. Export has no network side effects
// and cannot create a mark or confer Recovery eligibility.
export function downloadRecoveryReview(rows){
 const receipts=rows.filter(row=>pendingRecoveryReview(row)&&!row.adultGrade);
 if(!receipts.length)return false;
 const data={type:'scholar-garden-recovery-review',version:1,receipts:receipts.map(row=>({
   receiptId:row.attemptId,questionId:row.questionId,assignmentDate:row.recoveryFor,task:row.dailyTaskId,
   submittedAt:row.at,question:row.reviewPrompt,response:row.response,marksPossible:row.marksPossible,
   rubricVersion:row.rubricVersion
 }))};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 const link=document.createElement('a');
 link.href=url;link.download='Scholar-Garden-pending-review.json';
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 return true;
}
