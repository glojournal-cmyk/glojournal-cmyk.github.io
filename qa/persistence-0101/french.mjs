import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const [engine,N,cycles]=process.argv.slice(2),base=process.env.QA_BASE_URL
assert.equal(new URL(base).hostname,'127.0.0.1')
const b=await ({chromium,webkit}[engine]).launch({executablePath:process.env['QA_'+engine.toUpperCase()]})
try{
for(let cycle=0;cycle<+cycles;cycle++){
 const c=await b.newContext({timezoneId:'Europe/London',hasTouch:true,serviceWorkers:'block',viewport:{width:1194,height:834}})
 await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage()
 p.setDefaultTimeout(13000)
 p.on('pageerror',e=>console.log('PAGE',e.message.slice(0,142)))
 await p.addInitScript(n=>{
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
 await p.clock.setFixedTime(new Date('2027-01-05T12:00Z'))
 await goto()
 await p.waitForFunction(()=>window.__luxAppReady===true)
 await p.evaluate(async n=>{
 const state=__luxStore.getState(),record=JSON.parse(state.exportProgress())
 record.state.formalAttemptLog=Array.from({length:n},(_,i)=>({attemptId:'e'+i,questionId:'q'+i,correct:i%3!==0,day:'2026-11-30',dailyTaskId:'y8-standard-a',at:'2026-11-30T12:00:00Z',subject:'biology',formal:true}))
 record.state.xp=10000
 const r=await state.importProgress(JSON.stringify(record));if(!r.ok)throw Error('seed '+r.error)
 },+N)
 await goto()
 await p.waitForFunction(n=>window.__luxAppReady&&__luxStore.getState().formalAttemptLog?.length===n,+N)
 const mode='french'
 await p.locator('[data-daily-quest]').filter({hasText:/French.*Vocab/i}).first().tap()
 const card=p.locator('.lux-practice-view [data-question-id]').first()
 for(let i=0;i<30;i++){
  await card.waitFor()
  const qid=await card.getAttribute('data-question-id')
  const q=await p.waitForFunction(id=>window.LuxPracticeDrafts?.entries().flatMap(x=>x[1].base||[]).find(q=>q.id===id),qid).then(x=>x.jsonValue())
  const a=q.answer.accepted[0]
  if(q.format==='mc_single')await arm(card.getByRole('button',{name:a,exact:true}))
  else{await card.locator('input:not([type=hidden]),textarea').first().fill(a);await arm(card.getByRole('button',{name:/^(Submit|Check answer)$/i}).first())}
  await p.getByText('Well done!',{exact:true}).waitFor()
  const submit=await end()
  await arm(p.getByRole('button',{name:/^(View result[s]?|Finish|Next question|Continue)$/i}).first(),i===29?"finish":"next")
  if(i<29)await p.waitForFunction(id=>{let x=document.querySelector('.lux-practice-view [data-question-id]')
   return x&&x.dataset.questionId!==id&&x.querySelector('button:enabled,input:enabled,textarea:enabled')&&[...x.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth>0)},qid)
  else await p.waitForFunction(()=>__luxStore.getState().publisherLast?.startsWith('finish:')&&!localStorage.getItem('sg-v2-publishing'))
  const advance=await end()
  console.log(JSON.stringify({engine,N,cycle,mode,i,q:qid,submit,advance,retries:0}))
 }
 await goto()
 const proof=await p.evaluate(()=>{const s=__luxStore.getState(),rows=s.formalAttemptLog||[]
 return {count:rows.length,unique:new Set(rows.map(r=>r.attemptId)).size,done:s.daily.find(x=>x.id==='french-vocab')?.done,rev:s.publisherRev}})
 console.log('END',JSON.stringify(proof));assert.equal(proof.count,Number(N)+30);assert.equal(proof.unique,proof.count);assert(proof.done&&proof.rev===31)
 }catch(e){console.error('FAIL',e.message.slice(0,165),(await p.locator('body').innerText().catch(()=>'-')).slice(-185));process.exitCode=1;break}
 finally{await c.close()}
}
}finally{await b.close()}
