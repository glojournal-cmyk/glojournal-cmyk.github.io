import {serve} from '../continuity/loopback.mjs'
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const engine=process.argv[2],root=process.env.SITE||'staging/public'
const {server,origin}=await serve(root)
const b=await ({chromium,webkit})[engine].launch()
try{
 const c=await b.newContext({timezoneId:'Europe/London',serviceWorkers:'block'})
 await c.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
 const p=await c.newPage(),codec=fs.readFileSync(root+'/assets/primary-progress-compact-20261226.js','utf8')
 const open=async()=>{
  await p.goto(origin+'/__fixture')
  await p.addScriptTag({content:codec})
  await p.evaluate(async()=>{
   const cc=__luxPrimaryProgressCodec
   await cc.ready;cc.enable()
   window.K='lux-scholar-garden-v1'
   window.row=i=>{
    const day=new Date(Date.UTC(2021,0,1)+Math.floor(i/120)*86400000).toISOString().slice(0,10)
    return {attemptId:'qa:'+i,questionId:'q'+(i%2237),at:day+'T12:00:00Z',day,formal:true,correct:i%4!==0,subject:['latin','physics','biology','chemistry','french'][i%5],topicId:'t'+i%107,dailyTaskId:i%2?'y8-mastery-a':'y8-standard-a',bankVersion:'v'+Math.floor(i/5000)}
   }
  })
 }
 await open()
 let old=0
 for(const n of [5000,10000,50000,100000,200000]){
  const start=Date.now()
  const info=await p.evaluate(async([old,n])=>{
   const cc=__luxPrimaryProgressCodec
   const data=JSON.parse(localStorage.getItem(K)||'null')||{version:10,state:{year:9,today:'2027-01-05',formalAttemptLog:[],daily:[],dailyLog:{},topicStats:{},skillStats:{},reviews:{},recoveryTaskByDay:{},rewardLedgerByDay:{},xp:9239,mp:147,unlockedScenes:['qa-scene']}}
   const s=data.state
   for(let i=old;i<n;i++){
    const a=row(i);s.formalAttemptLog.push(a)
    s.reviews[a.questionId]={wrong:!a.correct,last:a.day,due:'2027-01-05',stage:i%4}
    for(const stat of [s.topicStats[a.topicId]??={attempted:0,correct:0},s.skillStats['k'+i%106]??={attempted:0,correct:0}]){stat.attempted++;stat.correct+=Number(a.correct)}
    if(i%120===0){const done=i%360!==0
      s.dailyLog[a.day]={date:a.day,tasks:[{id:a.dailyTaskId,progress:done?10:6,target:10,done,planDate:a.day}],complete:done}
      if(!done)s.recoveryTaskByDay[a.day]={[a.dailyTaskId]:{progress:2}}
      s.rewardLedgerByDay[a.day]={practice:true}
    }
   }
   const raw=JSON.stringify(data),t=performance.now()
   localStorage.setItem(K,raw)
   const write=performance.now()-t
   await cc.archiveNow()
   if(localStorage.getItem(K)!==raw)throw Error('history changed on archive')
   return {logical:raw.length,physical:cc.nativeLength(),archived:cc.archiveInfo().archived,write}
  },[old,n])
  console.log('ARCHIVE',engine,n,JSON.stringify(info))
  assert.equal(info.archived,n-1000)
  const restart=Date.now()
  await open()
  const proof=await p.evaluate(n=>{
   const s=JSON.parse(localStorage.getItem(K)).state
   return [s.formalAttemptLog.length,s.formalAttemptLog.every((a,i)=>JSON.stringify(a)===JSON.stringify(row(i))),s.xp,s.mp,Object.keys(s.reviews).length,Object.keys(s.dailyLog).length,Object.keys(s.topicStats).length,Object.keys(s.skillStats).length,s.unlockedScenes[0]]
  },n)
  assert.deepEqual(proof,[n,true,9239,147,2237,Math.ceil(n/120),107,106,'qa-scene'])
  console.log('SCALE_REOPEN',engine,n,Date.now()-start,Date.now()-restart,JSON.stringify(proof))
  old=n
 }
}finally{await b.close();server.close()}

