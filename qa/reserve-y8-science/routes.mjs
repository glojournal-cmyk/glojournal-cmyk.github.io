import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-30',today='2027-01-05'
const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(n==='/__fixture')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic QA</title>')
 let f=path.resolve(root,'.'+n)
 if(f!==root&&!f.startsWith(root+path.sep))return res.writeHead(400).end()
 if(fs.statSync(f,{throwIfNoEntry:false})?.isDirectory())f+='/index.html'
 if(!fs.existsSync(f))return res.writeHead(404).end()
 if(n==='/assets/selection.js'){
  const code=fs.readFileSync(f,'utf8')
  const qaRows=JSON.parse(fs.readFileSync('questions.json','utf8'))
  const patch="const qaReserve="+JSON.stringify(qaRows)+";\n"+code.replace(' if(row.structured){'," if(row.qaTrial)return qaReserve.find(x=>x.id===id);if(row.structured){").replace(" catalog.set(key,rows)"," for(const q of qaReserve)if(subject===q.subject&&year===8)rows.set(q.id,{topicId:q.topicId,conceptId:q.conceptId,sessionFamily:q.conceptId,ids:[q.id],registered:true,recognition:true,qaTrial:true});catalog.set(key,rows)")
  return res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store'}).end(patch)
 }
 const types={'.js':'text/javascript','.json':'application/json','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(f))
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+srv.address().port
const b=await (engine==='chromium'?chromium:webkit).launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:process.env.QA_WEBKIT?{executablePath:process.env.QA_WEBKIT}:{channel:'chrome'})
async function fresh(){
 const c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834}})
 await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage();p.setDefaultTimeout(12000)
 await p.clock.setFixedTime(new Date(today+'T12:00Z'))
 p.on('pageerror',e=>console.error('pageerror',e.message.slice(0,115)))
 return p
}
const p=await fresh(),examples=JSON.parse(fs.readFileSync('examples.json'))
try{
 await p.goto(url+'/',{waitUntil:'networkidle'})
 const result=await p.evaluate(async ({examples,probes})=>{
  const {markPinnedRecoveryQuestion:mark}=await import('/assets/quiz-session-y8fix-20260920.js?runtime=a168202701010001')
  const {resolveMixedDailyTask,loadMixedDailyQuestions}=await import('/assets/daily-subject-scope-20261230.js?runtime=a168202701010001')
  const {at,lt}=await import('/assets/index-BLVOhKhN.core.js')
  const {preparePinnedV3Recovery:prepare,scorePinnedV3Recovery:score,reconcilePinnedV3RecoveryHistory:reconcile}=await import('/assets/daily-v3-pinned-recovery-ledger-20261206.js?runtime=a168202701010001')
  const {pinnedV3RecoveryLinks:links,pinnedV3RecoverySession:session}=await import('/assets/daily-v3-pinned-recovery-route-20261206.js?runtime=a168202701010001')
  const {saveFirstPinnedRecoveryAnswer:save}=await import('/assets/durable-study-evidence-20261018.js?runtime=a168202701010001')
  const {submitPinnedV3Recovery:recover}=await import('/assets/daily-v3-pinned-recovery-submit-20261206.js')
  const {submitApprovedDailySlot:submit}=await import('/assets/daily-approved-slot-evidence-20261206.js')
  const passed={}
  const cases=new Map(),done=[],all=[]
  for(const [id,{day,task}] of Object.entries(examples)){
    if(task.id==='maths-daily')continue
    const k=day+task.id
    if(!cases.has(k))cases.set(k,{date:day,task,ids:[]})
    cases.get(k).ids.push(id)
  }
  for(const {date,task,ids} of cases.values()){
    const today=new Date(Date.parse(date)+864e5).toISOString().slice(0,10),now=today+'T12:00:00Z',taskId=task.id
    const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
    const state={today,daily:[],formalAttemptLog:[],dailyLog:{[date]:{date,tasks:[task]}}}
    const input={state,storage,today,taskId,date,now}
    const check=(v,s)=>{if(!v)throw Error(date+taskId+' '+s)}
    const plan=prepare(input);check(plan.eligible,plan.reason)
    const allocation=plan.record.allocation.items
    check(allocation.length===task.target&&ids.every(id=>allocation.some(q=>q.questionId===id)),'missing ID')
    const itinerary=links(input)
    for(const section of itinerary.sections){
     const subject=section.subject,search=section.href.split('?')[1]
     const slots=allocation.filter(q=>q.subject===subject)
     const questions=await loadMixedDailyQuestions(slots,subject,section.year,x=>at(x,{questionsOnly:true}),lt)
     const route=session({...input,subject,search,questions})
     check(route.eligible,route.reason)
     const part=resolveMixedDailyTask(task,date,subject)
     const before=new Map()
     let journal=[]
     for(const z of part.slots){
      if(!ids.includes(z.questionId))break
      before.set(z.questionId,journal)
      const pass=await submit({...part,questions,slotId:z.slotId,answer:probes[z.questionId][0],now:date+'T12:00:00Z',markQuestion:mark,saveFirstAnswer:async a=>a,journal})
      check(pass.saved&&pass.entry.correct,z.questionId+' daily preflight '+pass.reason)
      journal=pass.journal
     }
     for(const q of route.items){
      const trial=ids.includes(q.id)
      const answer=q.format==='mc_single'?q.options.find(o=>q.answer.accepted.includes(o)):q.answer.accepted?.[0]
      if(trial)check(mark(q,answer,subject,{}).ok,q.id+' key')
      const r={questionId:q.id,dailyTaskId:taskId,day:today,recoveryFor:date,year:section.year,mode:route.mode,topicId:q.topicId,subject,slotId:q.slotId,at:now,attemptId:['v3-pinned-recovery',date,taskId,q.slotId].join(':'),formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,correct:true,format:q.format}
      if(trial){
       passed[q.id]=[]
       const bad=answer+' (not this answer)'
       const denied=await submit({...part,questions,slotId:q.slotId,answer:bad,now:date+'T12:00:00Z',markQuestion:mark,saveFirstAnswer:async a=>a,journal:[...before.get(q.id)]})
       const reject=await recover({store:{getState:()=>state,setState:()=>{throw Error('mutation')}},storage,date,today,taskId,subject,search,questions,questionId:q.id,slotId:q.slotId,answer:bad,now,markQuestion:mark,saveFirstAnswer:async a=>a,mergeEvidence:(a,b)=>a.concat(b)})
       check(!denied.saved&&!reject.saved,q.id+' contradictory non-option')
       check(new Set(q.options).size===4&&q.options.includes(answer),'bad choice set')
       for(const [i,v] of probes[q.id].entries()){
        const d=await submit({...part,questions,slotId:q.slotId,answer:v,now:date+'T12:00:00Z',markQuestion:mark,saveFirstAnswer:async a=>a,journal:[...before.get(q.id)]})
        check(d.saved&&d.entry.correct===(i<2),q.id+' daily '+i+' '+d.reason)
        let live={...state}
        const rec=await recover({store:{getState:()=>live,setState:p=>{live={...live,...p}}},storage,date,today,taskId,subject,search,questions,questionId:q.id,slotId:q.slotId,answer:v,now,markQuestion:mark,saveFirstAnswer:async a=>a,mergeEvidence:(a,b)=>a.concat(b)})
        check(rec.saved&&rec.correct===(i<2),q.id+' recovery '+i+' '+rec.reason)
        passed[q.id].push([d.entry.correct,rec.correct])

       }

       const receipt=await save(r),again=await save({...r,correct:false})
       check(receipt.correct&&again.correct&&receipt.attemptId===again.attemptId,q.id+' replay')
       done.push(q.id)
      }
      state.formalAttemptLog=[...state.formalAttemptLog,r,{...r}]
     }
    }
    const result=score(input)
    check(result.complete&&result.progress===task.target,'credit '+JSON.stringify([result.progress,result.reason,task.target]))
    const log=reconcile({...input,history:state.dailyLog})
    check(log[date].tasks[0].done&&!log[today],'date')
    const foreign=score({...input,state:{...state,formalAttemptLog:state.formalAttemptLog.map(r=>({...r,dailyTaskId:'foreign'}))}})
    check(foreign.progress===0,'foreign')
    all.push([date,taskId,ids,task.target])
  }
  return {all,done,passed}
 },{examples,probes:JSON.parse(fs.readFileSync("probes.json"))})
 assert.equal(new Set(result.done).size,Object.keys(examples).length)
 fs.writeFileSync('recovered-'+engine+'.json',JSON.stringify(result))
 console.log('PASS',result.all.length,'plans',result.done.length,'candidate pins. Non-focus slots are scoring fixtures.')
}finally{await b.close();srv.close()}
