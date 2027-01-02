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
 await p.clock.setFixedTime(new Date('2027-01-05T12:00Z'))
 p.setDefaultTimeout(35000)
 p.on('pageerror',e=>console.log('PAGE',e.message.slice(0,142)))
 await p.addInitScript(n=>{
  const rand=Math.random
  Math.random=function(){return (new Error().stack||'').includes('study._subject.practise-y8fix-20260920.js')?0.3818201:rand()}
  if(n>0&&!localStorage.getItem('lux-scholar-garden-v1')&&location.pathname==='/'){
    const s={version:10,state:{year:9,today:'2027-01-05',daily:[],dailyLog:{},topicStats:{},seenCorrect:{},reviews:{}}}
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
 const prev='2027-01-05'
 await p.clock.setFixedTime(new Date('2027-01-06T12:00Z'))
 await goto()
 for(const mode of ['daily','recovery']){
  if(mode==='daily')await p.locator('[data-daily-quest]').filter({hasText:/Higher Maths/i}).first().tap()
  else{
   await p.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).tap()
   await p.locator('#lux-recovery-date').selectOption(prev)
   await p.locator('#lux-recovery-quests .lux-recovery-item').filter({hasText:/maths/i}).first().getByRole('button',{name:/Prepare or continue/}).tap()
  }
  const card=p.locator('article[data-question]:visible').first(),next=p.locator('#next'),seen=new Set()
  for(let i=0;i<10;i++){
   await card.waitFor()
   const q=await card.getAttribute('data-question'),correct=await card.getAttribute('data-correct')
   assert(!seen.has(q));seen.add(q)
   const wrong=i===3,choice=wrong?(correct==='A'?'B':'A'):correct
   const geometry=await card.evaluate(c=>{
    const choices=[...c.querySelectorAll('[data-choice]')],nav=document.querySelector('#sg-material-rail')
    const floor=nav.getBoundingClientRect().top
    return [scrollY,choices.length,choices.filter(a=>{const r=a.getBoundingClientRect();return r.top<0||r.bottom>floor||!a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).length,Math.round(c.querySelector('h2').getBoundingClientRect().top),Math.round(choices.at(-1).getBoundingClientRect().bottom-floor)]
   })
   console.log('GEOM',mode,i,JSON.stringify(geometry));assert.equal(geometry[1],6);assert.equal(geometry[2],0,'An option is below the rail or not hittable')
   if(geometry[2]||!i||i===8)await p.screenshot({path:'../g-'+engine+'-'+mode+i+'.jpg'})
   await arm(card.locator('[data-choice="'+choice+'"]'))
   await card.locator('.solution:visible').waitFor()
   await next.waitFor()
   const submit=await end()
   if(i===0)await p.screenshot({path:'../marked-'+engine+'-'+mode+'.jpg'})
   await arm(next,i===9?"finish":"next")
   if(i<9)await p.waitForFunction(q=>{const x=[...document.querySelectorAll('article[data-question]')].find(e=>e.offsetWidth&&!e.hidden)
    return x&&x.dataset.question!==q&&x.querySelector('[data-choice]:enabled')&&[...x.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth>0)},q,{polling:'raf'})
   else await p.locator('#progress').filter({hasText:mode==='daily'?/9\/10 correct/:/Recovery completed/}).waitFor()
   const advance=await end()
   console.log(JSON.stringify({engine,N,cycle,mode,i,q,wrong,submit,advance,retries:0}))
  }
  await goto()
 }
 const probe=()=>p.evaluate(d=>{const s=__luxStore.getState();return [!!window.__luxAppReady,s.formalAttemptLog.length,s.dailyLog[d].tasks.find(t=>t.id==='maths-daily').done,s.xp]},prev)
 console.log('FIRST',await probe())
 await p.waitForFunction(d=>{const s=__luxStore.getState();return !!window.__luxAppReady&&s.dailyLog[d].tasks.find(t=>t.id==='maths-daily').done===true},prev)
 console.log('READY',await probe())
 const proof=await p.evaluate(prev=>{const s=__luxStore.getState(),rows=s.formalAttemptLog||[]
 return {count:rows.length,unique:new Set(rows.map(r=>r.attemptId)).size,done:s.daily.find(x=>x.id==='maths-daily')?.done,recovered:s.dailyLog[prev].tasks.find(x=>x.id==='maths-daily')?.done,wrong:rows.filter(x=>!x.correct&&x.subject==='maths').length}},prev)
 console.log('END',JSON.stringify(proof));assert.equal(proof.count,Number(N)+20);assert.equal(proof.unique,proof.count);assert(proof.done&&proof.recovered);assert.equal(proof.wrong,2)
 const settled=await probe()
 await p.reload({waitUntil:'networkidle'})
 await p.waitForFunction(d=>__luxStore.getState().dailyLog[d]?.tasks.find(t=>t.id==='maths-daily')?.done,prev)
 assert.deepEqual(await probe(),settled)
 console.log('REOPEN_OK',await probe())
 }catch(e){console.error('FAIL',e.message.slice(0,165),(await p.locator('body').innerText().catch(()=>'-')).slice(-185));process.exitCode=1;break}
 finally{await c.close()}
}
}finally{await b.close()}
