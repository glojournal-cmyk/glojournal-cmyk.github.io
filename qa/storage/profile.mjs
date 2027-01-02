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
const scope=JSON.parse(fs.readFileSync('qa/expansion/taught.json'))
const b=await ({chromium,webkit}[engine]).launch({executablePath:process.env['QA_'+engine.toUpperCase()]})
try{
for(let cycle=0;cycle<+cycles;cycle++){
 const c=await b.newContext({timezoneId:'Europe/London',hasTouch:true,serviceWorkers:'block',viewport:{width:1194,height:834}})
 await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage()
 await p.clock.setFixedTime(new Date('2027-01-05T12:00Z'))
 p.setDefaultTimeout(35000)
 p.on('console',m=>{if(m.text().startsWith('PRIMARY_QUOTA'))console.log(m.text())})
 p.on('pageerror',e=>console.log('PAGE',e.message.slice(0,142)))
 if(variant==='packed'){
  await p.goto(base+'/__qa')
  await p.addScriptTag({content:fs.readFileSync(path.join(root,'assets/primary-progress-compact-20261226.js'),'utf8')})
  const seed=await p.evaluate(async({n,scope})=>{
   const cc=window.__luxPrimaryProgressCodec;await cc.ready;
       const s={version:10,state:{year:9,today:'2027-01-05',daily:[],dailyLog:{},topicStats:{},seenCorrect:{},reviews:{}}}
    s.state.formalAttemptLog=Array.from({length:n},(_,i)=>({attemptId:'e'+i,questionId:'q'+(i%2237),padding:'synthetic '.repeat(37),correct:i>=912,day:'2026-11-30',dailyTaskId:'y8-standard-a',at:'2026-11-30T12:00:00Z',subject:'biology',formal:true}))
    s.state.xp=9239;s.state.frenchXp=9239;s.state.mp=147
    for(let i=0;i<987;i++)s.state.reviews['q'+i]={wrong:i<912,due:'2027-01-03'}
    s.state.unlockedScenes=['test-scene']

   return cc.pack(JSON.stringify(s))
  },{n:+N,scope})
  await p.goto(base+'/__qa')
  await p.evaluate(seed=>localStorage.setItem('lux-scholar-garden-v1',seed),seed)
 }
 const optionalErrors=[]
 p.on('console',m=>{if(m.text().includes('Optional study feature failed')&&/store[.](getState|subscribe)/.test(m.text()))optionalErrors.push(m.text().slice(0,200))})
 await p.addInitScript(({n,scope})=>{
  localStorage.setItem('sg-study-entry-1','confirmed')
  localStorage.setItem('sg-study-source-proof-1','synthetic-fixture')
  localStorage.setItem('lux-topic-learning-v1',JSON.stringify(scope))
  const rand=Math.random
  Math.random=function(){return (new Error().stack||'').includes('study._subject.practise-y8fix-20260920.js')?0.3818201:rand()}
  if(n>0&&!localStorage.getItem('lux-scholar-garden-v1')&&location.pathname==='/'){
    const s={version:10,state:{year:9,today:'2027-01-05',daily:[],dailyLog:{},topicStats:{},seenCorrect:{},reviews:{}}}
    s.state.formalAttemptLog=Array.from({length:n},(_,i)=>({attemptId:'e'+i,questionId:'q'+(i%2237),padding:'synthetic '.repeat(37),correct:i>=912,day:'2026-11-30',dailyTaskId:'y8-standard-a',at:'2026-11-30T12:00:00Z',subject:'biology',formal:true}))
    s.state.xp=9239;s.state.frenchXp=9239;s.state.mp=147
    for(let i=0;i<987;i++)s.state.reviews['q'+i]={wrong:i<912,due:'2027-01-03'}
    s.state.unlockedScenes=['test-scene']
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
    if(!rec){
     try{return fn.apply(this,args)}catch(e){
      if(key==='setItem'&&args[0]==='lux-scholar-garden-v1'&&e.name==='QuotaExceededError')
       console.warn('PRIMARY_QUOTA',args[1].length)
      throw e
     }
    }
    const at=now(),x=fn.apply(this,args),bytes=(key==='parse'?args[0]:key==='setItem'?args[1]:x)?.length||0
    count('all:'+key,bytes,now()-at)
    if(bytes>50000)count(key,bytes,now()-at)
    if(bytes>2000000)count('full:'+key,bytes,now()-at)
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
 },{n:+N,scope})
 const goto=async()=>{await p.goto(base+'/',{waitUntil:'networkidle'});await p.waitForFunction(()=>window.__luxStore?.getState()?.daily?.length===11)}
 const arm=async (btn,step="submit")=>{await btn.waitFor();await p.evaluate(s=>arm(s),step);await btn.tap()}
 const end=()=>p.evaluate(()=>end())
 try{
 await goto()
 if(variant==='archived'||variant==='packed'){
  await p.evaluate(async()=>{await __luxPrimaryProgressCodec.archiveNow()})
  await p.waitForFunction(()=>__luxPrimaryProgressCodec.archiveInfo().archived>0)
 }
 console.log('BEGIN_LAYOUT',await p.evaluate(()=>[__luxPrimaryProgressCodec.isCompact(),__luxPrimaryProgressCodec.archiveInfo().archived,__luxPrimaryProgressCodec.nativeLength()]))
 console.log('READY',await p.evaluate(()=>[__luxStore.getState().today,__luxStore.getState().formalAttemptLog.length]))
 const mode=process.argv[5]
 await p.locator('.rpg-quests-live').waitFor()
 await p.locator('[data-daily-quest]').filter({hasText:new RegExp(mode+'.*Vocab','i')}).first().tap()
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
  if(i===0)console.log('FIRST_LAYOUT',await p.evaluate(()=>[__luxPrimaryProgressCodec.isCompact(),__luxPrimaryProgressCodec.archiveInfo().archived,__luxPrimaryProgressCodec.nativeLength()]))
  if(process.argv[6]!=='legacy')assert.deepEqual(await p.evaluate(()=>[__luxStore.getState().publisherRev,localStorage.getItem('sg-v2-publishing')]),[i+1,null])
  await arm(p.getByRole('button',{name:/^(View result[s]?|Finish|Next question|Continue)$/i}).first(),i===29?"finish":"next")
  if(i<29)await p.waitForFunction(id=>{let x=document.querySelector('.lux-practice-view [data-question-id]')
   return x&&x.dataset.questionId!==id&&x.querySelector('button:enabled,input:enabled,textarea:enabled')&&[...x.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth>0)},qid)
  else if(variant==='trial')await p.waitForFunction(()=>__luxStore.getState().publisherLast?.startsWith('finish:')&&!localStorage.getItem('sg-v2-publishing'))
  else await p.waitForFunction(mode=>__luxStore.getState().daily.find(x=>x.id===mode+'-vocab')?.done&&!localStorage.getItem('sg-v2-publishing'),mode)
  const advance=await end()
  console.log('PROFILE',JSON.stringify({engine,N,cycle,mode,i,submit,advance}))
 }
 await goto()
 const proof=await p.evaluate(mode=>{const s=__luxStore.getState(),rows=s.formalAttemptLog||[]
 return {xp:s.xp,mp:s.mp,wrong:rows.filter(r=>/^e[0-9]+$/.test(r.attemptId)&&!r.correct).length,old:rows.filter(r=>/^e[0-9]+$/.test(r.attemptId)).length,count:rows.length,unique:new Set(rows.map(r=>r.attemptId)).size,done:s.daily.find(x=>x.id===mode+'-vocab')?.done,rev:s.publisherRev}},mode)
 console.log('EARLY_STORE_ERRORS',optionalErrors.length);if(process.env.QA_CURRENT==='yes')assert.deepEqual(optionalErrors,[]);
 console.log('END',JSON.stringify(proof));assert.equal(proof.old,Number(N));assert.equal(proof.wrong,912);assert.equal(proof.mp,147);assert(proof.xp>9239);assert.equal(proof.count,Number(N)+30);assert.equal(proof.unique,proof.count);assert(proof.done&&(process.argv[6]==='legacy'||proof.rev===31))
 }catch(e){console.error('FAIL',e.message.slice(0,165),(await p.locator('body').innerText().catch(()=>'-')).slice(-185));process.exitCode=1;break}
 finally{await c.close()}
}
}finally{await b.close()}
