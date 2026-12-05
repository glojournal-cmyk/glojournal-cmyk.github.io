// Current-main read-only capacity smoke test; no real student records.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {V3_START_DATE,V3_TASK_SPEC,V3_TARGET,V3_APPROVED,buildDailyV3,distinctApprovedConcepts} from '../assets/daily-tasks-v3-20261122.js';
const entries=[...V3_APPROVED.languageGrammar.latin,...V3_APPROVED.languageGrammar.french,...V3_APPROVED.year9Standard];
const bankResults=entries.map(e=>{
 const b=fs.readFileSync('content/topics/'+e.topicId+'.json');
 const blob=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
 const q=JSON.parse(b).questions,ids=e.concepts.flatMap(c=>c.ids);
 return {topicId:e.topicId,year:e.year,subject:e.subject,ids:ids.length,exactBank:blob===e.bankSourceSha,missing:ids.filter(id=>!q.some(x=>x.id===id)),fullFreshSessions:Math.floor(e.concepts.length/(e.year===8?5:10))};
});
assert.ok(bankResults.every(b=>b.exactBank&&!b.missing.length));
const legacy=V3_TASK_SPEC.filter(([id])=>id!=='maths-daily').map(([id,target])=>({id,target,progress:0,done:false,assignedYear:8}));
const state={year:9,daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[],reviews:{}};
const results=[];
const seen=new Set(),last=new Map(),snapshots=[];let repeats=0;
for(let d=0;d<365;d++){
 const day=new Date(Date.parse(V3_START_DATE+'T12:00:00Z')+d*86400000).toISOString().slice(0,10);
 state.today=day;state.daily=[];
 const before=JSON.stringify(state);
 const plan=buildDailyV3(state,legacy);
 assert.equal(JSON.stringify(state),before);
 assert.equal(plan.reduce((n,t)=>n+t.target,0),V3_TARGET);
 const l=plan.find(t=>t.id==='languages-standard'),b=plan.find(t=>t.id==='y8-standard-b'),m=plan.find(t=>t.id==='maths-daily');
 const languageIds=Object.values(l.languageSplit||{}).flatMap(p=>p.approvedQuestionIds||[]);
 const standardIds=b.approvedQuestionIds||[];
 assert.equal(new Set([...languageIds,...standardIds]).size,languageIds.length+standardIds.length);
 for(const id of [...languageIds,...standardIds]){if(seen.has(id)){repeats++;assert.ok(d-last.get(id)>=7,'revisit too early '+id);}seen.add(id);last.set(id,d);}
 const exhausted=entries.map(e=>({topicId:e.topicId,available:distinctApprovedConcepts(e,state).length}));
 results.push({day,languageReady:!l.supplyBlocked&&languageIds.length===10,standardBReady:!b.supplyBlocked&&standardIds.length===10,mathsBlocked:m.supplyBlocked===true,languageIds,standardIds,remaining:exhausted});
 // Synthetic successful answers only to pinned tasks. Other legacy supply,
 // learner flags and actual date/topic reservations are intentionally omitted.
 for(const [subject,part] of Object.entries(l.languageSplit||{}))for(const id of part.approvedQuestionIds||[]){state.seenCorrect[id]=1;state.formalAttemptLog.push({day,questionId:id,conceptId:part.approvedConceptByQuestion[id],subject,topicId:part.topicId,year:8,formal:true,correct:true,dailyTaskId:l.id});}
 for(const id of standardIds){state.seenCorrect[id]=1;state.formalAttemptLog.push({day,questionId:id,conceptId:b.approvedConceptByQuestion[id],subject:b.assignedSubject,topicId:b.assignedTopic,year:9,formal:true,correct:true,dailyTaskId:b.id});}
 if([30,90,180,365].includes(d+1))snapshots.push({days:d+1,unique:seen.size,repeats,languageFullDays:results.filter(r=>r.languageReady).length,standardBFullDays:results.filter(r=>r.standardBReady).length});
 state.dailyLog[day]={tasks:plan};
}
assert.equal(seen.size,248,'all exact approved IDs must be reached');
assert.ok(results.every(r=>r.languageReady&&r.standardBReady),'full capacity in optimistic replay');
const report={snapshots,repeats,unique:seen.size,start:V3_START_DATE,target:V3_TARGET,bankResults,days:results,firstLanguageBlocked:results.find(r=>!r.languageReady)?.day,firstStandardBBlocked:results.find(r=>!r.standardBReady)?.day,languageFullDays:results.filter(r=>r.languageReady).length,standardBFullDays:results.filter(r=>r.standardBReady).length,scope:'Optimistic fresh-state, synthetic correct answers; placeholder legacy tasks with no topic reservations. Not actual learner performance, live deployment or formal release.'};
fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/current-main-v3-supply.json',JSON.stringify(report,null,2));
console.log('CURRENT_MAIN_V3_SUPPLY '+JSON.stringify({...report,days:undefined}));
