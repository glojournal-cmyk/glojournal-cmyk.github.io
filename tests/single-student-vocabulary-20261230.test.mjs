import assert from 'node:assert/strict';
import test from 'node:test';
import {selectDailyVocabulary} from '../assets/daily-vocab-20261003.js';
import {dailyVocabTotal,languageVocabularyTask,vocabularyEvidence} from '../assets/daily-vocab-total-20261020.js';
import {prepareV3VocabRecovery,scoreV3VocabRecovery,extendV3VocabRecovery,reconcileV3VocabRecoveryHistory} from '../assets/daily-v3-vocab-recovery-ledger-20261206.js';
import {submitV3VocabRecovery,vocabRecoveryHref,vocabRecoverySession} from '../assets/daily-v3-vocab-recovery-submit-20261206.js';

const day='2026-12-28',today='2026-12-29',now=today+'T12:00:00.000Z';
const question=(subject,year,index)=>({
  id:subject+'-'+year+'-'+index,topicId:subject+'-'+year+'-topic-'+index%3,year,
  conceptId:(subject==='french'?'fr':'la')+'-y'+year+'-concept-vocab-'+index,
  status:'enabled',formal:true,format:'typed_exact',prompt:'Translate into English',
  stimulus:{text:'word'+index,direction:subject+' → English'},answer:{accepted:['answer'+index]}
});

function fixture(subject,olderCount,newerCount){
  const items=Array.from({length:olderCount},(_,index)=>question(subject,8,index));
  const year9Items=Array.from({length:newerCount},(_,index)=>question(subject,9,index+olderCount));
  const options={subject,day,items,year9Items,languageOnly:true,seed:'fixed'};
  const task={id:subject+'-vocab',dailyV3:true,planDate:day,vocabSplit:true,target:30,progress:0,done:false};
  const state={today:day,daily:[task],formalAttemptLog:[],dailyLog:{}};
  state.daily=[languageVocabularyTask(state,task,day)];
  const event=(q,correct=true,extra={})=>({
    attemptId:'daily:'+state.formalAttemptLog.length,at:day+'T12:00:00.000Z',day,
    questionId:q.id,topicId:q.topicId,year:q.year,formal:true,subject,dailyVocab:subject,dailyTaskId:task.id,
    vocabConcept:q._vocabConcept,correct,...extra
  });
  return {state,options,event,task};
}

