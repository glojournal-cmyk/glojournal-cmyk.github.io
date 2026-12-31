import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-07',today='2026-12-08'
const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(n==='/__fixture')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic QA</title>')
 let f=path.resolve(root,'.'+n)
 if(f!==root&&!f.startsWith(root+'/'))return res.writeHead(400).end()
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
 await p.goto(new URL(daily,url).href,{waitUntil:'networkidle'})
 const c=p.locator('[data-question-id]').first();await c.waitFor()
 const q=await c.getAttribute('data-question-id')
 await p.evaluate(()=>{
  const real=navigator.locks.request.bind(navigator.locks)
  navigator.locks.request=(name,...args)=>{
   if(name==='lux-maths-first-answer-fallback-v1'){window.pendingWrite=true;return new Promise(()=>{})}
   return real(name,...args)
  }
 })
 for(const f of await c.locator('textarea:visible,input:visible').all())await f.fill('12')
 const button=c.getByRole('button',{name:'Check answer',exact:true})
 await button.tap()
 await p.waitForFunction(()=>window.pendingWrite)
 const before=await p.evaluate(()=>[__luxStore.getState().formalAttemptLog.length,Object.keys(localStorage).filter(k=>k.startsWith('lux-approved-daily-pending')).length])
 assert.deepEqual(before,[0,1]);console.log('held before receipt',before)
 assert.equal(await p.getByRole('button',{name:/Continue/}).count(),0)
 await p.evaluate(()=>{window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))})
 await p.reload({waitUntil:'domcontentloaded'})
 await p.getByRole('button',{name:/Retry saving the same answer/}).waitFor()
 assert.ok(await button.isDisabled())
 await p.getByRole('button',{name:/Retry saving the same answer/}).tap()
 await p.getByRole('button',{name:/Continue/}).first().waitFor()
 const after=await p.evaluate(()=>{const h=__luxStore.getState().formalAttemptLog;return [h.length,h[0].questionId,h[0].correct,Object.keys(localStorage).filter(k=>k.startsWith('lux-approved-daily-pending')).length]})
 assert.deepEqual(after,[1,q,false,0]);console.log(engine,'PASS original after simulated suspension and reload',after)
}finally{await b.close();srv.close()}
