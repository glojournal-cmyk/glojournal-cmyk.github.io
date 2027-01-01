import http from 'node:http';import path from 'node:path'
import fs from 'node:fs'
const root=path.resolve(process.env.SITE||'.')
const corpus=new Map()
for(const file of fs.readdirSync(root+'/content/topics').filter(x=>x.endsWith('.json'))){
 for(const q of JSON.parse(fs.readFileSync(root+'/content/topics/'+file)).questions||[])corpus.set(q.id,q)
}
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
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
srv.unref();const base=url
assert.equal(new URL(base).hostname,'127.0.0.1');
const day='2026-12-22', next='2026-12-23';
const ids=['french-vocab','latin-vocab','y8-standard-a','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light','maths-daily'];
let failures=[];
for(const engine of [chromium,webkit].filter(b=>b.name()===(process.argv[2]||'chromium'))){
 const browser=await engine.launch();
 try{
 for(const id of ('latin-vocab').split(',')){
 const context=await browser.newContext({hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
 const p=await context.newPage();p.setDefaultTimeout(30000);
 try{
 let n=0
 await p.addInitScript(()=>{
 window.events=[]
 let logic
 Object.defineProperty(window,'LuxHomeJourneyV2Logic',{configurable:true,get(){return logic},set(x){
  const real=x.homeJourney
  logic={...x,homeJourney(...args){
   if(!window.allowCards){window.suppressed=true;return {ready:false,count:0,total:10,rows:[],next:null}}
   return real(...args)
  }}
 }})
 window.addEventListener('error',e=>window.events.push([e.message,e.filename,e.lineno]))
 window.addEventListener('unhandledrejection',e=>window.events.push(String(e.reason)))
 })
 const home=async()=>{
  ++n
  await p.goto(base,{waitUntil:'networkidle'})
  await p.waitForFunction(()=>window.suppressed&&document.querySelector('.rpg-loading-live')&&window.__luxStore?.getState().daily?.length===11)
  await p.waitForTimeout(1400)
  const before=await p.evaluate(()=>{window.allowCards=true;return JSON.stringify(__luxStore.getState().daily)})
  try{await p.locator('[data-daily-quest]').nth(10).waitFor({timeout:9500})}finally{
   console.log('CHECK',n,await p.evaluate(async()=>{
    const s=window.__luxStore?.getState(),d=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')||'null')?.state
    return [Date.now(),new Date().toISOString(),window.LuxJourney?.day(),s?.today,s?.daily?.length,d?.today,d?.daily?.length,document.querySelectorAll('[data-daily-quest]').length,window.__luxAppReady,window.__luxUnsavedStudyChanges,document.visibilityState,window.__luxStore?.persist.hasHydrated(),window.__luxHistoryArchiveError?.message,window.events,window.LuxHomeJourneyV2Logic?.homeJourney(s,window.LuxJourney,localStorage)?.ready]
   }))
  }
  assert.equal(await p.evaluate(()=>JSON.stringify(__luxStore.getState().daily)),before)
 }
 await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort())
 await context.routeWebSocket('**/*',s=>s.close())
 await p.addInitScript(()=>{
  const put=Storage.prototype.setItem
  Storage.prototype.setItem=function(k,v){
    if(window.armRecovery&&k==='lux-scholar-garden-v1'){
     window.pendingRecovery=true
     throw new DOMException('Synthetic stop before primary projection','QuotaExceededError')
    }
    return put.apply(this,arguments)
  }
 })
 await p.clock.setFixedTime(new Date(day+'T12:00Z'));await home();
 await p.clock.setFixedTime(new Date(next+'T12:00Z'));await home();
 console.log('PAIR PASS')
 }catch(e){console.error('ERR',id,e.message.slice(0,260));failures.push(engine.name()+' '+id+': '+e.message);console.error('RECOVERY_ENTRY_FAIL',engine.name(),id,(await p.locator('body').innerText().catch(()=>'' )).slice(0,3000))}
 finally{await context.close()}
 }
 }finally{await browser.close()}
}
assert.deepEqual(failures,[]);
