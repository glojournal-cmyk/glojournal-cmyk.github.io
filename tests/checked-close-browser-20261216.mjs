import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const base=process.env.QA_BASE_URL||'http://127.0.0.1:8777'
assert.equal(new URL(base).hostname,'127.0.0.1')
async function run(engine){
 const n=engine.name(),b=await engine.launch(),c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'})
 await c.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort())
 const start=async()=>{const p=await c.newPage();p.setDefaultTimeout(25000);await p.clock.setFixedTime(new Date('2026-12-15T12:00Z'));return p}
 let p=await start()
 try{
 await p.goto(base,{waitUntil:'networkidle'})
 await p.locator('[data-daily-quest]').nth(7).tap()
 const sel='.lux-practice-view [data-question-id]',card=p.locator(sel).first()
 const id=await card.getAttribute('data-question-id'),url=p.url()
 const q=await p.waitForFunction(id=>window.LuxPracticeDrafts?.entries().flatMap(x=>x[1].base||[]).find(q=>q.id===id),id).then(x=>x.jsonValue())
 await p.evaluate(()=>{
 const d=window.LuxPracticeDrafts,original=d.checkpoint
 d.checkpoint=async(...args)=>{const ok=await original(...args);if(!ok)throw Error('checkpoint failed')
 window.pauseAfterCommit=true;return new Promise(()=>{})}
 })
 if(q.format==='mc_single')await card.getByRole('button',{name:q.answer.accepted[0],exact:true}).tap()
 else{await card.locator('input:visible,textarea:visible').first().fill(q.answer.accepted[0]);await card.getByRole('button',{name:/^(Submit|Check answer)$/i}).tap()}
 await p.waitForFunction(()=>window.pauseAfterCommit)
 assert.equal(await p.evaluate(()=>window.__luxStore.getState().formalAttemptLog?.length||0),0)
 await p.close()
 await c.route('**/practice-drafts-*.js*',r=>r.fulfill({contentType:'application/javascript',body:'/* delayed module */'}))
 p=await start();await p.goto(base,{waitUntil:'networkidle'})
 assert.equal(await p.evaluate(()=>!!window.LuxPracticeDrafts),false)
 await p.waitForFunction(()=>window.__luxStore?.getState().formalAttemptLog?.length===1)
 const proof=async()=>p.evaluate(()=>{const s=window.__luxStore.getState();return [s.formalAttemptLog?.length,s.daily[7].progress,s.dailyLog[s.today].tasks.find(t=>t.id===s.daily[7].id)?.progress]})
 console.log(n,'replay',await proof())
 await c.unroute('**/practice-drafts-*.js*')
 await p.goto(url,{waitUntil:'networkidle'})
 await p.getByRole('button',{name:'Next question',exact:true}).tap()
 await p.waitForFunction(id=>{const x=document.querySelector('.lux-practice-view [data-question-id]');return x&&x.dataset.questionId!==id},id)
 await p.reload({waitUntil:'networkidle'})
 console.log(n,'resumed',await proof())
 assert.deepEqual(await proof(),[1,1,1])
 console.log(n,'PASS')
 }catch(e){console.log(n,'FAIL',e.message.slice(0,180));process.exitCode=1}
 finally{await b.close()}
}
for(const e of [chromium,webkit])await run(e)