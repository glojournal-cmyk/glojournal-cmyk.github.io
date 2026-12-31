const nightIds=new Set(["daily-latin-legacy-a-bonus", "daily-latin-legacy-n-annus", "daily-latin-legacy-n-aqua", "daily-latin-legacy-n-bellum", "daily-latin-legacy-n-dea", "daily-latin-legacy-n-deus", "daily-latin-legacy-n-mare", "daily-latin-legacy-n-nox", "daily-latin-y9-audio-from-english", "daily-latin-y9-moneo-from-english", "daily-latin-y9-porto-from-english", "daily-latin-y9-porto-to-english", "daily-latin-y9-puella-from-english", "daily-latin-y9-puella-to-english", "daily-latin-y9-puer-from-english", "daily-latin-y9-puer-to-english", "daily-latin-y9-servus-from-english", "daily-latin-y9-servus-to-english", "daily-latin-y9-templum-from-english", "daily-latin-y9-templum-to-english", "daily-latin-y9-traho-from-english", "daily-latin-y9-traho-to-english", "la-y8-src-11aug-prep-03", "la-y8-src-11aug-prep-04", "la-y8-src-11aug-prep-05", "la-y8-src-11aug-prep-11", "la-y8-src-11aug-small-01", "la-y8-src-11aug-small-02", "la-y8-src-11aug-small-03", "la-y8-src-11aug-small-04", "la-y8-src-11aug-small-05", "la-y8-src-11aug-small-06", "la-y8-src-11aug-small-07", "la-y8-src-31jul-small-01", "la-y8-src-31jul-small-02", "la-y8-src-31jul-small-03", "la-y8-src-31jul-small-04", "la-y8-src-31jul-small-05", "la-y8-src-31jul-small-06", "la-y8-src-31jul-small-07", "la-y8-src-s1-04-e2l", "la-y8-src-s1-04-l2e", "la-y8-src-s1-05-e2l", "la-y8-src-s1-05-l2e", "la-y8-src-s1-08-e2l", "la-y8-src-s1-08-l2e", "la-y8-src-s1-09-e2l", "la-y8-src-s1-09-l2e", "la-y8-src-s1-11-e2l", "la-y8-src-s1-11-l2e", "la-y8-src-s10-03-e2l", "la-y8-src-s10-03-l2e", "la-y8-src-s10-07-e2l", "la-y8-src-s10-07-l2e", "la-y8-src-s10-08-e2l", "la-y8-src-s10-10-e2l", "la-y8-src-s10-10-l2e", "la-y8-src-s10-12-e2l", "la-y8-src-s10-12-l2e", "la-y8-src-s10-17-e2l", "la-y8-src-s10-17-l2e", "la-y8-src-s11-02-e2l", "la-y8-src-s11-02-l2e", "la-y8-src-s11-05-l2e", "la-y8-src-s11-11-e2l", "la-y8-src-s11-11-l2e", "la-y8-src-s11-12-e2l", "la-y8-src-s11-13-e2l", "la-y8-src-s11-13-l2e", "la-y8-src-s11-14-e2l", "la-y8-src-s11-14-l2e", "la-y8-src-s11-16-e2l", "la-y8-src-s11-16-l2e", "la-y8-src-s11-17-e2l", "la-y8-src-s11-19-e2l", "la-y8-src-s11-19-l2e", "la-y8-src-s12-02-e2l", "la-y8-src-s12-02-l2e", "la-y8-src-s12-08-e2l", "la-y8-src-s12-10-e2l", "la-y8-src-s12-10-l2e", "la-y8-src-s12-14-e2l", "la-y8-src-s12-15-e2l", "la-y8-src-s12-15-l2e", "la-y8-src-s12-18-e2l", "la-y8-src-s12-18-l2e", "la-y8-src-s12-19-e2l", "la-y8-src-s12-19-l2e", "la-y8-src-s12-20-e2l", "la-y8-src-s12-20-l2e", "la-y8-src-s2-01-e2l", "la-y8-src-s2-01-l2e", "la-y8-src-s2-02-e2l", "la-y8-src-s2-03-e2l", "la-y8-src-s2-04-e2l", "la-y8-src-s2-04-l2e", "la-y8-src-s2-05-e2l", "la-y8-src-s2-05-l2e", "la-y8-src-s2-08-e2l", "la-y8-src-s2-08-l2e", "la-y8-src-s3-01-l2e", "la-y8-src-s3-05-e2l", "la-y8-src-s3-06-e2l", "la-y8-src-s3-06-l2e", "la-y8-src-s3-10-e2l", "la-y8-src-s3-10-l2e", "la-y8-src-s3-12-e2l", "la-y8-src-s3-13-e2l", "la-y8-src-s3-13-l2e", "la-y8-src-s3-14-e2l", "la-y8-src-s3-14-l2e", "la-y8-src-s3-20-l2e", "la-y8-src-s3-22-e2l", "la-y8-src-s3-22-l2e", "la-y8-src-s4-02-e2l", "la-y8-src-s4-04-e2l", "la-y8-src-s4-04-l2e", "la-y8-src-s4-08-e2l", "la-y8-src-s4-08-l2e", "la-y8-src-s4-09-e2l", "la-y8-src-s4-09-l2e", "la-y8-src-s4-13-e2l", "la-y8-src-s4-13-l2e", "la-y8-src-s4-14-e2l", "la-y8-src-s5-06-e2l", "la-y8-src-s5-06-l2e", "la-y8-src-s5-07-e2l", "la-y8-src-s5-07-l2e", "la-y8-src-s5-08-e2l", "la-y8-src-s5-08-l2e", "la-y8-src-s5-10-e2l", "la-y8-src-s5-13-e2l", "la-y8-src-s5-13-l2e", "la-y8-src-s5-14-e2l", "la-y8-src-s5-14-l2e", "la-y8-src-s5-17-e2l", "la-y8-src-s5-17-l2e", "la-y8-src-s5-18-e2l", "la-y8-src-s5-19-e2l", "la-y8-src-s6-06-e2l", "la-y8-src-s6-06-l2e", "la-y8-src-s6-07-l2e", "la-y8-src-s6-08-l2e", "la-y8-src-s6-09-e2l", "la-y8-src-s6-09-l2e", "la-y8-src-s6-10-e2l", "la-y8-src-s6-11-e2l", "la-y8-src-s6-12-e2l", "la-y8-src-s6-12-l2e", "la-y8-src-s6-15-e2l", "la-y8-src-s6-15-l2e", "la-y8-src-s6-17-e2l", "la-y8-src-s7-02-e2l", "la-y8-src-s7-02-l2e", "la-y8-src-s7-04-e2l", "la-y8-src-s7-04-l2e", "la-y8-src-s7-05-e2l", "la-y8-src-s7-05-l2e", "la-y8-src-s7-12-e2l", "la-y8-src-s7-14-e2l", "la-y8-src-s7-14-l2e", "la-y8-src-s7-17-e2l", "la-y8-src-s7-17-l2e", "la-y8-src-s8-05-e2l", "la-y8-src-s8-06-e2l", "la-y8-src-s8-06-l2e", "la-y8-src-s8-08-e2l", "la-y8-src-s8-08-l2e", "la-y8-src-s8-10-e2l", "la-y8-src-s8-10-l2e", "la-y8-src-s8-11-e2l", "la-y8-src-s8-11-l2e", "la-y8-src-s8-13-e2l", "la-y8-src-s8-13-l2e", "la-y8-src-s8-15-e2l", "la-y8-src-s8-15-l2e", "la-y8-src-s8-16-e2l", "la-y8-src-s9-11-e2l", "la-y8-src-s9-12-e2l", "la-y8-src-s9-12-l2e", "la-y8-src-s9-15-l2e", "la-y8-src-s9-17-e2l"]);
import {LATIN_BOOKLET_GROUPS} from './latin-vocabulary-booklet-20261023.js';
import {V3_START_DATE,V3_APPROVED} from './daily-tasks-v3-20261122.js?runtime=a166202612310001';
import {isVocabularySubject, reviewedDailyQuestion, vocabularyIdentity} from './daily-eligibility-20261230.js';
// Only independent word meanings, spellings and dictionary entries count as Daily Vocab.
// Grammar transformations, sentences and comprehension belong to their own subject practice.
function directionOf(q) {
  const d=String(q?.stimulus?.direction||'').toLowerCase(),p=String(q?.prompt||'').toLowerCase();
  if(d.includes('english') && /english\s*(?:→|->|to)\s*(?:french|latin)/.test(d))return 'toForeign';
  if(/(?:french|latin)\s*(?:→|->|to)\s*english/.test(d))return 'toEnglish';
  if(/translate into (?:french|latin)|write the (?:french|latin) entry|write the (?:french|latin) word|write the (?:exact )?latin form|write the (?:exact )?french form/.test(p) ||
     /-e2l$|-e2f$|-from-english$/.test(q.id||''))return 'toForeign';
  if(/translate into english|english meaning|best english meaning/.test(p) ||
     /-l2e$|-f2e$|-to-english$/.test(q.id||''))return 'toEnglish';
  return null;
}
function isHeadword(q,subject) {
  const dir=directionOf(q),terms=q?.answer?.accepted||[],stim=String(q?.stimulus?.text||'').trim();
  if(!terms.length||!stim)return false;
  // Some older paradigm rows carry a vocabulary concept ID despite asking
  // for a declined or conjugated form from a table.
  if(/(?:exact .*form from the table|conjugate|decline the|complete the (?:ending|paradigm))/i.test(q.prompt||'')||
     /\b(?:case|tense|person|gender):\s*\S/i.test(stim))return false;
  // A taught word or compact dictionary/idiomatic chunk is vocabulary.
  // Do not silently remove useful multiword lexical items such as "près de"
  // or "faire du vélo"; still exclude full-sentence translation exercises.
  const foreign=String(dir==='toForeign'?terms[0]:stim).trim();
  const lexical=subject==='latin'?foreign.replace(/[!?]$/,''):foreign;
  // Sentence templates with an ellipsis are for Study/grammar, not word-only Daily Vocab.
  if(subject==='french' && /[…]/.test(lexical))return false;
  if(!lexical||/[!?;:\n]|[.]$/.test(lexical)||lexical.split(/\s+/).length>6)return false;
  if(subject==='french' &&
    /^(?:je\b|j['’]|tu\b|elle\b|nous\b|vous\b|ils\b|elles\b)/i.test(foreign))return false;
  if(subject==='french' && /^il\s/i.test(foreign) &&
    !/^il\s+(?:fait|y\s+a|pleut|neige|gèle)\b/i.test(foreign))return false;
  if(subject==='latin' && /^(?:ego|tu|nos|vos)\s/i.test(foreign))return false;
  return true;
}
export function vocabularyQuestion(q, subject) {
  const prefix=subject==='french'?'fr':subject==='latin'?'la':'';
  return !!prefix && q?.status!=='disabled' && q?.formal!==false &&
    String(q?.conceptId||'').startsWith(`${prefix}-y8-concept-vocab-`) &&
    ['typed_exact','typed_equivalent','controlled_translation'].includes(q.format) &&
    Array.isArray(q.answer?.accepted) && q.answer.accepted.length>0 && isHeadword(q,subject);
}

function hash(text) {
  let value = 2166136261;
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0;
  return value;
}

function dayDistance(today, before) {
  return (Date.parse(`${today}T12:00:00Z`) - Date.parse(`${before}T12:00:00Z`)) / 86400000;
}

const wordKey = text => String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/[’‘]/g,"'").toLowerCase().replace(/\([^)]*\)/g,'').replace(/[^a-z0-9' ]/g,'').replace(/\s+/g,' ').trim();

function languageExposure({subject, day, candidates, byId, legacyVocabulary, ledger, formalAttemptLog}) {
  const aliases=new Map(legacyVocabulary.map(row=>[
    row.id, vocabularyIdentity(subject,subject+'-y8-vocab-'+wordKey(row[subject]))
  ]));
  const identities=new Map();
  const normalise=concept=>{
    if(!concept)return null;
    if(!identities.has(concept))identities.set(concept,vocabularyIdentity(subject,concept));
    return identities.get(concept);
  };
  const identity=(concept,id)=>normalise(concept)||normalise(byId.get(id))||aliases.get(id);
  const exposure=new Map();
  const record=(id,date,correct,firstAt=null)=>{
    if(!candidates.has(id)||typeof correct!=='boolean'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>=day)return;
    let dates=exposure.get(id);
    if(!dates)exposure.set(id,dates=new Map());
    const previous=dates.get(date);
    // One exposure per word and date. Independent first answers take
    // precedence over older aggregate data or results from a second direction.
    if(!previous||(firstAt!==null&&(previous.firstAt===null||firstAt<previous.firstAt))||
       (firstAt===null&&previous.firstAt===null&&correct&&!previous.correct)){
      dates.set(date,{correct,firstAt});
    }
  };
  for(const [date,subjects] of Object.entries(ledger)){
    const row=subjects?.[subject];
    for(const [concept,correct] of Object.entries(row?.splitConcepts||{}))record(identity(concept),date,correct);
    for(const [id,correct] of Object.entries(row?.items||{}))
      record(identity(row?.conceptByQuestion?.[id],id),date,correct);
  }
  for(const answer of formalAttemptLog){
    if(answer?.subject!==subject||answer.formal!==true||typeof answer.correct!=='boolean'||
       answer.repair||answer.recoveryFor||answer.assisted||answer.hintUsed||answer.scaffolded)continue;
    record(identity(answer.vocabConcept,answer.questionId),answer.day,answer.correct,
      String(answer.at||answer.day));
  }
  return exposure;
}

function weightedWordOrder(seed,id,dates,day) {
  let correct=0,last='';
  for(const [date,result] of dates||[]){
    if(result.correct)correct++;
    if(date>last)last=date;
  }
  const attempts=dates?.size||0;
  const mastery=(correct+1.5)/(attempts+3);
  const gap=last?dayDistance(day,last):Infinity;
  const recency=gap<=2?0.08:gap<=7?0.33:1;
  const weight=(1+2.5/(attempts+1))*(0.45+1.35*(1-mastery))*recency;
  // Mix the hash before the exponential draw so related word IDs do not
  // have closely correlated ranks. The draw remains stable across reloads.
  let value=hash(seed+':word:'+id);
  value=Math.imul(value^(value>>>16),0x85ebca6b);
  value=Math.imul(value^(value>>>13),0xc2b2ae35);
  const uniform=(((value^(value>>>16))>>>0)+0.5)/4294967296;
  return -Math.log(uniform)/weight;
}

export function selectDailyVocabulary({subject, items = [], year9Items = [], day, seed = day,
  ledger = {}, reviews = {}, spellingDue = {}, seenCorrect = {}, legacyVocabulary = [], size = 30,
  topicLearning = {}, approvedYear9Vocabulary = V3_APPROVED.year9Vocabulary, evidencePoolOnly = false, recoveryQuestionPoolOnly = false, recoveryReservations = null, formalAttemptLog = [], languageOnly = false, weightedOrder = true, approvedVariantRotation = false, vocabularyMarks = new Map(), baselineConcepts = []}) {
  if (!isVocabularySubject(subject)) return [];
  const words=new Map(),byId=new Map(),year8Terms=new Set();
  const add=(q,year9=false)=>{
    if(!q?.id||!Array.isArray(q.answer?.accepted)||!q.answer.accepted.length)return;
    if(languageOnly&&!reviewedDailyQuestion(q))return;
    const dir=directionOf(q);
    const term=String(q._vocabTerm||((dir==='toForeign')?q.answer.accepted[0]:q.stimulus?.text)||'').trim();
    const key=wordKey(term);
    if(!key)return;
    // A lexical item counts once, even if another Year 8 topic tests it
    // under a different conceptId or in the opposite translation direction.
    if(!languageOnly&&year9&&year8Terms.has(key))return;
    const concept=`${subject}-${year9?'y9':'y8'}-vocab-${key}`;
    if(!words.has(concept))words.set(concept,[]);
    if(!words.get(concept).some(x=>x.id===q.id))words.get(concept).push(q);
    byId.set(q.id,concept);
    if(!year9)year8Terms.add(key);
  };
  for(const q of items){
    if(!vocabularyQuestion(q,subject)||(!languageOnly&&topicLearning[q.topicId]===false))continue;
    add(q,false);
  }
  // Include the entire existing Year 7–8 learner word bank, not just words
  // which already happen to have a matching enabled curriculum question.
  // Keep historic question IDs and their saved learning records untouched.
  for(const row of legacyVocabulary){
    if(Number(row.year??8)>8)continue;
    const foreign=String((subject==='french'?row.french:row.latin)||'').trim();
    if(!foreign||year8Terms.has(wordKey(foreign)))continue;
    const meaning=String(row.english||'').trim();
    if(!meaning)continue;
    const id='daily-'+subject+'-legacy-'+String(row.id);
    const q={
      id,conceptId:(subject==='french'?'fr':'la')+'-y8-concept-vocab-legacy-'+String(row.id),
      topicId:'daily-'+subject+'-legacy',topic:'Year 7–8 vocabulary',year:8,
      status:'enabled',formal:true,format:'typed_exact',
      prompt:'VOCAB — Give the English meaning of this '+(subject==='french'?'French':'Latin')+' word.',
      stimulus:{text:foreign,direction:(subject==='french'?'French':'Latin')+' → English'},
      answer:{mode:'exact_or_equivalent',accepted:[meaning,...(row.extra||[])].filter(Boolean)},
      feedback:{short:foreign+' means '+meaning+'.',steps:[foreign+' → '+meaning+'.'],remember:foreign+' ↔ '+meaning},
      task:{label:'VOCAB',instruction:'Translate the learned word or short phrase.'}
    };
    if(isHeadword(q,subject))add(q,false);
  }
  // Chapter 1–2 revision + the separate Numbers page belong to the older
  // pool, never to the daily quota of three new Year 9 words. Booklet variants
  // join old word concepts so existing iPad successes are NOT reset.
  if(subject==='latin')for(const book of LATIN_BOOKLET_GROUPS){
    if(!book.chapters.some(c=>c===1||c===2||c==='Numbers'))continue;
    const word=book.headword,latin=book.entries.join(' / ');
    const meanings=book.english.join('; ');
    const key=wordKey(word);
    const englishHint=book.accepted.find(x=>x.length<50&&!/[;,()]/.test(x))||meanings;
    for(const toEnglish of [true,false]){
      const id='daily-latin-booklet-y8-'+key+'-'+(toEnglish?'to-english':'from-english');
      const acceptedLatin=word==='a/ab'?['a','ab','a/ab']:
        word==='e/ex'?['e','ex','e/ex']:[word];
      const q={
        id,conceptId:'la-y8-concept-vocab-booklet-'+key,
        topicId:'daily-latin-booklet-chapter-1-2-numbers',topic:'Year 7–8 Latin vocabulary',
        year:8,status:'enabled',formal:true,format:'typed_exact',
        _vocabTerm:word,_bookletCanonical:true,_bookletChapters:book.chapters,
        _bookletEntries:book.entries,
        prompt:toEnglish?'VOCAB — Give the English meaning of this Latin word.':
          'VOCAB — Write the Latin word for this English meaning.',
        stimulus:{text:toEnglish?word:englishHint,
          direction:toEnglish?'Latin → English':'English → Latin'},
        answer:{mode:'exact_or_equivalent',accepted:toEnglish?book.accepted:acceptedLatin},
        feedback:{short:latin+' → '+meanings+'.',
          steps:[latin+' = '+meanings+'.'],remember:latin+' ↔ '+meanings},
        task:{label:'VOCAB',instruction:'Translate the learned Latin word.'}
      };
      if(isHeadword(q,'latin'))add(q,false);
    }
  }
  // V3 requires explicit teacher-taught and independently QA-approved headwords.
  // An internal Year 9 bank entry is NOT by itself evidence of teaching.
  const v3=day>=V3_START_DATE;
  const approvedYear9=new Map((approvedYear9Vocabulary?.[subject]||[])
    .filter(x=>x?.academicQA==='approved'&&(languageOnly||x?.taughtVerified===true)&&x?.topicId)
    .map(x=>[x.topicId+'|'+wordKey(x.term),x]));
  for(const q of year9Items){
    const entry=approvedYear9.get(q.topicId+'|'+wordKey(q._vocabTerm||(directionOf(q)==='toForeign'?q.answer?.accepted?.[0]:q.stimulus?.text)));
    if(v3&&!languageOnly&&!entry)continue;
    const year9=Number(q.year)===9&&String(q.conceptId||'').startsWith(
      (subject==='french'?'fr':'la')+'-y9-concept-vocab-');
    if(year9&&q.status!=='disabled'&&q.formal!==false&&isHeadword(q,subject)){
      const checked=v3&&entry?.english?.length&&directionOf(q)==='toEnglish'
        ? {...q,answer:{...q.answer,accepted:entry.english}} : q;
      add(checked,true);
    }
  }
  // Read-only candidate Recovery audit: use EXACTLY the same lexical pool
  // and Year 9 approval filter as Daily, before rotation or quota selection.
  if(evidencePoolOnly)return [...words].flatMap(([concept,variants])=>
    variants.map(q=>({questionId:q.id,concept,topicId:q.topicId,year:concept.includes('-y9-vocab-')?9:8})));
  // Recovery consumes the same checked question objects and lexical IDs,
  // including generated booklet and legacy variants. No additional word
  // generation or bypass of the taught Year 9 whitelist.
  if(recoveryQuestionPoolOnly)return [...words].flatMap(([concept,variants])=>
    variants.map(q=>({questionId:q.id,concept,topicId:q.topicId,
      year:concept.includes('-y9-vocab-')?9:8,question:{...q}})));
  if(languageOnly){
    const credited=new Set(baselineConcepts);
    for(const [concept,correct] of vocabularyMarks)if(correct===true)credited.add(concept);
    const candidates=new Map();
    for(const [concept,variants] of words){
      const id=vocabularyIdentity(subject,concept);
      if(!id||credited.has(id))continue;
      const choices=candidates.get(id)||[];
      for(const question of variants)choices.push({question,concept});
      candidates.set(id,choices);
    }
    const exposure=weightedOrder?languageExposure({subject,day,candidates,byId,legacyVocabulary,ledger,formalAttemptLog}):new Map();
    const order=new Map(Array.from(candidates.keys(),id=>[id,exposure.size
      ?weightedWordOrder(seed,id,exposure.get(id),day):hash(`${seed}:word:${id}`)]));
    return [...candidates].sort(([a],[b])=>Number(vocabularyMarks.get(b)===false)-Number(vocabularyMarks.get(a)===false)||
      order.get(a)-order.get(b)||a.localeCompare(b))
      .slice(0,size).map(([id,choices],index)=>{
        const canonical=choices.filter(({question})=>question._bookletCanonical);
        // Only exact reviewed booklet equivalents compete; old cards retain their prior order.
        let pool=canonical.length?canonical:choices
        if(approvedVariantRotation&&canonical.length){
          const eq=q=>JSON.stringify([q.format,q.stimulus?.text,q.stimulus?.direction,[...(q.answer?.accepted||[])].sort()])
          const signed=new Set(canonical.map(x=>eq(x.question)))
          pool=choices.filter(x=>signed.has(eq(x.question))&&(canonical.includes(x)||nightIds.has(x.question.id)))
        }
        const {question,concept}=pool[hash(`${seed}:variant:${id}`)%pool.length];
        const newer=concept.startsWith(`${subject}-y9-vocab-`);
        return {...question,_vocabConcept:concept,_dailyVocab:subject,_dailyYear8:!newer,_dailyYear9:newer,
          _adaptiveRank:index,_dailyBucket:'vocabulary'};
      });
  }
  // Keep legacy word-to-question history, including results saved on older iPads.
  const wordConcepts = new Map(), aliases = new Map();
  for(const [concept,variants] of words)for(const q of variants){
    for(const term of [q.stimulus?.text,...q.answer.accepted]){
      const key=wordKey(term);
      if(!key)continue;
      if(!wordConcepts.has(key))wordConcepts.set(key,new Set());
      wordConcepts.get(key).add(concept);
    }
  }
  for(const row of legacyVocabulary){
    if(Number(row.year??8)>8)continue;
    const term=subject==='french'?row.french:row.latin;
    aliases.set(row.id,[...(wordConcepts.get(wordKey(term))||[])]);
  }
  const conceptsFor=id=>byId.has(id)?[byId.get(id)]:aliases.get(id)||[];
  const latest=new Map(),dueDates=new Map();
  const remember=(concept,date,correct,due)=>{
    const before=latest.get(concept);
    if(!before||date>=before.date){
      latest.set(concept,{date,correct,due});
      if(due)dueDates.set(concept,due);
    }
  };
  const failedOn=review=>review.last||new Date(Date.parse(`${review.due}T12:00:00Z`)-2*86400000).toISOString().slice(0,10);
  for(const [id,review] of Object.entries(reviews))for(const concept of conceptsFor(id)){
    if(review?.due)remember(concept,(review.wrong?failedOn(review):review.last||'')+
      (review.lastAt?'T'+review.lastAt:''),review.wrong!==true,review.due);
  }
  for(const [id,review] of Object.entries(spellingDue))for(const concept of conceptsFor(id)){
    if(review?.wrong&&review.due)remember(concept,failedOn(review)+
      (review.lastAt?'T'+review.lastAt:''),false,review.due);
  }
  const credited=new Set(),recent=new Set(),encounters=new Map();
  const creditedQuestionIds=new Set();
  for(const [date,subjects] of Object.entries(ledger).sort(([a],[b])=>a.localeCompare(b))){
    if(date>day)continue;
    const successful=new Set();
    for(const [id,correct] of Object.entries(subjects?.[subject]?.items||{})){
      for(const concept of conceptsFor(id)){
        const due=latest.get(concept)?.due||new Date(Date.parse(`${date}T12:00:00Z`)+2*86400000).toISOString().slice(0,10);
        if(!latest.has(concept)||date>latest.get(concept).date)remember(concept,date,!!correct,due);
        if(!correct)continue;
        successful.add(concept);
        if(date===day){credited.add(concept);creditedQuestionIds.add(id);}
        else if(dayDistance(day,date)<=2)recent.add(concept);
      }
    }
    for(const concept of successful)encounters.set(concept,(encounters.get(concept)||0)+1);
  }
  // Modern Safari saves carry stable concept identities alongside question IDs.
  // Resolve those identities directly so a different translation direction cannot
  // accidentally bring an already-credited French word back into today's queue.
  const todayRow=ledger?.[day]?.[subject]||{};
  for(const [id,ok] of Object.entries(todayRow.items||{})){
    if(!ok)continue;
    const concept=todayRow.conceptByQuestion?.[id]||byId.get(id);
    if(concept&&words.has(concept)){credited.add(concept);creditedQuestionIds.add(id);}
  }
  // V3 Home counts splitConcepts and independent formal journal evidence even
  // if the dedicated items ledger did not survive an iPad save. Resume must
  // use those same current-day credits, otherwise a remaining 9-question
  // session can allocate 9 Year 9 words even though only 3 are still needed.
  const wrongToday=new Set();
  if(v3){
    for(const [concept,ok] of Object.entries(todayRow.splitConcepts||{})){
      if(ok===true&&words.has(concept))credited.add(concept);
      else if(ok===false&&words.has(concept))wrongToday.add(concept);
    }
    for(const a of formalAttemptLog||[]){
      if(a?.day!==day||a.dailyTaskId!==subject+'-vocab'||a.subject!==subject||
         a.dailyVocab!==subject||a.formal!==true||a.repair||a.recoveryFor||
         a.assisted||a.hintUsed||a.scaffolded||typeof a.correct!=='boolean')continue;
      const concept=a.vocabConcept;
      if(typeof concept!=='string'||!words.has(concept))continue;
      if(a.correct===true){
        credited.add(concept);
        if(a.questionId)creditedQuestionIds.add(a.questionId);
      }else wrongToday.add(concept);
    }
  }
  // A completed *word*, not a direction-specific question, moves to the next
  // pass. Keep Year 7–8 and Year 9 as independent word-pool cycles.
  // seenCorrect is the existing persistent per-question correct count, so a
  // refreshed device retains the cycle; historical dated ledgers are a fallback.
  const rows=[];
  for(const [concept,variants] of words){
    if(v3&&recoveryReservations&&(!recoveryReservations.ready||recoveryReservations.vocab.has(concept)||variants.some(q=>recoveryReservations.ids.has(q.id)||recoveryReservations.concepts.has(q.conceptId))))continue;
    const last=latest.get(concept);
    const correctInQuestions=variants.reduce((sum,q)=>sum+Math.max(0,Number(seenCorrect[q.id])||0),0);
    const correctInDaily=encounters.get(concept)||0;
    const correctTimes=Math.max(correctInQuestions,correctInDaily,last?.correct?1:0);
    const dueDate=last?.due||dueDates.get(concept);
    rows.push({concept,variants,correctTimes,due:!!dueDate&&dueDate<=day,
      wrong:last?.correct===false||wrongToday.has(concept),retryToday:wrongToday.has(concept)&&!credited.has(concept),recent:recent.has(concept),
      year9:concept.includes('-y9-vocab-'),
      order:hash(`${seed}:${subject}:${concept}:rotation`)});
  }
  // After the initial 30-word set, the remaining-credit session need not
  // repeat three Year 9 questions already answered on this date. Use the
  // number of fresh Year 9 concepts still available, then fill from Year 7–8.
  // Limit Year 9 exposure ACROSS all resumed sessions today, not three per
  // newly opened section. Both wrong and right attempts occupy today's quota;
  // they do not receive fake credit and wrong words retain their due schedule.
  const seenYear9Today=new Set(),creditedOlderToday=new Set([...credited].filter(c=>c.includes('-y8-vocab-')));
  for(const questionId of Object.keys(todayRow.items||{})){
    for(const concept of conceptsFor(questionId))
      if(concept.includes('-y9-vocab-'))seenYear9Today.add(concept);
  }
  const creditedNewerToday=[...credited].filter(c=>c.includes('-y9-vocab-')).length;
  const year9Remaining=v3?Math.max(0,10-creditedNewerToday):Math.max(0,3-seenYear9Today.size);
  const year9Target=Math.min(size,year9Remaining,rows.filter(r=>
    r.year9&&!credited.has(r.concept)&&(!r.wrong||r.due||r.retryToday)).length);
  const selected=[],used=new Set();
  // Only repeat a successfully recalled word when the remaining pool in that
  // year is insufficient to fill the quota. Unanswered and wrong words lead.
  // Remaining-credit mode MUST prefer a never-credited word over one that
  // was already answered correctly today, even if it has more historic passes.
  const rank=(a,b)=>Number(credited.has(a.concept))-Number(credited.has(b.concept)) ||
    Number(!a.retryToday)-Number(!b.retryToday) ||
    a.correctTimes-b.correctTimes ||
    Number(!(a.wrong&&a.due))-Number(!(b.wrong&&b.due)) ||
    Number(a.recent)-Number(b.recent) || a.order-b.order ||
    a.concept.localeCompare(b.concept);
  function choose(pool,quota,prefix){
    const ordered=[...pool].sort(rank),result=[];
    for(const row of ordered){
      if(result.length>=quota || selected.length+result.length>=size)break;
      if(used.has(row.concept))continue;
      used.add(row.concept);
      const groupCycle=Math.min(...pool.map(x=>x.correctTimes));
      const bucket=(row.retryToday||row.wrong&&row.due)?'vocabulary-error-review':
        row.correctTimes>groupCycle?'vocabulary-next-cycle':
        row.correctTimes===0?'vocabulary-first-cycle':'vocabulary-cycle-review';
      result.push({...row,bucket:prefix+bucket});
    }
    return result;
  }
  const y9=rows.filter(r=>r.year9),y8=rows.filter(r=>!r.year9);
  const selectedY9=choose(y9.filter(r=>!credited.has(r.concept)&&(!r.wrong||r.due||r.retryToday)),year9Target,'year9-');
  selected.push(...selectedY9);
  // Repair no more than ten DUE mistakes in each 30-word session. Remaining
  // Older mistakes keep the spaced review schedule. Today’s uncredited
  // assigned words are immediate correction practice, not spaced review.
  // V3 preserves the 20/10 split across resumed sessions; short Year 9 supply must not be replaced by older words.
  const year8Quota=v3?Math.min(size-selected.length,Math.max(0,20-creditedOlderToday.size)):size-selected.length;
  const selectionLimit=selected.length+year8Quota;
  const dueMistakes=y8.filter(r=>r.wrong&&(r.due||r.retryToday)&&!credited.has(r.concept)).sort(rank);
  const selectedRepairs=dueMistakes.slice(0,Math.min(Math.max(10,dueMistakes.filter(r=>r.retryToday).length),year8Quota)).map(row=>{
    used.add(row.concept);
    return {...row,bucket:'vocabulary-error-review'};
  });
  selected.push(...selectedRepairs);
  // A learner still receives fresh words after the ten repairs. The remaining
  // overdue errors are excluded from this one set, not treated as fresh words.
  const freshPool=y8.filter(r=>!r.wrong&&!credited.has(r.concept));
  const selectedY8=choose(freshPool,Math.max(0,selectionLimit-selected.length),'');
  selected.push(...selectedY8);
  // If all unused fresh words in a small/filtered pool are exhausted, keep
  // the assigned 30-word quota achievable without re-crediting today's words.
  // Earlier-date errors still wait until due; today’s open Daily errors may be corrected now.
  if(selected.length<selectionLimit){
    const fallback=y8.filter(r=>r.wrong&&(r.due||r.retryToday)&&!used.has(r.concept)&&!credited.has(r.concept));
    selected.push(...choose(fallback,selectionLimit-selected.length,'fallback-'));
  }
  // Keep a genuinely completed word out of this date's set. If the whole
  // bank has been completed, the next cycle can still use prior-day words.
  if(selected.length<selectionLimit){
    const other=y8.filter(r=>!used.has(r.concept)&&!credited.has(r.concept)&&(!r.wrong||r.due||r.retryToday));
    selected.push(...choose(other,selectionLimit-selected.length,'next-cycle-'));
  }
  // Keep the order of cycle tiers (all still-unanswered words before old
  // successes); the hash makes each tier and each fresh session random.
  selected.sort((a,b)=>
    Number(!(a.wrong&&a.due))-Number(!(b.wrong&&b.due)) ||
    a.correctTimes-b.correctTimes ||
    hash(`${seed}:position:${a.concept}`)-hash(`${seed}:position:${b.concept}`) ||
    a.concept.localeCompare(b.concept));
  const directionCounts={toEnglish:0,toForeign:0};
  return selected.map((row,i)=>{
    // The textbook's complete gloss takes precedence over old abbreviated
    // meanings, while the earlier question IDs remain in history/rotation.
    const sourceVariants=row.variants.some(q=>q._bookletCanonical)
      ? row.variants.filter(q=>q._bookletCanonical):row.variants;
    const choices=sourceVariants.filter(q=>q.format!=='mc_single');
    const variants=choices.length?choices:sourceVariants;
    const preferred=directionCounts.toEnglish<=directionCounts.toForeign?'toEnglish':'toForeign';
    const oriented=variants.filter(q=>directionOf(q)===preferred);
    const alternatives=oriented.length?oriented:variants;
    // The *question ID* is the daily-credit key. Prefer a new direction/ID
    // before repeating any question already credited today.
    const uncreditedVariants=alternatives.filter(q=>!creditedQuestionIds.has(q.id));
    const eligible=uncreditedVariants.length?uncreditedVariants:
      variants.filter(q=>!creditedQuestionIds.has(q.id));
    const pickFrom=eligible.length?eligible:alternatives;
    const q=pickFrom[hash(`${seed}:${row.concept}:direction`)%pickFrom.length];
    const actual=directionOf(q);if(actual)directionCounts[actual]++;
    return {...q,_vocabConcept:row.concept,_dailyBucket:row.bucket,_previousSeen:row.encounters,_dailyVocab:subject,
      _dailyYear8:!row.year9,_dailyYear9:row.year9,_adaptiveRank:i,_adaptiveBucket:row.bucket};
  });
}
