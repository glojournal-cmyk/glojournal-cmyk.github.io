import {validReviewRule} from './review-rule.js';
import {V3_ACADEMIC_WHITELIST} from './daily-v3-approved-content-20261122.js';
import {HISTORICAL_FRENCH_RECOVERY_APPROVED,HISTORICAL_QUICK_RULES_EXTRA} from './historical-french-recovery-approved-20261213.js';
import {HISTORICAL_BIOLOGY_ALCOHOL_RECOVERY_APPROVED} from './historical-biology-alcohol-recovery-approved-20261213.js';
import {year8SupplyGroups} from './year8-question-supply-manifest-20261111.js';
import {holds} from './academic-review-holds.js';
// Source lists retain their individual use permissions. The Daily capacity
// manifest is never sufficient evidence of taught or approved Recovery scope.
export {V3_ACADEMIC_WHITELIST,year8SupplyGroups};
function reviewedTopic(t){
 if(!t.concepts?.some(g=>g.ids.some(id=>Object.hasOwn(holds,id))))return t;
 const concepts=t.concepts.map(g=>({...g,ids:g.ids.filter(id=>!Object.hasOwn(holds,id))})).filter(g=>g.ids.length);
 return {...t,concepts};
}
export const approvedPracticeRecoveryTopics=Object.freeze([
 ...V3_ACADEMIC_WHITELIST.latin,...V3_ACADEMIC_WHITELIST.french.map(e=>e.topicId==='fr-y8-s01-quick-rules'?{...e,concepts:[...e.concepts,...HISTORICAL_QUICK_RULES_EXTRA]}:e),...V3_ACADEMIC_WHITELIST.y9,...HISTORICAL_FRENCH_RECOVERY_APPROVED,...HISTORICAL_BIOLOGY_ALCOHOL_RECOVERY_APPROVED
].map(reviewedTopic));

export function academicUse({subject,year,topicId,conceptId,questionId}){
 const row=year8SupplyGroups[topicId];
 const dailySupply=year===8&&row?.[0]===subject&&row[1].some(group=>group.includes(questionId));
 const topic=approvedPracticeRecoveryTopics.find(t=>t.subject===subject&&t.year===year&&t.topicId===topicId&&
   t.academicQA==='approved'&&t.taughtVerified===true);
 const approved=topic?.concepts.some(g=>g.conceptId===conceptId&&g.ids.includes(questionId))===true;
 return {dailySupply,practiceRecovery:approved,hold:holds[questionId]?.[2]??null};
}

// Rendering and submission use the same capability. A supported format
// never grants approval, and Standard B numeric items are scope-specific.
const practiceFormats=new Set(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation']);
export function supportsRecovery(q,task){
 if(q?.answer?.reviewRule)return validReviewRule(q);
 return practiceFormats.has(q?.format)||(task?.scienceStandardB===true&&q?.format==='calculation'&&
   q.answer?.mode==='numeric'&&Number.isFinite(q.answer.value));
}

// These permissions belong to a single original assignment, never to the
// general Recovery whitelist, ordinary pool or Daily replacement selector.
import {originalDate,recognitionGroups} from './recovery-permissions-20261215.js';
import {inWindow} from './recovery-policy.js';
import {authorisedRecovery} from './isolated-recovery-58-20261220.js';
function isolatedApprovedTopic(date,today,task,recognition){
 // Match only the exact parent-authorised assignment receipts, not arbitrary topics.
 const fixture=typeof location!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)?globalThis.__scholarRecoveryAcceptance:null;
 for(const {exact,items} of Object.values(authorisedRecovery)){
  const first=items[0],pin=(['synthetic','history'].includes(fixture)?[exact[fixture]]:Object.values(exact)).find(p=>p&&p[0]===task.id&&p[1]===task.href&&p[2]===task.target);
  if(!pin||pin[0]!==task.id||pin[1]!==task.href||pin[2]!==task.target||first.topicId!==task.assignedTopic||
     first.subject!==task.assignedSubject||first.year!==Number(task.assignedYear))continue;
  const mastery=task.id.startsWith('y8-mastery');
  if(items.some(q=>!supportsRecovery(q,task)||(mastery&&q.format==='mc_single')))return null;
  const used=new Set(items.map(q=>q.conceptId));
  return {subject:first.subject,year:first.year,topicId:first.topicId,taughtVerified:true,academicQA:'approved',
   recognitionOnly:true,scopedBank:items,
   concepts:[...items.map(q=>({conceptId:q.conceptId,ids:[q.id],format:q.format})),
     ...(mastery?[]:(recognition?.concepts||[]).filter(q=>!used.has(q.conceptId)))]};
 }
 return null;
}
export function isolatedRecoveryBank(date,today,task){
 return (recoveryScope(date,today,task).topics.find(t=>t.scopedBank)?.scopedBank||[])
   .map(q=>({...q,status:'enabled',enabled:true,formal:true}));
}
const scopedRows=Object.values(recognitionGroups).map(({subject,year,topicId,target,assignments,items})=>
 Object.freeze({subject,year,topicId,target,assignments:Object.freeze({...assignments}),
  academicQA:'approved',taughtVerified:true,recognitionOnly:true,
  concepts:Object.freeze(items.map(([id,conceptId])=>Object.freeze({
   conceptId,ids:Object.freeze([id]),format:'mc_single'
  })))
 }));
export function recoveryScope(date,today,task){
 const normal={topics:approvedPracticeRecoveryTopics};
 if(!inWindow(today,date)||
    !task?.dailyV3||task.planDate!==date||task.masteryCheck||task.supplyBlocked||task.approvedSlotVersion!==undefined)return normal;
 const entry=date===originalDate&&today>='2026-12-16'&&today<='2026-12-18'?scopedRows.find(t=>t.topicId===task.assignedTopic&&t.subject===task.assignedSubject&&
  t.year===Number(task.assignedYear)&&t.target===task.target&&Object.hasOwn(t.assignments,task.id)&&
  t.assignments[task.id]===task.href):undefined;
 const isolated=isolatedApprovedTopic(date,today,task,entry);
 if(isolated)return {topics:[isolated]};
 if(!entry)return normal;
 // Parent permission to recognise an option does not establish recall or mastery.
 if(task.id==='y8-mastery-a'||task.id==='y8-mastery-b')
  return {...normal,recognitionHeld:entry.concepts.length};
 // The prior parent/route hold may be satisfied for this assignment only.
 // Any different hold, concept change or later review still fails closed.
 if(entry.concepts.some(g=>{
   const h=holds[g.ids[0]];
   return h&&(h[0]!==entry.topicId||h[1]!==g.conceptId||
    h[2]!=='CANDIDATE_AFTER_SCOPE_PARENT_AND_RUNTIME_GATES'||h[3]!=='HOLD_RECOVERY_ROUTE_E2E');
 }))return normal;
 return {topics:[entry]};
}
