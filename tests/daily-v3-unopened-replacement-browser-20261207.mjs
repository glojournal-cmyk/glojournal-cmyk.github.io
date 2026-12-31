import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
const root=process.cwd();
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
const server=createServer((req,res)=>{
 try{
  let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(name.endsWith('/'))name+='index.html';
  const file=path.resolve(root,'.'+name);
  if(!file.startsWith(root+path.sep))throw Error('outside root');
  const served=fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;
  res.writeHead(200,{'content-type':mime[path.extname(served)]||'application/octet-stream','cache-control':'no-store'});
  res.end(fs.readFileSync(served));
 }catch{res.writeHead(404);res.end('Not Found')}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const date='2026-12-07',today='2026-12-08';
const snapshot=page=>page.evaluate(date=>{
 const s=window.__luxStore.getState();
 return {row:s.dailyLog?.[date]||null,today:s.today,daily:s.daily.map(t=>[t.id,t.target,t.progress,!!t.done,t.assignedTopic,t.href]),xp:s.xp,mp:JSON.parse(localStorage.getItem("lux-pet-companion-v1")||"{}").masteryPoints??0,attempts:(s.formalAttemptLog||[]).length};
},date);
async function ready(page){
 await page.waitForFunction(today=>{
  const s=window.__luxStore?.getState();
  return window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false&&s.today===today&&s.daily?.length===11&&s.daily.every(t=>t.planDate===today);
 },today,{timeout:60000});
}
async function openRecovery(page){
 await page.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).click();
 await page.locator('#lux-recovery-date').waitFor({state:'visible',timeout:15000});
 await page.locator('#lux-recovery-date').selectOption(date);
}
try{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  let page=await context.newPage(),errors=[];
  const setup=async p=>{p.on('pageerror',e=>errors.push(e.message));await p.clock.setFixedTime(new Date(today+'T12:00:00Z'));};
  try{
   await setup(page);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const baseline=await snapshot(page);assert.equal(baseline.row,null,'fresh context must not have missed-date record');
   await openRecovery(page);
   const button=page.getByRole('button',{name:'Prepare V3 replacement Recovery',exact:true});
   await button.waitFor({state:'visible',timeout:15000});
   await button.tap();
   await page.waitForFunction(date=>window.__luxStore.getState().dailyLog?.[date]?.replacementCreatedAt,date,{timeout:45000});
   const after=await snapshot(page),row=after.row;
   assert.equal(row.recoveryFallback,true);assert.equal(row.replacementCreatedOn,today);
   assert.equal(row.tasks.length,11);assert.equal(row.tasks.reduce((n,t)=>n+t.target,0),175);
   assert.ok(row.tasks.every(t=>t.planDate===date&&t.progress===0&&t.done===false));
   assert.equal(row.done,0);assert.equal(row.complete,false);
   assert.deepEqual({...after,row:null},baseline,'replacement creation must not alter today or rewards');
   await page.getByText(/V3 replacement plan · prepared on/).waitFor({state:'visible'});
   assert.equal(await button.count(),0,'creation button disappears once dated row exists');
   assert.equal(await page.locator('#lux-recovery-quests .lux-recovery-item').count(),11);
   // Read actual vault row, and verify duplicate insert cannot overwrite it.
   const vault=await page.evaluate(async row=>{
    const {insertUnopenedV3Replacement}=await import('/assets/daily-ledger-vault-20261023.js?v=20261025-scorefix1');
    const duplicate=await insertUnopenedV3Replacement({...row,replacementCreatedAt:'2026-12-08T13:00:00Z'});
    const saved=await new Promise((resolve,reject)=>{
     const req=indexedDB.open('lux-daily-record-vault-v1',1);
     req.onerror=()=>reject(req.error);req.onsuccess=()=>{
      const db=req.result,tx=db.transaction('dated-rows','readonly'),get=tx.objectStore('dated-rows').get(row.date);
      get.onsuccess=()=>resolve(get.result);get.onerror=()=>reject(get.error);tx.oncomplete=()=>db.close();
     };
    });
    return {duplicate,saved};
   },row);
   assert.equal(vault.duplicate,false);assert.deepEqual(vault.saved,row);
   await page.close();page=await context.newPage();await setup(page);
   await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   await page.waitForFunction(date=>window.__luxStore.getState().dailyLog?.[date]?.replacementCreatedAt,date);
   await openRecovery(page);
   await page.getByText(/V3 replacement plan · prepared on/).waitFor({state:'visible'});
   assert.deepEqual(await snapshot(page),after,'saved dated plan and current day survive reopen');
   assert.equal(await page.getByRole('button',{name:'Prepare V3 replacement Recovery',exact:true}).count(),0);
   assert.deepEqual(errors,[]);
   console.log('UNOPENED_V3_UI_PASS '+JSON.stringify({engine:engine.name(),tasks:11,target:175,eligible:row.tasks.filter(t=>!t.supplyBlocked).length,reopened:true,duplicateDenied:true,unchangedToday:true}));
   // A displayed card is not proof of playable supply. Prepare every
   // task from the real replacement row, then open its actual quiz.
   // Keep all allocations in one context to expose reservation collisions.
   const outcomes=[];
   for(const task of row.tasks){
    try{
     await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);await openRecovery(page);
     const item=page.locator('#lux-recovery-quests .lux-recovery-item').nth(row.tasks.findIndex(t=>t.id===task.id));
     await item.locator('strong').waitFor({state:'visible',timeout:15000});
     assert.equal(await item.locator('strong').innerText(),task.title||task.id);
     const start=item.getByRole('button',{name:/^Prepare (fixed Recovery|or continue .+ Recovery)$/});
     if(!await start.count())throw Error('No preparation action: '+await item.innerText());
     const vocab=task.id.endsWith('-vocab'),maths=task.id==='maths-daily';
     let sections=0,allocated=0;
     await start.tap();
     if(vocab||maths){
      await page.waitForURL(url=>url.searchParams.get('v3recovery')==='1',{timeout:30000});
      const first=maths?page.locator('#questions article:visible'):page.locator('.pinned-recovery-readable [data-question-id]');
      await first.first().waitFor({state:'visible',timeout:30000});
      const plan=await page.evaluate(({date,id,maths})=>{
       const key=maths?'lux-v3-maths-recovery-plans-v1':'lux-v3-vocab-recovery-plans-v1';
       return JSON.parse(localStorage.getItem(key)||'{}')[maths?date:date+'|'+id.slice(0,-6)];
      },{date,id:task.id,maths});
      assert.ok(plan,'saved allocation required');
      if(maths){assert.equal(plan.extra.length,0);allocated=task.target+plan.extra.length;assert.equal(await first.locator('[data-choice]').count(),6)}
      else{assert.equal(plan.items.filter(q=>q.purpose==='missing-credit').length,30);assert.equal(plan.items.filter(q=>q.purpose==='extra-practice').length,0);allocated=plan.items.length;}
      sections=1;
     }else{
      const links=item.getByRole('link',{name:/^Continue .+ Recovery/});
      await links.first().waitFor({state:'visible',timeout:30000});
      const hrefs=await links.evaluateAll(els=>els.map(e=>e.getAttribute('href')));
      const plan=await page.evaluate(({date,id})=>{
       for(const key of ['lux-v3-pinned-recovery-plans-v1','lux-v3-practice-recovery-plans-v1']){
        const r=JSON.parse(localStorage.getItem(key)||'{}')[date+'|'+id];if(r)return r;
       }
       return null;
      },{date,id:task.id});
      assert.ok(plan?.allocation?.items,'saved allocation required');
      const items=plan.allocation.items;
      assert.equal(items.filter(q=>q.purpose==='missing-credit').length,task.target);
      assert.equal(items.filter(q=>q.purpose==='extra-practice').length,0);
      allocated=items.length;
      assert.equal(hrefs.length,task.id==='languages-standard'?2:1);
      for(const href of hrefs){
       const url=new URL(href,origin);assert.equal(url.searchParams.get('recover'),date);
       await page.goto(url.href,{waitUntil:'networkidle'});
       await page.locator('.pinned-recovery-readable [data-question-id]').first().waitFor({state:'visible',timeout:30000});
       sections++;
      }
     }
     assert.equal(allocated,task.target);
     outcomes.push({id:task.id,topic:task.assignedTopic,allocated,sections,passed:true});
    }catch(error){
     outcomes.push({id:task.id,topic:task.assignedTopic,passed:false,error:String(error.message).slice(0,1200),body:(await page.locator('body').innerText().catch(()=> '')).slice(-4500)});
    }
   }
   await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const end=await snapshot(page);
   assert.deepEqual(end,after,'preparing or opening questions cannot award credit or change today');
   console.log('UNOPENED_V3_TASK_OPEN_MATRIX '+JSON.stringify({engine:engine.name(),outcomes}));
   // Complete the actual prepared plans through the real question UI.
   // Use only the released bank's accepted answer (no direct store marks).
   assert.equal(outcomes.filter(t=>t.passed).length,11);
   const completed=[];
   for(const task of row.tasks){
    const vocab=task.id.endsWith('-vocab'),maths=task.id==='maths-daily';
    await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);await openRecovery(page);
    const item=page.locator('#lux-recovery-quests .lux-recovery-item').nth(row.tasks.findIndex(t=>t.id===task.id));
    let routes;
    if(vocab||maths){
     await item.getByRole('button',{name:/^Prepare or continue .+ Recovery$/}).tap();
     await page.waitForURL(u=>u.searchParams.get('v3recovery')==='1',{waitUntil:'load',timeout:30000});
     routes=[page.url()];
    }else{
     routes=(await item.getByRole('link',{name:/^Continue .+ Recovery/}).evaluateAll(els=>els.map(e=>e.getAttribute('href')))).map(h=>new URL(h,origin).href);
     assert.equal(routes.length,task.id==='languages-standard'?2:1);
    }
    let submitted=0;
    for(const route of routes){
     // Vocab/Maths preparation already navigated to this exact route.
     // Do not interrupt that live navigation with a second goto (WebKit).
     if(!(vocab||maths))await page.goto(route,{waitUntil:'networkidle'});
     const subject=new URL(route).pathname.split('/')[2];
     const card=()=>maths?page.locator('#questions article:visible'):page.locator('.pinned-recovery-readable [data-question-id]');
     await card().first().waitFor({state:'visible',timeout:45000});
     const fixture=await page.evaluate(async({date,task,subject,vocab,maths})=>{
      if(maths){
       const p=JSON.parse(localStorage.getItem('lux-v3-maths-recovery-plans-v1'))[date];
       return [...p.assignment.map(([questionId,key])=>({questionId,answer:key})),...p.extra.map(q=>({questionId:q.questionId,answer:q.key}))];
      }
      if(vocab){
       const p=JSON.parse(localStorage.getItem('lux-v3-vocab-recovery-plans-v1'))[date+'|'+subject];
       const {loadV3VocabRecoveryPool}=await import('/assets/daily-v3-vocab-recovery-pool-20261206.js');
       const bank=await loadV3VocabRecoveryPool(subject,date);
       const map=new Map(bank.map(x=>[x.questionId,x.question]));
       return p.items.map(q=>({questionId:q.questionId,slotId:q.slotId||q.questionId,answer:map.get(q.questionId)?.answer?.accepted?.[0],format:map.get(q.questionId)?.format}));
      }
      const keys=['lux-v3-pinned-recovery-plans-v1','lux-v3-practice-recovery-plans-v1'];
      const plan=keys.map(k=>JSON.parse(localStorage.getItem(k)||'{}')[date+'|'+task.id]).find(Boolean);
      const items=plan.allocation.items.filter(q=>q.subject===subject);
      let bank;
      if(task.scienceStandardB){
       const {SCIENCE_STANDARD_B_PAYLOADS}=await import('/assets/science-standard-b-candidate-payloads-20261206.js');
       bank=new Map(items.map(q=>[q.questionId,SCIENCE_STANDARD_B_PAYLOADS[q.questionId]]));
      }else{
       const {at:readTopic,lt:questionsForTopic}=await import('/assets/index-BLVOhKhN.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&mpverify=20261030-save-retry3-modeguard2&scienceRecover=20261110a&frenchShopping=20261110a&nov10Fix=20261110c&frenchDaily=20261114b&assignfreeze=20261206b');
       bank=new Map(questionsForTopic(await readTopic(items[0].topicId),{includePreview:false}).map(q=>[q.id,q]));
      }
      return items.map(q=>{
       const item=bank.get(q.questionId),a=item?.answer;
       return {questionId:q.questionId,slotId:q.slotId||q.questionId,format:item?.format,answer:a?.accepted?.[0]??(a?.mode==='numeric'?(a.modelAnswer||String(a.value)):undefined)};
      });
     },{date,task,subject,vocab,maths});
     for(let i=0;i<fixture.length;i++){
      const q=fixture[i];await card().first().waitFor({state:'visible',timeout:30000});
      assert.equal(await card().getAttribute(maths?'data-question':'data-question-id'),q.questionId,task.id+' question '+i);
      assert.ok(typeof q.answer==='string'&&q.answer.trim(),task.id+' approved answer '+q.questionId);
      if(maths){
       await card().locator('[data-choice="'+q.answer+'"]').tap();
       await card().getByText('Correct. First answer saved.',{exact:true}).waitFor({state:'visible',timeout:30000});
      }else{
       if(q.format==='mc_single')await card().getByRole('button',{name:q.answer,exact:true}).tap();
       else{await page.getByLabel('Your answer',{exact:true}).fill(q.answer);await page.getByRole('button',{name:'Check answer',exact:true}).tap();}
       await page.getByText('Well done!',{exact:true}).waitFor({state:'visible',timeout:30000});
      }
      submitted++;
      if(submitted===3){
       await page.close();page=await context.newPage();await setup(page);await page.goto(route,{waitUntil:'networkidle'});
      }else{
       await page.getByRole('button',{name:maths?'Continue':submitted===task.target?'View result':'Continue',exact:true}).tap();
      }
     }
    }
    assert.equal(submitted,task.target);
    await page.getByText('Recovery completed · credited to '+date,{exact:true}).waitFor({state:'visible',timeout:30000});
    await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
    await page.waitForFunction(({date,id})=>window.__luxStore.getState().dailyLog?.[date]?.tasks?.find(t=>t.id===id)?.v3RecoveryCompleted===true,{date,id:task.id},{timeout:30000});
    const current=await snapshot(page),finished=current.row.tasks.find(t=>t.id===task.id);
    assert.equal(finished.progress,task.target);assert.equal(finished.done,true);assert.equal(finished.v3RecoveryExtraSubmitted,0);
    assert.deepEqual(current.daily,baseline.daily);assert.equal(current.xp,baseline.xp);assert.equal(current.mp,baseline.mp);
    completed.push({id:task.id,submitted,credited:finished.progress});
    console.log('UNOPENED_V3_TASK_COMPLETED '+JSON.stringify({engine:engine.name(),id:task.id,submitted,credited:finished.progress}));
   }
   await page.close();page=await context.newPage();await setup(page);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   await page.waitForFunction(date=>window.__luxStore.getState().dailyLog?.[date]?.complete===true,date,{timeout:30000});
   const final=await snapshot(page);
   assert.equal(final.row.done,11);assert.equal(final.row.total,11);assert.equal(final.row.recoveryFallback,true);
   assert.equal(final.row.tasks.reduce((n,t)=>n+t.progress,0),175);
   assert.equal(completed.reduce((n,t)=>n+t.submitted,0),175);
   assert.deepEqual(final.daily,baseline.daily);assert.equal(final.xp,baseline.xp);assert.equal(final.mp,baseline.mp);
   console.log('UNOPENED_V3_FULL_COMPLETION_PASS '+JSON.stringify({engine:engine.name(),completed,submitted:175,credited:175,reopened:true}));
   // Separate historical date, isolated browser only: simulate two stale
   // callers merging conflicting snapshots into the same IDB row.
   const race=await page.evaluate(async row=>{
    const {mergeDatedVaultRow,insertUnopenedV3Replacement}=await import('/assets/daily-ledger-vault-20261023.js?v=20261025-scorefix1');
    const d='2026-12-06';
    const replacement={...row,date:d,tasks:row.tasks.map(t=>({...t,planDate:d}))};
    const original={date:d,tasks:[{id:'y8-standard-b',target:10,progress:4,done:false,assignedTopic:'original-test-topic'}],done:0,total:1,complete:false};
    await insertUnopenedV3Replacement(replacement);
    await Promise.all([mergeDatedVaultRow(original),mergeDatedVaultRow(replacement)]);
    const final=await mergeDatedVaultRow(replacement);
    return {original,final};
   },row);
   assert.deepEqual(race.final,race.original,'a stale replacement cannot overwrite an original restored by another writer');
   console.log('UNOPENED_V3_VAULT_RACE_PASS '+engine.name());
   assert.equal(outcomes.filter(t=>t.passed).length,11,'all eleven replacement tasks must have playable approved allocation without extra practice');

  }catch(error){
   console.error('UNOPENED_V3_UI_FAIL '+JSON.stringify({engine:engine.name(),url:page.url(),body:(await page.locator('body').innerText().catch(()=> '')).slice(0,7000),errors,snapshot:await snapshot(page).catch(()=>null)}));
   throw error;
  }finally{await context.close();await browser.close()}
 }
}finally{await new Promise(resolve=>server.close(resolve))}
