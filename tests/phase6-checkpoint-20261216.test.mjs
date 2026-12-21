import test from 'node:test'
import assert from 'node:assert/strict'
import {JOURNALS, CHECKED, POSITION, captureFullProgress} from '../assets/permanent-progress-protection-20261206.js'
import {validateCheckpoint,planFullRestore} from '../assets/full-checkpoint-restore-20261206.js'
import * as policy from '../assets/recovery-policy.js'

const key='lux-scholar-garden-v1'
const state={daily:[],xp:32,level:2,streak:7,formalAttemptLog:[{attemptId:'a'}]}
const raw=JSON.stringify({state})
const fixture=n=>({
 app:'lux-scholar-garden',storageKey:key,state,raw,linkedStorage:{},protectionVersion:n,
 journals:Object.fromEntries(JOURNALS.slice(0,[0,3,5,7][n]).map(([id,table])=>[id,{table,status:'absent',rows:[]}]))
})
test('V1 and V2 remain readable. V3 cannot silently omit checked positions or answers',()=>{
 for(const version of [1,2,3]){
  const x=fixture(version)
  assert.equal(validateCheckpoint(x),x)
  assert.deepEqual(planFullRestore(x,{}).writes,[[key,raw]])
 }
 for(const id of [CHECKED,POSITION]){
  const x=fixture(3);delete x.journals[id];assert.throws(()=>validateCheckpoint(x),/manifest/)
 }
 const j=fixture(3)
 j.journals[CHECKED]={table:'answers',status:'read',rows:[{key:'a',value:{attemptId:'b'}}]}
 assert.throws(()=>validateCheckpoint(j),/identity/)
})
test('checkpoint waits for initial vault, blocks incomplete or changed capture',async()=>{
 const token=Symbol.for('lux.dated.flush')
 const storage={getItem:k=>k===key?raw:null}
 const blocker=Promise.reject(Error('vault failed'));blocker.catch(()=>{})
 globalThis[token]=()=>blocker
 try{await assert.rejects(captureFullProgress(storage),/vault failed/)}
 finally{delete globalThis[token]}
 const out=await captureFullProgress(storage,async()=>({status:'absent',rows:[]}))
 assert.equal(out.protectionVersion,3)
 assert.deepEqual(Object.keys(out.journals),JOURNALS.map(x=>x[0]))
 const changed=structuredClone(out)
 changed.state.xp++;changed.raw=JSON.stringify({state:changed.state})
 assert.throws(()=>planFullRestore(out,changed),/Existing learning progress differs/)
})
test('outage time extension does not credit the outage gap or allow backdated changes',()=>{
 const data=new Map(),day='2026-12-07',today='2026-12-15',at=Date.parse(today+'T10:00Z')
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}})
 try{
  policy.approve(day,'extend',at)
  assert.equal(policy.inWindow(today,day,at-1),false)
  assert.equal(policy.inWindow(today,day,at),true)
  assert.equal(policy.inWindow('2026-12-18',day,at+72*3600000),false)
  assert.throws(()=>policy.approve(day,'exempt',at+100),/Conflicting/)
  const yesterday='2026-12-14'
  policy.approve(yesterday,'exempt',at)
  assert.equal(policy.inWindow(today,yesterday,at-1),true)
  assert.equal(policy.inWindow(today,yesterday,at),false)
  assert.equal(policy.inWindow(today,yesterday),false)
  assert.equal(policy.extras(yesterday),5)
  assert.equal(data.size,2)
 }finally{delete globalThis.localStorage}
})
