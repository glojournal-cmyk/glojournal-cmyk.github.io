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
 const runtime=await p.evaluate(()=>__luxPrimaryProgressCodec.release)
 const open=async(href=daily)=>{const t=await p.context().newPage();await t.clock.setFixedTime(new Date(today+'T12:00Z'));await t.goto(new URL(href,url).href,{waitUntil:'networkidle'});return t}
 const card=t=>t.locator('[data-question-id]').first()
 const assertRoute=async(t,href)=>{
  await card(t).waitFor({timeout:12000})
  assert.equal(new URL(t.url()).search,new URL(href,url).search)
  assert.equal(await t.evaluate(()=>window.__luxPrimaryProgressCodec.release),runtime)
 }
 const cold=await open(daily+'&luxRelease='+runtime+'&luxRetry=12345')
 await assertRoute(cold,daily)
 await cold.reload({waitUntil:'networkidle'});await assertRoute(cold,daily);await cold.close()
 console.log('cold & warm exact retry OK')
 const bad=await open(daily+'&task=foreign&luxRelease='+runtime+'&luxRetry=1')
 assert.equal(await card(bad).count(),0);await bad.close()
 for(const kind of ['mixed','interrupted']){
  const t=await p.context().newPage();await t.clock.setFixedTime(new Date(today+'T12:00Z'))
  const pattern='**/index-BLVOhKhN.core.js*'
  await t.route(pattern,async r=>{
   if(kind==='interrupted')return r.abort('internetdisconnected')
   const res=await r.fetch()
   await r.fulfill({response:res,body:(await res.text()).replaceAll(runtime,'a147202612310002')})
  })
  await t.goto(new URL(daily,url).href,{waitUntil:'networkidle'})
  await t.locator('#lux-release-retry').waitFor({timeout:5000})
  assert.equal(await t.evaluate(()=>!!window.__luxAppReady),false)
  await t.unroute(pattern);await t.locator('#lux-release-retry').click()
  await assertRoute(t,daily);await t.close();console.log(kind,'blocked then resumed')
 }
 const x=await open(),y=await open()
 // Isolated context: network loss must not disable a loaded fixed slot.
 await x.context().setOffline(true)
 const submit=async(z,v,keyboard=false)=>{
  const c=card(z)
  for(const f of await c.locator('textarea:visible,input:visible').all())await f.fill(v)
  const button=c.getByRole('button',{name:'Check answer',exact:true})
  if(keyboard)await button.press('Enter');else await button.tap()
  await z.getByRole('button',{name:/Continue/}).first().waitFor({timeout:12000})
 }
 const peer=async(t,href,d)=>{
  const re=t.getByRole('button',{name:'Reopen saved question'})
  await re.waitFor({timeout:10000});await re.click();await assertRoute(t,href)
  const rows=await t.evaluate(()=>__luxStore.getState().formalAttemptLog.map(x=>[x.attemptId,x.recoveryFor||null]))
  assert.equal(rows.filter(r=>r[1]===d).length,1)
 }
 await submit(x,'12')
 await x.context().setOffline(false);await peer(y,daily,null)
 await x.getByRole('button',{name:/Continue/}).first().tap()
 assert.equal(await card(x).getAttribute('data-question-id'),await card(y).getAttribute('data-question-id'))
 await x.close();await y.close();await p.context().close()
 console.log('peer Daily rehydrated once')
 const home=await fresh()
 await home.goto(url+'/',{waitUntil:'networkidle'})
 await home.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).click()
 await home.locator('#lux-recovery-date').selectOption(date)
 await home.getByRole('button',{name:'Prepare V3 replacement Recovery',exact:true}).click()
 await home.waitForFunction(d=>window.__luxStore.getState().dailyLog?.[d]?.replacementCreatedAt,date)
 const item=home.locator('[data-recovery-task="'+id+'"]')
 await item.getByRole('button',{name:/^Prepare fixed Recovery/}).click()
 const href=await item.getByRole('link',{name:/^Continue .+ Recovery/}).first().getAttribute('href')
 const noteRequests=[]
 home.context().on('request',req=>{if(new URL(req.url()).pathname==='/content/note-updates-20261003.json')noteRequests.push(req.url())})
 const r=async()=>{const t=await home.context().newPage();await t.clock.setFixedTime(new Date(today+'T12:00Z'));await t.goto(new URL(href,url).href,{waitUntil:'networkidle'});return t}
 const one=await r(),two=await r()
 await submit(one,'cell membrane',true)
 await peer(two,href,date)
 assert.equal(await two.evaluate(id=>__luxStore.getState().daily.find(t=>t.id===id).progress,id),0)
 assert.match(await two.locator('body').innerText(),/Correct credit 1\/10/)
 assert.deepEqual(noteRequests,[],'Recovery re-entry must not wait for lesson enrichment')
 console.log('keyboard, Recovery date, no Daily credit OK')
}finally{await b.close();srv.close()}
