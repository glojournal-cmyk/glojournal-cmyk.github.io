import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-07',today='2026-12-08'
const candidate=root,baseline=path.resolve(process.env.ROLLBACK_ROOT);let served=baseline
const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(n==='/__fixture')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic QA</title>')
 let f=path.resolve(served,'.'+n)
 if(f!==served&&!f.startsWith(served+'/'))return res.writeHead(400).end()
 if(fs.statSync(f,{throwIfNoEntry:false})?.isDirectory())f+='/index.html'
 if(!fs.existsSync(f))return res.writeHead(404).end()
 const types={'.js':'text/javascript','.json':'application/json','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(f))
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+srv.address().port
const b=await (engine==='chromium'?chromium:webkit).launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:process.env.QA_WEBKIT?{executablePath:process.env.QA_WEBKIT}:{})
async function fresh(){
 const c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834}})
 await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage();p.setDefaultTimeout(45000)
 await p.clock.setFixedTime(new Date(today+'T12:00Z'))
 p.on('pageerror',e=>console.error('pageerror',e.message.slice(0,115)))
 return p
}
const p=await fresh()
try{
 await p.goto(url+'/',{waitUntil:'networkidle'})
 await p.waitForFunction(()=>window.__luxAppReady&&__luxStore.getState().daily.length===11)
 const daily=await p.evaluate(id=>__luxStore.getState().daily.find(x=>x.id===id).href,id)

 // A narrower dated evidence lookup must not change an issued route or quota.
 const plan=tab=>tab.evaluate(()=>__luxStore.getState().daily.map(t=>[t.id,t.target,t.href,t.planDate]))
 const issued=await plan(p)
 assert.equal(issued.reduce((n,t)=>n+t[1],0),175)
 const load=async(version,suspended=false)=>{
   const tab=await p.context().newPage()
   // A suspended peer may miss notifications. Exercise its original write
   // path as well as a live peer; never change locks or receipt checks.
   if(suspended)await tab.addInitScript(()=>{
     for(const name of ['storage','pageshow','visibilitychange'])
       window.addEventListener(name,e=>e.stopImmediatePropagation(),true)
   })
   await tab.clock.setFixedTime(new Date(today+'T12:00Z'))
   await tab.goto(new URL(daily,url).href,{waitUntil:'networkidle'})
   await tab.locator('[data-question-id]').first().waitFor()
   assert.equal(await tab.evaluate(()=>__luxPrimaryProgressCodec.release),version)
   assert.deepEqual(await plan(tab),issued)
   return tab
 }
 const old='a153202612310001',next='a155202612310001'
 const listening=await load(old),stale=await load(old,true)
 served=candidate
 const active=await load(next)
 const row=async tab=>tab.evaluate(()=>__luxStore.getState().formalAttemptLog.map(x=>[x.attemptId,x.correct,x.selectedAnswer]))
 const submit=async(tab,value)=>{
   const c=tab.locator('[data-question-id]').first()
   for(const f of await c.locator('input:visible,textarea:visible').all())await f.fill(value)
   await c.getByRole('button',{name:'Check answer',exact:true}).tap()
   await tab.getByRole('button',{name:/Continue/}).first().waitFor()
 }
 await submit(active,'12')
 const original=await row(active)
 assert.equal(original.length,1);assert.equal(original[0][1],false)
 await listening.getByRole('button',{name:'Reopen saved question'}).waitFor()
 assert.equal(await listening.getByRole('button',{name:'Check answer',exact:true}).count(),0)
 await submit(stale,'dull black')
 assert.deepEqual(await row(stale),original)
 const resumed=await load(next)
 assert.deepEqual(await row(resumed),original)
 served=baseline
 const rollback=await load(old)
 assert.deepEqual(await row(rollback),original)
 console.log(engine,'a153 -> a155 -> a153, stale competing answer, original mark preserved once')
}finally{await b.close();srv.close()}
