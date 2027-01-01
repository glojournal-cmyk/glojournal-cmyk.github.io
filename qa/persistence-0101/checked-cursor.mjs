import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
for(const engine of [chromium,webkit]){
 const b=await engine.launch()
 try{
 const c=await b.newContext({serviceWorkers:'block',timezoneId:'Europe/London'})
 const base=process.env.QA_BASE_URL
 await c.route('**/*', r=>r.request().url().startsWith(base+'/')?r.continue():r.abort())
 const p=await c.newPage()
 await p.goto(base+'/',{waitUntil:'networkidle'})
 await p.waitForFunction(()=>window.__luxAppReady)
 const out=await p.evaluate(async()=>{
 const d=window.LuxPracticeDrafts, api=await import('/assets/first-answer-store-v2.js');await api.ensure()
 const db=await new Promise((ok,no)=>{const r=indexedDB.open('lux-checked-sittings-v1',2);r.onsuccess=()=>ok(r.result);r.onerror=no})
 const tx=IDBDatabase.prototype.transaction
 let hit=0,fault=''
 IDBDatabase.prototype.transaction=function(...args){
  const t=tx.apply(this,args)
  if(this.name==='lux-checked-sittings-v1'&&args[1]==='readwrite'&&fault){
    hit++
    if(fault==='ack')t.addEventListener('complete',()=>{t.oncomplete=null;t.onabort?.()},{once:true})
    if(fault==='abort')queueMicrotask(()=>{try{t.abort()}catch{}})
  }
  return t
 }
 const read=(name,id)=>new Promise((ok,no)=>{const req=db.transaction(name).objectStore(name).get(id);req.onsuccess=()=>ok(req.result);req.onerror=no})
 let rows=[]
 for(const s of ['french','latin'])for(const right of [true,false]){
 const date='2027-01-05',id=s+'-'+right,task=s+'-vocab',key=JSON.stringify([s,8,'locked-task',task,id,0,0,0,date])
 const mark={attemptId:id,day:date,slot:0,dailyTaskId:task,subject:s,questionId:'q1',correct:right}
 const draft={base:[{id:'q1'},{id:'q2'}],rr:[],planDate:date,dailyTaskId:task,j:0,sessionLog:[mark],G:{ok:right}}
 fault='abort'
 if(await d.checkpoint(key,draft,mark)||await read('answers',id))throw Error('premature')
 fault='ack'
 if(!await d.checkpoint(key,draft,mark))throw Error('mark readback')
 fault=''
 const changed={...mark,correct:!right,attemptId:id+'-conflict'}
 if(await d.checkpoint(key,{...draft,G:{ok:!right},sessionLog:[changed]},changed))throw Error('replaced')
 const advance={...draft,G:null,j:1}
 if(await d.checkpoint(key,{...advance,rr:[{id:'other'}]},null,true))throw Error('changed repair queue')
 fault='abort'
 if(await d.checkpoint(key,advance,null,true)||(await read('positions',key)).draft.j!==0)throw Error('advance abort')
 fault='ack'
 if(!await d.checkpoint(key,advance,null,true))throw Error('advance readback')
 fault=''
 if(!await d.checkpoint(key,advance,null,true))throw Error('advance retry')
 const state=await read('positions',key)
 if(state.previousId!==id||state.draft.j!==1||(await read('answers',id)).correct!==right||await read('answers',changed.attemptId))throw Error('cursor')
 rows.push([s,right,hit]);hit=0
 }
 db.close();return rows
 })
 console.log(engine.name(),out);assert.equal(out.length,4);assert(out.every(r=>r[2]>=8))
 }finally{await b.close()}
}
