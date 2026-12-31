import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import vm from 'node:vm'
const src=fs.readFileSync(new URL('../assets/primary-progress-compact-20261226.js',import.meta.url),'utf8')
const KEY='lux-scholar-garden-v1',prefix='LUX-PROGRESS-LZW1:'
export function fixture(n,mode='ok',tail=0){
 const timers=new Map(),store=new Map(),counts={writes:0,closed:0}
 let seq=0,active
 class Storage{
  getItem(k){return store.get(k)??null}
  setItem(k,v){counts.writes++;store.set(k,v)}
  removeItem(k){store.delete(k)}
 }
 const ctx=()=>vm.createContext({TextEncoder,TextDecoder,DOMException,Storage:class extends Storage{},crypto:globalThis.crypto,
  setTimeout:(cb,t)=>{timers.set(++seq,{cb,t});return seq},clearTimeout:k=>timers.delete(k)})
 const rows=Array.from({length:n},(_,i)=>({id:'e'+i,entry:{attemptId:'e'+i,questionId:'q'+i,correct:i%3!==0,day:'2026-11-30',dailyTaskId:'y8-standard-a',at:'2026-11-30T12:00:00.000Z',subject:'biology',formal:true}}))
 const ids=rows.map(r=>r.id),state={xp:8100,medals:['one'],formalAttemptLog:Array.from({length:tail},(_,i)=>({...rows[0].entry,attemptId:'w'+i,questionId:'new'+i}))},record={state,version:10}
 const first=ctx();first.localStorage=new first.Storage();vm.runInContext(src,first)
 const raw=prefix+'H1:'+first.__luxPrimaryProgressCodec.pack(JSON.stringify({archiveId:'archive',record})).slice(prefix.length)
 store.set(KEY,raw);store.set(KEY+'-compact-safety-v1',raw)
 function boot(behavior){
  const c=ctx();c.localStorage=new c.Storage()
  c.indexedDB={open(){
   const req={result:{close(){counts.closed++},transaction(){
    const tx=active={abort(){if(behavior==='throw')throw Error('abort failed')},objectStore(){return {getAll:()=>({result:rows}),get:()=>({result:{id:'archive',ids}})}}}
    if(behavior==='ok')queueMicrotask(()=>tx.oncomplete())
    return tx
   }}}
   queueMicrotask(()=>req.onsuccess());return req
  }}
  vm.runInContext(src,c);return c
 }
 return {c:boot(mode),boot,KEY,counts,timers,rows,late:()=>active.oncomplete?.()}
}
