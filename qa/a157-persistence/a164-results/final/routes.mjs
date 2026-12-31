import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const base=process.env.QA_BASE_URL,engine=process.env.MATRIX_ENGINE
assert.equal(new URL(base).hostname,'127.0.0.1')
const b=await ({chromium,webkit}[engine]).launch()
try{
 const c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834},serviceWorkers:'block'})
 await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 const p=await c.newPage()
 await p.clock.setFixedTime(new Date('2027-01-05T12:00Z'))
 await p.goto(base,{waitUntil:'networkidle'})
 await p.waitForFunction(()=>window.__luxStore?.getState().daily.length===11)
 const rows=await p.evaluate(()=>__luxStore.getState().daily.map(t=>[t.id,t.target,t.href]))
 assert.equal(new Set(rows.map(r=>r[0])).size,11)
 assert.equal(rows.reduce((s,x)=>s+x[1],0),175)
 let failed=0
 for(const [id,target,href] of rows){
  const q=await c.newPage()
  await q.clock.setFixedTime(new Date('2027-01-05T12:00Z'))
  try{
   const start=Date.now()
   assert.ok(href&&new URL(href,base).origin===base)
   await q.goto(new URL(href,base).href,{waitUntil:'domcontentloaded'})
   const item=q.locator('[data-question-id]:visible,article[data-question]:visible,[data-slot-id]:visible,#daily-options button:visible').first()
   await item.waitFor({timeout:18000})
   const proof=await item.evaluate(x=>[x.dataset.questionId||x.dataset.question||x.dataset.slotId||x.innerText.slice(0,25),Array.from(x.querySelectorAll('img')).every(i=>i.complete&&i.naturalWidth>0)])
   assert.ok(proof[0]&&proof[1])
   console.log('FIRST_READY',id,target,JSON.stringify(proof),Date.now()-start)
  }catch(e){failed++;console.log('NOT_READY',id,e.message.slice(0,120),q.url())}
  finally{await q.close()}
 }
 assert.equal(failed,0)
 console.log('11/11 initial routes')
}finally{await b.close()}
