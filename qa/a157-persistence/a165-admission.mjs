import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const b=await ({chromium,webkit}[process.argv[2]]).launch(),p=await b.newPage()
try{
 await p.goto(process.env.QA_BASE_URL+'/core-manifest.json')
 const result=await p.evaluate(async()=>{
  const api=await import('/assets/first-answer-store-v2.js')
  const orig=IDBObjectStore.prototype.add
  IDBObjectStore.prototype.add=function(v,k){
    if(k==='activation')this.transaction.addEventListener('complete',()=>localStorage.setItem('lux-pet-companion-v1','{"masteryPoints":873}'))
    return orig.apply(this,arguments)
  }
  try{await api.ensure();return [!!await api.verifyActive(),localStorage.getItem('lux-pet-companion-v1')]}catch(e){return e.message}
 })
 console.log(result);assert.deepEqual(result,[true,'{"masteryPoints":873}'])
 await p.reload()
 assert.ok(await p.evaluate(async()=>{const a=await import('/assets/first-answer-store-v2.js');return await a.ensure()&&await a.verifyActive()}))
}finally{await b.close()}
