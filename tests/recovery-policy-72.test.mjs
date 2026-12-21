import test from 'node:test'
import assert from 'node:assert/strict'
import * as clock from '../assets/recovery-policy.js'
import {currentDailyRecoveryReservations as holds} from '../assets/recovery-cross-plan-reservations-20261206.js'
for(const tz of ['Asia/Hong_Kong','America/New_York','Europe/London'])test('London elapsed recovery '+tz,()=>{
 const before=process.env.TZ
 try{
 process.env.TZ=tz
 for(const [day,start] of [['2026-03-28','2026-03-29T00:00Z'],['2026-10-24','2026-10-24T23:00Z'],['2026-12-12','2026-12-13T00:00Z']]){
 const t=Date.parse(start)
 assert.equal(clock.opens(day),t)
 for(const ms of [-1,0,48*3600000-1,48*3600000,48*3600000+1,72*3600000-1,72*3600000,72*3600000+1])
 assert.equal(clock.inWindow(clock.london(t+ms),day,t+ms),ms>=0&&ms<72*3600000)
 }
 }finally{if(before)process.env.TZ=before;else delete process.env.TZ}
})
test('parent relief cannot be stacked, cannot create marks or rewrite quarantined data',()=>{
 const values=new Map(),day='2026-12-10',now=Date.parse('2026-12-15T12:00Z')
 const storage=globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}
 try{
 const r=clock.approve(day,'extend',now)
 assert.deepEqual(clock.approve(day,'extend',now+1),r)
 assert.equal(clock.extras(day),0)
 assert.equal(clock.expiry(day),now+72*3600000)
 assert.equal(clock.approve('2026-12-09','exempt',now).action,'exempt')
 assert.equal(values.size,2)
 const key='lux-v3-vocab-recovery-plans-v1',bad=JSON.stringify({'2026-12-14|latin':{date:'2026-12-14',subject:'latin'}})
 values.set(key,bad)
 assert.equal(holds(storage,'2026-12-15','latin').ready,false)
 for(const scope of ['french','academic'])assert.equal(holds(storage,'2026-12-15',scope).ready,true)
 assert.equal(values.get(key),bad)
 assert.ok([...values.keys()].some(k=>k.startsWith('lux-quarantine')))
 }finally{delete globalThis.localStorage}
})
