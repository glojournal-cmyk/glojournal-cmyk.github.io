// Isolated London year-end fixture; never point this test at a student origin.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const url='http://127.0.0.1:8765',date='2026-12-31',today='2027-01-01',blockLocal=true;
for(const engine of [chromium,webkit]){
console.log('Recovery first choice:',engine.name());
const browser=await engine.launch({headless:true});
for(const mode of ['advance']){
 console.log(engine.name(),mode)

const context=await browser.newContext({timezoneId:'Europe/London'});
await context.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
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

await card.locator('[data-choice]').first().click()
await card.locator('.solution').waitFor()
await page.evaluate(()=>{
 const normal=IDBDatabase.prototype.transaction,W=window.Worker
 IDBDatabase.prototype.transaction=function(...args){
  if(this.name==='lux-scholar-answer-evidence-v1'&&args[1]==='readonly')throw Error('lost cursor read')
  return normal.apply(this,args)
 }
 window.Worker=class{constructor(){throw Error('offline')}}
 window.endFault=()=>{IDBDatabase.prototype.transaction=normal;window.Worker=W}
})
await page.locator('#next').click()
await page.waitForTimeout(650)
console.log(engine.name(),await card.getAttribute('data-question'),await page.locator('#progress').innerText(),await card.locator('.solution').isVisible())
assert.equal(await card.locator('.solution').isVisible(),true)
assert.equal(await card.locator('[data-choice]:enabled').count(),0)
assert.match(await page.locator('#progress').innerText(),/retry Continue/i)
await page.evaluate(()=>endFault())
await page.locator('#next').click()
await page.waitForFunction(id=>document.querySelector('article:not([hidden])')?.dataset.question===id,keys[1][0])
assert.equal(await page.evaluate(async date=>{
 const j=await import('/assets/durable-study-evidence-20261018.js?runtime='+__luxPrimaryProgressCodec.release)
 return (await j.readMathsMarkedAnswers(date,{recovery:true})).length
},date),1)
console.log(engine.name(),'RECOVERY_ADVANCE_PASS')
}finally{await context.close();await browser.close()}
}
}
