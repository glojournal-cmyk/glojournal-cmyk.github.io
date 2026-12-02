import fs from 'node:fs';
import assert from 'node:assert/strict';
const here=new URL('./',import.meta.url);
const root=new URL('../../',here);
const read=(name)=>fs.readFileSync(new URL(name,root),'utf8');
const candidates=JSON.parse(read('preview/year8-batch6/candidates.json'));
const core=read('assets/index-BLVOhKhN.core.js');
const norm=['MS','AS','jS'].map(name=>{
  const source=core.match(new RegExp('function '+name+'\\(e\\)\\{[^}]+\\}'));
  assert.ok(source,name);
  return Function('return ('+source[0]+')')();
});
for(const file of ['quiz-session-rWAnuDVj.js','quiz-session-y8fix-20260920.js']){
  const quiz=read('assets/'+file);
  const start=quiz.indexOf('function A(e){');
  const end=quiz.indexOf('function V(e){',start);
  assert.ok(start>=0 && end>start);
  const grade=Function('a','d','x',quiz.slice(start,end)+';return B;')(...norm);
  let tests=0;
  for(const q of candidates){
    const answer=q.answer.accepted[0];
    const cases=[[answer,true],['',false],['unrelated response',false],...q.options.filter(v=>v!==answer).map(v=>[v,false])];
    if(q.format==='typed_exact') cases.push([answer.toUpperCase(),true],[' '+answer+' ',true],[answer+'x',false]);
    for(const [input,correct] of cases){
      const result=grade(q,input,q.subject,{});
      assert.equal(result.ok,correct,JSON.stringify([q.id,input,result]));
      assert.equal(result.score,Number(correct),q.id);
      tests++;
    }
  }
  console.log(file,candidates.length,'questions',tests,'probes passed');
}
const creditSource=read('assets/daily-session-credit-20261021.js');
const {reconcileDailySession}=await import('data:text/javascript;base64,'+Buffer.from(creditSource).toString('base64'));
let groups=0;
for(const topic of new Set(candidates.map(q=>q.topicId))){
  const rows=candidates.filter(q=>q.topicId===topic&&q.subject==='latin').slice(0,10);
  if(rows.length!==10)continue;
  const day='2026-12-02', taskId='latin-standard', subject='latin', mode='standard', year=8;
  const task={id:taskId,planDate:day,assignedTopic:topic,assignedSubject:subject,assignedYear:year,target:10,progress:0,href:'/study/latin/practise?daily=1&locked=1&task='+taskId+'&year=8&mode=standard&topic='+topic};
  let state={today:day,daily:[task],dailyLog:{[day]:{tasks:[task]}}};
  const receipt={day,taskId,subject,year,mode,questions:rows,answers:rows.map(q=>({questionId:q.id,correct:true}))};
  assert.equal(reconcileDailySession(state,{...receipt,day:'2026-12-01'}).changed,false);
  assert.equal(reconcileDailySession(state,{...receipt,answers:[{questionId:'retired-id',correct:true}]}).progress,0);
  const half=reconcileDailySession(state,{...receipt,answers:receipt.answers.slice(0,5)});
  assert.equal(half.progress,5);assert.equal(half.daily[0].done,false);
  state=JSON.parse(JSON.stringify({...state,daily:half.daily,dailyLog:half.dailyLog}));
  const oneWrong=reconcileDailySession(state,{...receipt,answers:receipt.answers.map((a,i)=>({...a,correct:i!==9}))});
  assert.equal(oneWrong.progress,9);assert.equal(oneWrong.daily[0].done,false);
  const full=reconcileDailySession(state,receipt);
  assert.equal(full.progress,10);assert.equal(full.daily[0].done,true);
  assert.equal(full.dailyLog[day].tasks[0].progress,10);
  const replay=reconcileDailySession({...state,daily:full.daily,dailyLog:full.dailyLog},receipt);
  assert.equal(replay.changed,false);assert.equal(replay.progress,10);
  groups++;
}
console.log(groups,'ten-question Latin assignments passed credit and replay checks');
