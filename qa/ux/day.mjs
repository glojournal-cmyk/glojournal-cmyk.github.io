import {observe} from '../ready/observe.mjs'
import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const engine=process.argv[2],base=process.env.QA_BASE_URL,root=process.env.SITE
assert.equal(new URL(base).hostname,'127.0.0.1')
import {packets} from '../../assets/structured-packets.js'
import {files} from '../../assets/register-index.js'
const corpus=new Map()
for(const f of fs.readdirSync(root+'/content/topics').filter(x=>x.endsWith('.json'))){
 const bank=JSON.parse(fs.readFileSync(path.join(root,'content','topics',f)))
 for(const q of bank.questions||[])corpus.set(q.id,q)
}
for(const pairs of Object.values(files))for(const [,f] of pairs)for(const q of (await import('../../assets/'+f)).default)corpus.set(q.id,q)
for(const [id,q] of packets)corpus.set(id,q)
import {claims} from "../../assets/claim-index.js"
for(const file of new Set(claims.map(row=>row[5])))for(const q of (await import("../../assets/"+file)).default)corpus.set(q.id,q)
async function selectParts(card,q){
 const answers=JSON.parse(q.answer.accepted[0])
 for(const [i,value] of answers.entries())await card.locator('select').nth(i).selectOption(String(value))
 await card.getByRole('button',{name:'Check answer',exact:true}).tap()
}

