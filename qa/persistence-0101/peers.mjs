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
for(const engine of [chromium,webkit]){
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

  const noLocks=await tab()
  await noLocks.evaluate(()=>Object.defineProperty(navigator,'locks',{value:undefined}))
  for(let i=0;i<32;i++){
    const id='race-'+i,row=slot('chemistry',id),other={...row,correct:true}
    const rr=await Promise.all(i%2?[save(noLocks,other),save(ch,row)]:[save(ch,row),save(noLocks,other)])
    assert.equal(rr[0].correct,rr[1].correct)
    const proof=await l.evaluate(async id=>{
     const rows=await v.combined([id],true)
     return rows.map(e=>e.correct)
    },row.attemptId)
    assert.deepEqual(proof,[rr[0].correct])
  }
  console.log(engine.name(),'32 conflicts, identical winner and one portable record each')
 }finally{await b.close()}
}
server.close()
