import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const base=process.env.QA_BASE_URL,engine=process.argv[2]
assert.equal(new URL(base).hostname,'127.0.0.1')
const b=await ({chromium,webkit})[engine].launch()
try{
 for(const test of ['wrong','interrupted','slow','legacy']){
  const c=await b.newContext({timezoneId:'Europe/London',hasTouch:true,viewport:{width:1194,height:834},serviceWorkers:'block'})
  await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  const p=await c.newPage()
  p.setDefaultTimeout(18000)
  await p.addInitScript(t=>localStorage.setItem('lux-topic-learning-v1',JSON.stringify(t)),JSON.parse(fs.readFileSync(new URL('../expansion/taught.json',import.meta.url))))
  await p.clock.setFixedTime(new Date('2027-01-10T12:00Z'))
  if(test!=='wrong')await p.route('**/daily-approved-slot-view-20261206.js*',async r=>{
   const res=await r.fetch(),code=await res.text()
   const body=test==='legacy'?code.replace("mastery?{...proposed,bankVersion:'mixed-mastery-v1'}:proposed","proposed"):
    code.replace('await store.getState().applyMasteryReceipt(result.entry)',"throw Error('synthetic stop before award')")
   assert.notEqual(body,code)
   await r.fulfill({response:res,body})
  })
  // Hold the publisher between the durable marker and ledger decision.
  // 4f2c20a could race the shell hydrateDay here, throwing Awaiting verified reward.
  if(test==='slow')await p.route('**/primary-progress-compact-20261226.js*',async r=>{
   const res=await r.fetch(),code=await res.text()
   const body=code.replaceAll('await ledger(id,intent,true)',"if(id.includes('v3-daily-slot:'))await new Promise(r=>setTimeout(r,950));await ledger(id,intent,true)")
   assert.notEqual(code,body)
   await r.fulfill({response:res,body})
  })
  await p.goto(base)
  await p.locator('[data-daily-quest-id="y8-mastery-a"]').tap()
  const card=p.locator('.lux-practice-view [data-question-id]:visible').first()
  await card.waitFor()
  const qid=await card.getAttribute('data-question-id')
  const state=()=>p.evaluate(id=>{
   const s=__luxStore.getState(),r=s.reviews[id]
   return [s.xp,s.formalAttemptLog?.length||0,s.daily.find(t=>t.id==='y8-mastery-a').progress,r?.wrong??null,r?.due??null]
  },qid)
  await card.getByRole('button',{name:test==='wrong'?/always has pH 7/:/pH below 7/}).tap()
  await p.getByText(test==='wrong'?'Not quite.':test==='legacy'?'Well done!':'synthetic stop before award',{exact:true}).first().waitFor()
  if(test==='interrupted'||test==='slow')assert.deepEqual(await state(),[0,0,0,null,null])
  for(let i=0;i<2;i++){
   await p.reload({waitUntil:'networkidle'})
   await card.waitFor()
   assert.notEqual(await card.getAttribute('data-question-id'),qid)
   const result=await state()
   if(test==='wrong')assert.deepEqual(result,[0,1,0,true,'2027-01-12'])
   if(test==='legacy')assert.deepEqual(result,[0,1,1,null,null])
   if(test==='interrupted'||test==='slow'){assert.deepEqual(result.slice(0,4),[4,1,1,false]);assert.ok(result[4])}
   console.log(engine,test,i,result)
  }
  await c.close()
 }
}finally{await b.close()}
