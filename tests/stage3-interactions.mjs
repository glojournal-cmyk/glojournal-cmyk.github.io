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
const b=await (engine==='chromium'?chromium:webkit).launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{})
async function fresh(){
 const c=await b.newContext({hasTouch:true,serviceWorkers:'block',timezoneId:'Europe/London',viewport:{width:1194,height:834}})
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
 await p.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).click()
 await p.locator('#lux-recovery-date').selectOption(date)
 await p.getByRole('button',{name:'Prepare V3 replacement Recovery',exact:true}).click()
 await p.waitForFunction(d=>window.__luxStore.getState().dailyLog?.[d]?.replacementCreatedAt,date)
 const item=p.locator('[data-recovery-task="'+id+'"]')
 await item.getByRole('button',{name:/^Prepare fixed Recovery/}).click()
 const link=item.getByRole('link',{name:/^Continue .+ Recovery/}).first()
 await link.waitFor()
 const recovery=await link.getAttribute('href')
 const template=await p.evaluate(()=>({storage:{...localStorage},runtime:__luxPrimaryProgressCodec.release}))
 console.log('template',template.runtime,daily,recovery)
 await p.context().close()
 for(const n of process.argv.slice(3).map(Number)){
  for(const [route,href] of Object.entries({daily,recovery})){
   const page=await fresh()
   try{
    await page.goto(url+'/__fixture')
    await page.evaluate(()=>window.put=Storage.prototype.setItem)
    await page.addScriptTag({path:root+'/assets/primary-progress-compact-20261226.js'})
    await page.evaluate(async({template,n})=>{
     const codec=__luxPrimaryProgressCodec;await codec.ready
     const key='lux-scholar-garden-v1',id='fixture-'+n,record=JSON.parse(template.storage[key]),ids=[],tail=[];
     const db=await new Promise((ok,no)=>{const r=indexedDB.open('lux-scholar-formal-history-v1',1);r.onupgradeneeded=()=>{for(const k of ['rows','orders'])r.result.createObjectStore(k,{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
     const t=db.transaction(['rows','orders'],'readwrite')
     for(let i=0;i<n;i++){
      const row={attemptId:'e'+i,questionId:'q'+i,correct:i%3!==0,day:'2026-11-30',dailyTaskId:'y8-standard-a',at:'2026-11-30T12:00:00.000Z',subject:'biology',formal:true}
      if(i<n-1000){ids.push(row.attemptId);t.objectStore('rows').add({id:row.attemptId,entry:row})}else tail.push(row)
     }
     t.objectStore('orders').add({id,ids});await new Promise((ok,no)=>{t.oncomplete=ok;t.onabort=()=>no(t.error)});db.close()
     for(const [k,v] of Object.entries(template.storage))if(!k.startsWith(key))put.call(localStorage,k,v)
     record.state.formalAttemptLog=tail;record.state.xp=8100
     const pre='LUX-PROGRESS-LZW1:',raw=pre+'H1:'+codec.pack(JSON.stringify({archiveId:id,record})).slice(pre.length)
     for(const k of [key,key+'-compact-safety-v1'])put.call(localStorage,k,raw)
    },{template,n})
    await page.addInitScript(({n})=>{
     const stats=window.__indexQA={build:[],reuse:0,durations:[],merges:[]}
     const get=WeakMap.prototype.get,set=WeakMap.prototype.set,start=new WeakMap()
     WeakMap.prototype.get=function(key){
      const v=get.call(this,key)
      if(Array.isArray(key)&&key.length>=n){
       if(v?.days&&v?.tasks&&v?.recovered)stats.reuse++
       else set.call(start,key,performance.now())
      }
      return v
     }
     WeakMap.prototype.set=function(key,v){
      if(Array.isArray(key)&&key.length>=n&&v?.days&&v?.tasks&&v?.recovered){
       const t=get.call(start,key)
       stats.build.push({length:key.length,ms:t===undefined?null:performance.now()-t})
      }
      return set.call(this,key,v)
     }
    },{n})
    await page.addInitScript(()=>{
      document.addEventListener('pointerdown',()=>{window.__startTap=performance.now()},true)
    })
    const start=performance.now()
    await page.goto(new URL(href,url).href,{waitUntil:'domcontentloaded'})
    const card=page.locator('[data-question-id]').first()
    const ready=()=>page.waitForFunction(()=>document.querySelector('[data-question-id] :is(button,textarea,input):enabled'))
    const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    await ready();await frame()
    const open=Math.round(performance.now()-start)
    assert.equal(await page.evaluate(()=>__luxPrimaryProgressCodec.release),template.runtime)
    const stats=async()=>page.evaluate(()=>{let x=window.__indexQA;return [x.build.splice(0),x.reuse,x.reuse=0].slice(0,2)})
    const initial=await stats(),rounds=[]
    const startState=await page.evaluate(()=>{const s=__luxStore.getState();return [s.xp,JSON.parse(localStorage.getItem('lux-pet-companion-v1')||'{}').masteryPoints,s.daily.map(t=>[t.id,t.progress,!!t.done])]})
    for(let i=0;i<3;i++){
     const q=await card.getAttribute('data-question-id')
     const fields=card.locator('textarea:visible,input:visible')
     for(const field of await fields.all())await field.fill('12')
     const button=await fields.count()?card.getByRole('button',{name:'Check answer',exact:true}):card.locator('button:enabled').first()
     const advance=page.getByRole('button',{name:/^(Save & Continue|Continue)$/}).first()
     const a=performance.now()
     await button.tap();await advance.waitFor({timeout:12000});await frame()
     const feedback=performance.now()-a,feedbackPage=await page.evaluate(()=>performance.now()-window.__startTap)
     const b=performance.now()
     await advance.tap()
     await page.waitForFunction(q=>{const el=document.querySelector('[data-question-id]');return el&&el.dataset.questionId!==q&&el.querySelector(':is(button,textarea,input):enabled')},q,{timeout:15000})
     await frame()
     const next=performance.now()-b,nextPage=await page.evaluate(()=>performance.now()-window.__startTap)
     const [build,reuse]=await stats()
     const probe=await page.evaluate(async({id,date,today,route})=>{
      const h=__luxStore.getState().formalAttemptLog
      const {historyForTask}=await import('/assets/formal-history-date-index-20261228.js?runtime='+__luxPrimaryProgressCodec.release)
      const d=route==='recovery'?date:today,rec=route==='recovery'
      const expected=h.filter(x=>x.dailyTaskId===id&&(rec?x.recoveryFor===d:x.day===d&&!x.recoveryFor))
      const cold=h.slice(),t0=performance.now()
      const rows=historyForTask(cold,d,id,rec),t1=performance.now()
      let sum=0
      for(let i=0;i<100000;i++)sum+=historyForTask(cold,d,id,rec).length
      const t2=performance.now()
      if(sum!==rows.length*100000||JSON.stringify(rows)!==JSON.stringify(expected))throw Error('index differs from direct selection')
      window.__indexQA.build=[];window.__indexQA.reuse=0
      return {cold:t1-t0,warmUs:(t2-t1)/100,matched:rows.length}
     },{id,date,today,route})
     rounds.push({q,feedbackPage,nextPage,feedback:Math.round(feedback),next:Math.round(next),total:Math.round(feedback+next),build,reuse,...probe})
    }
    const end=await page.evaluate(({id,date,today,route})=>{
     const s=__luxStore.getState(),record=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state
     const rows=record.formalAttemptLog.filter(x=>x.dailyTaskId===id&&(route==='recovery'?x.recoveryFor===date:x.day===today&&!x.recoveryFor))
     return {balance:[s.xp,JSON.parse(localStorage.getItem('lux-pet-companion-v1')||'{}').masteryPoints,s.daily.map(t=>[t.id,t.progress,!!t.done])],ids:rows.map(x=>x.attemptId),count:record.formalAttemptLog.length,archived:__luxPrimaryProgressCodec.archiveInfo().archived}
    },{id,date,today,route})
    assert.deepEqual(rounds.map(r=>r.matched),[1,2,3]);assert.equal(new Set(end.ids).size,3);assert.equal(end.count,n+3)
    if(route==='recovery')assert.deepEqual(end.balance,startState)
    console.log(JSON.stringify({engine,n,route,open,initial,rounds,end,runtime:template.runtime}))
   }catch(e){console.log((await page.locator('body').innerText()).slice(-350));throw e}
   finally{await page.context().close()}
  }
 }
}finally{await b.close();srv.close()}
