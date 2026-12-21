import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {SCIENCE_STANDARD_B_PAYLOADS as payloads} from '../assets/science-standard-b-candidate-payloads-20261206.js'
const base=process.env.QA_BASE_URL||'http://127.0.0.1:8777'
assert.equal(new URL(base).hostname,'127.0.0.1')
const day='2026-12-15'
for(const eng of [chromium,webkit]){
 const b=await eng.launch(),c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'}),p=await c.newPage()
 await c.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort())
 let blocked=false,allowRetry=false
 await c.route('**/qa-staging/science-real-micrographs-20261206/*.svg',r=>{
   if(allowRetry)return r.continue()
   blocked=true
   return r.abort()
 })
 p.setDefaultTimeout(30000);const home=async()=>{await p.goto(base,{waitUntil:'networkidle'});await p.locator('[data-daily-quest]').nth(10).waitFor()}
 const show=async()=>{await home();await p.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).tap();await p.locator('#lux-recovery-date').selectOption(day);await p.waitForTimeout(480)}
 const log=(...x)=>console.log(eng.name(),...x)
 try{
 await p.clock.setFixedTime(new Date(day+'T12:00Z'));await home()
 await p.clock.setFixedTime(new Date('2026-12-18T12:00Z'));await show()
 p.on('dialog',d=>d.accept())
 await p.getByText('Parent · technical outage relief',{exact:true}).first().tap()
 await p.getByRole('button',{name:'Extend by outage relief'}).tap();await p.waitForTimeout(1800)

 await show()
 const tasks=await p.evaluate(day=>window.__luxStore.getState().dailyLog[day].tasks,day)
 const i=tasks.findIndex(t=>t.id==='y8-standard-b'), t=tasks[i]
 assert.equal(t.scienceStandardB,true)
 const row=p.locator('#lux-recovery-quests .lux-recovery-item').filter({has:p.getByText(t.title,{exact:true})}).first()
 await row.getByRole('button',{name:'Prepare fixed Recovery'}).tap()
 await row.getByRole('link',{name:/^Continue/}).first().tap()
 const item=p.locator('.lux-practice-view [data-question-id]').first()
 const ids=new Set()
 let recovered=false
 for(let j=0;j<t.target;j++){
   const id=await item.getAttribute('data-question-id'),slot=await item.getAttribute('data-slot-id'),q=payloads[id]
   assert(slot&&!ids.has(slot));ids.add(slot)
   if(q.stimulus?.image){
     const pic=item.locator('img')
     assert.equal(await pic.getAttribute('src'),q.stimulus.image)
     if(q.stimulus.image.includes('science-real-micrographs')&&!recovered){
       await item.getByText(/Diagram failed to load/).waitFor({timeout:9000}).catch(async err=>{log('image status',await item.innerText());throw err})
       assert(await item.locator('textarea,button:not(:has-text("Retry"))').first().isDisabled())
       const controls=item.locator('textarea,button:not(.lux-figure-button):not(:has-text("Retry"))')
       assert(await controls.count()>0)
       for(const control of await controls.all())assert(await control.isDisabled())
       assert(await item.getByRole('button',{name:'Enlarge figure'}).isDisabled())
       allowRetry=true
       await item.getByRole('button',{name:'Retry loading questions'}).tap()
       await p.waitForFunction(()=>document.querySelector('.lux-practice-view [data-question-id] img')?.naturalWidth>0)
       await item.getByRole('button',{name:'Enlarge figure'}).tap()
       await p.getByRole('dialog',{name:'Enlarged scientific figure'}).getByRole('button',{name:'Close figure'}).tap()
       assert.equal(await item.getAttribute('data-slot-id'),slot)
       recovered=true
       log('same slot after failed image and retry',slot)
     }
     await pic.evaluate(el=>el.decode())
   }
 assert(q?.answer?.accepted?.[0]||q?.answer?.value!=null,id)
 const a=q.answer.accepted?.[0]??(String(q.answer.value)+' '+(q.answer.unit||'')).trim()
 if(q.format==='mc_single')await item.getByRole('button',{name:a,exact:true}).tap()
 else{await item.locator('textarea').fill(a);await item.getByRole('button',{name:'Check answer'}).tap()}
 await p.getByText('Well done!',{exact:true}).waitFor()
 await p.getByRole('button',{name:j+1===t.target?'View result':'Continue',exact:true}).tap()
 if(j===3||j===28)await p.reload({waitUntil:'networkidle'})
 }
 assert(blocked&&recovered)
 await home()
 const proof=await p.evaluate(({day,i})=>{const s=window.__luxStore.getState(),r=s.dailyLog[day].tasks[i];return [r.progress,r.done,r.v3RecoveryCompleted,s.daily.find(t=>t.id===r.id)?.progress]}, {day,i})
 log('proof',i,ids.size,JSON.stringify(proof));assert.deepEqual(proof,[t.target,true,true,0]);log('PASS',i)
 }finally{await b.close()}
}
