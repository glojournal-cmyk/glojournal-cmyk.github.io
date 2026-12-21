import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const url=process.env.QA_BASE_URL||'http://127.0.0.1:8777'
assert.equal(new URL(url).hostname,'127.0.0.1')
for(const engine of [chromium,webkit]){
 const b=await engine.launch()
 try{
 const c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'})
 await c.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort())
 const p=await c.newPage()
 p.setDefaultTimeout(15000)
 await p.clock.setFixedTime(new Date('2026-12-15T12:00Z'))
 await p.goto(url,{waitUntil:'networkidle'})
 await p.locator('[data-daily-quest]').filter({hasText:/Latin.*Stage 1 vocabulary/i}).first().tap()
 const card=p.locator('.lux-practice-view [data-question-id]').first()
 const id=await card.getAttribute('data-question-id')
 const q=await p.waitForFunction(id=>window.LuxPracticeDrafts.entries().flatMap(x=>x[1].base||[]).find(q=>q.id===id),id).then(x=>x.jsonValue())
 const value=q.answer.accepted[0]
 const tap=async()=>{
 if(q.format==='mc_single')await card.getByRole('button',{name:value,exact:true}).tap()
 else{await card.locator('input:visible,textarea:visible').first().fill(value);await card.getByRole('button',{name:/^(Check answer|Submit)$/i}).tap()}
 }
 await p.evaluate(()=>{
 const original=IDBDatabase.prototype.transaction
 window.faultCount=0
 IDBDatabase.prototype.transaction=function(names,mode,...args){
 if(this.name==='lux-checked-sittings-v1'&&mode==='readwrite'){
 const n=++window.faultCount
 if(n===1)throw new DOMException('Synthetic full storage','QuotaExceededError')
 if(n===2)return {abort(){this.onabort?.()},objectStore(){return {get(){return {}}}}}
 }
 return original.call(this,names,mode,...args)
 }
 })
 await tap()
 await p.getByText(/Save not verified/).first().waitFor({timeout:7000})
 await tap()
 await p.waitForFunction(()=>window.faultCount===2)
 await p.waitForTimeout(4300)
 assert.equal(await p.evaluate(()=>window.__luxStore.getState().formalAttemptLog?.length||0),0)
 assert.equal(await p.getByText('Well done!',{exact:true}).count(),0)
 await tap()
 await p.getByText('Well done!',{exact:true}).waitFor()
 await p.getByRole('button',{name:'Next question',exact:true}).tap()
 await p.waitForFunction(id=>document.querySelector('.lux-practice-view [data-question-id]')?.dataset.questionId!==id,id)
 const next=await card.getAttribute('data-question-id')
 await p.reload()
 await p.locator('[data-question-id="'+next+'"]').waitFor()
 assert.equal(await p.evaluate(()=>window.__luxStore.getState().formalAttemptLog?.length),1)
 console.log('RETRY_PASS',engine.name(),b.version(),id,next)
 }finally{await b.close()}
}
