import {historyForDay} from './formal-history-date-index-20261228.js?runtime=a162202612310001';
import {DAILY_ELIGIBILITY_VERSION, usesLanguageVocabulary, vocabularyIdentity} from './daily-eligibility-20261230.js';
// Shared, evidence-based total for the two Year 7–8 Daily Vocabulary tasks.
// Session scores must never replace this count. Each question ID earns daily
// credit at most once, and a later wrong answer cannot erase earlier credit.
export const DAILY_VOCAB_TARGET = 30;

export function vocabularyEvidence(state, subject, day) {
  const marks = new Map();
  const add = (concept, correct) => {
    const id = vocabularyIdentity(subject, concept);
    if (id && typeof correct === 'boolean') marks.set(id, marks.get(id) === true || correct);
  };
  const row = state.dailyVocabByDay?.[day]?.[subject] || {};
  for (const [concept, correct] of Object.entries(row.splitConcepts || {})) add(concept, correct);
  for (const answer of historyForDay(state.formalAttemptLog, day)) {
    if (answer?.day === day && answer.dailyTaskId === subject + '-vocab' &&
        answer.subject === subject && answer.dailyVocab === subject && answer.formal === true &&
        !answer.repair && !answer.recoveryFor && !answer.assisted && !answer.hintUsed && !answer.scaffolded) {
      add(answer.vocabConcept, answer.correct);
    }
  }
  return marks;
}

export function languageVocabularyTask(state, task, day) {
  if (task.done || usesLanguageVocabulary(task) || task.target !== DAILY_VOCAB_TARGET) return task;
  const subject = task.id.slice(0, -6);
  const prior = task.vocabSplit ? dailyVocabTotal(state, subject, day).progress : 0;
  const progress = Math.max(prior, Number(task.progress) || 0);
  if (progress >= task.target) return task;
  const concepts = [...vocabularyEvidence(state, subject, day)].filter(([, correct]) => correct).map(([id]) => id).sort();
  // An aggregate without matching identities cannot safely be combined with
  // a fresh word pool. Keep the dated legacy assignment in this case.
  if (concepts.length < progress) return task;
  const {vocabSplit, ...assignment} = task;
  return {...assignment, eligibilityVersion:DAILY_ELIGIBILITY_VERSION, progress, supplyBlocked:false, xp:task.xp||15,
    assignedSubject:subject, assignedYear:8,
    href:`/study/${subject}/practise?daily=1&locked=1&year=8&mode=y8vocab&task=${task.id}`,
    detail:'30 distinct correct vocabulary words across the language bank.',
    vocabularyBaseline:{progress, concepts}};
}

