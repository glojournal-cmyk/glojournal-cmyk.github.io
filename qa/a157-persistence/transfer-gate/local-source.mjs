// Source capture only. No network requests for learner records, imports, or storage mutations.
import {captureFullProgress,CHECKED,JOURNALS} from '/assets/permanent-progress-protection-20261206.js?runtime=a157202612310001'
import {validateCheckpoint} from '/assets/full-checkpoint-restore-20261206.js?runtime=a157202612310001'
const guard=(ok,msg)=>{if(!ok)throw Error(msg)}
export async function localSnapshot(){
 guard(window.__luxPrimaryProgressCodec?.release==='a157202612310001','Source release mismatch')
 guard(!localStorage.getItem('lux-restore-undo-v1')&&!localStorage.getItem('sg-v2-active')&&!window.__luxUnsavedStudyChanges,'Not safe to export')
 const source=validateCheckpoint(await captureFullProgress())
 for(const [name,table] of JOURNALS){
  const group=source.journals[name]
  guard(group.table===table&&group.status==='read'&&Array.isArray(group.rows),'Source not verified: '+table)
 }
 const history=source.state.formalAttemptLog
 guard(Array.isArray(history),'No history proof')
 const ids=new Map()
 for(const row of history){
  if(!row.attemptId)continue
  guard(!ids.has(row.attemptId),'Duplicate attempt')
  ids.set(row.attemptId,row)
 }
 for(const {key,value} of source.journals[CHECKED].rows){
  const mark=ids.get(key)
  guard(mark,'Unsettled checked answer')
  for(const field of ['day','questionId','dailyTaskId','subject','at','correct','given','selectedOptionId','recoveryFor']){
   if(value[field]!==undefined)guard(JSON.stringify(mark[field])===JSON.stringify(value[field]),'Conflicting checked answer')
  }
 }
 guard(source.linkedStorage['lux-pet-companion-v1'],'Wallet unavailable')
 return source
}
export async function compareLocal(){
 const a=await localSnapshot(),b=await localSnapshot()
 const stable=({savedAt,...rest})=>JSON.stringify(rest)
 guard(stable(a)===stable(b),'Source changed during capture')
 return b
}
