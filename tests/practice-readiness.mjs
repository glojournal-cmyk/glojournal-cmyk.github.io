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
// No external network, no student storage. Deliberately never release note
// requests until after a usable question is visible. A longer wait cannot pass.
const topics=[
 ['biology',8,'mastery','bio-y8-balanced-diet'],
 ['latin',8,'mastery','la-y8-case-functions'],
 ['french',8,'quick','fr-y8-s01-quick-rules'],
 ['chemistry',8,'mastery','chem-y8-working-scientifically'],
 ['physics',8,'standard','phys-y8-energy-stores-transfers'],
 ['english',9,'mastery','eng-y9-u1-dystopian-genre'],
 ['english',8,'quick','narrative'],
 ['french',9,'mastery','fr-y9-20260919-francophone-culture'],
 ['french',9,'mastery','exam-french-school'],
 ['chemistry',9,'mastery','exam-chemistry-school']
]
const card='[data-question-id]'
const usable=async p=>{
 const q=p.locator(card).first()
 await q.waitFor({timeout:15000})
 await q.locator('button:enabled:visible,input:enabled:visible,textarea:enabled:visible').first().waitFor({timeout:10000})
 return q.getAttribute('data-question-id')
}
try{
 const p=await fresh()
 await p.goto(url+'/')
 await p.waitForFunction(()=>window.__luxAppReady&&__luxStore.getState().daily.length===11)
 const routes=await p.evaluate(()=>Object.fromEntries(__luxStore.getState().daily.map(t=>[t.id,t.href])))
 const cases=['y8-mastery-a','y8-mastery-b','weakness-review','due-review','languages-standard','year9-light']
 const home=await p.evaluate(()=>({...localStorage}))
 await p.context().close()
 const seed=async()=>{
  const tab=await fresh()
  await tab.goto(url+'/__fixture')
  await tab.evaluate(d=>{for(const [k,v] of Object.entries(d))localStorage.setItem(k,v)},home)
  return tab
 }
 for(const [label,href] of [
   ...cases.map(id=>[id,routes[id]]),
   ...topics.map(([subject,year,mode,topic])=>[topic,'/study/'+subject+'/practise/?year='+year+'&mode='+mode+'&topic='+topic])
 ]){
  const page=await seed(),errors=[],blocked=[]
  let release
  const hold=new Promise(resolve=>release=resolve)
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/content/**',async r=>{
   const file=new URL(r.request().url()).pathname
   if(file.includes('/note-updates-')||label.startsWith('exam-')&&file.startsWith('/content/topics/')){
    blocked.push(file);await hold
   }
   await r.continue().catch(()=>{})
  })
  try{
   assert.ok(href,label)
   const start=Date.now()
   await page.goto(new URL(href,url).href,{waitUntil:'domcontentloaded'})
   const qid=await usable(page)
   assert.ok(qid)
   assert.deepEqual(blocked,[],label+' requested lesson-only files')
   assert.deepEqual(errors,[])
   if(label==='narrative')assert.match(qid,/^y8-e/)
   if(cases.includes(label))assert.equal(await page.evaluate(id=>__luxStore.getState().daily.find(t=>t.id===id)?.href,label),href)
   console.log(engine,label,Date.now()-start,qid)
  }finally{release();await page.context().close()}
 }
 // Required banks must still gate the exact assignment. Releasing one late
 // bank on the same page must work without leaving or regenerating the plan.
 const tab=await seed()
 let unlock,started
 const gate=new Promise(r=>unlock=r),seen=new Promise(r=>started=r)
 await tab.route('**/content/topics/**',async r=>{started();await gate;await r.continue().catch(()=>{})})
 try{
  await tab.goto(new URL(routes['y8-mastery-a'],url).href,{waitUntil:'domcontentloaded'})
  await Promise.race([seen,new Promise((_,reject)=>setTimeout(()=>reject(Error('missing topic read')),12000).unref())])
  assert.equal(await tab.locator(card).count(),0)
  unlock()
  const first=await usable(tab)
  await tab.reload({waitUntil:'domcontentloaded'})
  assert.equal(await usable(tab),first)
  console.log(engine,'required bank gated; original first item retained')
 }finally{unlock();await tab.context().close()}
}finally{await b.close();srv.close()}
