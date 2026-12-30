import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {chromium,webkit} from 'playwright';
const root=process.cwd(),origin='https://glojournal-cmyk.github.io';
async function verifyFrenchLegacyEntry(browser,engineName){
 const context=await browser.newContext({timezoneId:'Europe/London',hasTouch:true,viewport:{width:1194,height:834},serviceWorkers:'allow'});
 const date='2026-12-09';
 try{
  // Only the isolated fixture seed page is supplied locally; all app code,
  // banks and navigation requests use the actual public production origin.
  await context.route(origin+'/__ordinary_fixture_seed__',route=>route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Isolated synthetic test fixture</title>'}));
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
  const raw=JSON.parse(fs.readFileSync(path.join(root,'content/topics/fr-y8-s01-quick-rules.json'),'utf8'));
  for(let count=1;count<=10;count++){
   const item=page.locator('.lux-practice-view [data-slot-id]').first();
   await item.waitFor({timeout:30000});
   const qid=await item.getAttribute('data-question-id');
   const answer=raw.questions.find(q=>q.id===qid)?.answer?.accepted?.[0];
   assert.ok(answer,'Only the approved public bank can provide an answer');
   await item.locator('textarea').fill(answer);
   await item.getByRole('button',{name:'Check answer',exact:true}).tap();
   await page.getByText('Well done!',{exact:true}).waitFor({timeout:30000});
   await page.waitForFunction(({date,count})=>window.__luxStore?.getState().dailyLog?.[date]?.tasks?.find(t=>t.id==='y8-standard-a')?.progress===count,{date,count},{timeout:30000});
   if(count===1||count===5||count===10){
    await page.reload();
    await page.waitForFunction(({date,count})=>window.__luxStore?.getState().dailyLog?.[date]?.tasks?.find(t=>t.id==='y8-standard-a')?.progress===count,{date,count},{timeout:30000});
   }else{
    await page.getByRole('button',{name:'Continue',exact:true}).tap();
   }
  }
  await page.getByText('Daily task completed.',{exact:true}).waitFor({timeout:30000});
  const final=await page.evaluate(date=>{
   const state=window.__luxStore.getState();
   return {task:state.daily.find(t=>t.id==='y8-standard-a'),saved:state.dailyLog[date].tasks.find(t=>t.id==='y8-standard-a'),others:state.daily.filter(t=>t.id!=='y8-standard-a').map(t=>[t.id,t.progress,t.done])};
  },date);
  assert.equal(final.task.progress,10);assert.equal(final.task.done,true);
  assert.equal(final.saved.progress,10);assert.equal(final.saved.done,true);
  assert.deepEqual(final.others,fixture.live.filter(t=>t.id!=='y8-standard-a').map(t=>[t.id,t.progress,t.done]));
  console.log('LIVE_FRENCH_FULL_COMPLETION_PASS '+JSON.stringify({engine:engineName,slots:10,correct:10,reloadedAt:[1,5,10],otherTasksUnchanged:true}));
 }finally{await context.close()}
}

for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{await verifyFrenchLegacyEntry(browser,engine.name())}finally{await browser.close()}
}
