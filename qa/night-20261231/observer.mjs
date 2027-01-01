import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const engines=createRequire(import.meta.url)('playwright');
const day='2026-11-29',date='2026-11-27',taskId='y8-standard-a';
const topic='fr-y8-s01-quick-rules',extra='fr-y8-s28-french-speaking-school-life-reading';
const url='http://127.0.0.1:8931';
const topics=JSON.parse(fs.readFileSync('content/catalog.json')).topics.filter(
  t=>t.subject==='french'&&t.year===8&&t.status==='enabled'&&!t.gated);
const questions=topics.flatMap(t=>JSON.parse(fs.readFileSync('content/topics/'+t.topicId+'.json')).questions);
const families=new Map();
for(const q of questions)families.set(q.conceptId,(families.get(q.conceptId)||0)+1);
const available=new Map();
const topicOf=new Map();
for(const [id,n] of [[topic,2],[extra,8]]){
 const mc=questions.filter(q=>q.topicId===id&&q.status==='enabled'&&q.format==='mc_single'&&families.get(q.conceptId)===1);
 assert.ok(mc.length>=n);
 for(const q of mc.slice(0,n)){available.set(q.id,q.answer.accepted[0]);topicOf.set(q.id,id);}
}
const seen=Object.fromEntries(questions.filter(q=>!available.has(q.id)).map(q=>[q.id,1]));
const engine=process.argv[2]||'chromium';
const browser=await engines[engine].launch({headless:true});
try{
 const ctx=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,timezoneId:'Europe/London'});
 const page=await ctx.newPage();
 page.on("pageerror",e=>console.log("JS",e.message.slice(0,144)));page.on("console",m=>{if(m.text().includes("QTRACE"))console.log("CONSOLE",m.text().slice(0,2000))})
 page.setDefaultTimeout(30000);
 await page.clock.setFixedTime(new Date(day+'T10:05:00Z'));
 await page.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
 await page.route('**/primary-progress-compact-20261226.js*',async route=>{
 const orig=await route.fetch(),body=await orig.text()
 const traced=body.replace('function project(applyId,expected,run){',`function project(applyId,expected,run){
 if(!pendingBatch)console.error('QTRACE project',!!get(inflightKey),new Error().stack.slice(0,1320))
`).replace('requireEqual(main()===encoded&&safety()===after[1])',`if(main()!==encoded||safety()!==after[1])console.error('QTRACE diverge',main()===encoded,safety()===after[1]); requireEqual(main()===encoded&&safety()===after[1])`).replaceAll('projectionFailed=true',"(console.error('QTRACE flag',e?.message,e?.stack?.slice(0,1700)),projectionFailed=true)").replace('requireEqual(!pendingBatch&&!projectionFailed)',"if(pendingBatch||projectionFailed)console.error('QTRACE prior',!!pendingBatch,projectionFailed);requireEqual(!pendingBatch&&!projectionFailed)")
 await route.fulfill({response:orig,body:traced})
})
await page.route('**/quiz-session-y8fix-20260920.js*',async route=>{
 const orig=await route.fetch(),body=await orig.text()
 let index=0
 const traced=body.replaceAll("setCheckError(true)",()=>"(console.error('QTRACE "+(++index)+"',typeof err==='object'?err?.stack?.slice(0,380):'none'),setCheckError(true))")
 await route.fulfill({response:orig,body:traced})
})
await page.goto(url);
 await page.waitForFunction(()=>window.__luxStore?.getState()?.daily?.some(t=>t.id==='y8-standard-a'));
 const href='/study/french/practise?'+new URLSearchParams({daily:'1',locked:'1',year:'8',mode:'standard',task:taskId,topic});
 await page.evaluate(({href,taskId,date,topic,seen})=>{
   const store=window.__luxStore,state=store.getState();
   const tasks=state.daily.map(t=>({...t,planDate:date,progress:0,done:false,
     ...(t.id===taskId?{href,assignedYear:8,assignedSubject:'french',assignedTopic:topic,target:10}: {})}));
   store.setState({seenTotal:seen,seenCorrect:seen,dailyLog:{...state.dailyLog,[date]:{date,tasks,done:0,total:tasks.length}}});
 },{href,taskId,date,topic,seen});
 await page.goto(url+href+'&recover='+date);
 const card=page.locator('[data-question-id]').first();
 await card.waitFor();
 assert.match(await card.innerText(),/Question\s+1\s*\/\s*10/);
 await page.getByText('are offered as extra practice',{exact:false}).waitFor();
 assert.match(await page.getByText('are offered as extra practice',{exact:false}).innerText(),
  /other uncredited Year 8 french questions are offered as extra practice\. They do not count towards making up this missed date\./);
 assert.equal(await page.getByText('may be used for this missed date',{exact:false}).count(),0);

 const today=()=>page.evaluate(()=>window.__luxStore.getState().daily.map(t=>[t.id,t.progress,!!t.done]));
 const before=await today(),answered=new Set();
 // #306 rule (accepted for all dates): Recovery replay credits only answers that match the
 // task's explicit dated assignment (subject, topic, year). Off-topic fallback answers are
 // saved as evidence but never counted toward the missed date.
 const ANSWERS=4;
 for(let i=0;i<ANSWERS;i++){
   const id=await card.getAttribute('data-question-id');
   assert.ok(available.has(id)&&!answered.has(id),'Expected a distinct, uncredited Year 8 French item: '+id);
   answered.add(id);
   await card.getByRole('button',{name:available.get(id),exact:true}).click();
   await page.waitForTimeout(550);console.log("AFTER",id,await card.innerText().then(t=>t.slice(-340)),await page.evaluate(()=>[window.__luxStore.getState().formalAttemptLog?.length,document.querySelector("dialog[open]")?.textContent?.slice(0,80)]))
   await card.getByRole('button',{name:'Next question',exact:true}).click();
   await page.waitForFunction(prev=>document.querySelector('[data-question-id]')?.dataset.questionId!==prev,id);
 }
 const onTopic=[...answered].filter(x=>topicOf.get(x)===topic).length;
 assert.ok(onTopic>=1&&onTopic<ANSWERS,'mix of assigned-topic and fallback answers: '+onTopic);
 await page.waitForFunction(({date,taskId,onTopic})=>window.__luxStore.getState().dailyLog[date]?.tasks?.some(
   t=>t.id===taskId&&t.progress===onTopic&&!t.done),{date,taskId,onTopic});
 await page.waitForFunction(({date,n})=>(window.__luxStore.getState().formalAttemptLog||[])
   .filter(e=>e.recoveryFor===date&&e.formal!==false).length===n,{date,n:ANSWERS});
 // Reopening the depleted Recovery set must not crash or award anything.
 await page.reload();
 await page.locator('[data-question-id]').or(page.getByText('Not enough fresh Year 8 questions')).first().waitFor();
 await page.goto(url);
 await page.waitForFunction(({date,taskId,onTopic})=>window.__luxStore?.getState()?.dailyLog?.[date]?.tasks?.some(
   t=>t.id===taskId&&t.progress===onTopic&&!t.done),{date,taskId,onTopic});
 assert.equal(await page.evaluate(({date})=>(window.__luxStore.getState().formalAttemptLog||[])
   .filter(e=>e.recoveryFor===date&&e.formal!==false).length,{date}),ANSWERS,'every Recovery answer stays saved');
 // Home restores the archived ledger before the canonical Daily planner finishes.
 await page.waitForFunction(expected=>{
   const s=window.__luxStore?.getState();
   return window.__luxAppReady===true&&s?.daily?.length===expected.length&&
     s.daily.every(t=>expected.some(([id])=>id===t.id));
 },before);
 assert.deepEqual((await today()).sort(),before.sort());
 console.log(engine+': '+ANSWERS+' submitted ('+onTopic+' on the assigned topic); only on-topic answers credit the original date (#306 rule); answers saved after reopen; today unchanged.');
}finally{await browser.close()}
