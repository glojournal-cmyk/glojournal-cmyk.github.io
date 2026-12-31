import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const root=path.resolve(process.env.SITE),token=fs.readFileSync(root+'/index.html','utf8').match(/runtime=(a\d{15})/)[1]
const server=http.createServer((req,res)=>{
 const file=new URL(req.url,'http://localhost').pathname
 if(file==='/')return res.writeHead(200,{'Content-Type':'text/html'}).end('<title>synthetic only</title>')
 if(!/^\/assets\/[\w.\-]+\.js$/.test(file))return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':'text/javascript'});res.end(fs.readFileSync(root+file))
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const origin='http://127.0.0.1:'+server.address().port
for(const engine of [chromium,webkit].filter(b=>!process.env.MATRIX_ENGINE||b.name()===process.env.MATRIX_ENGINE)){
 const b=await engine.launch()
 try{
  const c=await b.newContext({serviceWorkers:'block'})
  const tab=async()=>{
   const p=await c.newPage();await p.goto(origin)
   await p.evaluate(async token=>{
    window.v=await import('/assets/first-answer-store-v2.js')
    window.j=await import('/assets/durable-study-evidence-20261018.js?runtime='+token)
    await v.ensure()
   },token)
   return p
  }
  const a=await tab(),l=await tab(),ch=await tab()
  const hold=(name,ms)=>a.evaluate(async([name,ms])=>{
   const db=await v.openEvidence()
   await new Promise(ok=>{
    const tx=db.transaction(name,'readwrite'),store=tx.objectStore(name),end=performance.now()+ms
    window.held=true;tx.oncomplete=()=>window.held=false
    const spin=()=>{store.get('idle').onsuccess=()=>{ok();if(performance.now()<end)spin()}}
    spin()
   })
  },[name,ms])
  const slot=(subject,id,correct=false)=>({at:'2026-12-31T12:00:00Z',day:'2026-12-31',subject,year:9,questionId:id,slotId:id,dailyTaskId:'weakness-review',topicId:'qa',mode:'standard',formal:true,correct,repair:false,assisted:false,hintUsed:false,scaffolded:false,attemptId:'v3-daily-slot:2026-12-31:weakness-review:'+id})
  const save=(p,r)=>p.evaluate(r=>j.saveFirstApprovedDailySlot(r),r)
  const release=()=>a.waitForFunction(()=>!window.held)
  await hold('activity',9700)
  const start=Date.now()
  const rows=await Promise.all([save(l,slot('latin','l1')),save(ch,slot('chemistry','c1'))])
  assert.equal(rows.length,2);assert.ok(await a.evaluate(()=>window.held))
  console.log(engine.name(),'R2 activity held 9700ms, both committed in',Date.now()-start)
  await release()
  await hold('first-answers',2200)
  const t=Date.now()
  assert.equal((await save(l,slot('latin','retry'))).correct,false)
  console.log('automatic recovery',Date.now()-t);await release()
  await hold('first-answers',9700)
  const e=Date.now()
  await assert.rejects(save(ch,slot('chemistry','blocked')))
  assert.ok(await a.evaluate(()=>window.held))
  console.log('blocked canonical store bounded failure',Date.now()-e);await release()
  assert.equal((await save(ch,slot('chemistry','blocked'))).correct,false)
  const noLocks=await tab()
  await noLocks.evaluate(()=>Object.defineProperty(navigator,'locks',{value:undefined}))
  const rr=await Promise.all([save(ch,slot('chemistry','cross')),save(noLocks,slot('chemistry','cross',true))])
  assert.equal(rr[0].correct,rr[1].correct)
  const quota=await tab()
  await quota.evaluate(()=>{
   const write=Storage.prototype.setItem
   Storage.prototype.setItem=function(k,v){if(k.startsWith('lux-first-answer-v2:'))throw new DOMException('full','QuotaExceededError');return write.call(this,k,v)}
  })
  const m={...slot('maths','quota'),dailyTaskId:'maths-daily',bankVersion:'test',selectedOptionId:'B'}
  delete m.slotId;delete m.attemptId
  assert.equal((await quota.evaluate(q=>j.saveFirstMathsAnswer(q),m)).selectedOptionId,'B')
  assert.equal((await l.evaluate(q=>j.saveFirstMathsAnswer({...q,selectedOptionId:'A',correct:true}),m)).selectedOptionId,'B')
  console.log(engine.name(),'PASS no-lock arbitration and local quota → IDB')
 }finally{await b.close()}
}
server.close()