const b=await ({chromium,webkit}[engine]).launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{}),c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834},serviceWorkers:'block'})
await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
const p=await c.newPage(),date=process.env.QA_DAY||'2027-01-05'
if(process.env.QA_DAY){
 const taught=JSON.parse(fs.readFileSync(new URL('../expansion/taught.json',import.meta.url)));
 await p.addInitScript(taught=>{
   localStorage.setItem('lux-topic-learning-v1',JSON.stringify(taught));
 },taught);
}
await observe(p);await p.clock.setFixedTime(new Date(date+'T12:00Z'));p.setDefaultTimeout(11000)
let failures=0
const checkXP=process.env.QA_MASTERY_XP==='1'
const totals=async()=>p.evaluate(()=>{
 const s=__luxStore.getState(),log=s.formalAttemptLog||[]
 return [s.xp,log.length,new Set(log.map(e=>e.attemptId)).size,
   log.filter(e=>e.correct&&e.slotId&&s.reviews[e.questionId]?.due).length,
   Object.values(s.topicStats||{}).reduce((n,t)=>n+t.attempted,0)]
})
let count=0
const jumps=[]
p.on('framenavigated',f=>{
 if(f===p.mainFrame()&&/^\/study\/?$/.test(new URL(f.url()).pathname))jumps.push('Study root')
})
try{
 const home=async()=>{await p.goto(base,{waitUntil:'networkidle'});await p.waitForFunction(()=>window.__luxStore?.getState().daily?.length===11)}
 if(process.env.GEOMETRY)await p.setViewportSize({width:1024,height:768})
 await home()
 const rows=await p.evaluate(()=>__luxStore.getState().daily.map(t=>[t.id,t.target,t.href]))
 assert.equal(rows.length,11)
 for(const [id,target,href] of rows){
 if(process.env.ONLY&&!process.env.ONLY.split(',').includes(id))continue; if(id.endsWith('-vocab')||id==='maths-daily')continue
 if(process.env.QA_EXPECT_SUBJECT){
  const expected=process.env.QA_EXPECT_SUBJECT;
  assert.equal(new URL(href,base).pathname.split('/')[2],expected);
 }
 const seen=new Set()
 const snap=async phase=>{
   const file=process.env.PROOF+'/'+engine+'/'+id+'-'+phase
   await p.screenshot({path:file+'.jpg',quality:80,type:'jpeg'})
   const info=await p.evaluate(()=>({url:location.pathname+location.search,text:document.body.innerText.slice(-400),targets:[...document.querySelectorAll('a,button')].filter(x=>x.offsetWidth&&x.offsetHeight).map(x=>[x.innerText.trim().slice(0,88),x.getAttribute('href'),x.className.slice?.(0,48)])}))
   fs.writeFileSync(file+'.json',JSON.stringify(info))
 }
 try{
  const start=Date.now()
  await p.locator('[data-daily-quest-id="'+id+'"]').tap()
  await p.waitForURL(u=>u.pathname!=='/')
  await p.waitForLoadState('networkidle')
  for(let j=0;j<target;j++){
   const card=p.locator('.lux-practice-view [data-question-id]:visible').first()
   const link=p.getByRole('link',{name:/^Continue (Latin|French)$/})
   await card.or(link).first().waitFor()
   if(await link.isVisible()){await link.tap();await card.waitFor()}
   if(j===0)await snap('question');const qid=await card.getAttribute('data-question-id'),slot=await card.getAttribute('data-slot-id')||qid
   assert.ok(qid&&slot&&!seen.has(slot),'same slot '+slot)
   const q=await p.evaluate(async({qid,id,needPacket})=>{
    const s=__luxStore.getState(),t=s.daily.find(r=>r.id===id)
    const fromDraft=window.LuxPracticeDrafts?.entries?.().flatMap(r=>r[1].base||[]).find(x=>x.id===qid)
    if(fromDraft)return fromDraft
    if(needPacket&&t.mixedDailySections){
     const part=t.mixedDailySections.find(section=>section.slots.some(slot=>slot.questionId===qid));
     const pin=part?.slots.find(slot=>slot.questionId===qid);
     if(pin){
      const {loadMixedDailyQuestions}=await import('/assets/daily-subject-scope-20261230.js?runtime='+__luxPrimaryProgressCodec.release);
      const {at:readTopic,lt:questionsForTopic}=await import('/assets/index-BLVOhKhN.core.js');
      const rows=await loadMixedDailyQuestions([pin],part.subject,part.year,
        topic=>readTopic(topic,{questionsOnly:true}),questionsForTopic);
      return rows.find(question=>question.id===qid);
     }
    }
    if(id==='y8-standard-b'){
     const m=await import('/assets/daily-approved-slot-route-20261206.js?runtime='+__luxPrimaryProgressCodec.release)
     const rows=await m.loadOrdinaryDailySlotBank({task:t,day:s.today,subject:t.assignedSubject,readTopic:async x=>(await fetch('/content/topics/'+x+'.json')).json(),questionsForTopic:d=>d.questions})
     return rows.find(x=>x.id===qid)
    }
   },{qid,id,needPacket:!corpus.has(qid)})||corpus.get(qid)
   const a=q?.answer?.accepted?.[0];if(!q?.physicsFields)assert.equal(typeof a,'string','No reliable test answer '+qid)
   await p.waitForFunction(()=>[...document.querySelectorAll('.lux-practice-view img')].filter(x=>x.offsetWidth).every(x=>x.complete&&x.naturalWidth>0))
   if(q._structured)await selectParts(card,q);else if(q.physicsFields){
    const inputs=card.locator('[data-physics-field]')
    assert.equal(await inputs.count(),q.physicsFields.length)
    for(const [ix,f] of q.physicsFields.entries())await inputs.nth(ix).fill(f.accept?.[0]??String(f.value)+(f.unit?' '+(f.unit==='SHC'?'J/(kg°C)':f.unit):''))
    await card.getByRole('button',{name:'Check answer',exact:true}).tap()
   }else if(q.format==='mc_single')await card.getByRole('button',{name:a,exact:true}).tap()
   else{
    const editor=card.locator('textarea:visible,input:visible').first()
    await editor.fill(a)
    assert.equal(await editor.inputValue(),a,'Answer editor did not retain its value before submit: '+qid)
    if(j===0&&process.env.QA_EDITOR_REFLOW){
     await editor.evaluate(field=>{
      document.addEventListener('pointerup',()=>{
       field.value='';
       window.__qaEditorReflow=true;
      },{capture:true,once:true});
     });
    }
    await card.getByRole('button',{name:/^(Submit|Check answer|Check)$/i}).first().tap()
   }
   await p.getByText('Well done!',{exact:true}).first().waitFor()
   if(j===0&&process.env.QA_EDITOR_REFLOW)assert.ok(await p.evaluate(()=>window.__qaEditorReflow));
   if(j===0)await snap('feedback');seen.add(slot)
   const advance=p.getByRole('button',{name:/^(Continue|Save & Continue|Next question|Finish|View results?)$/i}).first()
   if(process.env.GEOMETRY){
    const hit=await advance.evaluate(a=>{
     const r=a.getBoundingClientRect(),bar=document.querySelector('#lux-daily-study-nav')?.getBoundingClientRect()
     const target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
     return [Math.round(r.bottom),Math.round(bar?.top||0),a.contains(target),target?.closest('a')?.getAttribute('href')||null]
    })
    console.log('NEXT_HIT',id,j,JSON.stringify(hit));assert.equal(hit[2],true,'Continue covered');assert.equal(hit[3],null,'Continue over a link')
   }
   await advance.tap()
   if(j<target-1)await p.waitForFunction(slot=>{
    const el=document.querySelector('.lux-practice-view [data-question-id]')
    return el&&(el.dataset.slotId||el.dataset.questionId)!==slot||[...document.querySelectorAll('a')].some(x=>/^Continue (Latin|French)$/.test(x.innerText))
   },slot)

  }
  await p.waitForFunction(id=>window.__luxStore?.getState().daily.find(t=>t.id===id)?.done,id)
  await p.waitForTimeout(350)
  await snap('finished')
  const ret=p.getByRole('link',{name:/Return to Daily Tasks|Return to Home|Today.s journey|Back to Daily Tasks/}).first()
  if(process.env.ONWARD){
    assert.ok(await ret.isVisible())
    const onward=p.locator('a.sg-onward')
    const link=await onward.getAttribute('href')
    const task=new URL(link,base).searchParams.get('task')
    assert.ok(task&&task!==id)
    await onward.tap()
    await p.waitForURL(u=>u.searchParams.get('task')===task)
    await p.locator('[data-question-id]:visible').first().waitFor()
    console.log('DIRECT_TASK',id,task)
    await p.locator('a.sg-way[href="/"]').first().tap()
    await p.locator('[data-daily-quest]').nth(10).waitFor()
  }else if(await ret.isVisible()){
    await ret.tap();await p.waitForURL(u=>u.pathname==='/');await p.locator('[data-daily-quest]').nth(10).waitFor()
    console.log('RETURN_OK',id)
  }else{throw Error('RETURN_MISSING: '+id)}
  await p.waitForFunction(id=>__luxStore.getState().daily.find(t=>t.id===id)?.done,id)
  if(checkXP){
   count+=target
   const expected=[count*4,count,count,count,count]
   assert.deepEqual(await totals(),expected)
   await home()
   assert.deepEqual(await totals(),expected)
   console.log('MASTERY_XP_REOPEN',engine,id,expected)
  }
  const result=await p.evaluate(id=>{const s=__luxStore.getState(),t=s.dailyLog[s.today].tasks.find(x=>x.id===id);return [t.done,t.progress,s.xp]},id)
  assert.deepEqual(result.slice(0,2),[true,target]);console.log('DAILY_COMPLETE',id,seen.size,result,Date.now()-start)
 }catch(e){console.log('INCOMPLETE',id,seen.size,e.message.slice(0,160),(await p.locator('body').innerText().catch(()=>'-')).slice(-148));failures++}
 }
}finally{await b.close()}
if(checkXP)assert.equal(count,40);assert.deepEqual(jumps,[]);assert.equal(failures,0)