for(const subject of ['french','latin']){
  for(const [older,newer] of [[30,0],[0,30],[15,15]]){
    test(subject+' gives credit for 30 distinct words with '+older+' older and '+newer+' newer',()=>{
      const {state,options,event}=fixture(subject,older,newer);
      const extraWords=selectDailyVocabulary({...options,recoveryQuestionPoolOnly:true})
        .filter(row=>row.questionId.startsWith('daily-latin-booklet'))
        .map(row=>[row.concept.replace('-y8-','-'),true]);
      const questions=selectDailyVocabulary({...options,vocabularyMarks:new Map(extraWords)});
      assert.equal(questions.length,30);
      assert.equal(questions.filter(q=>q.year===9).length,newer);
      for(const q of questions)state.formalAttemptLog.push(event(q));
      assert.equal(dailyVocabTotal(state,subject,day).progress,30);
    });
  }

  test(subject+' preserves the split baseline and gives a wrong concept a new chance',()=>{
    const {state,options,event,task}=fixture(subject,31,8);
    const questions=selectDailyVocabulary({...options,size:39});
    state.daily=[{...task,progress:20}];
    const older=questions.filter(q=>q.year===8);
    const newer=questions.filter(q=>q.year===9);
    for(const q of older.slice(0,24))state.formalAttemptLog.push(event(q));
    state.formalAttemptLog.push(event(newer[0],false));
    state.daily=[languageVocabularyTask(state,state.daily[0],day)];
    assert.equal(dailyVocabTotal(state,subject,day).correct,20);
    const vocabularyMarks=vocabularyEvidence(state,subject,day);
    const retry=selectDailyVocabulary({...options,size:1,vocabularyMarks,baselineConcepts:state.daily[0].vocabularyBaseline.concepts})[0];
    assert.equal(retry._vocabConcept,newer[0]._vocabConcept);
    state.formalAttemptLog.push(event(retry));
    state.formalAttemptLog.push(event(retry,true,{vocabConcept:retry._vocabConcept.replace('-y9-','-y8-')}));
    state.formalAttemptLog.push(event(newer[1],true,{dailyTaskId:'year9-light'}));
    state.formalAttemptLog.push(event(newer[2],true,{assisted:true}));
    assert.equal(dailyVocabTotal(state,subject,day).correct,21);
    assert.equal(state.formalAttemptLog[24].correct,false);
    const completed={...task,done:true,progress:30};
    assert.equal(languageVocabularyTask(state,completed,day),completed);
  });

  test(subject+' Recovery keeps the dated remainder and immutable first answers',async()=>{
    const {state,options,event}=fixture(subject,0,35);
    const pool=selectDailyVocabulary({...options,recoveryQuestionPoolOnly:true});
    for(const q of selectDailyVocabulary({...options,size:29}))state.formalAttemptLog.push(event(q));
    const task={...state.daily[0],progress:29};
    state.dailyLog={[day]:{date:day,tasks:[task]}};
    state.today=today;
    state.daily=[];
    const cache=new Map(),storage={getItem:key=>cache.get(key)??null,setItem:(key,val)=>cache.set(key,val)};
    const input={state,date:day,today,subject,pool,storage};
    const prepared=prepareV3VocabRecovery({...input,now});
    assert.equal(prepared.eligible,true,prepared.reason);
    assert.equal(prepared.record.originalCorrect,29);
    assert.equal(prepared.record.items.filter(q=>q.purpose==='missing-credit').length,1);
    assert.equal(prepared.record.items.filter(q=>q.purpose==='extra-practice').length,5);
    const search='?'+vocabRecoveryHref(day,subject).split('?')[1];
    const receipts=new Map(),store={getState:()=>state,setState:patch=>Object.assign(state,patch)};
    let timestamp=Date.parse(now);
    const submit=async ok=>{
      const session=vocabRecoverySession({...input,search});
      assert.ok(session.question,session.reason);
      return submitV3VocabRecovery({...input,store,search,questionId:session.question.id,slotId:session.question.slotId,
        answer:ok?'yes':'no',now:new Date(++timestamp).toISOString(),markQuestion:()=>({ok}),
        saveFirstAnswer:async answer=>{if(!receipts.has(answer.attemptId))receipts.set(answer.attemptId,answer);return receipts.get(answer.attemptId)},
        mergeEvidence:(journal,evidence)=>[...journal,...evidence]});
    };
    assert.equal((await submit(false)).correct,false);
    for(let index=0;index<5;index++)assert.equal((await submit(true)).correct,true);
    assert.equal(scoreV3VocabRecovery(input).progress,29);
    const extended=extendV3VocabRecovery({...input,now:new Date(++timestamp).toISOString()});
    assert.equal(extended.eligible,true,extended.reason);
    assert.equal((await submit(true)).complete,true);
    assert.equal(state.dailyLog[day].tasks[0].progress,30);
    assert.equal([...receipts.values()][0].correct,false);
    for(const receipt of receipts.values()){
      const pinned=pool.find(q=>q.questionId===receipt.questionId);
      assert.equal(receipt.topicId,pinned.topicId);
      assert.equal(receipt.year,pinned.year);
    }
    assert.equal(reconcileV3VocabRecoveryHistory(input),state.dailyLog);
    assert.equal(state.daily.length,0);
  });
}

test('same word in two years counts once and ineligible content cannot fill a shortage',()=>{
  const {options}=fixture('french',1,0);
  options.year9Items=[question('french',9,0),{...question('french',9,1),preview:true},question('latin',9,2)];
  options.topicLearning={[options.items[0].topicId]:false};
  const candidates=selectDailyVocabulary(options);
  assert.equal(candidates.length,1);
});
