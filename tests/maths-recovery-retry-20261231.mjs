// Isolated London year-end fixture; never point this test at a student origin.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const url='http://127.0.0.1:8765',date='2026-12-31',today='2027-01-01',blockLocal=true;
for(const engine of [chromium,webkit]){
console.log('Recovery first choice:',engine.name());
const browser=await engine.launch({headless:true});
const context=await browser.newContext({timezoneId:'Europe/London'});
const page=await context.newPage()
page.on('pageerror',e=>console.log('ERR',e.message))
try{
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
   await page.evaluate(blockLocal=>{
     const transaction=IDBDatabase.prototype.transaction,NativeWorker=window.Worker;
     const set=Storage.prototype.setItem;
     if(blockLocal)Storage.prototype.setItem=function(k,v){
       if(k==='lux-marked-answer-fallback-v1'||k.startsWith('lux-first-answer-v2:'))throw new DOMException('Injected quota refusal','QuotaExceededError');
       return set.call(this,k,v);
     };
     window.__testRestoreJournal=()=>{Storage.prototype.setItem=set;IDBDatabase.prototype.transaction=transaction;window.Worker=NativeWorker};
     IDBDatabase.prototype.transaction=function(names,mode,...opts){
       if(this.name==='lux-scholar-answer-evidence-v1'&&mode==='readwrite')throw Error('Injected journal write failure');
       return transaction.call(this,names,mode,...opts);
     };
     window.Worker=class {constructor(){throw Error('Injected worker unavailable')}};
   },blockLocal);
   const [id,key]=keys[0],wrong=key==='A'?'B':'A';
   await card.locator('[data-choice="'+wrong+'"]').click();
await page.getByText(/Could not confirm Recovery answer/).waitFor()
const retry=page.getByRole('button',{name:'Retry saving the same answer'})
await retry.waitFor()
assert.equal(await card.locator('[data-choice]:enabled').count(),0)
assert.equal(await card.locator('.solution').isVisible(),false)
await page.reload()
await retry.waitFor()
assert.equal(await card.locator('[data-choice]:enabled').count(),0)
await retry.click()
await card.locator('.solution').waitFor()
assert.match(await card.locator('.result').innerText(),new RegExp('first choice was '+wrong))
await page.reload()
await page.getByText('1/10 original answered · 0 correct',{exact:true}).waitFor()
console.log('Original wrong choice retained across retry and reload')
for (const [qid,k] of keys.slice(1)){
 await page.locator('article:visible[data-question="'+qid+'"]').waitFor()
 await card.locator('[data-choice="'+k+'"]').click()
 await card.locator('.solution').waitFor()
 await page.locator('#next').click()
}
for(let i=0;i<2;i++){
 await page.getByText('Recovery completed · credited to '+date,{exact:true}).waitFor()
 if(!i)await page.reload()
}
const result=await page.evaluate(async date=>{
 const j=await import('/assets/durable-study-evidence-20261018.js?runtime='+window.__luxPrimaryProgressCodec.release)
 const rows=(await j.readMathsMarkedAnswers(date,{recovery:true})).filter(x=>x.recoveryFor===date)
 return [rows.length,new Set(rows.map(x=>x.attemptId)).size,rows.filter(x=>x.correct).length,Object.keys(localStorage).filter(k=>k.startsWith('lux-maths-recovery-pending-v1:')).length]
},date)
assert.deepEqual(result,[10,10,9,0])
console.log('PASS',date,today,result)
}finally{await browser.close()}
}
