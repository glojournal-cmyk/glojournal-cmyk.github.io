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
const origin=process.env.QA_BASE_URL||'http://127.0.0.1:'+server.address().port;
const date='2026-12-11',today='2026-12-13';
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
 for(const engine of [webkit]){
  const browser=await engine.launch({headless:true});
  const context=await browser.newContext({viewport:process.env.ORIENTATION==='portrait'?{width:834,height:1194}:{width:1194,height:834},hasTouch:true,isMobile:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  await context.route('**/*',r=>['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
  let page;const errors=[];
  async function reopen(route='/'){if(page)await page.close();page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date(today+'T12:00:00Z'));await page.goto(origin+route,{waitUntil:'domcontentloaded'});await ready(page);}
  try{
   await reopen();
   const baseline=await snapshot(page);
   const backup=await page.evaluate(async({date,today})=>{
    const {assignment}=await import('/assets/math-study/higher-daily-20261125.js?v=word-papers-20261206');
    const pins=assignment(date),store=window.__luxStore,state=store.getState();
    const task={id:'maths-daily',title:'Year 9 Higher Maths MCQ',dailyV3:true,planDate:date,planVersion:3,assignedSubject:'maths',assignedYear:9,target:10,progress:0,done:false,href:'/study/maths/higher-practice/?daily=1',approvedQuestionIds:pins.map(q=>q[0]),approvedCorrectOptionByQuestion:Object.fromEntries(pins)};
    store.setState({dailyLog:{...state.dailyLog,[date]:{date,tasks:[task],total:1,done:0,complete:false}}});
    // Synthetic duplicate in both backing stores, plus a distinct unique local backup.
    const snapshot={data:JSON.stringify({app:'lux-scholar-garden',state:{xp:0,daily:[],syntheticQA:true}}),at:today+'T10:00:00Z'};
    const unique={data:JSON.stringify({app:'lux-scholar-garden',state:{xp:1,daily:[],syntheticQA:true}}),at:today+'T10:00:00Z'};
    return {snapshot,unique};
   },{date,today});
   await reopen();await openRecovery(page);
   await page.evaluate(async({snapshot,unique})=>{
    const duplicateKey='lux-progress-before-restore-v1',uniqueKey='lux-daily-manual-backup-v1';
    const db=await new Promise((resolve,reject)=>{const req=indexedDB.open('lux-scholar-recovery-v1',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('snapshots'))req.result.createObjectStore('snapshots')};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
    await new Promise((resolve,reject)=>{const tx=db.transaction('snapshots','readwrite');tx.objectStore('snapshots').put(snapshot,duplicateKey);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close();
    localStorage.setItem(duplicateKey,JSON.stringify(snapshot));localStorage.setItem(uniqueKey,JSON.stringify(unique));
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
     if(k==='lux-v3-maths-recovery-plans-v1'&&this.getItem(duplicateKey)!==null)throw new DOMException('Synthetic quota pressure','QuotaExceededError');
     return original.call(this,k,v);
    };
   },backup);
   const item=page.locator('#lux-recovery-quests .lux-recovery-item').filter({hasText:'Year 9 Higher Maths MCQ'});
   await item.getByRole('button',{name:'Prepare or continue Maths Recovery',exact:true}).tap();
   await page.waitForURL(u=>u.searchParams.get('v3recovery')==='1',{timeout:45000});
   const evidence=await page.evaluate(async()=>{
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('lux-scholar-recovery-v1',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
    const archived=await new Promise((resolve,reject)=>{const r=db.transaction('snapshots').objectStore('snapshots').get('lux-progress-before-restore-v1');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});db.close();
    return {duplicate:localStorage.getItem('lux-progress-before-restore-v1'),unique:JSON.parse(localStorage.getItem('lux-daily-manual-backup-v1')),archived,plan:JSON.parse(localStorage.getItem('lux-v3-maths-recovery-plans-v1'))};
   });
   assert.equal(evidence.duplicate,null);assert.deepEqual(evidence.unique,backup.unique);assert.deepEqual(evidence.archived,backup.snapshot);
   const plan=evidence.plan[date],items=[...plan.assignment.map(([questionId,key])=>({questionId,key})),...plan.extra];
   assert.equal(items.length,15);
   const route=new URL(page.url()).pathname+new URL(page.url()).search;
   for(let i=0;i<items.length;i++){
    const q=items[i],card=page.locator('#questions article:visible');
    await card.waitFor({state:'visible',timeout:45000});assert.equal(await card.getAttribute('data-question'),q.questionId);
    await card.locator('[data-choice="'+q.key+'"]').tap();
    await card.getByText('Correct. First answer saved.',{exact:true}).waitFor({timeout:45000});
    if(i===2)await reopen(route);
    else await page.getByRole('button',{name:'Continue',exact:true}).tap();
   }
   await page.getByText('Recovery completed · credited to '+date,{exact:true}).waitFor({timeout:45000});
   await reopen();
   await page.waitForFunction(date=>window.__luxStore.getState().dailyLog?.[date]?.tasks?.find(t=>t.id==='maths-daily')?.v3RecoveryCompleted===true,date,{timeout:45000});
   const after=await snapshot(page);assert.equal(after.row.tasks[0].progress,10);assert.equal(after.row.tasks[0].v3RecoveryExtraSubmitted,5);assert.deepEqual(after.daily,baseline.daily);assert.equal(after.xp,baseline.xp);assert.equal(after.mp,baseline.mp);
   console.log('HISTORICAL_MATHS_QUOTA_RECOVERY_PASS',JSON.stringify({submitted:15,credited:10,reopened:true,duplicateArchived:true,uniqueBackupRetained:true}));
   assert.deepEqual(errors,[]);
  }catch(e){console.error('HISTORICAL_SCREENSHOT_FAIL',page?.url(),(await page?.locator('body').innerText().catch(()=>''))?.slice(0,7000),errors);throw e}
  finally{await context.close();await browser.close()}
 }
}finally{await new Promise(resolve=>server.close(resolve))}
