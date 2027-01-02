import {approvedPacket,presentReviewed} from './selection.js';

import {version as reserveVersion} from './policy.js';
import {expandedScope,scopeVersion,scienceReservePool} from './selection.js';
import {approvedPracticeRecoveryTopics,physicsWorkbookDailySupply} from './academic-registry.js?runtime=a168202701010001';
import {isPhysicsWorkbookTopic,loadPhysicsWorkbookDaily,PHYSICS_WORKBOOK_ISSUANCE} from './physics-stage9c.js?runtime=a168202701010001';
import {DAILY_ELIGIBILITY_VERSION,reviewedDailyQuestion} from './daily-eligibility-20261230.js';
import {buildApprovedDailySlots,scoreApprovedDailySlots,validateApprovedDailySlots} from './daily-approved-slot-evidence-20261206.js?runtime=a168202701010001';
import {RELEASED_SCIENCE_STANDARD_B} from './science-standard-b-release-20261206.js';
import {loadReviewedScienceDailyQuestions} from './science-standard-b-runtime-20261206.js?runtime=a168202701010001';
import {historyForDay} from './formal-history-date-index-20261228.js?runtime=a168202701010001';
import {MASTERY_DAILY_SUPPLEMENT} from './daily-mastery-published-supply-20261230.js';
import {holds} from './academic-review-holds.js';

const modes={
  'languages-standard':'standard','y8-standard-a':'standard','y8-standard-b':'standard',
  'weakness-review':'weak','due-review':'due','year9-light':'quick',
  'y8-mastery-a':'mastery','y8-mastery-b':'mastery'
};
const isMastery=id=>modes[id]==='mastery';
const sources=[...approvedPracticeRecoveryTopics,...RELEASED_SCIENCE_STANDARD_B,...physicsWorkbookDailySupply]
  .filter(entry=>entry.academicQA==='approved'&&!entry.recognitionOnly&&!entry.originalReceiptOnly);
const entries=new Map();
for(const {subject,year,topicId,concepts} of sources){
  const key=subject+'|'+year;
  if(!entries.has(key))entries.set(key,{subject,year,eligibilityVersion:DAILY_ELIGIBILITY_VERSION,
    academicQA:'approved',concepts:[]});
  const entry=entries.get(key);
  const existing=new Set(entry.concepts.flatMap(group=>group.ids));
  for(const group of concepts){
    const ids=group.ids.filter(id=>!existing.has(id));
    if(ids.length)entry.concepts.push({...group,topicId,ids});
    for(const id of ids)existing.add(id);
  }
}

