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
  await hold('activity',9700)

  for(const mode of ['readonly','readwrite','readonly']){
   const times=await l.evaluate(async mode=>{
    const db=await v.openEvidence()
    const t=performance.now()
    return await new Promise(ok=>{
      const tx=db.transaction(['control','first-answers'],mode)
      const r=tx.objectStore('control').get('activation')
      let read=null;r.onsuccess=()=>read=performance.now()-t
      tx.oncomplete=()=>ok([mode,read,performance.now()-t])
      tx.onabort=()=>ok(['aborted',read,performance.now()-t])
      setTimeout(()=>{if(!read)try{tx.abort()}catch{}},1200)
    })
   },mode)
   console.log(engine.name(),times,'held',await a.evaluate(()=>window.held))
  }
  await release()
 }finally{await b.close()}
}
server.close()
