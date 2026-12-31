import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-30',today='2027-01-05'
const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(n==='/__qa')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic QA</title>')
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
 const p=await c.newPage();p.setDefaultTimeout(24000)
 await p.clock.setFixedTime(new Date(today+'T12:00Z'))
 p.on('pageerror',e=>console.error('pageerror',e.message.slice(0,115)))
 return p
}
try{
 for(const scenario of ['closed','lost','unknown']){
 const p=await fresh(),q=await p.context().newPage()
 console.log('start',scenario)
 q.on('pageerror',e=>console.error('pageerror',e.message.slice(0,100)))
 
 await q.clock.setFixedTime(new Date(today+'T12:00Z'))
 await p.goto(url+'/__qa');await p.evaluate(()=>localStorage.setItem('lux-pet-companion-v1',JSON.stringify({masteryPoints:37,mpLedger:{earned:{amount:37}},petLevels:{owl:2},unlockedSecrets:{owl:true}})));await p.evaluate(()=>localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({version:10,state:{year:9,xp:10000,today:'2027-01-05',daily:[],dailyLog:{},topicStats:{},formalAttemptLog:[],seenCorrect:{},reviews:{}}})))
 const ready=async page=>{await page.goto(url+'/',{waitUntil:'networkidle'});await page.waitForFunction(()=>window.__luxStore?.getState().daily?.length===11,null,{timeout:12000}).catch(async err=>{console.log(await page.evaluate(()=>[location.pathname,document.body.innerText.slice(0,200),String(window.__luxHistoryArchiveError),window.__luxStore?.getState().daily?.length]));throw err})}
 const read=page=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state;return [s.xp,s.formalAttemptLog.map(r=>r.attemptId),s.eventCounts.practice_first_correct,s.history.map(e=>[e.kind,e.xp]).slice(0,2)]})
 const project=(page,id)=>page.evaluate(async i=>{
  try{const s=__luxStore.getState();await s.recordAttempt('lab-'+i,true,'latin',{attemptId:'test-'+i,formal:true,yearOverride:8,format:'typed_exact',topicId:'la-y8-grammar'});return 'returned'}catch(e){return e.message}
 },id)
 await p.addInitScript(()=>{
 const put=Storage.prototype.setItem,add=IDBObjectStore.prototype.add,write=IDBObjectStore.prototype.put
 Storage.prototype.setItem=function(k,v){
  if(k==='lux-scholar-garden-v1'&&window.fault==='quota'&&v.includes('publisherRev')){window.hit=true;throw new DOMException('synthetic','QuotaExceededError')}
  return put.apply(this,arguments)
 }
 IDBObjectStore.prototype.add=function(v,k){
  const result=add.apply(this,arguments)
  if(k==='award:attempt:test-b'&&window.fault==='abort'){window.hit=true;this.transaction.abort()}
  return result
 }
 IDBObjectStore.prototype.put=function(v,k){
  if(k==='publisher-head:1'&&!v.prepare&&v.rev===2&&((['lost','unknown'].includes(window.fault)&&v.done)||(window.fault==='closed'&&!v.done))){
    this.transaction.oncomplete=()=>{window.hit=true}
  }
  return write.apply(this,arguments)
 }
})
 await ready(p);await ready(q);await p.waitForTimeout(280)
 let results=[]
 if(['simultaneous','same'].includes(scenario)){
  results=await Promise.all([project(p,'a'),project(q,scenario==='same'?'a':'b')])
  if(scenario==='same')results.push(await project(q,'b'))
 }else{
  results.push(await project(p,'a'))
  if(scenario==='serial')results.push(await project(p,'b'))
  else{
   await p.evaluate(s=>window.fault=s,scenario)
   const flight=project(p,'b').catch(()=> 'page closed')
   await Promise.race([p.waitForFunction(()=>window.hit),flight.then(async r=>{if(!await p.evaluate(()=>window.hit))throw Error('Fault was not reached: '+r)})])
   if(['closed','lost'].includes(scenario))await p.close()
   const result=await flight
   assert.equal(result,scenario==='unknown'?'Reward decision unknown':'page closed')
   results.push(result)
  }
 }
 await q.waitForTimeout(350)
 await q.goto(url+'/__qa'); await ready(q)
 const retry=await project(q,'b')
 await q.reload({waitUntil:'networkidle'});await q.waitForFunction(()=>window.__luxStore?.getState().daily?.length===11)
 const after=await read(q)
 const wallet=await q.evaluate(()=>JSON.parse(localStorage.getItem('lux-pet-companion-v1')))
 assert.deepEqual(wallet,{masteryPoints:37,mpLedger:{earned:{amount:37}},petLevels:{owl:2},unlockedSecrets:{owl:true}})
 const ledger=await q.evaluate(async()=>{
  const api=await import('/assets/first-answer-store-v2.js'),db=await api.openEvidence()
  const tx=db.transaction('control'),c=tx.objectStore('control')
  const reqs=['award:attempt:test-a','award:attempt:test-b','publisher-head:1'].map(k=>c.get(k))
  await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
  return reqs.map(r=>[r.result?.id,r.result?.rev,r.result?.done])
 })
 console.log(JSON.stringify({engine,scenario,results,retry,after,ledger,wallet}))
 if(after[0]!==10008||new Set(after[1]).size!==2||after[1].length!==2||after[2]!==2||ledger[0][0]!=='attempt:test-a'||ledger[1][0]!=='attempt:test-b'||ledger[2][2]!==true||ledger[2][1]!==2||retry!=='returned'||results[0]!=='returned'||(['serial','simultaneous','same'].includes(scenario)&&results.some(r=>r!=='returned')))process.exitCode=1
 await q.context().close()
 }
}finally{await b.close();srv.close()}
