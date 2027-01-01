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
 const scenario='linked publisher fixture, NOT UI entitlement'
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

 await ready(p);await ready(q)

 const first=await project(p,'a')
 const second=await project(p,'b')
 console.log({first,second})
 await p.reload({waitUntil:'networkidle'})
 const grant=page=>page.evaluate(()=>__luxPrimaryProgressCodec.walletCommit('qa-owl',{points:5,secret:'fox'},()=>{
    const k='lux-pet-companion-v1',w=JSON.parse(localStorage.getItem(k))
    w.masteryPoints+=5; w.mpLedger.fox={amount:5}; w.unlockedSecrets.fox=true
    localStorage.setItem(k,JSON.stringify(w));return 'verified'
 }))
 assert.equal(await grant(p),'verified')
 assert.equal(await grant(q),'verified')
 await p.reload({waitUntil:'networkidle'})
 const expectedWallet={masteryPoints:42,mpLedger:{earned:{amount:37},fox:{amount:5}},petLevels:{owl:2},unlockedSecrets:{owl:true,fox:true}}
 const wallet=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('lux-pet-companion-v1')))
 assert.deepEqual(await wallet(p),expectedWallet)
 const result=await p.evaluate(async()=>{
  const state=__luxStore.getState()
  const loader=await import('/assets/latest-30-day-export-20261023.js?runtime='+__luxPrimaryProgressCodec.release);const pub=JSON.parse(await loader.prepareLatest30DayExport(()=>__luxStore.getState(),()=>__luxStore.getState().exportProgress()))
  const mod=await import('/assets/permanent-progress-protection-20261206.js?runtime='+__luxPrimaryProgressCodec.release)
  const native=await mod.captureFullProgress(); window.testBackup=pub
  const api=await import('/assets/first-answer-store-v2.js')
  const db=await api.openEvidence(),tx=db.transaction('control'),control=tx.objectStore('control')
  const keys=control.getAllKeys(IDBKeyRange.bound('award:','award:\uffff'))
  await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
  const backed=x=>keys.result.map(k=>[k,x.publisher?.entries?.some(e=>e.id===k.substring(6))===true])
  return {awardIDs:keys.result,raw:backed(pub),native:backed(native),rev:native.state.publisherRev,xp:native.state.xp,journalFields:Object.keys(native.journals['lux-scholar-answer-evidence-v1'])}
 })
 console.log(JSON.stringify(result))
 assert.deepEqual(result.awardIDs,['award:attempt:test-a','award:attempt:test-b','award:wallet:qa-owl'])
 assert.equal(result.xp,10008)
 assert.ok(result.native.every(x=>x[1])&&result.raw.every(x=>x[1]),'Missing durable award identifier(s)')
 const backup=await p.evaluate(()=>window.testBackup)
 const dest=await fresh()
 await ready(dest)
 const restore=(page,data)=>page.evaluate(d=>__luxStore.getState().importProgress(JSON.stringify(d)),data)
 const tampered=structuredClone(backup)
 tampered.publisher.entries[0].id=tampered.publisher.entries[1].id
 assert.equal((await restore(dest,tampered)).ok,false)
 const before=await dest.evaluate(()=>JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state.xp)
 await dest.evaluate(()=>{
  const orig=IDBObjectStore.prototype.add
  IDBObjectStore.prototype.add=function(v,k){
   if(this.name==='control'&&k==='award:wallet:qa-owl'){
    window.failAward=true
    throw new DOMException('Injected interrupted suffix','QuotaExceededError')
   }
   return orig.apply(this,arguments)
  }
 })
 const interrupted=await restore(dest,backup)
 const proof=await dest.evaluate(()=>[window.failAward,!!localStorage.getItem('sg-v2-restore-awards')])
 assert.deepEqual(proof,[true,true])
 assert.equal(interrupted.ok,false)
 console.log('interrupted IDB award install: publication blocked',before,interrupted)
 await dest.reload({waitUntil:'networkidle'})
 await dest.waitForFunction(()=>window.__luxStore?.getState().publisherRev===3)
 const resumed=await dest.evaluate(async()=>{
  const m=await import('/assets/first-answer-store-v2.js')
  const proof=await m.awardSnapshot(__luxStore.getState())
  return [proof.entries.map(e=>e.id),localStorage.getItem('sg-v2-restore-awards')]
 })
 assert.deepEqual(resumed,[['attempt:test-a','attempt:test-b','wallet:qa-owl'],null])
 console.log('interrupted suffix recovered',resumed)
 assert.deepEqual(await wallet(dest),expectedWallet)
 assert.equal(await grant(dest),'verified')
 assert.deepEqual(await wallet(dest),expectedWallet)
 console.log('wallet verified after interrupted restore and retry',expectedWallet)
 const installed=await restore(dest,backup)
 console.log('restore',installed)
 assert.ok(installed.ok)
 await dest.reload({waitUntil:'networkidle'})
 const again=await project(dest,'b')
 const after=await read(dest)
 console.log({again,after})
 assert.equal(again,'returned')
 assert.equal(after[0],10008);assert.equal(after[1].length,2)
 const expected=await p.evaluate(()=>JSON.parse(localStorage.getItem('lux-pet-companion-v1')))
 assert.deepEqual(await dest.evaluate(()=>JSON.parse(localStorage.getItem('lux-pet-companion-v1'))),expected)
 assert.equal(await project(dest,'c'),'returned')
 assert.equal((await restore(dest,backup)).ok,false)
 assert.equal((await read(dest))[0],10012)
 console.log('restored and replayed once; tampered sequence and stale source refused',engine)
 await dest.context().close()
 await p.context().close()
}finally{await b.close();srv.close()}
