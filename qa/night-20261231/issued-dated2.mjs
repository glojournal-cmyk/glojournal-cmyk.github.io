import {observe} from './observe.mjs'
import fs from 'node:fs'
const root=process.env.SITE
const corpus=new Map()
for(const [id,q] of Object.entries((await import(root+'/assets/science-standard-b-candidate-payloads-20261206.js')).SCIENCE_STANDARD_B_PAYLOADS))corpus.set(id,q)
for(const file of fs.readdirSync(root+'/content/topics').filter(x=>x.endsWith('.json'))){
 for(const q of JSON.parse(fs.readFileSync(root+'/content/topics/'+file)).questions||[])corpus.set(q.id,q)
}
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const base=process.env.QA_BASE_URL||'http://127.0.0.1:8777';
assert.equal(new URL(base).hostname,'127.0.0.1');
const day='2027-01-05', next='2027-01-06';
const ids=['french-vocab','latin-vocab','languages-standard','y8-standard-b','y8-standard-a','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light','maths-daily'];
let failures=[];
for(const engine of [chromium,webkit].filter(b=>b.name()===process.env.MATRIX_ENGINE)){
 const browser=await engine.launch();
 try{
 for(const id of (process.env.ONLY||ids.join(',')).split(',')){
 const context=await browser.newContext({hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
 const p=await context.newPage();p.setDefaultTimeout(30000);
 await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 try{
 const home=async()=>{await p.goto(base,{waitUntil:'networkidle'});await p.locator('[data-daily-quest]').nth(10).waitFor()};
 await observe(p);await p.clock.setFixedTime(new Date(day+'T12:00Z'));
 await p.goto(base+'/content/catalog.json',{waitUntil:'domcontentloaded'})
 await p.evaluate(()=>localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({version:10,state:{year:9,today:'2027-01-05',daily:[],dailyLog:{},topicStats:{},formalAttemptLog:[{attemptId:'demo',day:'2026-11-10',at:'2026-11-10T12:00:00Z',formal:true,correct:false,subject:'biology',questionId:'synthetic-prev'}],seenCorrect:{},reviews:{}}})))
await home()
 const cardsNow=await p.evaluate(()=>__luxStore.getState().daily)
 const {matches}=await import(root+'/assets/selection.js')
 assert.ok(matches('2027-01-05',cardsNow.find(x=>x.id==='maths-daily')),'expected QA-issued assignment')
 console.log('VERSION',cardsNow.find(t=>t.id==='latin-vocab')?.vocabularyBaseline?.variantPolicy);
 await p.clock.setFixedTime(new Date(next+'T12:00Z'));await home();
 const task=await p.evaluate(({day,id})=>window.__luxStore.getState().dailyLog[day].tasks.find(t=>t.id===id),{day,id});
 assert.ok(task,id);
 const dailyBefore=await p.evaluate(()=>window.__luxStore.getState().daily.map(t=>[t.id,t.progress,t.done===true]));
 await p.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).tap();
 await p.locator('#lux-recovery-date').selectOption(day);
 const row=p.locator('#lux-recovery-quests .lux-recovery-item').filter({has:p.getByText(task.title,{exact:true})}).first();
 await row.waitFor();
 if(['y8-standard-a','weakness-review','due-review'].includes(id)){
  const diagnostic=await p.evaluate(async ({day,next,id})=>{
   const {planV3PracticeRecovery}=await import('/assets/daily-v3-practice-recovery-plan-20261206.js?runtime=a166202612310001');
   const state=window.__luxStore.getState();
   const plan=planV3PracticeRecovery({state,date:day,today:next,taskId:id,storage:localStorage});
   return {reason:plan.reason,eligible:plan.eligible,task:state.dailyLog[day].tasks.find(t=>t.id===id),today:state.daily.map(t=>({id:t.id,topic:t.assignedTopic,target:t.target,pins:t.approvedQuestionIds?.length,slots:t.approvedSlots?.length}))};
  },{day,next,id});
  console.log('RECOVERY_ALLOCATION_DIAGNOSTIC',engine.name(),id,JSON.stringify(diagnostic));
 }
 if(id.endsWith('-vocab')||id==='maths-daily'){
 await row.getByRole('button',{name:/Prepare or continue/}).tap();
 }else{
 await row.getByRole('button',{name:'Prepare fixed Recovery'}).tap();
 await row.getByRole('link',{name:/^Continue/}).first().tap();
 }
 await p.waitForURL(u=>u.pathname!=='/'&&u.search.length>0);
 if(id==='maths-daily'){
 await p.getByText('Original unanswered question',{exact:true}).waitFor();
 for(const letter of ['A','B','C','D','E','F'])await p.getByText(letter,{exact:true}).first().waitFor();
 }else await p.locator('.lux-practice-view [data-question-id], #daily-options button, [data-slot-id]').first().waitFor();
 console.log('RECOVERY_ENTRY_PASS',engine.name(),id,p.url());
 if(id==='maths-daily'){
  const card=p.locator('article[data-question]:visible');
  const before=dailyBefore;
  const seen=new Set();
  for(let i=0;i<10;i++){
   await card.waitFor();const q=await card.getAttribute('data-question'),key=await card.getAttribute('data-correct');
   assert.ok(q&&!seen.has(q));seen.add(q);assert.match(key,/^[A-F]$/);
   await p.clock.setFixedTime(new Date(Date.parse(next+'T12:00Z')+(i+1)*60000));
   await card.locator('button[data-choice="'+key+'"]').tap();
   await card.getByText('Correct. First answer saved.',{exact:true}).waitFor();
   await p.locator('#next').tap();
   
  }
  await p.getByText(/Recovery completed/).first().waitFor();
  await home();
  const final=await p.evaluate(({day,id})=>{const s=window.__luxStore.getState();return {task:s.dailyLog[day].tasks.find(t=>t.id===id),daily:s.daily.map(t=>[t.id,t.progress,t.done===true])}},{day,id});
  assert.equal(final.task.done,true);assert.deepEqual(final.daily,before);
  console.log('RECOVERY_COMPLETION_PASS',engine.name(),id,seen.size);
 }
 if(id.endsWith('-vocab')){
  const subject=id.split('-')[0];
  const plan=await p.evaluate(({day,subject})=>JSON.parse(localStorage.getItem('lux-v3-vocab-recovery-plans-v1'))[day+'|'+subject],{day,subject});
  assert.equal(plan.items.length,30);
  const bank=await p.evaluate(async ({subject,day})=>{
   const {loadV3VocabRecoveryPool}=await import('/assets/daily-v3-vocab-recovery-pool-20261206.js?runtime=a166202612310001');
   const {usesLanguageVocabulary}=await import('/assets/daily-eligibility-20261230.js');const t=__luxStore.getState().dailyLog[day].tasks.find(t=>t.id===subject+'-vocab');return await loadV3VocabRecoveryPool(subject,day,{languageOnly:usesLanguageVocabulary(t)});
  },{subject,day});
  const answers=new Map(bank.map(row=>[row.questionId,row.question]));
  const item=p.locator('.pinned-recovery-readable [data-question-id]').first(),seen=new Set();
  for(let i=0;i<30;i++){
   const more=p.getByRole('link',{name:/^Continue .* Recovery/}).first()
   await item.or(more).first().waitFor()
   if(!await item.isVisible()&&await more.isVisible())await more.tap()
   await item.waitFor();
   const qid=await item.getAttribute('data-question-id'),slot=await item.getAttribute('data-slot-id'),q=answers.get(qid)||await p.evaluate(async({task,day,qid})=>{
    if(qid.startsWith('physics-thermal-')){const M=await import('/assets/physics-stage9c.js?runtime=a166202612310001'),bank=new Map((await M.loadPhysicsMaterial('workbook')).map(q=>[q.id,q]));return M.physicsDailyQuestion(bank.get(qid),bank)}
    const m=await import('/assets/daily-approved-slot-route-20261206.js?runtime='+__luxPrimaryProgressCodec.release)
    const part=task.mixedDailySections?.find(s=>s.slots.some(v=>v.questionId===qid))
    const rows=await m.loadOrdinaryDailySlotBank({task,day,subject:part?.subject||task.assignedSubject,readTopic:async x=>(await fetch('/content/topics/'+x+'.json')).json(),questionsForTopic:d=>d.questions})
    return rows.find(x=>x.id===qid)
   },{task,day,qid});
   assert.ok(slot&&!seen.has(slot));seen.add(slot);
   const a=q?.answer?.accepted?.[0];assert.ok(typeof a==='string'&&a.length,'missing bank answer '+qid);
   await p.clock.setFixedTime(new Date(Date.parse(next+'T12:00Z')+(i+1)*60000));
   if(q.format==='mc_single'&&await item.getByRole('button',{name:a,exact:true}).count())await item.getByRole('button',{name:a,exact:true}).tap();
   else{await item.locator('textarea:visible,input:visible').first().fill(a);await p.getByRole('button',{name:'Check answer',exact:true}).tap()}
   await p.getByText('Well done!',{exact:true}).waitFor();
   {const close=p.getByRole('button',{name:'Close figure',exact:true});if(await close.isVisible())await close.tap()}
   await p.getByRole('button',{name:i===29?'View result':'Continue',exact:true}).tap();
   
  }
  await home();
  const final=await p.evaluate(({day,id})=>{const s=window.__luxStore.getState();return {task:s.dailyLog[day].tasks.find(t=>t.id===id),daily:s.daily.map(t=>[t.id,t.progress,t.done===true])}},{day,id});
  assert.equal(final.task.progress,30);assert.equal(final.task.done,true);assert.deepEqual(final.daily,dailyBefore);
  console.log('RECOVERY_COMPLETION_PASS',engine.name(),id,seen.size);
 }
 if(['languages-standard','y8-standard-b','y8-standard-a','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light'].includes(id)){
  const answers=corpus;
  const item=p.locator('.pinned-recovery-readable [data-question-id]').first();
  const before=await p.evaluate(()=>window.__luxStore.getState().daily.map(t=>[t.id,t.progress,t.done===true]));
  const seen=new Set();
  for(let i=0;i<task.target;i++){
   const more=p.getByRole('link',{name:/^Continue .* Recovery/}).first()
   await item.or(more).first().waitFor()
   if(!await item.isVisible()&&await more.isVisible())await more.tap()
   await item.waitFor();
   const qid=await item.getAttribute('data-question-id'),slot=await item.getAttribute('data-slot-id'),q=answers.get(qid)||await p.evaluate(async({task,day,qid})=>{
    if(qid.startsWith('physics-thermal-')){const M=await import('/assets/physics-stage9c.js?runtime=a166202612310001'),bank=new Map((await M.loadPhysicsMaterial('workbook')).map(q=>[q.id,q]));return M.physicsDailyQuestion(bank.get(qid),bank)}
    const m=await import('/assets/daily-approved-slot-route-20261206.js?runtime='+__luxPrimaryProgressCodec.release)
    const part=task.mixedDailySections?.find(s=>s.slots.some(v=>v.questionId===qid))
    const rows=await m.loadOrdinaryDailySlotBank({task,day,subject:part?.subject||task.assignedSubject,readTopic:async x=>(await fetch('/content/topics/'+x+'.json')).json(),questionsForTopic:d=>d.questions})
    return rows.find(x=>x.id===qid)
   },{task,day,qid});
   assert.ok(slot&&!seen.has(slot),'missing or repeated slot '+slot);seen.add(slot);
   console.log('PIN',qid,slot,task.mixedDailySections?.some(s=>s.slots.some(v=>v.questionId===qid)))
   const answer=q?.answer?.accepted?.[0];if(!q?.physicsFields)assert.ok(typeof answer==='string'&&answer.length,'missing bank answer '+qid);
   await p.clock.setFixedTime(new Date(Date.parse(next+'T12:00Z')+(i+1)*60000));
   if(q.physicsFields){
    const inputs=item.locator('[data-physics-field]')
    assert.equal(await inputs.count(),q.physicsFields.length)
    for(const [ix,f] of q.physicsFields.entries())await inputs.nth(ix).fill(f.accept?.[0]??String(f.value)+(f.unit?' '+(f.unit==='SHC'?'J/(kg°C)':f.unit):''))
    await item.getByRole('button',{name:'Check answer',exact:true}).tap()
   }else if(q.format==='mc_single'&&await item.getByRole('button',{name:answer,exact:true}).count())await item.getByRole('button',{name:answer,exact:true}).tap();
   else{await item.locator('textarea:visible,input:visible').first().fill(answer);await p.getByRole('button',{name:'Check answer',exact:true}).tap()}
   await p.getByText('Well done!',{exact:true}).waitFor();
   {const close=p.getByRole('button',{name:'Close figure',exact:true});if(await close.isVisible())await close.tap()}
   await p.getByRole('button',{name:/^(View result|Continue)$/}).first().tap();
   
  }
  await home();
  const final=await p.evaluate(({day,id})=>{const s=window.__luxStore.getState();return {task:s.dailyLog[day].tasks.find(t=>t.id===id),daily:s.daily.map(t=>[t.id,t.progress,t.done===true])}},{day,id});
  assert.equal(final.task.progress,task.target);assert.equal(final.task.done,true);assert.deepEqual(final.daily,before);
  console.log('RECOVERY_COMPLETION_PASS',engine.name(),id,seen.size);
 }
 }catch(e){console.error('ERR',id,e.message.slice(0,260));failures.push(engine.name()+' '+id+': '+e.message);console.error('RECOVERY_ENTRY_FAIL',engine.name(),id,(await p.locator('body').innerText().catch(()=>'' )).slice(0,3000))}
 finally{await context.close()}
 }
 }finally{await browser.close()}
}
assert.deepEqual(failures,[]);

