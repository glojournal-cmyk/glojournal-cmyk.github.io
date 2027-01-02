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
const current='.lux-practice-view [data-question-id]',origin=base
const card = page => page.locator(current).first();
const next = page => page.locator('[data-lux-quiz-next="true"]').first();
const question = async page => {
  const id = await card(page).getAttribute('data-question-id');
  return page.waitForFunction(id => window.LuxPracticeDrafts?.entries()
    .flatMap(([, draft]) => [...draft.base, ...(draft.rr ?? []), ...(draft.pendingRepair ? [draft.pendingRepair] : [])])
    .find(row => row.id === id), id).then(handle => handle.jsonValue());
};
const task = async (page, subject) => {
  const start = performance.now();
  const button = page.locator('[data-daily-quest]').filter({hasText: new RegExp(subject + '.*Vocab', 'i')}).first();
  await button.tap();
  await card(page).waitFor();
  const q = await question(page);
  return {q, ms: Math.round(performance.now() - start)};
};
const answers = async (page, q) => {
  const right = q.answer.accepted[0];
  if (q.format !== 'mc_single') return {right, wrong: 'zz-synthetic-original'};
  const labels = await card(page).getByRole('button').allTextContents();
  const wrong = labels.find(label => q.options.includes(label.trim()) && !q.answer.accepted.includes(label.trim()));
  assert.ok(wrong);
  return {right, wrong: wrong.trim()};
};
const prepareSubmission = async (page, q, given) => {
  if (q.format === 'mc_single') return card(page).getByRole('button', {name: given, exact: true});
  await card(page).locator('input:visible,textarea:visible').first().fill(given);
  return card(page).getByRole('button', {name: /^(Submit|Check answer)$/i}).first();
};
const journal = (page, subject) => page.evaluate(subject => {
  const s = window.__luxStore.getState();
  const rows = (s.formalAttemptLog ?? []).filter(row => (!window.stress||row.day===s.today)&&row.dailyTaskId === subject + '-vocab');
  const task = s.daily.find(row => row.id === subject + '-vocab');
  return {rows: rows.map(row => [row.attemptId, row.questionId, row.correct]),
    xp: s.xp, rev: s.publisherRev ?? 0, progress: task.progress, done: !!task.done, last: s.publisherLast};
}, subject);
const publish = async (page, q, given) => {
  const search = new URL(page.url()).searchParams;
  assert.equal(search.get('daily'), '1');
  assert.equal(search.get('locked'), '1');
  const button = await prepareSubmission(page, q, given);
  const start = performance.now();
  await button.tap();
  await next(page).waitFor();
  return Math.round(performance.now() - start);
};
const advance = async (page, id) => {
  const start = performance.now();
  await next(page).tap();
  await page.waitForFunction(({selector, id}) => {
    const element = document.querySelector(selector);
    return element && element.dataset.questionId !== id &&
      element.querySelector('button:enabled,input:enabled,textarea:enabled');
  }, {selector: current, id});
  return Math.round(performance.now() - start);
};

