import test from 'node:test';
import assert from 'node:assert/strict';
import {pendingRecoveryReview,recoveryReviewMark} from '../assets/recovery-review-receipt.js';
import {combineProtectedFirstAnswers,mergeProtectedIntoHistory} from '../assets/recovery-first-answer-backup-20261206.js';

const receipt={questionId:'synthetic',attemptId:'v3-pinned-recovery:2026-12-15:weakness-review:synthetic',
 recoveryFor:'2026-12-15',day:'2026-12-18',at:'2026-12-18T12:00:00Z',
 dailyTaskId:'weakness-review',subject:'latin',topicId:'synthetic',mode:'practice',year:8,
 rubricVersion:'review-20261219.1',reviewStatus:'pending',correct:null,marksPossible:2,formal:true,
 reviewPrompt:'A test of first answer identity.',response:'Original answer\nWith its exact whitespace. '};
const partial={...receipt,adultGrade:{approvalId:'fixture-1',reviewer:'Adult QA',earned:1,postedAt:'2026-12-20T13:00:00Z'}};

test('An adult grade is a monotonic addition and lower marks never give question credit',()=>{
 const [grade]=combineProtectedFirstAnswers([receipt],[partial],[receipt]);
 assert.deepEqual([grade.correct,grade.response,grade.at],[null,receipt.response,receipt.at]);
 assert.deepEqual(grade.adultGrade,partial.adultGrade);
 const [credit]=mergeProtectedIntoHistory([], [grade]);
 assert.equal(credit.correct,false);
 assert.equal(credit.marksEarned,1);
 assert.equal(mergeProtectedIntoHistory([credit],[receipt],[grade]).length,1);
 assert.deepEqual(mergeProtectedIntoHistory([],[receipt]),[]);
 assert(pendingRecoveryReview(grade));
 assert.equal(recoveryReviewMark({...partial,adultGrade:{...partial.adultGrade,earned:2}}).correct,true);
});
test('An altered original, different adjudication, over-mark or backdated grade fails closed',()=>{
 assert.throws(()=>combineProtectedFirstAnswers([receipt],[{...partial,response:'altered'}]),/Conflicting first answer/);
 assert.throws(()=>combineProtectedFirstAnswers([partial],[{...partial,adultGrade:{...partial.adultGrade,earned:0}}]),/Conflicting first answer/);
 assert.throws(()=>combineProtectedFirstAnswers([{...partial,adultGrade:{...partial.adultGrade,earned:3}}]),/Invalid adult Recovery grade/);
 assert.throws(()=>combineProtectedFirstAnswers([{...partial,adultGrade:{...partial.adultGrade,postedAt:'2026-12-16T00:00:00Z'}}]),/Invalid adult Recovery grade/);
});
