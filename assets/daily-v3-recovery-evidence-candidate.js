// Candidate V3 Recovery evidence evaluator. Read-only; NOT a scoring entrypoint.
// Only signed language and Year 9 pinned assignments are covered here.
// Vocabulary, Maths, Year 8 mastery and replacement plans need separate policies.
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&
 Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(Date.parse(d+'T12:00:00Z')).toISOString().slice(0,10)===d;
const age=(today,date)=>validDay(today)&&validDay(date)?
 (Date.parse(today+'T12:00:00Z')-Date.parse(date+'T12:00:00Z'))/86400000:NaN;
const baseId=id=>String(id||'').split('@')[0];
const independent=e=>e.correct===true&&e.assisted!==true&&e.hintUsed!==true&&e.scaffolded!==true;
const actualDay=stamp=>{
 if(typeof stamp!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(stamp))return null;
 const time=Date.parse(stamp);if(!Number.isFinite(time))return null;
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(time)).map(x=>[x.type,x.value]));
 return [parts.year,parts.month,parts.day].join('-');
};
export function evaluateV3PinnedRecovery({state={},date,today,taskId,manifest}={}){
 const stop=reason=>({eligible:false,reason,originalCorrect:0,recoveryCorrect:0,complete:false});
 if(![1,2].includes(age(today,date)))return stop('outside-window');
 const row=state.dailyLog?.[date],tasks=row?.tasks;
 if(date<'2026-12-06'||row?.date!==date||!Array.isArray(tasks)||tasks.filter(t=>t.id===taskId).length!==1)return stop('missing-original-plan');
 const task=tasks.find(t=>t.id===taskId);
 if(task.dailyV3!==true||task.planDate!==date||task.supplyBlocked===true||task.done===true)return stop('unavailable-assignment');
 const language=taskId==='languages-standard';
 if(!language&&(!['y8-standard-b','due-review','weakness-review'].includes(taskId)||Number(task.assignedYear)!==9))return stop('unsupported-task');
 if(Number(task.target)!==10)return stop('invalid-target');
 const parts=language?['latin','french'].map(s=>({part:task.languageSplit?.[s],subject:s,year:8,count:5,entries:manifest?.languageGrammar?.[s]})):
 [{part:{...task,topicId:task.assignedTopic},subject:task.assignedSubject,year:9,count:10,entries:taskId==='due-review'?manifest?.year9Due:manifest?.year9Standard}];
 const allowed=new Map(),concepts=new Set();
 for(const {part,subject,year,count,entries} of parts){
  const ids=part?.approvedQuestionIds,map=part?.approvedConceptByQuestion;
  const declaredSubject=language?part?.subject:part?.assignedSubject;
  const declaredYear=language?part?.year:part?.assignedYear;
  if(!subject||declaredSubject!==subject||Number(declaredYear)!==year||
     (language&&Number(part?.target)!==5)||!part?.topicId||
     !Array.isArray(ids)||ids.length!==count||new Set(ids).size!==count||
     !map||Object.keys(map).length!==count)return stop('invalid-pins');
  const entry=(entries||[]).find(e=>e?.academicQA==='approved'&&e.taughtVerified===true&&
   e.subject===subject&&Number(e.year)===year&&e.topicId===part.topicId);
  if(!entry||!Array.isArray(entry.concepts))return stop('unapproved-topic');
  for(const id of ids){
   const concept=map[id];
   if(typeof id!=='string'||!id||typeof concept!=='string'||!concept||
      allowed.has(id)||concepts.has(concept)||
      !entry.concepts.some(g=>g.conceptId===concept&&Array.isArray(g.ids)&&g.ids.includes(id)))return stop('unapproved-or-duplicate-pin');
   allowed.set(id,{subject,year,topicId:part.topicId,concept});concepts.add(concept);
  }
 }
 const journal=Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[];
 const relevant=e=>e?.formal===true&&e.repair!==true&&typeof e.correct==='boolean'&&e.questionId&&actualDay(e.at)===e.day;
 const original=new Map(),recovered=new Map();
 const elsewhere=new Set(journal.filter(e=>relevant(e)&&e.dailyTaskId&&e.dailyTaskId!==taskId&&
  (e.day===date&&!e.recoveryFor||e.recoveryFor===date||e.day===today&&!e.recoveryFor)).map(e=>baseId(e.questionId)));
 const currentDayReservations=new Set(journal.filter(e=>relevant(e)&&e.day!==date&&
  !e.recoveryFor&&e.dailyTaskId).map(e=>e.day+':'+baseId(e.questionId)));
 for(const e of journal){
  if(!relevant(e)||e.dailyTaskId!==taskId)continue;
  const id=baseId(e.questionId),pin=allowed.get(id);
  if(!pin||elsewhere.has(id)||e.subject!==pin.subject||Number(e.year)!==pin.year||e.topicId!==pin.topicId)continue;
  if(e.day===date&&!e.recoveryFor&&!original.has(pin.concept))original.set(pin.concept,independent(e));
 }
 const originalCorrect=[...original.values()].filter(Boolean).length;
 if(!Number.isInteger(Number(task.progress))||Number(task.progress)!==originalCorrect)return stop('historical-evidence-mismatch');
 for(const e of journal){
  if(!relevant(e)||e.dailyTaskId!==taskId||e.recoveryFor!==date||
     ![1,2].includes(age(e.day,date))||e.day>today)continue;
  const id=baseId(e.questionId),pin=allowed.get(id);
  if(!pin||elsewhere.has(id)||currentDayReservations.has(e.day+':'+id)||e.subject!==pin.subject||
     Number(e.year)!==pin.year||e.topicId!==pin.topicId||
     original.has(pin.concept)||recovered.has(pin.concept))continue;
  recovered.set(pin.concept,independent(e));
 }
 const recoveryCorrect=[...recovered.values()].filter(Boolean).length;
 return {eligible:true,reason:'pinned-evidence-only',originalCorrect,recoveryCorrect,
  complete:originalCorrect+recoveryCorrect===10,remaining:10-originalCorrect-recoveryCorrect};
}


