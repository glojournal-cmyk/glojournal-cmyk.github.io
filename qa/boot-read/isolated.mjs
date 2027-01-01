import {webkit,chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
const base='https://garden-study-cc83b38-6b20.glo-journal.workers.dev'
const root=path.resolve(process.env.PACKAGE||'cfbuild/public')
const orig=fs.readFileSync(root+'/assets/first-answer-store-v2.js','utf8').replace('https://scholars-garden-study-6b20.vercel.app',base)
const candidate=orig.replace("const e=Error('unknown commit');stop(e);no(e)","const e=Error('unknown commit');if(mode==='readonly')e.code='evidence-read-timeout';stop(e);no(e)").replace("if(delay===400||e?.message!=='open timeout')throw e","if(delay===400||(e?.message!=='open timeout'&&!(initial&&e?.code==='evidence-read-timeout')))throw e")
assert.ok(candidate.includes("if(mode==='readonly')e.code=")&&candidate.includes("initial&&e?.code"))
const engine=process.argv[2]||'webkit'
const b=await ({webkit,chromium}[engine]).launch()
const cases=[['clean',0,true],['baseline',2350,false],['transient',2350,true],['longer',4050,true],['persistent',8000,false],['mismatch',0,false],['missing',0,false],['busy',0,false],['epoch',0,false],['delay-mismatch',2350,false]]
try{
for(const [name,wait,pass] of cases){
 const c=await b.newContext({serviceWorkers:'block',hasTouch:true,timezoneId:'Europe/London'})
 try{
 await c.route('**/*',async route=>{
  const u=new URL(route.request().url())
  if(u.origin!==base||route.request().method()!=='GET')return route.abort()
  if(u.pathname==='/seed'||u.pathname==='/boot')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Isolated</title>'})
  if(u.pathname==='/assets/first-answer-store-v2.js')return route.fulfill({contentType:'text/javascript',body:name==='baseline'?orig:candidate})
  const f=path.resolve(root,'.'+u.pathname)
  if(!f.startsWith(root+'/assets/')||!fs.existsSync(f))return route.abort()
  return route.fulfill({path:f})
 })
 const p=await c.newPage();await p.goto(base+'/seed')
 await p.evaluate(code=>{const ctx={};new Function('globalThis',code)(ctx);window.probeCodec=ctx.__luxPrimaryProgressCodec},fs.readFileSync(root+'/assets/primary-progress-compact-20261226.js','utf8'))
 const setup=await p.evaluate(async name=>{
  const request=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})
  const open=async(n,v,stores)=>{const q=indexedDB.open(n,v);q.onupgradeneeded=()=>stores.forEach(k=>q.result.createObjectStore(k));return request(q)}
  const done=t=>new Promise((ok,no)=>{t.oncomplete=ok;t.onabort=()=>no(t.error)})
  const db=await open('lux-scholar-answer-evidence-v1',2,['control','first-answers','activity'])
  let tx=db.transaction(['control','first-answers'],'readwrite')
  tx.objectStore('control').put({generation:'test',phase:'active',schema:2},'activation')
  tx.objectStore('control').put({generation:name.endsWith('mismatch')?'bad':'test',state:name==='busy'?'busy':'idle'},'maintenance')
  tx.objectStore('first-answers').put({id:'q0',correct:false},'q0')
  await done(tx);db.close()
  const db2=await open('lux-scholar-formal-history-v1',1,['rows','orders'])
  const all=Array.from({length:3600},(_,i)=>({attemptId:'a'+i,questionId:'id'+i,subject:'latin',correct:i%2===1}))
  const old=all.slice(0,2600)
  tx=db2.transaction(['rows','orders'],'readwrite')
  tx.objectStore('orders').put({id:'order',ids:old.map(a=>a.attemptId)},'order')
  for(const entry of old)if(name!=='missing'||entry.attemptId!=='a40')tx.objectStore('rows').put({entry,id:entry.attemptId},entry.attemptId)
  await done(tx);db2.close()
  const rec={version:10,state:{xp:11111,formalAttemptLog:all.slice(old.length),daily:[],reviews:{review:{due:1}}}}
  Object.assign(localStorage,{'sg-v2-active':'test','sg-v2-bound-epoch':JSON.stringify(name==='epoch'?'other':'gen'),'lux-restore-generation-v1':'gen','sg-study-entry-1':'confirmed','lux-pet-companion-v1':'{"masteryPoints":20}'})
  return rec
 },name)
 await p.evaluate(rec=>{
  const raw=window.probeCodec.pack(JSON.stringify({archiveId:'order',record:rec})).replace('LUX-PROGRESS-LZW1:','LUX-PROGRESS-LZW1:H1:')
  localStorage.setItem('lux-scholar-garden-v1',raw);localStorage.setItem('lux-scholar-garden-v1-compact-safety-v1',raw)
 },setup)
 await p.goto(base+'/boot')
 const result=await p.evaluate(async wait=>{
  const db=await new Promise((ok,no)=>{const q=indexedDB.open('lux-scholar-answer-evidence-v1',2);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})
  const before=JSON.stringify(Object.entries(localStorage).sort()),native=Storage.prototype.getItem,original=IDBDatabase.prototype.transaction
  let reads=0,writes=0,blocked=false
  IDBDatabase.prototype.transaction=function(stores,mode,...args){
   if(mode==='readwrite')writes++
   if(mode==='readonly'&&this.name===db.name&&++reads===1&&wait){
    const t=original.call(db,'control','readwrite'),s=t.objectStore('control'),end=performance.now()+wait
    function next(){s.get('activation').onsuccess=()=>{if(performance.now()<end)next();else blocked=true}}
    next()
   }
   return original.call(this,stores,mode,...args)
  }
  const release='a168202701010001'
  window.__luxArchiveReleaseGate={token:release,get:native,set:Storage.prototype.setItem,remove:Storage.prototype.removeItem,clear:Storage.prototype.clear}
  const s=document.createElement('script')
  s.src='/assets/primary-progress-compact-20261226.js?runtime='+release
  await new Promise((ok,no)=>{s.onload=ok;s.onerror=no;document.head.append(s)})
  let error=null,verified=false
  try{
   await __luxPrimaryProgressCodec.ready
   const v=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state
   verified=v.xp===11111&&v.formalAttemptLog.length===3600&&v.formalAttemptLog.every((a,i)=>a.attemptId==='a'+i&&a.questionId==='id'+i&&a.correct===(i%2===1))&&v.reviews.review.due===1
  }catch(e){error=e.message}
  return {reads,writes,error,verified,alert:!!document.getElementById('lux-history-retry'),same:before===JSON.stringify(Object.keys(localStorage).map(k=>[k,native.call(localStorage,k)]).sort())}
 },wait)
 console.log(name,result)
 assert.equal(result.verified,pass)
 assert.equal(result.alert,!pass)
 assert.ok(result.same&&!result.writes)
 if(['baseline','persistent'].includes(name))assert.equal(result.error,'unknown commit')
 if(name==='persistent')assert.equal(result.reads,3)
 }finally{await c.close()}
}
}finally{await b.close()}
console.log(engine,'PASS',cases.length)