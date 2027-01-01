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
  const a=await tab()
  const result=await a.evaluate(async()=>{
    await j.retireCheckedEvidence()
    const original=indexedDB.open.bind(indexedDB)
    indexedDB.open=(name,...args)=>original(name==='lux-checked-sittings-v1'?'qa-unavailable':name,...args)
    try{return ['read',await j.readCheckedEvidence()]}catch(e){return ['refused',String(e.message)]}
  })
  console.log(engine.name(),result)
  if(process.argv[2]==='fixed')assert.equal(result[0],'refused')
 }finally{await b.close()}
}
server.close()
