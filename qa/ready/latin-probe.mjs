import http from 'node:http';import path from 'node:path'
import fs from 'node:fs'
const root=path.resolve(process.env.SITE||'.')
const corpus=new Map()
for(const file of fs.readdirSync(root+'/content/topics').filter(x=>x.endsWith('.json'))){
 for(const q of JSON.parse(fs.readFileSync(root+'/content/topics/'+file)).questions||[])corpus.set(q.id,q)
}
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(n==='/__qa')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic QA</title>')
 let f=path.resolve(root,'.'+n)
 if(f!==root&&!f.startsWith(root+'/'))return res.writeHead(400).end()
 if(fs.statSync(f,{throwIfNoEntry:false})?.isDirectory())f+='/index.html'
 if(!fs.existsSync(f))return res.writeHead(404).end()
 const types={'.js':'text/javascript','.json':'application/json','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(f))
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+srv.address().port
srv.unref();const base=url
assert.equal(new URL(base).hostname,'127.0.0.1');
const day='2026-12-22', next='2026-12-23';
const ids=['french-vocab','latin-vocab','y8-standard-a','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light','maths-daily'];
let failures=[];
for(const engine of [chromium,webkit].filter(b=>b.name()===(process.argv[2]||'chromium'))){
 const browser=await engine.launch();
 try{
 for(const id of (process.env.ONLY||'french-vocab').split(',')){
 const context=await browser.newContext({hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
 const p=await context.newPage();p.setDefaultTimeout(30000);
 try{
 let n=0
 p.on('pageerror',e=>console.log('exception',e.stack.slice(0,240)))
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log('console',m.text().slice(0,150))})
 p.on('response',r=>{if(r.status()>=400)console.log('failed',r.url().slice(0,120))})
 const home=async()=>{
  ++n
  await p.goto(base,{waitUntil:'networkidle'})
  try{await p.locator('[data-daily-quest]').nth(10).waitFor({timeout:15000})}finally{
   console.log('CHECK',n,await p.evaluate(async()=>{
    const s=window.__luxStore?.getState(),d=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')||'null')?.state
    return [Date.now(),new Date().toISOString(),window.LuxJourney?.day(),s?.today,s?.daily?.length,d?.today,d?.daily?.length,document.querySelectorAll('[data-daily-quest]').length,window.__luxAppReady,window.__luxUnsavedStudyChanges,document.visibilityState,window.__luxStore?.persist.hasHydrated(),window.__luxHistoryArchiveError?.message]
   }))
  }
 }
 await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort())
 await context.routeWebSocket('**/*',s=>s.close())
 await p.addInitScript(()=>{
  const put=Storage.prototype.setItem
  Storage.prototype.setItem=function(k,v){
    if(window.armRecovery&&k==='lux-scholar-garden-v1'){
     window.pendingRecovery=true
     throw new DOMException('Synthetic stop before primary projection','QuotaExceededError')
    }
    return put.apply(this,arguments)
  }
 })
 await p.clock.setFixedTime(new Date(day+'T12:00Z'));await home();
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
   const {planV3PracticeRecovery}=await import('/assets/daily-v3-practice-recovery-plan-20261206.js?runtime=a168202701010001');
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
   const {loadV3VocabRecoveryPool}=await import('/assets/daily-v3-vocab-recovery-pool-20261206.js?runtime=a168202701010001');
   const {usesLanguageVocabulary}=await import('/assets/daily-eligibility-20261230.js');const t=__luxStore.getState().dailyLog[day].tasks.find(t=>t.id===subject+'-vocab');return await loadV3VocabRecoveryPool(subject,day,{languageOnly:usesLanguageVocabulary(t)});
  },{subject,day});
  const answers=new Map(bank.map(row=>[row.questionId,row.question]));
  const item=p.locator('.pinned-recovery-readable [data-question-id]').first(),seen=new Set();
  for(let i=0;i<30;i++){
   const more=p.getByRole('link',{name:/^Continue .* Recovery/}).first()
   await item.or(more).first().waitFor()
   if(!await item.isVisible()&&await more.isVisible())await more.tap()
   await item.waitFor();
   const qid=await item.getAttribute('data-question-id'),slot=await item.getAttribute('data-slot-id'),q=answers.get(qid);
   assert.ok(slot&&!seen.has(slot));seen.add(slot);
   const a=q?.answer?.accepted?.[0];assert.ok(typeof a==='string'&&a.length,'missing bank answer '+qid);
   await p.clock.setFixedTime(new Date(Date.parse(next+'T12:00Z')+(i+1)*60000));
   if(i===29)await p.evaluate(()=>window.armRecovery=true)
   if(q.format==='mc_single'&&await item.getByRole('button',{name:a,exact:true}).count())await item.getByRole('button',{name:a,exact:true}).tap();
   else{await item.locator('textarea:visible,input:visible').first().fill(a);await p.getByRole('button',{name:'Check answer',exact:true}).tap()}
   if(i===29){
    await p.waitForFunction(()=>window.pendingRecovery,null,{timeout:9000})
    const inspect=()=>p.evaluate(({day,id})=>{
     const s=__luxStore.getState(),rows=s.formalAttemptLog.filter(a=>a.recoveryFor===day&&a.dailyTaskId===id)
     return [s.xp,JSON.parse(localStorage.getItem('lux-pet-companion-v1')||'{}').masteryPoints||0,rows.length,new Set(rows.map(r=>r.attemptId)).size,rows.filter(r=>r.correct).length]
    },{day,id})
    await home()
    const result=await inspect();console.log('recovery replay',result)
    assert.deepEqual(result,[0,0,30,30,30])
    await home();assert.deepEqual(await inspect(),result)
    break
   }
   await p.getByText('Well done!',{exact:true}).waitFor();
   await p.getByRole('button',{name:i===29?'View result':'Continue',exact:true}).tap();
   
  }
  await home();
  const final=await p.evaluate(({day,id})=>{const s=window.__luxStore.getState();return {task:s.dailyLog[day].tasks.find(t=>t.id===id),daily:s.daily.map(t=>[t.id,t.progress,t.done===true])}},{day,id});
  assert.equal(final.task.progress,30);assert.equal(final.task.done,true);assert.deepEqual(final.daily,dailyBefore);
  console.log('RECOVERY_COMPLETION_PASS',engine.name(),id,seen.size);
 }
 if(['y8-standard-a','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light'].includes(id)){
  const answers=corpus;
  const item=p.locator('.pinned-recovery-readable [data-question-id]').first();
  const before=await p.evaluate(()=>window.__luxStore.getState().daily.map(t=>[t.id,t.progress,t.done===true]));
  const seen=new Set();
  for(let i=0;i<task.target;i++){
   const more=p.getByRole('link',{name:/^Continue .* Recovery/}).first()
   await item.or(more).first().waitFor()
   if(!await item.isVisible()&&await more.isVisible())await more.tap()
   await item.waitFor();
   const qid=await item.getAttribute('data-question-id'),slot=await item.getAttribute('data-slot-id'),q=answers.get(qid);
   assert.ok(slot&&!seen.has(slot),'missing or repeated slot '+slot);seen.add(slot);
   const answer=q?.answer?.accepted?.[0];assert.ok(typeof answer==='string'&&answer.length,'missing bank answer '+qid);
   await p.clock.setFixedTime(new Date(Date.parse(next+'T12:00Z')+(i+1)*60000));
   if(q.format==='mc_single'&&await item.getByRole('button',{name:answer,exact:true}).count())await item.getByRole('button',{name:answer,exact:true}).tap();
   else{await item.locator('textarea:visible,input:visible').first().fill(answer);await p.getByRole('button',{name:'Check answer',exact:true}).tap()}
   await p.getByText('Well done!',{exact:true}).waitFor();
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
