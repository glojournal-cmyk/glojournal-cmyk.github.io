import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import http from 'node:http'
import path from 'node:path'
import fs from 'node:fs'
const engine=process.argv[2]||'chromium',root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-30',today='2027-01-05'
let rollback=false;const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(n==='/__qa')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic QA</title>')
 let base=rollback?path.resolve(process.env.ROLLBACK):root
 let f=path.resolve(base,'.'+n)
 if(f!==base&&!f.startsWith(base+'/'))return res.writeHead(400).end()
 if(fs.statSync(f,{throwIfNoEntry:false})?.isDirectory())f+='/index.html'
 if(!fs.existsSync(f))return res.writeHead(404).end()
 const types={'.js':'text/javascript','.json':'application/json','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(f))
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+srv.address().port
const b=await (engine==='chromium'?chromium:webkit).launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:process.env.QA_WEBKIT?{executablePath:process.env.QA_WEBKIT}:{})
try{
for(const scenario of ['after-marker']){
 const ctx=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834},serviceWorkers:'block'})
 await ctx.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 await ctx.routeWebSocket('**/*',s=>s.close())
 async function open(sub){
  const p=await ctx.newPage()
  await p.addInitScript(()=>{
    const set=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){
      const r=set.apply(this,arguments)
      if(k==='sg-v2-publishing'&&window.armed&&!window.injected){
        window.injected=true; window.withIntent=!!JSON.parse(v).intent
        throw Error('synthetic interruption after durable marker')
      }
      return r
    }
  })
  await p.clock.setFixedTime(new Date('2026-12-15T12:00:00Z'))
  await p.goto(url,{waitUntil:'networkidle'})
  await p.locator('[data-daily-quest]').filter({hasText:new RegExp(sub+'.*vocab','i')}).first().tap()
  const card=p.locator('.lux-practice-view [data-question-id]').first()
  await card.waitFor()
  const id=await card.getAttribute('data-question-id')
  const q=await p.waitForFunction(id=>window.LuxPracticeDrafts?.entries().flatMap(x=>x[1].base||[]).find(q=>q.id===id),id).then(x=>x.jsonValue())
  const a=q.answer.accepted[0]
  const select=async()=>{
   if(q.format==='mc_single')await card.getByRole('button',{name:a,exact:true}).tap()
   else{await card.locator('input:not([type=hidden]),textarea').first().fill(a);await card.getByRole('button',{name:/^(Submit|Check answer)$/i}).tap()}
   await p.getByText(/Well done!|Save not verified/).first().waitFor({timeout:8000}).catch(()=>{})
   return [(await p.getByText('Well done!',{exact:true}).count()),(await p.getByText(/Save not verified/).count())]
  }
  return {p,id,select}
 }
 const f=await open('french'),l=await open('latin')
 await f.p.evaluate(()=>window.armed=true)
  f.p.on('pageerror',e=>console.log('pageerror',e.message))
 await f.p.bringToFront()
 const result=scenario==='simultaneous'?await Promise.all([f.select(),l.select()]):[await f.select(),...(scenario==='staggered'?[await l.select()]:[])]
 console.log('marked',result,(await f.p.locator('body').innerText()).slice(-360))
 await f.p.waitForFunction(()=>window.injected&&window.withIntent)
 const read=async page=>page.evaluate(async()=>{
  const main=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state
  const api=await import('/assets/first-answer-store-v2.js')
  const db=await api.openEvidence(),keys=db.transaction('control').objectStore('control').getAllKeys(IDBKeyRange.bound('award:','award;'))
  await new Promise((ok,no)=>{keys.onsuccess=ok;keys.onerror=no})
  const j=await import('/assets/durable-study-evidence-20261018.js?runtime='+__luxPrimaryProgressCodec.release)
  return {xp:main.xp,ids:main.formalAttemptLog?.map(a=>a.attemptId),checked:(await j.readCheckedEvidence()).map(a=>a.attemptId),awards:keys.result}
 })
 const before=await read(f.p)
 const snapshot=()=>f.p.evaluate(()=>{
  const v=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state
  return [localStorage.getItem('lux-pet-companion-v1'),v.unlockedOutfits,v.unlockedScenes,v.medals,v.collectibles]
 })
 const original=await snapshot()
 assert.deepEqual(original[3],[]);const earned=structuredClone(original);earned[3]=['first-steps']
 await l.p.close()
 await f.p.goto(url+'/__qa')
 rollback=true
 await f.p.goto(url+'/',{waitUntil:'networkidle'})
 assert.equal(await f.p.evaluate(()=>__luxPrimaryProgressCodec.release),'a163202612310001')
 await f.p.evaluate(()=>window.__luxAdmissionReplay)
 const restored=await read(f.p)
 assert.deepEqual(restored.checked,before.checked)
 assert.equal(restored.xp,4)
 assert.deepEqual(restored.awards,['award:attempt:'+before.checked[0]])
 assert.deepEqual(await snapshot(),earned)
 await f.p.goto(url+'/__qa')
 rollback=false
 await f.p.goto(url+'/',{waitUntil:'networkidle'})
 assert.equal(await f.p.evaluate(()=>__luxPrimaryProgressCodec.release),'a168202701010001')
 assert.deepEqual(await snapshot(),earned)
 assert.deepEqual(await read(f.p),restored)
 console.log('pending across rollback completed once; balances and entitlements unchanged on forward')
 await f.p.waitForTimeout(800)
 const after=await read(f.p)
 console.log('AFTER RELOAD',JSON.stringify({visible:await f.p.getByText('Well done!',{exact:true}).isVisible(),next:await f.p.getByRole('button',{name:/^(Next question|Continue)$/i}).first().isVisible(),reconcile:await f.p.getByText(/reconciliation required/i).count()}))
 const count=scenario==='after-marker'?1:2
 const ok=after.checked.length===count&&new Set(after.checked).size===count&&after.checked.every(id=>after.awards.includes('award:attempt:'+id))&&after.awards.length===count
 console.log(JSON.stringify({scenario,engine,result,before,after,ok}))
 if(!ok)process.exitCode=1
 await ctx.close()
}
}finally{await b.close();srv.close()}
