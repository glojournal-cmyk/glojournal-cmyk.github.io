import assert from 'node:assert/strict'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const root=path.resolve(process.argv[2]),read=f=>JSON.parse(fs.readFileSync(path.join(root,f)))
const {Vt}=await import(pathToFileURL(path.join(root,'assets/index-BLVOhKhN.core.js')))
const {exactPacket}=await import(pathToFileURL(path.join(root,'assets/exact.js')))
const src=new Map(read('assessment/physics-nov26-20261113.json').groups.flatMap(g=>g.questions).map(q=>[q.id,q]))
const found=[]
for(const [s,y,t,c,id,f,w] of read('admission.json')){
 if(w!=='assessment'||s!=='physics')continue
 const q=read('content/topics/'+t+'.json').questions.find(q=>q.id===id),orig=src.get(id)
 for(const k of ['prompt','answer','options'])assert.deepEqual(q[k],orig[k])
 const right=q.answer.accepted[0]
 for(const o of q.options){
  assert.equal(exactPacket(q,o).ok,o===right)
  if(o!==right&&Vt(o)===Vt(right))found.push([id,o,right,Vt(o)])
 }
 assert.throws(()=>exactPacket({...q,options:q.options.concat(q.options[0])},right))
 assert.equal(exactPacket(q,'invalid').ok,false)
}
assert.deepEqual([...new Set(found.map(x=>x[0]))].sort(),['d01','d15','d16','r15'].map(x=>'phys-nov26-'+x))
console.log(JSON.stringify(found,null,2))
