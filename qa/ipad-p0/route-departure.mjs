import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const file='assets/index-BLVOhKhN.core.js'
const original=fs.readFileSync(file,'utf8')
const staged=fs.readFileSync('staging/public/'+file,'utf8')
const guard=fs.readFileSync('qa/p0-release/route-departure.js','utf8')
assert.ok(staged.startsWith(guard))
const branch='if(sgDeparture&&S(i))throw sgDeparture.untilReturn;'
assert.equal(staged.slice(guard.length).replace(branch,''),original)
async function check(patched,events,expected){
 const source=patched?staged:original
 const code=source.slice(source.indexOf('function Bs(e,t){'),source.indexOf('function Vs(e){',source.indexOf('function Bs(e,t){')))
 assert.ok(code.includes('tanstack_router_reload:'))
 const window=new EventTarget()
 let reload=0
 window.location={reload(){reload++}}
 const storage=new Map()
 const context=vm.createContext({window,queueMicrotask,S:()=>true,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}})
 const render=vm.runInContext((patched?guard:'')+code+'; Bs(()=>Promise.reject(Error("Importing a module script failed.")))',context)
 await render.preload()
 for(const type of events){
   const event=new Event(type,{cancelable:true})
   if(type==='cancel') {const e=new Event('beforeunload',{cancelable:true});e.preventDefault();window.dispatchEvent(e)}
   else window.dispatchEvent(event)
   await Promise.resolve()
 }
 let suspension
 try{render({})}catch(e){suspension=e}
 assert.equal(typeof suspension?.then,'function')
 assert.equal(reload,expected)
 assert.equal(storage.size,expected)
 if(!expected){
   window.dispatchEvent(new Event('pageshow'))
   await suspension
   assert.throws(()=>render({}),e=>typeof e.then==='function')
   assert.equal(reload,1)
 }
}
await check(false,['beforeunload'],1)
for(const e of [['beforeunload'],['pagehide'],['beforeunload','pagehide']])await check(true,e,0)
for(const e of [[],['cancel'],['beforeunload','pointerdown'],['pagehide','pageshow']])await check(true,e,1)
console.log('PASS original control, active error, departure, resume, cancellation')
