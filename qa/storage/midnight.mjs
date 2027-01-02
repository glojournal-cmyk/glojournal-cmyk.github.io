import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const base=process.env.QA_BASE_URL,engine=process.argv[2]
assert.equal(new URL(base).hostname,'127.0.0.1')
const b=await ({chromium,webkit})[engine].launch()
try{
 {
  const c=await b.newContext({timezoneId:'Europe/London',hasTouch:true,viewport:{width:1194,height:834},serviceWorkers:'block'})
  await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
  const p=await c.newPage()
  p.setDefaultTimeout(18000)
  await p.addInitScript(t=>localStorage.setItem('lux-topic-learning-v1',JSON.stringify(t)),JSON.parse(fs.readFileSync(new URL('../expansion/taught.json',import.meta.url))))
  await p.clock.setFixedTime(new Date('2027-01-10T12:00Z'))
  await p.route('**/daily-approved-slot-view-20261206.js*',async r=>{
   const res=await r.fetch(),code=await res.text()
   const body=code.replace('await store.getState().applyMasteryReceipt(result.entry)',"throw Error('synthetic stop before award')")
   assert.notEqual(body,code)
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
  await card.getByRole('button',{name:/pH below 7/}).tap()
  await p.getByText('synthetic stop before award',{exact:true}).first().waitFor()
  assert.deepEqual(await state(),[0,0,0,null,null])
  await p.clock.setFixedTime(new Date('2027-01-11T12:00Z'))
  for(let i=0;i<2;i++){
   await p.goto(base,{waitUntil:'networkidle'})
   await p.waitForFunction(()=>window.__luxAppReady===true)
   const verified=await state()
   assert.deepEqual(verified,[4,1,0,false,'2027-01-12'])
   const history=await p.evaluate(()=>{const s=__luxStore.getState();return [s.today,s.dailyLog['2027-01-10']?.tasks.find(t=>t.id==='y8-mastery-a')?.progress,s.formalAttemptLog?.map(a=>[a.day,a.bankVersion,a.correct])] })
   assert.deepEqual(history,['2027-01-11',1,[['2027-01-10','mixed-mastery-v1',true]]])
   console.log('MIDNIGHT',engine,i,verified,history)
  }
  await c.close()
 }
}finally{await b.close()}
