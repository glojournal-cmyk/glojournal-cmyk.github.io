import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {selectDailyVocabulary} from '../assets/daily-vocab-20261003.js';
import {dailyVocabTotal} from '../assets/daily-vocab-total-20261020.js';
const day='2026-12-13';
const make=(subject,year,n)=>{
 const prefix=subject==='french'?'fr':'la',term=(year===8?'old':'new')+'word'+n;
 return {id:prefix+'-'+year+'-'+n,year,topicId:prefix+'-test-'+year,conceptId:prefix+'-y'+year+'-concept-vocab-'+n,
  status:'enabled',formal:true,format:'typed_exact',prompt:'Give the English meaning',stimulus:{text:term,direction:subject+' → English'},answer:{accepted:['meaning '+n]},_vocabTerm:term};
};
const fixture=subject=>{
 const items=Array.from({length:55},(_,i)=>make(subject,8,i));
 const year9Items=Array.from({length:30},(_,i)=>make(subject,9,i));
 const approvedYear9Vocabulary={[subject]:year9Items.map(q=>({term:q._vocabTerm,topicId:q.topicId,academicQA:'approved',taughtVerified:true}))};
 const event=(q,extra={})=>({day,subject,dailyTaskId:subject+'-vocab',dailyVocab:subject,formal:true,correct:true,questionId:q.id,vocabConcept:subject+'-y'+q.year+'-vocab-'+q._vocabTerm,...extra});
 const run=extra=>selectDailyVocabulary({subject,items,year9Items,approvedYear9Vocabulary,day,...extra});
 return {items,year9Items,event,run};
};
for(const subject of ['french','latin']){
 test(subject+' 21/30 journal-only resume supplies exactly six older and three newer uncredited words',()=>{
  const {items,year9Items,event,run}=fixture(subject);
  const log=[...items.slice(0,14),...year9Items.slice(0,7)].map(q=>event(q));
  log.push(event(items[0]),event(items[15],{assisted:true}),event(year9Items[8],{recoveryFor:'2026-12-12'}),event(items[16],{correct:false}));
  const state={today:day,daily:[{id:subject+'-vocab',vocabSplit:true}],formalAttemptLog:log};
  assert.equal(dailyVocabTotal(state,subject,day).progress,21);
  const chosen=run({size:9,formalAttemptLog:log,ledger:{}});
  assert.equal(chosen.length,9);
  assert.equal(chosen.filter(q=>q._dailyYear8).length,6);
  assert.equal(chosen.filter(q=>q._dailyYear9).length,3);
  const credited=new Set(log.filter(a=>a.correct&&!a.assisted&&!a.recoveryFor).map(a=>a.vocabConcept));
  assert.ok(chosen.every(q=>!credited.has(q._vocabConcept)));
 });
 test(subject+' splitConcepts-only resume uses same quota and leaves input untouched',()=>{
  const {items,year9Items,event,run}=fixture(subject);
  const splitConcepts=Object.fromEntries([...items.slice(0,20),...year9Items.slice(0,9)].map(q=>[event(q).vocabConcept,true]));
  const ledger={[day]:{[subject]:{splitConcepts}}},before=JSON.stringify(ledger);
  const chosen=run({size:1,ledger});
  assert.equal(chosen.length,1);assert.equal(chosen[0]._dailyYear9,true);
  assert.equal(splitConcepts[chosen[0]._vocabConcept],undefined);
  assert.equal(JSON.stringify(ledger),before);
 });
}

 // The selector can correctly return just one approved word while a route
 // still waits for five. Exercise the actual caller's minimum-size guard
 // against synthetic independent evidence, not just the standalone selector.
for (const route of ['study._subject.practise-D_PWgUd7.js','study._subject.practise-y8fix-20260920.js']) {
  test(route+' never waits for five when a V3 split remainder is 1–4',()=>{
    const source=readFileSync(new URL('../assets/'+route,import.meta.url),'utf8');
    const floor=source.indexOf('W=Math.max(W,5);');
    assert.ok(floor>=0);
    const start=source.lastIndexOf("if(dailyLocked&&!dailyParams.has('recover')&&assignment&&",floor);
    assert.ok(start>=0);
    const end=source.indexOf('}',floor)+1;
    const continuation=new Function('W','dailyLocked','dailyParams','assignment','E','languageVocab=false',source.slice(start,end)+'\nreturn W;');
    for (const subject of ['french','latin']) {
      const {items,year9Items,event,run}=fixture(subject);
      for(let remaining=1;remaining<=4;remaining++){
        const log=[...items.slice(0,20),...year9Items.slice(0,10-remaining)].map(q=>event(q));
        const assignment={vocabSplit:true,progress:30-remaining,target:30};
        const W=continuation(remaining,true,new URLSearchParams(),assignment,'y8vocab');
        const chosen=run({size:W,formalAttemptLog:log,ledger:{}});
        assert.equal(W,remaining);
        assert.equal(chosen.length,W,'frozen player must receive exactly the unfinished quota');
        assert.ok(chosen.every(q=>q._dailyYear9));
      }
    }
    assert.equal(continuation(1,true,new URLSearchParams(),{progress:29,target:30},'y8vocab'),5);
    assert.equal(continuation(1,true,new URLSearchParams(),{vocabSplit:true,progress:9,target:10},'standard'),5);
  });
}

for(const subject of ['french','latin'])test(subject+' same-date missing credit retries the actual wrong word before fresh vocabulary',()=>{
 const {items,year9Items,event,run}=fixture(subject);
 for(const missed of [items[19],year9Items[9]]){
  const full=[...items.slice(0,20),...year9Items.slice(0,10)];
  const log=full.map(q=>event(q,{correct:q!==missed}));
  const one=run({size:1,formalAttemptLog:log,ledger:{},seenCorrect:{[missed.id]:9},
   reviews:{[missed.id]:{wrong:true,due:'2026-12-15',last:day}}});
  assert.equal(one.length,1);
  assert.equal(one[0]._vocabConcept,event(missed).vocabConcept);
 }
});
