import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-30',today='2027-01-05'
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
 const p=await c.newPage();p.setDefaultTimeout(12000)
 await p.clock.setFixedTime(new Date(today+'T12:00Z'))
 p.on('pageerror',e=>console.error('pageerror',e.message.slice(0,115)))
 return p
}
const p=await fresh()
const check=()=>p.evaluate(async()=>{
 await __luxPrimaryProgressCodec.ready
 const s=__luxStore.getState()
 const disk=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')||'{}').state
 return [s.xp,disk?.xp,s.totalXp,disk?.totalXp,s.rewardLedgerByDay&&Object.keys(s.rewardLedgerByDay).length]
})
try {
 await p.goto(url+'/__fixture')
 const fence=await p.evaluate(async()=>{
  const req=(name,n,action)=>new Promise((ok,no)=>{
   let r=indexedDB.open(name,n);r.onupgradeneeded=()=>action(r.result,r.transaction)
   r.onerror=()=>no(r.error);r.onsuccess=()=>{r.result.close();ok()}
  })
  const db='lux-scholar-answer-evidence-v1',ch='lux-checked-sittings-v1',epoch='lux-restore-generation-v1'
  if(localStorage.length||!location.origin.startsWith('http://127.0.0.1:'))throw Error('not a clean synthetic partition')
  localStorage.setItem(epoch,'synth0')
  localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({version:10,state:{xp:10000,year:9,today:'2027-01-05',daily:[],dailyLog:{},topicStats:{},formalAttemptLog:[],reviews:{}}}))
  await req(db,1,d=>d.createObjectStore('marked',{keyPath:'id'}))
  await req(ch,1,d=>{d.createObjectStore('positions');d.createObjectStore('answers')})
  await navigator.locks.request('lux-first-answer-v2-restore',()=>navigator.locks.request('lux-maths-first-answer-fallback-v1',()=>navigator.locks.request('lux-checked-submission-v1',async()=>{
   await req(db,2,(d,t)=>{
    t.objectStore('marked').name='activity';d.createObjectStore('first-answers',{keyPath:'id'})
    const c=d.createObjectStore('control')
    c.put({phase:'evidence-copied',schema:2,generation:'synth1',verifiedCounts:{}},'activation')
    c.put({state:'preparing',generation:'synth1',operationId:'synthetic'},'maintenance')
   })
   await req(ch,2,()=>{})
   localStorage.setItem(epoch,'synth1')
  })))
  return Promise.all([db,ch].map(name=>req(name,1,()=>{}).then(()=>false,e=>e.name)))
 })
 assert.deepEqual(fence,['VersionError','VersionError'])
 console.log('v1 blocked',fence)
 await p.goto(url+'/',{waitUntil:'networkidle'})
 await p.waitForFunction(()=>window.__luxAppReady&&window.__luxStore)
 const before=await check();console.log('before',before)
 console.log('award',await p.evaluate(()=>__luxStore.getState().award('practice_first_correct',{detail:'QA-only synthetic event'})))
 await p.waitForTimeout(900)
 console.log('after',await check())
 await p.reload({waitUntil:'networkidle'});await p.waitForFunction(()=>window.__luxAppReady&&window.__luxStore)
 const reopened=await check();console.log('reopened',reopened);assert.equal(reopened[1],before[1]+4);console.log('UNSAFE: legacy writer bypassed fence')
}finally{await b.close();srv.close()}
