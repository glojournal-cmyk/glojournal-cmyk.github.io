import {observe} from './observe.mjs'
import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const engine=process.argv[2],base=process.env.QA_BASE_URL,root=process.env.SITE
assert.equal(new URL(base).hostname,'127.0.0.1')
const corpus=new Map()
for(const f of fs.readdirSync(root+'/content/topics').filter(x=>x.endsWith('.json'))){
 const bank=JSON.parse(fs.readFileSync(path.join(root,'content','topics',f)))
 for(const q of bank.questions||[])corpus.set(q.id,q)
}
const b=await ({chromium,webkit}[engine]).launch(),c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834},serviceWorkers:'block'})
await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
const p=await c.newPage(),date='2027-01-05'
await observe(p);await p.clock.setFixedTime(new Date(date+'T12:00Z'));p.setDefaultTimeout(11000)
let failures=0
try{
 const home=async()=>{await p.goto(base,{waitUntil:'networkidle'});await p.waitForFunction(()=>window.__luxStore?.getState().daily?.length===11)}
 
 await p.goto(base+'/content/catalog.json',{waitUntil:'domcontentloaded'})
 await p.evaluate(()=>localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({version:10,state:{year:9,today:'2027-01-05',daily:[],dailyLog:{},topicStats:{},formalAttemptLog:[{attemptId:'demo',day:'2026-11-10',at:'2026-11-10T12:00:00Z',formal:true,correct:false,subject:'biology',questionId:'synthetic-prev'}],seenCorrect:{},reviews:{}}})))
await home()
 const cardsNow=await p.evaluate(()=>__luxStore.getState().daily)
 const {matches}=await import(root+'/assets/selection.js')
 assert.ok(matches('2027-01-05',cardsNow.find(x=>x.id==='maths-daily')),'expected QA-issued assignment')
 console.log('VERSION',cardsNow.find(t=>t.id==='latin-vocab')?.vocabularyBaseline?.variantPolicy)
 const rows=await p.evaluate(()=>__luxStore.getState().daily.map(t=>[t.id,t.target,t.href]))
 assert.equal(rows.length,11)
 for(const [id,target,href] of rows){
 if(process.env.ONLY&&!process.env.ONLY.split(',').includes(id))continue; if(id.endsWith('-vocab')||id==='maths-daily')continue
 const seen=new Set()
 try{
  const start=Date.now()
  await p.goto(new URL(href,base).href,{waitUntil:'networkidle',timeout:45000})
  for(let j=0;j<target;j++){
   const card=p.locator('.lux-practice-view [data-question-id]:visible').first()
   const link=p.getByRole('link',{name:/^Continue (Latin|French)$/})
   await card.or(link).first().waitFor()
   if(await link.isVisible()){await link.tap();await card.waitFor()}
   const qid=await card.getAttribute('data-question-id'),slot=await card.getAttribute('data-slot-id')||qid
   assert.ok(qid&&slot&&!seen.has(slot),'same slot '+slot)
   const q=await p.evaluate(async({qid,id})=>{
    const s=__luxStore.getState(),t=s.daily.find(r=>r.id===id)
    const fromDraft=window.LuxPracticeDrafts?.entries?.().flatMap(r=>r[1].base||[]).find(x=>x.id===qid)
    if(fromDraft)return fromDraft
    if(id==='y8-standard-b'){
     const m=await import('/assets/daily-approved-slot-route-20261206.js?runtime='+__luxPrimaryProgressCodec.release)
     const rows=await m.loadOrdinaryDailySlotBank({task:t,day:s.today,subject:t.assignedSubject,readTopic:async x=>(await fetch('/content/topics/'+x+'.json')).json(),questionsForTopic:d=>d.questions})
     return rows.find(x=>x.id===qid)
    }
   },{qid,id})||corpus.get(qid)
   const a=q?.answer?.accepted?.[0];if(!q?.physicsFields)assert.equal(typeof a,'string','No reliable test answer '+qid)
   await p.waitForFunction(()=>[...document.querySelectorAll('.lux-practice-view img')].filter(x=>x.offsetWidth).every(x=>x.complete&&x.naturalWidth>0))
   if(q.physicsFields){
    const inputs=card.locator('[data-physics-field]')
    assert.equal(await inputs.count(),q.physicsFields.length)
    for(const [ix,f] of q.physicsFields.entries())await inputs.nth(ix).fill(f.accept?.[0]??String(f.value)+(f.unit?' '+(f.unit==='SHC'?'J/(kg°C)':f.unit):''))
    await card.getByRole('button',{name:'Check answer',exact:true}).tap()
   }else if(q.format==='mc_single')await card.getByRole('button',{name:a,exact:true}).tap()
   else{
    await card.locator('textarea:visible,input:visible').first().fill(a)
    await card.getByRole('button',{name:/^(Submit|Check answer|Check)$/i}).first().tap()
   }
   await p.getByText('Well done!',{exact:true}).first().waitFor()
   console.log('CHECK',id,qid)
   const close=p.getByRole('button',{name:'Close figure',exact:true})
   if(await close.isVisible()){console.log('MODAL',qid);await close.tap()}
   seen.add(slot)
   await p.getByRole('button',{name:/^(Continue|Save & Continue|Next question|Finish|View results?)$/i}).first().tap()
   if(j<target-1)await p.waitForFunction(slot=>{
    const el=document.querySelector('.lux-practice-view [data-question-id]')
    return el&&(el.dataset.slotId||el.dataset.questionId)!==slot||[...document.querySelectorAll('a')].some(x=>/^Continue (Latin|French)$/.test(x.innerText))
   },slot)
   
  }
  await p.waitForFunction(id=>window.__luxStore?.getState().daily.find(t=>t.id===id)?.done,id)
  await home()
  await p.waitForFunction(id=>__luxStore.getState().daily.find(t=>t.id===id)?.done,id)
  const result=await p.evaluate(id=>{const s=__luxStore.getState(),t=s.dailyLog[s.today].tasks.find(x=>x.id===id);return [t.done,t.progress,s.xp]},id)
  assert.deepEqual(result.slice(0,2),[true,target]);console.log('DAILY_COMPLETE',id,seen.size,result,Date.now()-start)
 }catch(e){console.log('INCOMPLETE',id,seen.size,e.message.slice(0,160),(await p.locator('body').innerText().catch(()=>'-')).slice(-148));failures++}
 }
}finally{await b.close()}
assert.equal(failures,0)

