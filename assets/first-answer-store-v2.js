const isolatedStudy=()=>location.origin==='https://scholars-garden-study-6b20.vercel.app'&&isSecureContext&&!!navigator.locks?.request
import {combineProtectedFirstAnswers as union,readFirstAnswerBackup as backup,protectedFirstAnswer as protectedId} from './recovery-first-answer-backup-20261206.js'
const check=(v,msg='precondition')=>{if(!v)throw Error(msg)}

const dbName='lux-scholar-answer-evidence-v1',first='first-answers',control='control',stem='lux-first-answer-v2:',mutex='lux-first-answer-v2-restore'
const primary='lux-scholar-garden-v1',wallet='lux-pet-companion-v1',undo='lux-projection-undo-v2',epoch='lux-restore-generation-v1'
const raw=k=>localStorage.getItem(k),json=JSON.stringify
function write(k,v){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);check(raw(k)===v,'unverified write')}
const lock=(key,mode,f)=>navigator.locks.request(key,{mode,signal:AbortSignal.timeout(3500)},f)
const connection=globalThis[Symbol.for("sg.v2.connection")]??={};
export function openEvidence(){
 if(connection.opening)return connection.opening
 const p=new Promise((ok,no)=>{
  let expired=false,r=indexedDB.open(dbName,2)
  const timer=setTimeout(()=>{expired=true;no(Error('open timeout'))},2500)
  r.onupgradeneeded=e=>upgrade(r,e,expired)
  r.onerror=()=>{clearTimeout(timer);no(r.error)}
  r.onsuccess=()=>{
   clearTimeout(timer)
   const db=r.result
   if(expired){db.close();return}
   db.onversionchange=db.onclose=()=>{db.close();if(connection.opening===p)connection.opening=null}
   ok(db)
  }
 })
 connection.opening=p;p.catch(()=>{if(connection.opening===p)connection.opening=null});return p
}
// Only replace a dead connection if transaction() itself refused to start.
// Never reissue a request after an abort, lost acknowledgement or an uncertain commit.
export async function startEvidence(stores,mode,options,setup){
 const handle=openEvidence()
 let db=await handle,tx
 const begin=()=>options?db.transaction(stores,mode,options):db.transaction(stores,mode)
 try{tx=begin()}catch(error){
   if(error?.name!=='InvalidStateError'||!current())throw error
   const signal=lifecycle.signal,gen=admitted(),era=raw(epoch)
   if(signal.aborted)throw error
   if(connection.opening===handle)connection.opening=null
   try{db.close()}catch{}
   globalThis.__sgPulse?.('evidenceClosed')
   db=await openEvidence()
   check(!signal.aborted&&gen===admitted()&&era===raw(epoch),'retired')
   tx=begin()
 }
 return new Promise((ok,no)=>setup(tx,ok,no,db))
}
async function transaction(mode,fn){
 return startEvidence([control,first],mode,null,(tx,ok,no)=>{
  const c=tx.objectStore(control),f=tx.objectStore(first)
  let result,err
  const stop=e=>{err=e;try{tx.abort()}catch{}}
  const timer=setTimeout(()=>{const e=Error('unknown commit');stop(e);no(e)},1800)
  tx.oncomplete=()=>{clearTimeout(timer);err?no(err):ok(result)}
  tx.onabort=()=>{clearTimeout(timer);no(err||tx.error||Error('aborted'))}
  const read=(req,next)=>{req.onsuccess=()=>{try{next(req.result)}catch(e){stop(e)}}}
  try{fn({c,f,read,done:v=>{result=v},stop})}catch(e){stop(e)}
 })
}
function one(e){check(protectedId(e));return union([e])[0]}
function guard({c,f,read,done},generation,action){
 read(c.get('activation'),a=>{
  check(a?.phase==='active'&&a.schema===2&&a.generation===generation,'inactive')
  read(c.get('maintenance'),m=>{
   check(m?.state==='idle'&&m.generation===generation,'busy')
   action(f,c,read,done)
  })
 })
}
let cached,legacyById=new Map()
function winner(id,row){
 const value=raw(stem+id),local=value===null?null:JSON.parse(value)
 if(row!==undefined)check(row.id===id&&row.attemptId===id,'IDB mismatch')
 if(value!==null)check(local?.attemptId===id,'local mismatch')
 const legacy=raw('lux-marked-answer-fallback-v1')
 if(legacy!==cached){const rows=JSON.parse(legacy??'[]');check(Array.isArray(rows),'invalid legacy receipt');const verified=union(rows);legacyById=new Map(verified.map(e=>[e.attemptId,e]));cached=legacy}
 const old=legacyById.get(id)
 return union(row?[row]:[],local?[local]:[],old?[old]:[])[0]||null
}
// Admission fence is per answer; never hold control while calling Storage.
async function exact(id,ctx,proposed,local){
 const busy='sg-v2-local-claim:'+id
 const claim=local?crypto.randomUUID():null
 const both=()=>check(!ctx.signal?.aborted&&ctx.generation===admitted(),'retired')
 both()
 // Mixed-capability peers cannot insert a new IDB winner between the local
 // participant's committed read and its readback. An orphan claim is only
 // recoverable by the next holder of this ID's exclusive Web Lock.
 if(local)write(busy,claim)
 try{
  const force='sg-v2-idb-only:'+id
  if(!navigator.locks?.request&&proposed){
   if(raw(force)===null)write(force,'1')
   check(!raw(busy),'local peer busy')
  }
  if(local&&raw(force)!==null)local=false
  const saved=winner(id)
  if(proposed)check(ctx.allowed(proposed),'scope')
  const stored=await transaction(proposed&&!local?'readwrite':'readonly',t=>guard(t,ctx.generation,(f,c,read,done)=>{
   read(f.get(id),row=>{
    if(!proposed||local||row!==undefined){done(row);return}
    // Never authorize insertion from a local read taken before IDB queued.
    // Synchronous exact-key reads only. No Storage writes or waits in this callback.
    check(!ctx.signal?.aborted,'retired')
    if(!navigator.locks?.request)check(!raw(busy),'local peer busy')
    const other=raw(stem+id)
    if(other!==null){check(JSON.parse(other)?.attemptId===id,'local mismatch');done(undefined);return}
    const inserted={...(saved||proposed),id}
    f.add(inserted);done(inserted)
   })
  }))
  both()
  const canonical=winner(id,stored)
  if(!local||!proposed||stored||raw(stem+id)!==null)return canonical
  check(raw(busy)===claim&&ctx.allowed(canonical||proposed),'scope')
  check(raw(force)===null,'IDB peer busy')
  write(stem+id,json(canonical||proposed))
  both()
  return winner(id)
 }finally{if(claim&&raw(busy)===claim)write(busy,null)}
}
export const readFirst=(id,ctx)=>exact(id,ctx)
export function persistFirst(input,ctx){
 const proposal=one(structuredClone(input)),id=proposal.attemptId
 check(ctx.allowed(proposal),'scope')
 return ownAttempt(id,()=>insertOriginal(id,ctx,proposal))
}
function ownAttempt(id,run){
 if(!navigator.locks?.request)return run()
 return lock(mutex,'shared',()=>lock(stem+id,'exclusive',run))
}
async function insertOriginal(id,ctx,proposal){
 // A verified local winner only needs reconciliation, not another queued
 // writer. It still must agree with IDB and the prior generation.
 if(raw(stem+id)!==null){
  const prior=await exact(id,ctx)
  check(prior&&ctx.allowed(prior),'local winner unavailable')
  return prior
 }
 if(ctx.local&&navigator.locks?.request)try{
  return await exact(id,ctx,proposal,true)
 }catch(e){if(e.name!=='QuotaExceededError')throw e}
 return exact(id,ctx,proposal,false)
}
// Synthetic preview only: never provision an existing or production partition.
const schemaKey='sg-v2-active'
const localScope='lux-activity-v2:'
const current=()=>typeof localStorage==='undefined'?null:raw(schemaKey)
export function admitted(){
 const generation=current()
 check(!raw(proofKey)&&generation&&raw('sg-v2-bound-epoch')===json(raw(epoch))&&!raw('lux-restore-undo-v1')&&!raw('sg-v2-frozen'),'Receiver not admitted')
 return generation
}
export async function verifyActive(){
 const generation=admitted()
 await transaction('readonly',t=>guard(t,generation,()=>{}))
 return generation
}
// A BFCache restore reuses the module instance. Retire only the old work;
// no promise originating before pagehide may adopt the replacement signal.
let lifecycle=new AbortController()
if(typeof window!=='undefined'){
 window.addEventListener('pagehide',()=>lifecycle.abort())
 window.addEventListener('pageshow',event=>{
  if(event.persisted&&lifecycle.signal.aborted)lifecycle=new AbortController()
 })
}
export async function protect(entry,local){
 const signal=lifecycle.signal;check(!signal.aborted,'retired')
 const proposal=one(structuredClone(entry));await ensure();check(!signal.aborted,'retired');const generation=admitted()
 const ctx={generation,local,signal,allowed:r=>!signal.aborted&&admitted()===generation&&r.attemptId===proposal.attemptId}
 // Keep ownership until the original envelope is verified or definitively
 // refused. Releasing between abort and reread admits a competing replacement.
 return ownAttempt(proposal.attemptId,async()=>{
 let failure
 for(const delay of [0,100,400]){
  if(delay)await new Promise(r=>setTimeout(r,delay))
  check(ctx.allowed(proposal),'retired')
  try{
   if(delay){const known=await readFirst(proposal.attemptId,ctx);if(known){check(ctx.allowed(known),'retired');return known}}
   const value=await insertOriginal(proposal.attemptId,ctx,proposal)
   check(ctx.allowed(value),'retired')
   return value
  }catch(e){
   failure=e
   if(/conflict|invalid|scope|retired|inactive|mismatch/i.test(e.message))throw e
   if(!local&&navigator.locks?.request)ctx.local=true
  }
 }
 throw failure
 })
}
export function readLocalActivities(prefixes=null){
 const out=[]
 for(let i=0;i<localStorage.length;i++){
  const k=localStorage.key(i)
  if(!k?.startsWith(localScope))continue
  const id=k.slice(localScope.length)
  if(prefixes&&!prefixes.some(p=>id.startsWith(p)))continue
  const e=JSON.parse(raw(k))
  check(e?.id===id&&!protectedId(e),'bad activity')
  out.push(e)
 }
 return out
}
export function addActivity(id,entry){
 admitted()
 check(!protectedId(entry)&&id,'wrong channel')
 const k=localScope+id,before=raw(k),after=json({...entry,id})
 if(before!==null)return before===after
 write(k,after)
 return raw(k)===after
}
export async function combined(prefixes=null,onlyFirst=false){
 await ensure();const generation=admitted()
 const matches=id=>!prefixes||prefixes.some(p=>id.startsWith(p))
 const rows=await startEvidence(onlyFirst?[control,first]:[control,first,'activity'],'readonly',null,(tx,ok,no)=>{
  const timer=setTimeout(()=>{try{tx.abort()}catch{}},3500)
  const queries=[]
  for(const name of (onlyFirst?[first]:[first,'activity'])){
   const st=tx.objectStore(name)
   for(const p of prefixes||[''])queries.push(st.getAll(p?IDBKeyRange.bound(p,p+'\uffff'):undefined))
  }
  const a=tx.objectStore(control).get('activation'),m=tx.objectStore(control).get('maintenance')
  tx.onabort=()=>{clearTimeout(timer);no(tx.error||Error('Journal blocked'))}
  tx.oncomplete=()=>{
   clearTimeout(timer)
   try{
    check(a.result?.generation===generation&&a.result.phase==='active'&&m.result?.state==='idle'&&m.result.generation===generation,'inactive')
    ok(queries.flatMap(r=>r.result))
   }catch(e){no(e)}
  }
 })
 const local=[]
 for(let i=0;i<localStorage.length;i++){
  const k=localStorage.key(i)
  if(k?.startsWith(stem)&&matches(k.slice(stem.length)))local.push(winner(k.slice(stem.length)))
 }
 const generic=new Map()
 for(const row of rows.concat(onlyFirst?[]:readLocalActivities(prefixes))){
  if(protectedId(row)){check(row.id===row.attemptId,'miskeyed');continue}
  const prev=generic.get(row.id)
  if(prev)check(prev.correct===row.correct&&prev.questionId===row.questionId&&prev.at===row.at,'activity conflict')
  else generic.set(row.id,row)
 }
 check(admitted()===generation,'generation changed')
 return [...generic.values(),...union(rows,local).map(r=>({...r,id:r.attemptId}))].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
}
export async function journalSnapshot(){
 const rows=await combined()
 return {status:'read',rows:rows.map(value=>({key:value.id,value}))}
}
export async function restoreLock(run){await ensure();
 return lock(mutex,'exclusive',async()=>{
  const g=await verifyActive(),beforeEpoch=raw(epoch)
  try{return await run()}finally{
   const latest=raw(epoch)
   if(raw(proofKey)&&!raw('lux-restore-undo-v1'))await finishAwardRestore()
   else if(beforeEpoch!==latest&&latest&&!raw('lux-restore-undo-v1')&&current()!==latest){
    await transaction('readwrite',({c,read})=>read(c.get('activation'),a=>{
     check(a?.generation===g&&a.phase==='active','generation conflict')
     c.put({...a,generation:latest},'activation')
     c.put({state:'idle',generation:latest,operationId:latest},'maintenance')
    }))
    write('sg-v2-bound-epoch',json(latest));write(schemaKey,latest)
   }
  }
 })
}
export async function importRows(group,undoOnly=false){
 const generation=await verifyActive(),db=await openEvidence()
 if(!undoOnly)for(const {key,value} of group.rows)check(raw((protectedId(value)?stem:localScope)+key)===null,'local conflict')
 return new Promise((yes,no)=>{
  const tx=db.transaction([control,first,'activity'],'readwrite'),c=tx.objectStore(control)
  const timer=setTimeout(()=>{try{tx.abort()}catch{}no(Error('Uncertain restore'))},6000)
  const status=c.get('activation'),m=c.get('maintenance')
  m.onsuccess=()=>{
   try{
    check(status.result?.generation===generation&&status.result.phase==='active'&&m.result?.state==='idle'&&m.result.generation===generation,'busy')
    for(const {key,value} of group.rows){
     check(key===value.id,'miskeyed restore')
     const isFirst=protectedId(value)
     if(isFirst)check(one(value).attemptId===key,'bad attempt')
     const store=tx.objectStore(isFirst?first:'activity'),req=store.get(key)
     req.onsuccess=()=>{
      if(undoOnly){
       if(json(req.result)===json(value))store.delete(key)
       else if(req.result!==undefined)tx.abort()
      }else if(req.result!==undefined)tx.abort()
      else store.add(value)
     }
    }
   }catch{tx.abort()}
  }
  tx.oncomplete=()=>{clearTimeout(timer);yes()}
  tx.onabort=()=>{clearTimeout(timer);no(tx.error||Error('Restore conflict'))}
 })
}
// Only synthetic loopback fixtures and origins explicitly activated by parent-gate.
// Deployment domains cannot bootstrap a learner or silently upgrade an old profile.
const status=()=>transaction('readonly',({c,read,done})=>read(c.get('activation'),done))
function legacy(){
 const text=raw('lux-marked-answer-fallback-v1'),rows=JSON.parse(text??'[]')
 check(Array.isArray(rows)&&rows.every(r=>r&&r.at&&r.questionId&&r.subject&&(typeof r.correct==='boolean'||r.reviewStatus==='pending')),'invalid source')
 return {text,rows}
}
// New synthetic partitions only. A new DB with no source records has nothing
// to copy. Commit both control records in the versionchange transaction.
// Non-empty or previously provisioned origins still require the staged migration.
function pristine(){
 const state=JSON.parse(raw(primary)||'null')?.state
 return !current()&&!raw(epoch)&&!raw(wallet)&&!raw('lux-marked-answer-fallback-v1')&&
  !raw('sg-v2-frozen')&&!raw('sg-v2-publishing')&&!raw('lux-restore-undo-v1')&&
  !Object.keys(localStorage).some(k=>k.startsWith(stem)||k.startsWith(localScope))&&
  (!state||(!state.xp&&!state.publisherRev&&!state.formalAttemptLog?.length&&!state.history?.length&&!state.studyDays?.length))
}
function upgrade(r,e,expired){
 if(expired||current()!==null||(location.hostname!=='127.0.0.1'&&!isolatedStudy())||(e.oldVersion&&(!connection.migrating||!navigator.locks?.request))){r.transaction.abort();return}
 const db=r.result,tx=r.transaction
 if(e.oldVersion===1)tx.objectStore('marked').name='activity'
 else db.createObjectStore('activity',{keyPath:'id'})
 const answers=db.createObjectStore(first,{keyPath:'id'}),c=db.createObjectStore(control)
 const source=connection.source,generation=connection.generation
 const req=tx.objectStore('activity').getAll()
 req.onsuccess=()=>{
  try{
   const all=union(req.result,source.rows)
   for(const row of all)answers.add({...row,id:row.attemptId})
   for(const row of source.rows.filter(row=>!protectedId(row))){
    const id=String(row.attemptId||[row.at,row.subject,row.questionId,row.dailyTaskId||'',row.recoveryFor||''].join(':'))
    const prior=req.result.find(r=>r.id===id)
    if(prior)check(prior.questionId===row.questionId&&prior.correct===row.correct&&prior.at===row.at,'activity conflict')
    else tx.objectStore('activity').add({...row,id})
   }
   c.add(source.text,'original-array')
   const blank=e.oldVersion===0&&connection.emptyChecked&&connection.pristine&&!req.result.length&&!all.length
   c.add({schema:2,generation,phase:blank?'active':'evidence-copied',blank,verifiedCounts:{first:all.length}},'activation')
   c.add({generation,state:blank?'idle':'preparing',operationId:generation},'maintenance')
  }catch{tx.abort()}
 }
}
async function checked(){
 return new Promise((yes,no)=>{
  let expired=false
  const r=indexedDB.open('lux-checked-sittings-v1',2)
  const timer=setTimeout(()=>{expired=true;no(Error('waiting for old session'))},2500)
  r.onupgradeneeded=()=>{
   if(expired){r.transaction.abort();return}
   for(const k of ['positions','answers'])if(!r.result.objectStoreNames.contains(k))r.result.createObjectStore(k)
  }
  r.onerror=()=>{clearTimeout(timer);no(r.error)}
  r.onsuccess=()=>{
   const db=r.result
   if(expired){db.close();return}
   const tx=db.transaction(['positions','answers'],'readonly')
   const p=tx.objectStore('positions').count(),a=tx.objectStore('answers').count()
   tx.oncomplete=()=>{clearTimeout(timer);db.close();if(!expired)yes(!p.result&&!a.result)}
   tx.onabort=()=>{clearTimeout(timer);db.close();no(tx.error||Error('Checked proof unavailable'))}
  }
 })
}
async function cutover(){
 connection.migrating=true
 try{
  connection.emptyChecked=pristine()&&await checked()
  const binding='sg-v2-activating'
  connection.pristine=pristine();connection.source=legacy();connection.generation=raw(epoch)||crypto.randomUUID()
  // Tie an interrupted fresh bootstrap to this generation only. Existing
  // activated receivers without matching proof cannot be silently re-bound.
  if(connection.emptyChecked&&connection.pristine){
   if(!raw(binding))write(binding,json([connection.generation,null]))
   else{
    const [id,era]=JSON.parse(raw(binding))
    check(typeof id==='string'&&id.length>0&&era===null,'activation proof invalid')
    connection.generation=id
   }
  }
  let a=await status()
  if(a?.blank&&a.phase==='active'&&raw(binding)===json([a.generation,null])&&!current()&&!raw(epoch)){
   if(connection.emptyChecked&&pristine()){
    write('sg-v2-bound-epoch',json(null));write(schemaKey,a.generation);write(binding,null)
    return verifyActive()
   }
   // The app initialized a wallet or supplied evidence during the first open.
   // Fence before copying; never demote a used or divergent receiver.
   check(!raw('sg-v2-frozen')&&!raw('lux-restore-undo-v1')&&!raw('sg-v2-publishing'),'activation conflict')
   await transaction('readwrite',({c,f,read})=>{
    read(c.get('activation'),v=>check(v?.blank&&v.phase==='active'&&v.generation===a.generation,'changed activation'))
    read(c.get('maintenance'),m=>check(m?.state==='idle'&&m.generation===a.generation,'busy'))
    read(c.get('publisher-head:1'),h=>check(!h,'published receiver'))
    read(f.count(),n=>check(n===0,'nonempty receiver'))
    c.put({...a,phase:'evidence-copied',blank:false},'activation')
    c.put({generation:a.generation,state:'preparing',operationId:a.generation},'maintenance')
   })
   a=await status()
  }
  if(a?.phase==='active'){
   if(!a.source){
    // Resume only an interrupted activation with the matching precommit marker.
    check(!a.blank&&raw(binding)===json([a.generation,raw(epoch)])&&!current()&&
      !raw('sg-v2-frozen')&&!raw('lux-restore-undo-v1')&&!raw('sg-v2-publishing'),'missing admission')
    const source=legacy()
    await transaction('readonly',({c,f,read})=>guard({c,f,read},a.generation,()=>{
     read(c.get('publisher-head:1'),head=>check(!head,'published receiver'))
     read(f.getAll(),rows=>check(rows.length===a.verifiedCounts.first&&union(rows,source.rows).length===rows.length,'changed evidence'))
    }))
    check(source.text===raw('lux-marked-answer-fallback-v1'),'changed source')
   }else check(raw(epoch)===a.generation&&raw(primary),'missing admission')
   write('sg-v2-bound-epoch',json(raw(epoch)));write(schemaKey,a.generation);write(binding,null)
   return verifyActive()
  }
  check(['evidence-copied','checked-fenced','sources-verified'].includes(a?.phase),'blocked receiver')
  await checked()
  const generation=a.generation
  await transaction('readwrite',({c})=>c.put({...a,phase:'checked-fenced'},'activation'))
  const source=legacy()
  await transaction('readwrite',({c,f,read})=>read(f.getAll(),rows=>{
   check(rows.length>=a.verifiedCounts.first,'migration count')
   const ids=new Set(rows.map(r=>r.id))
   const combined=union(rows,source.rows)
   for(const entry of combined)if(!ids.has(entry.attemptId))f.add({...entry,id:entry.attemptId})
   c.put({...a,phase:'sources-verified',verifiedCounts:{first:combined.length}},'activation')
  }))
  check(raw('lux-marked-answer-fallback-v1')===source.text,'source changed')
  const originalEpoch=raw(epoch)
  check(!current()&&!raw('sg-v2-frozen')&&!raw('lux-restore-undo-v1')&&!raw('sg-v2-publishing'),'activation conflict')
  write(binding,json([generation,originalEpoch]))
  write('sg-v2-bound-epoch',json(originalEpoch))
  await transaction('readwrite',({c,f,read})=>read(c.get('activation'),v=>{
   read(f.getAll(),rows=>{
    check(v.phase==='sources-verified'&&rows.length===v.verifiedCounts.first&&rows.every(r=>r.id===r.attemptId),'migration readback')

    c.put({...v,phase:'active'},'activation')
    c.put({generation,state:'idle',operationId:generation},'maintenance')
   })
  }))
  check(raw('lux-marked-answer-fallback-v1')===source.text,'changed')
  check(raw(epoch)===originalEpoch&&raw(binding)===json([generation,originalEpoch]),'activation changed')
  write(schemaKey,generation);write(binding,null)
  return verifyActive()
 }finally{connection.migrating=false;connection.emptyChecked=false}
}
export async function ensure(){
 if(!globalThis.localStorage)throw Error('Local source unavailable')
 if(connection.ready)return connection.ready
 const run=async()=>{
  if(current())return verifyActive()
  check(location.hostname==='127.0.0.1'||isolatedStudy(),'parent activation required')
  const work=async()=>{
   if(current())return verifyActive()
   if(!navigator.locks?.request)return cutover()
   return lock('lux-maths-first-answer-fallback-v1','exclusive',()=>lock('lux-checked-submission-v1','exclusive',cutover))
  }
  return navigator.locks?.request?lock(mutex,'exclusive',work):work()
 }
 // A stalled open is not absence. A late opener is already fenced by
 // its expiry flag; retry only a timed-out open, never a rejected proof.
 const acquire=async()=>{
  const signal=lifecycle.signal,initial=current(),era=raw(epoch)
  for(const delay of [0,100,400]){
   if(delay)await new Promise(r=>setTimeout(r,delay))
   check(!signal.aborted&&initial===current()&&era===raw(epoch),'retired')
   try{return await run()}catch(e){
    if(delay===400||e?.message!=='open timeout')throw e
   }
  }
 }
 const p=acquire();connection.ready=p
 p.catch(()=>{if(connection.ready===p)connection.ready=null})
 return p
}
// Full scan strictly for explicit backup or protected checkpoint, never an answer.
export async function awardSnapshot(state){
 if(!state||!Number.isSafeInteger(state.publisherRev)||state.publisherRev<1)throw Error('Invalid publisher sequence')
 await ensure()
 const gen=admitted(),db=await openEvidence()
 const result=await new Promise((resolve,reject)=>{
  const tx=db.transaction(control,'readonly'),c=tx.objectStore(control)
  const a=c.get('activation'),m=c.get('maintenance'),h=c.get('publisher-head:1')
  const range=IDBKeyRange.bound('award:','award;',false,true),keys=c.getAllKeys(range),rows=c.getAll(range)
  const timer=setTimeout(()=>{reject(Error('Award snapshot timed out'));try{tx.abort()}catch{}},8000)
  tx.onabort=()=>{clearTimeout(timer);reject(tx.error||Error('Award snapshot aborted'))}
  tx.oncomplete=()=>{
   clearTimeout(timer)
   try{
    check(a.result?.phase==='active'&&a.result.generation===gen&&m.result?.state==='idle'&&m.result.generation===gen,'Backup not admitted')
    const head=h.result
    check(head?.done&&head.gen===gen&&head.rev===state.publisherRev&&head.id===state.publisherLast&&keys.result.length===head.rev,'Award snapshot inconsistent')
    const entries=rows.result
    check(entries.length===head.rev&&entries.every((r,i)=>keys.result[i]==='award:'+r.id&&typeof r.signature==='string'&&Array.isArray(r.totals)&&r.totals.length===9&&r.totals.every(n=>Number.isFinite(n)&&n>=0)),'Invalid award record')
    entries.sort((a,b)=>a.rev-b.rev)
    check(entries.every((r,i)=>r.rev===i+1)&&entries.at(-1).id===head.id&&json(entries.at(-1).totals)===json(head.totals),'Missing award proof')
    const pet=JSON.parse(raw(wallet)||'{}')
    const totals=['xp','latinXp','frenchXp','physXp','chemXp','bioXp','engXp','bodyXp'].map(k=>state[k]??0)
    totals.push(pet.masteryPoints??0)
    check(json(totals)===json(head.totals)&&admitted()===gen&&!raw('sg-v2-publishing'),'Wallet or progress changed')
    resolve({schema:1,head,entries})
   }catch(e){reject(e)}
  }
 })
 return result
}
// Restore a verified immutable publisher prefix. Only explicit recovery can
// introduce records. The local commit marker is covered by the ordinary undo.
// IDB applies a complete suffix and the new generation in one transaction.
// A crash after local commit resumes from this marker before UI admission.
const proofKey='sg-v2-restore-awards'
const same=(a,b)=>json(a)===json(b)
function verifyProof(bundle,profile,pet){
 const {entries,head,schema}=bundle||{}
 check(schema===1&&Array.isArray(entries)&&entries.length>0&&head?.done===true&&
  head.rev===profile.publisherRev&&head.id===profile.publisherLast&&entries.length===head.rev,'Award proof missing')
 const ids=new Set(),history=new Map((profile.formalAttemptLog||[]).map(r=>[r.attemptId,r]))
 for(const [i,r] of entries.entries()){
  check(r&&r.rev===i+1&&typeof r.id==='string'&&r.id&&!ids.has(r.id)&&typeof r.signature==='string'&&
   Array.isArray(r.totals)&&r.totals.length===9&&r.totals.every(n=>Number.isFinite(n)&&n>=0),'Bad award sequence')
  ids.add(r.id)
  const sig=JSON.parse(r.signature)
  if(r.id.startsWith('attempt:')){
   const attempt=r.id.slice(8)
   const row=history.get(attempt)
   if(row)check(row.subject===sig[1]&&row.questionId===sig[0]&&row.correct===sig[2],'Award attempt differs')
  }else if(r.id.startsWith('finish:')){
   const participants=JSON.parse(r.id.slice(7))[3]
   check(Array.isArray(participants)&&participants.length>0&&new Set(participants).size===participants.length&&participants.every(x=>ids.has('attempt:'+x)),'Finish proof missing')
  }
 }
 const totals=['xp','latinXp','frenchXp','physXp','chemXp','bioXp','engXp','bodyXp'].map(k=>profile[k]??0)
 totals.push(pet?.masteryPoints??0)
 check(entries.at(-1).id===head.id&&same(entries.at(-1).totals,head.totals)&&same(totals,head.totals),'Award totals do not reconcile')
}
async function checkOrInstall(bundle,gen,latest,install){
 const db=await openEvidence()
 return new Promise((ok,no)=>{
  const tx=db.transaction(control,install?'readwrite':'readonly',{durability:'strict'}),c=tx.objectStore(control)
  const a=c.get('activation'),m=c.get('maintenance'),h=c.get('publisher-head:1')
  const range=IDBKeyRange.bound('award:','award;',false,true),keys=c.getAllKeys(range),values=c.getAll(range)
  let err
  const timer=setTimeout(()=>{try{tx.abort()}catch{}no(Error('Award restore outcome unavailable'))},8000)
  tx.onabort=()=>{clearTimeout(timer);no(err||tx.error||Error('Award restore aborted'))}
  tx.oncomplete=()=>{clearTimeout(timer);err?no(err):ok()}
  values.onsuccess=()=>{
   try{
    const g=a.result?.generation
    check([gen,latest].includes(g)&&a.result.phase==='active'&&m.result?.generation===g&&m.result.state==='idle','Receiver busy')
    const rows=values.result
    check(!h.result||h.result.done&&h.result.gen===g,'Unfinished publisher decision')
    check(rows.length===(h.result?.rev||0)&&rows.length<=bundle.entries.length,'Newer awards exist')
    const incoming=new Map(bundle.entries.map(r=>[r.id,r]))
    for(const [i,r] of rows.entries())check(keys.result[i]==='award:'+r.id&&same(incoming.get(r.id),r),'Award conflict')
    if(h.result)check(h.result.id===bundle.entries[rows.length-1].id,'Divergent award head')
    if(!install)return
    for(const r of bundle.entries.slice(rows.length))c.add(r,'award:'+r.id)
    c.put({...bundle.head,gen:latest},'publisher-head:1')
    c.put({...a.result,generation:latest},'activation')
    c.put({generation:latest,state:'idle',operationId:latest},'maintenance')
   }catch(e){err=e;try{tx.abort()}catch{}}
  }
 })
}
export async function planAwardRestore(bundle,profile,pet){
 const gen=await verifyActive()
 check(!raw(proofKey)&&!raw('sg-v2-publishing')&&!raw(undo),'Pending recovery')
 verifyProof(bundle,profile,pet)
 const old=JSON.parse(raw(primary)||'null')?.state,balance=JSON.parse(raw(wallet)||'null')
 if(old?.publisherRev||old?.xp||old?.formalAttemptLog?.length||old?.history?.length)
  check(old.publisherRev===profile.publisherRev&&old.publisherLast===profile.publisherLast&&same(balance,pet)&&same(old.formalAttemptLog,profile.formalAttemptLog),'Different active profile; preserve both histories')
 if(balance)check(same(balance,pet),'Wallet conflict')
 await checkOrInstall(bundle,gen,gen,false)
 return [proofKey,{gen,bundle}]
}
export async function finishAwardRestore(){
 const marker=raw(proofKey)
 if(!marker)return
 const {gen,bundle}=JSON.parse(marker),latest=raw(epoch)
 check(latest&&gen&&!raw('lux-restore-undo-v1')&&!raw('sg-v2-publishing'),'Pending restore')
 await checkOrInstall(bundle,gen,latest,true)
 await checkOrInstall(bundle,latest,latest,false)
 check(raw(proofKey)===marker&&raw(epoch)===latest,'Restore changed')
 write('sg-v2-bound-epoch',json(latest));write(schemaKey,latest);write(proofKey,null)
}
