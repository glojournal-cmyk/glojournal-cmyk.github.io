import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const origin='https://study.invalid'
for (const engine of [chromium,webkit]){
 const b=await engine.launch({executablePath:process.env['QA_'+engine.name().toUpperCase()]})
 try{
 const c=await b.newContext({serviceWorkers:'block'})
 let root='app'
 await c.route('**/*',async r=>{
 const u=new URL(r.request().url())
 if(u.origin!==origin)return r.abort()
 if(u.pathname==='/')return r.fulfill({body:'<title>Synthetic</title>',contentType:'text/html'})
 const path=root+u.pathname
 if(!path.startsWith(root+'/assets/')||!fs.existsSync(path))return r.abort()
 return r.fulfill({path,contentType:'application/javascript'})
 })
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage()
 await p.goto(origin)
 await p.evaluate(()=>{
 localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({state:{xp:9100,formalAttemptLog:[{attemptId:'prior',correct:false}],dailyLog:{}}}))
 localStorage.setItem('lux-pet-companion-v1',JSON.stringify({masteryPoints:67}))
 })
 for(root of ['dist-166','dist-163']){
 await p.reload()
 console.log(engine.name(),root,await p.evaluate(async runtime=>{
 const snapshot=()=>JSON.stringify(Object.entries(localStorage).sort()),before=snapshot()
 const m=await import('/assets/first-answer-store-v2.js')
 let activation;try{await m.ensure();activation='ready'}catch(e){activation=e.message}
 const d=await import('/assets/durable-study-evidence-20261018.js?runtime='+runtime)
 const saved=await d.saveMarkedAnswer({subject:'maths',attemptId:'v31-maths-fault-qa-2026-12-31',questionId:'math-v31-Q1',day:'2026-12-31',at:'2026-12-31T12:00:00Z',correct:false})
 return {activation,saved,unchanged:before===snapshot()}
 },'a'+root.slice(5)+'202612310001'))
 }
 }finally{await b.close()}
}