export function mixedDailyTask(task){
  return task?.eligibilityVersion===DAILY_ELIGIBILITY_VERSION&&Object.hasOwn(modes,task.id);
}
export function mixedDailyParts(task,day){
  if(!mixedDailyTask(task)||!Array.isArray(task.mixedDailySections))return [];
  const parts=task.mixedDailySections.map(part=>resolveMixedDailyTask(task,day,part.subject));
  return parts.every(Boolean)?parts:[];
}
export function mixedRecoveryScope(task,day){
  return mixedDailyParts(task,day).map(({entry,slots,target,mode})=>({
    subject:entry.subject,year:entry.year,target,mode,slots
  }));
}
export function issuedRecoveryEntry(task,date,part){
 const base=subjectDailyEntry(part.subject,part.year,part.mode);
 const issued=resolveMixedDailyTask(task,date,part.subject);
 if(!base||!issued||issued.entry.year!==Number(part.year))return null;
 const original=new Map(issued.slots.map(s=>[s.questionId,s]));
 const prior=new Set(base.concepts.flatMap(g=>g.ids));
 const extra=[];
 for(const g of issued.entry.concepts){
  for(const id of g.ids){
   const pin=original.get(id);
   if(!prior.has(id)&&pin&&pin.topicId===g.topicId&&pin.conceptId===g.conceptId&&pin.family===(g.sessionFamily||g.conceptId))
    extra.push({...g,ids:[id],newRecoveryPin:true});
  }
 }
 return extra.length?{...base,concepts:base.concepts.concat(extra)}:base;
}
export function partIncludesQuestion(part,question){
  return question.subject===part.subject&&question.year===part.year&&(!part.topicId||question.topicId===part.topicId);
}
export function subjectDailyEntry(subject,year,mode){
  const entry=entries.get(subject+'|'+Number(year));
  if(mode!=='daily-mastery'||Number(year)!==8||!entry)return entry;
  const existing=new Set(entry.concepts.flatMap(group=>group.ids));
  const extra=MASTERY_DAILY_SUPPLEMENT.filter(row=>row.subject===subject).flatMap(row=>row.concepts
    .filter(([,id])=>!existing.has(id)&&!holds[id]).map(([conceptId,id])=>({conceptId,topicId:row.topicId,ids:[id]})));
  return {...entry,concepts:[...entry.concepts,...extra]};
}
function scopeHref(subject,year,taskId){
  return '/study/'+subject+'/practise?daily=1&locked=1&year='+year+
    '&mode='+modes[taskId]+'&task='+taskId+'&v3slots=1';
}
export function issueMixedDailyTask(state,task,day,reservations){
  if(!Object.hasOwn(modes,task.id)||task.done||task.masteryCheck||
     task.progress>0||mixedDailyTask(task)||task.planDate!==day)return task;
  if(historyForDay(state.formalAttemptLog,day).some(e=>e?.dailyTaskId===task.id&&!e.recoveryFor))return task;
  const languages=task.id==='languages-standard';
  const mastery=isMastery(task.id);
  if(mastery&&(!task.assignedSubject||![15,20].includes(task.target)))return task;
  const selectedYear=['y8-standard-b','year9-light'].includes(task.id)?9:Number(task.assignedYear)||8;
  const scope=subjectDailyEntry(task.assignedSubject,selectedYear,mastery?'daily-mastery':null)||(!task.assignedSubject&&
    [...entries.values()].find(entry=>entry.year===selectedYear&&entry.concepts.length>=task.target));
  const parts=languages?['latin','french'].map(subject=>({entry:subjectDailyEntry(subject,8),target:5})):
    [{entry:scope,target:task.target}];
  if(parts.some(({entry})=>!entry))return task;
  const sections=parts.map(({entry,target})=>{
    const supply=entry.subject==='physics'&&!PHYSICS_WORKBOOK_ISSUANCE?
      {...entry,concepts:entry.concepts.filter(group=>!isPhysicsWorkbookTopic(group.topicId))}:entry;
    const params={entry:supply,state,target,mode:modes[task.id],distinct:mastery,
      reservedIds:reservations?.ids,reservedConcepts:reservations?.concepts};
    let slots=buildApprovedDailySlots(params);
    if(!slots&&['y8-mastery-a','y8-mastery-b','y8-standard-a'].includes(task.id)&&['chemistry','physics'].includes(entry.subject)&&reservations?.freshLearning&&task.assignedSubject===entry.subject&&
       entry.year===8&&target===(mastery?20:10)&&!state.dailyLog?.[day]){
      const ext=expandedScope(supply,mastery?'daily-mastery':'standard',reserveVersion);
      const pool=scienceReservePool(ext,task.id,reservations.freshLearning,reservations);
      if(pool)slots=buildApprovedDailySlots({...params,entry:pool,distinct:true});
    }
    return {subject:entry.subject,year:entry.year,target,slots};
  });
  if(sections.some(section=>!section.slots))return task;
  const [first]=sections;
  const title=languages?'Languages Standard · Latin 5 + French 5':
    ({'y8-standard-a':'Standard A','y8-standard-b':'Standard B','weakness-review':'Weakness Review',
      'due-review':'Due Review','year9-light':'Year 9 Light','y8-mastery-a':'Mastery A','y8-mastery-b':'Mastery B'})[task.id];
  const {approvedSlotVersion,approvedReviewSlotVersion,approvedLanguageSlotVersion,approvedSlots,
    approvedQuestionIds,approvedConceptByQuestion,languageSplit,scienceStandardB,scienceReleaseId,
    assignedTopic,assignedLabel,...base}=task;
  return {...base,title,detail:'Reviewed Year '+first.year+' practice from across the subject.',
    href:scopeHref(first.subject,first.year,task.id),progress:0,done:false,supplyBlocked:false,xp:task.xp||15,
    ...(languages?{}:{assignedYear:first.year,assignedSubject:first.subject}),
    eligibilityVersion:DAILY_ELIGIBILITY_VERSION,mixedDailySections:sections};
}
export function resolveMixedDailyTask(task,day,subject){
  if(!mixedDailyTask(task)||task.planDate!==day||task.supplyBlocked||
     !Array.isArray(task.mixedDailySections))return null;
  const parts=task.mixedDailySections;
  const languages=task.id==='languages-standard';
  if(languages?(parts.length!==2||parts[0].subject!=='latin'||parts[1].subject!=='french'||
      parts.some(part=>part.year!==8||part.target!==5)||task.target!==10):
      (parts.length!==1||parts[0].subject!==task.assignedSubject||
       parts[0].year!==task.assignedYear||parts[0].target!==task.target))return null;
  if(task.href!==scopeHref(parts[0].subject,parts[0].year,task.id))return null;
  const part=parts.find(part=>part.subject===subject);
  if(!part)return null;
  const mode=isMastery(task.id)?'daily-mastery':modes[task.id];
  const entry=expandedScope(subjectDailyEntry(part.subject,part.year,mode),mode,scopeVersion(task,part,day));
  if(!validateApprovedDailySlots({entry,slots:part.slots,target:part.target}))return null;
  if(isMastery(task.id)&&new Set(part.slots.map(slot=>slot.family)).size!==part.target)return null;
  return {entry,slots:part.slots,target:part.target,day,taskId:task.id,
    href:scopeHref(part.subject,part.year,task.id),mode};
}
export function mixedDailyEvidence(state,task,day){
  const journal=historyForDay(state.formalAttemptLog,day);
  const proofs=(task.mixedDailySections||[]).map(part=>{
    const resolved=resolveMixedDailyTask(task,day,part.subject);
    return resolved?scoreApprovedDailySlots({...resolved,journal}):null;
  });
  if(!proofs.length||proofs.some(proof=>!proof?.valid))return {valid:false,correct:0,completed:false};
  return {valid:true,correct:proofs.reduce((total,proof)=>total+proof.correct,0),
    completed:proofs.every(proof=>proof.completed),sections:proofs};
}

