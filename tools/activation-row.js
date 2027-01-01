// A blank, not-yet-authorised receiver must never issue dated receipts.
const receiverReady=()=>localStorage.getItem('sg-study-entry-1')==='confirmed'&&!!localStorage.getItem('sg-v2-active')&&!!localStorage.getItem('sg-study-source-proof-1')&&!localStorage.getItem('sg-v2-frozen')&&!localStorage.getItem('lux-restore-undo-v1')&&!localStorage.getItem('sg-v2-publishing');
async function activationRow(store){
 const epoch=localStorage.getItem('lux-restore-generation-v1')
 if(!epoch||!receiverReady()||localStorage.getItem('sg-dated-reconciled-v1')===epoch)return
 const image=await new Promise((resolve,reject)=>{
  const q=indexedDB.open('lux-scholar-recovery-v1')
  q.onupgradeneeded=()=>q.transaction.abort()
  q.onerror=q.onblocked=()=>reject(Error('missing activation image'))
  q.onsuccess=()=>{
   const db=q.result
   try{
    const r=db.transaction('snapshots').objectStore('snapshots').get('verified-restore-staging-v1')
    r.onsuccess=()=>resolve(r.result?.data);r.onerror=()=>reject(Error('activation read'))
   }catch(e){reject(e)}finally{db.close()}
  }
 })
 if(!image)return
 const values=new Map(JSON.parse(image))
 if(values.get('lux-restore-generation-v1')!==epoch)return
 const codec=window.__luxPrimaryProgressCodec
 const encoded=values.get('lux-scholar-garden-v1')
 if(!encoded||encoded!==values.get('lux-scholar-garden-v1-compact-safety-v1'))return
 const prefix='LUX-PROGRESS-LZW1:'
 const snap=encoded.startsWith(prefix+'H1:')?JSON.parse(codec.unpack(prefix+encoded.slice(prefix.length+3))).record.state:JSON.parse(codec.unpack(encoded)).state
 const date=snap.today,original=snap.dailyLog?.[date]
 if(!verifiedRow(original)||original.date!==date||original.tasks.length!==11)return
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const stable=()=>receiverReady()&&localStorage.getItem('lux-restore-generation-v1')===epoch
 const fix=(row,state)=>{
  if(!verifiedRow(row)||row.date!==date||row.tasks.length!==11||row.recoveryFallback)return row
  const changes=[]
  const tasks=row.tasks.map(old=>{
   const t=original.tasks.find(x=>x.id===old.id)
   const match=x=>x&&x.planDate===date&&x.dailyV3===true&&x.target===t.target&&x.href===t.href&&same(x.mixedDailySections,t.mixedDailySections)
   if(!t||!Array.isArray(t.mixedDailySections)||!t.mixedDailySections.length||old.planDate!==date||!old.dailyV3||
      !match(snap.daily.find(x=>x.id===t.id))||match(old)||!Array.isArray(old.mixedDailySections)||
      old.progress!==0||old.done!==false||old.recovered||old.v3RecoveryCompleted||old.target!==t.target)return old
   const live=state.today===date?state.daily.find(x=>x.id===t.id):null
   if(state.today===date&&!match(live))return old
   if(state.formalAttemptLog.some(a=>a.dailyTaskId===t.id&&(a.day===date||a.recoveryFor===date)&&!snap.formalAttemptLog.some(b=>b.attemptId&&b.attemptId===a.attemptId)))return old
   changes.push(old)
   return clone(t)
  })
  if(!changes.length)return row
  const preRestoreTasks=[...(row.preRestoreTasks||[])]
  for(const old of changes)if(!preRestoreTasks.some(x=>same(x,old)))preRestoreTasks.push(old)
  const done=tasks.filter(x=>x.done===true).length
  return {...row,tasks,preRestoreTasks,done,complete:done===tasks.length}
 }
 if(!stable())return
 await datedTransaction('readwrite',(table,tx,expired)=>{
  const q=table.get(date)
  q.onsuccess=()=>{
   if(expired())return
   try{
    if(!stable())return tx.abort()
    const row=q.result,next=fix(row,store.getState())
    if(row!==next)table.put(next,date)
   }catch{tx.abort()}
  }
  return ()=>true
 })
 const apply=()=>{
  if(!stable())return
  const s=store.getState(),row=s.dailyLog?.[date],next=fix(row,s)
  if(next!==row)publishProgress(store,s,{dailyLog:{...s.dailyLog,[date]:next}})
  if(stable()&&same(store.getState().dailyLog?.[date],next))localStorage.setItem('sg-dated-reconciled-v1',epoch)
 }
 if(codec.withProjectionLock)await codec.withProjectionLock(apply);else apply()
}

