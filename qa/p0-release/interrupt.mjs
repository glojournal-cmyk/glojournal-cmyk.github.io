import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
const [engine,N,cycles,subject,variant]=process.argv.slice(2)
const root=path.resolve(variant==='legacy'?process.env.LEGACY:process.env.SITE)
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
srv.unref()
const base=url
assert.equal(new URL(base).hostname,'127.0.0.1')
const b=await ({chromium,webkit}[engine]).launch({executablePath:process.env['QA_'+engine.toUpperCase()]})
const codec=fs.readFileSync(path.join(root,'assets/primary-progress-compact-20261226.js'),'utf8')
const cases=['idb-once','idb-stop','safety-stop','pressure','restore-epoch']
try{
 for(const mode of cases){
 const c=await b.newContext({serviceWorkers:'block'})
 await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 const p=await c.newPage()
 await p.goto(base+'/__qa')
 await p.evaluate(({mode,codec})=>{
  const K='lux-scholar-garden-v1', S=K+'-compact-safety-v1', I='sg-v2-publishing'
  const data={version:10,state:{xp:9239,mp:147,unlockedScenes:['test'],formalAttemptLog:Array.from({length:3565},(_,i)=>({attemptId:'rc'+i,questionId:'test'+i%2237,at:'2026-10-01T12:00:00Z',correct:i>=912,day:'2026-10-01',notes:'question history '+i+' '.repeat(407)}))}}
  window.initial=JSON.stringify(data)
  if(mode==='pressure'){
   const fake={};Function('globalThis',codec)(fake)
   const raw=fake.__luxPrimaryProgressCodec.pack(initial)
   localStorage.setItem(K,raw);localStorage.setItem(S,raw)
  }else localStorage.setItem(K,initial)
  const write=Storage.prototype.setItem,read=Storage.prototype.getItem
  window.phys=k=>read.call(localStorage,k)
  window.tally={markers:0,aborts:0}
  const put=IDBObjectStore.prototype.put
  IDBObjectStore.prototype.put=function(value,key){
    const r=put.apply(this,arguments)
    if(key==='publisher-head:1'&&this.name==='control'&&(mode==='idb-stop'||mode==='idb-once'&&!tally.aborts)){
     ++tally.aborts;this.transaction.abort()
    }
    return r
  }
  Storage.prototype.setItem=function(k,v){
    if(k===I){
     ++tally.markers
     if(mode==='full')throw new DOMException('test exhaustion','QuotaExceededError')
     if(mode==='marker-stop'&&tally.markers===1){write.call(this,k,v);throw Error('simulated interruption before prepare')}
    }
    if(k===S&&mode==='safety-stop'&&phys(I))throw Error('simulated interruption after decision')
    return write.call(this,k,v)
  }
  window.K=K;window.S=S;window.I=I
 },{mode,codec})
 await p.addScriptTag({content:codec})
 const result=await p.evaluate(async mode=>{
  const cc=__luxPrimaryProgressCodec
  await cc.ready
  const api=await import('/assets/first-answer-store-v2.js')
  await api.ensure()
  if(mode==='archive')await cc.archiveNow()
  if(mode==='migration')localStorage.setItem('sg-v2-frozen','test')
  if(mode==='mixed-safety')localStorage.setItem(S,cc.pack(JSON.stringify({state:{xp:10001}})))
  if(mode==='restore-epoch')localStorage.setItem('lux-restore-generation-v1','synthetic-new-epoch')
  if(mode==='pressure'){
   for(const size of [131072,8192,1024]){
    for(let i=0;i<150;i++)try{localStorage.setItem('qa-fill-'+size+'-'+i,'z'.repeat(size))}catch{break}
   }
  }
  const before=phys(K)
  const s={persist:{batch:f=>f()},setState:v=>s.data=v}
  let ok=false,error=null
  const run=()=>cc.publishAward('attempt:p0-test',['q1','french',true],s,()=>{
   const now=JSON.parse(localStorage.getItem(K))
   now.state.xp++;now.state.publisherRev=s.data.publisherRev;now.state.publisherLast=s.data.publisherLast
   localStorage.setItem(K,JSON.stringify(now))
   return 1
  })
  try{await run();ok=true;await run()}catch(e){error=e.name+':'+e.message}
  const logical=mode==='mixed-safety'?phys(K):localStorage.getItem(K)
  return {mode,ok,error,raw:before.length,after:phys(K).length,archived:cc.archiveInfo().archived,marker:!!phys(I),aborts:tally.aborts,marks:tally.markers,xp:JSON.parse(logical).state.xp,history:JSON.stringify(JSON.parse(logical).state.formalAttemptLog)===JSON.stringify(JSON.parse(initial).state.formalAttemptLog),same:before===phys(K)}
 },mode)
 console.log(JSON.stringify(result))
 assert.equal(result.ok,mode==='idb-once')
 assert.equal(result.history,true)
 if(mode.startsWith('idb-'))assert(result.aborts>0)
 if(mode==='restore-epoch')assert(result.same&&!result.marker)
 if(result.ok)assert(result.xp===9240&&!result.marker)
 if(mode==='pressure')assert(!result.ok&&!result.marker&&result.xp===9239)
 if(mode.endsWith('-stop')){
  assert(result.marker&&!result.ok)
  await p.reload()
  await p.addScriptTag({content:codec})
  const final=await p.evaluate(async()=>{
   await __luxPrimaryProgressCodec.ready
   const s=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state
   return [s.xp,s.formalAttemptLog.length,new Set(s.formalAttemptLog.map(z=>z.attemptId)).size,s.unlockedScenes,localStorage.getItem('sg-v2-publishing')]
  })
  assert.deepEqual(final,[9240,3565,3565,['test'],null])
  console.log('RECOVERED',mode)
 }
 await c.close()
 }
}finally{await b.close();srv.close()}