export async function loadMixedDailyQuestions(slots,subject,year,readTopic,questionsForTopic){
  const byTopic=new Map();
  for(const slot of slots){
    const allowed=byTopic.get(slot.topicId)||new Map();
    allowed.set(slot.questionId,slot.conceptId);
    byTopic.set(slot.topicId,allowed);
  }
  async function loadTopic([topicId,allowed]){
    if(isPhysicsWorkbookTopic(topicId)){
      return loadPhysicsWorkbookDaily(topicId,allowed);
    }
    const results=[];
    for(const [id,concept] of allowed){
     const q=await approvedPacket(subject,year,topicId,id)
     if(!q)continue
     if(!reviewedDailyQuestion(q)||q.conceptId!==concept)throw Error('Invalid approved question')
     results.push(q);allowed.delete(id)
    }
    if(!allowed.size)return results
    const release=RELEASED_SCIENCE_STANDARD_B.find(entry=>entry.topicId===topicId&&entry.subject===subject&&entry.year===year);
    const releasedIds=new Set(release?.concepts.flatMap(g=>g.ids)||[]);
    const released=new Map([...allowed].filter(([id])=>releasedIds.has(id)));
    if(released.size){
      const verified=await loadReviewedScienceDailyQuestions(subject,year,topicId,released);
      if(verified.issue||verified.items.length!==released.size)throw Error('Reviewed Science release could not be verified.');
      results.push(...verified.items.map(q=>({...q,preview:false,formal:true,_reviewedScienceDaily:true,
        _eligibilityConceptId:released.get(q.id)})));
      for(const id of released.keys())allowed.delete(id);
    }
    if(!allowed.size)return results;
    const data=await readTopic(topicId);
    if(data?.topicId!==topicId||data.subject!==subject||Number(data.year)!==Number(year))
      throw Error('Daily question bank scope changed.');
    const questions=questionsForTopic(data,{includePreview:false});
    if(!Array.isArray(questions))throw Error('Daily question bank could not load.');
    const verified=new Map();
    for(const q of questions){
      if(!allowed.has(q?.id))continue;
      if(verified.has(q.id)||!reviewedDailyQuestion(q)||q.topicId!==topicId||allowed.get(q.id)!==q.conceptId)
        throw Error('A reviewed Daily question changed.');
      verified.set(q.id,q);
    }
    if(verified.size!==allowed.size)throw Error('A reviewed Daily question is unavailable.');
    results.push(...verified.values());
    return results;
  }
  const results=[],topics=[...byTopic];
  // Preserve assignment order and reject the full load on a bad pin. Cap
  // concurrency when a mixed card spans much of the reviewed curriculum.
  for(let start=0;start<topics.length;start+=4){
    const batch=await Promise.all(topics.slice(start,start+4).map(loadTopic));
    for(const rows of batch)results.push(...rows.map(q=>presentReviewed(q,subject,year)));
  }
  return results;
}
