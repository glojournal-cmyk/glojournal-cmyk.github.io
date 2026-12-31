import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
import {dayAt,vocabularyPool} from '../p1-academic-performance/audit-data.mjs';
import {selectDailyVocabulary as current} from '../../assets/daily-vocab-20261003.js';

const baseline=process.argv[2]||'../p1-phase2-baseline';
const {selectDailyVocabulary:previous}=await import(pathToFileURL(
  path.resolve(baseline,'assets/daily-vocab-20261003.js')));
const rows=[];
for(const subject of ['french','latin']){
  const {args,rows:bank}=vocabularyPool(subject);
  for(const attempts of [3000,20000]){
    const formalAttemptLog=Array.from({length:attempts},(_,i)=>{
      const q=bank[(i*13)%bank.length],day=dayAt(-1-Math.floor(i/150));
      return {subject,day,at:day+'T12:00:00Z',formal:true,correct:i%7!==0,questionId:q.questionId,vocabConcept:q.concept};
    });
    const options={...args,day:dayAt(0),formalAttemptLog,size:30};
    const measurements=new Map([['a145',[]],['candidate',[]]]);
    for(let run=-5;run<31;run++){
      const variants=run%2?[['a145',previous],['candidate',current]]:[['candidate',current],['a145',previous]];
      for(const [label,select] of variants){
        const start=performance.now();
        const selected=select(options);
        const ms=performance.now()-start;
        if(selected.length!==30)throw Error('Selector changed Daily size');
        if(run>=0)measurements.get(label).push(ms);
      }
    }
    for(const [policy,values] of measurements){
      values.sort((a,b)=>a-b);
      const round=value=>Number(value.toFixed(2));
      rows.push({subject,attempts,policy,medianMs:round(values[15]),p90Ms:round(values[27]),maxMs:round(values.at(-1))});
    }
  }
}
fs.writeFileSync(new URL('selector-cpu.json',import.meta.url),JSON.stringify(rows,null,2)+'\n');
console.table(rows);
