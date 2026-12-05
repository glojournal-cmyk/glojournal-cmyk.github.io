// Synthetic stress: actual V2 topic assignment and V3 planner, no student data.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {buildYear8DailyV2} from '../assets/year8-daily-v2-20261018.js';
import {buildDailyV3,V3_APPROVED,V3_TASK_SPEC,V3_TARGET,V3_START_DATE} from '../assets/daily-tasks-v3-20261122.js';
import {pinnedV3DailyPractice} from '../assets/daily-v3-pinned-practice-20261122.js';
const catalog=JSON.parse(fs.readFileSync('content/catalog.json','utf8')).topics;
const getCatalog=(subject,year)=>catalog.filter(t=>t.subject===subject&&Number(t.year)===year);
const entries=[...V3_APPROVED.languageGrammar.latin,...V3_APPROVED.languageGrammar.french,...V3_APPROVED.year9Standard];
const byId=new Map(entries.flatMap(e=>e.concepts.flatMap(g=>g.ids.map(id=>[id,{...e,conceptId:g.conceptId}]))));
const banks=new Map(entries.map(e=>[e.topicId,JSON.parse(fs.readFileSync('content/topics/'+e.topicId+'.json','utf8')).questions]));
const date=d=>new Date(Date.parse(V3_START_DATE+'T12:00:00Z')+d*86400000).toISOString().slice(0,10);
const seed=s=>[...s].reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))>>>0,0);
const report=[];
for(const scenario of [{name:'actual-legacy-perfect',accuracy:100,missEvery:0},{name:'actual-legacy-errors-missed',accuracy:85,missEvery:14}]){
 const state={year:9,daily:[],dailyLog:{},seenCorrect:{},formalAttemptLog:[],reviews:{},topicStats:{},skillStats:{}};
 const seen=new Set(),attempted=new Set(),counts={},lastStandard=new Map(),lastResult=new Map(),days=[],snapshots=[];
 let duplicates=0,early=0,wrong=0,missed=0,uiChecks=0,stalePlanFailures=0,year9ReviewAnswers=0,unresolvedY8=0,dueErrorFallbacks=0,dueErrorRecovered=0;
 for(let d=0;d<365;d++){
  const day=date(d);state.today=day;state.daily=[];
  const before=JSON.stringify(state);
  const legacy=buildYear8DailyV2(state,getCatalog,{});
  const plan=buildDailyV3(state,legacy);
  assert.equal(JSON.stringify(state),before,'planner mutated learner state');
  assert.equal(plan.length,11);assert.equal(plan.reduce((n,t)=>n+t.target,0),V3_TARGET);
  const l=plan.find(t=>t.id==='languages-standard'),b=plan.find(t=>t.id==='y8-standard-b');
  const readyL=!l.supplyBlocked&&Object.values(l.languageSplit||{}).reduce((n,p)=>n+(p.approvedQuestionIds||[]).length,0)===10;
  const readyB=!b.supplyBlocked&&b.approvedQuestionIds?.length===10;
  const reservations=legacy.filter(t=>['y8-standard-a','y8-mastery-a','y8-mastery-b','due-review','year9-light'].includes(t.id)).map(t=>t.assignedTopic).filter(Boolean);
  const skip=scenario.missEvery>0&&(d+1)%scenario.missEvery===0;
  const usedIds=new Set(),usedConcepts=new Set(),pinnedTasks=[];
  for(const t of plan){
   if(t.supplyBlocked)continue;
   const isStandard=['languages-standard','y8-standard-b'].includes(t.id);
   const isReview=['due-review','weakness-review'].includes(t.id)&&Number(t.assignedYear)===9;
   if(!isStandard&&!isReview)continue;
   const parts=t.id==='languages-standard'?Object.values(t.languageSplit||{}):[{subject:t.assignedSubject,year:t.assignedYear,topicId:t.assignedTopic,approvedQuestionIds:t.approvedQuestionIds,approvedConceptByQuestion:t.approvedConceptByQuestion}];
   for(const p of parts){
    const ids=p.approvedQuestionIds||[];
    const res=pinnedV3DailyPractice({dailyLocked:true,taskId:t.id,assignment:t,subject:p.subject,year:p.year,topicId:p.topicId,day,questions:banks.get(p.topicId)||[]});
    assert.equal(res.issue,null,'pinned selection '+p.topicId);assert.deepEqual(res.items.map(q=>q.id),ids);uiChecks++;
    for(const id of ids){
     const info=byId.get(id);assert.ok(info&&info.topicId===p.topicId&&info.subject===p.subject&&Number(info.year)===Number(p.year));assert.equal(p.approvedConceptByQuestion[id],info.conceptId);
     if(usedIds.has(id)||usedConcepts.has(info.conceptId))duplicates++;
     usedIds.add(id);usedConcepts.add(info.conceptId);
     if(isStandard){
      seen.add(id);
      const prev=lastResult.get(id);
      if(prev?.correct&&d-prev.day<7)early++;
      if(prev&&!prev.correct){if(d-prev.day<2||!state.reviews[id]?.due||state.reviews[id].due>day)early++;else dueErrorFallbacks++;}
      if(state.reviews[id]?.due>day)early++;
      lastStandard.set(id,d);
     }
     pinnedTasks.push({t,p,id,info,isStandard,isReview});
    }
   }
  }
  state.daily=structuredClone(plan);
  if(skip)missed++;
  else for(const {t,p,id,info,isStandard,isReview} of pinnedTasks){
   const n=counts[id]||0,correct=scenario.accuracy===100||(seed(id)+d*13+n*17)%100<scenario.accuracy;
   counts[id]=n+1;
   if(isStandard)attempted.add(id);
   if(isReview)year9ReviewAnswers++;
   if(isStandard&&correct&&lastResult.get(id)?.correct===false)dueErrorRecovered++;
   if(!correct)wrong++;
   else state.seenCorrect[id]=(state.seenCorrect[id]||0)+1;
   state.formalAttemptLog.push({day,questionId:id,conceptId:info.conceptId,subject:p.subject,topicId:p.topicId,year:Number(p.year),formal:true,correct,dailyTaskId:t.id});
   state.reviews[id]={due:date(d+(correct?7:2))};
   lastResult.set(id,{day:d,correct});
  }
  // Actual planner re-open: preserve question IDs and do not reselect a started or missed day.
  const reopened=buildDailyV3(state,legacy);
  for(const id of ['languages-standard','y8-standard-b']){
   const old=plan.find(t=>t.id===id),next=reopened.find(t=>t.id===id);
   if(JSON.stringify(old.languageSplit||old.approvedQuestionIds||[])!==JSON.stringify(next.languageSplit||next.approvedQuestionIds||[]))stalePlanFailures++;
  }
  state.dailyLog[day]={tasks:structuredClone(reopened)};
  days.push({day,readyL,readyB,skip,reservations,year9Review:pinnedTasks.filter(x=>x.isReview).length,standard:pinnedTasks.filter(x=>x.isStandard).length});
  if([30,90,180,365].includes(d+1))snapshots.push({days:d+1,uniqueAssigned:seen.size,uniqueAttempted:attempted.size,languageFullDays:days.filter(r=>r.readyL).length,standardBFullDays:days.filter(r=>r.readyB).length,wrong,missed,year9ReviewAnswers,dueErrorFallbacks,dueErrorRecovered});
 }
 unresolvedY8=[...lastResult].filter(([id,v])=>byId.get(id)?.year===8&&!v.correct).length;
 assert.equal(duplicates,0);assert.equal(early,0);assert.equal(stalePlanFailures,0);
 report.push({scenario:scenario.name,snapshots,duplicates,early,stalePlanFailures,pinnedRouteChecks:uiChecks,unresolvedY8,dueErrorFallbacks,dueErrorRecovered,neverStandardIds:[...byId.keys()].filter(id=>!seen.has(id)),firstLanguageBlocked:days.find(r=>!r.readyL)?.day,firstStandardBBlocked:days.find(r=>!r.readyB)?.day,days});
}
const summary={scenarios:report.map(({days,...r})=>r),scope:'Native catalogue and actual V2/V3 planning with empty taught flags; simulated pinned submissions only, no ordinary legacy task answers, no actual iPad, no student data. Y8 legacy remediation is not simulated; shortage is not a prediction.'};
fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/current-main-v3-stress.json',JSON.stringify({summary,report},null,2));console.log('CURRENT_MAIN_V3_STRESS '+JSON.stringify(summary));
