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
 return {row:s.dailyLog?.[date]||null,today:s.today,daily:s.daily.map(t=>[t.id,t.target,t.progress,!!t.done,t.assignedTopic,t.href]),xp:s.xp,mp:s.mp,attempts:(s.formalAttemptLog||[]).length};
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
  }catch(error){
   console.error('UNOPENED_V3_UI_FAIL '+JSON.stringify({engine:engine.name(),url:page.url(),body:(await page.locator('body').innerText().catch(()=> '')).slice(0,7000),errors,snapshot:await snapshot(page).catch(()=>null)}));
   throw error;
  }finally{await context.close();await browser.close()}
 }
}finally{await new Promise(resolve=>server.close(resolve))}
