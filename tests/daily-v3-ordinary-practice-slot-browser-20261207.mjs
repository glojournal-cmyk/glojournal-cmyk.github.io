import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
import {buildDailyV3,V3_APPROVED} from '../assets/daily-tasks-v3-20261122.js';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
const root=process.cwd(),day='2026-12-08',next='2026-12-09';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
const server=createServer((req,res)=>{
 try{
  let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(name==='/__ordinary_fixture_seed__'){res.writeHead(200,{'content-type':'text/html'});res.end('<!doctype html><title>Isolated synthetic fixture</title>');return}
  if(name.endsWith('/'))name+='index.html';
  const file=path.resolve(root,'.'+name);
  if(!file.startsWith(root+path.sep))throw Error('outside root');
  const served=fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;
  res.writeHead(200,{'content-type':mime[path.extname(served)]||'application/octet-stream','cache-control':'no-store'});res.end(fs.readFileSync(served));
 }catch{res.writeHead(404);res.end('Not Found')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const specs=[['y8-standard-a','la-y8-case-functions',10],['year9-light','chem-y9-c4',15]];
const entries=[...V3_ACADEMIC_WHITELIST.latin,...V3_ACADEMIC_WHITELIST.french,...V3_ACADEMIC_WHITELIST.y9];
const legacy=specs.map(([id,topic,target])=>{
 const e=entries.find(e=>e.topicId===topic);
 return {id,title:id,assignedSubject:e.subject,assignedTopic:topic,assignedYear:e.year,assignedLabel:e.title,target,progress:0,done:false,xp:15,href:'/study/'+e.subject+'/practise?daily=1&locked=1&year='+e.year+'&mode=standard&task='+id+'&topic='+topic};
});
const fixture=buildDailyV3({today:day,daily:[],dailyLog:{},formalAttemptLog:[]},legacy,V3_APPROVED,{ordinarySlotPilot:true,ordinaryPracticeSlotPilot:true,recoveryReservations:{ready:true,ids:new Set(),concepts:new Set(),vocab:new Set()}});
for(const [id] of specs)assert.equal(fixture.find(t=>t.id===id).approvedSlotVersion,1);
const answers=new Map();
for(const [id,topic] of specs){
 const raw=JSON.parse(fs.readFileSync(path.join(root,'content/topics',topic+'.json'),'utf8'));
 for(const q of raw.questions)if(q.answer?.accepted?.length)answers.set(q.id,{format:q.format,correct:q.answer.accepted[0],wrong:q.format==='mc_single'?q.options?.find(o=>!q.answer.accepted.includes(o)):'deliberately incorrect test answer'});
}
// Exercise the REAL legacy route, with a saved V3 plan and an independently
// stored dated row; do not infer route activation from a pure transaction test.
async function verifyFrenchLegacyEntry(browser,engineName){
 const context=await browser.newContext({timezoneId:'Europe/London',hasTouch:true,viewport:{width:1194,height:834},serviceWorkers:'block'});
 const date='2026-12-09';
 try{
  const page=await context.newPage();
  await page.clock.setFixedTime(new Date(date+'T12:00:00Z'));
  await page.goto(origin+'/',{waitUntil:'networkidle'});
  await page.waitForFunction(d=>window.__luxAppReady&&window.__luxStore?.getState().dailyLog?.[d]?.tasks?.length===11,date,{timeout:60000});
  const fixture=await page.evaluate(async date=>{
   const state=window.__luxStore.getState();
   const fixed=state.daily.find(t=>t.id==='y8-standard-a');
   if(fixed?.assignedTopic!=='fr-y8-s01-quick-rules'||fixed.approvedSlotVersion!==1)
     throw Error('Expected reviewed French fixture on '+date+': '+JSON.stringify(fixed));
   const legacy=t=>{
    const copy={...t,href:t.href.replace(/&v3slots=1$/,''),progress:0,done:false};
    for(const key of ['approvedSlotVersion','approvedSlots','approvedQuestionIds','approvedConceptByQuestion','approvedReuse'])delete copy[key];
    return copy;
   };
   const live=state.daily.map(t=>t.id===fixed.id?legacy(t):t);
   const row={...state.dailyLog[date],tasks:state.dailyLog[date].tasks.map(t=>t.id===fixed.id?legacy(t):t)};
   return {live,row,xp:state.xp,mp:state.mp};
  },date);
  await page.goto(origin+'/__ordinary_fixture_seed__');
  await page.evaluate(async ({date,fixture})=>{
   const key='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(key));
   saved.state={...saved.state,today:date,daily:fixture.live,dailyLog:{...saved.state.dailyLog,[date]:fixture.row},formalAttemptLog:[]};
   localStorage.setItem(key,JSON.stringify(saved));
   const open=(name,table,keyPath)=>new Promise((resolve,reject)=>{
    const req=indexedDB.open(name,1);
    req.onupgradeneeded=()=>req.result.createObjectStore(table,keyPath?{keyPath}:undefined);
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
   });
   for(const [name,table,keyPath] of [['lux-scholar-answer-evidence-v1','marked','id'],['lux-daily-completed-sessions-v1','receipts','key'],['lux-practice-drafts-v2','drafts',null]])(await open(name,table,keyPath)).close();
   const db=await open('lux-daily-record-vault-v1','dated-rows');
   await new Promise((resolve,reject)=>{
    const tx=db.transaction('dated-rows','readwrite');tx.objectStore('dated-rows').put(fixture.row,date);
    tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error);
   });
   db.close();
  },{date,fixture});
  const href=fixture.live.find(t=>t.id==='y8-standard-a').href;
  await page.goto(origin+href,{waitUntil:'domcontentloaded'});
  try{
   await page.waitForURL('**&v3slots=1',{timeout:45000});
   await page.waitForSelector('.lux-practice-view [data-slot-id]',{timeout:30000});
  }catch(error){
   console.error('FRENCH_LEGACY_ENTRY_DIAGNOSTIC '+JSON.stringify({engine:engineName,url:page.url(),body:await page.locator('body').innerText().catch(()=>''),task:await page.evaluate(()=>window.__luxStore?.getState().daily?.find(t=>t.id==='y8-standard-a')).catch(()=>null)}));
   throw error;
  }
  const stat=await page.evaluate(date=>{
   const state=window.__luxStore.getState();
   return {task:state.daily.find(t=>t.id==='y8-standard-a'),saved:state.dailyLog[date].tasks.find(t=>t.id==='y8-standard-a'),xp:state.xp,mp:state.mp,others:state.daily.filter(t=>t.id!=='y8-standard-a').map(t=>[t.id,t.progress,t.done])};
  },date);
  assert.equal(stat.task.approvedSlots.length,10);
  assert.equal(stat.task.savedFrenchRepairVersion,1);
  assert.deepEqual(stat.saved.approvedSlots,stat.task.approvedSlots);
  assert.equal(stat.task.progress,0);assert.equal(stat.xp,fixture.xp);assert.equal(stat.mp,fixture.mp);
  assert.deepEqual(stat.others,fixture.live.filter(t=>t.id!=='y8-standard-a').map(t=>[t.id,t.progress,t.done]));
  const item=page.locator('.lux-practice-view [data-slot-id]').first();
  const qid=await item.getAttribute('data-question-id');
  const raw=JSON.parse(fs.readFileSync(path.join(root,'content/topics/fr-y8-s01-quick-rules.json'),'utf8'));
  const answer=raw.questions.find(q=>q.id===qid)?.answer?.accepted?.[0];
  assert.ok(answer);
  await item.locator('textarea').fill(answer);
  await item.getByRole('button',{name:'Check answer',exact:true}).tap();
  await page.getByText('Well done!',{exact:true}).waitFor({timeout:30000});
  await page.reload();
  await page.waitForFunction(date=>window.__luxStore?.getState().dailyLog?.[date]?.tasks?.find(t=>t.id==='y8-standard-a')?.progress===1,date,{timeout:30000});
  console.log('FRENCH_LEGACY_ENTRY_PASS '+JSON.stringify({engine:engineName,slots:10,reloadedCredit:1}));
 }finally{await context.close()}
}
// Exercise the actual IndexedDB compare-and-swap and origin-wide Web Lock
// independently of the production player. No real learner data is loaded.
async function verifyFrenchRepairTransaction(browser,engineName){
 const context=await browser.newContext({timezoneId:'Europe/London',serviceWorkers:'block'});
 try{
  const page=await context.newPage(),second=await context.newPage();
  await page.goto(origin+'/__ordinary_fixture_seed__');
  await second.goto(origin+'/__ordinary_fixture_seed__');
  await page.evaluate(async day=>{
   const {commitSavedFrenchStandardARepair}=await import('/assets/saved-french-standard-a-transaction-20261213.js');
   const open=(name,table,keyPath)=>new Promise((resolve,reject)=>{
    const req=indexedDB.open(name,1);
    req.onupgradeneeded=()=>req.result.createObjectStore(table,keyPath?{keyPath}:undefined);
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
   });
   for(const [name,table,keyPath] of [['lux-scholar-answer-evidence-v1','marked','id'],['lux-daily-completed-sessions-v1','receipts','key'],['lux-practice-drafts-v2','drafts',null]])(await open(name,table,keyPath)).close();
   const db=await open('lux-daily-record-vault-v1','dated-rows');
   const old={id:'y8-standard-a',title:'French Quick rules',assignedSubject:'french',assignedYear:8,assignedTopic:'fr-y8-s01-quick-rules',target:10,progress:0,done:false,dailyV3:true,planDate:day,href:'/study/french/practise?daily=1&locked=1&year=8&mode=standard&task=y8-standard-a&topic=fr-y8-s01-quick-rules'};
   const others=[30,30,10,10,20,20,10,10,15,10].map((target,i)=>({id:'other-'+i,target,progress:i===0?12:0,done:false}));
   const tasks=[old,...others],row={date:day,tasks,total:11,done:0,complete:false};
   await new Promise((resolve,reject)=>{
    const tx=db.transaction('dated-rows','readwrite');tx.objectStore('dated-rows').put(row,day);
    tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error);
   });
   let state={today:day,daily:tasks,dailyLog:{[day]:row},formalAttemptLog:[],xp:42,mp:21};
   const store={getState:()=>state,setState:patch=>{state={...state,...patch}}};
   window.__testRunFrenchRepair=()=>commitSavedFrenchStandardARepair({store,day,db,local:localStorage,session:sessionStorage,indexedDB,locks:navigator.locks,
     loadBank:async topic=>(await (await fetch('/content/topics/'+topic+'.json')).json()).questions});
   window.__testFrenchRepairState=()=>state;
  },day);
  await second.evaluate(()=>{
   void navigator.locks.request('lux-v3-recovery-plan-write-v1',async()=>{
    window.__testRepairLockHeld=true;
    await new Promise(resolve=>{window.__testUnlockRepair=resolve});
   });
  });
  await second.waitForFunction(()=>window.__testRepairLockHeld===true);
  const busy=await page.evaluate(()=>window.__testRunFrenchRepair());
  assert.equal(busy.reason,'recovery-write-busy',engineName);
  await second.evaluate(()=>window.__testUnlockRepair());
  await second.close();
  const success=await page.evaluate(()=>window.__testRunFrenchRepair());
  assert.equal(success.eligible,true,success.reason);
  const state=await page.evaluate(()=>window.__testFrenchRepairState());
  assert.equal(state.daily[1].progress,12);assert.equal(state.xp,42);assert.equal(state.mp,21);
  assert.equal(state.daily[0].approvedSlots.length,10);assert.equal(state.daily[0].progress,0);
  await page.reload();
  const persisted=await page.evaluate(async day=>{
   const {readFrenchRepairStore}=await import('/assets/saved-french-standard-a-evidence-20261213.js');
   const rows=await readFrenchRepairStore(indexedDB,'lux-daily-record-vault-v1','dated-rows');
   return rows.find(([key])=>key===day)[1];
  },day);
  assert.deepEqual(persisted,success.row);
  console.log('FRENCH_REPAIR_TRANSACTION_PASS '+JSON.stringify({engine:engineName,slots:10,preservedProgress:12}));
 }finally{await context.close()}
}
try{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true});
  await verifyFrenchRepairTransaction(browser,engine.name());
  await verifyFrenchLegacyEntry(browser,engine.name());
  const context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  let page=await context.newPage();
  const setup=async(p,date,minute=0)=>p.clock.setFixedTime(new Date(Date.parse(date+'T12:00:00Z')+minute*60000));
  const ready=async p=>p.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false,{},{timeout:60000});
  const stat=(p,id,date=day)=>p.evaluate(({id,date})=>{
   const s=window.__luxStore.getState(),task=s.dailyLog?.[date]?.tasks?.find(t=>t.id===id);
   return {task,xp:s.xp,mp:s.mp,marks:s.formalAttemptLog.filter(e=>e.dailyTaskId===id&&(e.day===date&&!e.recoveryFor||e.recoveryFor===date)),today:s.today,daily:s.daily.map(t=>[t.id,t.progress,t.done])};
  },{id,date});
  const answer=async({id,wrong=false,recovery=false,minute=0})=>{
   const item=page.locator('.lux-practice-view [data-slot-id]').first();
   await item.waitFor({state:'visible',timeout:30000});
   const qid=await item.getAttribute('data-question-id'),slot=await item.getAttribute('data-slot-id'),a=answers.get(qid);
   assert.ok(a,id+' released answer not found '+qid);
   await setup(page,recovery?next:day,minute);
   const value=wrong?a.wrong:a.correct;assert.ok(typeof value==='string'&&value.length);
   if(a.format==='mc_single')await item.getByRole('button',{name:value,exact:true}).tap();
   else{await item.locator('textarea').fill(value);await item.getByRole('button',{name:'Check answer',exact:true}).tap()}
   await page.getByText(wrong?'Not quite.':'Well done!',{exact:true}).waitFor({state:'visible',timeout:30000});
   return slot;
  };
  try{
   await setup(page,'2026-12-05');await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   await page.goto(origin+'/__ordinary_fixture_seed__');await setup(page,day);
   await page.evaluate(({day,fixture})=>{
    const key='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(key)||'null');
    if(!saved?.state||saved.state.dailyLog?.[day])throw Error('Test date already assigned');
    saved.state={...saved.state,today:day,daily:fixture,formalAttemptLog:[],dailyLog:{...saved.state.dailyLog,[day]:{date:day,tasks:fixture,done:0,total:11,complete:false}}};
    localStorage.setItem(key,JSON.stringify(saved));
   },{day,fixture});
   await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const initial=await stat(page,'y8-standard-a');assert.equal(initial.task.approvedSlots.length,10);
   // Legacy counters must not fabricate fixed-slot credit, even in an
   // already pinned 0/10 or 0/15 task. Isolated local browser fixture only.
   await page.evaluate(()=>{for(const id of ['y8-standard-a','year9-light'])window.__luxStore.getState().bumpDaily(id,1)});
   assert.equal((await stat(page,'y8-standard-a')).task.progress,0);
   assert.equal((await stat(page,'year9-light')).task.progress,0);
   for(const [id,,target] of specs){
    const task=fixture.find(t=>t.id===id),quota=id==='y8-standard-a'?target+1:7;
    await page.goto(origin+task.href,{waitUntil:'networkidle'});
    const seen=new Set();
    for(let i=0;i<quota;i++){
     const wrong=id==='y8-standard-a'&&i===0;
     const slot=await answer({id,wrong,minute:i+1});
     assert.ok(!seen.has(slot));seen.add(slot);
     const result=await stat(page,id);
     assert.equal(result.task.progress,i+1-(id==='y8-standard-a'?1:0));
     assert.equal(result.xp,initial.xp);assert.equal(result.mp,initial.mp);
     await page.getByRole('button',{name:'Continue',exact:true}).tap();
     if(i===3){await page.close();page=await context.newPage();await setup(page,day,i+2);await page.goto(origin+task.href,{waitUntil:'networkidle'});}
    }
    const saved=await stat(page,id);
    assert.equal(saved.task.done,id==='y8-standard-a');
    assert.deepEqual(saved.task.approvedSlots,task.approvedSlots);
    console.log('ORDINARY_PRACTICE_UI_PASS '+JSON.stringify({engine:engine.name(),id,submitted:quota,correct:saved.task.progress,distinct:seen.size}));
   }
   // Cross the date on a fresh page; leave the real original seven marks.
   await page.close();page=await context.newPage();await setup(page,next);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   await page.waitForFunction(next=>window.__luxStore.getState().today===next,next,{timeout:60000});
   const previous=await stat(page,'year9-light');assert.equal(previous.task.progress,7);assert.equal(previous.task.approvedSlotVersion,1);assert.equal(previous.task.approvedSlots.length,15);
   await page.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).click();
   await page.locator('#lux-recovery-date').selectOption(day);
   const card=page.locator('#lux-recovery-quests .lux-recovery-item').filter({has:page.locator('strong',{hasText:'year9-light'})});
   await card.getByRole('button',{name:'Prepare fixed Recovery'}).tap();
   const link=card.getByRole('link',{name:/^Continue .+ Recovery/});await link.waitFor({state:'visible',timeout:30000});
   const href=await link.getAttribute('href');await page.goto(new URL(href,origin).href,{waitUntil:'networkidle'});
   const todayBefore=(await stat(page,'year9-light')).daily;
   for(let i=0;i<13;i++){
    await answer({id:'year9-light',recovery:true,minute:i+1});
    await page.getByRole('button',{name:i===12?'View result':'Continue',exact:true}).tap();
   }
   await page.getByText('Recovery completed · credited to '+day,{exact:true}).waitFor();
   await page.close();page=await context.newPage();await setup(page,next,20);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const final=await stat(page,'year9-light');
   assert.equal(final.task.progress,15);assert.equal(final.task.done,true);assert.equal(final.task.v3RecoveryExtraSubmitted,5);
   assert.deepEqual(final.daily,todayBefore);assert.equal(final.xp,initial.xp);assert.equal(final.mp,initial.mp);
   console.log('ORDINARY_PRACTICE_RECOVERY_UI_PASS '+JSON.stringify({engine:engine.name(),originalCorrect:7,recoveryCorrect:8,extra:5,reopened:true}));
  }catch(e){console.error('ORDINARY_PRACTICE_BROWSER_FAIL',engine.name(),page.url(),(await page.locator('body').innerText().catch(()=>'' )).slice(0,5000));throw e}
  finally{await context.close();await browser.close()}
 }
 // Home acceptance: no prepared task or synthetic answer is injected.
 // Start isolated fresh calendars, exercise the actual release call site,
 // and prove every issued fixed candidate matches its persisted receipt.
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true});
  const observed=new Set(),samples=[];
  try{
   for(let offset=0;offset<8&&observed.size<2;offset++){
    const date=new Date(Date.parse(day+'T12:00:00Z')+offset*86400000).toISOString().slice(0,10);
    const context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
    try{
     const page=await context.newPage();await page.clock.setFixedTime(new Date(date+'T12:00:00Z'));
     await page.goto(origin+'/',{waitUntil:'networkidle'});
     await page.waitForFunction(date=>{
      const s=window.__luxStore?.getState();
      return window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false&&s?.today===date&&s.daily?.length===11&&s.dailyLog?.[date]?.tasks?.length===11&&s.daily.every(t=>t.planDate===date);
     },date,{timeout:60000});
     const result=await page.evaluate(date=>{const s=window.__luxStore.getState();return {daily:s.daily,dated:s.dailyLog[date].tasks}},date);
     assert.equal(result.daily.reduce((n,t)=>n+t.target,0),175);
     for(const [id] of specs){
      const t=result.daily.find(t=>t.id===id);
      samples.push({date,id,topic:t.assignedTopic,version:t.approvedSlotVersion||0});
      if(id==='y8-standard-a'&&t.approvedSlotVersion!==1&&t.assignedSubject==='french'){
       // Diagnostic replay only: copy current state into an ephemeral object,
       // remove this fresh date's receipt, never mutate storage or the store.
       const diagnostic=await page.evaluate(async date=>{
        const {prepareOrdinaryPracticeSlotCandidate:prepare,selectFreshOrdinaryPracticeSlotCandidate:select}=await import('/assets/daily-v3-ordinary-practice-slot-candidate-20261207.js');
        const {currentDailyRecoveryReservations}=await import('/assets/recovery-cross-plan-reservations-20261206.js');
        const live=window.__luxStore.getState(),task=live.daily.find(t=>t.id==='y8-standard-a');
        const dailyLog={...live.dailyLog};delete dailyLog[date];
        const state={...live,daily:live.daily.filter(t=>t.planDate!==date),dailyLog};
        const reservations=currentDailyRecoveryReservations(localStorage,date);
        const otherTasks=live.daily.filter(t=>t.id!==task.id);
        const input={state,task,day:date,reservations,otherTasks};
        const direct=prepare(input),alternate=select(input);
        return {task,otherTasks:otherTasks.map(t=>({id:t.id,topic:t.assignedTopic,languageSplit:t.languageSplit&&Object.values(t.languageSplit).map(p=>p.topicId)})),reservations:{ready:reservations.ready,ids:reservations.ids?.size,concepts:reservations.concepts?.size},direct:direct.reason||'eligible',alternate:alternate.reason||'eligible',alternateTopic:alternate.task?.assignedTopic};
       },date);
       console.log('ORDINARY_PRACTICE_HOME_DIAGNOSTIC '+JSON.stringify({engine:engine.name(),date,...diagnostic}));
      }
      if(t.approvedSlotVersion!==1)continue;
      const saved=result.dated.find(x=>x.id===id);
      assert.equal(t.progress,0);assert.equal(t.approvedSlots.length,t.target);
      assert.deepEqual(saved.approvedSlots,t.approvedSlots);assert.equal(saved.href,t.href);
      if(observed.has(id))continue;
      await page.goto(origin+t.href,{waitUntil:'networkidle'});
      const first=page.locator('.lux-practice-view [data-slot-id]').first();
      await first.waitFor({state:'visible',timeout:30000});
      assert.equal(await first.getAttribute('data-slot-id'),t.approvedSlots[0].slotId);
      observed.add(id);
      console.log('ORDINARY_PRACTICE_HOME_PASS '+JSON.stringify({engine:engine.name(),date,id,topic:t.assignedTopic,target:t.target,generatedByHome:true}));
     }
    }finally{await context.close()}
   }
   console.log('ORDINARY_PRACTICE_HOME_MATRIX '+JSON.stringify({engine:engine.name(),samples,observed:[...observed]}));
   assert.equal(observed.size,2,'both candidate task types must be generated by actual Home; do not infer activation from a seeded card');
  }finally{await browser.close()}
 }
}finally{await new Promise(r=>server.close(r))}
