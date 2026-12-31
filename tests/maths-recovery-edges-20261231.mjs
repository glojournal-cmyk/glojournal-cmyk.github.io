// Isolated London year-end fixture; never point this test at a student origin.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const url='http://127.0.0.1:8765',date='2026-12-31',today='2027-01-01',blockLocal=true;
for(const engine of [chromium,webkit]){
console.log('Recovery first choice:',engine.name());
const browser=await engine.launch({headless:true});
for(const mode of ['memory','reload','tabs','noLocks','contention','pendingBackup','midnight','expiry']){
 console.log(engine.name(),mode)

const context=await browser.newContext({timezoneId:'Europe/London'});
const page=await context.newPage()
page.on('pageerror',e=>console.log('ERR',e.message))
try{
if(mode==='noLocks')await context.addInitScript(()=>Object.defineProperty(navigator,'locks',{value:undefined}));
await page.clock.setFixedTime(new Date(today+'T16:00Z'))
await page.goto(url+'/study/maths/higher-practice/?daily=1',{waitUntil:'domcontentloaded'})
await page.waitForFunction(()=>!!window.__luxPrimaryProgressCodec?.ready)
const keys=await page.evaluate(async({date,today})=>{
 await window.__luxPrimaryProgressCodec.ready
 const m=await import('/assets/math-study/higher-daily-20261125.js?runtime='+window.__luxPrimaryProgressCodec.release)
 const r=await import('/assets/math-study/higher-recovery-20261206.js?runtime='+window.__luxPrimaryProgressCodec.release)
 const state={dailyLog:{[date]:{date,tasks:[m.releasedMathsTask(date,[])]}},formalAttemptLog:[]}
 localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({state,version:0}))
 const result=r.prepareMathsRecovery({date,today,now:today+'T15:00:00.000Z',state,storage:localStorage})
 if(!result.eligible)throw Error(result.reason)
 return m.assignment(date)
},{date,today})
await page.goto(url+'/study/maths/higher-practice/?daily=1&recover='+date+'&v3recovery=1',{waitUntil:'domcontentloaded'})
const card=page.locator('article:visible')
await card.waitFor()
assert.equal(await card.getAttribute('data-question'),keys[0][0])
const target=page.url();
const rows=async p=>p.evaluate(async date=>{
 const j=await import('/assets/durable-study-evidence-20261018.js?runtime='+window.__luxPrimaryProgressCodec.release)
 return (await j.readMathsMarkedAnswers(date,{recovery:true})).filter(x=>x.recoveryFor===date)
},date)
const [id,key]=keys[0],wrong=key==='A'?'B':'A'
const click=(p,k)=>p.locator('article:visible [data-choice="'+k+'"]').click()
const retry=p=>p.getByRole('button',{name:'Retry saving the same answer'})
const checked=p=>p.locator('article:visible .solution').waitFor()
const reopen=async(p,d=today,h='16:00Z')=>{
 await p.clock.setFixedTime(new Date(d+'T'+h))
 await p.goto(target)
}
if(mode==='tabs'||mode==='noLocks'){
 const b=await context.newPage()
 await reopen(b)
 await b.locator('article:visible').waitFor()
 await click(page,wrong)
 await checked(page)
 await click(b,key)
 await checked(b)
 assert.match(await b.locator('article:visible .result').innerText(),/first choice was/)
 await b.reload()
 await b.getByText('1/10 original answered · 0 correct',{exact:true}).waitFor()
 assert.deepEqual((await rows(b)).map(x=>x.selectedOptionId),[wrong])
 continue
}
if(mode==='contention'){
 await page.evaluate(async date=>{
  const p=JSON.parse(localStorage.getItem('lux-v3-maths-recovery-plans-v1'))[date],id=p.assignment[0][0]
  const k='lux-maths-recovery-pending-v1:'+JSON.stringify([date,p.createdAt,p.releaseId,'original',id,id])
  await new Promise(ok=>{window.lockTest=navigator.locks.request(k,()=>new Promise(r=>{window.release=r;ok()}))})
 },date)
 await click(page,wrong);await retry(page).waitFor()
 assert.equal((await rows(page)).length,0)
 await page.evaluate(()=>{window.release();return window.lockTest})
 await retry(page).click();await checked(page)
 assert.deepEqual((await rows(page)).map(x=>x.selectedOptionId),[wrong])
 continue
}
if(mode==='expiry'){
 await reopen(page,'2027-01-03','23:59:59Z')
 await click(page,wrong);await checked(page)
 await page.locator('#next').click()
 await page.locator('article[data-question="'+keys[1][0]+'"]:visible').waitFor()
 await page.clock.setFixedTime(new Date('2027-01-04T00:00Z'))
 await click(page,keys[1][1])
 await page.getByText(/Could not confirm Recovery answer/).waitFor()
 assert.equal((await rows(page)).length,1)
 continue
}

   await page.evaluate(mode=>{
     const transaction=IDBDatabase.prototype.transaction,NativeWorker=window.Worker;
     const set=Storage.prototype.setItem;
     Storage.prototype.setItem=function(k,v){
       if(k==='lux-marked-answer-fallback-v1'||k.startsWith('lux-first-answer-v2:')||(['memory','reload'].includes(mode)&&k.startsWith('lux-maths-recovery-pending-v1:')))throw new DOMException('Injected quota refusal','QuotaExceededError');
       return set.call(this,k,v);
     };
     window.__testRestoreJournal=()=>{Storage.prototype.setItem=set;IDBDatabase.prototype.transaction=transaction;window.Worker=NativeWorker};
     IDBDatabase.prototype.transaction=function(names,mode,...opts){
       if(this.name==='lux-scholar-answer-evidence-v1'&&mode==='readwrite')throw Error('Injected journal write failure');
       return transaction.call(this,names,mode,...opts);
     };
     window.Worker=class {constructor(){throw Error('Injected worker unavailable')}};
   },mode);
await click(page,wrong)
await retry(page).waitFor()
assert.equal(await card.locator('[data-choice]:enabled').count(),0)
assert.equal(await card.locator('.solution').isVisible(),false)
assert.equal((await rows(page)).length,0)
if(['memory','reload'].includes(mode))assert.match(await page.locator('#progress').innerText(),/Do not close or reload/)
if(mode==='reload'){
 await page.reload()
 await page.getByText(/No verified original answer/).waitFor()
 assert.equal(await card.locator('[data-choice]:enabled').count(),0)
 assert.equal((await rows(page)).length,0)
 continue
}
if(mode==='pendingBackup'){
 const copy=await page.evaluate(async()=>{
  const b=await import('/assets/daily-v3-recovery-backup-20261206.js')
  return [localStorage.getItem('lux-scholar-garden-v1'),b.exportV3RecoveryPlans(localStorage)]
 })
 assert.equal(copy[1].pendingChoices.length,1)
 const other=await browser.newContext({timezoneId:'Europe/London'})
 try{
 const dest=await other.newPage()
 await dest.clock.setFixedTime(new Date(today+'T16:00Z'))
 await dest.goto(url+'/study/maths/higher-practice/?daily=1')
 await dest.evaluate(async([state,plans])=>{
  await window.__luxPrimaryProgressCodec.ready
  const b=await import('/assets/daily-v3-recovery-backup-20261206.js')
  for(const [k,v] of b.stageV3RecoveryPlanRestore(localStorage,plans))localStorage.setItem(k,JSON.stringify(v))
  localStorage.setItem('lux-scholar-garden-v1',state)
 },copy)
 await dest.goto(target)
 await retry(dest).click();await checked(dest)
 assert.deepEqual((await rows(dest)).map(x=>x.selectedOptionId),[wrong])
 }finally{await other.close()}
 continue
}
if(mode==='midnight')await reopen(page,'2027-01-02','00:01Z')
else await page.evaluate(()=>window.__testRestoreJournal())
await retry(page).click();await checked(page)
assert.deepEqual((await rows(page)).map(x=>[x.selectedOptionId,x.day]),[[wrong,mode==='midnight'?'2027-01-02':today]])
}finally{await context.close()}
}
await browser.close()
console.log(engine.name(),'all edge checks passed')
}
