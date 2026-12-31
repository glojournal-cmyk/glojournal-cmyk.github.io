import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dayAt,vocabularyPool} from '../p1-academic-performance/audit-data.mjs';
import {selectDailyVocabulary} from '../../assets/daily-vocab-20261003.js';
import {vocabularyIdentity} from '../../assets/daily-eligibility-20261230.js';

const hash=s=>[...s].reduce((v,c)=>Math.imul(v^c.charCodeAt(0),16777619)>>>0,2166136261);
const horizon=[30,60,90], runs=12, result=[];
for(const subject of ['french','latin']){
  const {ids,rows,args}=vocabularyPool(subject);
  const byId=new Map(rows.map(row=>[vocabularyIdentity(subject,row.concept),row]));
  const event=(id,offset,correct,extra={})=>{
    const {questionId,concept}=byId.get(id);
    const day=dayAt(offset);
    return {questionId,vocabConcept:concept,day,at:day+'T12:00:00Z',subject,
      dailyVocab:subject,dailyTaskId:subject+'-vocab',correct,formal:true,...extra};
  };
  for(let run=0;run<runs;run++){
    const u=(key,id)=>(hash(run+':'+key+':'+id)/4294967296);
    const unseen=new Set(ids.filter(id=>u('cohort',id)<0.35));
    const prior=ids.flatMap(id=>{
      const cohort=u('cohort',id);
      if(unseen.has(id))return [];
      const count=cohort<0.7?1+Math.floor(3*u('count',id)):8+Math.floor(13*u('count',id));
      return Array.from({length:count},(_,i)=>event(id,-1-2*i-Math.floor(4*u('gap',id)),u('correct'+i,id)<0.68));
    });
    for(const method of ['a145','weighted branch']){
      const attempts=prior.slice();
      const last=new Map();
      let short=0,repeats=0,gapSum=0,previousDay=0;
      for(let n=0;n<90;n++){
        const day=dayAt(n),seed=subject+':'+run+':'+day;
        const selected=method==='a145'?[...ids].sort((a,b)=>hash(seed+':word:'+a)-hash(seed+':word:'+b)||a.localeCompare(b)).slice(0,30):
          selectDailyVocabulary({...args,day,seed,size:30,formalAttemptLog:attempts})
            .map(q=>vocabularyIdentity(subject,q._vocabConcept));
        assert.equal(selected.length,30);
        assert.equal(new Set(selected).size,30);
        for(const id of selected){
          const gap=last.has(id)?n-last.get(id):Infinity;
          if(isFinite(gap)){repeats++;gapSum+=gap;}
          if(gap<=7)short++;
          if(gap===1)previousDay++;
          last.set(id,n);
        }
        if(method==='weighted branch')attempts.push(...selected.map(id=>event(id,n,u('outcome'+n,id)<0.68)));
        if(run===0&&method==='weighted branch'&&n===10){
          const first=selected[0], second=selected[1];
          const continuation={...args,day,seed,size:29,formalAttemptLog:attempts,
            vocabularyMarks:new Map([[first,true],[second,false]])};
          const rank=opts=>selectDailyVocabulary(opts).map(q=>[vocabularyIdentity(subject,q._vocabConcept),q.id]);
          const current=rank(continuation);
          const state=JSON.parse(JSON.stringify({attempts,marks:[...continuation.vocabularyMarks]}));
          assert.deepEqual(rank({...continuation,formalAttemptLog:state.attempts,vocabularyMarks:new Map(state.marks)}),current);
          assert.deepEqual(rank({...continuation,formalAttemptLog:[...attempts,event(ids.at(-1),n,false)]}),current);
          assert.deepEqual(rank({...continuation,formalAttemptLog:[...attempts,event(ids.at(-1),n-1,false,{assisted:true})]}),current);
          assert.equal(current[0][0],second);
          assert(!current.some(([id])=>id===first));
          assert.deepEqual(current.map(([id])=>id),selected.slice(1));
        }
        if(horizon.includes(n+1)){
          result.push({subject,run,method,days:n+1,coverage:last.size/ids.length,
            unseen:[...unseen].filter(id=>last.has(id)).length/unseen.size,within7:short/((n+1)*30),
            yesterday:previousDay/((n+1)*30),meanRepeatGap:repeats?gapSum/repeats:null});
        }
      }
    }
  }
}
const summary=[];
for(const subject of ['french','latin'])for(const days of horizon)for(const method of ['a145','weighted branch']){
  const rows=result.filter(r=>r.subject===subject&&r.days===days&&r.method===method);
  const average=key=>Number((rows.reduce((a,r)=>a+r[key],0)/rows.length).toFixed(4));
  summary.push({subject,days,method,...Object.fromEntries(['coverage','unseen','within7','yesterday','meanRepeatGap'].map(key=>[key,average(key)]))});
}
for(const subject of ['french','latin']){
  const [old,current]=summary.filter(r=>r.subject===subject&&r.days===30);
  assert(current.unseen>old.unseen+0.08);
  assert(current.within7<old.within7-0.08);
}
fs.writeFileSync(new URL('vocabulary-results.json',import.meta.url),JSON.stringify({runs,summary},null,2)+'\n');
console.log('Both 30-slot selectors passed 2,160 weighted or reference day comparisons per language and reload/continuation invariants.');
