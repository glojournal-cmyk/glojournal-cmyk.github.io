import assert from 'node:assert/strict'
import {serve} from '../continuity/loopback.mjs'
import {chromium,webkit} from 'playwright'
const engine=process.argv[2]||'webkit'
const {server,origin}=await serve(process.env.SITE||'staging/public')
const browser=await ({chromium,webkit})[engine].launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{})
try{
const p=await browser.newPage({serviceWorkers:'block',hasTouch:true})
const errors=[],urls=[]
let imports=0,home=true
p.on('pageerror',err=>errors.push(err.message))
p.on('console',m=>{if(m.text().startsWith('REJECT'))console.log(m.text())})
await p.addInitScript(()=>addEventListener('unhandledrejection',e=>{
 const el=e.reason?.target
 console.log('REJECT',el?.tagName,el?.href?.split('/').pop(),!!el?._p&&el._p===e.promise)
}))
await p.routeWebSocket('**/*',s=>s.close())
await p.route('**/*',async r=>{
 const url=new URL(r.request().url())
 if(url.origin!==origin)return r.abort()
 if(url.pathname==='/app.css')urls.push(url.pathname+url.search)
 if(home&&url.pathname==='/responsive-foundation.css'&&++imports===2&&process.env.CONTROL)return r.abort('failed')
 return r.continue()
})
await p.clock.setFixedTime(new Date('2027-01-01T20:00Z'))
await p.goto(origin,{waitUntil:'networkidle'})
await p.locator('[data-daily-quest]').nth(10).waitFor()
const links=await p.evaluate(()=>Array.from(document.querySelectorAll('link[rel=stylesheet][href*="/app.css"]'),el=>[el.getAttribute('href'),!!el.sheet]))
console.log(JSON.stringify({engine,urls,links,imports,errors}))
home=false
assert.equal(imports,1)
await p.goto(origin+'/study/french/practise/?year=8&mode=quick&topic=all',{waitUntil:'networkidle'})
await p.locator('.lux-practice-view [data-question-id]:visible').first().waitFor({timeout:12000}).catch(async err=>{console.log((await p.locator('body').innerText()).slice(-270));throw err})
assert.deepEqual(links,[['/app.css?ux=20261013-corrections2',true]])
assert.equal(new Set(urls).size,1)
assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}
