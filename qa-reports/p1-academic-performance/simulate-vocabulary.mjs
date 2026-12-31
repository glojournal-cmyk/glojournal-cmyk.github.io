import assert from 'node:assert/strict';
import fs from 'node:fs';
import {vocabularyPool,dayAt} from './audit-data.mjs';
import {selectDailyVocabulary} from '../../assets/daily-vocab-20261003.js';
import {vocabularyIdentity} from '../../assets/daily-eligibility-20261230.js';

const hash=s=>[...s].reduce((v,c)=>Math.imul(v^c.charCodeAt(0),16777619)>>>0,2166136261);
function random(seed){
  let s=seed>>>0;
  return ()=>{
    s=(s+0x6D2B79F5)>>>0;
    let t=Math.imul(s^(s>>>15),s|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
const methods=['a145','random','least-attempted','weighted'];
const horizons=[30,60,90];
const histories=['no prior exposure','uneven prior exposure'];
const reps=48, size=30;
const summary=[];
for(const subject of ['french','latin']){
  const {args,rows,ids}=vocabularyPool(subject);
  const legacy=selectDailyVocabulary({...args,languageOnly:false,evidencePoolOnly:true});
  const poolInfo={variants:rows.length,identities:ids.length,
    oldIdentities:new Set(rows.filter(row=>row.year===8).map(row=>vocabularyIdentity(subject,row.concept))).size,
    newerIdentities:new Set(rows.filter(row=>row.year===9).map(row=>vocabularyIdentity(subject,row.concept))).size,
    legacyOlder:new Set(legacy.filter(row=>row.year===8).map(row=>row.concept)).size,
    legacyNewer:new Set(legacy.filter(row=>row.year===9).map(row=>row.concept)).size};
  for(const [i,day] of [dayAt(0),dayAt(15),dayAt(42)].entries()){
    const wrong=ids.slice(i*10,i*10+7);
    const result=selectDailyVocabulary({...args,day,seed:day,size,vocabularyMarks:new Map(wrong.map(id=>[id,false]))})
      .map(q=>vocabularyIdentity(subject,q._vocabConcept));
    const rank=(id)=>hash(day+':word:'+id);
    assert.deepEqual(result,[...ids].sort((a,b)=>Number(wrong.includes(b))-Number(wrong.includes(a))||
      rank(a)-rank(b)||a.localeCompare(b)).slice(0,size));
  }
  for(const history of histories){
    const all=new Map(methods.map(method=>[method,new Map(horizons.map(h=>[h,[]]))]));
    for(let repeat=0;repeat<reps;repeat++){
      const seeded=random(hash(subject+'|'+history+'|'+repeat));
      const initial=ids.map(id=>{
        const cohort=seeded(),skill=0.42+0.43*seeded();
        const attempts=history===histories[0]?0:cohort<0.35?0:cohort<0.7?1+Math.floor(seeded()*3):8+Math.floor(seeded()*13);
        const successes=Array.from({length:attempts},()=>Number(seeded()<skill)).reduce((a,b)=>a+b,0);
        return {id,attempts,initialAttempts:attempts,successes,skill,last:attempts?-Math.ceil(1+45*seeded()):null};
      });
      const unseen=initial.filter(row=>row.attempts===0).length;
      for(const method of methods){
        const words=initial.map(row=>({...row}));
        const chooseRandom=random(hash('draw|'+subject+'|'+repeat));
        let previous=new Set(),short=0,yesterday=0,seenBefore=0,presentations=0,
          familiar=0,weak=0,correct=0,gapSum=0,withGap=0,firstRepeat=null;
        for(let t=0;t<90;t++){
          const seed=subject+'|'+repeat+'|'+dayAt(t);
          const ranked=words.map(row=>{
            const estimate=(row.successes+1.5)/(row.attempts+3);
            const gap=row.last===null?Infinity:t-row.last;
            const recency=gap<=2?0.08:gap<=7?0.33:1;
            const weight=(1+2.5/(row.attempts+1))*(0.45+1.35*(1-estimate))*recency;
            const u=Math.max(Number.EPSILON,chooseRandom());
            const score=method==='a145'?hash(seed+':word:'+row.id):method==='weighted'?-Math.log(u)/weight:u;
            return {row,score};
          }).sort((a,b)=>(method==='least-attempted'?(a.row.attempts-b.row.attempts):0)||a.score-b.score||
            a.row.id.localeCompare(b.row.id)).slice(0,size).map(x=>x.row);
          const today=new Set(ranked.map(row=>row.id));
          for(const row of ranked){
            const gap=row.lastStudy===undefined?null:t-row.lastStudy;
            if(gap!==null){
              seenBefore++;
              if(firstRepeat===null)firstRepeat=t+1;
              short+=Number(gap<=7);gapSum+=gap;withGap++;
            }
            yesterday+=Number(previous.has(row.id));
            familiar+=Number(row.initialAttempts>=8);
            weak+=Number((row.successes+1.5)/(row.attempts+3)<0.55&&row.attempts>0);
            presentations++;
            const recall=(hash('response|'+repeat+'|'+t+'|'+row.id)+0.5)/4294967296;
            const p=Math.min(0.98,row.skill+0.16*(1-Math.exp(-row.successes/5)));
            const ok=Number(recall<p);
            row.attempts++;row.successes+=ok;correct+=ok;
            row.last=t;row.lastStudy=t;
          }
          previous=today;
          if(horizons.includes(t+1)){
            const covered=words.filter(row=>row.lastStudy!==undefined).length;
            const unseenCovered=words.filter((row,i)=>initial[i].attempts===0&&row.lastStudy!==undefined).length;
            all.get(method).get(t+1).push({coverage:100*covered/ids.length,unseenCoverage:100*unseenCovered/unseen,
              repeat:100*seenBefore/presentations,last7:100*short/presentations,previousDay:100*yesterday/presentations,
              familiarShare:100*familiar/presentations,weakShare:100*weak/presentations,
              correctRate:100*correct/presentations,meanRepeatGap:withGap?gapSum/withGap:null,firstRepeat});
          }
        }
      }
    }
    for(const [method,values] of all)for(const [days,records] of values){
      const metrics={};
      for(const key of Object.keys(records[0])){
        const v=records.map(row=>row[key]).filter(x=>x!==null).sort((a,b)=>a-b);
        const rounded=n=>Number(n.toFixed(2));
        metrics[key]=v.length?{mean:rounded(v.reduce((a,b)=>a+b,0)/v.length),
          p10:rounded(v[Math.floor((v.length-1)*0.1)]),p90:rounded(v[Math.floor((v.length-1)*0.9)])}:null;
      }
      summary.push({subject,history,method,days,pool:poolInfo,metrics});
    }
  }
}
fs.writeFileSync(new URL('vocabulary-simulation.json',import.meta.url),JSON.stringify({reps,size,summary},null,2)+'\n');
const fields=['coverage','unseenCoverage','repeat','last7','previousDay','familiarShare','weakShare','correctRate','meanRepeatGap','firstRepeat'];
fs.writeFileSync(new URL('vocabulary-simulation.csv',import.meta.url),
  ['subject,history,method,days,pool,'+fields.join(','),...summary.map(r=>
    [r.subject,r.history,r.method,r.days,r.pool.identities,...fields.map(k=>r.metrics[k]?.mean??'')].join(','))].join('\n')+'\n');
console.log('Wrote',summary.length,'aggregated simulation rows');
