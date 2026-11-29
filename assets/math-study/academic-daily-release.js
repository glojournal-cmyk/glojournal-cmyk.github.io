import {BANK_SHA256,RELEASE_VERSION,DAYS,RELEASE_APPROVAL} from './academic-daily-release-config.js';
export {BANK_SHA256,RELEASE_VERSION};
const DAY=86400000;
const dateOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const textOK=s=>typeof s==='string'&&s.trim().length>0;
// Pure validation; an approved registry must be committed by the release owner.
// This validates the completeness and revision identity, NOT reviewer identity.
export function validateRelease(approval,days=DAYS){
 if(!dateOK(approval?.startDate)||approval.bankSHA256!==BANK_SHA256||!Array.isArray(approval.records)||days.length!==DAYS.length)return null;
 const expected=days.flatMap(d=>d.rows),records=new Map();
 const required=DAYS.length*10;
 if(expected.length!==required||new Set(expected.map(r=>r.id)).size!==required||approval.records.length!==required)return null;
 for(const a of approval.records){
  if(!a||records.has(a.id)||a.status!=='APPROVED'||a.independent!==true||a.taughtVerified!==true||a.answerVerified!==true||a.distractorsVerified!==true||a.workedSolutionVerified!==true||!textOK(a.reviewer)||!textOK(a.evidence)||!dateOK(a.reviewDate)||a.reviewDate>=approval.startDate)return null;
  records.set(a.id,a);
 }
 if(!expected.every(r=>{const a=records.get(r.id);return a?.sha256===r.sha256&&['G7','G8','G9','G8-9'].includes(a.gradeBand)&&a.conceptFamily===r.family&&a.correctOptionId===r.correctOptionId}))return null;
 return Object.freeze({startDate:approval.startDate});
}
const released=validateRelease(RELEASE_APPROVAL);
export function approvedMathsDay(day){
 if(!released||!dateOK(day))return null;
 const index=(Date.parse(day+'T00:00:00Z')-Date.parse(released.startDate+'T00:00:00Z'))/DAY;
 return Number.isInteger(index)&&index>=0&&index<DAYS.length?DAYS[index]:null;
}
export function approvedMathsStatus(){return {released:!!released,scheduledQuestions:DAYS.length*10,formalApproved:released?DAYS.length*10:0};}
