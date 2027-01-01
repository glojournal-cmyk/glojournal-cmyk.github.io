// Only imported by the dedicated first-run receiver. No source is fetched
// without the parent's out-of-band capability. No raw file goes to importProgress.
import {firstAnswerBackup,mergeProtectedIntoHistory} from './recovery-first-answer-backup-20261206.js'
import {exportV3RecoveryPlans} from './daily-v3-recovery-backup-20261206.js'
const check=ok=>{if(!ok)throw Error('Transfer could not be verified')}
const safeParse=text=>JSON.parse(text,(k,v)=>{
 check(!['__proto__','constructor','prototype'].includes(k));return v
})
const record=x=>x&&typeof x==='object'&&!Array.isArray(x)
const list=x=>{check(Array.isArray(x));return x}
const stringify=x=>JSON.stringify(x,(_,v)=>record(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
const names=['topicStats','skillStats','reviews','seenCorrect','dailyTopicAttemptsByDay','dailyVocabByDay','dailyCurriculumEvidenceByDay','recoveryVocabByDay','recoveryTaskByDay']
export function convert(raw){
 check(raw?.format==='lux-scholar-emergency-rescue-v1'&&raw.recoveryOnly===true&&raw.audit?.completeHistoricalEvidence!==false)
 const src=raw.sources,entries=src.localStorageEntries||{},archive=src.permanentFormalHistoryArchive
 check(record(entries)&&(!archive?.required||archive.stable&&archive.status==='ok'))
 const journal=src.indexedDbAnswerJournal
 check(['ok','absent'].includes(journal.status))
 const data=list(journal.records)
 if(raw.audit?.answerJournalCount!=null)check(raw.audit.answerJournalCount===data.length)
 const persisted=src.persistedScholarRaw||entries['lux-scholar-garden-v1']
 const decoded=persisted?.startsWith('LUX-PROGRESS-LZW1:')?globalThis.__luxPrimaryProgressCodec.unpack(persisted):persisted
 const disk=decoded?.trim().startsWith('{')?safeParse(decoded).state:null
 const live=src.liveState
 check(record(live)||record(disk))
 const state={...disk,...live}
 check(!state.publisherRev&&state.year&&state.dailyLog&&Array.isArray(state.daily)&&Number.isFinite(state.xp)&&state.xp>=0)
 if(disk&&live)for(const k of ['xp','latinXp','frenchXp','physXp','chemXp','bioXp','engXp','bodyXp']){
  if(disk[k]!=null&&live[k]!=null)check(live[k]===disk[k])
 }
 for(const k of names)if(disk?.[k]||live?.[k]){
  check([disk?.[k],live?.[k]].every(x=>x==null||record(x)))
  state[k]={...disk?.[k],...live?.[k]}
 }
 for(const k of ['unlockedOutfits','unlockedScenes','medals','collectibles']){
  if(Array.isArray(disk?.[k])&&Array.isArray(live?.[k]))check(disk[k].every(x=>live[k].some(y=>stringify(x)===stringify(y))))
 }
 const getItem=k=>Object.hasOwn(entries,k)?entries[k]:null
 const read=k=>getItem(k)==null?null:safeParse(getItem(k))
 const byId=new Map(),byNatural=new Map(),ordered=[]
 const append=(row,formal=false)=>{
  const a={...row}
  if(a.id&&a.id===a.attemptId)delete a.id
  check(typeof a.questionId==='string'&&a.questionId&&typeof a.subject==='string'&&a.subject&&typeof a.at==='string'&&Number.isFinite(Date.parse(a.at)))
  check(typeof a.correct==='boolean'||a.reviewStatus==='pending')
  const natural=JSON.stringify([a.at,a.subject,a.questionId,a.dailyTaskId||'',a.recoveryFor||'',a.slotId||''])
  const id=a.attemptId||a.id
  if(id)check(typeof id==='string')
  const match=byNatural.get(natural)
  const prior=(id&&byId.get(id))||(!id||match?.attemptId?.startsWith('legacy:')?match:null)
  if(prior){
   for(const field of ['subject','questionId','correct','day','recoveryFor','dailyTaskId','selectedOptionId','slotId','formal','repair','vocabConcept','topicId','at'])
    if(prior[field]!=null&&a[field]!=null)check(prior[field]===a[field])
   if(id&&prior.attemptId.startsWith('legacy:')){byId.delete(prior.attemptId);prior.attemptId=id;byId.set(id,prior)}
   for(const [k,v] of Object.entries(a))if(!Object.hasOwn(prior,k))prior[k]=v
   return
  }
  a.attemptId=id||'legacy:'+natural
  check(!byId.has(a.attemptId))
  byId.set(a.attemptId,a);byNatural.set(natural,a);ordered.push(a)
 }
 const base=list(state.formalAttemptLog)
 check(base.length>0)
 for(const a of base)append(a,true)
 if(disk&&live)for(const a of list(disk.formalAttemptLog||[]))append(a)
 if(archive?.required){
  const archived=new Map(list(archive.rows).map(r=>[r.id,r.entry]))
  // The normal live/persisted view must already include the active H1
  // prefix. Never import unrelated or superseded archive generations.
  check(record(live)&&list(archive.orders).some(o=>Array.isArray(o.ids)&&o.ids.length&&o.ids.every(id=>byId.has(id)&&archived.has(id))))
  for(const [id,a] of archived)if(byId.has(id))append(a)
 }
 for(const row of data)append(row.entry||row)
 for(const a of list(read('lux-marked-answer-fallback-v1')||[]))append(a)
 for(const k of Object.keys(entries))if(/^lux-(first-answer-v2|activity-v2):/.test(k))append(read(k))
 // Keep the original order for equal timestamps. No replacement answers,
 // counters or rewards are generated from overlapping evidence.
 state.formalAttemptLog=mergeProtectedIntoHistory(ordered)
 const petCompanion=read('lux-pet-companion-v1')
 check(record(petCompanion)&&Number.isFinite(petCompanion.masteryPoints)&&petCompanion.masteryPoints>=0)
 const out={app:'lux-scholar-garden',version:10,exportedAt:raw.capturedAt,state,petCompanion,
  firstAnswerBackup:firstAnswerBackup(ordered),v3RecoveryPlans:exportV3RecoveryPlans({getItem})}
 for(const [k,field] of [['lux-topic-learning-v1','topicLearning'],['lux-assessment-v1','assessmentProgress'],['lux-maths-draft-v1','mathsDrafts'],['lux-maths-study-v1','mathsStudy'],['lux-practice-drafts-v1','practiceDrafts'],['scholar-biology-cell-practice-v1','biologyPractice']]){
  if(getItem(k)!=null)out[field]=read(k)
 }
 return out
}
export function verifyLearning(expected){
 const actual=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state
 for(const k of names)if(expected[k])for(const [id,v] of Object.entries(expected[k])){
  const saved=actual[k]?.[id]
  if(record(v))for(const [field,value] of Object.entries(v))check(stringify(saved?.[field])===stringify(value))
  else check(stringify(saved)===stringify(v))
 }
}
const path='/__garden/transfer-v1',binding='sg-private-claim-v1'
const hex=x=>Array.from(new Uint8Array(x),y=>y.toString(16).padStart(2,'0')).join('')
async function post(op,device,proof){
 const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',mode:'same-origin',signal:AbortSignal.timeout(60000),body:JSON.stringify({op,device,proof})})
 check(r.ok);return r
}
export async function claim(code){
 check(location.origin==='https://scholars-garden-study-6b20.vercel.app'&&isSecureContext&&/^[a-zA-Z0-9_-]{43}$/.test(code))
 const bytes=Uint8Array.from(atob(code.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0))
 const proof=hex(await crypto.subtle.digest('SHA-256',bytes))
 const key=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt']);bytes.fill(0)
 const device=localStorage.getItem(binding)||hex(crypto.getRandomValues(new Uint8Array(32)))
 localStorage.setItem(binding,device);check(localStorage.getItem(binding)===device)
 const response=await post('claim',device,proof)
 check(Number(response.headers.get('Content-Length'))<130*1024*1024)
 const box=await response.arrayBuffer()
 const zip=await crypto.subtle.decrypt({name:'AES-GCM',iv:box.slice(0,12)},key,box.slice(12))
 const reader=new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
 let size=0;const parts=[]
 for(;;){
  const {value,done}=await reader.read()
  if(done)break
  size+=value.length;check(size<=128*1024*1024);parts.push(value)
 }
 const backup=convert(safeParse(await new Blob(parts).text()))
 return {backup,close:async()=>{await post('close',device,proof);localStorage.removeItem(binding)}}
}
