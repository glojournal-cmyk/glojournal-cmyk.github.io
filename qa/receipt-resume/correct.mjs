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
try{
for(let cycle=0;cycle<+cycles;cycle++){
 const c=await b.newContext({timezoneId:'Europe/London',hasTouch:true,serviceWorkers:'block',viewport:{width:1194,height:834}})
 await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage()
 await p.clock.setFixedTime(new Date('2026-12-15T12:00Z'))
 p.setDefaultTimeout(35000)
 p.on('pageerror',e=>console.log('PAGE',e.message.slice(0,142)))
 await p.addInitScript(n=>{
  const rand=Math.random
  Math.random=function(){return (new Error().stack||'').includes('study._subject.practise-y8fix-20260920.js')?0.3818201:rand()}
  if(n>0&&!localStorage.getItem('lux-scholar-garden-v1')&&location.pathname==='/'){
    const s={version:10,state:{year:9,today:'2026-12-15',daily:[],dailyLog:{},topicStats:{},seenCorrect:{},reviews:{}}}
    s.state.formalAttemptLog=Array.from({length:n},(_,i)=>({attemptId:'e'+i,questionId:'q'+i,correct:i%3!==0,day:'2026-11-30',dailyTaskId:'y8-standard-a',at:'2026-11-30T12:00:00Z',subject:'biology',formal:true}))
    s.state.xp=10000
    localStorage.setItem('lux-scholar-garden-v1',JSON.stringify(s))
  }
  let rec=null
  const now=()=>performance.now()
  const current=()=>[...document.querySelectorAll('article[data-question],.lux-practice-view [data-question-id]')].find(x=>x.offsetWidth&&!x.hidden)
  const id=x=>x?.dataset.question||x?.dataset.questionId
  function track(r,step,before){
   let frames=0
   const tick=()=>{
    if(rec!==r)return
    const x=current()
    let ok
    if(step==='submit')ok=x?.matches('article[data-question]')?x.querySelector('.solution')?.offsetWidth&&document.querySelector('#next')?.offsetWidth:document.body.innerText.includes('Well done!')
    if(step==='next')ok=x&&id(x)!==before&&x.querySelector('input:enabled,textarea:enabled,button:enabled')&&[...x.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth)
    if(step==='finish')ok=document.querySelector('#progress')? /9\/10 correct|Recovery completed/.test(document.querySelector('#progress').innerText):__luxStore.getState().publisherLast?.startsWith('finish:')&&!localStorage.getItem('sg-v2-publishing')
    if(ok&&frames++){r.paint=Math.round(now()-r.start);return}
    if(!ok)frames=0
    requestAnimationFrame(tick)
   };requestAnimationFrame(tick)
  }
  function count(k,size=0,ms=0){
   if(!rec)return
   let row=rec.cost[k]??=[0,0,0];row[0]++;row[1]+=size;row[2]+=Math.round(ms*10)/10
  }
  for(const [obj,key] of [[JSON,'parse'],[JSON,'stringify'],[Storage.prototype,'getItem'],[Storage.prototype,'setItem']]){
   const fn=obj[key]
   obj[key]=function(...args){
    if(!rec)return fn.apply(this,args)
    const at=now(),x=fn.apply(this,args),bytes=(key==='parse'?args[0]:key==='setItem'?args[1]:x)?.length||0
    if(bytes>50000)count(key,bytes,now()-at)
    return x
   }
  }
  const tx=IDBDatabase.prototype.transaction
  IDBDatabase.prototype.transaction=function(...a){
   const t=tx.apply(this,a)
   if(rec){const s=rec,start=now();for(const e of ['complete','abort'])t.addEventListener(e,()=>{if(rec===s)s.tx.push([this.name,a[1]||'readonly',e,Math.round(now()-start),Math.round(now()-s.start)])})}
   return t
  }
  const all=IDBObjectStore.prototype.getAll
  IDBObjectStore.prototype.getAll=function(...a){count('getAll:'+this.name+':'+(a[0]?'scope':'full'));return all.apply(this,a)}
  window.arm=step=>{rec=null;document.addEventListener('pointerdown',()=>{rec={start:now(),cost:{},tx:[],requests:performance.getEntriesByType('resource').length};track(rec,step,id(current()))},{once:true,capture:true})}
  window.end=async()=>{
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   if(!rec)throw Error('tap not witnessed')
   const v=rec;rec=null;v.ms=Math.round(now()-v.start);v.requests=performance.getEntriesByType('resource').length-v.requests;return v
  }
 },+N)
 const goto=async()=>{await p.goto(base+'/',{waitUntil:'networkidle'});await p.waitForFunction(()=>window.__luxStore?.getState()?.daily?.length===11)}
 const arm=async (btn,step="submit")=>{await btn.waitFor();await p.evaluate(s=>arm(s),step);await btn.tap()}
 const end=()=>p.evaluate(()=>end())
 try{
 await goto()
 console.log('READY',await p.evaluate(()=>[__luxStore.getState().today,__luxStore.getState().formalAttemptLog.length]))
 const mode=process.argv[5]
 await p.locator('.rpg-quests-live').waitFor()
 await p.locator('[data-daily-quest]').filter({hasText:new RegExp(mode+'.*Vocab','i')}).first().tap()
 const card=p.locator('.lux-practice-view [data-question-id]').first()
 const outcome=()=>p.evaluate(mode=>{
 const s=__luxStore.getState(),rows=s.formalAttemptLog.filter(r=>r.subject===mode)
 const t=s.daily.find(x=>x.id===mode+'-vocab')
 return {wrong:rows.filter(x=>!x.correct).map(x=>x.attemptId),distinct:new Set(rows.map(x=>x.attemptId)).size,count:rows.length,progress:t.progress,done:!!t.done,xp:s.xp,rev:s.publisherRev}
 },mode)
 let first,original
 for(let i=0;i<35;i++){
  await card.waitFor({timeout:9000})
  const qid=await card.getAttribute('data-question-id')
  const q=await p.waitForFunction(id=>window.LuxPracticeDrafts?.entries().flatMap(x=>[...x[1].base||[],...x[1].rr||[]]).find(q=>q.id===id),qid,{timeout:4000}).then(x=>x.jsonValue())
  const wrong=i===0
  if(wrong)original=qid
  if(q.format==='mc_single'){
    const choice=wrong?(await card.getByRole('button').allTextContents()).find(x=>x.trim()&&!q.answer.accepted.includes(x.trim())&&!/hint|help|listen/i.test(x)):q.answer.accepted[0]
    await arm(card.getByRole('button',{name:choice,exact:true}))
  }else{
    await card.locator('input:not([type=hidden]),textarea').first().fill(wrong?'zz-test-incorrect':q.answer.accepted[0])
    await arm(card.getByRole('button',{name:/^(Submit|Check answer)$/i}).first())
  }
  const next=p.getByRole('button',{name:/^(View result[s]?|Finish|Save & continue Daily|Next question|Continue)$/i}).first()
  await next.waitFor({timeout:11000})
  const feedback=await end()
  const snap=await outcome()
  if(wrong){first=snap.wrong;assert.equal(first.length,1)}
  assert.deepEqual(snap.wrong,first)
  const done=/finish|result/i.test(await next.innerText())
  console.log(JSON.stringify({i,qid,original,ms:feedback.ms,snap,done}))
  const more=/Save .*continue Daily/i.test(await next.innerText())
  await next.tap()
  if(more){await p.waitForURL(u=>u.searchParams.has('redo'),{timeout:13000});await p.waitForLoadState('networkidle');continue}
  if(done){
   await p.waitForFunction(()=>__luxStore.getState().publisherLast?.startsWith('finish:')&&!localStorage.getItem('sg-v2-publishing'),null,{timeout:12000})
   break
  }
  await p.waitForFunction(id=>{const x=document.querySelector('.lux-practice-view [data-question-id]');return x&&x.dataset.questionId!==id},qid,{timeout:9000})
 }
 await goto()
 const proof=await outcome()
 console.log('END',engine,mode,proof)
 assert.deepEqual(proof.wrong,first);assert.equal(proof.distinct,proof.count);assert.equal(proof.done,true)
 }catch(e){console.error('FAIL',e.message.slice(0,165),(await p.locator('body').innerText().catch(()=>'-')).slice(-185));process.exitCode=1;break}
 finally{await c.close()}
}
}finally{await b.close()}
