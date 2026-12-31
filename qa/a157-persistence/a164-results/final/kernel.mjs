import {stageV3RecoveryPlanRestore,exportV3RecoveryPlans} from '/assets/daily-v3-recovery-backup-20261206.js'
function linked(s){
 const out=[['lux-practice-drafts-v1',s.practiceDrafts],['scholar-biology-cell-practice-v1',s.biologyPractice],['lux-topic-learning-v1',s.topicLearning],['lux-maths-study-v1',s.mathsStudy],...stageV3RecoveryPlanRestore(localStorage,s.v3RecoveryPlans)]
 return out.filter(([,v])=>v!=null).map(([k,v])=>[k,json(v)])
}
// Synthetic laboratory only. Never load into a learner profile or an a157 runtime.
import {combineProtectedFirstAnswers as union,readFirstAnswerBackup as backup,protectedFirstAnswer as protectedId} from '/assets/recovery-first-answer-backup-20261206.js'
const check=(v,msg='precondition')=>{if(!v)throw Error(msg)}
check(location.hostname==='127.0.0.1'&&location.pathname==='/lab'&&isSecureContext,'lab only')
const dbName='lux-scholar-answer-evidence-v1',first='first-answers',control='control',stem='lux-first-answer-v2:',mutex='lux-first-answer-v2-restore'
const primary='lux-scholar-garden-v1',wallet='lux-pet-companion-v1',undo='lux-projection-undo-v2',epoch='lux-restore-generation-v1'
const raw=k=>localStorage.getItem(k),json=JSON.stringify
function write(k,v){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);check(raw(k)===v,'unverified write')}
const lock=(key,mode,f)=>navigator.locks.request(key,{mode,signal:AbortSignal.timeout(3500)},f)
let opening
export function openEvidence(){
 if(opening)return opening
 const p=new Promise((ok,no)=>{
  let expired=false,r=indexedDB.open(dbName,2)
  const timer=setTimeout(()=>{expired=true;no(Error('open timeout'))},2500)
  r.onupgradeneeded=e=>{
   if(expired||e.oldVersion!==0){r.transaction.abort();return}
   const db=r.result
   for(const k of ['activity',first])db.createObjectStore(k,{keyPath:'id'})
   db.createObjectStore(control)
  }
  r.onerror=()=>{clearTimeout(timer);no(r.error)}
  r.onsuccess=()=>{
   clearTimeout(timer)
   const db=r.result
   if(expired){db.close();return}
   db.onversionchange=db.onclose=()=>{db.close();if(opening===p)opening=null}
   ok(db)
  }
 })
 opening=p;p.catch(()=>{if(opening===p)opening=null});return p
}
async function transaction(mode,fn){
 const db=await openEvidence()
 return new Promise((ok,no)=>{
  const tx=db.transaction([control,first],mode),c=tx.objectStore(control),f=tx.objectStore(first)
  let result,err
  const stop=e=>{err=e;try{tx.abort()}catch{}}
  const timer=setTimeout(()=>stop(Error('unknown commit')),3000)
  tx.oncomplete=()=>{clearTimeout(timer);err?no(err):ok(result)}
  tx.onabort=()=>{clearTimeout(timer);no(err||tx.error||Error('aborted'))}
  const read=(req,next)=>{req.onsuccess=()=>{try{next(req.result)}catch(e){stop(e)}}}
  try{fn({c,f,read,done:v=>{result=v},stop})}catch(e){stop(e)}
 })
}
function one(e){check(protectedId(e));return union([e])[0]}
function guard({c,f,read,done},generation,action){
 read(c.get('activation'),a=>{
  check(a?.phase==='active'&&a.schema===2&&a.generation===generation&&raw(epoch)===generation,'inactive')
  read(c.get('maintenance'),m=>{
   check(m?.state==='idle'&&m.generation===generation,'busy')
   action(f,c,read,done)
  })
 })
}
function winner(id,row){
 const value=raw(stem+id),local=value===null?null:JSON.parse(value)
 if(row!==undefined)check(row.id===id&&row.attemptId===id,'IDB mismatch')
 if(value!==null)check(local?.attemptId===id,'local mismatch')
 return union(row?[row]:[],local?[local]:[])[0]||null
}
function exact(id,ctx,proposed,local){
 return transaction(proposed&&!local?'readwrite':'readonly',t=>guard(t,ctx.generation,(f,c,read,done)=>{
  read(f.get(id),row=>{
   const prior=winner(id,row)
   if(prior||!proposed){done(prior);return}
   check(!ctx.signal?.aborted&&ctx.allowed(proposed),'scope')
   if(local)write(stem+id,json(proposed))
   else f.add({...proposed,id})
   done(proposed)
  })
 }))
}
export const readFirst=(id,ctx)=>exact(id,ctx)
export function persistFirst(input,ctx){
 const proposal=one(structuredClone(input)),id=proposal.attemptId
 check(ctx.allowed(proposal),'scope')
 if(!navigator.locks?.request)return exact(id,ctx,proposal,false)
 return lock(mutex,'shared',()=>lock(stem+id,'exclusive',async()=>{
  if(ctx.local)try{return await exact(id,ctx,proposal,true)}catch(e){if(e.name!=='QuotaExceededError')throw e}
  return exact(id,ctx,proposal,false)
 }))
}
export async function fingerprint(text){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
 return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
}
export async function stage(text,source,expected){
 check(new URL(source).origin!==location.origin&&new URL(source).hostname==='127.0.0.1','source')
 const generation=await fingerprint(text)
 check(generation===expected,'source changed')
 const snapshot=JSON.parse(text),s=snapshot.state
 check(snapshot.app==='lux-scholar-garden'&&snapshot.version===10&&s.formalAttemptLog[0]?.attemptId==='e0'&&s.formalAttemptLog.length===3002,'synthetic only')
 const rows=union(backup(snapshot.firstAnswerBackup),s.formalAttemptLog)
 check(rows.length===2&&rows.some(a=>a.attemptId.startsWith('maths-daily:')&&!a.correct)&&rows.some(a=>a.recoveryFor==='2027-01-04')&&s.xp===9100&&snapshot.petCompanion.masteryPoints===67,'unexpected fixture')
 return lock(mutex,'exclusive',async()=>{
  await transaction('readwrite',({c,f,read})=>read(c.get('activation'),a=>{
   if(a){check(a.generation===generation&&a.source===source,'divergent');return}
   check(localStorage.length===0,'occupied')
   c.add(text,'original')
   for(const row of rows)f.add({...row,id:row.attemptId})
   c.add({generation,source,schema:2,phase:'parent-pending'},'activation')
   c.add({generation,state:'preparing',operationId:generation},'maintenance')
  }))
  return generation
 })
}
function contents(text){
 const x=JSON.parse(text)
 check(x.app==='lux-scholar-garden'&&x.version===10&&Array.isArray(x.state?.formalAttemptLog)&&!x.backupWarnings?.length&&!x.unparsedLinkedStorage,'unverified export')
 check(x.petWalletBackup?.raw&&json(JSON.parse(x.petWalletBackup.raw))===json(x.petCompanion),'wallet conflict')
 const h=x.state.formalAttemptLog
 check(h.length&&h.every(r=>r.attemptId)&&new Set(h.map(r=>r.attemptId)).size===h.length,'history identity')
 const answers=backup(x.firstAnswerBackup)
 check(answers.length===x.firstAnswerBackup.answers.length&&json(union(h,answers))===json(answers),'first-answer reconciliation')
 delete x.exportedAt
 if(x.recent30Days)delete x.recent30Days.capturedAt
 // WebKit may enumerate date-map properties in a different insertion order.
 // Do not sort any array, assignment, slot, answer, or opaque linked payload.
 const dates=x.state.dailyLog
 check(dates&&typeof dates==='object'&&!Array.isArray(dates),'missing dates')
 x.state.dailyLog=Object.fromEntries(Object.keys(dates).sort().map(d=>[d,dates[d]]))
 return json(x)
}
export async function activate(source,text,expected,consent){
 check(await fingerprint(text)===expected,'source diverged')
 return lock(mutex,'exclusive',async()=>{
  const snapshot=JSON.parse(text),s=snapshot.state
  const phase=await transaction('readonly',({c,f,read,done})=>read(c.get('activation'),a=>{
   check(a?.generation===expected&&a.source===source,'wrong transfer')
   read(c.get('original'),v=>check(v===text,'changed snapshot'))
   for(const r of backup(snapshot.firstAnswerBackup))read(f.get(r.attemptId),v=>check(json(one(v))===json(r),'receipt'))
   done(a.phase)
  }))
  if(phase==='active')return 'already active'
  check(phase==='parent-pending','not resumable')
  check(consent?.parentConfirmed===true&&consent.oldStudyStopped===true&&consent.noPending===true&&
    consent.partitionInventoryComplete===true&&consent.source===source&&consent.destination===location.origin&&
    consent.generation===expected,'parent handoff not confirmed')
  check(contents(text)===contents(consent.finalCheck),'changed after export')
  const decision={generation:expected,source,destination:location.origin,finalDigest:await fingerprint(consent.finalCheck),confirmedAt:new Date().toISOString()}
  const values=[[primary,json({version:10,state:s})],[wallet,json(snapshot.petCompanion)],['lux-assessment-v1',json(snapshot.assessmentProgress)],['lux-maths-draft-v1',json(snapshot.mathsDrafts)],[epoch,expected],...linked(snapshot)]
  for(const [k,v] of values)check(typeof v==='string'&&(raw(k)===null||raw(k)===v),'occupied')
  for(const [k,v] of values)write(k,v)
  await transaction('readwrite',({c})=>{
   c.add(decision,'attestation')
   c.put({schema:2,phase:'active',source,generation:expected,verifiedCounts:{answers:s.formalAttemptLog.length}},'activation')
   c.put({state:'idle',operationId:expected,generation:expected},'maintenance')
  })
  return 'active'
 })
}
async function prepareDecoder(){
 if(!raw('sg-v2-active'))return
 if(!globalThis.__luxPrimaryProgressCodec)await import('/assets/primary-progress-compact-20261226.js?runtime=a164202612310001')
 check(globalThis.__luxPrimaryProgressCodec?.release==='a164202612310001','wrong archive decoder')
 await globalThis.__luxPrimaryProgressCodec.ready
}
export async function compareSource(text){
 await prepareDecoder()
 return lock(mutex,'exclusive',async()=>{
  const {a,original}=await transaction('readonly',({c,read,done})=>read(c.get('activation'),a=>read(c.get('original'),original=>done({a,original}))))
  check(a?.phase==='active','not active')
  try{if(contents(text)===contents(original))return 'unchanged'}catch{}
  // Fence first, even if the copies exceed quota. No subsequent mutating recovery.
  const g=a.generation
  let target=null
  try{target=await capture(g)}catch(err){console.error('capture fault',err.message)}
  await transaction('readwrite',({c})=>{
   c.put({...a,phase:'quarantine'},'activation')
   c.put({generation:g,state:'recovering',operationId:'quarantine'},'maintenance')
  })
  write('sg-v2-frozen',g)
  check(target,'keep both origins; target requires recovery')
  const proof={original:await fingerprint(original),source:await fingerprint(text),destination:await fingerprint(target)}
  await transaction('readwrite',({c})=>{
   c.add(text,'disputed-source')
   c.add(target,'disputed-destination')
   c.add(proof,'disputed-digests')
  })
  const result=await review()
  check(result.source===text&&result.destination===target,'quarantine incomplete')
  return 'quarantine'
 })
}
export async function review(){
 const evidence=await transaction('readonly',({c,read,done})=>read(c.get('activation'),a=>{
  check(a?.phase==='quarantine','not quarantined')
  const result={}
  for(const key of ['source','destination','digests'])read(c.get('disputed-'+key),value=>{check(value,'missing evidence');result[key]=value})
  read(c.get('original'),v=>done({...result,original:v}))
 }))
 for(const k of ['source','destination','original'])check(await fingerprint(evidence[k])===evidence.digests[k],'digest mismatch')
 return evidence
}
// Laboratory transaction boundary only. The synthetic effect is not a production reward rule.
const witnessKey='linked-projection'
const witness=(g,v)=>transaction('readwrite',t=>guard(t,g,(f,c)=>c.put(v,witnessKey)))
async function recover(g){
 const record=await transaction('readonly',t=>guard(t,g,(f,c,read,done)=>read(c.get(witnessKey),done)))
 const bytes=raw(undo)
 if(!record?.intent){
  check(bytes===null,'unpaired local intent')
  return record?.seal
 }
 const u=record.intent
 check(!bytes||bytes===json(u),'different intent')
 if(!bytes&&u.participants.some(q=>raw(q.key)!==q.before)){
  // If the local commit point passed before its IDB acknowledgement, never guess.
  throw Error('uncertain removal; reconciliation required')
 }
 check(u.generation===g&&u.version===2&&u.participants.length===2,'bad undo')
 u.participants.forEach(({key,before,after},i)=>check(key===[primary,wallet][i]&&[before,after].includes(raw(key)),'divergent participant'))
 for(const {key,before} of u.participants)write(key,before)
 write(undo,null)
 await witness(g,{seal:record.seal})
 return record.seal
}
async function verifiedPair(g){
 const seal=await recover(g)
 const pair=[raw(primary),raw(wallet)]
 check(!raw(undo)&&raw(epoch)===g,'unstable state')
 if(seal)check(await fingerprint(json(pair))===seal,'stale projection')
 check(pair[0]===raw(primary)&&pair[1]===raw(wallet)&&!raw(undo),'changed during verification')
 return pair
}
export async function syntheticFinish(receipt,g,fault=''){
 const r=one(receipt)
 return lock(mutex,'shared',()=>lock('lux-projection-v2','exclusive',async()=>{
  check(json(await readFirst(r.attemptId,{generation:g}))===json(r)&&r.correct,'unverified effect')
  const before=await verifiedPair(g),p=JSON.parse(before[0]),w=JSON.parse(before[1])
  const id='qa-only:'+r.attemptId
  const applied=p.state.qaProjection?.[id],paid=w.mpLedger?.[id]
  if(applied||paid){check(applied===4&&paid?.amount===2,'inconsistent award');return 'replay'}
  p.state.qaProjection={...p.state.qaProjection,[id]:4}
  p.state.xp+=4
  w.mpLedger={...w.mpLedger,[id]:{amount:2}}
  w.masteryPoints+=2
  const participants=[primary,wallet].map((key,i)=>({key,before:before[i],after:json([p,w][i])}))
  check(participants.every(q=>raw(q.key)===q.before)&&raw(epoch)===g,'changed')
  const intent={version:2,operationId:id,applyId:id,generation:g,participants}
  const seal=await fingerprint(json(before)),afterSeal=await fingerprint(json(participants.map(q=>q.after)))
  await witness(g,{intent,seal})
  check(!raw(undo)&&participants.every(q=>raw(q.key)===q.before),'changed before publication')
  write(undo,json(intent))
  if(fault==='intent')throw Error(fault)
  for(const q of participants){
   check(raw(q.key)===q.before,'conflict')
   write(q.key,q.after)
   if(fault===q.key)throw Error(fault)
  }
  check(participants.every(q=>raw(q.key)===q.after),'write failed')
  write(undo,null)
  await witness(g,{seal:afterSeal})
  if(fault==='lost')throw Error(fault)
  return 'committed'
 }))
}
export async function inspect(g){
 return lock(mutex,'exclusive',async()=>{
  check(raw(epoch)===g,'epoch mismatch')
  const meta=await transaction('readonly',({c,read,done})=>read(c.get('activation'),a=>done(a)))
  check(meta.phase==='active'&&meta.generation===g,'inactive')
  const pair=await verifiedPair(g)
  return [JSON.parse(pair[0]).state,JSON.parse(pair[1]),JSON.parse(raw('lux-assessment-v1')),JSON.parse(raw('lux-maths-draft-v1'))]
 })
}
// QA checkpoint: preserve exact original bytes, first-answer union and unapplied receipts.
// Not an a157-compatible downgrade or an importer for learner data.
async function allRows(){
 const {idb,source}=await transaction('readonly',({c,f,read,done})=>read(c.get('original'),source=>read(f.getAll(),idb=>done({source,idb}))))
 const local=[]
 for(let i=0;i<localStorage.length;i++){
  const key=localStorage.key(i)
  if(key.startsWith(stem)){
   const row=JSON.parse(raw(key))
   check(key===stem+row.attemptId,'local corruption')
   local.push(one(row))
  }
 }
 for(const row of idb)check(row.id===row.attemptId&&protectedId(row),'IDB corruption')
 return {source,rows:union(idb,local)}
}
export async function checkpoint(g){await prepareDecoder();return lock(mutex,'exclusive',()=>capture(g))}
async function capture(g){
  const phase=await transaction('readonly',({c,read,done})=>read(c.get('activation'),done))
  check(phase.phase==='active'&&phase.generation===g&&raw(epoch)===g,'inactive')
  const {source,rows}=await allRows()
  check(await fingerprint(source)===g)
  if(raw('sg-v2-active')){
   // Preserve the current destination, not its original import image.
   if(!globalThis.__luxPrimaryProgressCodec){
    await import('/assets/primary-progress-compact-20261226.js?runtime=a164202612310001')
   }
   check(globalThis.__luxPrimaryProgressCodec?.release==='a164202612310001','wrong archive decoder')
   await globalThis.__luxPrimaryProgressCodec.ready
   const {captureFullProgress}=await import('/assets/permanent-progress-protection-20261206.js')
   const current=await captureFullProgress()
   const before=JSON.parse(source)
   const index=new Map(current.state.formalAttemptLog.map(e=>[e.attemptId,e]))
   for(const old of before.state.formalAttemptLog){
    const next=index.get(old.attemptId)
    check(next&&Object.keys(old).every(k=>json(next[k])===json(old[k])),'unresolved historical conflict')
   }
   check(current.state.xp>=before.state.xp,'lost XP')
   return json({version:'quarantined-app-v2',generation:g,origin:phase.source,source,rows,current})
  }
  const input=JSON.parse(source)
  check(json(exportV3RecoveryPlans(localStorage))===json(input.v3RecoveryPlans),'changed plans')
  for(const [key,v] of linked(input))check(raw(key)===v,'changed linked')
  const pair=await verifiedPair(g)
  return json({version:'synthetic-2',generation:g,origin:phase.source,source,rows,primary:pair[0],wallet:pair[1],drafts:raw('lux-maths-draft-v1'),assessment:raw('lux-assessment-v1')})
}
export async function receive(text,seal){
 check(await fingerprint(text)===seal,'checkpoint mismatch')
 const cp=JSON.parse(text),g=cp.generation
 check(cp.version==='synthetic-2'&&await fingerprint(cp.source)===g)
 const orig=JSON.parse(cp.source),source=cp.origin
 check(orig.state.formalAttemptLog.length===3002&&orig.state.formalAttemptLog[0].attemptId==='e0','fixture')
 const p=JSON.parse(cp.primary),w=JSON.parse(cp.wallet)
 const effects=p.state.qaProjection||{},ids=Object.keys(effects)
 const rows=union(cp.rows,backup(orig.firstAnswerBackup),orig.state.formalAttemptLog)
 check(rows.length===cp.rows.length&&json(rows)===json(cp.rows),'invalid receipts')
 for(const id of ids)check(effects[id]===4&&w.mpLedger[id]?.amount===2&&rows.some(r=>'qa-only:'+r.attemptId===id&&r.correct),'award')
 const state=structuredClone(p.state);delete state.qaProjection;state.xp-=ids.length*4
 const walletCopy=structuredClone(w);walletCopy.masteryPoints-=ids.length*2
 for(const id of ids)delete walletCopy.mpLedger[id]
 if(!orig.petCompanion.mpLedger&&walletCopy.mpLedger&&!Object.keys(walletCopy.mpLedger).length)delete walletCopy.mpLedger
 check(json(state)===json(orig.state)&&json(walletCopy)===json(orig.petCompanion),'conflicting balances')
 check(cp.assessment===json(orig.assessmentProgress)&&cp.drafts===json(orig.mathsDrafts),'linked conflict')
 return lock(mutex,'exclusive',async()=>{
  const values=[[primary,cp.primary],[wallet,cp.wallet],['lux-assessment-v1',cp.assessment],['lux-maths-draft-v1',cp.drafts],[epoch,g],...linked(orig)]
  await transaction('readwrite',({c,f,read})=>read(c.get('activation'),a=>{
   if(a){check(a.phase==='restoring'&&a.seal===seal,'occupied');return}
   check(!localStorage.length,'occupied')
   c.add(cp.source,'original')
   for(const row of rows)f.add({...row,id:row.attemptId})
   c.add({schema:2,generation:g,phase:'restoring',seal,source},'activation')
   c.add({generation:g,state:'restoring',operationId:seal},'maintenance')
  }))
  for(const [k,v] of values)check(raw(k)===null||raw(k)===v,'conflict')
  for(const [k,v]of values)write(k,v)
  const actual=await allRows()
  check(json(actual.rows)===json(rows)&&actual.source===cp.source,'receipt readback')
  await transaction('readwrite',({c})=>{
   c.put({schema:2,generation:g,phase:'active',source,verifiedCounts:{receipts:rows.length}},'activation')
   c.put({state:'idle',operationId:seal,generation:g},'maintenance')
  })
 })
}
