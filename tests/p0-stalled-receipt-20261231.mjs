import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const url=process.env.QA_BASE_URL
assert.equal(new URL(url).hostname,'127.0.0.1')
for(const engine of [chromium,webkit]){
 const b=await engine.launch()
 try{
 const p=await b.newPage({serviceWorkers:'block'})
 await p.clock.setFixedTime(new Date('2027-01-01T12:00Z'))
 await p.route('**/*',r=>r.request().url()===url+'/'?r.fulfill({contentType:'text/html',body:'<title>isolated</title>'}):r.request().url().startsWith(url+'/')?r.continue():r.abort())
 await p.goto(url+'/')
 const generic=await p.evaluate(async()=>{
  const app=await import('/assets/durable-study-evidence-20261018.js?runtime=a166202612310001')
  const receiver=await import('/assets/first-answer-store-v2.js')
  await receiver.ensure()
  const orig=IDBDatabase.prototype.transaction,put=Storage.prototype.setItem
  IDBDatabase.prototype.transaction=function(...args){
   if(this.name==='lux-scholar-answer-evidence-v1'&&args[1]==='readwrite')throw Error('blocked')
   return orig.apply(this,args)
  }
  const at=new Date().toISOString(),e={day:at.slice(0,10),at,attemptId:'v31-maths-fault-qa-'+at,questionId:'math-v31-Q1',subject:'maths',year:9,topicId:'math-y9-indices',dailyTaskId:'maths-daily',selectedOptionId:'A',correct:false,formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false}
  const snapshot=()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>!k.startsWith('lux-activity-v2:')).sort())
  const before=snapshot(),success=await app.saveMarkedAnswer(e),retry=await app.saveMarkedAnswer({...e}),conflict=await app.saveMarkedAnswer({...e,correct:true,selectedOptionId:'B'})
  Storage.prototype.setItem=()=>{throw new DOMException('quota','QuotaExceededError')}
  const denied=await app.saveMarkedAnswer({...e,attemptId:e.attemptId+'2'})
  Storage.prototype.setItem=put;IDBDatabase.prototype.transaction=orig
  const rows=await app.readMarkedAnswers()
  return [success,retry,conflict,denied,before===snapshot(),rows.length,Object.entries(e).every(([k,v])=>rows[0][k]===v)]
 })
 assert.deepEqual(generic,[true,true,false,false,true,1,true])
 const result=await p.evaluate(async rt=>{
const j=await import('/assets/durable-study-evidence-20261018.js?runtime='+rt)
await (await import('/assets/first-answer-store-v2.js')).ensure();let workers=0,txs=0,reads=0
window.Worker=class{postMessage(){workers++}terminate(){}}
const orig=IDBDatabase.prototype.transaction
IDBDatabase.prototype.transaction=function(...args){if(this.name==='lux-scholar-answer-evidence-v1'&&args[1]==='readonly'&&args[0].includes('first-answers'))reads++;if(this.name==='lux-scholar-answer-evidence-v1'&&args[1]==='readwrite'){txs++;return {objectStore:()=>({get:()=>({addEventListener(){}})}),abort(){}}}return orig.apply(this,args)}
const a={attemptId:'maths-recovery:2026-12-31:qID',questionId:'qID',day:'2027-01-01',at:'2027-01-01T12:00:00.000Z',bankVersion:'test',recoveryFor:'2026-12-31',dailyTaskId:'maths-daily',year:9,subject:'maths',selectedOptionId:'B',correct:false,repair:false,formal:true,hintUsed:false,assisted:false,scaffolded:false}
const t=performance.now(),s=async()=>j.saveFirstMathsRecoveryAnswer({...a,selectedOptionId:'A',correct:true}).then(x=>x.selectedOptionId,e=>e.message)
const r=j.saveFirstMathsRecoveryAnswer(a);await new Promise(r=>setTimeout(r,300));let during=await s(),first=(await r).selectedOptionId
const retry=await s(),directWrites=txs,directReads=reads
// Verify both protocols. Local-first must not queue writes; explicitly drive
// the IDB-first path through the original three stalled transactions too.
const api=await import('/assets/first-answer-store-v2.js')
const q={...a,id:a.attemptId.replace('qID','held'),questionId:'held',attemptId:a.attemptId.replace('qID','held')}
const held=api.protect(q,false)
await new Promise(r=>setTimeout(r,300))
const again=()=>api.protect({...q,correct:true,selectedOptionId:'A'},false)
const proof=await Promise.all([held,again(),again()])
const firstWrites=txs
// Two other IDs independently exercise the stalled-write fallback.
const extra=await Promise.all(['held2','held3'].map(slot=>api.protect({...q,id:q.id.replace(/held$/,slot),attemptId:q.id.replace(/held$/,slot),questionId:slot},false)))
proof.push(...extra)
return {ms:performance.now()-t,during,first,retry,workers,txs,firstWrites,directReads,directWrites,proof:proof.map(x=>[x.selectedOptionId,x.correct])}
},'a166202612310001')
 console.log(engine.name(),result)
 assert.equal(result.during,"B","competing call must return the locked B, never a replacement")
 assert.equal(result.first,'B')
 assert.equal(result.retry,'B')
 assert.equal(result.directWrites,0)
 assert.equal(result.directReads,3)
 assert.equal(result.firstWrites,1);assert.deepEqual(result.proof,Array.from({length:5},()=>['B',false]))
 assert.equal(result.txs,3,"three independent stalled writes; replay uses verified readonly arbitration")
 assert.equal(result.workers,0)
 await p.reload()
 const durable=await p.evaluate(async()=>{
  const journal=await import('/assets/durable-study-evidence-20261018.js?runtime=a166202612310001')
  return (await journal.readProtectedFirstAnswers()).map(x=>[x.attemptId,x.selectedOptionId,x.correct])
 })
 assert.deepEqual(durable.sort(),[['maths-recovery:2026-12-31:held','B',false],['maths-recovery:2026-12-31:held2','B',false],['maths-recovery:2026-12-31:held3','B',false],['maths-recovery:2026-12-31:qID','B',false]])
 }finally{await b.close()}
}
// A failed checked sitting must not become a fresh, creditable answer on reload.
for(const engine of [chromium,webkit]){
 const b=await engine.launch()
 try{for(const subject of ['latin','french']){
  const page=await b.newPage({timezoneId:'Europe/London',viewport:{width:1194,height:834},hasTouch:true,serviceWorkers:'block'})
  await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
  await page.clock.setFixedTime(new Date('2027-01-01T12:00Z'))
  await page.goto(url+'/',{waitUntil:'domcontentloaded'})
  await page.locator('.rpg-quests-live [data-daily-quest]').filter({hasText:new RegExp(subject+'.*vocab','i')}).first().tap()
  const card=page.locator('.lux-practice-view [data-question-id]').first()
  const id=await card.getAttribute('data-question-id')
  const q=await page.waitForFunction(id=>window.LuxPracticeDrafts?.entries().flatMap(x=>x[1].base||[]).find(q=>q.id===id),id).then(x=>x.jsonValue())
  assert.ok(q._vocabConcept)
  const choose=async right=>{
   const correct=q.answer.accepted[0]
   if(q.format==='mc_single'){
    if(right)await card.getByRole('button',{name:correct,exact:true}).tap()
    else await card.getByRole('button').filter({hasNotText:correct}).first().tap()
   }else{
    await card.locator('input:not([type=hidden]),textarea').first().fill(right?correct:'xxx')
    await card.getByRole('button',{name:/^(Submit|Check answer)$/i}).tap()
   }
  }
  await page.evaluate(()=>{
   const orig=IDBDatabase.prototype.transaction
   IDBDatabase.prototype.transaction=function(...args){if(args[1]==='readwrite')throw Error('fault');return orig.apply(this,args)}
   Storage.prototype.setItem=()=>{throw Error('fault')}
   window.Worker=class{constructor(){throw Error('fault')}}
  })
  await choose(false)
  await page.getByText(/Do not close or reload it/).first().waitFor()
  for(let reload=0;reload<2;reload++){
   await page.reload({waitUntil:'domcontentloaded'})
   await page.getByText(/No verified original answer is available/).first().waitFor()
   assert.equal(await card.getAttribute('data-question-id'),id)
  }
  await choose(true)
  await page.waitForTimeout(1000)
  assert.deepEqual(await page.evaluate(sub=>[__luxStore.getState().daily.find(x=>x.id===sub+'-vocab').progress,__luxStore.getState().formalAttemptLog?.length||0],subject),[0,0])
  assert.equal(await page.getByText('Well done!',{exact:true}).count(),0)
  console.log(engine.name(),subject,'unverified reload interlock passed')
  await page.context().close()
 }}finally{await b.close()}
}