let failures=0
const endurance=process.env.QA_ENDURANCE==='1'
let previous=[],pageErrors=[],landings=0
if(endurance){
 await p.goto(base+'/__fixture')
 await p.evaluate(()=>{
  const rows=Array.from({length:5000},(_,i)=>({attemptId:'e'+i,questionId:'q'+(i%2237),day:'2026-11-30',at:'2026-11-30T12:00:00Z',dailyTaskId:'y8-standard-a',correct:i%4!==0,formal:true,subject:'biology',padding:'synthetic '.repeat(37)}))
  const reviews=Object.fromEntries(Array.from({length:987},(_,i)=>['q'+i,{wrong:i<912,due:'2027-01-03'}]))
  localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({version:10,state:{today:'2027-01-05',year:9,xp:9239,frenchXp:9239,mp:147,formalAttemptLog:rows,topicStats:{},reviews,seenCorrect:{},daily:[],dailyLog:{}}}))
 })
 p.on('pageerror',e=>pageErrors.push(e.name+':'+e.message.slice(0,96)))
 p.on('framenavigated',f=>{if(f===p.mainFrame())landings++})
 await p.addInitScript(()=>{
  window.stress={long:0,max:0,tx:0,abort:0,ms:0,blocked:0}
  if(PerformanceObserver.supportedEntryTypes?.includes('longtask'))new PerformanceObserver(list=>{
   for(const e of list.getEntries()){stress.long++;stress.max=Math.max(stress.max,e.duration);stress.blocked+=e.duration}
  }).observe({type:'longtask'})
  const tx=IDBDatabase.prototype.transaction
  IDBDatabase.prototype.transaction=function(...args){
   const t=tx.apply(this,args),at=performance.now();stress.tx++
   t.addEventListener('complete',()=>stress.ms+=performance.now()-at)
   t.addEventListener('abort',()=>stress.abort++)
   return t
  }
 })
}
try{
for(const currentDate of endurance?['2027-01-05','2027-01-06','2027-01-07']:[date]){
 if(endurance)await p.clock.setFixedTime(new Date(currentDate+'T12:00Z'))
 const home=async()=>{await p.goto(base,{waitUntil:'networkidle'});await p.waitForFunction(()=>window.__luxStore?.getState().daily?.length===11)}
 await home()
 const rows=await p.evaluate(()=>__luxStore.getState().daily.map(t=>[t.id,t.target,t.href]))
 assert.equal(rows.length,11)

 p.setDefaultTimeout(24000)
 for(const subject of (process.env.MATH_ONLY?[]:['french','latin'])){
   const {q}=await task(p,subject)
   const pre=await journal(p,subject)
   assert.equal(pre.progress,0)
   for(let i=0;i<31;i++){
     const item=await question(p)
     await publish(p,item,(await answers(p,item))[i?'right':'wrong'])
     if(i<30)await advance(p,item.id)
   }
   const saved=await journal(p,subject)
   assert.equal(saved.progress,30);assert.equal(saved.done,true)
   assert.equal(saved.rows.length,31);assert.equal(saved.rows[0][2],false)
   await next(p).tap()
   await p.waitForFunction(()=>__luxStore.getState().publisherLast?.startsWith('finish:'))
   const resultHome=p.getByRole('link',{name:/^Return to Home$/i}).first()
   await resultHome.waitFor()
   await resultHome.tap()
   await p.locator('[data-daily-quest]').nth(10).waitFor()
   assert.deepEqual((await journal(p,subject)).rows,saved.rows)
   console.log('VOCAB_DONE',subject,saved.rows.length)
 }
 await p.locator('[data-daily-quest]').filter({hasText:/Higher Maths/i}).first().tap()
 const mc=p.locator('article[data-question]:visible').first()
 for(let i=0;i<10;i++){
  await mc.waitFor()
  const old=await mc.getAttribute('data-question')
  await mc.locator('[data-choice="'+await mc.getAttribute('data-correct')+'"]').tap()
  await mc.locator('.solution:visible').waitFor()
  await p.locator('#next').tap()
  if(i<9)await p.waitForFunction(id=>Array.from(document.querySelectorAll('article[data-question]')).some(el=>el.offsetWidth&&el.dataset.question!==id&&el.querySelector('[data-choice]:enabled')),old)
 }
 await p.locator('#progress').filter({hasText:/10\/10 correct/}).waitFor()
 const mathExit=p.locator('a.sg-way[href="/"]').first()
 await mathExit.tap();await p.waitForURL(u=>u.pathname==='/');await p.locator('[data-daily-quest]').nth(10).waitFor()
 const mathsCheck=()=>p.evaluate(()=>{let s=__luxStore.getState(),m=s.daily.find(t=>t.id==='maths-daily');return [!!window.__luxAppReady,s.today,s.xp,m.done,m.progress,s.formalAttemptLog.length]})
 console.log('IMMEDIATE',await mathsCheck())
 await p.waitForFunction(()=>window.__luxAppReady===true);await p.waitForLoadState('networkidle')
 console.log('SETTLED',await mathsCheck())
 console.log('CARD',await p.locator('[data-daily-quest-id="maths-daily"]').first().innerText())
 if(!(await mathsCheck())[3]){await p.reload({waitUntil:'networkidle'});console.log('RELOAD_DIAGNOSTIC',await mathsCheck());throw Error('Maths not done before reload')}
 assert.ok(await p.evaluate(()=>__luxStore.getState().daily.find(t=>t.id==='maths-daily').done))
 console.log('MATH_RETURN_OK')
 if(!process.env.MATH_ONLY){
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
  await p.waitForFunction(()=>window.__luxAppReady===true);await p.waitForLoadState('networkidle')
  if(endurance){
   await p.locator('.lux-practice-view [data-question-id]:visible').first().waitFor()
   console.log('TASK_READY_UPPER_MS',id,Date.now()-start)
  }
  for(let j=0;j<target;j++){
   const card=p.locator('.lux-practice-view [data-question-id]:visible').first()
   const link=p.getByRole('link',{name:/^Continue (Latin|French)$/})
   await card.or(link).first().waitFor()
   if(await link.isVisible()){await link.tap();await card.waitFor()}
   if(j===0)await snap('question');const qid=await card.getAttribute('data-question-id'),slot=await card.getAttribute('data-slot-id')||qid
   assert.ok(qid&&slot&&!seen.has(slot),'same slot '+slot)
   const q=await p.evaluate(async({qid,id})=>{
    const s=__luxStore.getState(),t=s.daily.find(r=>r.id===id)
    const fromDraft=window.LuxPracticeDrafts?.entries?.().flatMap(r=>r[1].base||[]).find(x=>x.id===qid)
    if(fromDraft)return fromDraft
    // A guided packet may share an ID with a raw workbook item but expect different input.
    if(t.mixedDailySections){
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
   },{qid,id})||corpus.get(qid)
   const a=q?.answer?.accepted?.[0];if(!q?.physicsFields)assert.equal(typeof a,'string','No reliable test answer '+qid)
   await p.waitForFunction(()=>[...document.querySelectorAll('.lux-practice-view img')].filter(x=>x.offsetWidth).every(x=>x.complete&&x.naturalWidth>0))
   const play=card.getByRole('button',{name:'Play French',exact:true})
   if(await play.isVisible()){
    await play.tap()
    await card.getByRole('button',{name:'Replay French',exact:true}).waitFor()
    console.log('AUDIO_COMPLETED',qid)
   }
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
   await p.getByRole('button',{name:/^(Continue|Save & Continue|Next question|Finish|View results?)$/i}).first().tap()
   if(j<target-1)await p.waitForFunction(slot=>{
    const el=document.querySelector('.lux-practice-view [data-question-id]')
    return el&&(el.dataset.slotId||el.dataset.questionId)!==slot||[...document.querySelectorAll('a')].some(x=>/^Continue (Latin|French)$/.test(x.innerText))
   },slot)

  }
  await p.waitForFunction(id=>window.__luxStore?.getState().daily.find(t=>t.id===id)?.done,id)
  await p.waitForTimeout(350)
  await snap('finished')
  if(id==='year9-light')assert.equal(await p.locator('a.sg-onward').count(),0)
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
    const back=Date.now();await ret.tap();await p.waitForURL(u=>u.pathname==='/');await p.locator('[data-daily-quest]').nth(10).waitFor()
    console.log('RETURN_OK',id,Date.now()-back)
  }else{throw Error('RETURN_MISSING: '+id)}
  await p.waitForFunction(id=>__luxStore.getState().daily.find(t=>t.id===id)?.done,id)
  if(endurance) console.log('LOAD_SAMPLE',id,await p.evaluate(()=>JSON.stringify({stats:window.stress,heap:performance.memory?.usedJSHeapSize,space:__luxPrimaryProgressCodec.nativeLength()})))
  const result=await p.evaluate(id=>{const s=__luxStore.getState(),t=s.dailyLog[s.today].tasks.find(x=>x.id===id);return [t.done,t.progress,s.xp]},id)
  assert.deepEqual(result.slice(0,2),[true,target]);console.log('DAILY_COMPLETE',id,seen.size,result,Date.now()-start)
 }catch(e){console.log('INCOMPLETE',id,seen.size,e.message.slice(0,550),(await p.locator('body').innerText().catch(()=>'-')).slice(-620));failures++;if(endurance)throw e}
 }

 const summary=()=>p.evaluate(()=>{const s=__luxStore.getState();return [s.daily.filter(t=>t.done).length,s.xp,s.formalAttemptLog.length]})
 const result=await summary();assert.equal(result[0],11)
 await p.reload({waitUntil:'networkidle'});await p.locator('[data-daily-quest]').nth(10).waitFor()
 assert.deepEqual(await summary(),result)
 await p.screenshot({path:process.env.PROOF+'/'+engine+'/all-done.jpg'})
 console.log('ALL_COMPLETE_AFTER_RELOAD',engine,result)
 if(endurance){
  const check=await p.evaluate(async()=>{
   const s=__luxStore.getState(),a=s.formalAttemptLog
   return {day:s.today,xp:s.xp,old:a.filter(r=>/^e[0-9]+$/.test(r.attemptId)).every((r,i)=>r.attemptId==='e'+i&&r.correct===(i%4!==0)&&r.questionId==='q'+i%2237),
    newRows:a.filter(r=>!/^e[0-9]+$/.test(r.attemptId)).map(r=>[r.attemptId,r.questionId,r.correct,r.day]),unique:new Set(a.map(r=>r.attemptId)).size,
    pending:!!localStorage.getItem('sg-v2-publishing'),primary:__luxPrimaryProgressCodec.nativeLength(),archived:__luxPrimaryProgressCodec.archiveInfo().archived,
    usage:(await navigator.storage?.estimate?.())?.usage,heap:performance.memory?.usedJSHeapSize,stats:window.stress}
  })
  const {newRows,...other}=check
  console.log('ENDURANCE',engine,JSON.stringify({...other,landings,pageErrors,submissions:newRows.length}))
  assert.equal(check.day,currentDate);assert.equal(check.pending,false);assert.ok(check.old)
  assert.equal(check.unique,result[2]);assert.equal(result[2],5000+newRows.length)
  assert.equal(newRows.length,previous.length+177)
  const byId=new Map(newRows.map(r=>[r[0],r]))
  for(const row of previous)assert.deepEqual(byId.get(row[0]),row)
  previous=newRows
  assert.deepEqual(pageErrors,[])
 }
 }
}
}finally{await b.close()}
assert.equal(failures,0)
