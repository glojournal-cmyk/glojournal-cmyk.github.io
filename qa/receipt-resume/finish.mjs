import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
const root=path.resolve(process.env.SITE||'.')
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
async function run(engine,subject){
 const n=engine.name()+'-'+subject,b=await engine.launch({headless:true}),ctx=await b.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London'}),p=await ctx.newPage()
 const log=console.log,concepts=new Set(),years=[]
 await ctx.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort())
 p.setDefaultTimeout(30000)
 const version=()=>p.evaluate(sub=>window.__luxStore.getState().daily.find(t=>t.id===sub+"-vocab").eligibilityVersion,subject)
 const progress=()=>p.evaluate(sub=>{const s=window.__luxStore.getState(),t=s.daily.find(x=>x.id===sub+'-vocab');return [t.progress,t.done,s.formalAttemptLog?.length]},subject)
 try{
 log('start',b.version(),new Date())
 await p.clock.setFixedTime(new Date('2026-12-15T12:00:00Z'))
 await p.goto(base,{waitUntil:'networkidle'})
 const panel=p.locator('.rpg-quests-live'),row=panel.locator('[data-daily-quest]').filter({hasText:new RegExp(subject+'.*vocab','i')}).first()
 await row.waitFor()
 const scroll=()=>panel.evaluate(x=>[x.scrollTop,x.scrollHeight,x.clientHeight,x.querySelectorAll('[data-daily-quest]').length])
 assert.equal((await scroll())[3],11)
 await panel.hover();await p.mouse.wheel(0,1400);await p.waitForTimeout(650);log('after',await scroll())
 await p.mouse.wheel(0,-1400);await p.waitForTimeout(650)
 log('task',await row.innerText())
 await row.tap()
 const card=p.locator('.lux-practice-view [data-question-id]').first()
 for(let j=1;j<=30;j++){
 await card.waitFor()
 const id=await card.getAttribute('data-question-id')
 const q=await p.waitForFunction(id=>window.LuxPracticeDrafts?.entries().flatMap(x=>x[1].base||[]).find(q=>q.id===id),id).then(x=>x.jsonValue())
 assert.ok(q._vocabConcept);concepts.add(q._vocabConcept);years.push(q._dailyYear9?9:8)
 const start=Date.now(),a=q.answer.accepted[0]
 if(q.format==='mc_single')await card.getByRole('button',{name:a,exact:true}).tap()
 else{await card.locator('input:not([type=hidden]),textarea').first().fill(a);await card.getByRole('button',{name:/^(Submit|Check answer)$/i}).tap()}
 await p.getByText('Well done!',{exact:true}).waitFor()
 const marked=Date.now();if(j===29||j===30){log('accepted',j,await progress(),(await p.locator('body').innerText()).slice(-240))}
 if(j<30){
 await p.getByRole('button',{name:/^(Next question|Continue)$/i}).first().tap()
 await p.waitForFunction(id=>{const q=document.querySelector('.lux-practice-view [data-question-id]');return q&&q.dataset.questionId!==id},id)
 console.log('sample',j,marked-start,Date.now()-marked);if(j===29){const following=await card.getAttribute('data-question-id');await p.reload({waitUntil:'networkidle'});await card.waitFor();assert.equal(await card.getAttribute('data-question-id'),following);assert.deepEqual(await progress(),[29,false,29])}
 }else{const done=p.getByRole('button',{name:/^(View result[s]?|Finish|Next question|Continue)$/i}).first();await done.waitFor()
 await p.evaluate(()=>{
  const put=IDBObjectStore.prototype.put
  IDBObjectStore.prototype.put=function(v,k){
   if(k==='publisher-head:1'&&v?.prepare&&v.id.startsWith('finish:')){
    this.transaction.oncomplete=()=>{window.pendingFinish=v.id}
   }
   return put.apply(this,arguments)
  }
 })
 await done.tap()
 await p.waitForFunction(()=>window.pendingFinish)
 const id=await p.evaluate(()=>pendingFinish)
 assert.equal(JSON.parse(id.slice(7))[3].length,30)
 assert.equal(await p.getByText(/Scholar XP updated/).count(),0)
 const outcome=async()=>p.evaluate(async id=>{
   const db=await (await import('/assets/first-answer-store-v2.js')).openEvidence()
   const tx=db.transaction('control'),c=tx.objectStore('control'),keys=c.getAllKeys(IDBKeyRange.bound('award:','award;')),head=c.get('publisher-head:1'),v=c.get('award:'+id)
   await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
   const state=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state
   return [state.xp,keys.result.length,head.result.done,head.result.rev,v.result?.rev,JSON.parse(localStorage.getItem('lux-pet-companion-v1')||'{}').masteryPoints??0]
 },id)
 await p.goto(base,{waitUntil:'networkidle'})
 await p.waitForFunction(()=>window.__luxStore?.getState()?.daily?.length===11)
 const published=await outcome()
 console.log('reopened Finish',published)
 assert.equal(published[1],31)
 assert.equal(published[2],true)
 assert.equal(published[3],published[4])
 await p.reload({waitUntil:'networkidle'})
 assert.deepEqual(await outcome(),published)
 console.log('finish interruption, thirty attempt proofs, one finish effect')
 assert.deepEqual(await progress(),[30,true,30]);assert.equal(concepts.size,30);if(await version()===1){assert.equal(new Set([...concepts].map(x=>x.replace(/-y[789]-vocab-/,'-vocab-'))).size,30);assert.equal(years.length,30)}else assert.equal(years.filter(y=>y===9).length,10);log('DAILY_30_PASS',n)}
 }
 }finally{await b.close()}
}
await run(process.argv[2]==='chromium'?chromium:webkit,process.argv[3]||'latin')
