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
const cases=['normal','overlap','quota','interrupt','lost-ack']
try{for(const name of cases){ const wait=0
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

 const go=async fault=>p.evaluate(async fault=>{
  const ls=localStorage, K='lux-scholar-garden-v1', P='sg-v2-publishing', S=K+'-compact-safety-v1'
  const get=Storage.prototype.getItem,set=Storage.prototype.setItem,raw=k=>get.call(ls,k)
  let fired=false,prevented=false,armed=false
  const delayed=function(k,v){
   if(k===P&&v.length>200)armed=true
   if((fault==='quota'||fault==='interrupt')&&k===S&&raw(P)?.length>200){
    fired=true;throw new DOMException('capacity','QuotaExceededError')
   }
   return set.call(this,k,v)
  }
  const release='a168202701010001'
  window.__luxArchiveReleaseGate={token:release,get,set:delayed,remove:Storage.prototype.removeItem,clear:Storage.prototype.clear}
  const script=document.createElement('script')
  script.src='/assets/primary-progress-compact-20261226.js?runtime='+release
  await new Promise((ok,no)=>{script.onload=ok;script.onerror=no;document.head.append(script)})
  const api=__luxPrimaryProgressCodec
  let err=null
  try{await api.ready}catch(e){return {error:e.name+':'+e.message,blocked:!!document.querySelector('#lux-history-retry'),pending:!!raw(P)}}
  const state=()=>JSON.parse(ls.getItem(K)).state
  if(fault&&location.search!=='?reload'){
   const prior=state()
   let model
   const store={setState(x){model=x},persist:{batch(fn){const result=fn();ls.setItem(K,JSON.stringify({version:10,state:model}));return result}}}
   const original=IDBDatabase.prototype.transaction
   IDBDatabase.prototype.transaction=function(t,mode,...rest){
    if(armed&&!fired&&mode==='readwrite'&&this.name==='lux-scholar-answer-evidence-v1'){
     if(fault==='overlap'){
      fired=true
      try{api.commitProjection('daily-sync',prior,()=>ls.setItem(K,JSON.stringify({version:10,state:{...prior,dailyLog:{'2027-01-01':{tasks:[]}}}})))}catch{prevented=true}
     }
     if(fault==='lost-ack'){fired=true;throw Error('synthetic stop')}
    }
    return original.call(this,t,mode,...rest)
   }
   try{
    await api.publishAward('attempt:due1',['due1','french',true,null,null,'due-review'],store,()=>{
     model.xp+=4
     model.formalAttemptLog=[...model.formalAttemptLog,{attemptId:'due1',questionId:'due1',dailyTaskId:'due-review',subject:'french',correct:true}]
     return true
    })
   }catch(e){err=e.name+':'+e.message}
  }
  return {error:err,blocked:false,fired,prevented,n:state().formalAttemptLog.length,xp:state().xp,pending:!!raw(P),matching:raw(K)===raw(S)}
 },fault)
 const first=await go(name)
 await p.goto(base+'/boot?reload')
 const second=await go(name==='quota'?'quota':null)
 console.log(JSON.stringify({engine,name,first,second}))
 }finally{await c.close()}
}
}finally{await b.close()}
