import assert from 'node:assert/strict';
import {activationDay,assignment,dailyAnswer,dailyScore,includeEarnedMaths,releaseForDay,usesRevisedBank} from '../assets/math-study/higher-daily-20261125.js';
import {revisedQuestions} from '../assets/math-study/higher-practice-revised-20261130.js';
const start='2026-12-01',legacy='2026-11-30',end='2026-12-16';
const revised=new Map(revisedQuestions.map(q=>[q.id,q]));
assert.equal(revised.size,200);
assert.equal(usesRevisedBank(legacy,start),false);
assert.equal(usesRevisedBank(start,start),true);
assert.equal(usesRevisedBank(end,start),false);
assert.deepEqual(assignment(legacy,start),assignment(legacy,null));
assert.deepEqual(assignment(end,start),assignment(end,null));
const existingTask={id:'study-session',done:true};
let checks=0;
for(const day of [legacy,...Array.from({length:15},(_,i)=>new Date(Date.UTC(2026,11,1+i)).toISOString().slice(0,10)),end]){
 const keys=assignment(day,start);
 assert.equal(keys.length,10);assert.equal(new Set(keys.map(([id])=>id)).size,10);
 if(usesRevisedBank(day,start))for(const [id,key] of keys){assert.equal(revised.get(id)?.key,key);assert.equal(revised.get(id)?.options.length,6);}
 for(const target of [8,9,10]){
  const rows=keys.map(([id,key],i)=>{const choice=i<target?key:key==='A'?'B':'A';return {...dailyAnswer(day,id,choice,new Date(day+'T12:00:00Z'),start),attemptId:'maths-daily:'+day+':'+id};});
  const score=dailyScore(rows,day,start);
  assert.equal(score.submitted,10);assert.equal(score.correct,target);assert.equal(score.passed,target>=9);
  const tasks=includeEarnedMaths([existingTask],rows,day,start);
  assert.deepEqual(tasks[0],existingTask);assert.equal(tasks.length,target>=9?2:1);
  if(target>=9){assert.equal(tasks[1].done,true);assert.equal(tasks[1].xp,0);assert.equal(includeEarnedMaths(tasks,rows,day,start).length,2);}
  assert.equal(dailyScore(rows.slice(0,9),day,start).passed,false);
  assert.equal(dailyScore(rows.map(r=>({...r,bankVersion:releaseForDay(day,start)==='higher-35-20261125'?'higher-150-20261129':'higher-35-20261125'})),day,start).submitted,0);
  for(const bad of [{assisted:true},{hintUsed:true},{scaffolded:true},{repair:true},{formal:false},{recoveryFor:day},{year:8},{subject:'latin'},{correct:!rows[0].correct},{attemptId:'bad'}]){
   assert.equal(dailyScore([{...rows[0],...bad}],day,start).submitted,0);
  }
  assert.equal(dailyScore([...rows,rows[0]],day,start).submitted,10);
  const other=rows[0].selectedOptionId==='A'?'B':'A';
  const conflict={...dailyAnswer(day,rows[0].questionId,other,new Date(day+'T12:01:00Z'),start),attemptId:rows[0].attemptId};
  assert.equal(dailyScore([rows[0],conflict],day,start).correct,0);
  checks++;
 }
}
assert.equal(releaseForDay(legacy,start),'higher-35-20261125');
assert.equal(releaseForDay(start,start),'higher-150-20261129');
assert.throws(()=>dailyAnswer(start,assignment(start,start)[0][0],'A',new Date('2026-12-02T00:00:00Z'),start));
console.log(checks+' dated score scenarios passed (legacy, all 15 revised days and legacy fallback); no live records touched.');