export function dailyVocabTotal(state = {}, subject, day) {
  const date = day || state.today;
  const row = state.dailyVocabByDay?.[date]?.[subject] || {};
  const splitPlan=(state.today===date?state.daily:state.dailyLog?.[date]?.tasks)||[];
  const task = splitPlan.find(item => item.id === subject + '-vocab');
  if (usesLanguageVocabulary(task)) {
    const marks = vocabularyEvidence(state, subject, date);
    const baseline = task.vocabularyBaseline;
    const known = new Set(baseline?.concepts || []);
    const fresh = [...marks].filter(([id, correct]) => correct && !known.has(id)).length;
    const correct = Math.min(DAILY_VOCAB_TARGET, (baseline?.progress || 0) + fresh);
    return {subject, eligibilityVersion:task.eligibilityVersion, attempts: new Set([...known, ...marks.keys()]).size, correct,
      target:DAILY_VOCAB_TARGET, progress:correct, passed:correct === DAILY_VOCAB_TARGET};
  }
  if(splitPlan.some(t=>t.id===subject+'-vocab' && t.vocabSplit===true)){
    const older=new Set(), newer=new Set(), attempts=new Set();
    const add=(concept,correct)=>{
      if(typeof concept!=='string')return;
      const bucket=concept.startsWith(subject+'-y8-vocab-')?older:
        concept.startsWith(subject+'-y9-vocab-')?newer:null;
      if(!bucket)return;
      attempts.add(concept);
      if(correct===true)bucket.add(concept);
    };
    for(const [concept,ok] of Object.entries(row.splitConcepts||{}))add(concept,ok);
    for(const a of historyForDay(state.formalAttemptLog,date)){
      if(a?.day!==date || a.dailyTaskId!==subject+'-vocab' || a.subject!==subject ||
         a.dailyVocab!==subject || a.formal!==true || a.repair || a.recoveryFor ||
         a.assisted || a.hintUsed || a.scaffolded || typeof a.correct!=='boolean')continue;
      add(a.vocabConcept,a.correct);
    }
    const correct=Math.min(20,older.size)+Math.min(10,newer.size);
    return {subject,vocabSplit:true,attempts:attempts.size,correct,target:30,passed:correct===30,progress:correct};
  }
  const items = { ...(row.items && typeof row.items === "object" ? row.items : {}) };
  const concepts = { ...(row.conceptByQuestion || {}) };
  const conceptKey = id => concepts[id] || id;
  // Merge dated formal answers into the day-specific ledger. This also
  // restores genuine answers saved before the dedicated vocabulary ledger.
  for (const answer of historyForDay(state.formalAttemptLog,date)) {
    // Older saved quizzes recorded the task ID but not dailyVocab.
    const assigned = answer?.dailyVocab === subject ||
      (answer?.dailyTaskId === subject + "-vocab" && answer?.subject === subject);
    if (answer?.day !== date || !assigned || !answer?.questionId ||
        (answer?.subject && answer.subject !== subject) ||
        (answer?.dailyTaskId && answer.dailyTaskId !== subject + "-vocab") ||
        (answer?.dailyVocab && answer.dailyVocab !== subject) ||
        answer?.recoveryFor || answer?.formal === false ||
        answer?.repair === true ||
        typeof answer.correct !== "boolean") continue;
    const id = String(answer.questionId);
    if (typeof answer.vocabConcept === 'string' && answer.vocabConcept) concepts[id] = answer.vocabConcept;
    // Once an answer is correct, later incorrect submissions never erase it.
    items[id] = !!items[id] || !!answer.correct;
  }
  // Do not erase a correct count the iPad has ALREADY saved in today's
  // original Daily Task or dated Daily Record. These are lower bounds only,
  // never guesses based on visits, XP, unrelated topics, or another date.
  const taskId = subject + "-vocab";
  const earlier = [
    ...(state.today === date ? (state.daily || []).filter(t =>
      t?.id === taskId && t.planDate === date) : []),
    ...((state.dailyLog?.[date]?.tasks || []).filter(t => t?.id === taskId))
  ];
  const savedCorrect = Math.min(DAILY_VOCAB_TARGET, earlier.reduce((max, t) =>
    Math.max(max, Math.max(0, Number(t.progress) || 0)), 0));
  // Legacy iPad saves sometimes retained 29/30 in Daily/dated tasks, but
  // discarded most of the question-ID ledger on quota failure. The live
  // marker records only NEW, actually correct question IDs after a frozen
  // pre-answer baseline. Repeated IDs can never add a second credit.
  const baseline=Math.max(0,Math.min(DAILY_VOCAB_TARGET,Number(row.baselineProgress)||0));
  const verifiedExtras=new Set(Object.entries(row.additionalCorrectIds||{})
    .filter(([,ok])=>ok===true).map(([id])=>conceptKey(id))).size;
  const carried=Math.min(DAILY_VOCAB_TARGET,baseline+verifiedExtras);
  const attempts = Math.max(new Set(Object.keys(items).map(conceptKey)).size, savedCorrect,carried);
  const correct = Math.max(new Set(Object.keys(items).filter(id=>items[id]).map(conceptKey)).size, savedCorrect,carried);
  return {
    subject, attempts, correct, target: DAILY_VOCAB_TARGET,
    passed: correct >= DAILY_VOCAB_TARGET,
    progress: Math.min(DAILY_VOCAB_TARGET, correct)
  };
}

// Read-only bridge for last-answer receipts from older iPads. Never use
// before=29 as a score. Require the matching 29 independently on this day.
export function legacyFinalCredit(state,subject,questionId){
  const day=state.today,id=subject+'-vocab';
  const task=state.daily?.find(t=>t.id===id&&t.planDate===day);
  const dated=state.dailyLog?.[day]?.tasks?.find(t=>t.id===id);
  if(!task||[task,dated].some(t=>t&&(t.dailyV3||t.vocabSplit||usesLanguageVocabulary(t)||t.planVersion===3||
     (t.planDate&&t.planDate!==day)||Number(t.target)!==DAILY_VOCAB_TARGET||
     (t.approvedQuestionIds?.length&&!t.approvedQuestionIds.includes(questionId)))))return null;
  const row=state.dailyVocabByDay?.[day]?.[subject]||{};
  const total=dailyVocabTotal(state,subject,day);
  if(total.progress!==DAILY_VOCAB_TARGET-1)return null;
  const concepts=new Map(Object.entries(row.conceptByQuestion||{}));
  const known=new Set(row.baselineKnownIds||[]);
  for(const source of [row.items,row.additionalCorrectIds])
    for(const [k,ok] of Object.entries(source||{}))if(ok===true)known.add(k);
  for(const a of historyForDay(state.formalAttemptLog,day)){
    if(a?.day!==day||a.recoveryFor||a.repair||a.formal===false||
      (a.subject&&a.subject!==subject)||(a.dailyTaskId&&a.dailyTaskId!==id)||
      (a.dailyVocab&&a.dailyVocab!==subject)||!(a.dailyTaskId===id||a.dailyVocab===subject))continue;
    if(a.vocabConcept)concepts.set(a.questionId,a.vocabConcept);
    if(a.correct===true)known.add(a.questionId);
  }
  const concept=k=>concepts.get(k)||k;
  if([...known].some(k=>k===questionId||concept(k)===concept(questionId)))return null;
  // Fold previously counted extras into the proven baseline just once.
  return {...row,baselineProgress:total.progress,baselineKnownIds:[...known],
    additionalCorrectIds:{[questionId]:true}};
}
