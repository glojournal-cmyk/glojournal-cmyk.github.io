import {version as policy} from '../policy.js';
import {papers as finalPapers} from './final-answer-papers.js';
import {paper,matches} from '../selection.js';
import {candidateAssignment,release as revisedRelease} from './higher-daily-150-candidate-20261129.js';
import {wordPaperAssignment as issuedWordSet,release as wordPaperRelease} from './y9-word-papers-daily-20261216.js';
// This dated release pins the exact 35 published revisions and their marking keys.
const topics = [
  [
    [
      "LUX-MATH-Y9-INDICES-009-AUTUMN-DEMAND-REWRITE-20261125",
      "B"
    ],
    [
      "LUX-MATH-Y9-INDICES-010-AUTUMN-DEMAND-REWRITE-20261125",
      "D"
    ],
    [
      "LUX-MATH-Y9-INDICES-015-DEMAND-UPGRADE-20261124",
      "A"
    ],
    [
      "LUX-MATH-Y9-INDICES-019-DEMAND-SECOND-PASS-REPAIR-20261125",
      "D"
    ],
    [
      "LUX-MATH-Y9-INDICES-022-AUTUMN-DEMAND-REWRITE-20261125",
      "E"
    ],
    [
      "LUX-MATH-Y9-INDICES-034-BALANCED-OPTION-ORDER-20261125",
      "A"
    ],
    [
      "LUX-MATH-Y9-INDICES-040-DISTRACTOR-REPAIR-20261124",
      "F"
    ]
  ],
  [
    [
      "LUX-MATH-Y9-STANDARD_FORM-002-DEMAND-UPGRADE-20261124",
      "B"
    ],
    [
      "LUX-MATH-Y9-STANDARD_FORM-014-CORE-EXPANSION-20261125",
      "D"
    ],
    [
      "LUX-MATH-Y9-STANDARD_FORM-021-POST35-QA-REPAIR-20261125",
      "B"
    ],
    [
      "LUX-MATH-Y9-STANDARD_FORM-026-FINAL-GATE-DISTRACTOR-REPAIR-20261125",
      "B"
    ],
    [
      "LUX-MATH-Y9-STANDARD_FORM-027-CORE-EXPANSION-20261125",
      "A"
    ],
    [
      "LUX-MATH-Y9-STANDARD_FORM-031-FINAL-GATE-DISTRACTOR-REPAIR-20261125",
      "C"
    ]
  ],
  [
    [
      "LUX-MATH-Y9-REARRANGING-007-AUTUMN-DEMAND-REWRITE-20261125",
      "A"
    ],
    [
      "LUX-MATH-Y9-REARRANGING-010-GRADE-DEMAND-REWRITE-20261125",
      "A"
    ],
    [
      "LUX-MATH-Y9-REARRANGING-011-POST35-QA-REPAIR-20261125",
      "D"
    ],
    [
      "LUX-MATH-Y9-REARRANGING-012-COMPOUND-OPTION-QA-REPAIR-20261125",
      "F"
    ],
    [
      "LUX-MATH-Y9-REARRANGING-019-GRADE-DEMAND-REWRITE-20261125",
      "D"
    ],
    [
      "LUX-MATH-Y9-REARRANGING-021-COMPOUND-OPTION-QA-REPAIR-20261125",
      "E"
    ],
    [
      "LUX-MATH-Y9-REARRANGING-030-GRADE-DEMAND-REWRITE-20261125",
      "F"
    ],
    [
      "LUX-MATH-Y9-REARRANGING-033-GRADE-DEMAND-REWRITE-20261125",
      "E"
    ],
    [
      "LUX-MATH-Y9-REARRANGING-036-GRADE-DEMAND-REWRITE-20261125",
      "B"
    ]
  ],
  [
    [
      "LUX-MATH-Y9-GRAPHS-010-BALANCED-OPTION-ORDER-20261125",
      "B"
    ],
    [
      "LUX-MATH-Y9-GRAPHS-013-AUTUMN-DEMAND-REWRITE-20261125",
      "D"
    ],
    [
      "LUX-MATH-Y9-GRAPHS-019-DEMAND-ORDER-RECONCILED-20261125",
      "D"
    ],
    [
      "LUX-MATH-Y9-GRAPHS-023-BALANCED-OPTION-ORDER-20261125",
      "B"
    ],
    [
      "LUX-MATH-Y9-GRAPHS-027-BALANCED-OPTION-ORDER-20261125",
      "A"
    ],
    [
      "LUX-MATH-Y9-GRAPHS-032-GRADE-DEMAND-REWRITE-20261125",
      "E"
    ]
  ],
  [
    [
      "LUX-MATH-Y9-SIMULTANEOUS-007-AUTUMN-DEMAND-REWRITE-20261125",
      "F"
    ],
    [
      "LUX-MATH-Y9-SIMULTANEOUS-014-FINAL-DEMAND-CANDIDATE-20261125",
      "C"
    ],
    [
      "LUX-MATH-Y9-SIMULTANEOUS-015-DEMAND-ORDER-RECONCILED-20261125",
      "D"
    ],
    [
      "LUX-MATH-Y9-SIMULTANEOUS-023-DEMAND-ORDER-RECONCILED-20261125",
      "C"
    ],
    [
      "LUX-MATH-Y9-SIMULTANEOUS-026-DEMAND-UPGRADE-20261124",
      "B"
    ],
    [
      "LUX-MATH-Y9-SIMULTANEOUS-035-PRIORITY-CONTENT-REVIEW-20261124",
      "E"
    ],
    [
      "LUX-MATH-Y9-SIMULTANEOUS-036-BALANCED-OPTION-ORDER-20261125",
      "A"
    ]
  ]
];
export const dailyURL = '/study/maths/higher-practice/?daily=1';
const taskId = 'maths-daily';
const legacyRelease = 'higher-35-20261125';
// Scheduled cutover: London calendar day, preserving prior dates. Release branch only until merged.
export const activationDay = '2026-12-01';
// Re-use only the fifteen previously issued five-topic papers. No bank flags change.
export const EXPANDED_FIVE=true;
const cycleDay='2027-01-05', cycleVersion='five-150-20270105';
// Original written workbooks and mocks retain their own marking schemes.
import {papers as expandedPapers} from './final-answer-v2.js'
import {papers as extendedPapers} from './final-answer-v3.js'
const extendedVersion='daily-final-v3'
const expandedVersion='daily-final-v2'
const finalVersion='daily-final-v1'
function finalPaper(day,lists=finalPapers){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<cycleDay)return []
 const n=(Date.parse(day+'T00:00:00Z')-Date.parse(cycleDay+'T00:00:00Z'))/86400000
 if(!Number.isInteger(n)||new Date(day+'T00:00:00Z').toISOString().slice(0,10)!==day)return []
 // Preserve the verified five-family halves of the old rotation.
 const priorDay=new Date(Date.parse(cycleDay+'T00:00:00Z')+Math.floor(n/2)*86400000).toISOString().slice(0,10)
 const rows=paper(priorDay).slice((n%2)*5,(n%2)*5+5)
 const daily=lists.map(list=>list[n%list.length].slice())
 return n%2?[...daily,...rows]:[...rows,...daily]
}
function revisedSet(day,start){
 if(start===extendedVersion)return finalPaper(day,extendedPapers);
 if(start===expandedVersion)return finalPaper(day,expandedPapers);
 if(start===finalVersion)return finalPaper(day);
 if(start===policy)return paper(day);
 if(start===legacyRelease)return [];
 if(day<cycleDay||!(start===cycleVersion||(start===activationDay&&EXPANDED_FIVE)))return candidateAssignment(day,start);
 const time=Date.parse(day+'T00:00:00Z');
 if(!Number.isFinite(time)||new Date(time).toISOString().slice(0,10)!==day)return [];
 const offset=((time-Date.parse(cycleDay+'T00:00:00Z'))/86400000)%15;
 return candidateAssignment(new Date(Date.parse(activationDay+'T00:00:00Z')+offset*86400000).toISOString().slice(0,10),activationDay);
}
// Retain the old 35-question assignment if a dated card was already issued.
export function rotationStart(day,task){
 if(task?.planDate===day&&task.id===taskId&&task.approvedQuestionIds?.length===10){
  const latest=finalPaper(day,extendedPapers)
  if(latest.length===10&&latest.every(([id,key],i)=>task.approvedQuestionIds[i]===id&&task.approvedCorrectOptionByQuestion?.[id]===key))return extendedVersion
  const newer=finalPaper(day,expandedPapers)
  if(newer.length===10&&newer.every(([id,key],i)=>task.approvedQuestionIds[i]===id&&task.approvedCorrectOptionByQuestion?.[id]===key))return expandedVersion
  const pins=finalPaper(day)
  if(pins.length===10&&pins.every(([id,key],i)=>task.approvedQuestionIds[i]===id&&task.approvedCorrectOptionByQuestion?.[id]===key))return finalVersion
 }
 if(matches(day,task))return policy;
 if(day<'2027-01-05'||task?.planDate!==day||task.id!==taskId||task.approvedQuestionIds?.length!==10)return activationDay;
 if(revisedSet(day,cycleVersion).length===10&&revisedSet(day,cycleVersion).every(([id,k],i)=>task.approvedQuestionIds[i]===id&&task.approvedCorrectOptionByQuestion?.[id]===k))return cycleVersion;
 return legacyAssignment(day).every(([id,k],i)=>task.approvedQuestionIds[i]===id&&task.approvedCorrectOptionByQuestion?.[id]===k)?legacyRelease:activationDay;
}
function wordPaperAssignment(day,start){
 if(start===legacyRelease)return [];
 return issuedWordSet(day);
}
export function usesRevisedBank(day, start=activationDay){return revisedSet(day,start).length===10;}
// Y9 Word papers (200 items) follow the 15 revised days: 2026-12-16 to 2027-01-04.
export function usesWordPaperBank(day, start=activationDay){return !usesRevisedBank(day,start)&&wordPaperAssignment(day,start).length===10;}
export function releaseForDay(day,start=activationDay){if(start===extendedVersion||start===expandedVersion||start===finalVersion||start===policy)return start;return usesRevisedBank(day,start)?revisedRelease:usesWordPaperBank(day,start)?wordPaperRelease:legacyRelease;}
const london = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/London', year:'numeric', month:'2-digit', day:'2-digit'});
export function schoolDay(instant = new Date()) {
  const parts = Object.fromEntries(london.formatToParts(instant).map(p => [p.type,p.value]));
  return [parts.year,parts.month,parts.day].join('-');
}
export function assignment(day,start=activationDay) {
  if(start===legacyRelease)return legacyAssignment(day);
  const revised=revisedSet(day,start);
  if(revised.length===10)return revised;
  const wordPapers=wordPaperAssignment(day,start);
  if(wordPapers.length===10)return wordPapers;
  return legacyAssignment(day);
}
function legacyAssignment(day) {
  const ordinal = (Date.parse(day+'T00:00:00Z') - Date.UTC(2026,10,25)) / 86400000;
  if (!Number.isInteger(ordinal) || ordinal < 0) return [];
  const pair = topics.map((pool,i) => [0,1].map(k => pool[(2*ordinal+i+k)%pool.length]));
  return [...pair.map(p=>p[0]), ...pair.map(p=>p[1])];
}
export function dailyAnswer(day,id,choice,now = new Date(),start=activationDay) {
  const item = assignment(day,start).find(([key]) => key===id);
  if (!item || !/^[A-F]$/.test(choice) || schoolDay(now)!==day) throw Error('Reopen today’s Maths Daily assignment.');
  return {questionId:id, selectedOptionId:choice, correct:choice===item[1], at:now.toISOString(),
    day, subject:'maths', year:9, dailyTaskId:taskId, bankVersion:releaseForDay(day,start),
    formal:true, assisted:false, hintUsed:false, scaffolded:false, repair:false, recoveryFor:null};
}
export function dailyScore(rows,day,start=activationDay) {
  const release=releaseForDay(day,start);
  const choices = new Map(), keys = new Map(assignment(day,start));
  for(const a of rows || []) {
    if(a?.day!==day || a.dailyTaskId!==taskId || a.bankVersion!==release ||
       a.attemptId!==[taskId,day,a.questionId].join(':') || !keys.has(a.questionId) ||
       a.subject!=='maths'||a.year!==9||a.formal!==true||a.repair!==false||
       a.assisted!==false||a.hintUsed!==false||a.scaffolded!==false||a.recoveryFor||
       !/^[A-F]$/.test(a.selectedOptionId)||a.correct!==(a.selectedOptionId===keys.get(a.questionId))||
       !Number.isFinite(Date.parse(a.at))||schoolDay(new Date(a.at))!==day) continue;
    const old=choices.get(a.questionId);
    choices.set(a.questionId,old===undefined||old===a.selectedOptionId?a.selectedOptionId:null);
  }
  let correct=0;
  for (const [id,choice] of choices) if (choice===keys.get(id)) correct++;
  return {choices,correct,submitted:choices.size,passed:choices.size===10&&correct>=9};
}
// Both the student player and Home derive their ten immutable keys from this release.
export function releasedMathsTask(day, rows, start=activationDay) {
  const keys = assignment(day,start);
  if (keys.length !== 10) return null;
  const result = dailyScore(rows, day, start);
  return {
    id:taskId, title:'Year 9 Higher Maths MCQ', planDate:day, dailyV3:true, planVersion:3,
    assignedSubject:'maths', assignedYear:9, target:10, xp:0, href:dailyURL,
    approvedQuestionIds:keys.map(([id])=>id), approvedCorrectOptionByQuestion:Object.fromEntries(keys),
    progress:result.passed ? 10 : result.correct, done:result.passed,
    detail:result.submitted+'/10 answered · '+result.correct+' correct · 9/10 to pass'
  };
}
// An earned bonus contributes one completed Daily task without replacing an assigned task.
export function includeEarnedMaths(tasks,rows,day,start=activationDay) {
  if(start===activationDay)start=rotationStart(day,tasks.find(t=>t.id===taskId));
  const release=releaseForDay(day,start);
  if (!rows?.some(a=>a?.dailyTaskId===taskId && a.day===day && a.bankVersion===release)) return tasks;
  const result=dailyScore(rows,day,start);
  const existing=tasks.find(t=>t.id===taskId);
  if (existing) {
    if (!existing.dailyV3 || existing.supplyBlocked || existing.href!==dailyURL) return tasks;
    const scored=releasedMathsTask(day,rows,start);
    if (!scored || !scored.approvedQuestionIds.every((id,i)=>existing.approvedQuestionIds?.[i]===id &&
        existing.approvedCorrectOptionByQuestion?.[id]===scored.approvedCorrectOptionByQuestion[id])) return tasks;
    if (existing.progress===scored.progress && existing.done===scored.done && existing.detail===scored.detail) return tasks;
    return tasks.map(t=>t===existing ? {...t,progress:scored.progress,done:scored.done,detail:scored.detail} : t);
  }
  if (!result.passed) return tasks;
  return [...tasks,{id:taskId,title:'Higher Maths Daily',detail:result.correct+'/10 correct · counted into today',
    planDate:day,assignedYear:9,assignedSubject:'maths',progress:10,target:10,done:true,xp:0,href:dailyURL}];
}