// Vocabulary is dynamic rather than a signed set of 30 question IDs.
// The trusted caller must supply the complete evidencePoolOnly output from
// the existing Daily vocabulary selector using verified taught source banks.
// Never derive the pool from a student's answer log or a URL parameter.
export function evaluateV3VocabularyRecovery({state={},date,today,subject,pool}={}){
 const stop=reason=>({eligible:false,reason,complete:false});
 if(!['french','latin'].includes(subject)||![1,2].includes(age(today,date)))return stop('outside-window-or-subject');
 const taskId=subject+'-vocab',row=state.dailyLog?.[date],tasks=row?.tasks;
 if(date<'2026-12-06'||row?.date!==date||!Array.isArray(tasks)||tasks.filter(t=>t.id===taskId).length!==1)return stop('missing-original-plan');
 const task=tasks.find(t=>t.id===taskId);
 if(task.dailyV3!==true||task.planDate!==date||task.vocabSplit!==true||task.supplyBlocked===true||task.done===true||Number(task.target)!==30)return stop('unavailable-assignment');
 if(!Array.isArray(pool)||!pool.length)return stop('missing-verified-pool');
 const pins=new Map(),concepts=new Set(),olderTerms=new Set(),newerTerms=new Set();
 const prefix8=subject+'-y8-vocab-',prefix9=subject+'-y9-vocab-';
 for(const p of pool){
  const year=Number(p?.year),prefix=year===8?prefix8:year===9?prefix9:null;
  if(!prefix||typeof p?.concept!=='string'||!p.concept.startsWith(prefix)||p.concept.length<=prefix.length||
     typeof p.questionId!=='string'||!p.questionId||!p.topicId)return stop('invalid-pool');
  const prior=pins.get(p.questionId);
  if(prior&&(prior.concept!==p.concept||prior.topicId!==p.topicId||prior.year!==year))return stop('ambiguous-pool');
  pins.set(p.questionId,{...p,year});concepts.add(p.concept);
  (year===8?olderTerms:newerTerms).add(p.concept.slice(prefix.length));
 }
 if([...newerTerms].some(t=>olderTerms.has(t)))return stop('cross-year-duplicate');
 const journal=Array.isArray(state.formalAttemptLog)?state.formalAttemptLog:[];
 const original=new Set(),recovered=new Set(),reserved=new Set();
 const qualifies=e=>{
  const pin=pins.get(baseId(e?.questionId));
  return pin&&e.subject===subject&&e.dailyTaskId===taskId&&e.vocabConcept===pin.concept&&
    e.topicId===pin.topicId&&e.formal===true&&e.repair!==true&&independent(e)&&
    actualDay(e.at)===e.day ? pin.concept:null;
 };
 for(const [concept,ok] of Object.entries(state.dailyVocabByDay?.[date]?.[subject]?.splitConcepts||{})){
  if(ok===true&&concepts.has(concept))original.add(concept);
 }
 for(const e of journal){
  const concept=qualifies(e);
  if(!concept)continue;
  if(e.day===date&&!e.recoveryFor&&e.dailyVocab===subject)original.add(concept);
  // Do not award the same word to two missed dates or to today's task
  // on the same physical day. The earlier, already credited assignment wins.
  if(e.day!==date&&[1,2].includes(age(e.day,date))&&e.day<=today&&
     e.recoveryFor!==date)reserved.add(e.day+':'+concept);
 }
 const count=set=>({older:[...set].filter(c=>c.startsWith(prefix8)).length,
  newer:[...set].filter(c=>c.startsWith(prefix9)).length});
 const totals=set=>{const c=count(set);return Math.min(20,c.older)+Math.min(10,c.newer)};
 if(Number(task.progress)!==totals(original))return stop('historical-evidence-mismatch');
 for(const e of journal){
  const concept=qualifies(e);
  if(!concept||e.recoveryFor!==date||![1,2].includes(age(e.day,date))||e.day>today||
    original.has(concept)||reserved.has(e.day+':'+concept))continue;
  recovered.add(concept);
 }
 const combined=new Set([...original,...recovered]),c=count(combined);
 const older=Math.min(20,c.older),newer=Math.min(10,c.newer);
 const used=totals(original),progress=older+newer;
 return {eligible:true,reason:'split-vocab-evidence-only',originalCorrect:used,recoveryCorrect:progress-used,
  progress,older,newer,remainingOlder:20-older,remainingNewer:10-newer,complete:progress===30};
}
