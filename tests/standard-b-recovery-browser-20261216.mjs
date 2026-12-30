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
 await p.clock.setFixedTime(new Date('2026-12-18T12:00Z'));await home()
 // New Daily plans may start with Physics. Pin the historical Biology release
 // explicitly so the outage test always exercises its real micrograph.
 await p.evaluate(async day=>{
   const {RELEASED_SCIENCE_STANDARD_B}=await import('/assets/science-standard-b-release-20261206.js');
   const {SCIENCE_STANDARD_B_PAYLOADS}=await import('/assets/science-standard-b-candidate-payloads-20261206.js');
   const {buildApprovedDailySlots}=await import('/assets/daily-approved-slot-evidence-20261206.js');
   const entry=RELEASED_SCIENCE_STANDARD_B.find(e=>e.topicId==='bio-y9-b1');
   const groups=entry.concepts.map(g=>({...g,ids:g.ids.filter(id=>SCIENCE_STANDARD_B_PAYLOADS[id])})).filter(g=>g.ids.length);
   const image=groups.find(g=>g.ids.some(id=>SCIENCE_STANDARD_B_PAYLOADS[id].stimulus?.image?.includes('science-real-micrographs')));
   image.ids=image.ids.filter(id=>SCIENCE_STANDARD_B_PAYLOADS[id].stimulus?.image?.includes('science-real-micrographs'));
   const slots=buildApprovedDailySlots({entry:{...entry,concepts:[image,...groups.filter(g=>g!==image)].slice(0,10)},target:10});
   slots.sort((a,b)=>Number(Boolean(SCIENCE_STANDARD_B_PAYLOADS[b.questionId].stimulus?.image?.includes("science-real-micrographs")))-Number(Boolean(SCIENCE_STANDARD_B_PAYLOADS[a.questionId].stimulus?.image?.includes("science-real-micrographs"))));
   const task={id:'y8-standard-b',title:'Biology Standard B',dailyV3:true,planDate:day,target:10,progress:0,done:false,assignedSubject:entry.subject,assignedYear:9,assignedTopic:entry.topicId,scienceStandardB:true,scienceReleaseId:entry.releaseId,approvedSlotVersion:1,approvedSlots:slots,approvedQuestionIds:slots.map(q=>q.questionId),approvedConceptByQuestion:Object.fromEntries(slots.map(q=>[q.questionId,q.conceptId])),href:'/study/biology/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic=bio-y9-b1&v3slots=1'};
   const store=window.__luxStore,s=store.getState(),daily=[task];
   store.setState({dailyLog:{...s.dailyLog,[day]:{date:day,tasks:daily,total:1,done:0,complete:false}}});
 },day)
 await p.waitForFunction(day=>JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state.dailyLog[day].tasks.find(t=>t.id==='y8-standard-b').scienceStandardB===true,day)
 await show()
 p.on('dialog',d=>d.accept())
 await p.getByText('Parent · technical outage relief',{exact:true}).first().tap()
 await p.getByRole('button',{name:'Extend by outage relief'}).tap();await p.waitForTimeout(1800)

 await show()
 const tasks=await p.evaluate(day=>window.__luxStore.getState().dailyLog[day].tasks,day)
 const i=tasks.findIndex(t=>t.id==='y8-standard-b'), t=tasks[i]
 assert.ok(t.approvedQuestionIds[0].includes("real-micrograph"));assert.equal(t.scienceStandardB,true)
 const row=p.locator('#lux-recovery-quests .lux-recovery-item').filter({has:p.getByText(t.title,{exact:true})}).first()
 await row.getByRole('button',{name:'Prepare fixed Recovery'}).tap()
 await row.getByRole('link',{name:/^Continue/}).first().tap()
 const item=p.locator('.pinned-recovery-readable [data-question-id]').first()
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
       await p.waitForFunction(()=>document.querySelector('.pinned-recovery-readable [data-question-id] img')?.naturalWidth>0)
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
